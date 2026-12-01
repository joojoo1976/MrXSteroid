/**
 * Tool #071 — Antioxidant Manager
 * Deterministic descriptive echo of five self-reported antioxidant-intake entries.
 * No score, tier, recommendation, warning, clinical assessment or arithmetic.
 */
import {
  AntioxidantInputSchema,
  AntioxidantObservationSchema,
  ANTIOXIDANT_RECORD_ID,
  type AntioxidantInput,
  type AntioxidantObservation,
} from '@/lib/tools/schemas/tool-071-antioxidant-manager';

export type { AntioxidantInput, AntioxidantObservation };

export function recordAntioxidantIntakeObservations(input: AntioxidantInput): AntioxidantObservation {
  const parsed = AntioxidantInputSchema.parse(input);
  return AntioxidantObservationSchema.parse({
    daily_fruit_veg_servings: parsed.daily_fruit_veg_servings,
    takes_coq10: parsed.takes_coq10,
    takes_vitamin_c_e: parsed.takes_vitamin_c_e,
    takes_zinc_selenium: parsed.takes_zinc_selenium,
    high_oxidative_lifestyle: parsed.high_oxidative_lifestyle,
    record_id: ANTIOXIDANT_RECORD_ID,
  });
}

export const manageAntioxidants = recordAntioxidantIntakeObservations;
