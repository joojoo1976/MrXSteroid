import { describe, it, expect, vi } from 'vitest';

vi.mock('../../shared/lib/supabase', () => ({
    supabase: { auth: { getSession: async () => ({ data: { session: null } }) } },
}));
vi.mock('../../shared/lib/error-handler', () => ({
    errorHandler: { handle: vi.fn() },
}));
vi.mock('../../shared/lib/logger', () => ({
    loggers: { payment: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } },
}));
vi.mock('../../config/env', () => ({
    env: { SPACEREMIT_PUBLIC_KEY: 'test-key' },
}));

import { paymentService } from '../../shared/lib/payment.service';

const THREE_LINE_CART = [
    { kind: 'product' as const, tierId: 'digital' as const, quantity: 1, language: 'ar' as const },
    { kind: 'addon' as const, tierId: 'coaching_plus' as const, quantity: 1 },
    { kind: 'consultation' as const, tierId: 'consultation' as const, quantity: 1 },
];

describe('paymentService.createCombinedCheckout — client request payload', () => {
    it('POSTs the whole cart to the Kashier session endpoint without a client amount', async () => {
        const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => new Response(
            JSON.stringify({
                success: true,
                invoiceId: 'inv-3line',
                orderId: 'ord-3line',
                orderRef: 'inv-3line',
                sessionId: 'sess-3line',
                sessionUrl: 'https://test-api.kashier.io/checkout/sess-3line',
                redirectUrl: 'https://test-api.kashier.io/checkout/sess-3line',
                gateway: 'kashier',
                amount: 10797,
                currency: 'EGP',
                paymentLegs: [],
                isMultiLeg: false,
            }),
            { status: 200, headers: { 'content-type': 'application/json' } }
        ));
        vi.stubGlobal('fetch', fetchMock);

        try {
            const res = await paymentService.createCombinedCheckout({
                email: 'buyer@example.com',
                fullName: 'Test Buyer',
                country: 'EG',
                locale: 'ar',
                lines: THREE_LINE_CART,
                metadata: { lang: 'ar' },
                idempotencyKey: 'idem-3line',
            });

            expect(fetchMock).toHaveBeenCalledOnce();
            const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
            expect(url).toBe('/api/checkout/kashier/session');
            expect(init.method).toBe('POST');
            expect((init.headers as Record<string, string>)['Idempotency-Key']).toBe('idem-3line');

            const body = JSON.parse(String(init.body));
            expect(body.lines).toEqual(THREE_LINE_CART);
            expect(body.tierId).toBe('digital');
            expect(body.metadata.lang).toBe('ar');
            expect(body).not.toHaveProperty('amount');

            expect(res.success).toBe(true);
            expect(res.invoiceId).toBe('inv-3line');
            expect(res.sessionUrl).toBe('https://test-api.kashier.io/checkout/sess-3line');
        } finally {
            vi.unstubAllGlobals();
        }
    });
});
