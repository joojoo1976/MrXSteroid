import { describe, expect, it } from 'vitest';
import {
  manageAntioxidants,
  recordAntioxidantIntakeObservations,
} from './tool-071-antioxidant-manager';
import {
  ANTIOXIDANT_RECORD_ID,
  AntioxidantObservationSchema,
  type AntioxidantInput,
} from '../schemas/tool-071-antioxidant-manager';

const input: AntioxidantInput = {
  daily_fruit_veg_servings: 4.5,
  takes_coq10: true,
  takes_vitamin_c_e: false,
  takes_zinc_selenium: true,
  high_oxidative_lifestyle: false,
};

describe('Tool #071 descriptive engine', () => {
  it('echoes all five entries exactly and adds only the record id', () => {
    const result = recordAntioxidantIntakeObservations(input);
    expect(result).toEqual({ ...input, record_id: ANTIOXIDANT_RECORD_ID });
    expect(AntioxidantObservationSchema.safeParse(result).success).toBe(true);
    expect(Object.keys(result).sort()).toEqual(
      [
        'daily_fruit_veg_servings',
        'high_oxidative_lifestyle',
        'record_id',
        'takes_coq10',
        'takes_vitamin_c_e',
        'takes_zinc_selenium',
      ].sort(),
    );
  });

  it('preserves the boundary values 0 and 15 without clamping', () => {
    expect(recordAntioxidantIntakeObservations({ ...input, daily_fruit_veg_servings: 0 }).daily_fruit_veg_servings).toBe(0);
    expect(recordAntioxidantIntakeObservations({ ...input, daily_fruit_veg_servings: 15 }).daily_fruit_veg_servings).toBe(15);
  });

  it('does not convert yes/no answers into points or a score', () => {
    const none = recordAntioxidantIntakeObservations({
      daily_fruit_veg_servings: 0,
      takes_coq10: false,
      takes_vitamin_c_e: false,
      takes_zinc_selenium: false,
      high_oxidative_lifestyle: true,
    });
    const all = recordAntioxidantIntakeObservations({
      daily_fruit_veg_servings: 15,
      takes_coq10: true,
      takes_vitamin_c_e: true,
      takes_zinc_selenium: true,
      high_oxidative_lifestyle: false,
    });
    expect(Object.keys(none).sort()).toEqual(Object.keys(all).sort());
    expect(none).not.toHaveProperty('antioxidant_defense_score');
    expect(all).not.toHaveProperty('defense_tier');
  });

  it('rejects invalid servings before producing an observation', () => {
    expect(() => recordAntioxidantIntakeObservations({ ...input, daily_fruit_veg_servings: 15.1 })).toThrow();
    expect(() => recordAntioxidantIntakeObservations({ ...input, daily_fruit_veg_servings: Number.NaN })).toThrow();
    expect(() => recordAntioxidantIntakeObservations({ ...input, daily_fruit_veg_servings: -1 })).toThrow();
  });

  it('rejects non-boolean answers at the engine boundary', () => {
    expect(() =>
      recordAntioxidantIntakeObservations({ ...input, takes_coq10: 'yes' as unknown as boolean }),
    ).toThrow();
  });

  it('keeps manageAntioxidants as a compatibility alias for the same descriptive engine', () => {
    expect(manageAntioxidants).toBe(recordAntioxidantIntakeObservations);
    expect(manageAntioxidants(input)).toEqual(recordAntioxidantIntakeObservations(input));
  });
});
