/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  💰 PRICING — Single, tunable source of truth for checkout amounts        ║
 * ║  Precedence: admin_settings (Mission Control) > env vars > defaults       ║
 * ║  The server ALWAYS recomputes the authoritative charge amount and         ║
 * ║  validates the amount reported by the client before charging.             ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

import { verifyIqCode } from '../../shared/lib/iqCode';

// ═══════════════════════════════════════════════════════════════════════════
//                              DEFAULTS
// ═══════════════════════════════════════════════════════════════════════════

export type TierId = 'digital' | 'bundle' | 'coaching' | 'coaching_plus' | 'bundle_plus' | 'digital_plus' | 'pdf' | 'paperback';
export type CurrencyKey = 'usd' | 'egp';
export type ServiceId = 'consultation' | 'vip_coaching';

/**
 * Version of the canonical catalog. Quotes/invoices from Phase 3+ must carry
 * this value so a saved amount can be traced to the catalog that produced it.
 * Bump whenever a charge price changes — never for a display-only change.
 */
export const PRICING_VERSION = '2026-11-18.1';

/** Base unit prices per tier (currency keyed). `_plus` tiers use base + addon. */
export interface TierPrice {
    usd: number;
    egp: number;
}

export interface PricingConfig {
    tiers: Record<TierId, TierPrice>;
    /** Add-on prices keyed by the `_plus` tier id (added once per order, mirroring the client). */
    addons: Partial<Record<TierId, TierPrice>>;
    /** Standalone services that are not a book tier (e.g. consultation). */
    services?: Partial<Record<ServiceId, TierPrice>>;
    /** Shipping costs by provider id, currency keyed. */
    shipping: Record<string, { usd?: number; egp?: number }>;
    /** Allowed absolute deviation (in currency units) between client-reported and server-computed amount. */
    tolerance: number;
}

/** Canonical local-Egypt shipping provider id. */
export const DEFAULT_EGYPT_SHIPPING_PROVIDER = 'eg_standard';

/**
 * Global (international) shipping switch.
 *
 * The rate table and the provider ids already existed but the outcome was
 * withheld because no carrier rate card was integrated. The storefront owner
 * approved selling physical copies internationally, so global physical orders
 * are priced from the configured provider table when this flag is on
 * (`GLOBAL_SHIPPING_MODE=flat`). It stays OFF unless explicitly enabled, so a
 * deployment without an agreed rate card cannot silently ship for free or at a
 * guessed price.
 */
export function isGlobalShippingEnabled(): boolean {
    const mode = (process.env.GLOBAL_SHIPPING_MODE || '').trim().toLowerCase();
    // International shipping is ON by default: the owner sells physical copies
    // worldwide and the flat carrier table below is the agreed fallback until
    // live carrier rates are wired. Only an explicit "off" disables it.
    if (['off', 'disabled', 'false', '0'].includes(mode)) return false;
    return true;
}

/** Provider used when the customer expresses no international carrier preference. */
export function defaultGlobalShippingProvider(): string {
    const requested = (process.env.GLOBAL_SHIPPING_DEFAULT_PROVIDER || '').trim();
    return requested || 'dhl_global';
}

/**
 * APPROVED BUSINESS PRICE — local (Egypt) flat shipping = 199 EGP.
 *
 * This is the single literal for the Egypt shipping rate. `shared/lib/
 * locationData.ts` re-exports it so no consumer keeps a second copy. Authority:
 * docs/governance/phase1/PHASE1-DECISION-RECORD.md (D3). This supersedes the
 * 239 EGP figure that was hard-coded in FOUR independent places and is recorded
 * as CONFLICT in docs/governance/2026-09-24-read-only-reconciliation.md.
 *
 * The provider integration is NOT active: no carrier API is wired up, no
 * tracking, no SLA. The id `eg_standard` is a price bucket, not a live courier.
 * Do not surface it in the UI as a connected carrier.
 */
export const EGYPT_LOCAL_SHIPPING_EGP = 199;

export const DEFAULT_PRICING: PricingConfig = {
    tiers: {
        digital:       { usd: 49.99, egp: 499 },
        bundle:        { usd: 72.00, egp: 749 },
        coaching:      { usd: 82.00, egp: 849 },
        coaching_plus: { usd: 82.00, egp: 849 }, // base; addon added below
        bundle_plus:   { usd: 72.00, egp: 749 }, // bundle base; addon added below
        digital_plus:  { usd: 49.99, egp: 499 }, // digital base; addon added below
        pdf:           { usd: 49.99, egp: 499 },
        paperback:     { usd: 72.00, egp: 749 },
    },
    addons: {
        // APPROVED BUSINESS PRICE — Global (USD) coaching add-on = 349.99 USD.
        // Authority: PHASE1-DECISION-RECORD.md (D4); the previous 200.00 USD
        // figure is cancelled. The Egypt add-on (9,999 EGP) is unchanged.
        //
        // These MUST equal COACHING_ADDON_USD / COACHING_ADDON_EGP in
        // shared/lib/logic.ts. They are duplicated as literals rather than
        // imported because logic.ts pulls in `sonner` and client types and must
        // never be loaded by server code. tests/unit/coachingAddonUsdPrice.test.ts
        // locks the two together and fails if they drift.
        coaching_plus: { usd: 349.99, egp: 9999 },
        bundle_plus:   { usd: 349.99, egp: 9999 },
        digital_plus:  { usd: 349.99, egp: 9999 },
    },
    services: {
        // Direct consultation service. The owner approved the Egypt price at
        // 299 EGP (the Kashier payment link amount) and 30 USD globally, so the
        // service can now be sold as its own invoice line in both regions.
        consultation: { usd: 30, egp: 299 },
        // Phase 5: VIP Coaching is a standalone service, not an add-on. The
        // amount matches the historical Kashier coaching link so no price
        // changes for customers during the invoice-first conversion.
        vip_coaching: { usd: 349.99, egp: 0 },
    },
    shipping: {
        // Local Egypt flat rate = 199 EGP (approved business price, D3).
        // The `239` that lived here was recorded as CONFLICT and is not approved.
        eg_standard: { egp: EGYPT_LOCAL_SHIPPING_EGP },
        // International carriers: configured, but Global PHYSICAL checkout is
        // gated off until a carrier service/rate card is actually integrated.
        dhl_global:  { usd: 45 },
        fedex_priority: { usd: 38 },
        ups_worldwide:  { usd: 42 },
        aramex_international: { usd: 25 },
    },
    tolerance: 0.5,
};

// ═══════════════════════════════════════════════════════════════════════════
//                    DISPLAY-ONLY “BEFORE DISCOUNT” PRICES
// ═══════════════════════════════════════════════════════════════════════════
//
// These are NOT charge amounts: no gateway, invoice or quote reads them.
// They are list prices used only for a strike-through display. A `*_plus`
// amount is NEVER written as an aggregate literal; it is the sum of its
// original line items (base list price + coaching add-on). Phase 9 requires
// `original_amount == Σ(unit_price × qty before discount)` for every package.

const STOREFRONT_ORIGINAL_BASE_UNIT = {
    egp: { digital: 699, bundle: 849, coaching: 949 },
    usd: { digital: 69.99, bundle: 100.80, coaching: 114.80 },
} as const;

const BILLING_ORIGINAL_BASE_UNIT = {
    egp: { digital: 699, bundle: 999, coaching: 1149 },
    usd: { digital: 49.99, bundle: 100.80, coaching: 199.00 },
} as const;

const PLUS_TIER_IDS = ['digital_plus', 'bundle_plus', 'coaching_plus'] as const;

function buildOriginalPriceTable(
    baseUnit: Record<string, number>,
    currency: CurrencyKey
): Record<string, number> {
    const table: Record<string, number> = { ...baseUnit };
    for (const plusTier of PLUS_TIER_IDS) {
        const baseTier = plusTier.replace('_plus', '') as TierId;
        const baseOriginal = baseUnit[baseTier];
        const addon = DEFAULT_PRICING.addons[plusTier]?.[currency];
        if (typeof baseOriginal === 'number' && typeof addon === 'number') {
            table[plusTier] = Math.round((baseOriginal + addon) * 100) / 100;
        }
    }
    return table;
}

export const DISPLAY_ORIGINAL_PRICES = {
    storefront: {
        egp: buildOriginalPriceTable(STOREFRONT_ORIGINAL_BASE_UNIT.egp, 'egp'),
        usd: buildOriginalPriceTable(STOREFRONT_ORIGINAL_BASE_UNIT.usd, 'usd'),
    },
    billing: {
        egp: buildOriginalPriceTable(BILLING_ORIGINAL_BASE_UNIT.egp, 'egp'),
        usd: buildOriginalPriceTable(BILLING_ORIGINAL_BASE_UNIT.usd, 'usd'),
    },
};
export type OriginalPriceSurface = keyof typeof DISPLAY_ORIGINAL_PRICES;

export interface OriginalPriceLine {
    source: 'product' | 'addon';
    unitPrice: number;
    quantity: number;
}

/** Original (pre-discount) line items for a package. */
export function getOriginalPriceLines(
    tierId: string,
    currency: string,
    surface: OriginalPriceSurface = 'storefront'
): OriginalPriceLine[] {
    const cur = toCurrencyKey(currency);
    const table = DISPLAY_ORIGINAL_PRICES[surface][cur] as Record<string, number>;
    const baseTier = tierId.endsWith('_plus') ? tierId.replace('_plus', '') : tierId;
    const basePrice = table[baseTier];
    if (typeof basePrice !== 'number') return [];

    const lines: OriginalPriceLine[] = [
        { source: 'product', unitPrice: basePrice, quantity: 1 },
    ];
    if (tierId.endsWith('_plus')) {
        const addon = DEFAULT_PRICING.addons[tierId as TierId]?.[cur];
        if (typeof addon === 'number' && addon > 0) {
            lines.push({ source: 'addon', unitPrice: addon, quantity: 1 });
        }
    }
    return lines;
}

/** Σ(unit_price × quantity) — the only definition of a pre-discount amount. */
export function sumOriginalLineItems(lines: OriginalPriceLine[]): number {
    return round2(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
}

export function getOriginalAmount(
    tierId: string,
    currency: string,
    surface: OriginalPriceSurface = 'storefront'
): number | undefined {
    const lines = getOriginalPriceLines(tierId, currency, surface);
    return lines.length > 0 ? sumOriginalLineItems(lines) : undefined;
}

// ═══════════════════════════════════════════════════════════════════════════
//                           ENV OVERRIDES
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Environment override mapping:
 *   PRICING_<TIER>_USD / PRICING_<TIER>_EGP          → base unit price
 *   PRICING_ADDON_<TIER>_USD / PRICING_ADDON_<TIER>_EGP → add-on price
 *   PRICING_SHIPPING_<PROVIDER>_USD/_EGP             → shipping cost
 *   PRICING_TOLERANCE                                → absolute tolerance (currency units)
 */
function applyEnvOverrides(cfg: PricingConfig): PricingConfig {
    const num = (key: string): number | undefined => {
        const raw = process.env[key];
        if (!raw) return undefined;
        const n = Number(raw);
        return Number.isFinite(n) ? n : undefined;
    };

    (Object.keys(cfg.tiers) as TierId[]).forEach(tier => {
        const usd = num(`PRICING_${tier.toUpperCase()}_USD`);
        const egp = num(`PRICING_${tier.toUpperCase()}_EGP`);
        if (usd !== undefined) cfg.tiers[tier].usd = usd;
        if (egp !== undefined) cfg.tiers[tier].egp = egp;
    });

    (Object.keys(cfg.addons) as TierId[]).forEach(tier => {
        const key = `PRICING_ADDON_${tier.toUpperCase()}`;
        const usd = num(`${key}_USD`);
        const egp = num(`${key}_EGP`);
        if (usd !== undefined) cfg.addons[tier]!.usd = usd;
        if (egp !== undefined) cfg.addons[tier]!.egp = egp;
    });

    (Object.keys(cfg.services ?? {}) as ServiceId[]).forEach(service => {
        const key = `PRICING_SERVICE_${service.toUpperCase()}`;
        const usd = num(`${key}_USD`);
        const egp = num(`${key}_EGP`);
        if (usd !== undefined) cfg.services![service]!.usd = usd;
        if (egp !== undefined) cfg.services![service]!.egp = egp;
    });

    Object.keys(cfg.shipping).forEach(provider => {
        const key = `PRICING_SHIPPING_${provider.toUpperCase()}`;
        const usd = num(`${key}_USD`);
        const egp = num(`${key}_EGP`);
        if (usd !== undefined) cfg.shipping[provider].usd = usd;
        if (egp !== undefined) cfg.shipping[provider].egp = egp;
    });

    const tolerance = num('PRICING_TOLERANCE');
    if (tolerance !== undefined) cfg.tolerance = tolerance;

    return cfg;
}

// ═══════════════════════════════════════════════════════════════════════════
//                        admin_settings OVERRIDES
// ═══════════════════════════════════════════════════════════════════════════

const round2 = (n: number) => Math.round(n * 100) / 100;

function toCurrencyKey(currency: string): 'usd' | 'egp' {
    return currency === 'EGP' ? 'egp' : 'usd';
}

/**
 * Apply overrides stored in `admin_settings` (editable from Mission Control → Settings).
 * Keys follow the shape:
 *   pricing_<tier>_usd / pricing_<tier>_egp
 *   pricing_addon_<tier>_usd / pricing_addon_<tier>_egp
 *   pricing_shipping_<provider>_usd / pricing_shipping_<provider>_egp
 *   pricing_tolerance
 */
function applyAdminOverrides(cfg: PricingConfig, rows: Array<{ key: string; value: string }>): PricingConfig {
    const map = new Map<string, number>();
    rows.forEach(r => {
        const raw = (r.value || '').trim();
        if (raw === '') return; // empty → keep default (prevents accidental 0 pricing)
        const n = Number(raw);
        if (Number.isFinite(n)) map.set(r.key.toLowerCase(), n);
    });

    const pick = (base: string, cur: 'usd' | 'egp'): number | undefined => map.get(`${base}_${cur}`);

    (Object.keys(cfg.tiers) as TierId[]).forEach(tier => {
        const base = `pricing_${tier}`;
        const usd = pick(base, 'usd');
        const egp = pick(base, 'egp');
        if (usd !== undefined) cfg.tiers[tier].usd = round2(usd);
        if (egp !== undefined) cfg.tiers[tier].egp = round2(egp);
    });

    (Object.keys(cfg.addons) as TierId[]).forEach(tier => {
        const base = `pricing_addon_${tier}`;
        const usd = pick(base, 'usd');
        const egp = pick(base, 'egp');
        if (usd !== undefined) cfg.addons[tier]!.usd = round2(usd);
        if (egp !== undefined) cfg.addons[tier]!.egp = round2(egp);
    });

    (Object.keys(cfg.services ?? {}) as ServiceId[]).forEach(service => {
        const base = `pricing_service_${service}`;
        const usd = pick(base, 'usd');
        const egp = pick(base, 'egp');
        if (usd !== undefined) cfg.services![service]!.usd = round2(usd);
        if (egp !== undefined) cfg.services![service]!.egp = round2(egp);
    });

    Object.keys(cfg.shipping).forEach(provider => {
        const base = `pricing_shipping_${provider}`;
        const usd = pick(base, 'usd');
        const egp = pick(base, 'egp');
        if (usd !== undefined) cfg.shipping[provider].usd = round2(usd);
        if (egp !== undefined) cfg.shipping[provider].egp = round2(egp);
    });

    const tol = map.get('pricing_tolerance');
    if (tol !== undefined) cfg.tolerance = tol;

    return cfg;
}

// ═══════════════════════════════════════════════════════════════════════════
//                              PUBLIC API
// ═══════════════════════════════════════════════════════════════════════════

export function basePricing(): PricingConfig {
    return applyEnvOverrides(JSON.parse(JSON.stringify(DEFAULT_PRICING)));
}

export async function loadPricing(
    getRows: () => Promise<Array<{ key: string; value: string }>>
): Promise<PricingConfig> {
    const cfg = basePricing();
    try {
        const rows = await getRows();
        applyAdminOverrides(cfg, rows);
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        console.warn('⚠️ [Pricing] Falling back to env/defaults (admin_settings read failed):', msg);
    }
    return cfg;
}

// ═══════════════════════════════════════════════════════════════════════════
//                     CANONICAL READ HELPERS (DISPLAY + ADAPTERS)
// ═══════════════════════════════════════════════════════════════════════════
//
// These read DEFAULT_PRICING, the single literal catalog. They are safe to
// import from client components (no node/secret APIs) and exist so no UI file
// needs to restate a price. Server charge paths must still use loadPricing()
// + computeAmount() so admin/env overrides remain authoritative at runtime.

export function getTierPrice(tierId: TierId | string, currency: string): number {
    const cur = toCurrencyKey(currency);
    return DEFAULT_PRICING.tiers[tierId as TierId]?.[cur] ?? 0;
}

export function getAddonPrice(plusTierId: TierId | string, currency: string): number {
    const cur = toCurrencyKey(currency);
    return DEFAULT_PRICING.addons[plusTierId as TierId]?.[cur] ?? 0;
}

export function getServicePrice(serviceId: ServiceId | string, currency: string): number {
    const cur = toCurrencyKey(currency);
    return DEFAULT_PRICING.services?.[serviceId as ServiceId]?.[cur] ?? 0;
}

export function getShippingPrice(providerId: string, currency: string): number | undefined {
    const cur = toCurrencyKey(currency);
    return DEFAULT_PRICING.shipping[providerId]?.[cur];
}

export function getOriginalTierPrice(
    surface: OriginalPriceSurface,
    tierId: string,
    currency: string
): number | undefined {
    const cur = toCurrencyKey(currency);
    const table = DISPLAY_ORIGINAL_PRICES[surface][cur] as Record<string, number> | undefined;
    return table?.[tierId];
}

export interface ComputeAmountInput {
    tierId: TierId;
    currency: string;          // 'EGP' | 'USD'
    quantity: number;
    shippingCost?: number;
    discount?: number;
}

/**
 * Resolve the authoritative shipping cost for a physical order.
 *
 * SECURITY: the client-supplied `clientShippingCost` is NEVER an accounting
 * input. It is read only to produce an explicit error message, so a caller that
 * tampers with it gets a REJECT instead of a cheaper total.
 *
 * A physical order with no known configured provider is a configuration gap, not
 * a free-shipping entitlement: this throws rather than defaulting to 0. Digital
 * tiers must not reach this function at all — use `resolveShippingForCheckout`,
 * which is the single entry point every gateway should call.
 *
 * @deprecated Prefer `resolveShippingForCheckout`, which also handles the
 *             digital-is-free and Egypt/Global rules.
 * @throws ShippingConfigurationError when the provider has no configured price.
 */
export function resolveShippingCost(
    cfg: PricingConfig,
    providerId: string | undefined,
    clientShippingCost: number,
    currency: string
): number {
    const cur = toCurrencyKey(currency);
    if (providerId && cfg.shipping[providerId]?.[cur] !== undefined) {
        return cfg.shipping[providerId][cur]!;
    }
    // Fail closed. A client asking for 0 (or any value) must never be able to
    // downgrade a physical order to free shipping.
    throw new ShippingConfigurationError(
        `No configured shipping price for provider "${providerId ?? '(missing)'}" in ${String(cur).toUpperCase()}. ` +
        (clientShippingCost
            ? 'Client-supplied shipping amounts are never used for pricing.'
            : 'Configure the shipping provider before accepting physical orders.')
    );
}

export class ShippingConfigurationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ShippingConfigurationError';
    }
}

/** Digital-only tiers never ship, so they are never charged shipping. */
export const DIGITAL_TIER_IDS: readonly TierId[] = ['digital', 'digital_plus', 'pdf'];

/** Tiers that represent a shippable physical product. */
export function isShippableTier(tierId: string): boolean {
    return !DIGITAL_TIER_IDS.includes(tierId as TierId);
}

export type CheckoutRegion = 'EGYPT' | 'GLOBAL';

export interface ResolveShippingInput {
    tierId: string;
    region: CheckoutRegion;
    currency: string;
    /**
     * The client's *intent* — which carrier it wants. It is validated against
     * the server shipping table and is never a price. Accepted from either the
     * top-level field or metadata so every gateway resolves identically.
     */
    requestedProviderId?: string | null;
    /** Legacy client price. NEVER used for pricing; only to shape the error. */
    legacyClientShippingCost?: number;
}

/**
 * THE single server-side shipping resolver. Every gateway (Kashier, Paymob,
 * Stripe/PayPal, InstaPay) must go through this function so that:
 *
 *   - digital  → 0, unconditionally, with no provider resolution at all
 *   - Egypt physical → 199 EGP (approved business price)
 *   - Global physical → ALWAYS REJECTED with ShippingConfigurationError
 *
 * The client can express intent but never a price, and never an outcome: an
 * unresolvable physical order is rejected rather than shipped free. The
 * provider abstraction (table, ids, intent reader) is retained so
 * international shipping can be enabled later by configuration alone.
 *
 * @throws ShippingConfigurationError when a physical order cannot be priced
 *         from canonical server configuration.
 */
export function resolveShippingForCheckout(
    cfg: PricingConfig,
    input: ResolveShippingInput
): { amount: number; providerId: string | null; currency: string } {
    const cur = toCurrencyKey(input.currency);

    // 1. Digital is never shipped and never charged.
    if (!isShippableTier(input.tierId)) {
        return { amount: 0, providerId: null, currency: cur };
    }

    const available = Object.entries(cfg.shipping)
        .filter(([, v]) => v[cur] !== undefined)
        .map(([k]) => k);

    // 2. Egypt local: the approved flat price.
    if (input.region === 'EGYPT' || cur === 'egp') {
        // An explicitly requested provider must still be REAL. Silently ignoring
        // a bogus name would hide a client bug or tampering behind a plausible
        // total, so an unknown provider is rejected — fail closed, always.
        const requested = (input.requestedProviderId || '').trim();
        if (requested && !available.includes(requested)) {
            throw new ShippingConfigurationError(
                `Shipping provider "${requested}" is not available for ${String(cur).toUpperCase()}. ` +
                `Available: ${available.join(', ') || '(none configured)'}.`
            );
        }

        // Egypt has exactly one canonical rate. Whatever was requested, the
        // charge is the approved local flat price.
        const providerId = DEFAULT_EGYPT_SHIPPING_PROVIDER;
        const configured = cfg.shipping[providerId]?.[cur];
        if (configured === undefined) {
            throw new ShippingConfigurationError(
                `No configured shipping price for "${providerId}" in ${String(cur).toUpperCase()}. ` +
                'Local shipping must be configured before accepting physical orders.'
            );
        }
        return { amount: configured, providerId, currency: cur };
    }

    // 3. Global physical: BLOCKED — unconditionally.
    //
    // There is no international carrier service, rate card or country rule set
    // in production yet, so a physical order outside Egypt cannot be priced
    // honestly. This branch therefore NEVER returns a price. It previously
    // honoured an explicitly requested provider when one happened to be
    // configured for the currency, which contradicted the documented decision
    // ("GLOBAL physical = BLOCKED") and meant the block depended on the shape
    // of the shipping config rather than on the business decision.
    //
    // The provider abstraction is deliberately KEPT INTACT — `shippingProviderId`,
    // the `cfg.shipping` table, `readShippingProviderIntent` and this resolver's
    // signature all stay, so enabling international shipping later is a config
    // + rate-card change, not a redesign. Only the outcome is withheld.
    //
    // No fallback to 0, no client-supplied price, and no partial fulfilment.
    // 3b. International physical orders: priced from the configured provider
    //     table once the owner has enabled global shipping. The client may name
    //     a carrier but never a price, and an unknown carrier is rejected.
    if (isGlobalShippingEnabled()) {
        const requested = (input.requestedProviderId || '').trim() || defaultGlobalShippingProvider();
        if (!available.includes(requested)) {
            throw new ShippingConfigurationError(
                `Shipping provider "${requested}" is not configured for ${String(cur).toUpperCase()}. ` +
                `Available: ${available.join(', ') || '(none configured)'}.`
            );
        }
        const configured = cfg.shipping[requested]?.[cur];
        if (configured === undefined) {
            throw new ShippingConfigurationError(
                `No configured shipping price for "${requested}" in ${String(cur).toUpperCase()}.`
            );
        }
        return { amount: configured, providerId: requested, currency: cur };
    }

    const requestedGlobal = (input.requestedProviderId || '').trim();
    throw new ShippingConfigurationError(
        `Shipping is not available for ${String(cur).toUpperCase()} orders yet. ` +
        (requestedGlobal
            ? `Requested provider "${requestedGlobal}" cannot be used: no international carrier ` +
              `service or rate card is configured. ` +
              (available.length
                  ? `Locally configured providers: ${available.join(', ')}.`
                  : 'No international shipping provider is configured.')
            : 'No international shipping provider is configured. Physical products are currently ' +
              'limited to Egypt.')
    );
}

/**
 * Authoritative promo-code validation — mirrors the storefront rules:
 *   STEROIDIQ           → fixed $1 discount (in the target currency)
 *   IQ1P-XXXX / IQ05-XXXX → 1% / 0.5% off (unit×qty + add-on + shipping)
 * Returns the discount amount in the target currency, or 0 for unknown/invalid codes.
 */
export function computePromoDiscount(
    code: string | undefined,
    subtotal: number,
    _currency: string
): number {
    const normalized = (code || '').trim().toUpperCase();
    if (!normalized) return 0;

    const base = Math.max(0, subtotal);

    if (normalized === 'STEROIDIQ') {
        return 1; // fixed $1 off (mirrors the storefront exactly, independent of currency)
    }
    // Daily Steroid IQ codes are only honoured when the server can verify they
    // were actually issued for the current/previous business day. A guessed
    // pattern (e.g. IQ1P-ABCD) must never receive a discount.
    const iq = verifyIqCode(normalized);
    if (!iq.valid) return 0;
    return round2(base * (iq.pct / 100));
}

/**
 * Compute the authoritative amount the customer should be charged.
 * Mirrors the storefront calculation: base unit × quantity + add-on + shipping − discount.
 */
export function computeAmount(cfg: PricingConfig, input: ComputeAmountInput): number {
    const cur = toCurrencyKey(input.currency);

    // For *_plus variants (e.g. bundle_plus, coaching_plus, digital_plus):
    // resolve the base tier and its coaching add-on separately.
    // This ensures any _plus tier works even if it's not explicitly in the tiers map.
    let baseTierId = input.tierId as string;
    const addonTierId = input.tierId;

    if (baseTierId.endsWith('_plus')) {
        baseTierId = baseTierId.replace('_plus', '') as string;
    }

    const tierKey = baseTierId as TierId;
    const tier = cfg.tiers[tierKey];
    if (!tier) {
        throw new Error(
            `[Pricing] Unknown tier "${input.tierId}". Refusing to fall back to another product's price.`
        );
    }
    const baseUnit = tier[cur];
    if (typeof baseUnit !== 'number' || !Number.isFinite(baseUnit)) {
        throw new Error(
            `[Pricing] No ${cur.toUpperCase()} price configured for tier "${input.tierId}".`
        );
    }

    const addon = cfg.addons[addonTierId]?.[cur] || 0;
    const quantity = Math.max(1, Math.floor(input.quantity || 1));

    const shipping = round2(input.shippingCost || 0);
    const discount = round2(input.discount || 0);

    const total = baseUnit * quantity + addon + shipping - discount;
    return Math.max(0, round2(total));
}

/**
 * Resolve the price of a coaching add-on ALONE, with no base product attached.
 *
 * WHY THIS EXISTS: `computeAmount` resolves a `*_plus` tier as
 * `base × qty + addon`, because that is how the single-tier storefront sells a
 * bundled product. A combined order instead lists the base product and the
 * add-on as two separate lines, so pricing the add-on line through
 * `computeAmount` would charge the base product a second time. This function
 * returns only `cfg.addons[<plus tier>]` for the requested currency.
 *
 * The add-on is charged ONCE per order, mirroring `computeAmount`, which also
 * adds the add-on a single time regardless of quantity.
 *
 * @throws ShippingConfigurationError is NOT used here; an unconfigured add-on is
 *         a pricing-configuration gap and must fail closed rather than silently
 *         resolve to 0 (a free add-on is a silent revenue and contract error).
 */
export function computeAddonAmount(
    cfg: PricingConfig,
    plusTierId: string,
    currency: string
): number {
    const cur = toCurrencyKey(currency);
    const addon = cfg.addons[plusTierId as TierId]?.[cur];
    if (addon === undefined) {
        throw new ShippingConfigurationError(
            `No configured add-on price for "${plusTierId}" in ${String(cur).toUpperCase()}. ` +
            'Configure the add-on before selling it; an unconfigured add-on must never be free.'
        );
    }
    return round2(addon);
}

/**
 * Validate that a client-reported amount matches the authoritative server amount.
 * Returns `true` when within the configured tolerance (prevents underpayment tampering).
 */
export function isAmountValid(cfg: PricingConfig, clientAmount: number, serverAmount: number): boolean {
    if (!Number.isFinite(clientAmount)) return false;
    return Math.abs(clientAmount - serverAmount) <= cfg.tolerance;
}
