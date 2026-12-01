/**
 * Tool #070 — Oxidative Stress Calculator
 * Pure descriptive engine: validate the six observations and echo them.
 *
 * It does not compute an oxidative-stress score, burden tier, redox-balance
 * assessment, recommendation, warning, prediction or clinical decision.
 */
import {
  OXIDATIVE_RECORD_ID,
  OxidativeStressInputSchema,
  OxidativeStressObservationSchema,
  type OxidativeStressInput,
  type OxidativeStressObservation,
} from '../schemas/tool-070-oxidative-stress-calculator';

export function recordOxidativeStressObservations(rawInput: OxidativeStressInput): OxidativeStressObservation {
  const input = OxidativeStressInputSchema.parse(rawInput);
  return OxidativeStressObservationSchema.parse({
    sleep_hours_night: input.sleep_hours_night,
    hard_training_hours_week: input.hard_training_hours_week,
    androgen_dose_mg_week: input.androgen_dose_mg_week,
    antioxidant_rich_servings_day: input.antioxidant_rich_servings_day,
    smoker_or_vaper: input.smoker_or_vaper,
    high_sugar_ultraprocessed_diet: input.high_sugar_ultraprocessed_diet,
    record_id: OXIDATIVE_RECORD_ID,
  });
}

export const calculateOxidativeStress = recordOxidativeStressObservations;
