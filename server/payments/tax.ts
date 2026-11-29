/**
 * Tax policy — owner-approved policy effective 2026-11-28.
 *
 * Egypt/EGP orders: Egyptian VAT at 14%, included in the displayed/current
 * prices. The VAT portion is extracted from taxable goods and local shipping
 * after discounts. The total payable and catalog prices therefore do not increase.
 *
 * International/USD orders: no Egyptian VAT. Any import tax or customs duties
 * are the buyer's responsibility. This policy applies to new quotes only; it
 * does not modify amounts on already-paid orders or invoices.
 *
 * The policy version is included in quote hashes so a policy change invalidates
 * old quotes instead of silently repricing them.
 */

export type TaxRegion = 'EGYPT' | 'GLOBAL';

export interface TaxPolicy {
    /** Stable identifier; part of the cart hash so a rate change invalidates old quotes. */
    version: string;
    /** 0.14 = 14%. Must satisfy 0 <= rate < 1. */
    rate: number;
    /**
     * `exclusive`: the configured price is net, tax is added on top (total grows).
     * `inclusive`: the configured price already contains tax; the tax portion is
     * extracted from it and `total` must not change.
     */
    mode: 'exclusive' | 'inclusive';
    /** Whether the shipping line is part of the taxable base. */
    appliesToShipping: boolean;
}

/** Owner-approved Egyptian VAT policy, effective 2026-11-28. */
export const EGYPT_VAT_POLICY: TaxPolicy = {
    version: 'egypt-vat-inclusive-14-effective-2026-11-28',
    rate: 0.14,
    mode: 'inclusive',
    appliesToShipping: true,
};

/** Egyptian VAT does not apply to international/USD orders. */
export const INTERNATIONAL_NO_EGYPTIAN_VAT_POLICY: TaxPolicy = {
    version: 'international-no-egyptian-vat-effective-2026-11-28',
    rate: 0,
    mode: 'inclusive',
    appliesToShipping: false,
};

export function getTaxPolicyForRegion(region: TaxRegion): TaxPolicy {
    return region === 'EGYPT' ? EGYPT_VAT_POLICY : INTERNATIONAL_NO_EGYPTIAN_VAT_POLICY;
}

export class TaxPolicyError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'TaxPolicyError';
    }
}

/** Reject a policy that would produce nonsense money before it reaches a quote. */
export function validateTaxPolicy(policy: TaxPolicy): TaxPolicy {
    if (!policy.version || typeof policy.version !== 'string') {
        throw new TaxPolicyError('Tax policy requires a version string.');
    }
    if (typeof policy.rate !== 'number' || !Number.isFinite(policy.rate)) {
        throw new TaxPolicyError('Tax rate must be a finite number.');
    }
    if (policy.rate < 0) {
        throw new TaxPolicyError('Tax rate cannot be negative.');
    }
    if (policy.rate >= 1) {
        throw new TaxPolicyError('Tax rate must be less than 1 (100%).');
    }
    if (policy.mode !== 'exclusive' && policy.mode !== 'inclusive') {
        throw new TaxPolicyError(`Unknown tax mode "${String(policy.mode)}".`);
    }
    return policy;
}

const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;

export function isZeroRate(policy: TaxPolicy): boolean {
    return policy.rate === 0;
}

/**
 * Tax for a net base.
 *
 * Exclusive: tax = base * rate, added on top of the base.
 * Inclusive: the base already contains tax, so tax = base - base / (1 + rate).
 */
export function computeTaxAmount(netBase: number, policy: TaxPolicy): number {
    validateTaxPolicy(policy);
    if (!Number.isFinite(netBase) || netBase <= 0 || policy.rate === 0) return 0;

    return policy.mode === 'exclusive'
        ? round2(netBase * policy.rate)
        : round2(netBase - netBase / (1 + policy.rate));
}

/** The portion of the cart that a policy applies tax to. */
export function computeTaxableBase(input: {
    subtotal: number;
    discount: number;
    shipping: number;
    policy: TaxPolicy;
}): number {
    const goods = input.subtotal - input.discount;
    const base = input.policy.appliesToShipping ? goods + input.shipping : goods;
    return base > 0 ? round2(base) : 0;
}

export interface AllocatableLine {
    line_total: number;
    /** Marks shipping so allocation can honor the policy's shipping-tax flag. */
    is_shipping?: boolean;
}

/**
 * Split `taxAmount` across the taxable lines proportionally to their net total.
 *
 * Rounding never loses or invents a cent: the residual goes to the largest line,
 * and `Σ allocations === taxAmount` is asserted before returning. Shipping is
 * excluded unless the policy says otherwise, mirroring `computeTaxableBase`.
 */
export function allocateTax(
    lines: AllocatableLine[],
    taxAmount: number,
    options: { appliesToShipping: boolean }
): number[] {
    const allocations = lines.map(() => 0);
    if (taxAmount <= 0 || lines.length === 0) return allocations;

    const eligible = lines
        .map((line, index) => ({ index, net: line.line_total, isShipping: line.is_shipping === true }))
        .filter((entry) => entry.net > 0 && (options.appliesToShipping || !entry.isShipping));

    if (eligible.length === 0) return allocations;

    const base = eligible.reduce((sum, entry) => sum + entry.net, 0);
    let assigned = 0;

    for (const entry of eligible) {
        const share = round2((taxAmount * entry.net) / base);
        allocations[entry.index] = share;
        assigned = round2(assigned + share);
    }

    const residual = round2(taxAmount - assigned);
    if (residual !== 0) {
        const largest = eligible.reduce((a, b) => (b.net > a.net ? b : a));
        allocations[largest.index] = round2(allocations[largest.index] + residual);
    }

    const total = round2(allocations.reduce((sum, value) => sum + value, 0));
    if (total !== taxAmount) {
        throw new TaxPolicyError(`Tax allocation mismatch: allocated ${total} of ${taxAmount}.`);
    }

    return allocations;
}
