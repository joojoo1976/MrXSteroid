import { afterEach, describe, expect, it } from 'vitest';
import {
    DEFAULT_PRICING,
    isGlobalShippingEnabled,
    resolveShippingForCheckout,
    ShippingConfigurationError,
} from '../../server/payments/pricing';

/**
 * International physical shipping is ON by default (owner decision 2026-12-13):
 * the flat carrier table is the agreed fallback until live carrier rates are
 * wired. An explicit GLOBAL_SHIPPING_MODE=off still blocks it.
 */
describe('global shipping default', () => {
    afterEach(() => {
        delete process.env.GLOBAL_SHIPPING_MODE;
        delete process.env.GLOBAL_SHIPPING_DEFAULT_PROVIDER;
    });

    it('is enabled when the variable is unset', () => {
        delete process.env.GLOBAL_SHIPPING_MODE;
        expect(isGlobalShippingEnabled()).toBe(true);
    });

    it('is disabled only by an explicit off/disabled/false/0', () => {
        process.env.GLOBAL_SHIPPING_MODE = 'off';
        expect(isGlobalShippingEnabled()).toBe(false);
        process.env.GLOBAL_SHIPPING_MODE = 'flat';
        expect(isGlobalShippingEnabled()).toBe(true);
    });

    it('prices a global physical order at the DHL flat rate when no carrier is named', () => {
        const resolved = resolveShippingForCheckout(DEFAULT_PRICING, {
            tierId: 'bundle',
            region: 'GLOBAL',
            currency: 'USD',
        });
        expect(resolved.amount).toBe(45);
        expect(resolved.providerId).toBe('dhl_global');
    });

    it('honours a configured carrier the customer chose (fedex_priority 38 USD)', () => {
        const resolved = resolveShippingForCheckout(DEFAULT_PRICING, {
            tierId: 'coaching',
            region: 'GLOBAL',
            currency: 'USD',
            requestedProviderId: 'fedex_priority',
        });
        expect(resolved.amount).toBe(38);
        expect(resolved.providerId).toBe('fedex_priority');
    });

    it('still rejects an unknown carrier instead of guessing a price', () => {
        expect(() =>
            resolveShippingForCheckout(DEFAULT_PRICING, {
                tierId: 'bundle',
                region: 'GLOBAL',
                currency: 'USD',
                requestedProviderId: 'not_a_carrier',
            })
        ).toThrow(ShippingConfigurationError);
    });

    it('never charges shipping for a digital global order', () => {
        expect(
            resolveShippingForCheckout(DEFAULT_PRICING, {
                tierId: 'digital',
                region: 'GLOBAL',
                currency: 'USD',
            }).amount
        ).toBe(0);
    });
});
