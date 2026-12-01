/**
 * Tool #062 — Prostate Health Manager
 * Pure descriptive PSA arithmetic. No clinical model, threshold, band,
 * velocity, risk, screening rule, reference range or I/O.
 *
 * The former age-specific ceilings and the 0.75 ng/mL/year warning are
 * intentionally absent: they were not backed by an approved clinical model.
 */
import type { ProstateHealthInput, ProstateHealthResult } from '@/lib/tools/schemas/tool-062-prostate-health-manager';

const round3 = (value: number): number => {
  const rounded = Math.round((value + Number.EPSILON) * 1000) / 1000;
  return Object.is(rounded, -0) || Math.abs(rounded) < 0.0005 ? 0 : rounded;
};

const round1 = (value: number): number => {
  const rounded = Math.round((value + Number.EPSILON) * 10) / 10;
  return Object.is(rounded, -0) || Math.abs(rounded) < 0.05 ? 0 : rounded;
};

export function calculateProstatePsa(input: ProstateHealthInput): ProstateHealthResult {
  const { current_psa_ng_ml, previous_psa_ng_ml } = input;

  if (previous_psa_ng_ml === null) {
    return {
      current_psa_ng_ml,
      previous_psa_ng_ml: null,
      psa_difference: null,
      psa_percent_change: null,
      percent_change_reason: 'NO_PREVIOUS_VALUE',
      direction: 'not_comparable',
      formula_id: 'descriptive-psa-difference-v1',
      constants_id: 'none',
    };
  }

  const rawDifference = current_psa_ng_ml - previous_psa_ng_ml;
  const difference = round3(rawDifference);
  const direction =
    difference > 0 ? 'increased' : difference < 0 ? 'decreased' : 'unchanged';

  const percentChange =
    previous_psa_ng_ml === 0
      ? null
      : round1((rawDifference / previous_psa_ng_ml) * 100);

  return {
    current_psa_ng_ml,
    previous_psa_ng_ml,
    psa_difference: difference,
    psa_percent_change: percentChange,
    percent_change_reason: previous_psa_ng_ml === 0 ? 'PREVIOUS_ZERO' : null,
    direction,
    formula_id: 'descriptive-psa-difference-v1',
    constants_id: 'none',
  };
}

/** Compatibility export for callers that used the old engine name. */
export const assessProstatePsa = calculateProstatePsa;
export type { ProstateHealthInput, ProstateHealthResult };
