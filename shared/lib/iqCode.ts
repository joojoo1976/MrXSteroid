/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  DAILY STEROID IQ — CHALLENGE CODE ISSUER / VERIFIER
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  A code handed out by the Daily Steroid IQ Challenge must be:
 *   - the SAME code the pricing engine accepts (no dead code shown to a buyer),
 *   - bound to the business day it was issued on (it expires),
 *   - derived from the challenge itself, not a free-form pattern.
 *
 *  Before this module the server accepted ANY string matching
 *  `/^IQ1P-[A-Z0-9]{4}$/` (a 1-in-1.6M guess, and trivially brute-forceable),
 *  while the challenge displayed the hard-coded code `STEROIDMASTERY25`, which
 *  the server did not recognise at all — so a customer who WON the challenge got
 *  a discount of exactly zero.
 *
 *  The code is deterministic and public by design (the reward is a public daily
 *  discount, not a secret), so it is computed with a pure-JS hash that runs
 *  identically on the server and in the browser — no crypto, no shared secret,
 *  no new environment variable to deploy.
 * ═══════════════════════════════════════════════════════════════════════════
 */

/** Business timezone for the challenge day. The store sells from Egypt. */
export const IQ_TIMEZONE = 'Africa/Cairo';

/** Prefixes and their discount percentage. Mirrors the storefront copy. */
export const IQ_CODE_RULES = {
    IQ1P: 1, // 1% off
    IQ05: 0.5, // 0.5% off
} as const;

export type IqCodePrefix = keyof typeof IQ_CODE_RULES;

/** How long an issued code stays valid: the whole issue day plus the next day. */
export const IQ_CODE_VALID_DAYS = 2;

/**
 * The code the challenge shows before the daily rotation was wired up. It is
 * kept as a recognised, honest reward instead of a dead string, and it carries
 * the same value as the quiz percentage so no business term changes by accident.
 */
export const IQ_LEGACY_CODE = 'STEROIDMASTERY25';

/** Discount percentage for the challenge code. Owner-tunable without a deploy. */
export function iqChallengeDiscountPct(): number {
    // Guarded: this module is imported by a client component, where `process`
    // is not always defined. Server-side it reads the owner-tunable env var.
    const env = typeof process !== 'undefined' ? process.env : undefined;
    const raw = Number(env?.IQ_CHALLENGE_DISCOUNT_PCT);
    if (Number.isFinite(raw) && raw > 0 && raw <= 100) return raw;
    return IQ_CODE_RULES.IQ1P;
}

/** `YYYY-MM-DD` for the challenge day in the store's business timezone. */
export function iqDayKey(now: Date = new Date()): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: IQ_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(now);
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Day key shifted by `offset` days (negative = earlier). */
export function shiftDayKey(dayKey: string, offset: number): string {
    const [year, month, day] = dayKey.split('-').map(Number);
    const shifted = new Date(Date.UTC(year, month - 1, day + offset));
    return shifted.toISOString().slice(0, 10);
}

/** FNV-1a 32-bit, base36, upper-case, exactly 4 characters. */
function hash4(input: string): string {
    let hash = 0x811c9dc5;
    for (let index = 0; index < input.length; index += 1) {
        hash ^= input.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    const encoded = hash.toString(36).toUpperCase().padStart(7, '0');
    return encoded.slice(-4);
}

/** The code issued for one prefix on one business day. Deterministic. */
export function issueIqCode(prefix: IqCodePrefix, now: Date = new Date()): string {
    return `${prefix}-${hash4(`${prefix}:${iqDayKey(now)}:mrx-steroid-iq`)}`;
}

export interface IqCodeVerification {
    valid: boolean;
    /** Discount percentage when valid. */
    pct: number;
    /** Day the code was issued for, when it matches. */
    issuedFor?: string;
    reason?: 'EMPTY' | 'UNKNOWN_PATTERN' | 'NOT_ISSUED' | 'EXPIRED';
}

/**
 * Verify a code against the codes actually issued for the current business day
 * and the previous one (a challenge answered before midnight keeps working).
 */
export function verifyIqCode(code: string | undefined, now: Date = new Date()): IqCodeVerification {
    const normalized = (code || '').trim().toUpperCase();
    if (!normalized) return { valid: false, pct: 0, reason: 'EMPTY' };

    if (normalized === IQ_LEGACY_CODE) {
        return { valid: true, pct: iqChallengeDiscountPct(), issuedFor: iqDayKey(now) };
    }

    const match = /^(IQ1P|IQ05)-([A-Z0-9]{4})$/.exec(normalized);
    if (!match) return { valid: false, pct: 0, reason: 'UNKNOWN_PATTERN' };

    const prefix = match[1] as IqCodePrefix;
    const today = iqDayKey(now);
    for (let offset = 0; offset > -IQ_CODE_VALID_DAYS; offset -= 1) {
        const day = shiftDayKey(today, offset);
        const [year, month, date] = day.split('-').map(Number);
        // Rebuild the instant inside the day from the day key itself.
        const issued = issueIqCode(prefix, new Date(Date.UTC(year, month - 1, date, 12)));
        if (issued === normalized) {
            return { valid: true, pct: IQ_CODE_RULES[prefix], issuedFor: day };
        }
    }
    return { valid: false, pct: 0, reason: 'NOT_ISSUED' };
}

/** The code the challenge should display today, and when it stops working. */
export function todayIqCode(now: Date = new Date()): {
    code: string;
    pct: number;
    validForDay: string;
    expiresAt: string;
} {
    const validForDay = iqDayKey(now);
    return {
        code: issueIqCode('IQ1P', now),
        pct: IQ_CODE_RULES.IQ1P,
        validForDay,
        expiresAt: `${shiftDayKey(validForDay, IQ_CODE_VALID_DAYS)}T00:00:00`,
    };
}

/** Challenge question rotation: a new question each business day. */
export function iqQuestionIndex(questionCount: number, now: Date = new Date()): number {
    if (!Number.isFinite(questionCount) || questionCount <= 0) return 0;
    const dayNumber = Math.floor(
        Date.parse(`${iqDayKey(now)}T00:00:00.000Z`) / 86_400_000
    );
    return ((dayNumber % questionCount) + questionCount) % questionCount;
}
