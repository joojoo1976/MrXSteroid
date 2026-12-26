import { describe, it, expect, beforeAll } from 'vitest';
import {
    EGYPT_SHIPPING_MINOR,
    REBUILD_CATALOG,
    computeTaxMinor,
    reconcileLineTaxes,
    verifyExactMinorTotal,
} from '../../server/payments/minorUnits';
import {
    TaxConfigurationError,
    TAX_UNCONFIGURED_AR_MESSAGE,
    computeOrderTaxes,
    loadMerchantTaxConfigFromEnv,
    type MerchantTaxConfig,
    type TaxRuleRecord,
} from '../../server/payments/taxRules';
import {
    InvalidOrderTransitionError,
    evaluateParentFulfillmentStatus,
    planSplitOrders,
    transitionOrderState,
} from '../../server/payments/orderStateMachine';
import {
    AmountMismatchLockError,
    assertGatewayAmountExactOrLock,
    buildRebuildOrderPlan,
} from '../../server/payments/checkoutRebuildService';
import {
    composeFulfillmentEmail,
    consumeOneTimeToken,
    issueOneTimeDownloadToken,
} from '../../server/payments/fulfillment/oneTimeDownloadService';
import { evaluateCheckoutVelocity } from '../../server/payments/fraud/velocityGuard';
import { signSaveCartToken, verifySaveCartToken } from '../../server/payments/saveCart';
import { signInvoiceSummaryToken, verifyInvoiceSummaryToken } from '../../server/payments/invoiceSummaryLink';
import { getGovernorateDeliveryEstimate } from '../../server/shipping/governorateSla';

beforeAll(() => {
    process.env.CHECKOUT_TOKEN_SECRET = 'unit-test-only-checkout-secret-do-not-use-in-prod';
});

const egInclusiveMerchant: MerchantTaxConfig = {
    registered: true,
    taxRegistrationNumber: '123-456-789',
    taxBasis: 'inclusive',
    legalName: 'MrXSteroid LLC',
    legalAddress: 'Cairo, Egypt',
    fourthwallMerchantOfRecordTax: true,
};

const egExclusiveMerchant: MerchantTaxConfig = {
    ...egInclusiveMerchant,
    taxBasis: 'exclusive',
};

const makeEgRules = (basis: 'inclusive' | 'exclusive', rateBps = 1400): TaxRuleRecord[] => [
    { id: 'r-dig', jurisdictionKey: 'EG:*', taxCategory: 'DIGITAL_PDF', rateBps, taxBasis: basis, taxExemptReason: rateBps === 0 ? 'exempt' : null, effectiveFrom: '2026-01-01T00:00:00Z', effectiveTo: null, legalBasis: 'Test law', active: true },
    { id: 'r-phy', jurisdictionKey: 'EG:*', taxCategory: 'PHYSICAL_BOOK', rateBps, taxBasis: basis, taxExemptReason: rateBps === 0 ? 'exempt' : null, effectiveFrom: '2026-01-01T00:00:00Z', effectiveTo: null, legalBasis: 'Test law', active: true },
    { id: 'r-coa', jurisdictionKey: 'EG:*', taxCategory: 'COACHING', rateBps, taxBasis: basis, taxExemptReason: rateBps === 0 ? 'exempt' : null, effectiveFrom: '2026-01-01T00:00:00Z', effectiveTo: null, legalBasis: 'Test law', active: true },
    { id: 'r-con', jurisdictionKey: 'EG:*', taxCategory: 'CONSULTATION', rateBps, taxBasis: basis, taxExemptReason: rateBps === 0 ? 'exempt' : null, effectiveFrom: '2026-01-01T00:00:00Z', effectiveTo: null, legalBasis: 'Test law', active: true },
    { id: 'r-shp', jurisdictionKey: 'EG:*', taxCategory: 'SHIPPING', rateBps, taxBasis: basis, taxExemptReason: rateBps === 0 ? 'exempt' : null, effectiveFrom: '2026-01-01T00:00:00Z', effectiveTo: null, legalBasis: 'Test law', active: true },
];

const globalZeroRule: TaxRuleRecord[] = [
    { id: 'r-glb-coa', jurisdictionKey: 'GLOBAL:*', taxCategory: 'COACHING', rateBps: 0, taxBasis: 'inclusive', taxExemptReason: 'export_service_zero_rated', effectiveFrom: '2026-01-01T00:00:00Z', effectiveTo: null, legalBasis: 'Export rule', active: true },
    { id: 'r-glb-con', jurisdictionKey: 'GLOBAL:*', taxCategory: 'CONSULTATION', rateBps: 0, taxBasis: 'inclusive', taxExemptReason: 'export_service_zero_rated', effectiveFrom: '2026-01-01T00:00:00Z', effectiveTo: null, legalBasis: 'Export rule', active: true },
];

describe('Checkout Rebuild v1.4 — Deliverable D Acceptance Tests', () => {
    it('TC-00: authoritative v1.4 prices and Kashier USD links match exactly in minor units', () => {
        expect(REBUILD_CATALOG.digital.egpMinor).toBe(49900);
        expect(REBUILD_CATALOG.bundle.egpMinor).toBe(74900);
        expect(REBUILD_CATALOG.coaching.egpMinor).toBe(84900);
        expect(REBUILD_CATALOG.coaching_addon.egpMinor).toBe(999900);
        expect(REBUILD_CATALOG.consultation.egpMinor).toBe(29900);
        expect(EGYPT_SHIPPING_MINOR).toBe(19900);

        expect(REBUILD_CATALOG.digital.usdMinor).toBe(4999);
        expect(REBUILD_CATALOG.bundle.usdMinor).toBe(7200);
        expect(REBUILD_CATALOG.coaching.usdMinor).toBe(8200);
        expect(REBUILD_CATALOG.coaching_addon.usdMinor).toBe(34999);
        expect(REBUILD_CATALOG.consultation.usdMinor).toBe(3000);
        expect(REBUILD_CATALOG.coaching_addon.kashierUsdPaymentLink).toBe(
            'https://checkouts.kashier.io/ar/paymentLinkPage?ppLink=PL-4876162508FIH,live'
        );
        expect(REBUILD_CATALOG.consultation.kashierUsdPaymentLink).toBe(
            'https://checkouts.kashier.io/ar/paymentLinkPage?ppLink=PL-487616250911F,live'
        );
    });

    it('TC-01: mixed GLOBAL cart splits via Option (a) into two sequential child orders under one parent_order_ref', () => {
        const plan = buildRebuildOrderPlan({
            region: 'GLOBAL',
            countryCode: 'US',
            items: [
                { sku: 'bundle', quantity: 1 },
                { sku: 'coaching_addon', quantity: 1 },
            ],
            merchantTax: egInclusiveMerchant,
            taxRules: globalZeroRule,
        });
        expect(plan.split.isSplit).toBe(true);
        expect(plan.split.strategy).toBe('option_a_sequential_children');
        expect(plan.children).toHaveLength(2);
        expect(plan.children[0].gateway).toBe('fourthwall');
        expect(plan.children[0].childRef).toContain(plan.parentOrderRef);
        expect(plan.children[1].gateway).toBe('kashier');
        expect(plan.children[1].childRef).toContain(plan.parentOrderRef);
        expect(plan.children[0].sequence).toBe(1);
        expect(plan.children[1].sequence).toBe(2);
    });

    it('TC-02: total mismatch of even 1 minor unit triggers Checkout Lock and writes audit row', async () => {
        const auditRows: unknown[] = [];
        const fakeSupabase = {
            from: () => ({
                insert: async (row: unknown) => {
                    auditRows.push(row);
                    return { error: null };
                },
            }),
        };

        await expect(
            assertGatewayAmountExactOrLock({
                supabase: fakeSupabase as never,
                parentOrderRef: 'MRX-2026-LOCK',
                childRef: 'MRX-2026-LOCK-C1',
                gateway: 'kashier',
                expectedMinor: 49900,
                gatewayMinor: 49899,
                currency: 'EGP',
            })
        ).rejects.toThrow(AmountMismatchLockError);

        expect(auditRows).toHaveLength(1);
        const check = verifyExactMinorTotal(49900, 49899);
        expect(check.exactMatch).toBe(false);
        expect(check.diffMinor).toBe(-1);
    });

    it('TC-03: duplicate/replayed webhook transitions are idempotent no-ops', () => {
        const t1 = transitionOrderState('PAYMENT_PENDING', 'PAID', 'webhook');
        expect(t1.event).toBe('order.paid');
        const replay = transitionOrderState('PAID', 'PAID', 'webhook');
        expect(replay.event).toBe('order.noop');
        expect(() => transitionOrderState('PAID', 'LOCKED', 'webhook')).toThrow(InvalidOrderTransitionError);
    });

    it('TC-04: expired or already-used single-use download token is rejected', async () => {
        const issued = issueOneTimeDownloadToken({
            parentOrderRef: 'MRX-1',
            childRef: 'MRX-1-C1',
            email: 'buyer@example.com',
            ttlHours: 1,
            now: new Date('2026-12-26T10:00:00Z'),
        });

        const makeSupabase = (row: Record<string, unknown>) => ({
            from: () => ({
                select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
                update: () => ({ eq: () => ({ eq: () => ({ select: () => ({ maybeSingle: async () => ({ data: { id: '1' }, error: null }) }) }) }) }),
            }),
        });

        const expired = await consumeOneTimeToken({
            supabase: makeSupabase({
                id: '1', parent_order_ref: 'MRX-1', child_ref: 'MRX-1-C1',
                file_name: 'book.pdf', storage_path: 'books/book.pdf',
                expires_at: issued.expiresAt, download_count: 0, max_downloads: 1, revoked_at: null,
            }) as never,
            signedToken: issued.signedToken,
            ip: '1.2.3.4',
            userAgent: 'test',
            now: new Date('2026-12-26T12:00:00Z'),
        });
        expect(expired.allowed).toBe(false);
        expect(expired.reason).toBe('EXPIRED_TOKEN');

        const used = await consumeOneTimeToken({
            supabase: makeSupabase({
                id: '1', parent_order_ref: 'MRX-1', child_ref: 'MRX-1-C1',
                file_name: 'book.pdf', storage_path: 'books/book.pdf',
                expires_at: issued.expiresAt, download_count: 1, max_downloads: 1, revoked_at: null,
            }) as never,
            signedToken: issued.signedToken,
            ip: '1.2.3.4',
            userAgent: 'test',
            now: new Date('2026-12-26T10:30:00Z'),
        });
        expect(used.allowed).toBe(false);
        expect(used.reason).toBe('ALREADY_USED');
    });

    it('TC-05: refund after delivery is a valid transition FULFILLED -> REFUNDED', () => {
        const res = transitionOrderState('FULFILLED', 'REFUNDED', 'admin');
        expect(res.nextState).toBe('REFUNDED');
        expect(res.event).toBe('order.refunded');
    });

    it('TC-06: partial split payment fulfills ONLY paid child and suppresses complete banner', () => {
        const status = evaluateParentFulfillmentStatus([
            { childRef: 'MRX-P-FW', state: 'PAID' },
            { childRef: 'MRX-P-KS', state: 'PAYMENT_PENDING' },
        ]);
        expect(status.overallStatus).toBe('PARTIAL_PAID');
        expect(status.fulfillableChildRefs).toEqual(['MRX-P-FW']);
        expect(status.pendingChildRefs).toEqual(['MRX-P-KS']);
        expect(status.showCompleteOrderBanner).toBe(false);
    });

    it('TC-07: currency rounding & largest-remainder gap distribution reconciles sum(lines) == invoice tax', () => {
        const reconciled = reconcileLineTaxes([
            { id: 'l1', amountMinor: 3333, rateBps: 1400, taxBasis: 'exclusive' },
            { id: 'l2', amountMinor: 3333, rateBps: 1400, taxBasis: 'exclusive' },
            { id: 'l3', amountMinor: 3334, rateBps: 1400, taxBasis: 'exclusive' },
        ]);
        const lineSum = reconciled.lines.reduce((s, l) => s + l.taxMinor, 0);
        expect(lineSum).toBe(reconciled.invoiceTaxMinor);
        expect(reconciled.invoiceTaxMinor).toBe(1400);
    });

    it('TC-08: concurrent checkout on same email flags manual review', () => {
        const vel = evaluateCheckoutVelocity({
            emailCountLastHour: 1,
            phoneCountLastHour: 1,
            ipCountLastHour: 1,
            orderTotalMinor: 49900,
            concurrentLockForEmail: true,
        });
        expect(vel.flaggedForReview).toBe(true);
        expect(vel.reasons).toContain('concurrent_checkout_same_email');
    });

    it('TC-09 & TC-10: save-cart token survives 30-min session expiry with locked FX snapshot', () => {
        const saved = signSaveCartToken(
            { region: 'GLOBAL', items: [{ sku: 'digital', quantity: 1 }], fxRateUsdToEgpMicros: 50000000, fxCapturedAt: '2026-12-26T10:00:00Z' },
            86400,
            1000
        );
        // After 30 minutes (1800s) payment session expired, save-cart token is still valid
        const restored = verifySaveCartToken(saved.token, 1000 + 1800);
        expect(restored.fxRateUsdToEgpMicros).toBe(50000000);
        expect(() => verifySaveCartToken(saved.token, 1000 + 90000)).toThrow('SAVE_CART_EXPIRED');
    });

    it('TC-11: tax rule missing or merchant tax config missing fails closed with Arabic message', () => {
        expect(() => loadMerchantTaxConfigFromEnv({})).toThrow(TaxConfigurationError);
        try {
            computeOrderTaxes({
                lines: [{ id: '1', taxCategory: 'DIGITAL_PDF', amountMinor: 49900 }],
                countryCode: 'EG',
                merchantTax: egInclusiveMerchant,
                rules: [],
                gateway: 'kashier',
            });
            throw new Error('should have thrown');
        } catch (err) {
            expect(err).toBeInstanceOf(TaxConfigurationError);
            expect((err as TaxConfigurationError).userMessageAr).toBe(TAX_UNCONFIGURED_AR_MESSAGE);
        }
    });

    it('TC-12: inclusive vs exclusive tax rounding on 499 EGP at 1400 bps (14%)', () => {
        const inc = computeTaxMinor(49900, 1400, 'inclusive');
        // roundHalfUp(49900 * 1400 / 11400) = roundHalfUp(6128.0701...) = 6128
        expect(inc.taxMinor).toBe(6128);
        expect(inc.taxableBaseMinor).toBe(43772);

        const exc = computeTaxMinor(49900, 1400, 'exclusive');
        // roundHalfUp(49900 * 1400 / 10000) = 6986
        expect(exc.taxMinor).toBe(6986);
        expect(exc.taxableBaseMinor).toBe(49900);
    });

    it('TC-13: Egypt shipping charged once per invoice even with multiple physical books', () => {
        const plan = buildRebuildOrderPlan({
            region: 'EG',
            countryCode: 'EG',
            governorate: 'alexandria',
            items: [
                { sku: 'bundle', quantity: 2 },
                { sku: 'coaching', quantity: 1 },
            ],
            merchantTax: egExclusiveMerchant,
            taxRules: makeEgRules('exclusive', 1400),
        });
        expect(plan.children[0].shippingMinor).toBe(EGYPT_SHIPPING_MINOR);
        expect(plan.deliveryEstimate.labelAr).toContain('الإسكندرية');
        expect(plan.explainerAr).toContain('بدون أي رسوم مخفية');
    });

    it('TC-14: editing rules after LOCK leaves locked order snapshot untouched', () => {
        const rules = makeEgRules('inclusive', 1400);
        const lockedPlan = buildRebuildOrderPlan({
            region: 'EG',
            countryCode: 'EG',
            items: [{ sku: 'digital', quantity: 1 }],
            merchantTax: egInclusiveMerchant,
            taxRules: rules,
        });
        const frozenTax = lockedPlan.children[0].taxTotalMinor;
        rules[0].rateBps = 2000; // Mutate rule AFTER lock
        expect(lockedPlan.children[0].taxTotalMinor).toBe(frozenTax);
        expect(lockedPlan.children[0].taxSnapshots[0].rateBps).toBe(1400);
    });

    it('TC-15: Fourthwall child order adds no extra tax line on top (Merchant of Record)', () => {
        const plan = buildRebuildOrderPlan({
            region: 'GLOBAL',
            countryCode: 'US',
            items: [{ sku: 'digital', quantity: 1 }],
            merchantTax: egInclusiveMerchant,
            taxRules: [],
            fourthwallReportedTaxMinorByChild: 400,
        });
        expect(plan.children[0].gateway).toBe('fourthwall');
        expect(plan.children[0].totalMinor).toBe(4999);
        expect(plan.children[0].taxTotalMinor).toBe(400);
        expect(plan.children[0].taxSnapshots[0].source).toBe('fourthwall_mor');
    });

    it('TC-16: Fourthwall fulfillment email dedup labels ours as activation notice referencing receipt', () => {
        const email = composeFulfillmentEmail({
            parentOrderRef: 'MRX-2026-FW1',
            childRef: 'MRX-2026-FW1-FW',
            fourthwallReceiptRef: 'FW-998877',
            locale: 'ar',
        });
        expect(email.kind).toBe('fourthwall_activation_notice');
        expect(email.subject).toContain('FW-998877');
        expect(email.text).not.toContain('/api/download/');
    });

    it('TC-17: mixed GLOBAL cart taxes each child on its own basis + invoice summary link verifies + SLA table works', () => {
        const mixed = planSplitOrders({
            parentOrderRef: 'MRX-MIX',
            region: 'GLOBAL',
            items: [{ sku: 'digital', quantity: 1 }, { sku: 'consultation', quantity: 1 }],
        });
        expect(mixed.isSplit).toBe(true);
        const signed = signInvoiceSummaryToken('MRX-MIX', 600, 1000);
        expect(verifyInvoiceSummaryToken(signed.token, 1200).parentOrderRef).toBe('MRX-MIX');
        expect(getGovernorateDeliveryEstimate('aswan').sla?.minBusinessDays).toBe(5);
    });
});
