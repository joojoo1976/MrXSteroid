import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCheckout } from '@/features/checkout/hooks/useCheckout';

const { calculateShippingRates, createInvoice, createCombinedCheckout } = vi.hoisted(() => ({
    calculateShippingRates: vi.fn(),
    createInvoice: vi.fn(),
    createCombinedCheckout: vi.fn(),
}));

vi.mock('@/context/PreferencesContext', () => ({
    usePreferences: () => ({ currency: 'EGP', formatPrice: (amount: number) => `${amount} EGP` }),
}));
vi.mock('@hookform/resolvers/zod', () => ({ zodResolver: () => async (values: unknown) => ({ values, errors: {} }) }));
vi.mock('@/features/checkout/lib/checkoutSchema', () => ({ buildCheckoutSchema: () => ({}) }));
vi.mock('@/features/checkout/hooks/usePromoCode', () => ({
    usePromoCode: () => ({ promoCode: '', setPromoCode: vi.fn(), promoStatus: null, isPromoLoading: false, handleApplyPromo: vi.fn() }),
}));
vi.mock('@/shared/lib/payment.service', () => ({
    paymentService: { createInvoice, createCombinedCheckout, submitInstaPay: vi.fn() },
}));
vi.mock('@/shared/lib/logic', () => ({ calculateShippingRates, EGP_PRICES: {} }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const CART_LINES = [
    { kind: 'product' as const, tierId: 'digital' as const, quantity: 1, language: 'en' as const },
    { kind: 'addon' as const, tierId: 'coaching_plus' as const, quantity: 1 },
    { kind: 'consultation' as const, tierId: 'consultation' as const, quantity: 1 },
];

const stableCallbacks = {
    onLocationChange: vi.fn(),
    onDiscountChange: vi.fn(),
};

function renderCheckout() {
    return renderHook(() =>
        useCheckout({
            content: {} as never,
            lang: 'ar',
            selectedTier: { id: 'digital', requiresShipping: false, name: 'digital', selectedLanguage: 'ar' } as never,
            totalAmount: 10797,
            productVariant: 'digital',
            isEg: true,
            onLocationChange: stableCallbacks.onLocationChange,
            onDiscountChange: stableCallbacks.onDiscountChange,
            lines: CART_LINES,
            bookLanguage: 'en',
        })
    );
}

describe('checkout combined cart submission', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        calculateShippingRates.mockResolvedValue([]);
        createCombinedCheckout.mockResolvedValue({ success: false, error: 'stop after call' });
        createInvoice.mockResolvedValue({ success: false, error: 'stop after call' });
    });

    it('submits the full cart lines to the combined checkout instead of a single tier invoice', async () => {
        const { result } = renderCheckout();

        act(() => {
            result.current.form.setValue('fullName', 'Test Buyer');
            result.current.form.setValue('email', 'buyer@example.com');
            result.current.form.setValue('phoneNumber', '01000000000');
        });

        await act(async () => {
            await result.current.onSubmit();
        });

        await waitFor(() => expect(createCombinedCheckout).toHaveBeenCalledOnce());
        const request = createCombinedCheckout.mock.calls[0][0];
        expect(request.lines.map((line: { tierId: string }) => line.tierId)).toEqual([
            'digital',
            'coaching_plus',
            'consultation',
        ]);
        expect(request.lines).toEqual(CART_LINES);
        // bookLanguage wins over selectedTier.selectedLanguage ('ar'), proving it was forwarded.
        expect(request.metadata.lang).toBe('en');
        // No client amount is ever sent as an accounting input.
        expect(request).not.toHaveProperty('amount');
        expect(createInvoice).not.toHaveBeenCalled();
    });
});
