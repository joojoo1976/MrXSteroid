/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  server/payments/taxRules.ts — Fail-Closed Jurisdiction & Category Tax Engine
 *
 *  Enforces v1.4 §1–§3:
 *  - NO flat 14% hardcoded default.
 *  - Fail closed when merchant tax facts (registration status + tax_basis)
 *    are missing or when no effective-dated rule matches a line item.
 *  - Error copy shown to buyer: «الضرائب غير مهيأة لهذا الطلب»
 *  - Zero rate (0 bps) is ONLY valid with an explicit `tax_exempt_reason`.
 *  - Mixing `inclusive` and `exclusive` tax_basis in one invoice is forbidden.
 *  - Fourthwall child orders act as Merchant-of-Record passthrough: store
 *    Fourthwall's reported tax figures without adding tax on top.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
    assertValidBps,
    reconcileLineTaxes,
    type TaxBasis,
    type TaxCategory,
} from './minorUnits';

export const TAX_UNCONFIGURED_AR_MESSAGE = 'الضرائب غير مهيأة لهذا الطلب';

export interface MerchantTaxConfig {
    registered: boolean;
    taxRegistrationNumber: string | null;
    taxBasis: TaxBasis;
    legalName: string;
    legalAddress: string;
    fourthwallMerchantOfRecordTax: boolean;
}

export interface LegalEntitySnapshot {
    legalName: string;
    taxRegistrationNumber: string | null;
    address: string;
    taxRegistered: boolean;
    taxBasis: TaxBasis;
    capturedAt: string;
}

export interface TaxRuleRecord {
    id: string;
    jurisdictionKey: string; // e.g. 'EG:CAIRO', 'EG:*', 'GLOBAL:*'
    taxCategory: TaxCategory;
    rateBps: number;
    taxBasis: TaxBasis;
    taxExemptReason: string | null;
    effectiveFrom: string; // ISO
    effectiveTo: string | null; // ISO or null
    legalBasis: string;
    sourceNote?: string | null;
    active: boolean;
}

export interface OrderTaxSnapshotItem {
    lineId: string;
    ruleId: string | null;
    jurisdictionKey: string;
    taxCategory: TaxCategory;
    taxBasis: TaxBasis;
    rateBps: number;
    taxableBaseMinor: number;
    taxAmountMinor: number;
    taxExemptReason: string | null;
    source: 'server_rule' | 'fourthwall_mor';
    computedAt: string;
}

export class TaxConfigurationError extends Error {
    readonly code: 'MERCHANT_TAX_UNCONFIGURED' | 'TAX_RULE_MISSING' | 'ZERO_RATE_MISSING_REASON' | 'MIXED_TAX_BASIS';
    readonly userMessageAr = TAX_UNCONFIGURED_AR_MESSAGE;

    constructor(
        code: TaxConfigurationError['code'],
        message: string,
    ) {
        super(message);
        this.name = 'TaxConfigurationError';
        this.code = code;
    }
}

/**
 * Reads merchant tax facts strictly from environment/config — NEVER guesses.
 * Fails closed unless registration status, reg number (if registered),
 * tax_basis, legal name, and address are all explicitly provided.
 */
export function loadMerchantTaxConfigFromEnv(env: NodeJS.ProcessEnv = process.env): MerchantTaxConfig {
    const rawReg = (env.MERCHANT_TAX_REGISTERED || '').trim().toLowerCase();
    if (rawReg !== 'true' && rawReg !== 'false') {
        throw new TaxConfigurationError(
            'MERCHANT_TAX_UNCONFIGURED',
            `${TAX_UNCONFIGURED_AR_MESSAGE}: MERCHANT_TAX_REGISTERED must be explicitly set to true or false.`
        );
    }
    const registered = rawReg === 'true';

    const rawBasis = (env.MERCHANT_TAX_BASIS || '').trim().toLowerCase();
    if (rawBasis !== 'inclusive' && rawBasis !== 'exclusive') {
        throw new TaxConfigurationError(
            'MERCHANT_TAX_UNCONFIGURED',
            `${TAX_UNCONFIGURED_AR_MESSAGE}: MERCHANT_TAX_BASIS must be explicitly set to inclusive or exclusive.`
        );
    }

    const regNumber = (env.MERCHANT_TAX_REG_NUMBER || '').trim() || null;
    if (registered && !regNumber) {
        throw new TaxConfigurationError(
            'MERCHANT_TAX_UNCONFIGURED',
            `${TAX_UNCONFIGURED_AR_MESSAGE}: MERCHANT_TAX_REG_NUMBER is required when registered.`
        );
    }

    const legalName = (env.MERCHANT_LEGAL_NAME || '').trim();
    const legalAddress = (env.MERCHANT_LEGAL_ADDRESS || '').trim();
    if (!legalName || !legalAddress) {
        throw new TaxConfigurationError(
            'MERCHANT_TAX_UNCONFIGURED',
            `${TAX_UNCONFIGURED_AR_MESSAGE}: MERCHANT_LEGAL_NAME and MERCHANT_LEGAL_ADDRESS are required.`
        );
    }

    const fourthwallMerchantOfRecordTax =
        (env.FOURTHWALL_MERCHANT_OF_RECORD_TAX || '').trim().toLowerCase() === 'true';

    return {
        registered,
        taxRegistrationNumber: regNumber,
        taxBasis: rawBasis,
        legalName,
        legalAddress,
        fourthwallMerchantOfRecordTax,
    };
}

export function buildLegalEntitySnapshot(cfg: MerchantTaxConfig, now = new Date()): LegalEntitySnapshot {
    return {
        legalName: cfg.legalName,
        taxRegistrationNumber: cfg.taxRegistrationNumber,
        address: cfg.legalAddress,
        taxRegistered: cfg.registered,
        taxBasis: cfg.taxBasis,
        capturedAt: now.toISOString(),
    };
}

/** Optional JSON rule source for staging/tests when DB rules are not queried. */
export function loadTaxRulesFromEnv(env: NodeJS.ProcessEnv = process.env): TaxRuleRecord[] {
    const raw = (env.TAX_RULES_JSON || '').trim();
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
        throw new TaxConfigurationError('TAX_RULE_MISSING', 'TAX_RULES_JSON must be a JSON array.');
    }
    return parsed as TaxRuleRecord[];
}

export function buildJurisdictionCandidates(countryCode: string, governorate?: string | null): string[] {
    const cc = (countryCode || '').trim().toUpperCase();
    const gov = (governorate || '').trim().toUpperCase().replace(/\s+/g, '_');
    const candidates: string[] = [];
    if (cc && gov) candidates.push(`${cc}:${gov}`);
    if (cc) candidates.push(`${cc}:*`);
    if (cc !== 'EG') candidates.push('GLOBAL:*');
    return candidates;
}

/**
 * Find the single most specific active, effective-dated rule matching
 * jurisdiction + tax_category. Fails closed if none matches or if rate=0 lacks reason.
 */
export function resolveTaxRule(params: {
    rules: TaxRuleRecord[];
    countryCode: string;
    governorate?: string | null;
    taxCategory: TaxCategory;
    at?: Date;
}): TaxRuleRecord {
    const atMs = (params.at ?? new Date()).getTime();
    const candidates = buildJurisdictionCandidates(params.countryCode, params.governorate);

    for (const key of candidates) {
        const matches = params.rules
            .filter((r) => r.active && r.jurisdictionKey === key && r.taxCategory === params.taxCategory)
            .filter((r) => {
                const fromMs = Date.parse(r.effectiveFrom);
                const toMs = r.effectiveTo ? Date.parse(r.effectiveTo) : Infinity;
                return Number.isFinite(fromMs) && atMs >= fromMs && atMs < toMs;
            })
            .sort((a, b) => Date.parse(b.effectiveFrom) - Date.parse(a.effectiveFrom));

        if (matches.length > 0) {
            const rule = matches[0];
            assertValidBps(rule.rateBps);
            if (rule.rateBps === 0 && (!rule.taxExemptReason || rule.taxExemptReason.trim() === '')) {
                throw new TaxConfigurationError(
                    'ZERO_RATE_MISSING_REASON',
                    `${TAX_UNCONFIGURED_AR_MESSAGE}: 0 bps rule ${rule.id} lacks tax_exempt_reason.`
                );
            }
            return rule;
        }
    }

    throw new TaxConfigurationError(
        'TAX_RULE_MISSING',
        `${TAX_UNCONFIGURED_AR_MESSAGE}: no rule for ${candidates.join(', ')} / ${params.taxCategory}.`
    );
}

export interface TaxableOrderLineInput {
    id: string;
    taxCategory: TaxCategory;
    amountMinor: number;
}

export interface ComputedOrderTaxes {
    taxBasis: TaxBasis;
    taxTotalMinor: number;
    roundingGapDistributedMinor: number;
    snapshots: OrderTaxSnapshotItem[];
    taxByRate: Array<{ rateBps: number; taxBasis: TaxBasis; taxableBaseMinor: number; taxMinor: number }>;
}

/**
 * Compute and reconcile taxes for all lines of a single-gateway child invoice.
 * - For Fourthwall MoR child orders: NEVER add tax on top; store reported figures only.
 * - For server-taxed orders: require explicit matching rule for every line, forbid
 *   mixing tax_basis, and reconcile line sum === invoice total in minor units.
 */
export function computeOrderTaxes(params: {
    lines: TaxableOrderLineInput[];
    countryCode: string;
    governorate?: string | null;
    merchantTax: MerchantTaxConfig;
    rules: TaxRuleRecord[];
    gateway: 'kashier' | 'fourthwall' | 'instapay';
    fourthwallReportedTaxMinor?: number;
    at?: Date;
}): ComputedOrderTaxes {
    const nowIso = (params.at ?? new Date()).toISOString();

    // Fourthwall Merchant-of-Record passthrough: add NO tax on top
    if (params.gateway === 'fourthwall' && params.merchantTax.fourthwallMerchantOfRecordTax) {
        const reported = params.fourthwallReportedTaxMinor ?? 0;
        const snapshots: OrderTaxSnapshotItem[] = params.lines.map((line, index) => ({
            lineId: line.id,
            ruleId: null,
            jurisdictionKey: 'FOURTHWALL_MOR',
            taxCategory: line.taxCategory,
            taxBasis: 'inclusive',
            rateBps: 0,
            taxableBaseMinor: line.amountMinor,
            taxAmountMinor: index === 0 ? reported : 0,
            taxExemptReason: 'fourthwall_merchant_of_record',
            source: 'fourthwall_mor',
            computedAt: nowIso,
        }));
        return {
            taxBasis: 'inclusive',
            taxTotalMinor: reported,
            roundingGapDistributedMinor: 0,
            snapshots,
            taxByRate: reported > 0
                ? [{ rateBps: 0, taxBasis: 'inclusive', taxableBaseMinor: params.lines.reduce((s, l) => s + l.amountMinor, 0), taxMinor: reported }]
                : [],
        };
    }

    const matchedRules = params.lines.map((line) =>
        resolveTaxRule({
            rules: params.rules,
            countryCode: params.countryCode,
            governorate: params.governorate,
            taxCategory: line.taxCategory,
            at: params.at,
        })
    );

    const basisSet = new Set<TaxBasis>(matchedRules.map((r) => r.taxBasis));
    if (basisSet.size > 1) {
        throw new TaxConfigurationError(
            'MIXED_TAX_BASIS',
            `${TAX_UNCONFIGURED_AR_MESSAGE}: cannot mix inclusive and exclusive tax_basis in one invoice.`
        );
    }

    const effectiveBasis = matchedRules[0]?.taxBasis ?? params.merchantTax.taxBasis;
    if (effectiveBasis !== params.merchantTax.taxBasis) {
        throw new TaxConfigurationError(
            'MIXED_TAX_BASIS',
            `${TAX_UNCONFIGURED_AR_MESSAGE}: rule tax_basis (${effectiveBasis}) conflicts with merchant tax_basis (${params.merchantTax.taxBasis}).`
        );
    }

    const reconciled = reconcileLineTaxes(
        params.lines.map((line, idx) => ({
            id: line.id,
            amountMinor: line.amountMinor,
            rateBps: matchedRules[idx].rateBps,
            taxBasis: effectiveBasis,
        }))
    );

    const snapshots: OrderTaxSnapshotItem[] = reconciled.lines.map((res, idx) => ({
        lineId: res.id,
        ruleId: matchedRules[idx].id,
        jurisdictionKey: matchedRules[idx].jurisdictionKey,
        taxCategory: params.lines[idx].taxCategory,
        taxBasis: effectiveBasis,
        rateBps: matchedRules[idx].rateBps,
        taxableBaseMinor: res.taxableBaseMinor,
        taxAmountMinor: res.taxMinor,
        taxExemptReason: matchedRules[idx].taxExemptReason,
        source: 'server_rule',
        computedAt: nowIso,
    }));

    return {
        taxBasis: effectiveBasis,
        taxTotalMinor: reconciled.invoiceTaxMinor,
        roundingGapDistributedMinor: reconciled.roundingGapDistributedMinor,
        snapshots,
        taxByRate: reconciled.taxByRate,
    };
}
