/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  AMOUNT INTEGRITY — invoice total == what the gateways collect
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Regression guard for the defect that cost real money: a multi-item cart was
 *  invoiced at one total while the payment page collected a different one.
 *  These cases are the ones the owner asked to see proven:
 *    2 items · 3 items · with a discount · in both currencies (EGP / USD).
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { describe, it, expect } from 'vitest';
import { computeCombinedOrder, type CombinedLineInput } from '../../server/payments/combinedOrder';
import { basePricing } from '../../server/payments/pricing';
import { issueIqCode } from '../../shared/lib/iqCode';
import {
    AMOUNT_TOLERANCE,
    AmountIntegrityError,
    assertLegsCoverInvoice,
    discountIsCollectible,
    verifyLegsCoverInvoice,
} from '../../server/payments/amountIntegrity';
import { planPaymentLegs } from '../../server/payments/multiLegPaymentService';

const pricing = basePricing();

const order = (lines: CombinedLineInput[], currency: 'EGP' | 'USD', extra: { promoCode?: string; shippingProviderId?: string } = {}) =>
    computeCombinedOrder(pricing, {
        lines,
        region: currency === 'EGP' ? 'EGYPT' : 'GLOBAL',
        currency,
        shippingProviderId: extra.shippingProviderId,
        promoCode: extra.promoCode,
    });

const legsFor = (totals: ReturnType<typeof order>) =>
    planPaymentLegs({
        invoiceId: '00000000-0000-0000-0000-000000000000',
        region: totals.currency === 'EGP' ? 'EGYPT' : 'GLOBAL',
        currency: totals.currency,
        lines: totals.lines.map((line) => ({
            kind: line.kind,
            tierId: line.tierId,
            quantity: line.quantity,
            unitAmount: line.unitAmount,
            amount: line.amount,
            shippable: line.shippable,
        })),
        shippingCost: totals.shippingCost,
        discount: totals.discount,
    });

describe('invoice total equals the sum of gateway legs', () => {
    it('two EGP items', () => {
        const totals = order(
            [
                { kind: 'product', tierId: 'digital' },
                { kind: 'product', tierId: 'bundle' },
            ],
            'EGP',
            { shippingProviderId: 'eg_standard' }
        );
        const plan = legsFor(totals);
        expect(totals.total).toBe(499 + 749 + 199);
        expect(plan.legs.reduce((sum, leg) => sum + leg.amount, 0)).toBeCloseTo(totals.total, 2);
        expect(verifyLegsCoverInvoice({
            invoiceAmount: totals.total,
            currency: 'EGP',
            legs: plan.legs.map((l) => ({ provider: l.provider, amount: l.amount, currency: l.currency })),
            context: 'test',
        }).ok).toBe(true);
    });

    it('three EGP items', () => {
        const totals = order(
            [
                { kind: 'product', tierId: 'digital' },
                { kind: 'product', tierId: 'bundle' },
                { kind: 'product', tierId: 'coaching' },
            ],
            'EGP',
            { shippingProviderId: 'eg_standard' }
        );
        const plan = legsFor(totals);
        expect(totals.total).toBe(499 + 749 + 849 + 199);
        expect(plan.legs[0].amount).toBeCloseTo(totals.total, 2);
    });

    it('two USD items: the digital book plus the consultation service', () => {
        const totals = order(
            [
                { kind: 'product', tierId: 'digital' },
                { kind: 'consultation', tierId: 'consultation' },
            ],
            'USD'
        );
        const plan = legsFor(totals);
        expect(totals.total).toBeCloseTo(49.99 + 30, 2);
        // Global carts split into one Fourthwall leg and one Kashier service leg.
        expect(plan.isMultiLeg).toBe(true);
        expect(plan.legs.reduce((sum, leg) => sum + leg.amount, 0)).toBeCloseTo(totals.total, 2);
    });

    it('a USD service-only cart is one fixed-amount link equal to the invoice', () => {
        const totals = order([{ kind: 'consultation', tierId: 'consultation' }], 'USD');
        const plan = legsFor(totals);
        expect(plan.legs).toHaveLength(1);
        expect(plan.legs[0].amount).toBe(30);
        expect(totals.total).toBe(30);
    });

    it('EGP cart with a discount: the gateway leg carries the discounted total', () => {
        const totals = order(
            [{ kind: 'product', tierId: 'bundle' }],
            'EGP',
            { promoCode: issueIqCode('IQ1P'), shippingProviderId: 'eg_standard' }
        );
        const plan = legsFor(totals);
        expect(totals.discount).toBeGreaterThan(0);
        expect(plan.legs[0].amount).toBeCloseTo(totals.subtotal + totals.shippingCost - totals.discount, 2);
        expect(plan.legs[0].amount).toBeCloseTo(totals.total, 2);
    });

    it('stops the order when the legs do not add up to the invoice', () => {
        expect(() => assertLegsCoverInvoice({
            invoiceAmount: 500,
            currency: 'EGP',
            legs: [{ provider: 'kashier', amount: 100, currency: 'EGP' }],
            context: 'test.short',
        })).toThrow(AmountIntegrityError);

        const check = verifyLegsCoverInvoice({
            invoiceAmount: 500,
            currency: 'EGP',
            legs: [{ provider: 'kashier', amount: 100, currency: 'EGP' }],
            context: 'test.short',
        });
        expect(check.difference).toBe(-400);
    });

    it('tolerates a one-cent rounding difference only', () => {
        expect(verifyLegsCoverInvoice({
            invoiceAmount: 100,
            currency: 'EGP',
            legs: [{ provider: 'kashier', amount: 100 + AMOUNT_TOLERANCE, currency: 'EGP' }],
            context: 'test.rounding',
        }).ok).toBe(true);
    });

    it('rejects a leg in the wrong currency even when the numbers match', () => {
        const check = verifyLegsCoverInvoice({
            invoiceAmount: 100,
            currency: 'EGP',
            legs: [{ provider: 'kashier', amount: 100, currency: 'USD' }],
            context: 'test.currency',
        });
        expect(check.ok).toBe(false);
    });
});

describe('discounts that the destination gateway cannot collect are refused', () => {
    it('Egypt collects a discount through the Kashier session', () => {
        expect(discountIsCollectible({
            region: 'EGYPT', discount: 25, merchandiseSubtotal: 749, serviceSubtotal: 0,
        }).collectible).toBe(true);
    });

    it('a GLOBAL Fourthwall cart cannot carry a discount', () => {
        expect(discountIsCollectible({
            region: 'GLOBAL', discount: 5, merchandiseSubtotal: 49.99, serviceSubtotal: 0,
        })).toEqual({ collectible: false, uncollectible: 5 });
    });

    it('a GLOBAL service payment link cannot carry a discount either', () => {
        expect(discountIsCollectible({
            region: 'GLOBAL', discount: 3, merchandiseSubtotal: 0, serviceSubtotal: 30,
        }).collectible).toBe(false);
    });
});
