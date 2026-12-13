import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
    classifyPaymentError,
    isUnsafeUserFacingError,
    newPaymentReference,
    toPaymentError,
} from '../../server/payments/paymentError';

describe('payment error surface — no raw server text reaches a shopper', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('classifies missing credentials as a configuration problem, not a crash', () => {
        expect(classifyPaymentError(new Error('Missing SUPABASE_SERVICE_ROLE_KEY'))).toBe('config');
        expect(classifyPaymentError(new Error('KASHIER_LIVE_MERCHANT_ID is not configured'))).toBe('config');
    });

    it('classifies shipping, validation and gateway failures', () => {
        expect(classifyPaymentError(new Error('Shipping is not available for USD orders'))).toBe('shipping');
        expect(classifyPaymentError(new Error('Checkout validation failed: address is required'))).toBe('validation');
        expect(classifyPaymentError(new Error('ECONNRESET while opening session'))).toBe('gateway');
    });

    it('returns a calm Arabic message with a short reference and never the raw cause', () => {
        const result = toPaymentError(new Error('Missing SUPABASE_SERVICE_ROLE_KEY'), {
            locale: 'ar',
            scope: 'test',
        });
        expect(result.status).toBe(503);
        expect(result.body.code).toBe('PAYMENT_UNAVAILABLE');
        expect(result.body.error).toContain('الدفع غير متاح مؤقتًا');
        expect(result.body.error).toContain('المرجع: MRX-');
        expect(result.body.error).not.toContain('SUPABASE');
        expect(result.body.reference).toMatch(/^MRX-[A-Z0-9]{8}$/);
    });

    it('returns English copy when the checkout is English', () => {
        const result = toPaymentError(new Error('gateway timeout'), {
            locale: 'en',
            scope: 'test',
            kind: 'gateway',
        });
        expect(result.status).toBe(502);
        expect(result.body.error).toContain('could not reach the payment gateway');
        expect(result.body.error).toContain('Reference: MRX-');
    });

    it('names the global storefront when Fourthwall itself cannot start', () => {
        const result = toPaymentError(new Error('FOURTHWALL_STOREFRONT_TOKEN missing'), {
            locale: 'ar',
            scope: 'test',
        });
        expect(result.body.code).toBe('GLOBAL_CHECKOUT_UNAVAILABLE');
        expect(result.body.error).toContain('الدفع الدولي غير متاح مؤقتًا');
        expect(result.status).toBe(503);
    });

    it('generates unique references', () => {
        expect(newPaymentReference()).not.toBe(newPaymentReference());
    });

    it('recognises raw strings that must be replaced', () => {
        expect(isUnsafeUserFacingError('Internal server error')).toBe(true);
        expect(isUnsafeUserFacingError('Missing SUPABASE_SERVICE_ROLE_KEY')).toBe(true);
        expect(isUnsafeUserFacingError('تم إنشاء الطلب بنجاح')).toBe(false);
    });
});
