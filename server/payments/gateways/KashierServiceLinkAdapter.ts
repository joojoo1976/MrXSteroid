/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  KASHIER SERVICE LINK ADAPTER — Direct Services Routing
 *  Adapts direct Kashier payment links for VIP Coaching & Custom Consultation
 *  to the CombinedCheckoutGateway contract for Global USD checkouts.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import type {
    CombinedCheckoutGateway,
    CombinedPaymentSessionParams,
    CombinedPaymentSessionResult,
} from "../checkout/combinedCheckoutSessionService";
import { CheckoutValidationError } from "../checkout/checkoutSessionService";
import {
    buildKashierServicePaymentUrl,
    getKashierServicePaymentLink,
    KASHIER_SERVICE_PAYMENT_LINKS,
    type KashierServiceId,
} from "../paymentLinkConfig";

export class KashierServiceLinkAdapter implements CombinedCheckoutGateway {
    async createPaymentSession(
        params: CombinedPaymentSessionParams
    ): Promise<CombinedPaymentSessionResult> {
        if (params.currency !== "USD") {
            throw new CheckoutValidationError(
                `[KashierServiceLinkAdapter] Invalid currency: ${params.currency}. Service links are USD-only.`
            );
        }

        const lines = params.lines || [];
        if (lines.length !== 1) {
            throw new CheckoutValidationError(
                "[KashierServiceLinkAdapter] Direct service links support exactly one service item per checkout session."
            );
        }

        const line = lines[0];
        const tier = String(line.tierId);

        // A payment link carries a FIXED amount. If the invoice says anything
        // else (a quantity above one, a promo discount, a shipping charge), the
        // link would collect a different sum than the customer was quoted.
        // Fail closed rather than charge the wrong number.
        if (Math.max(1, Math.floor(Number(line.quantity) || 1)) !== 1) {
            throw new CheckoutValidationError(
                'A direct service is charged once per order. Add one line per session instead of a quantity.'
            );
        }
        let serviceKey: KashierServiceId | null = null;
        if (
            tier === "coaching_addon" ||
            tier === "coaching_plus" ||
            tier === "bundle_plus" ||
            tier === "digital_plus"
        ) {
            serviceKey = "coaching_addon";
        } else if (tier === "consultation") {
            serviceKey = "consultation";
        }

        if (!serviceKey) {
            throw new CheckoutValidationError(
                `[KashierServiceLinkAdapter] Tier "${tier}" is not an approved direct service.`
            );
        }

        const linkConfig = getKashierServicePaymentLink(serviceKey);
        if (linkConfig.status !== 'CONFIGURED') {
            throw new CheckoutValidationError(
                'الدفع غير متاح مؤقتًا — سيتم التفعيل قريبًا'
            );
        }

        const expected = Math.round(Number(params.amount) * 100) / 100;
        const linkAmount = Math.round(Number(linkConfig.amount) * 100) / 100;
        if (Math.abs(expected - linkAmount) > 0.011) {
            console.error(`[KashierServiceLinkAdapter] ${JSON.stringify({
                event: 'amount_mismatch',
                context: 'kashier_service_link',
                serviceKey,
                invoiceAmount: expected,
                linkAmount,
                difference: Math.round((linkAmount - expected) * 100) / 100,
                currency: 'USD',
            })}`);
            throw new CheckoutValidationError(
                `The ${serviceKey} payment page collects ${linkAmount.toFixed(2)} USD but this order is ` +
                `${expected.toFixed(2)} USD. The order was stopped before any payment was requested.`
            );
        }

        const sessionUrl = buildKashierServicePaymentUrl(serviceKey, {
            invoiceId: params.orderRef,
            userEmail: params.customerEmail,
            fullName: params.customerName,
        });

        return {
            sessionId: linkConfig.serviceId,
            sessionUrl,
            orderId: params.orderRef,
            amount: linkAmount,
            currency: "USD",
            status: "ACTIVE",
        };
    }
}
