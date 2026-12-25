/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  AMOUNT INTEGRITY — invoice total vs what each gateway will actually collect
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  The store lost real money on one class of bug: the invoice said one thing and
 *  the gateway collected another. The pricing engine is a single source of truth,
 *  but a charge is only correct if the SUM OF THE GATEWAY LEGS equals the invoice
 *  total — and some gateways physically cannot collect every component:
 *
 *   - A Kashier PAYMENT LINK has a fixed amount baked into the link (30.00 USD /
 *     349.99 USD). It cannot collect a discounted or multiplied price.
 *   - A Fourthwall storefront cart charges the catalogue price of each variant.
 *     It has no field for a promo discount.
 *
 *  So "apply a discount in the invoice" is NOT enough: if the discount cannot be
 *  carried to the gateway, the customer is charged more than the invoice says.
 *  This module makes that condition explicit and fails closed BEFORE a payable
 *  session exists, and records the discrepancy when a gateway reports back a
 *  different amount than the one it was asked for.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/** Absolute tolerance in currency units (one cent). */
export const AMOUNT_TOLERANCE = 0.011;

export interface ChargeLegSummary {
    provider: string;
    amount: number;
    currency: string;
}

export interface InvoiceLegCheck {
    invoiceAmount: number;
    currency: string;
    legs: ChargeLegSummary[];
    /** Where the check ran, for the log line. */
    context: string;
}

export class AmountIntegrityError extends Error {
    readonly code = 'AMOUNT_MISMATCH';
    readonly details: Record<string, unknown>;

    constructor(message: string, details: Record<string, unknown>) {
        super(message);
        this.name = 'AmountIntegrityError';
        this.details = details;
    }
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Do the legs add up to the invoice total? Pure — no logging, no throwing.
 */
export function verifyLegsCoverInvoice(input: InvoiceLegCheck): {
    ok: boolean;
    legsTotal: number;
    difference: number;
} {
    const legsTotal = round2(input.legs.reduce((sum, leg) => sum + (Number(leg.amount) || 0), 0));
    const difference = round2(legsTotal - input.invoiceAmount);
    const wrongCurrency = input.legs.find(
        (leg) => String(leg.currency || '').toUpperCase() !== String(input.currency || '').toUpperCase()
    );

    const ok = Math.abs(difference) <= AMOUNT_TOLERANCE && !wrongCurrency;
    return { ok, legsTotal, difference };
}

/**
 * Fail closed when the gateways cannot collect exactly the invoiced total.
 * A wrong-but-plausible charge is worse than a refusal: it is a silent loss.
 */
export function assertLegsCoverInvoice(input: InvoiceLegCheck): void {
    const { ok, legsTotal, difference } = verifyLegsCoverInvoice(input);

    if (ok) return;

    const details = {
        event: 'amount_mismatch',
        context: input.context,
        invoiceAmount: input.invoiceAmount,
        legsTotal,
        difference,
        currency: input.currency,
        legs: input.legs,
    };
    console.error(`[AmountIntegrity] ${JSON.stringify(details)}`);

    throw new AmountIntegrityError(
        `The payment gateways for this order would collect ${legsTotal.toFixed(2)} ${input.currency} ` +
        `while the invoice is ${input.invoiceAmount.toFixed(2)} ${input.currency} ` +
        `(difference ${difference.toFixed(2)} ${input.currency}). ` +
        'The order was stopped before any payment was requested.',
        details
    );
}

/**
 * A gateway that answered with its own amount must answer with the invoiced one.
 * Logged (never silently accepted) — the adapter contract is amount-preserving.
 */
export function reportGatewayAmount(input: {
    context: string;
    invoiceAmount: number;
    gatewayAmount?: number | null;
    currency: string;
}): void {
    if (typeof input.gatewayAmount !== 'number' || !Number.isFinite(input.gatewayAmount)) return;
    const difference = round2(input.gatewayAmount - input.invoiceAmount);
    if (Math.abs(difference) <= AMOUNT_TOLERANCE) return;

    console.error(`[AmountIntegrity] ${JSON.stringify({
        event: 'gateway_amount_mismatch',
        context: input.context,
        invoiceAmount: input.invoiceAmount,
        gatewayAmount: input.gatewayAmount,
        difference,
        currency: input.currency,
    })}`);
}

/**
 * Can this cart's discount actually be collected by the gateways it will use?
 *
 * GLOBAL carts split into a Fourthwall merchandise leg and a Kashier service
 * leg. Fourthwall cannot carry a discount and a service payment link has a fixed
 * amount, so a discount larger than the merchandise subtotal would have to be
 * taken off a service that cannot take it — the customer would be overcharged by
 * the remainder. Refuse instead.
 */
export function discountIsCollectible(input: {
    region: 'EGYPT' | 'GLOBAL';
    discount: number;
    merchandiseSubtotal: number;
    serviceSubtotal: number;
}): { collectible: boolean; uncollectible: number } {
    if (!(input.discount > 0)) return { collectible: true, uncollectible: 0 };

    // Egypt is a single Kashier *session*: the server sends the payable amount,
    // so a discounted total is collected exactly as invoiced.
    if (input.region === 'EGYPT') return { collectible: true, uncollectible: 0 };

    // GLOBAL is either a Fourthwall storefront cart (variant prices only — no
    // discount field) or a fixed-amount Kashier payment link for services.
    // Neither can subtract a promo, so the whole discount is uncollectible.
    return { collectible: false, uncollectible: round2(input.discount) };
}
