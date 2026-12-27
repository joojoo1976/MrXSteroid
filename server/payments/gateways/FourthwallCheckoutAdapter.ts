/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  FOURTHWALL CHECKOUT ADAPTER — GAP-01 / GAP-02 / GAP-03 Resolution
 *  Adapts Fourthwall Storefront Cart API to the CombinedCheckoutGateway contract.
 *  Supports multi-line book carts, validates canonical USD pricing, strictly
 *  enforces Fourthwall AUP §13 prohibitions, and fails closed with BLOCKED
 *  status if real variant UUIDs are not configured.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { FourthwallGateway } from "./FourthwallGateway";
import type {
    CombinedCheckoutGateway,
    CombinedPaymentSessionParams,
    CombinedPaymentSessionResult,
} from "../checkout/combinedCheckoutSessionService";
import { CheckoutValidationError } from "../checkout/checkoutSessionService";

export class FourthwallCheckoutAdapter implements CombinedCheckoutGateway {
    private readonly gateway: FourthwallGateway;

    constructor(gateway?: FourthwallGateway) {
        this.gateway = gateway || new FourthwallGateway();
    }

    async createPaymentSession(
        params: CombinedPaymentSessionParams
    ): Promise<CombinedPaymentSessionResult> {
        // 1. Currency validation: Fourthwall Storefront checkout is USD-only
        if (params.currency !== "USD") {
            throw new CheckoutValidationError(
                `[FourthwallCheckoutAdapter] Invalid currency: ${params.currency}. Fourthwall checkout is USD-only.`
            );
        }

        // A Fourthwall storefront cart charges the catalogue price of each
        // variant; there is no field that subtracts a promo and no field that
        // adds international shipping. Charging the catalogue total against a
        // discounted/shipping-inclusive invoice is exactly the "invoice says
        // 500, gateway collected more" defect — refuse instead.
        const metadata = (params.metadata || {}) as Record<string, unknown>;
        const declaredDiscount = Number(metadata.discount ?? 0);
        if (Number.isFinite(declaredDiscount) && declaredDiscount > 0.011) {
            console.error(`[FourthwallCheckoutAdapter] ${JSON.stringify({
                event: 'amount_mismatch',
                context: 'fourthwall_discount_uncollectible',
                discount: declaredDiscount,
                invoiceAmount: params.amount,
                currency: params.currency,
            })}`);
            throw new CheckoutValidationError(
                'This discount cannot be applied to international book orders. Remove the code and try again.'
            );
        }

        const declaredShipping = Number(metadata.shippingCost ?? metadata.shipping_cost ?? 0);
        if (Number.isFinite(declaredShipping) && declaredShipping > 0.011) {
            console.error(`[FourthwallCheckoutAdapter] ${JSON.stringify({
                event: 'amount_mismatch',
                context: 'fourthwall_shipping_uncollectible',
                shippingCost: declaredShipping,
                invoiceAmount: params.amount,
                currency: params.currency,
            })}`);
            throw new CheckoutValidationError(
                '[FourthwallCheckoutAdapter] International shipping cannot be collected by a Fourthwall storefront cart. ' +
                'Refusing to create a session whose payable amount does not match the invoice.'
            );
        }

        const lines = params.lines || [];
        if (lines.length === 0) {
            throw new CheckoutValidationError(
                "[FourthwallCheckoutAdapter] Cannot checkout with empty order lines."
            );
        }

        // 2. GAP-02: AUP §13 Compliance Check (Coaching / Consultation prohibited)
        for (const line of lines) {
            if (this.gateway.isBlockedServiceTier(line.tierId)) {
                throw new CheckoutValidationError(
                    `[FourthwallCheckoutAdapter] Line item "${line.tierId}" is a service product that is not permitted on Fourthwall (AUP §13). Use direct service payment links.`
                );
            }
        }

        // 3. GAP-03: Real variant UUID resolution (Fail-closed on placeholder / missing)
        const items: Array<{ variantId: string; quantity: number }> = [];
        let cartTotal = 0;
        for (const line of lines) {
            const mapping = this.gateway.resolveProductMapping(line.tierId);
            if (!mapping || !mapping.fourthwallProductId) {
                throw new Error(
                    `[FourthwallCheckoutAdapter] BLOCKED: Missing verified Fourthwall variant UUID for product tier "${line.tierId}". Refusing to checkout with unverified/placeholder ID.`
                );
            }
            const unitPrice = this.gateway.getCanonicalGlobalPrice(line.tierId);
            if (typeof unitPrice !== 'number' || Math.abs(line.unitAmount - unitPrice) > 0.001) {
                throw new CheckoutValidationError(
                    `[FourthwallCheckoutAdapter] Line price does not match the canonical USD price for tier "${line.tierId}".`
                );
            }
            const quantity = line.quantity || 1;
            const variantId = await this.gateway.resolveVerifiedVariantId(mapping.fourthwallProductId, unitPrice);
            items.push({ variantId, quantity });
            cartTotal += unitPrice * quantity;
        }

        // 4. Parity: the storefront cart will charge exactly Σ(unitPrice × qty).
        //    Any difference from the payable amount (e.g. shipping or a discount
        //    folded into the leg amount) must fail closed BEFORE creating a cart.
        cartTotal = Math.round(cartTotal * 100) / 100;
        if (!Number.isFinite(params.amount) || Math.abs(cartTotal - params.amount) > 0.011) {
            console.error(`[FourthwallCheckoutAdapter] ${JSON.stringify({
                event: 'amount_mismatch',
                context: 'fourthwall_cart_total_mismatch',
                cartTotal,
                invoiceAmount: params.amount,
                currency: params.currency,
                lines: lines.map((line) => ({
                    tierId: line.tierId,
                    quantity: line.quantity,
                    unitAmount: line.unitAmount,
                    amount: line.amount,
                    shippable: line.shippable,
                })),
            })}`);
            throw new CheckoutValidationError(
                `[FourthwallCheckoutAdapter] Cart total (${cartTotal.toFixed(2)} USD) does not match the payable amount ` +
                `(${Number(params.amount).toFixed(2)} USD). Shipping/discount adjustments cannot be collected by Fourthwall.`
            );
        }

        // 5. Create multi-item Storefront cart
        const { cartId, checkoutUrl } = await this.gateway.createMultiItemStorefrontCart({
            items,
            customerEmail: params.customerEmail,
            customerName: params.customerName,
            invoiceId: params.orderRef,
            metadata: {
                ...(params.metadata || {}),
                invoiceId: params.orderRef,
                region: "GLOBAL",
                currency: "USD",
            },
        });

        return {
            sessionId: cartId,
            sessionUrl: checkoutUrl,
            orderId: params.orderRef,
            amount: params.amount,
            currency: "USD",
            status: "ACTIVE",
        };
    }
}
