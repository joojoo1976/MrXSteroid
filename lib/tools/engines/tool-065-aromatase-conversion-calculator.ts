/**
 * Tool #065 — Aromatase Conversion Calculator
 * Descriptive weekly testosterone exposure arithmetic only.
 *
 * There is no approved model for estradiol, aromatization rate, inhibitor
 * effect or body-fat effect. This engine does not estimate any of them.
 */

export const DOSE_MIN_MG = 1;
export const DOSE_MAX_MG = 500;
export const FREQUENCY_MIN_PER_WEEK = 0.5;
export const FREQUENCY_MAX_PER_WEEK = 14;
export const EXPOSURE_FORMULA_ID = 'descriptive-weekly-exposure-v1' as const;

export interface TestosteroneExposureInput {
  testosterone_mg_per_dose: number;
  doses_per_week: number;
}

export interface TestosteroneExposureResult {
  testosterone_mg_per_dose: number;
  doses_per_week: number;
  weekly_testosterone_mg: number;
  daily_average_testosterone_mg: number;
  formula_id: typeof EXPOSURE_FORMULA_ID;
  constants_id: 'none';
}

const round1 = (value: number): number => Math.round(value * 10) / 10;

export function calculateTestosteroneExposure(
  input: TestosteroneExposureInput,
): TestosteroneExposureResult {
  const { testosterone_mg_per_dose, doses_per_week } = input;
  const weekly_testosterone_mg = round1(testosterone_mg_per_dose * doses_per_week);
  const daily_average_testosterone_mg = round1(weekly_testosterone_mg / 7);

  return {
    testosterone_mg_per_dose,
    doses_per_week,
    weekly_testosterone_mg,
    daily_average_testosterone_mg,
    formula_id: EXPOSURE_FORMULA_ID,
    constants_id: 'none',
  };
}

/** Backward-compatible alias only; the return value is exposure arithmetic, not E2. */
export const estimateAromatization = calculateTestosteroneExposure;
