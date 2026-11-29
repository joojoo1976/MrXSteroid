import { describe, it, expect, beforeAll } from 'vitest';
import {
    EGYPT_VAT_POLICY,
    INTERNATIONAL_NO_EGYPTIAN_VAT_POLICY,
    getTaxPolicyForRegion,
    TaxPolicyError,
    allocateTax,
    computeTaxAmount,
    computeTaxableBase,
    isZeroRate,
    validateTaxPolicy,
    type TaxPolicy,
} from '../../server/payments/tax';
import { buildQuote } from '../../server/payments/quote';

/** Owner-approved Egyptian VAT policy and its region-specific quote behavior. */

const policy = (over: Partial<TaxPolicy> = {}): TaxPolicy => ({
    version: 'test-14',
    rate: 0.14,
    mode: 'exclusive',
    appliesToShipping: false,
    ...over,
});

beforeAll(() => {
    process.env.QUOTE_TOKEN_SECRET = 'tax-policy-test-secret-do-not-use-in-production';
});

describe('approved region tax policy', () => {
    it('defines Egyptian VAT as inclusive at 14%, including local shipping', () => {
        expect(EGYPT_VAT_POLICY).toMatchObject({
            version: 'egypt-vat-inclusive-14-effective-2026-11-28',
            rate: 0.14,
            mode: 'inclusive',
            appliesToShipping: true,
        });
        expect(getTaxPolicyForRegion('EGYPT')).toBe(EGYPT_VAT_POLICY);
    });

    it('does not apply Egyptian VAT to international/USD orders', () => {
        expect(INTERNATIONAL_NO_EGYPTIAN_VAT_POLICY).toMatchObject({
            version: 'international-no-egyptian-vat-effective-2026-11-28',
            rate: 0,
            mode: 'inclusive',
            appliesToShipping: false,
        });
        expect(getTaxPolicyForRegion('GLOBAL')).toBe(INTERNATIONAL_NO_EGYPTIAN_VAT_POLICY);
    });
});

describe('validateTaxPolicy', () => {
    it('rejects negative, non-finite and >=100% rates', () => {
        expect(() => validateTaxPolicy(policy({ rate: -0.01 }))).toThrow(TaxPolicyError);
        expect(() => validateTaxPolicy(policy({ rate: Number.NaN }))).toThrow(TaxPolicyError);
        expect(() => validateTaxPolicy(policy({ rate: 1 }))).toThrow(TaxPolicyError);
    });

    it('rejects an unknown mode and a missing version', () => {
        expect(() => validateTaxPolicy(policy({ mode: 'mixed' as never }))).toThrow(TaxPolicyError);
        expect(() => validateTaxPolicy(policy({ version: '' }))).toThrow(TaxPolicyError);
    });
});

describe('computeTaxAmount', () => {
    it('adds tax on top in exclusive mode', () => {
        expect(computeTaxAmount(100, policy())).toBe(14);
        expect(computeTaxAmount(948, policy())).toBe(132.72);
    });

    it('extracts tax from the price in inclusive mode', () => {
        // 114.00 inclusive of 14% => 14.00 tax, 100.00 net.
        expect(computeTaxAmount(114, policy({ mode: 'inclusive' }))).toBe(14);
    });

    it('never returns tax for a non-positive base', () => {
        expect(computeTaxAmount(0, policy())).toBe(0);
        expect(computeTaxAmount(-50, policy())).toBe(0);
    });
});

describe('computeTaxableBase', () => {
    it('excludes shipping unless the policy says otherwise', () => {
        const base = { subtotal: 749, discount: 100, shipping: 199 };
        expect(computeTaxableBase({ ...base, policy: policy() })).toBe(649);
        expect(computeTaxableBase({ ...base, policy: policy({ appliesToShipping: true }) })).toBe(848);
    });

    it('never goes negative when a discount exceeds the subtotal', () => {
        expect(computeTaxableBase({ subtotal: 100, discount: 150, shipping: 0, policy: policy() })).toBe(0);
    });
});

describe('allocateTax', () => {
    it('splits proportionally and loses no cent', () => {
        const allocations = allocateTax(
            [{ line_total: 749 }, { line_total: 199, is_shipping: true }],
            104.86,
            { appliesToShipping: false },
        );
        expect(allocations.reduce((sum, value) => sum + value, 0)).toBe(104.86);
        expect(allocations[0]).toBe(104.86);
        expect(allocations[1]).toBe(0);
    });

    it('absorbs rounding residual in the largest line', () => {
        // 3 equal lines of 33.33 and a tax of 10.00 does not divide evenly.
        const allocations = allocateTax([{ line_total: 33.33 }, { line_total: 33.33 }, { line_total: 33.33 }], 10, {
            appliesToShipping: false,
        });
        expect(allocations.reduce((sum, value) => sum + value, 0)).toBe(10);
        expect(new Set(allocations).size).toBeLessThanOrEqual(2);
    });

    it('returns zeros for a zero tax or no lines', () => {
        expect(allocateTax([{ line_total: 100 }], 0, { appliesToShipping: false })).toEqual([0]);
        expect(allocateTax([], 10, { appliesToShipping: false })).toEqual([]);
    });

    it('ignores discount lines so they never receive tax', () => {
        const allocations = allocateTax([{ line_total: 948 }, { line_total: -100 }], 14, { appliesToShipping: false });
        expect(allocations[1]).toBe(0);
        expect(allocations.reduce((sum, value) => sum + value, 0)).toBe(14);
    });
});

describe('buildQuote parity with the approved policy', () => {
    const cart = {
        region: 'EG' as const,
        lines: [{ sku: 'bundle', quantity: 1, language: 'ar' as const }],
        shippingAddress: { address: '1 Test Street', city: 'Cairo' },
    };

    it('extracts Egyptian VAT from existing prices without increasing the payable total', () => {
        const quote = buildQuote(cart as never);
        expect(quote.subtotal).toBe(749);
        expect(quote.shipping).toBe(199);
        expect(quote.tax).toBe(116.42);
        expect(quote.total).toBe(948);
        expect(quote.lines.find((line) => line.line_type === 'product')?.line_total).toBe(749);
        expect(quote.lines.find((line) => line.line_type === 'product')?.tax_amount).toBe(91.98);
        expect(quote.lines.find((line) => line.line_type === 'shipping')?.tax_amount).toBe(24.44);
    });

    it('does not add Egyptian VAT to international/USD quotes', () => {
        const quote = buildQuote({
            region: 'GLOBAL',
            lines: [{ sku: 'digital', language: 'en' }],
        } as never);
        expect(quote.currency).toBe('USD');
        expect(quote.subtotal).toBe(49.99);
        expect(quote.tax).toBe(0);
        expect(quote.total).toBe(49.99);
    });

    it('charges tax and keeps Σ(line_total) == total when a policy is supplied', () => {
        const quote = buildQuote(cart as never, { taxPolicy: policy() });

        // This explicit test policy excludes shipping and adds exclusive tax.
        expect(quote.tax).toBe(104.86);
        expect(quote.total).toBe(1052.86);
        const lineSum = quote.lines.reduce((sum, line) => sum + line.line_total, 0);
        expect(Math.round(lineSum * 100) / 100).toBe(quote.total);
        const taxSum = quote.lines.reduce((sum, line) => sum + line.tax_amount, 0);
        expect(Math.round(taxSum * 100) / 100).toBe(quote.tax);
    });

    it('does not move the total for an inclusive policy', () => {
        const quote = buildQuote(cart as never, { taxPolicy: policy({ mode: 'inclusive' }) });
        expect(quote.total).toBe(948);
        expect(quote.tax).toBeGreaterThan(0);
    });

    it('makes the policy version part of the cart hash so an old token cannot be re-priced silently', () => {
        const approved = buildQuote(cart as never);
        const alternatePolicy = buildQuote(cart as never, { taxPolicy: policy() });
        expect(alternatePolicy.cart_hash).not.toBe(approved.cart_hash);
    });
});
