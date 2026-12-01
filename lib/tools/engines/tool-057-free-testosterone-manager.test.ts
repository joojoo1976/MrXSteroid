import { describe, expect, it } from 'vitest';
import {
  FREE_T_CONSTANTS,
  FreeTestosteroneDomainError,
  calculateFreeTestosterone,
  freeTestosteroneClosedForm,
  roundTo,
} from './tool-057-free-testosterone-manager';

const input = (total_test_ng_dl: number, shbg_nmol_l: number, albumin_g_dl: number) => ({
  total_test_ng_dl,
  shbg_nmol_l,
  albumin_g_dl,
});

describe('tool-057 published free-testosterone equation', () => {
  it('pins the published constants and both unit conversions to one molar mass', () => {
    expect(FREE_T_CONSTANTS.TESTOSTERONE_MOLAR_MASS_G_PER_MOL).toBe(288.42);
    expect(FREE_T_CONSTANTS.NMOL_L_TO_PG_ML).toBe(288.42);
    expect(FREE_T_CONSTANTS.NG_DL_TO_NMOL_L).toBeCloseTo(0.034671659, 8);
    expect(FREE_T_CONSTANTS.NG_DL_TO_NMOL_L).toBe(10 / 288.42);
    expect(FREE_T_CONSTANTS.ALBUMIN_BINDING_COEFFICIENT_L_PER_G).toBe(0.5217);
    expect(FREE_T_CONSTANTS.ALBUMIN_BINDING_OFFSET).toBe(1);
    // 1 ng/dL -> nmol/L -> pg/mL must return the same mass concentration.
    expect(1 * FREE_T_CONSTANTS.NG_DL_TO_NMOL_L * FREE_T_CONSTANTS.NMOL_L_TO_PG_ML).toBeCloseTo(10, 10);
  });

  it('matches independent hand calculations at the reference point', () => {
    const result = calculateFreeTestosterone(input(500, 30, 4.2));
    expect(result.total_test_nmol_l).toBeCloseTo(17.3358297, 6);
    expect(result.albumin_g_l).toBe(42);
    expect(result.albumin_binding_capacity_nmol_l).toBeCloseTo(22.9114, 6);
    expect(result.free_t_nmol_l).toBeCloseTo(0.38956085, 8);
    expect(result.free_t_pg_ml).toBeCloseTo(112.35714, 4);
    expect(result.free_t_pct).toBeCloseTo(2.2471428, 6);
    expect(result.free_t_pg_ml_display).toBe(112.4);
    expect(result.free_t_pct_display).toBe(2.25);
  });

  it('computes a higher value than the retired simplified model and explains the gap', () => {
    // The retired model dropped the +1 free fraction and used 0.0347/288.4.
    const retired =
      ((500 * 0.0347) / (1 + 1e9 * 30 * 1e-9 + 3.6e4 * ((4.2 * 10) / 66441))) * 288.4;
    const result = calculateFreeTestosterone(input(500, 30, 4.2));
    expect(retired).toBeCloseTo(93.1, 0);
    expect(result.free_t_pg_ml).toBeGreaterThan(retired);
    expect((result.free_t_pg_ml - retired) / retired).toBeCloseTo(0.2072, 3);
  });

  it('matches a second hand-calculated case at the low end', () => {
    const result = calculateFreeTestosterone(input(100, 5, 3));
    expect(result.albumin_binding_capacity_nmol_l).toBeCloseTo(16.651, 6);
    expect(result.free_t_nmol_l).toBeCloseTo(0.16557032, 8);
    expect(result.free_t_pg_ml).toBeCloseTo(47.753792, 5);
    expect(result.free_t_pct).toBeCloseTo(4.7753792, 6);
  });

  it('stays finite and ordered at both declared bounds', () => {
    const low = calculateFreeTestosterone(input(10, 200, 6));
    const high = calculateFreeTestosterone(input(3000, 5, 3));
    expect(Number.isFinite(low.free_t_pg_ml)).toBe(true);
    expect(Number.isFinite(high.free_t_pg_ml)).toBe(true);
    expect(low.free_t_pg_ml).toBeGreaterThan(0);
    expect(high.free_t_pct).toBeGreaterThan(0);
    expect(high.free_t_pct).toBeLessThan(100);
  });

  it('is algebraically identical to the naive published numerator form', () => {
    const totals = [10, 50, 120, 264, 500, 900, 1500, 3000];
    const shbgs = [5, 12.5, 20, 30, 55, 90, 140, 200];
    const albumins = [3, 3.5, 4, 4.2, 4.8, 5.5, 6];
    for (const total of totals) {
      for (const shbg of shbgs) {
        for (const albumin of albumins) {
          const T = total * FREE_T_CONSTANTS.NG_DL_TO_NMOL_L;
          const N = 0.5217 * albumin * 10 + 1;
          const x = N + shbg - T;
          const naive = (T - N - shbg + Math.sqrt(x * x + 4 * N * T)) / (2 * N);
          const stable = freeTestosteroneClosedForm(T, shbg, albumin * 10).freeNmolL;
          expect(stable).toBeCloseTo(naive, 12);
          expect((stable - naive) / naive).toBeLessThan(1e-12);
        }
      }
    }
  });

  it('is deterministic and returns an identical object on every call', () => {
    const a = calculateFreeTestosterone(input(700, 50, 4.5));
    const b = calculateFreeTestosterone(input(700, 50, 4.5));
    expect(b).toEqual(a);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    expect(roundTo(112.35714, 1)).toBe(112.4);
    expect(roundTo(2.2471428, 2)).toBe(2.25);
    expect(roundTo(4.6356585, 1)).toBe(4.6);
  });

  it('moves monotonically in the expected direction', () => {
    const base = calculateFreeTestosterone(input(500, 30, 4.2)).free_t_pg_ml;
    expect(calculateFreeTestosterone(input(501, 30, 4.2)).free_t_pg_ml).toBeGreaterThan(base);
    expect(calculateFreeTestosterone(input(500, 31, 4.2)).free_t_pg_ml).toBeLessThan(base);
    expect(calculateFreeTestosterone(input(500, 30, 4.3)).free_t_pg_ml).toBeLessThan(base);
  });

  it('refuses a non-finite or out-of-domain value instead of guessing', () => {
    const cases: Array<[number, number, number]> = [
      [Number.NaN, 30, 4.2],
      [500, Number.POSITIVE_INFINITY, 4.2],
      [500, 30, Number.NEGATIVE_INFINITY],
      [0, 30, 4.2],
      [9.99, 30, 4.2],
      [3000.01, 30, 4.2],
      [500, 4.99, 4.2],
      [500, 200.01, 4.2],
      [500, 30, 2.99],
      [500, 30, 6.01],
    ];
    for (const [total, shbg, albumin] of cases) {
      expect(() => calculateFreeTestosterone(input(total, shbg, albumin))).toThrow(
        FreeTestosteroneDomainError,
      );
    }
  });

  it('names the offending field in the domain error', () => {
    try {
      calculateFreeTestosterone(input(500, 500, 4.2));
      throw new Error('expected a domain error');
    } catch (error) {
      expect(error).toBeInstanceOf(FreeTestosteroneDomainError);
      expect((error as FreeTestosteroneDomainError).field).toBe('shbg_nmol_l');
      expect((error as Error).message).toBe('FREE_T_INPUT_OUT_OF_DOMAIN:shbg_nmol_l');
    }
  });
});
