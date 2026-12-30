/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  COMBINED CHECKOUT SESSION SERVICE
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Orchestrates the authorized combined-order flow:
 *
 *    selections → server validation → canonical prices → shipping →
 *    ONE invoice → ONE payment intent → ONE Kashier session
 *
 *  Guarantees:
 *  - Exactly one invoice, one `orders` row, one payment intent and one Kashier
 *    session represent the whole purchase. There is never one charge per line.
 *  - The line breakdown is persisted in `orders.items` (jsonb) and mirrored on
 *    `invoices.metadata`, reusing the structures that already exist in the
 *    schema. No new table is required.
 *  - `invoices.amount` / `orders.amount` carry the single authoritative total.
 *  - Idempotency is keyed on `invoices.idempotency_key` exactly as the
 *    single-tier flow does, so a repeated submit never mints a second payable
 *    session.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';
import { KashierGateway } from '../gateways/KashierGateway';
import { FourthwallCheckoutAdapter } from '../gateways/FourthwallCheckoutAdapter';
import { KashierServiceLinkAdapter } from '../gateways/KashierServiceLinkAdapter';
import {
    assertRegionCredentials,
    getMerchantConfig,
    resolveRegion,
    type MerchantRegion,
    type PaymentMethodId,
} from '../merchantResolver';
import { loadPricing, PRICING_VERSION } from '../pricing';
import { createPaymentIntentAttempt } from '../paymentIntentService';
import {
    computeCombinedOrder,
    CombinedOrderValidationError,
    type CombinedLineInput,
    type CombinedOrderTotals,
} from '../combinedOrder';
import {
    CheckoutConflictError,
    CheckoutValidationError,
    markSessionCreationFailed,
    type CheckoutShippingAddress,
} from './checkoutSessionService';
import {
    planPaymentLegs,
    persistPaymentLegs,
    type PaymentLeg,
    type ConsolidatedInvoicePlan,
} from '../multiLegPaymentService';
import { writeInvoiceLinesForExistingInvoice } from '../invoice/invoiceLinePayload';
import {
    assertLegsCoverInvoice,
    discountIsCollectible,
    reportGatewayAmount,
} from '../amountIntegrity';
import type { QuoteLine } from '../quote';
import { PRODUCT_NAMES } from '../quote';

export type { CombinedLineInput };

const round2Safe = (value: number) => Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;

export interface CombinedCheckoutSessionInput {
    lines: CombinedLineInput[];
    email: string;
    fullName: string;
    country?: string;
    userId?: string | null;
    locale?: 'ar' | 'en';
    shippingProviderId?: string;
    /** Client hint only. Never used as an accounting input. */
    shippingCost?: number;
    shippingAddress?: CheckoutShippingAddress;
    promoCode?: string;
    idempotencyKey?: string;
    metadata?: Record<string, unknown>;
    /** Server-resolved affiliate attribution (DB first, cookie fallback). */
    attribution?: {
        affiliateId?: string | null;
        referralCode?: string | null;
        attributionTimestamp?: string | null;
        attributionExpiresAt?: string | null;
    } | null;
    /** Optional client claim, checked against the server total and never trusted. */
    clientReportedTotal?: number;
}

export interface CombinedCheckoutSessionResult {
    invoiceId: string;
    orderId: string;
    orderRef: string;
    /** Kashier's own session id, or null when the provider exposes none. */
    sessionId: string | null;
    sessionUrl: string;
    /** The single authoritative total for the entire combined order. */
    amount: number;
    currency: string;
    region: MerchantRegion;
    merchantId: string;
    paymentMethods: string[];
    environment: string;
    lines: CombinedOrderTotals['lines'];
    subtotal: number;
    shippingCost: number;
    discount: number;
    tax: number;
    shippingTaxAmount: number;
    taxPolicyVersion: string;
    idempotent: boolean;
    paymentLegs?: PaymentLeg[];
    isMultiLeg?: boolean;
    resumeToken?: string;
}

export interface CombinedPaymentSessionParams {
    orderRef: string;
    amount: number;
    currency: string;
    customerEmail: string;
    customerName: string;
    locale?: 'ar' | 'en';
    paymentMethods?: PaymentMethodId[];
    defaultMethod?: PaymentMethodId;
    serverWebhook?: string;
    lines?: CombinedOrderTotals['lines'];
    metadata?: Record<string, unknown>;
}

export interface CombinedPaymentSessionResult {
    sessionId: string | null;
    sessionUrl: string;
    orderId?: string;
    amount?: number;
    currency?: string;
    status?: string;
}

export interface CombinedCheckoutGateway {
    createPaymentSession(params: CombinedPaymentSessionParams): Promise<CombinedPaymentSessionResult>;
}

export function isDirectServiceTier(tierId: string): boolean {
    return (
        tierId === 'coaching_addon' ||
        tierId === 'consultation' ||
        tierId === 'coaching_plus' ||
        tierId === 'bundle_plus' ||
        tierId === 'digital_plus'
    );
}

export function resolveCombinedGateway(
    region: MerchantRegion,
    lines: CombinedOrderTotals['lines']
): CombinedCheckoutGateway {
    if (region === 'EGYPT') {
        return new KashierGateway('egypt');
    }

    const hasServices = lines.some((l) => isDirectServiceTier(l.tierId));
    const hasProducts = lines.some((l) => !isDirectServiceTier(l.tierId));

    if (hasServices && hasProducts) {
        throw new CheckoutValidationError(
            'Cannot combine Fourthwall merchandise/books and direct coaching/consultation services in a single payment session. Please complete separate checkouts for products and services.'
        );
    }

    if (hasServices) {
        return new KashierServiceLinkAdapter();
    }

    return new FourthwallCheckoutAdapter();
}

export interface CombinedCheckoutDeps {
    supabase?: SupabaseClient;
    gatewayFactory?: (region: MerchantRegion) => CombinedCheckoutGateway;
    pricingRows?: () => Promise<Array<{ key: string; value: string }>>;
    generateIdempotencyKey?: () => string;
    fourthwallAdapter?: CombinedCheckoutGateway;
    kashierServiceAdapter?: CombinedCheckoutGateway;
}

function getSupabaseAdmin(): SupabaseClient {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('[CombinedCheckout] Missing Supabase admin env vars.');
    return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

const isUniqueViolation = (code?: string) => code === '23505';

/** Provider merchant identifier derived purely from region + line kinds. */
function expectedProviderMerchant(
    region: MerchantRegion,
    lines: CombinedOrderTotals['lines']
): string {
    if (region === 'EGYPT') return 'kashier_egypt';
    const hasServices = lines.some((line) => isDirectServiceTier(line.tierId));
    const hasProducts = lines.some((line) => !isDirectServiceTier(line.tierId));
    if (hasServices && hasProducts) return 'multi_provider_consolidated';
    return hasServices ? 'kashier_service_link' : 'fourthwall_storefront';
}

type ClientSafePaymentLeg = PaymentLeg & { isPayable?: boolean };

/**
 * Payment legs stored on the invoice carry every provider session URL. Only
 * the currently payable leg may expose its URL; downstream legs stay hidden
 * until the prior leg settles.
 */
function sanitizePaymentLegs(legs: PaymentLeg[], isMultiLeg: boolean): ClientSafePaymentLeg[] {
    if (!isMultiLeg) {
        return legs.map((leg) => ({ ...leg, isPayable: true }));
    }
    return legs.map((leg, index) => ({
        ...leg,
        isPayable: index === 0,
        sessionUrl: index === 0 ? leg.sessionUrl : null,
    }));
}

const CANONICAL_REPLAY_KEYS = [
    'kind',
    'tierId',
    'quantity',
    'unitAmount',
    'amount',
    'taxAmount',
    'shippable',
    'language',
] as const;

/** Stable string form of the priced line breakdown for replay comparison. */
function canonicalLinesForCompare(lines: unknown): string {
    if (!Array.isArray(lines)) return '';
    return JSON.stringify(
        lines.map((raw) => {
            const line = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
            const normalized: Record<string, unknown> = {};
            for (const key of CANONICAL_REPLAY_KEYS) {
                if (key === 'taxAmount') normalized[key] = line[key] ?? 0;
                else if (key === 'language') normalized[key] = line[key] ?? null;
                else if (key === 'shippable') normalized[key] = line[key] === true;
                else normalized[key] = line[key] ?? null;
            }
            return normalized;
        })
    );
}

const numericOr = (value: unknown, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;

/**
 * A replay may only resume the SAME purchase. Anything else (different cart,
 * customer, user, region, currency, total or merchant) is a conflict — reuse
 * of an idempotency key must never leak or mutate another order's session.
 */
function assertReplayMatchesInvoice(
    invoice: {
        amount?: number | null;
        currency?: string | null;
        customer_email?: string | null;
        user_id?: string | null;
        region?: string | null;
        payment_provider_merchant?: string | null;
        metadata?: Record<string, unknown> | null;
    },
    expected: {
        amount: number;
        currency: string;
        email: string;
        userId: string | null;
        region: string;
        providerMerchant: string;
        lines: CombinedOrderTotals['lines'];
    }
): void {
    const metadata = (invoice.metadata || {}) as Record<string, unknown>;
    const mismatches: string[] = [];

    const storedAmount = Number(invoice.amount);
    if (!Number.isFinite(storedAmount) || Math.abs(storedAmount - expected.amount) > 0.005) {
        mismatches.push('amount');
    }
    if (String(invoice.currency || '').toUpperCase() !== expected.currency.toUpperCase()) {
        mismatches.push('currency');
    }
    if (String(invoice.customer_email || '').trim().toLowerCase() !== expected.email.trim().toLowerCase()) {
        mismatches.push('customer_email');
    }
    if (String(invoice.user_id || '') !== String(expected.userId || '')) {
        mismatches.push('user_id');
    }
    if (String(invoice.region || '').toLowerCase() !== expected.region.toLowerCase()) {
        mismatches.push('region');
    }
    if (
        invoice.payment_provider_merchant &&
        invoice.payment_provider_merchant !== expected.providerMerchant
    ) {
        mismatches.push('merchant');
    }
    const storedLines = canonicalLinesForCompare(metadata.lines);
    if (!storedLines || storedLines !== canonicalLinesForCompare(expected.lines)) {
        mismatches.push('lines');
    }

    if (mismatches.length > 0) {
        throw new CheckoutConflictError(
            `This idempotency key is already bound to a different order (${mismatches.join(', ')}). ` +
            'Start a new checkout.'
        );
    }
}

/**
 * Rebuild the response for an order that already exists.
 *
 * `orderRef` is the Kashier-facing reference and is the invoice id (see step 6),
 * but `orderId` must be the real `orders` row id. Returning the invoice id for
 * both would hand the caller a value that looks like an order id and resolves to
 * no order at all, so the order row is read back explicitly.
 *
 * Returns `null` when the invoice has no linked order row yet, which means the
 * caller cannot honour the replay and must surface a conflict instead.
 */
async function buildIdempotentResult(
    supabase: SupabaseClient,
    invoice: {
        id: string;
        amount?: number | null;
        currency?: string | null;
        kashier_session_id?: string | null;
        kashier_session_url?: string | null;
        metadata?: Record<string, unknown> | null;
        customer_email?: string | null;
        user_id?: string | null;
        region?: string | null;
        payment_provider_merchant?: string | null;
    },
    context: {
        totals: CombinedOrderTotals;
        region: MerchantRegion;
        merchantId: string;
        paymentMethods: string[];
        environment: string;
        amount: number;
        currency: string;
        email: string;
        userId: string | null;
        lines: CombinedOrderTotals['lines'];
    }
): Promise<CombinedCheckoutSessionResult | null> {
    assertReplayMatchesInvoice(invoice, {
        amount: context.amount,
        currency: context.currency,
        email: context.email,
        userId: context.userId,
        region: context.region,
        providerMerchant: expectedProviderMerchant(context.region, context.lines),
        lines: context.lines,
    });

    if (!invoice.kashier_session_url) return null;

    const { data: order, error: orderError } = await supabase
        .from('orders')
        .select('id')
        .eq('invoice_id', invoice.id)
        .maybeSingle();

    if (orderError) {
        throw new Error(`[CombinedCheckout] Idempotent order lookup failed: ${orderError.message}`);
    }
    if (!order?.id) return null;

    const metadata = (invoice.metadata || {}) as Record<string, unknown>;
    const storedLines = Array.isArray(metadata.lines)
        ? (metadata.lines as CombinedOrderTotals['lines'])
        : context.totals.lines;
    const isMultiLeg = metadata.is_multi_leg === true;
    const storedLegs = Array.isArray(metadata.payment_legs)
        ? (metadata.payment_legs as PaymentLeg[])
        : undefined;

    return {
        invoiceId: invoice.id,
        orderId: order.id,
        orderRef: invoice.id,
        sessionId: invoice.kashier_session_id ?? null,
        sessionUrl: invoice.kashier_session_url,
        amount: Number(invoice.amount),
        currency: invoice.currency ?? context.currency,
        region: context.region,
        merchantId: context.merchantId,
        paymentMethods: context.paymentMethods,
        environment: context.environment,
        lines: storedLines,
        subtotal: numericOr(metadata.subtotal, context.totals.subtotal),
        shippingCost: numericOr(metadata.shipping_cost, context.totals.shippingCost),
        discount: numericOr(metadata.discount, context.totals.discount),
        tax: numericOr(metadata.tax, context.totals.tax),
        shippingTaxAmount: numericOr(metadata.shipping_tax_amount, context.totals.shippingTaxAmount),
        taxPolicyVersion:
            typeof metadata.tax_policy_version === 'string'
                ? metadata.tax_policy_version
                : context.totals.taxPolicyVersion,
        idempotent: true,
        isMultiLeg,
        paymentLegs: storedLegs ? sanitizePaymentLegs(storedLegs, isMultiLeg) : undefined,
        resumeToken:
            typeof metadata.guest_resume_token === 'string'
                ? metadata.guest_resume_token
                : undefined,
    };
}

const ADDON_LINE_NAME = '1-on-1 Online Coaching';

/**
 * Build the `invoice_lines` payload from the authoritative combined totals.
 * Line totals sum to the invoice amount by construction: goods + services +
 * shipping − discount. Tax is inclusive and informational, so it never moves a
 * line total.
 */
export function buildCombinedInvoiceLines(
    totals: CombinedOrderTotals,
    currency: string
): QuoteLine[] {
    const source = `pricing:${PRICING_VERSION}:combined`;
    let position = 0;
    const lines: QuoteLine[] = totals.lines.map((line) => ({
        line_type: line.kind === 'consultation' ? 'service' : line.kind,
        sku: line.tierId,
        name_snapshot:
            line.kind === 'addon'
                ? ADDON_LINE_NAME
                : PRODUCT_NAMES[line.tierId] || line.tierId,
        language: line.kind === 'product' ? line.language : null,
        edition: null,
        qty: line.quantity,
        unit_price: line.unitAmount,
        discount_amount: 0,
        tax_amount: line.taxAmount ?? 0,
        line_total: line.amount,
        currency: currency as QuoteLine['currency'],
        source,
        position: position++,
        metadata: { combined: true },
    }));

    if (totals.shippingCost > 0) {
        lines.push({
            line_type: 'shipping',
            sku: null,
            name_snapshot: 'Shipping',
            language: null,
            edition: null,
            qty: 1,
            unit_price: totals.shippingCost,
            discount_amount: 0,
            tax_amount: totals.shippingTaxAmount,
            line_total: totals.shippingCost,
            currency: currency as QuoteLine['currency'],
            source: `shipping:${totals.shippingProviderId ?? 'eg_standard'}`,
            position: position++,
            metadata: { combined: true, provider_id: totals.shippingProviderId },
        });
    }

    if (totals.discount > 0) {
        lines.push({
            line_type: 'discount',
            sku: null,
            name_snapshot: 'Discount',
            language: null,
            edition: null,
            qty: 1,
            unit_price: totals.discount,
            discount_amount: 0,
            tax_amount: 0,
            line_total: -totals.discount,
            currency: currency as QuoteLine['currency'],
            source: 'promo',
            position: position++,
            metadata: { combined: true },
        });
    }

    return lines;
}

export async function createCombinedCheckoutSession(
    input: CombinedCheckoutSessionInput,
    deps: CombinedCheckoutDeps = {}
): Promise<CombinedCheckoutSessionResult> {
    const supabase = deps.supabase || getSupabaseAdmin();

    // ── 1. Server-side region / merchant / currency resolution (never client) ──
    const region = resolveRegion({ country: input.country });
    // GLOBAL collects through Fourthwall (books) or fixed Kashier payment links
    // (services) and never opens a Kashier merchant session, so the GLOBAL
    // merchant keys must not gate it. A non-throwing read keeps the fail-closed
    // guarantee where the keys are actually used (EGYPT session creation).
    const merchant = region === 'EGYPT' ? assertRegionCredentials(region) : getMerchantConfig('GLOBAL');
    const currency = region === 'EGYPT' ? merchant.currency : 'USD';
    const environment = merchant.mode;

    if (!input.email || !/^\S+@\S+\.\S+$/.test(input.email)) {
        throw new CheckoutValidationError('A valid customer email is required.');
    }
    if (!input.fullName || input.fullName.trim().length < 2) {
        throw new CheckoutValidationError('Customer full name is required.');
    }

    // ── 2. Authoritative combined total from the canonical pricing system ─────
    const rowLoader = deps.pricingRows || (async () => {
        const { data } = await supabase.from('admin_settings').select('key, value');
        return (data || []) as Array<{ key: string; value: string }>;
    });
    const pricing = await loadPricing(rowLoader);

    let totals: CombinedOrderTotals;
    try {
        totals = computeCombinedOrder(pricing, {
            lines: input.lines,
            region: region === 'EGYPT' ? 'EGYPT' : 'GLOBAL',
            currency,
            shippingProviderId: input.shippingProviderId,
            legacyClientShippingCost: input.shippingCost,
            promoCode: input.promoCode,
            clientReportedTotal: input.clientReportedTotal,
        });
    } catch (error) {
        if (error instanceof CombinedOrderValidationError) {
            throw new CheckoutValidationError(error.message);
        }
        throw error;
    }

    // A physical order — local or international — requires shipping details.
    if (totals.requiresShipping) {
        const addr = input.shippingAddress;
        if (!addr?.address || !addr?.city) {
            throw new CheckoutValidationError(
                region === 'EGYPT'
                    ? 'Egypt physical orders require a shipping address and city.'
                    : 'International physical orders require a shipping address and city.'
            );
        }
    }

    const amount = totals.total;
    const idempotencyKey = input.idempotencyKey
        || (deps.generateIdempotencyKey ? deps.generateIdempotencyKey() : randomUUID());

    // A discount the destination gateways cannot collect must never reach the
    // invoice: the customer would be charged more than the invoice promises
    // (Fourthwall carts carry no discount field, service payment links are fixed).
    const collectibility = discountIsCollectible({
        region: region === 'EGYPT' ? 'EGYPT' : 'GLOBAL',
        discount: totals.discount,
        merchandiseSubtotal: round2Safe(
            totals.lines.filter((line) => !isDirectServiceTier(line.tierId))
                .reduce((sum, line) => sum + line.amount, 0)
        ),
        serviceSubtotal: round2Safe(
            totals.lines.filter((line) => isDirectServiceTier(line.tierId))
                .reduce((sum, line) => sum + line.amount, 0)
        ),
    });
    if (!collectibility.collectible) {
        throw new CheckoutValidationError(
            `This discount cannot be applied to the services in this cart ` +
            `(${collectibility.uncollectible.toFixed(2)} ${currency} of the discount has nothing ` +
            'to be taken from). Remove a service from the cart or use a smaller discount.'
        );
    }

    // ── 3. Idempotency: never mint a second payable session ──────────────────
    const { data: existing, error: lookupError } = await supabase
        .from('invoices')
        .select('id, amount, currency, kashier_session_id, kashier_session_url, metadata, customer_email, user_id, region, payment_provider_merchant')
        .eq('idempotency_key', idempotencyKey)
        .maybeSingle();

    if (lookupError) {
        throw new Error(`[CombinedCheckout] Idempotency lookup failed: ${lookupError.message}`);
    }

    // The line breakdown travels with the invoice so the payable artifact is
    // self-describing even before the `orders` row is linked.
    const orderLines = totals.lines.map((line) => ({
        kind: line.kind,
        tierId: line.tierId,
        quantity: line.quantity,
        unitAmount: line.unitAmount,
        amount: line.amount,
        taxAmount: line.taxAmount ?? 0,
        shippable: line.shippable,
        language: line.language ?? null,
    }));

    if (existing?.id) {
        const replayed = await buildIdempotentResult(supabase, existing, {
            totals,
            region,
            merchantId: merchant.merchantId,
            paymentMethods: merchant.paymentMethods,
            environment,
            amount,
            currency,
            email: input.email,
            userId: input.userId || null,
            lines: totals.lines,
        });
        if (replayed) return replayed;

        throw new CheckoutConflictError(
            'A combined checkout for this idempotency key is already in progress. Retry shortly or start a new checkout.'
        );
    }

    // ── 3.5 Plan payment legs (Consolidated Internal Invoice Architecture) ──
    // Decomposes cart into independent provider legs tied to this purchase
    const legPlan = planPaymentLegs({
        invoiceId: randomUUID(), // Temporary ID for planning; updated once invoice is created
        region: region === 'EGYPT' ? 'EGYPT' : 'GLOBAL',
        currency,
        lines: orderLines,
        shippingCost: totals.shippingCost,
        discount: totals.discount,
    });

    // The legs are what the gateways will collectively collect. If they do not
    // add up to the invoice total, stop here — before a payable invoice exists.
    assertLegsCoverInvoice({
        invoiceAmount: amount,
        currency,
        legs: legPlan.legs.map((leg) => ({
            provider: leg.provider,
            amount: leg.amount,
            currency: leg.currency,
        })),
        context: 'combined_checkout.leg_plan',
    });

    // ── 4. ONE invoice for the entire combined order ─────────────────────────
    const isServiceOrder = totals.lines.every((l) => isDirectServiceTier(l.tierId));
    const isMultiLegOrder = legPlan.isMultiLeg;
    const gatewayName = region === 'EGYPT'
        ? 'kashier'
        : (isMultiLegOrder ? 'multi_leg' : (isServiceOrder ? 'kashier' : 'fourthwall'));
    const providerMerchant = region === 'EGYPT'
        ? `kashier_${region.toLowerCase()}`
        : (isMultiLegOrder ? 'multi_provider_consolidated' : (isServiceOrder ? 'kashier_service_link' : 'fourthwall_storefront'));
    const paymentMethodName = region === 'EGYPT'
        ? 'kashier'
        : (isMultiLegOrder ? 'multi_leg' : (isServiceOrder ? 'kashier_link' : 'fourthwall'));

    let invoiceId: string;
    const guestResumeToken = randomUUID();
    {
        const { data: invoice, error: insertError } = await supabase
            .from('invoices')
            .insert({
                user_id: input.userId || null,
                gateway: gatewayName,
                status: 'pending',
                payment_status: 'pending',
                tier_id: totals.primaryTierId,
                amount,
                currency,
                payment_provider_merchant: providerMerchant,
                region: region.toLowerCase(),
                shipping_cost: totals.shippingCost,
                discount_amount: totals.discount,
                promo_code: input.promoCode || null,
                customer_email: input.email,
                customer_name: input.fullName,
                phone_number: input.shippingAddress?.phone || null,
                idempotency_key: idempotencyKey,
                affiliate_id: input.attribution?.affiliateId || null,
                referral_code: input.attribution?.referralCode || null,
                attribution_timestamp: input.attribution?.attributionTimestamp || null,
                attribution_expires_at: input.attribution?.attributionExpiresAt || null,
                metadata: {
                    ...(input.metadata || {}),
                    guest_resume_token: guestResumeToken,
                    order_kind: 'combined',
                    lines: orderLines,
                    subtotal: totals.subtotal,
                    tax: totals.tax,
                    shipping_tax_amount: totals.shippingTaxAmount,
                    tax_policy_version: totals.taxPolicyVersion,
                    shipping_provider_id: totals.shippingProviderId,
                    is_multi_leg: isMultiLegOrder,
                },
            })
            .select('id')
            .single();

        if (insertError || !invoice) {
            if (isUniqueViolation(insertError?.code)) {
                const { data: winner, error: winnerError } = await supabase
                    .from('invoices')
                    .select('id, amount, currency, kashier_session_id, kashier_session_url, metadata, customer_email, user_id, region, payment_provider_merchant')
                    .eq('idempotency_key', idempotencyKey)
                    .maybeSingle();
                if (winnerError || !winner) {
                    throw new Error(`[CombinedCheckout] Idempotency race unresolvable: ${winnerError?.message}`);
                }
                const replayed = await buildIdempotentResult(supabase, winner, {
                    totals,
                    region,
                    merchantId: merchant.merchantId,
                    paymentMethods: merchant.paymentMethods,
                    environment,
                    amount,
                    currency,
                    email: input.email,
                    userId: input.userId || null,
                    lines: totals.lines,
                });
                if (replayed) return replayed;
                throw new CheckoutConflictError(
                    'A concurrent combined checkout for this idempotency key is already in progress. Retry shortly.'
                );
            }
            throw new Error(`[CombinedCheckout] Failed to create invoice: ${insertError?.message}`);
        }
        invoiceId = invoice.id;
    }

    // ── 5. ONE order row, linked to the invoice, carrying the line breakdown ──
    const orderId = randomUUID();
    {
        const { error: orderError } = await supabase.from('orders').insert({
            id: orderId,
            invoice_id: invoiceId,
            user_id: input.userId || null,
            fullname: input.fullName,
            email: input.email,
            phone: input.shippingAddress?.phone || null,
            address: input.shippingAddress?.address ?? null,
            city: input.shippingAddress?.city ?? null,
            country: input.shippingAddress?.country ?? (region === 'EGYPT' ? 'EG' : 'US'),
            postalcode: input.shippingAddress?.zipCode ?? null,
            amount,
            status: 'pending',
            items: orderLines,
            region: region.toLowerCase(),
            currency,
            payment_provider_merchant: providerMerchant,
            payment_status: 'pending',
            payment_method: paymentMethodName,
            source_channel: 'web_checkout',
        });

        if (orderError) {
            // Do not leave an orphan payable invoice behind.
            await supabase.from('invoices').delete().eq('id', invoiceId);
            throw new Error(`[CombinedCheckout] Failed to create order: ${orderError.message}`);
        }
    }

    // ── 5.1 Persist the frozen accounting lines ──────────────────────────────
    // `invoice_lines` is what fulfillment/entitlements read. Without these rows a
    // combined order could only ever grant the primary product, so the whole
    // cart is written here exactly as it was priced.
    const invoiceLines = buildCombinedInvoiceLines(totals, currency);
    try {
        await writeInvoiceLinesForExistingInvoice(supabase, {
            invoiceId,
            orderId,
            amount,
            lines: invoiceLines,
        });
    } catch (lineError) {
        await supabase.from('orders').delete().eq('id', orderId);
        await supabase.from('invoices').delete().eq('id', invoiceId);
        throw new Error(
            `[CombinedCheckout] Failed to persist invoice lines: ${
                lineError instanceof Error ? lineError.message : String(lineError)
            }`
        );
    }

    // ── 5.5 Bind payment legs to authoritative invoice and persist ───────────
    const boundLegs: PaymentLeg[] = legPlan.legs.map((leg) => ({
        ...leg,
        invoiceId,
    }));

    // ── 6. ONE payment intent for the whole total ────────────────────────────
    const orderRef = invoiceId;
    const amountMinor = Math.round(amount * 100);

    const intent = await createPaymentIntentAttempt(
        {
            invoiceId,
            provider: gatewayName,
            merchantReference: orderRef,
            amountMinor,
            currency,
            environment,
            metadata: {
                region,
                orderKind: 'combined',
                lines: orderLines,
                subtotal: totals.subtotal,
                tax: totals.tax,
                taxPolicyVersion: totals.taxPolicyVersion,
                shippingCost: totals.shippingCost,
                shippingTaxAmount: totals.shippingTaxAmount,
                discount: totals.discount,
                idempotencyKey,
                isMultiLeg: isMultiLegOrder,
            },
        },
        supabase
    );

    // ── 7. Sessions generation (Multi-Leg or Single Gateway) ─────────────────
    let session: CombinedPaymentSessionResult;
    let finalLegs = boundLegs;

    // A failed session mint must leave NO half-pending order: the invoice and
    // intent are terminal `failed` (audit trail + idempotency lock), and the
    // order is closed as failed instead of sitting in `pending` forever.
    const failCombinedSession = async (error: unknown): Promise<void> => {
        await markSessionCreationFailed(supabase, {
            invoiceId,
            intentId: intent.id,
            intentMetadata: (intent.metadata || {}) as Record<string, unknown>,
            error,
        });
        await Promise.all([
            supabase
                .from('invoices')
                .update({ status: 'failed', updated_at: new Date().toISOString() })
                .eq('id', invoiceId),
            supabase
                .from('orders')
                .update({ status: 'failed', payment_status: 'failed' })
                .eq('id', orderId),
        ]);
    };

    if (isMultiLegOrder) {
        // Multi-leg cart: create sessions for each independent provider leg
        const fourthwallAdapter = deps.fourthwallAdapter || new FourthwallCheckoutAdapter();
        const kashierServiceAdapter = deps.kashierServiceAdapter || new KashierServiceLinkAdapter();

        const sessionLegs: PaymentLeg[] = [];
        let primarySessionUrl = '';

        for (const leg of boundLegs) {
            try {
                if (leg.provider === 'fourthwall') {
                    const fwRes = await fourthwallAdapter.createPaymentSession({
                        orderRef: `${orderRef}-L${leg.legIndex}`,
                        amount: leg.amount,
                        currency: leg.currency,
                        customerEmail: input.email,
                        customerName: input.fullName,
                        locale: input.locale || 'en',
                        lines: leg.items as unknown as CombinedOrderTotals['lines'],
                        metadata: {
                            invoiceId,
                            legId: leg.id,
                            legIndex: leg.legIndex,
                        },
                    });
                    reportGatewayAmount({
                        context: `combined_checkout.multi_leg.fourthwall.leg_${leg.legIndex}`,
                        invoiceAmount: leg.amount,
                        gatewayAmount: fwRes.amount,
                        currency: leg.currency,
                    });
                    leg.sessionUrl = fwRes.sessionUrl;
                    leg.providerReference = fwRes.sessionId || fwRes.orderId || null;
                    if (!primarySessionUrl) primarySessionUrl = fwRes.sessionUrl;
                } else if (leg.provider === 'kashier') {
                    const kashierRes = await kashierServiceAdapter.createPaymentSession({
                        orderRef: `${orderRef}-L${leg.legIndex}`,
                        amount: leg.amount,
                        currency: leg.currency,
                        customerEmail: input.email,
                        customerName: input.fullName,
                        locale: input.locale || 'en',
                        lines: leg.items as unknown as CombinedOrderTotals['lines'],
                        metadata: {
                            invoiceId,
                            legId: leg.id,
                            legIndex: leg.legIndex,
                        },
                    });
                    reportGatewayAmount({
                        context: `combined_checkout.multi_leg.kashier.leg_${leg.legIndex}`,
                        invoiceAmount: leg.amount,
                        gatewayAmount: kashierRes.amount,
                        currency: leg.currency,
                    });
                    leg.sessionUrl = kashierRes.sessionUrl;
                    leg.providerReference = kashierRes.sessionId || null;
                    if (!primarySessionUrl) primarySessionUrl = kashierRes.sessionUrl;
                }
                sessionLegs.push(leg);
            } catch (legErr) {
                leg.status = 'failed';
                sessionLegs.push(leg);
                console.error(`[CombinedCheckout] Leg ${leg.legIndex} (${leg.provider}) session failed:`, legErr);
                await failCombinedSession(legErr);
                throw legErr;
            }
        }

        finalLegs = sessionLegs;
        session = {
            sessionId: `multi_leg_${invoiceId}`,
            sessionUrl: primarySessionUrl || '#',
            amount,
            currency,
            status: 'PENDING_MULTI_LEG',
        };
    } else {
        // Single provider session (Egypt, pure books, or pure service)
        const gateway = deps.gatewayFactory
            ? deps.gatewayFactory(region)
            : resolveCombinedGateway(region, totals.lines);

        try {
            session = await gateway.createPaymentSession({
                orderRef,
                amount,
                currency,
                customerEmail: input.email,
                customerName: input.fullName,
                locale: input.locale || 'en',
                paymentMethods: merchant.paymentMethods,
                defaultMethod: merchant.defaultMethod,
                serverWebhook: merchant.webhookUrl,
                lines: totals.lines,
                metadata: {
                    ...(input.metadata || {}),
                    order_kind: 'combined',
                    subtotal: totals.subtotal,
                    tax: totals.tax,
                    taxPolicyVersion: totals.taxPolicyVersion,
                    shippingCost: totals.shippingCost,
                    shippingTaxAmount: totals.shippingTaxAmount,
                    discount: totals.discount,
                    idempotencyKey,
                },
            });
            reportGatewayAmount({
                context: `combined_checkout.single_gateway.${gatewayName}`,
                invoiceAmount: amount,
                gatewayAmount: session.amount,
                currency,
            });
            if (finalLegs.length === 1) {
                finalLegs[0].sessionUrl = session.sessionUrl;
                finalLegs[0].providerReference = session.sessionId;
            }
        } catch (error) {
            await failCombinedSession(error);
            throw error;
        }
    }

    // Persist payment legs to table and mirror to invoice metadata
    await persistPaymentLegs(supabase, finalLegs);

    // ── 8. Link the session to the invoice, the order and the intent ─────────
    const providerSessionId = session.sessionId ?? null;
    const { error: linkError } = await supabase
        .from('invoices')
        .update({
            kashier_session_id: providerSessionId,
            kashier_session_url: session.sessionUrl,
            kashier_order_id: orderRef,
            gateway_reference_id: providerSessionId,
            metadata: {
                ...(input.metadata || {}),
                guest_resume_token: guestResumeToken,
                order_kind: 'combined',
                lines: orderLines,
                subtotal: totals.subtotal,
                shipping_cost: totals.shippingCost,
                discount: totals.discount,
                promo_code: input.promoCode || null,
                tax: totals.tax,
                shipping_tax_amount: totals.shippingTaxAmount,
                tax_policy_version: totals.taxPolicyVersion,
                shipping_provider_id: totals.shippingProviderId,
                is_multi_leg: isMultiLegOrder,
                invoice_total: amount,
                currency,
                payment_legs: finalLegs,
            },
            updated_at: new Date().toISOString(),
        })
        .eq('id', invoiceId);

    if (linkError) {
        throw new Error(`[CombinedCheckout] Failed to persist session linkage: ${linkError.message}`);
    }

    await supabase
        .from('orders')
        .update({
            external_order_id: providerSessionId,
            external_payment_reference: providerSessionId,
        })
        .eq('id', orderId);

    await supabase
        .from('payment_intents')
        .update({
            provider_order_id: providerSessionId,
            status: 'pending',
            metadata: {
                ...(intent.metadata || {}),
                session_url: session.sessionUrl,
                payment_legs: finalLegs,
            },
            updated_at: new Date().toISOString(),
        })
        .eq('id', intent.id);

    // P0: Sanitize payment legs for public client response.
    // Store complete provider-session information on the server (persisted above).
    // Return only the currently payable leg's session URL to the client.
    // Set all downstream pending legs' sessionUrl values to null in the initial public response.
    const clientSafeLegs = sanitizePaymentLegs(finalLegs, isMultiLegOrder);

    return {
        invoiceId,
        orderId,
        orderRef,
        sessionId: providerSessionId,
        sessionUrl: session.sessionUrl,
        amount,
        currency,
        region,
        merchantId: merchant.merchantId,
        paymentMethods: merchant.paymentMethods,
        environment,
        lines: totals.lines,
        subtotal: totals.subtotal,
        shippingCost: totals.shippingCost,
        discount: totals.discount,
        tax: totals.tax,
        shippingTaxAmount: totals.shippingTaxAmount,
        taxPolicyVersion: totals.taxPolicyVersion,
        idempotent: false,
        paymentLegs: clientSafeLegs,
        isMultiLeg: isMultiLegOrder,
        resumeToken: guestResumeToken,
    };
}
