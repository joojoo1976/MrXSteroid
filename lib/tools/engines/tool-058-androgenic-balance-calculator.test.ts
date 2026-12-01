import { describe, expect, it } from 'vitest';
import {
  ANDROGENIC_BALANCE_CONSTANTS,
  ANDROGENIC_BALANCE_DOMAIN,
  AndrogenicBalanceDomainError,
  assessAndrogenicBalance,
  calculateAndrogenicBalance,
} from './tool-058-androgenic-balance-calculator';

describe('tool-058 androgenic balance engine (R6.1)', () => {
  it('computes both ratios from independent hand arithmetic', () => {
    const r = calculateAndrogenicBalance({ dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 });
    expect(r.dht_t_ratio_pct).toBe(7.5);
    expect(r.e2_t_ratio_pct).toBe(0.4375);
    expect(r.dht_t_ratio_pct_display).toBe(7.5);
    expect(r.e2_t_ratio_pct_display).toBe(0.44);
    expect(r.unit).toBe('%');
    expect(r.formula_id).toBe('dht-e2-ratio-percent-v2');
    expect(r.constants_id).toBe('ANDROGENIC_BALANCE_CONSTANTS_V1');
  });

  it('keeps full precision and rounds only the display fields', () => {
    const r = calculateAndrogenicBalance({ dht_ng_dl: 7, testosterone_ng_dl: 900, estradiol_pg_ml: 7 });
    expect(r.dht_t_ratio_pct).toBeCloseTo(0.77777778, 8);
    expect(r.dht_t_ratio_pct_display).toBe(0.8);
    expect(r.e2_t_ratio_pct).toBeCloseTo(0.07777778, 8);
    expect(r.e2_t_ratio_pct_display).toBe(0.08);
  });

  it('documents the E2 pg/mL to ng/dL factor inside the result', () => {
    expect(ANDROGENIC_BALANCE_CONSTANTS.PG_ML_TO_NG_DL).toBe(0.1);
    const r = calculateAndrogenicBalance({ dht_ng_dl: 150, testosterone_ng_dl: 500, estradiol_pg_ml: 20 });
    expect(r.dht_t_ratio_pct).toBe(30);
    expect(r.e2_t_ratio_pct).toBe(0.4);
  });

  it('accepts every declared boundary', () => {
    for (const field of Object.keys(ANDROGENIC_BALANCE_DOMAIN) as (keyof typeof ANDROGENIC_BALANCE_DOMAIN)[]) {
      const { min, max } = ANDROGENIC_BALANCE_DOMAIN[field];
      const base = { dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 };
      expect(calculateAndrogenicBalance({ ...base, [field]: min })[field]).toBe(min);
      expect(calculateAndrogenicBalance({ ...base, [field]: max })[field]).toBe(max);
    }
  });

  it('rejects every field below and above its domain with the field name', () => {
    for (const field of Object.keys(ANDROGENIC_BALANCE_DOMAIN) as (keyof typeof ANDROGENIC_BALANCE_DOMAIN)[]) {
      const { min, max } = ANDROGENIC_BALANCE_DOMAIN[field];
      const base = { dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 };
      for (const value of [min - 1, max + 1]) {
        try {
          calculateAndrogenicBalance({ ...base, [field]: value });
          throw new Error('expected rejection');
        } catch (error) {
          expect(error).toBeInstanceOf(AndrogenicBalanceDomainError);
          expect((error as AndrogenicBalanceDomainError).field).toBe(field);
          expect((error as Error).message).toContain(field);
        }
      }
    }
  });

  it('rejects NaN, Infinity and non-numbers without producing a result', () => {
    const base = { dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 };
    for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(() => calculateAndrogenicBalance({ ...base, dht_ng_dl: value })).toThrow(AndrogenicBalanceDomainError);
    }
    expect(() =>
      calculateAndrogenicBalance({ ...base, testosterone_ng_dl: '800' as unknown as number }),
    ).toThrow(AndrogenicBalanceDomainError);
  });

  it('emits no band, classification, reference range or confidence', () => {
    const r = calculateAndrogenicBalance({ dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 });
    expect(Object.keys(r).sort()).toEqual(
      [
        'constants_id',
        'dht_ng_dl',
        'dht_t_ratio_pct',
        'dht_t_ratio_pct_display',
        'e2_t_ratio_pct',
        'e2_t_ratio_pct_display',
        'estradiol_pg_ml',
        'formula_id',
        'limitations',
        'testosterone_ng_dl',
        'unit',
      ].sort(),
    );
    expect(r).not.toHaveProperty('band');
    expect(r).not.toHaveProperty('dht_band');
    expect(r).not.toHaveProperty('reference_range');
    expect(r).not.toHaveProperty('confidence');
    expect(r.limitations).toContain('RATIO_FACTS_ONLY');
  });

  it('is deterministic across repeated calls', () => {
    const input = { dht_ng_dl: 73, testosterone_ng_dl: 617, estradiol_pg_ml: 41 };
    expect(calculateAndrogenicBalance(input)).toEqual(calculateAndrogenicBalance(input));
  });

  it('keeps the legacy assess call on the same engine', () => {
    const input = { dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 };
    expect(assessAndrogenicBalance(input)).toEqual(calculateAndrogenicBalance(input));
  });

  it('does not divide by zero because testosterone has a positive floor', () => {
    expect(() => calculateAndrogenicBalance({ dht_ng_dl: 60, testosterone_ng_dl: 0, estradiol_pg_ml: 35 })).toThrow(
      AndrogenicBalanceDomainError,
    );
  });
});