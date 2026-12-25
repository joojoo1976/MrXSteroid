/**
 * Route Handler — /api/checkout/kashier/session
 *
 * Phase 4 PRIMARY checkout endpoint (Final Gate v5.1 §35–§37).
 * The website is the source of truth:
 *   - server-side pricing (amount + Egypt shipping)
 *   - server-side region/merchant/currency resolution
 *   - server-side invoice/order composition + PaymentIntent linkage
 *   - Kashier Payment Session is the primary mechanism (not payment links/pages)
 *
 * SECURITY: Requires SUPABASE_SERVICE_ROLE_KEY — never falls back to the anon key.
 * Payment is only ever confirmed server-side via the verified webhook /
 * payment-session verification — never by redirect params or the browser.
 *
 * Rate limit (§15): 10/min per IP.
 */
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
    createCheckoutSession,
    CheckoutValidationError,
    CheckoutConflictError,
    type CheckoutAttribution,
} from '../../../../../server/payments/checkout/checkoutSessionService';
import { BlockedGateError, type MerchantRegion } from '../../../../../server/payments/merchantResolver';
import { KashierSessionError } from '../../../../../server/payments/gateways/KashierGateway';
import { toPaymentError } from '../../../../../server/payments/paymentError';
import { enforceRateLimit, clientIp } from '../../../../../lib/ratelimit';
import { corsPreflightResponse } from '../../../../../server/cors/corsConfig';
import { resolveEffectiveUserId } from '../../../../../server/auth/resolveUser';
import { createCombinedCheckoutSession, type CombinedCheckoutGateway } from '../../../../../server/payments/checkout/combinedCheckoutSessionService';
import { FourthwallGateway } from '../../../../../server/payments/gateways/FourthwallGateway';
import { KashierGateway } from '../../../../../server/payments/gateways/KashierGateway';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const getSupabaseAdmin = () => {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url) throw new Error('[CheckoutSession] Missing SUPABASE_URL env var.');
    if (!key) throw new Error('[CheckoutSession] Missing SUPABASE_SERVICE_ROLE_KEY env var.');
    return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
};

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CheckoutSchema = z.object({
    tierId: z.enum(['digital', 'bundle', 'coaching', 'coaching_plus', 'bundle_plus', 'digital_plus', 'pdf', 'paperback']),
    email: z.string().email('Invalid email address'),
    fullName: z.string().min(2, 'Full name is required'),
    country: z.string().min(1).optional(),
    userId: z.string().optional().refine(
        val => !val || val === '' || uuidRegex.test(val),
        { message: 'Invalid user ID format' }
    ),
    locale: z.enum(['ar', 'en']).optional(),
    quantity: z.number().int().min(1).max(99).optional(),
    shippingProviderId: z.string().optional(),
    shippingCost: z.number().min(0).optional(),
    promoCode: z.string().optional(),
    phoneNumber: z.string().optional(),
    shippingAddress: z.object({
        address: z.string().optional(),
        city: z.string().optional(),
        zipCode: z.string().optional(),
        phone: z.string().optional(),
    }).optional(),
    lines: z.array(z.object({
        kind: z.enum(['product', 'addon', 'consultation']),
        tierId: z.enum(['digital', 'bundle', 'coaching', 'coaching_plus', 'bundle_plus', 'digital_plus', 'pdf', 'paperback', 'consultation']),
        quantity: z.number().int().min(1).optional(),
        language: z.enum(['ar', 'en']).optional(),
    })).max(20).optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    idempotencyKey: z.string().min(1).max(200).optional(),
});

async function resolveAttribution(
    req: Request,
    effectiveUserId: string | null,
): Promise<{ attribution?: CheckoutAttribution; source?: 'db' | 'cookie' }> {
    try {
        const {
            parseAttributionCookie,
            isSelfReferral,
            resolveDbAttribution,
        } = await import('../../../../../server/affiliate/attributionService');

        let attribution = null;
        let source: 'db' | 'cookie' | null = null;

        // 1. DB-first attribution: server-side persistence survives cookie loss
        //    (attributionService dual-layer, documented resolution priority).
        if (effectiveUserId) {
            attribution = await resolveDbAttribution(effectiveUserId);
            if (attribution) source = 'db';
        }

        // 2. Cookie fallback (anonymous / unauthenticated / no DB record yet).
        if (!attribution) {
            const cookieHeader = req.headers.get('cookie') || '';
            const match = cookieHeader.match(/(?:^|;\s*)mrx_ref=([^;]+)/);
            if (match) {
                attribution = parseAttributionCookie(decodeURIComponent(match[1]));
                if (attribution) source = 'cookie';
            }
        }

        if (!attribution || !source) return {};
        if (await isSelfReferral(attribution.affiliateId, effectiveUserId)) return {};
        return {
            attribution: {
                affiliateId: attribution.affiliateId,
                referralCode: attribution.referralCode,
                attributionTimestamp: attribution.attributionTimestamp,
                attributionExpiresAt: attribution.attributionExpiresAt,
            },
            source,
        };
    } catch {
        // Attribution must never block checkout.
        return {};
    }
}

export async function OPTIONS(req: Request) {
    return corsPreflightResponse(req, 'POST, OPTIONS', 'Content-Type, Authorization, Idempotency-Key');
}

export async function POST(req: Request) {
    const ip = clientIp(req);
    const rate = await enforceRateLimit(`checkout:${ip}`);
    if (!rate.success) {
        return NextResponse.json(
            { success: false, error: 'Rate limit exceeded. Please try again shortly.' },
            { status: 429, headers: { 'Retry-After': '60' } },
        );
    }

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { success: false, error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
            { status: 400 },
        );
    }

    const input = parsed.data;
    const idempotencyKey = req.headers.get('idempotency-key')?.trim() || input.idempotencyKey;

    // IDOR Defense: verify caller identity and forbid creating sessions for another user
    const userResolution = await resolveEffectiveUserId(req, input.userId);
    if (!userResolution.success) {
        return NextResponse.json({ success: false, error: userResolution.error }, { status: userResolution.status });
    }
    const effectiveUserId = userResolution.effectiveUserId;

    try {
        const { attribution, source } = await resolveAttribution(req, effectiveUserId);

        // Choose between combined checkout (lines[]) and single-tier checkout
        if (input.lines && input.lines.length > 0) {
            // Combined checkout: resolve gateway via unified adapter layer
            // (Egypt -> KashierGateway, Global Services -> KashierServiceLinkAdapter, Global Products -> FourthwallCheckoutAdapter)
            const result = await createCombinedCheckoutSession(
                {
                    lines: input.lines,
                    email: input.email,
                    fullName: input.fullName,
                    country: input.country,
                    userId: effectiveUserId,
                    locale: input.locale,
                    shippingProviderId: input.shippingProviderId,
                    shippingCost: input.shippingCost,
                    shippingAddress: input.shippingAddress || (input.phoneNumber ? { phone: input.phoneNumber } : undefined),
                    promoCode: input.promoCode,
                    idempotencyKey,
                    attribution,
                    metadata: input.metadata,
                },
                {
                    supabase: getSupabaseAdmin(),
                    // No pricingRows override: the service reads `admin_settings`
                    // through its own loader so admin price edits are honoured.
                    generateIdempotencyKey: () => crypto.randomUUID(),
                }
            );

            // Stamp the affiliate attribution as used once it is on the invoice.
            if (effectiveUserId && source === 'db' && attribution?.affiliateId) {
                const { markAttributionUsed } = await import('../../../../../server/affiliate/attributionService');
                await markAttributionUsed({
                    userId: effectiveUserId,
                    affiliateId: attribution.affiliateId,
                    invoiceId: result.invoiceId,
                });
            }

            const activeGateway = result.region === 'EGYPT'
                ? 'kashier'
                : (result.sessionUrl.includes('kashier.io') ? 'kashier' : 'fourthwall');

            return NextResponse.json({
                success: true,
                invoiceId: result.invoiceId,
                orderId: result.orderId,
                orderRef: result.orderRef,
                sessionId: result.sessionId,
                sessionUrl: result.sessionUrl,
                redirectUrl: result.sessionUrl,
                gateway: activeGateway,
                region: result.region,
                amount: result.amount,
                currency: result.currency,
                paymentMethods: result.paymentMethods,
                environment: result.environment,
                idempotent: result.idempotent,
                lines: result.lines,
                subtotal: result.subtotal,
                shippingCost: result.shippingCost,
                discount: result.discount,
                paymentLegs: result.paymentLegs || [],
                isMultiLeg: Boolean(result.isMultiLeg),
                resumeToken: result.resumeToken,
            });
        } else {
            // Single-tier checkout: use existing createCheckoutSession path
            const result = await createCheckoutSession(
                {
                    tierId: input.tierId,
                    email: input.email,
                    fullName: input.fullName,
                    country: input.country,
                    userId: effectiveUserId,
                    locale: input.locale,
                    quantity: input.quantity,
                    shippingProviderId: input.shippingProviderId,
                    shippingCost: input.shippingCost,
                    promoCode: input.promoCode,
                    idempotencyKey,
                    attribution,
                    shippingAddress: input.shippingAddress || (input.phoneNumber ? { phone: input.phoneNumber } : undefined),
                    metadata: input.metadata,
                },
                { supabase: getSupabaseAdmin() },
            );

            // Mark the DB attribution record as used once it is stamped on the invoice
            // (idempotent; prevents reusing the same attribution on future invoices).
            if (effectiveUserId && source === 'db' && attribution?.affiliateId) {
                const { markAttributionUsed } = await import('../../../../../server/affiliate/attributionService');
                await markAttributionUsed({
                    userId: effectiveUserId,
                    affiliateId: attribution.affiliateId,
                    invoiceId: result.invoiceId,
                });
            }

            return NextResponse.json({
                success: true,
                invoiceId: result.invoiceId,
                orderRef: result.orderRef,
                sessionId: result.sessionId,
                redirectUrl: result.sessionUrl,
                gateway: 'kashier',
                region: result.region,
                amount: result.amount,
                currency: result.currency,
                paymentMethods: result.paymentMethods,
                environment: result.environment,
                idempotent: result.idempotent,
                paymentLegs: [],
                isMultiLeg: false,
            });
        }
    } catch (error) {
        if (error instanceof CheckoutValidationError) {
            const { status, body } = toPaymentError(error, {
                locale: input?.locale,
                scope: 'kashier-session:validation',
                kind: 'validation',
            });
            return NextResponse.json(body, { status });
        }
        if (error instanceof CheckoutConflictError) {
            return NextResponse.json(
                { success: false, error: error.message, retry: true },
                { status: 409, headers: { 'Retry-After': '2' } },
            );
        }
        if (error instanceof BlockedGateError) {
            return NextResponse.json(
                { success: false, error: error.message, blocked: true, code: error.code },
                { status: 409 },
            );
        }
        if (error instanceof KashierSessionError) {
            const { status, body } = toPaymentError(error, {
                locale: input?.locale,
                scope: 'kashier-session:gateway',
                kind: 'gateway',
            });
            return NextResponse.json(body, { status });
        }
        const { status, body } = toPaymentError(error, {
            locale: input?.locale,
            scope: 'kashier-session:unhandled',
        });
        return NextResponse.json(body, { status });
    }
}
