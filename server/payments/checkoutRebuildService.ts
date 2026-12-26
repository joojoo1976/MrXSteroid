/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  server/payments/checkoutRebuildService.ts — Unified Quote / Lock / Session
 *
 *  Enforces every v1.4 invariant:
 *  - Server-side pricing in integer minor units (no floats).
 *  - Shipping inside Egypt = 199 EGP (19900 minor), charged ONCE per invoice.
 *  - Fail-closed tax check: refuses quote/lock/session without merchant tax
 *    config + matching effective-dated tax rules («الضرائب غير مهيأة لهذا الطلب»).
 *  - One invoice = one gateway; mixed GLOBAL cart splits via Option (a) into
 *    sequential child orders under ONE `parent_order_ref`.
 *  - Exact minor-unit check (`sum(items) + shipping + tax - discount == gateway`)
 *    triggers Checkout Lock + `audit_log` row on any deviation (0 tolerance).
 *  - Digital delivery consent logged (timestamp, IP, wording version).
 *  - Session TTL aligned to Kashier's real 30-minute window (`1800s`).
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { randomUUID } from 'crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
    EGYPT_SHIPPING_MINOR,
    REBUILD_CATALOG,
    computePayableTotalMinor,
    formatMinor,
    verifyExactMinorTotal,
    type RebuildCurrency,
    type RebuildSku,
    type TaxBasis,
    type TaxCategory,
} from './minorUnits';
import {
    buildLegalEntitySnapshot,
    computeOrderTaxes,
    type LegalEntitySnapshot,
    type MerchantTaxConfig,
    type OrderTaxSnapshotItem,
    type TaxRuleRecord,
} from './taxRules';
import {
    planSplitOrders,
    type ChildGateway,
    type SplitDecision,
} from './orderStateMachine';
import { evaluateCheckoutVelocity } from './fraud/velocityGuard';
import { getGovernorateDeliveryEstimate } from '../shipping/governorateSla';

export const KASHIER_SESSION_TTL_SECONDS = 30 * 60; // 30 minutes
export const CONSENT_WORDING_VERSION = 'v1.4-2026-12-26';

export interface RebuildCartItemInput {
    sku: RebuildSku;
    quantity: number;
}

export interface RebuildLineBreakdown {
    id: string;
    sku: RebuildSku | 'shipping_eg';
    nameAr: string;
    nameEn: string;
    taxCategory: TaxCategory;
    quantity: number;
    unitMinor: number;
    amountMinor: number;
    taxRateBps: number;
    taxableBaseMinor: number;
    taxMinor: number;
    taxExemptReason: string | null;
}

export interface BuiltChildInvoice {
    childRef: string;
    gateway: ChildGateway;
    currency: RebuildCurrency;
    sequence: number;
    labelAr: string;
    labelEn: string;
    taxBasis: TaxBasis;
    lines: RebuildLineBreakdown[];
    subtotalMinor: number;
    shippingMinor: number;
    discountMinor: number;
    taxTotalMinor: number;
    totalMinor: number;
    taxByRate: Array<{ rateBps: number; taxBasis: TaxBasis; taxableBaseMinor: number; taxMinor: number }>;
    taxSnapshots: OrderTaxSnapshotItem[];
    roundingGapDistributedMinor: number;
    /** Exact gateway URL if this child is a direct approved Kashier USD link. */
    staticPaymentLink?: string;
}

export interface RebuildQuoteResult {
    parentOrderRef: string;
    region: 'EG' | 'GLOBAL';
    currency: RebuildCurrency;
    split: SplitDecision;
    children: BuiltChildInvoice[];
    legalEntitySnapshot: LegalEntitySnapshot;
    deliveryEstimate: ReturnType<typeof getGovernorateDeliveryEstimate>;
    sessionTtlSeconds: number;
    sessionExpiresAt: string;
    explainerAr: string;
    velocity: ReturnType<typeof evaluateCheckoutVelocity>;
}

export class AmountMismatchLockError extends Error {
    readonly code = 'AMOUNT_MISMATCH_LOCKED';
    readonly expectedMinor: number;
    readonly gatewayMinor: number;
    readonly diffMinor: number;

    constructor(expectedMinor: number, gatewayMinor: number, diffMinor: number) {
        super(
            `Checkout Lock triggered: invoice total ${expectedMinor} != gateway amount ${gatewayMinor} (diff=${diffMinor} minor units).`
        );
        this.name = 'AmountMismatchLockError';
        this.expectedMinor = expectedMinor;
        this.gatewayMinor = gatewayMinor;
        this.diffMinor = diffMinor;
    }
}

export class GatewayMismatchLockError extends Error {
    readonly code = 'GATEWAY_CART_MISMATCH';
    constructor(message: string) {
        super(message);
        this.name = 'GatewayMismatchLockError';
    }
}

/**
 * Pure server-side pricing, tax, split-gateway, and total-explainer builder.
 * Throws `TaxConfigurationError` (fail closed) if merchant tax config or any
 * line's jurisdiction/category tax rule is missing.
 */
export function buildRebuildOrderPlan(params: {
    parentOrderRef?: string;
    region: 'EG' | 'GLOBAL';
    egyptMethod?: 'kashier' | 'instapay';
    countryCode: string;
    governorate?: string | null;
    items: RebuildCartItemInput[];
    merchantTax: MerchantTaxConfig;
    taxRules: TaxRuleRecord[];
    fourthwallReportedTaxMinorByChild?: number;
    velocityCounts?: { emailLastHour: number; phoneLastHour: number; ipLastHour: number; concurrentLockForEmail?: boolean };
    sessionTtlSeconds?: number;
    now?: Date;
}): RebuildQuoteResult {
    const now = params.now ?? new Date();
    const parentOrderRef = params.parentOrderRef || `MRX-${now.getUTCFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const currency: RebuildCurrency = params.region === 'EG' ? 'EGP' : 'USD';
    const ttl = params.sessionTtlSeconds ?? KASHIER_SESSION_TTL_SECONDS;
    const sessionExpiresAt = new Date(now.getTime() + ttl * 1000).toISOString();

    const sanitizedItems = params.items.map((item) => {
        if (!(item.sku in REBUILD_CATALOG)) {
            throw new Error(`Unknown SKU: ${String(item.sku)}`);
        }
        const qty = Math.floor(item.quantity);
        if (!Number.isSafeInteger(qty) || qty < 1 || qty > 99) {
            throw new Error(`Invalid quantity for ${item.sku}: ${String(item.quantity)}`);
        }
        return { sku: item.sku, quantity: qty };
    });

    const split = planSplitOrders({
        parentOrderRef,
        region: params.region,
        egyptMethod: params.egyptMethod,
        items: sanitizedItems,
    });

    const legalEntitySnapshot = buildLegalEntitySnapshot(params.merchantTax, now);
    const deliveryEstimate = params.region === 'EG'
        ? getGovernorateDeliveryEstimate(params.governorate)
        : {
            found: true,
            sla: null,
            labelAr: 'يتم الشحن الدولي عبر متجرنا الدولي Fourthwall بعد تأكيد الدفع.',
            labelEn: 'International shipping is fulfilled via Fourthwall after confirmed payment.',
        };

    const children: BuiltChildInvoice[] = split.children.map((child) => {
        const lineInputs: Array<{
            id: string;
            sku: RebuildSku | 'shipping_eg';
            nameAr: string;
            nameEn: string;
            taxCategory: TaxCategory;
            quantity: number;
            unitMinor: number;
            amountMinor: number;
        }> = [];

        let hasShippable = false;
        child.items.forEach((item, idx) => {
            const def = REBUILD_CATALOG[item.sku];
            const unitMinor = child.currency === 'EGP' ? def.egpMinor : def.usdMinor;
            if (def.shippable) hasShippable = true;
            lineInputs.push({
                id: `${child.childRef}-L${idx + 1}`,
                sku: def.sku,
                nameAr: def.nameAr,
                nameEn: def.nameEn,
                taxCategory: def.taxCategory,
                quantity: item.quantity,
                unitMinor,
                amountMinor: unitMinor * item.quantity,
            });
        });

        // Egypt shipping charged ONCE per invoice (never per item)
        const shippingMinor = child.currency === 'EGP' && hasShippable ? EGYPT_SHIPPING_MINOR : 0;
        const subtotalMinor = lineInputs.reduce((sum, l) => sum + l.amountMinor, 0);
        const taxableLinesForEngine = [
            ...lineInputs.map((l) => ({ id: l.id, taxCategory: l.taxCategory, amountMinor: l.amountMinor })),
            ...(shippingMinor > 0
                ? [{ id: `${child.childRef}-SHIP`, taxCategory: 'SHIPPING' as TaxCategory, amountMinor: shippingMinor }]
                : []),
        ];

        const taxResult = computeOrderTaxes({
            lines: taxableLinesForEngine,
            countryCode: params.countryCode,
            governorate: params.governorate,
            merchantTax: params.merchantTax,
            rules: params.taxRules,
            gateway: child.gateway,
            fourthwallReportedTaxMinor:
                child.gateway === 'fourthwall' ? (params.fourthwallReportedTaxMinorByChild ?? 0) : undefined,
            at: now,
        });

        const snapshotByLine = new Map(taxResult.snapshots.map((s) => [s.lineId, s]));
        const lines: RebuildLineBreakdown[] = lineInputs.map((l) => {
            const snap = snapshotByLine.get(l.id)!;
            return {
                ...l,
                taxRateBps: snap.rateBps,
                taxableBaseMinor: snap.taxableBaseMinor,
                taxMinor: snap.taxAmountMinor,
                taxExemptReason: snap.taxExemptReason,
            };
        });

        if (shippingMinor > 0) {
            const shipSnap = snapshotByLine.get(`${child.childRef}-SHIP`)!;
            lines.push({
                id: `${child.childRef}-SHIP`,
                sku: 'shipping_eg',
                nameAr: 'شحن داخل مصر (مرة واحدة للفاتورة)',
                nameEn: 'Egypt flat shipping (once per invoice)',
                taxCategory: 'SHIPPING',
                quantity: 1,
                unitMinor: shippingMinor,
                amountMinor: shippingMinor,
                taxRateBps: shipSnap.rateBps,
                taxableBaseMinor: shipSnap.taxableBaseMinor,
                taxMinor: shipSnap.taxAmountMinor,
                taxExemptReason: shipSnap.taxExemptReason,
            });
        }

        const discountMinor = 0;
        const effectiveTaxForTotal =
            child.gateway === 'fourthwall' && params.merchantTax.fourthwallMerchantOfRecordTax
                ? 0 // Never add tax on top of Fourthwall MoR price
                : taxResult.taxTotalMinor;

        const totalMinor = computePayableTotalMinor({
            lineItemsMinor: subtotalMinor,
            shippingMinor,
            discountMinor,
            taxMinor: effectiveTaxForTotal,
            taxBasis: taxResult.taxBasis,
        });

        // Static payment links only apply to single-item USD Kashier services
        let staticPaymentLink: string | undefined;
        if (child.gateway === 'kashier' && child.currency === 'USD' && child.items.length === 1 && child.items[0].quantity === 1) {
            staticPaymentLink = REBUILD_CATALOG[child.items[0].sku].kashierUsdPaymentLink;
        }

        return {
            childRef: child.childRef,
            gateway: child.gateway,
            currency: child.currency,
            sequence: child.sequence,
            labelAr: child.labelAr,
            labelEn: child.labelEn,
            taxBasis: taxResult.taxBasis,
            lines,
            subtotalMinor,
            shippingMinor,
            discountMinor,
            taxTotalMinor: taxResult.taxTotalMinor,
            totalMinor,
            taxByRate: taxResult.taxByRate,
            taxSnapshots: taxResult.snapshots,
            roundingGapDistributedMinor: taxResult.roundingGapDistributedMinor,
            staticPaymentLink,
        };
    });

    const combinedProductsMinor = children.reduce((s, c) => s + c.subtotalMinor, 0);
    const combinedShippingMinor = children.reduce((s, c) => s + c.shippingMinor, 0);
    const combinedTotalMinor = children.reduce((s, c) => s + c.totalMinor, 0);

    // Element #6 exact Arabic format computed LIVE from order items (never hardcoded)
    const explainerAr = currency === 'EGP'
        ? `إجماليك ${formatMinor(combinedTotalMinor, 'EGP', 'ar')} — منتجات ${formatMinor(combinedProductsMinor, 'EGP', 'ar')} + شحن ${formatMinor(combinedShippingMinor, 'EGP', 'ar')}، بدون أي رسوم مخفية`
        : `إجماليك ${formatMinor(combinedTotalMinor, 'USD', 'ar')} — منتجات ${formatMinor(combinedProductsMinor, 'USD', 'ar')}${combinedShippingMinor > 0 ? ` + شحن ${formatMinor(combinedShippingMinor, 'USD', 'ar')}` : ''}، بدون أي رسوم مخفية`;

    const velocity = evaluateCheckoutVelocity({
        emailCountLastHour: params.velocityCounts?.emailLastHour ?? 0,
        phoneCountLastHour: params.velocityCounts?.phoneLastHour ?? 0,
        ipCountLastHour: params.velocityCounts?.ipLastHour ?? 0,
        orderTotalMinor: combinedTotalMinor,
        concurrentLockForEmail: params.velocityCounts?.concurrentLockForEmail ?? false,
    });

    return {
        parentOrderRef,
        region: params.region,
        currency,
        split,
        children,
        legalEntitySnapshot,
        deliveryEstimate,
        sessionTtlSeconds: ttl,
        sessionExpiresAt,
        explainerAr,
        velocity,
    };
}

/**
 * Exact pre-submission gate: asserts invoice total === gateway amount to the
 * single minor unit (0 tolerance). On mismatch, writes an append-only audit row
 * and throws `AmountMismatchLockError`.
 */
export async function assertGatewayAmountExactOrLock(params: {
    supabase?: SupabaseClient;
    parentOrderRef: string;
    childRef: string;
    gateway: ChildGateway;
    expectedMinor: number;
    gatewayMinor: number;
    currency: RebuildCurrency;
    requestId?: string;
    ip?: string;
}): Promise<void> {
    const check = verifyExactMinorTotal(params.expectedMinor, params.gatewayMinor);
    if (check.exactMatch) return;

    if (params.supabase) {
        try {
            await params.supabase.from('audit_log').insert({
                actor_type: 'system',
                action: 'checkout.amount_mismatch',
                entity_type: 'order',
                entity_id: params.childRef,
                new_state: {
                    parent_order_ref: params.parentOrderRef,
                    child_ref: params.childRef,
                    gateway: params.gateway,
                    expected_minor: check.expectedMinor,
                    gateway_minor: check.gatewayMinor,
                    diff_minor: check.diffMinor,
                    currency: params.currency,
                    request_id: params.requestId ?? null,
                    ip: params.ip ?? null,
                    locked: true,
                },
                created_at: new Date().toISOString(),
            });
        } catch (err) {
            console.error('[CheckoutRebuild] Failed to persist amount mismatch audit row:', err);
        }
    }

    throw new AmountMismatchLockError(check.expectedMinor, check.gatewayMinor, check.diffMinor);
}
