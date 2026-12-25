import { describe, expect, it } from 'vitest';
import {
    CART_PRODUCTS,
    COACHING_ADDON,
    CONSULTATION_SERVICE,
    DIGITAL_TIER_IDS,
    cartUnitPrice,
} from '../../features/checkout/cart/catalog';
import { DEFAULT_PRICING, computeAddonAmount, computeAmount } from '../../server/payments/pricing';

describe('checkout cart catalog — client display prices come from the canonical server catalog', () => {
    it('prices every book product from its canonical tier', () => {
        for (const product of CART_PRODUCTS) {
            expect(cartUnitPrice(product.tierId, 'EGP')).toBe(
                computeAmount(DEFAULT_PRICING, { tierId: product.tierId, currency: 'EGP', quantity: 1 })
            );
            expect(cartUnitPrice(product.tierId, 'USD')).toBe(
                computeAmount(DEFAULT_PRICING, { tierId: product.tierId, currency: 'USD', quantity: 1 })
            );
        }
    });

    it('prices the coaching add-on alone (never the base product again)', () => {
        expect(cartUnitPrice(COACHING_ADDON.tierId, 'EGP')).toBe(
            computeAddonAmount(DEFAULT_PRICING, COACHING_ADDON.tierId, 'EGP')
        );
        expect(cartUnitPrice(COACHING_ADDON.tierId, 'USD')).toBe(349.99);
    });

    it('prices the consultation at the owner-approved 299 EGP / 30 USD', () => {
        expect(cartUnitPrice(CONSULTATION_SERVICE.tierId, 'EGP')).toBe(299);
        expect(cartUnitPrice(CONSULTATION_SERVICE.tierId, 'USD')).toBe(30);
    });

    it('marks only the digital edition and the PDF as non-shippable', () => {
        expect(DIGITAL_TIER_IDS).toEqual(['digital', 'digital_plus', 'pdf']);
        expect(CART_PRODUCTS.filter((p) => p.physical).map((p) => p.id)).toEqual(['bundle', 'coaching']);
    });
});
