import { describe, it, expect } from 'vitest';
import { optimizeDetoxification, recordDetoxificationObservations } from './tool-069-detoxification-optimizer';

const input = {
  daily_water_liters: 3.5,
  daily_fiber_grams: 35,
  cruciferous_servings_week: 6,
  alcohol_drinks_week: 0,
  takes_nac_or_glutathione_support: true,
  oral_compounds_present: false,
};

describe('Tool #069 — Detoxification Optimizer descriptive engine', () => {
  it('echoes every observation verbatim without a score, tier or burden', () => {
    const res = recordDetoxificationObservations(input);
    expect(res).toEqual({ ...input, record_id: 'detoxification-observation-record-v1' });
    expect(res).not.toHaveProperty('hepatic_support_score');
    expect(res).not.toHaveProperty('support_tier');
    expect(res).not.toHaveProperty('detox_burden');
    expect(res).not.toHaveProperty('recommendations');
    expect(res).not.toHaveProperty('warnings');
  });

  it('preserves a zero alcohol and zero cruciferous record', () => {
    const res = recordDetoxificationObservations({ ...input, alcohol_drinks_week: 0, cruciferous_servings_week: 0 });
    expect(res.alcohol_drinks_week).toBe(0);
    expect(res.cruciferous_servings_week).toBe(0);
  });

  it('accepts every numeric form boundary deterministically', () => {
    expect(recordDetoxificationObservations({ ...input, daily_water_liters: 0.5 }).daily_water_liters).toBe(0.5);
    expect(recordDetoxificationObservations({ ...input, daily_water_liters: 6 }).daily_water_liters).toBe(6);
    expect(recordDetoxificationObservations({ ...input, daily_fiber_grams: 5 }).daily_fiber_grams).toBe(5);
    expect(recordDetoxificationObservations({ ...input, daily_fiber_grams: 60 }).daily_fiber_grams).toBe(60);
    expect(recordDetoxificationObservations({ ...input, cruciferous_servings_week: 21 }).cruciferous_servings_week).toBe(21);
    expect(recordDetoxificationObservations({ ...input, alcohol_drinks_week: 50 }).alcohol_drinks_week).toBe(50);
  });

  it('rejects missing fields, non-finite values and out-of-range values', () => {
    expect(() => recordDetoxificationObservations({ daily_water_liters: 3 } as never)).toThrow();
    expect(() => recordDetoxificationObservations({ ...input, daily_water_liters: Number.NaN })).toThrow();
    expect(() => recordDetoxificationObservations({ ...input, daily_water_liters: 0.4 })).toThrow();
    expect(() => recordDetoxificationObservations({ ...input, daily_fiber_grams: 61 })).toThrow();
    expect(() => recordDetoxificationObservations({ ...input, alcohol_drinks_week: 51 })).toThrow();
  });

  it('rejects fractional serving and drink counts', () => {
    expect(() => recordDetoxificationObservations({ ...input, cruciferous_servings_week: 2.5 })).toThrow();
    expect(() => recordDetoxificationObservations({ ...input, alcohol_drinks_week: 1.5 })).toThrow();
  });

  it('rejects extra or legacy model fields', () => {
    expect(() => recordDetoxificationObservations({ ...input, hepatic_support_score: 90 } as never)).toThrow();
    expect(() => recordDetoxificationObservations({ ...input, support_tier: 'optimal-support' } as never)).toThrow();
    expect(() => recordDetoxificationObservations({ ...input, confidence: 0.8 } as never)).toThrow();
  });

  it('keeps the compatibility alias wired to the same pure function', () => {
    expect(optimizeDetoxification(input)).toEqual(recordDetoxificationObservations(input));
  });
});
