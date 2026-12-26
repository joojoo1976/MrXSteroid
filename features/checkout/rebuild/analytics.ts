/**
 * Checkout funnel event emitter (§5).
 * Lightweight, zero third-party SDK bloat; dispatches CustomEvent + dataLayer if present.
 */

export type CheckoutFunnelEvent =
    | { event: 'checkout_view'; region: 'EG' | 'GLOBAL' }
    | { event: 'step_complete'; step: 1 | 2 | 3 }
    | { event: 'payment_initiated'; parentOrderRef: string; gateway: string; amountMinor: number; currency: string }
    | { event: 'payment_success'; parentOrderRef: string; gateway: string }
    | { event: 'payment_failed'; code: string; gateway?: string }
    | { event: 'drop_off'; step: 1 | 2 | 3; reason?: string };

export function emitCheckoutEvent(payload: CheckoutFunnelEvent): void {
    if (typeof window === 'undefined') return;
    try {
        window.dispatchEvent(new CustomEvent('mrx_checkout_event', { detail: payload }));
        const dl = (window as unknown as { dataLayer?: Array<Record<string, unknown>> }).dataLayer;
        if (Array.isArray(dl)) {
            dl.push({ ...payload, ts: Date.now() });
        }
    } catch {
        // Analytics must never break checkout.
    }
}
