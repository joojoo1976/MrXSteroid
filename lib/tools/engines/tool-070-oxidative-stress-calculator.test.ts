import { describe, expect, it } from 'vitest';
import { calculateOxidativeStress, recordOxidativeStressObservations } from './tool-070-oxidative-stress-calculator';

const input = {
  sleep_hours_night: 7.5,
  hard_training_hours_week: 6,
  androgen_dose_mg_week: 0,
  antioxidant_rich_servings_day: 4,
  smoker_or_vaper: false,
  high_sugar_ultraprocessed_diet: false,
};

describe('Tool #070 descriptive engine', () => {
  it('echoes all six observations without deriving a score', () => {
    const result = recordOxidativeStressObservations(input);
    expect(result).toEqual({ ...input, record_id: 'oxidative-stress-observation-record-v1' });
    expect(result).not.toHaveProperty('oxidative_burden_score');
    expect(result).not.toHaveProperty('burden_tier');
    expect(result).not.toHaveProperty('recommendations');
  });

  it('keeps the legacy calculate alias wired to the same pure function', () => {
    expect(calculateOxidativeStress(input)).toEqual(recordOxidativeStressObservations(input));
  });

  it('accepts the documented lower and upper bounds', () => {
    expect(recordOxidativeStressObservations({ ...input, sleep_hours_night: 3, hard_training_hours_week: 0, androgen_dose_mg_week: 0, antioxidant_rich_servings_day: 0 }).sleep_hours_night).toBe(3);
    expect(recordOxidativeStressObservations({ ...input, sleep_hours_night: 12, hard_training_hours_week: 25, androgen_dose_mg_week: 3000, antioxidant_rich_servings_day: 12 }).antioxidant_rich_servings_day).toBe(12);
  });

  it('rejects sleep outside 3 to 12 hours', () => {
    expect(() => recordOxidativeStressObservations({ ...input, sleep_hours_night: 2.9 })).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, sleep_hours_night: 12.1 })).toThrow();
  });

  it('rejects training outside 0 to 25 hours', () => {
    expect(() => recordOxidativeStressObservations({ ...input, hard_training_hours_week: -0.1 })).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, hard_training_hours_week: 25.1 })).toThrow();
  });

  it('rejects androgen dose outside 0 to 3000 mg', () => {
    expect(() => recordOxidativeStressObservations({ ...input, androgen_dose_mg_week: -1 })).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, androgen_dose_mg_week: 3000.1 })).toThrow();
  });

  it('rejects antioxidant servings outside 0 to 12', () => {
    expect(() => recordOxidativeStressObservations({ ...input, antioxidant_rich_servings_day: -1 })).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, antioxidant_rich_servings_day: 12.1 })).toThrow();
  });

  it('rejects non-finite numeric values', () => {
    expect(() => recordOxidativeStressObservations({ ...input, sleep_hours_night: Number.NaN })).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, hard_training_hours_week: Number.POSITIVE_INFINITY })).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, androgen_dose_mg_week: Number.NEGATIVE_INFINITY })).toThrow();
  });

  it('rejects extra score, tier, confidence and recommendation fields', () => {
    expect(() => recordOxidativeStressObservations({ ...input, oxidative_burden_score: 10 } as never)).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, burden_tier: 'low-oxidative-stress' } as never)).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, confidence: 0.8 } as never)).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, recommendations: ['sleep'] } as never)).toThrow();
  });

  it('rejects the retired input names', () => {
    expect(() => recordOxidativeStressObservations({ ...input, sleep_hours_per_night: 8 } as never)).toThrow();
    expect(() => recordOxidativeStressObservations({ ...input, antioxidant_support_adequate: true } as never)).toThrow();
  });
});
