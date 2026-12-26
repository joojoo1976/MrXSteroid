import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@supabase/supabase-js';
import { clientIp, enforceRateLimit } from '../../../../lib/ratelimit';
import {
    AmountMismatchLockError,
    KASHIER_SESSION_TTL_SECONDS,
    assertGatewayAmountExactOrLock,
    buildRebuildOrderPlan,
} from '../../../../server/payments/checkoutRebuildService';
import {
    TaxConfigurationError,
    TAX_UNCONFIGURED_AR_MESSAGE,
    loadMerchantTaxConfigFromEnv,
    loadTaxRulesFromEnv,
    type TaxRuleRecord,
} from '../../../../server/payments/taxRules';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SessionRequestSchema = z.object({
    parentOrderRef: z.string().min(3).max(80).optional(),
    childRef: z.string().min(3).max(96).optional(),
    gateway: z.enum(['kashier', 'fourthwall', 'instapay']),
    region: z.enum(['EG', 'GLOBAL']),
    countryCode: z.string().min(2).max(2),
    governorate: z.string().max(80).optional().nullable(),
    idempotencyKey: z.string().min(8).max(200),
    email: z.string().email(),
    fullName: z.string().min(2).max(200),
    items: z.array(
        z.object({
            sku: z.enum(['digital', 'bundle', 'coaching', 'coaching_addon', 'consultation']),
            quantity: z.number().int().min(1).max(99),
        })
    ).min(1).max(20),
    /** Optional gateway-reported amount (minor units) for strict pre-submission match. */
    expectedGatewayAmountMinor: z.number().int().positive().optional(),
});

function getSupabaseAdminOptional() {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return null;
    return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function POST(req: NextRequest) {
    const ip = clientIp(req);
    const rate = await enforceRateLimit(`checkout-session-v14:${ip}`);
    if (!rate.success) {
        return NextResponse.json({ success: false, error: 'Too many requests' }, { status: 429 });
    }

    let raw: unknown;
    try {
        raw = await req.json();
    } catch {
        return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsed = SessionRequestSchema.safeParse(raw);
    if (!parsed.success) {
        return NextResponse.json(
            { success: false, error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
            { status: 400 }
        );
    }

    const input = parsed.data;
    const supabase = getSupabaseAdminOptional();

    try {
        // One invoice = one gateway: refuse mixed gateways in a single session request
        const merchantTax = loadMerchantTaxConfigFromEnv();
        let taxRules: TaxRuleRecord[] = loadTaxRulesFromEnv();
        if (supabase && taxRules.length === 0) {
            const { data } = await supabase
                .from('tax_rules')
                .select('id, jurisdiction_key, tax_category, rate_bps, tax_basis, tax_exempt_reason, effective_from, effective_to, legal_basis, source_note, active')
                .eq('active', true);
            if (Array.isArray(data)) {
                taxRules = data.map((row) => ({
                    id: String(row.id),
                    jurisdictionKey: String(row.jurisdiction_key),
                    taxCategory: row.tax_category,
                    rateBps: Number(row.rate_bps),
                    taxBasis: row.tax_basis,
                    taxExemptReason: row.tax_exempt_reason ?? null,
                    effectiveFrom: String(row.effective_from),
                    effectiveTo: row.effective_to ?? null,
                    legalBasis: String(row.legal_basis),
                    sourceNote: row.source_note ?? null,
                    active: Boolean(row.active),
                }));
            }
        }

        const plan = buildRebuildOrderPlan({
            parentOrderRef: input.parentOrderRef,
            region: input.region,
            egyptMethod: input.gateway === 'instapay' ? 'instapay' : 'kashier',
            countryCode: input.countryCode,
            governorate: input.governorate,
            items: input.items,
            merchantTax,
            taxRules,
            sessionTtlSeconds: KASHIER_SESSION_TTL_SECONDS,
        });

        // Pick exactly ONE child invoice matching the requested gateway
        const targetChild = plan.children.find(
            (c) => (input.childRef ? c.childRef === input.childRef : c.gateway === input.gateway)
        );
        if (!targetChild) {
            return NextResponse.json(
                {
                    success: false,
                    code: 'GATEWAY_CART_MISMATCH',
                    error: 'لا يمكن فتح نافذة الدفع لهذه البوابة مع البنود المختارة — الفاتورة الواحدة تقبل بوابة واحدة فقط.',
                },
                { status: 409 }
            );
        }

        if (input.expectedGatewayAmountMinor !== undefined) {
            await assertGatewayAmountExactOrLock({
                supabase: supabase ?? undefined,
                parentOrderRef: plan.parentOrderRef,
                childRef: targetChild.childRef,
                gateway: targetChild.gateway,
                expectedMinor: targetChild.totalMinor,
                gatewayMinor: input.expectedGatewayAmountMinor,
                currency: targetChild.currency,
                requestId: req.headers.get('x-request-id') ?? undefined,
                ip,
            });
        }

        // Idempotent attempt recording when DB is configured
        if (supabase) {
            const { data: existing } = await supabase
                .from('payment_attempts')
                .select('id, status, gateway_session_id, amount_minor, currency')
                .eq('idempotency_key', input.idempotencyKey)
                .maybeSingle();

            if (existing) {
                return NextResponse.json({
                    success: true,
                    idempotent: true,
                    attemptId: existing.id,
                    parentOrderRef: plan.parentOrderRef,
                    childRef: targetChild.childRef,
                    gateway: targetChild.gateway,
                    amountMinor: Number(existing.amount_minor),
                    currency: existing.currency,
                    sessionExpiresAt: plan.sessionExpiresAt,
                    sessionTtlSeconds: plan.sessionTtlSeconds,
                    staticPaymentLink: targetChild.staticPaymentLink ?? null,
                });
            }

            await supabase.from('payment_attempts').insert({
                idempotency_key: input.idempotencyKey,
                parent_order_ref: plan.parentOrderRef,
                child_ref: targetChild.childRef,
                gateway: targetChild.gateway,
                amount_minor: targetChild.totalMinor,
                currency: targetChild.currency,
                status: 'initiated',
            });
        }

        return NextResponse.json({
            success: true,
            idempotent: false,
            state: 'PAYMENT_PENDING',
            parentOrderRef: plan.parentOrderRef,
            childRef: targetChild.childRef,
            gateway: targetChild.gateway,
            isSplit: plan.split.isSplit,
            sequence: targetChild.sequence,
            totalChildren: plan.children.length,
            amountMinor: targetChild.totalMinor,
            taxTotalMinor: targetChild.taxTotalMinor,
            currency: targetChild.currency,
            sessionExpiresAt: plan.sessionExpiresAt,
            sessionTtlSeconds: plan.sessionTtlSeconds,
            staticPaymentLink: targetChild.staticPaymentLink ?? null,
            nextStepNoticeAr: plan.split.isSplit
                ? 'تم تثبيت الفاتورة الفرعية الحالية فقط — لن نفتح نافذتي دفع في نفس الوقت.'
                : 'تم تثبيت الفاتورة وجاهز للدفع.',
        });
    } catch (err) {
        if (err instanceof TaxConfigurationError) {
            return NextResponse.json(
                { success: false, code: err.code, error: TAX_UNCONFIGURED_AR_MESSAGE, details: err.message },
                { status: 422 }
            );
        }
        if (err instanceof AmountMismatchLockError) {
            return NextResponse.json(
                {
                    success: false,
                    code: err.code,
                    error: 'تم إيقاف الدفع مؤقتاً لعدم تطابق إجمالي الفاتورة مع مبلغ بوابة الدفع.',
                    expectedMinor: err.expectedMinor,
                    gatewayMinor: err.gatewayMinor,
                    diffMinor: err.diffMinor,
                },
                { status: 409 }
            );
        }
        const message = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ success: false, error: message }, { status: 400 });
    }
}
