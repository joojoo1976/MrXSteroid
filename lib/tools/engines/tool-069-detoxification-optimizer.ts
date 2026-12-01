/**
 * Tool #069 — Detoxification Optimizer
 * Pure descriptive engine: validate the six observations and echo them.
 *
 * It does not compute a hepatic support score, detox burden, tier,
 * recommendation, warning, prediction or clinical decision.
 */
import {
  DETOX_RECORD_ID,
  DetoxificationInputSchema,
  DetoxificationObservationSchema,
  type DetoxificationInput,
  type DetoxificationObservation,
} from '../schemas/tool-069-detoxification-optimizer';

export function recordDetoxificationObservations(rawInput: DetoxificationInput): DetoxificationObservation {
  const input = DetoxificationInputSchema.parse(rawInput);
  return DetoxificationObservationSchema.parse({
    daily_water_liters: input.daily_water_liters,
    daily_fiber_grams: input.daily_fiber_grams,
    cruciferous_servings_week: input.cruciferous_servings_week,
    alcohol_drinks_week: input.alcohol_drinks_week,
    takes_nac_or_glutathione_support: input.takes_nac_or_glutathione_support,
    oral_compounds_present: input.oral_compounds_present,
    record_id: DETOX_RECORD_ID,
  });
}

export const optimizeDetoxification = recordDetoxificationObservations;
