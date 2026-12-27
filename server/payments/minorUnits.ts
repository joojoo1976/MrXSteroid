/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  server/payments/minorUnits.ts — Strict Integer Minor-Unit Money Engine
 *
 *  All arithmetic uses integers (minor units: piasters for EGP, cents for USD)
 *  with BigInt-backed half-up division so zero floats touch pricing, tax, or
 *  gateway reconciliation.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export type RebuildCurrency = 'EGP' | 'USD';
export type TaxBasis = 'inclusive' | 'exclusive';
export type TaxCategory =
    | 'PHYSICAL_BOOK'
    | 'DIGITAL_PDF'
    | 'COACHING'
    | 'CONSULTATION'
    | 'SHIPPING'
    | 'OTHER';

export type RebuildSku =
    | 'digital'
    | 'bundle'
    | 'coaching'
    | 'coaching_addon'
    | 'consultation';

export interface CanonicalCatalogItem {
    sku: RebuildSku;
    nameAr: string;
    nameEn: string;
    /** Three short honest bullets under every product (Element #2). */
    bulletsAr: [string, string, string];
    bulletsEn: [string, string, string];
    taxCategory: TaxCategory;
    shippable: boolean;
    egpMinor: number;
    usdMinor: number;
    /** Only USD services use approved Kashier payment links. */
    kashierUsdPaymentLink?: string;
    globalGateway: 'fourthwall' | 'kashier';
}

/**
 * AUTHORITATIVE CATALOG — Checkout Rebuild Master Prompt v1.4 §1.
 * Do not invent, round, discount, or modify any price or URL here.
 */
export const REBUILD_CATALOG: Readonly<Record<RebuildSku, CanonicalCatalogItem>> = {
    digital: {
        sku: 'digital',
        nameAr: 'البروتوكول الرقمي',
        nameEn: 'Digital Protocol',
        bulletsAr: [
            'النسخة الرقمية الكاملة PDF',
            'رابط تحميل لمرة واحدة بعد تأكيد الدفع',
            'مُحدّث بنفس محتوى النسخة المطبوعة',
        ],
        bulletsEn: [
            'Full digital PDF edition',
            'One-time download link after confirmed payment',
            'Same content as the printed edition',
        ],
        taxCategory: 'DIGITAL_PDF',
        shippable: false,
        egpMinor: 49900, // 499 EGP
        usdMinor: 4999, // 49.99 USD
        globalGateway: 'fourthwall',
    },
    bundle: {
        sku: 'bundle',
        nameAr: 'الباقة التكتيكية',
        nameEn: 'Tactical Bundle',
        bulletsAr: [
            'نسخة ورقية غلاف لامع + شحن داخل مصر',
            'النسخة الرقمية PDF مرفقة مجاناً',
            'دليل التمارين العملية المرفق',
        ],
        bulletsEn: [
            'Paperback edition with shipping',
            'Digital PDF included',
            'Practical workout companion guide',
        ],
        taxCategory: 'PHYSICAL_BOOK',
        shippable: true,
        egpMinor: 74900, // 749 EGP
        usdMinor: 7200, // 72.00 USD
        globalGateway: 'fourthwall',
    },
    coaching: {
        sku: 'coaching',
        nameAr: 'المحترف الذكي',
        nameEn: 'Smart Professional',
        bulletsAr: [
            'نسخة ورقية غلاف مقوى فاخر',
            'النسخة الرقمية PDF مرفقة مجاناً',
            'وصول لمزايا الباقة الكاملة',
        ],
        bulletsEn: [
            'Hardcover premium edition',
            'Digital PDF included',
            'Full bundle resources included',
        ],
        taxCategory: 'PHYSICAL_BOOK',
        shippable: true,
        egpMinor: 84900, // 849 EGP
        usdMinor: 8200, // 82.00 USD
        globalGateway: 'fourthwall',
    },
    coaching_addon: {
        sku: 'coaching_addon',
        nameAr: 'إضافة تدريب 12 أسبوع',
        nameEn: 'Add 1-on-1 online coaching',
        bulletsAr: [
            'متابعة فردية أونلاين لمدة 12 أسبوع',
            'خطة مخصصة ومراجعة دورية',
            'تُفعَّل بعد تأكيد الدفع بالكامل',
        ],
        bulletsEn: [
            '1-on-1 online coaching for 12 weeks',
            'Custom plan with periodic check-ins',
            'Activated after confirmed payment',
        ],
        taxCategory: 'COACHING',
        shippable: false,
        egpMinor: 999900, // 9,999 EGP
        usdMinor: 34999, // 349.99 USD
        kashierUsdPaymentLink: 'https://checkouts.kashier.io/ar/paymentLinkPage?ppLink=PL-4876162508FIH,live',
        globalGateway: 'kashier',
    },
    consultation: {
        sku: 'consultation',
        nameAr: 'جلسة استشارة',
        nameEn: 'Custom Consultation & Assessment Session',
        bulletsAr: [
            'جلسة تقييم واستشارة مخصصة مع Mr. X-Steroid',
            'قبل الموافقة على الإشراف على الدورة',
            'غير قابلة للاسترداد بعد بدء الجلسة',
        ],
        bulletsEn: [
            'Private assessment session with Mr. X-Steroid',
            'Prior to approval for supervising your anabolic cycle',
            'Non-refundable after session starts',
        ],
        taxCategory: 'CONSULTATION',
        shippable: false,
        egpMinor: 29900, // 299 EGP
        usdMinor: 3000, // 30.00 USD
        kashierUsdPaymentLink: 'https://checkouts.kashier.io/ar/paymentLinkPage?ppLink=PL-487616250911F,live',
        globalGateway: 'kashier',
    },
};

/** Shipping inside Egypt — charged once per invoice, not per item. */
export const EGYPT_SHIPPING_MINOR = 19900; // 199 EGP

export class MinorUnitError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'MinorUnitError';
    }
}

/** Reject floats, NaN, Infinity, or negative amounts when non-negative is required. */
export function assertSafeMinorInt(value: number, label: string, allowNegative = false): number {
    if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
        throw new MinorUnitError(`${label} must be a safe integer in minor units (got ${String(value)}).`);
    }
    if (!allowNegative && value < 0) {
        throw new MinorUnitError(`${label} cannot be negative (got ${value}).`);
    }
    return value;
}

/** Reject non-integer or out-of-range basis points (0..9999). */
export function assertValidBps(bps: number, label = 'tax_rate_bps'): number {
    if (typeof bps !== 'number' || !Number.isSafeInteger(bps) || bps < 0 || bps >= 10000) {
        throw new MinorUnitError(`${label} must be an integer between 0 and 9999 (got ${String(bps)}).`);
    }
    return bps;
}

/**
 * Exact half-up integer division for non-negative `numerator` and positive `denominator`.
 * Uses BigInt to eliminate float rounding and overflow.
 */
export function divRoundHalfUp(numerator: bigint, denominator: bigint): bigint {
    if (denominator <= 0n) {
        throw new MinorUnitError('Denominator must be positive.');
    }
    if (numerator < 0n) {
        return -divRoundHalfUp(-numerator, denominator);
    }
    return (numerator * 2n + denominator) / (denominator * 2n);
}

/**
 * Exact tax calculation in integer minor units (no floats).
 * - inclusive: tax = roundHalfUp(amount * bps / (10000 + bps))
 * - exclusive: tax = roundHalfUp(amount * bps / 10000)
 */
export function computeTaxMinor(amountMinor: number, rateBps: number, taxBasis: TaxBasis): {
    taxMinor: number;
    taxableBaseMinor: number;
    exactNumerator: bigint;
    denominator: bigint;
} {
    assertSafeMinorInt(amountMinor, 'amountMinor');
    assertValidBps(rateBps);
    if (amountMinor === 0 || rateBps === 0) {
        return { taxMinor: 0, taxableBaseMinor: amountMinor, exactNumerator: 0n, denominator: 1n };
    }

    const amt = BigInt(amountMinor);
    const bps = BigInt(rateBps);
    const denominator = taxBasis === 'inclusive' ? 10000n + bps : 10000n;
    const exactNumerator = amt * bps;
    const taxBig = divRoundHalfUp(exactNumerator, denominator);
    const taxMinor = Number(taxBig);
    assertSafeMinorInt(taxMinor, 'taxMinor');

    const taxableBaseMinor = taxBasis === 'inclusive' ? amountMinor - taxMinor : amountMinor;
    return {
        taxMinor,
        taxableBaseMinor,
        exactNumerator,
        denominator,
    };
}

export interface ReconcilableTaxLine {
    id: string;
    amountMinor: number; // line amount BEFORE exclusive tax (or inclusive gross amount)
    rateBps: number;
    taxBasis: TaxBasis;
}

export interface ReconciledTaxLineResult {
    id: string;
    taxableBaseMinor: number;
    taxMinor: number;
    rawTaxMinor: number;
    remainderDelta: number; // minor-unit adjustment applied to reconcile sum
}

/**
 * Compute per-line tax in minor units (half-up), compute group-level invoice tax
 * per (rateBps, taxBasis) in minor units (half-up), and distribute ANY rounding gap
 * using largest remainder breaking ties toward highest-value lines so that:
 *
 *   sum(lines.taxMinor) === invoiceTaxMinor
 *
 * ALWAYS holds identically with zero float arithmetic.
 */
export function reconcileLineTaxes(lines: ReconcilableTaxLine[]): {
    lines: ReconciledTaxLineResult[];
    invoiceTaxMinor: number;
    roundingGapDistributedMinor: number;
    taxByRate: Array<{ rateBps: number; taxBasis: TaxBasis; taxableBaseMinor: number; taxMinor: number }>;
} {
    if (lines.length === 0) {
        return { lines: [], invoiceTaxMinor: 0, roundingGapDistributedMinor: 0, taxByRate: [] };
    }

    const bases = new Set(lines.map((l) => l.taxBasis));
    if (bases.size > 1) {
        throw new MinorUnitError('Mixing inclusive and exclusive tax_basis in one invoice is forbidden.');
    }

    const results: ReconciledTaxLineResult[] = lines.map((line) => {
        const calc = computeTaxMinor(line.amountMinor, line.rateBps, line.taxBasis);
        return {
            id: line.id,
            taxableBaseMinor: calc.taxableBaseMinor,
            taxMinor: calc.taxMinor,
            rawTaxMinor: calc.taxMinor,
            remainderDelta: 0,
        };
    });

    // Group by (rateBps, taxBasis) to compute authoritative invoice tax per rate
    const groups = new Map<string, { rateBps: number; taxBasis: TaxBasis; indices: number[]; totalAmountMinor: number }>();
    lines.forEach((line, idx) => {
        const key = `${line.taxBasis}:${line.rateBps}`;
        const existing = groups.get(key);
        if (existing) {
            existing.indices.push(idx);
            existing.totalAmountMinor += line.amountMinor;
        } else {
            groups.set(key, {
                rateBps: line.rateBps,
                taxBasis: line.taxBasis,
                indices: [idx],
                totalAmountMinor: line.amountMinor,
            });
        }
    });

    let totalGapDistributed = 0;
    const taxByRate: Array<{ rateBps: number; taxBasis: TaxBasis; taxableBaseMinor: number; taxMinor: number }> = [];

    for (const group of groups.values()) {
        const groupCalc = computeTaxMinor(group.totalAmountMinor, group.rateBps, group.taxBasis);
        const lineSum = group.indices.reduce((sum, idx) => sum + results[idx].taxMinor, 0);
        const gap = groupCalc.taxMinor - lineSum;
        totalGapDistributed += Math.abs(gap);

        if (gap !== 0) {
            const step = gap > 0 ? 1 : -1;
            const remaining = Math.abs(gap);

            // Largest remainder fractional part computed purely in BigInt
            const ranked = group.indices.map((idx) => {
                const line = lines[idx];
                const calc = computeTaxMinor(line.amountMinor, line.rateBps, line.taxBasis);
                const floored = calc.exactNumerator / calc.denominator;
                const rem = calc.exactNumerator - floored * calc.denominator;
                return {
                    idx,
                    valueMinor: line.amountMinor,
                    // For +1 adjustments prefer largest remainder; for -1 prefer smallest remainder
                    priorityRem: step > 0 ? rem : calc.denominator - rem,
                };
            });

            ranked.sort((a, b) => {
                if (a.priorityRem !== b.priorityRem) {
                    return a.priorityRem > b.priorityRem ? -1 : 1;
                }
                // Tie-break strictly to highest-value lines
                return b.valueMinor - a.valueMinor;
            });

            for (let i = 0; i < remaining; i += 1) {
                const target = ranked[i % ranked.length];
                results[target.idx].taxMinor += step;
                results[target.idx].remainderDelta += step;
                if (group.taxBasis === 'inclusive') {
                    results[target.idx].taxableBaseMinor = lines[target.idx].amountMinor - results[target.idx].taxMinor;
                }
            }
        }

        const groupTaxableBase = group.indices.reduce((sum, idx) => sum + results[idx].taxableBaseMinor, 0);
        taxByRate.push({
            rateBps: group.rateBps,
            taxBasis: group.taxBasis,
            taxableBaseMinor: groupTaxableBase,
            taxMinor: groupCalc.taxMinor,
        });
    }

    const invoiceTaxMinor = taxByRate.reduce((sum, g) => sum + g.taxMinor, 0);
    const reconciledSum = results.reduce((sum, r) => sum + r.taxMinor, 0);
    if (reconciledSum !== invoiceTaxMinor) {
        throw new MinorUnitError(
            `Tax reconciliation invariant violated: sum(line taxes)=${reconciledSum} != invoice tax=${invoiceTaxMinor}`
        );
    }

    return {
        lines: results,
        invoiceTaxMinor,
        roundingGapDistributedMinor: totalGapDistributed,
        taxByRate,
    };
}

/**
 * Compute authoritative expected payable total in minor units (zero floats).
 * - inclusive: items + shipping - discount (tax already contained)
 * - exclusive: items + shipping + tax - discount
 */
export function computePayableTotalMinor(input: {
    lineItemsMinor: number;
    shippingMinor: number;
    discountMinor: number;
    taxMinor: number;
    taxBasis: TaxBasis;
}): number {
    assertSafeMinorInt(input.lineItemsMinor, 'lineItemsMinor');
    assertSafeMinorInt(input.shippingMinor, 'shippingMinor');
    assertSafeMinorInt(input.discountMinor, 'discountMinor');
    assertSafeMinorInt(input.taxMinor, 'taxMinor');

    const total = input.taxBasis === 'exclusive'
        ? input.lineItemsMinor + input.shippingMinor + input.taxMinor - input.discountMinor
        : input.lineItemsMinor + input.shippingMinor - input.discountMinor;

    return assertSafeMinorInt(total, 'payableTotalMinor');
}

/** Strict 0-tolerance equality check between expected invoice total and gateway amount. */
export function verifyExactMinorTotal(expectedMinor: number, gatewayMinor: number): {
    exactMatch: boolean;
    expectedMinor: number;
    gatewayMinor: number;
    diffMinor: number;
} {
    assertSafeMinorInt(expectedMinor, 'expectedMinor');
    assertSafeMinorInt(gatewayMinor, 'gatewayMinor');
    const diffMinor = gatewayMinor - expectedMinor;
    return {
        exactMatch: diffMinor === 0,
        expectedMinor,
        gatewayMinor,
        diffMinor,
    };
}

/** Format minor units for display only (never used for accounting). */
export function formatMinor(amountMinor: number, currency: RebuildCurrency, locale: 'ar' | 'en' = 'ar'): string {
    const whole = Math.floor(Math.abs(amountMinor) / 100);
    const frac = Math.abs(amountMinor) % 100;
    const sign = amountMinor < 0 ? '-' : '';
    const numberLocale = locale === 'ar' ? 'ar-EG' : 'en-US';
    const wholeStr = new Intl.NumberFormat(numberLocale, { maximumFractionDigits: 0 }).format(whole);
    const fracStr = frac > 0 ? `.${String(frac).padStart(2, '0')}` : (currency === 'USD' ? '.00' : '');
    if (currency === 'EGP') {
        return `${sign}${wholeStr}${fracStr} ${locale === 'ar' ? 'ج.م' : 'EGP'}`;
    }
    return `${sign}$${wholeStr}${fracStr}`;
}
