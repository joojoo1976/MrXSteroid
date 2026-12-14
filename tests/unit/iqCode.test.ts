/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  DAILY STEROID IQ — issued codes are the codes the server honours
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Two defects this locks down:
 *   1. The challenge displayed `STEROIDMASTERY25`, which the pricing engine did
 *      not recognise — a winner received a 0 discount.
 *   2. Any `IQ1P-XXXX` string was accepted, so a code nobody was given worked.
 * ═══════════════════════════════════════════════════════════════════════════
 */
import { describe, it, expect } from 'vitest';
import {
    IQ_LEGACY_CODE,
    IQ_TIMEZONE,
    iqDayKey,
    iqQuestionIndex,
    issueIqCode,
    todayIqCode,
    verifyIqCode,
} from '../../shared/lib/iqCode';
import { computePromoDiscount } from '../../server/payments/pricing';

const noon = new Date('2026-12-14T10:00:00.000Z'); // 12:00 in Cairo

describe('IQ code issuance', () => {
    it('issues a stable code per business day', () => {
        const a = issueIqCode('IQ1P', noon);
        const b = issueIqCode('IQ1P', new Date('2026-12-14T18:00:00.000Z'));
        expect(a).toBe(b);
        expect(a).toMatch(/^IQ1P-[A-Z0-9]{4}$/);
    });

    it('issues a different code the next day', () => {
        expect(issueIqCode('IQ1P', noon)).not.toBe(
            issueIqCode('IQ1P', new Date('2026-12-15T10:00:00.000Z'))
        );
    });

    it('uses the Cairo business day, not UTC midnight', () => {
        // 22:30 UTC on the 14th is 00:30 on the 15th in Cairo.
        expect(iqDayKey(new Date('2026-12-14T22:30:00.000Z'))).toBe('2026-12-15');
        expect(IQ_TIMEZONE).toBe('Africa/Cairo');
    });

    it('verifies the code issued today', () => {
        const code = issueIqCode('IQ1P', noon);
        const result = verifyIqCode(code, noon);
        expect(result.valid).toBe(true);
        expect(result.pct).toBe(1);
    });

    it('accepts yesterday\'s code (a challenge answered before midnight)', () => {
        const yesterday = issueIqCode('IQ1P', new Date('2026-12-13T10:00:00.000Z'));
        expect(verifyIqCode(yesterday, noon).valid).toBe(true);
    });

    it('rejects a code from three days ago', () => {
        const old = issueIqCode('IQ1P', new Date('2026-12-10T10:00:00.000Z'));
        expect(verifyIqCode(old, noon)).toMatchObject({ valid: false, reason: 'NOT_ISSUED' });
    });

    it('rejects a well-formed code nobody was issued', () => {
        expect(verifyIqCode('IQ1P-AAAA', noon).valid).toBe(false);
        expect(verifyIqCode('IQ05-ZZZZ', noon).valid).toBe(false);
    });

    it('rejects an unknown pattern', () => {
        expect(verifyIqCode('HELLO25', noon).reason).toBe('UNKNOWN_PATTERN');
    });

    it('honours the legacy challenge code shown before this fix', () => {
        const result = verifyIqCode(IQ_LEGACY_CODE, noon);
        expect(result.valid).toBe(true);
        expect(result.pct).toBeGreaterThan(0);
    });

    it('rotates the challenge question by business day', () => {
        const indexes = new Set(
            [0, 1, 2, 3].map((offset) =>
                iqQuestionIndex(3, new Date(`2026-12-${14 + offset}T10:00:00.000Z`))
            )
        );
        expect(indexes.size).toBeGreaterThan(1);
        [0, 1, 2, 3].forEach((offset) => {
            const index = iqQuestionIndex(3, new Date(`2026-12-${14 + offset}T10:00:00.000Z`));
            expect(index).toBeGreaterThanOrEqual(0);
            expect(index).toBeLessThan(3);
        });
    });
});

describe('the pricing engine charges the code the challenge shows', () => {
    it('today\'s challenge code produces a real discount', () => {
        expect(computePromoDiscount(todayIqCode(noon).code, 1000, 'EGP')).toBe(10);
    });

    it('the legacy code shown to winners is no longer a dead string', () => {
        expect(computePromoDiscount(IQ_LEGACY_CODE, 1000, 'EGP')).toBeGreaterThan(0);
    });

    it('an unissued code produces no discount', () => {
        expect(computePromoDiscount('IQ1P-AAAA', 1000, 'EGP')).toBe(0);
    });

    it('unknown codes still produce no discount', () => {
        expect(computePromoDiscount('NOPE', 1000, 'EGP')).toBe(0);
    });
});
