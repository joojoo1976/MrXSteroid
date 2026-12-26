import { describe, expect, it } from 'vitest';
import { computeCombinedOrder } from '../../server/payments/combinedOrder';
import { DEFAULT_PRICING } from '../../server/payments/pricing';
import { buildCombinedInvoiceLines } from '../../server/payments/checkout/combinedCheckoutSessionService';

const sum = (values: number[]) => Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100;

describe('buildCombinedInvoiceLines — the persisted lines always reconcile to the invoice total', () => {
    it('writes goods, add-on, consultation, shipping and discount that sum to the amount', () => {
        const totals = computeCombinedOrder(DEFAULT_PRICING, {
            lines: [
                { kind: 'product', tierId: 'digital', quantity: 2, language: 'ar' },
                { kind: 'product', tierId: 'bundle', quantity: 1, language: 'ar' },
                { kind: 'addon', tierId: 'coaching_plus' },
                { kind: 'consultation', tierId: 'consultation' },
            ],
            region: 'EGYPT',
            currency: 'EGP',
            shippingProviderId: 'eg_standard',
            promoCode: 'STEROIDIQ',
        });

        const lines = buildCombinedInvoiceLines(totals, 'EGP');
        expect(sum(lines.map((line) => line.line_total))).toBe(totals.total);
        expect(lines.filter((line) => line.line_type === 'product')).toHaveLength(2);
        expect(lines.find((line) => line.line_type === 'addon')).toMatchObject({ sku: 'coaching_plus' });
        expect(lines.find((line) => line.line_type === 'service')).toMatchObject({ sku: 'consultation' });
        expect(lines.find((line) => line.line_type === 'shipping')).toMatchObject({ line_total: 199 });
        expect(lines.find((line) => line.line_type === 'discount')).toMatchObject({ line_total: -1 });
        expect(lines.find((line) => line.line_type === 'product')).toMatchObject({ language: 'ar' });
    });

    it('omits shipping and discount rows when neither applies', () => {
        const totals = computeCombinedOrder(DEFAULT_PRICING, {
            lines: [{ kind: 'product', tierId: 'digital', quantity: 1, language: 'en' }],
            region: 'GLOBAL',
            currency: 'USD',
        });
        const lines = buildCombinedInvoiceLines(totals, 'USD');
        expect(lines.map((line) => line.line_type)).toEqual(['product']);
        expect(sum(lines.map((line) => line.line_total))).toBe(49.99);
    });
});
