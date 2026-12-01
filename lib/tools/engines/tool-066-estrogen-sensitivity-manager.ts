/**
 * Tool #066 — Estrogen Sensitivity Manager
 * Descriptive symptom log only: counts reported domains, never weights,
 * grades, classifies, interprets or recommends.
 */

export const E2_CONTEXT_MIN_PG_ML = 0;
export const E2_CONTEXT_MAX_PG_ML = 1000;
export const SYMPTOM_FORMULA_ID = 'descriptive-symptom-domain-count-v1' as const;

export interface EstrogenSensitivityInput {
  e2_level_pg_ml: number | null;
  water_retention_score: number;
  nipple_sensitivity: boolean;
  mood_lability_score: number;
  libido_impact: 'none' | 'reduced' | 'crashed';
}

export interface EstrogenSensitivityResult {
  e2_level_pg_ml: number | null;
  water_retention_score: number;
  nipple_sensitivity: boolean;
  mood_lability_score: number;
  libido_impact: 'none' | 'reduced' | 'crashed';
  symptom_domains_reported: number;
  formula_id: typeof SYMPTOM_FORMULA_ID;
  constants_id: 'none';
}

/**
 * Counts domains with any reported symptom. Each domain contributes at most
 * one point; severity values are recorded verbatim and are not summed.
 */
export function recordEstrogenSymptoms(input: EstrogenSensitivityInput): EstrogenSensitivityResult {
  const symptom_domains_reported =
    (input.water_retention_score > 0 ? 1 : 0) +
    (input.nipple_sensitivity ? 1 : 0) +
    (input.mood_lability_score > 0 ? 1 : 0) +
    (input.libido_impact !== 'none' ? 1 : 0);

  return {
    e2_level_pg_ml: input.e2_level_pg_ml,
    water_retention_score: input.water_retention_score,
    nipple_sensitivity: input.nipple_sensitivity,
    mood_lability_score: input.mood_lability_score,
    libido_impact: input.libido_impact,
    symptom_domains_reported,
    formula_id: SYMPTOM_FORMULA_ID,
    constants_id: 'none',
  };
}

/** Backward-compatible name only; no sensitivity pattern or score is produced. */
export const manageEstrogenSensitivity = recordEstrogenSymptoms;
