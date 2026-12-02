/**
 * Tool #073 — Immune System Optimizer
 * Deterministic descriptive engine: exact echo of five entered observations.
 * No score, band, vitamin D interpretation, priority, warning or arithmetic.
 */
import type { ImmuneSystemInput, ImmuneTrainingStrainLevel } from '../schemas/tool-073-immune-system-optimizer';
import { IMMUNE_RECORD_ID } from '../schemas/tool-073-immune-system-optimizer';

export interface ImmuneSystemObservation {
  vitamin_d_ng_ml: number | null;
  sleep_hours_average: number;
  training_strain_level: ImmuneTrainingStrainLevel;
  recurrent_upper_respiratory_infections: boolean;
  takes_zinc_vitamin_c: boolean;
  record_id: typeof IMMUNE_RECORD_ID;
}

export function recordImmuneObservations(input: ImmuneSystemInput): ImmuneSystemObservation {
  return {
    vitamin_d_ng_ml: typeof input.vitamin_d_ng_ml === 'number' ? input.vitamin_d_ng_ml : null,
    sleep_hours_average: input.sleep_hours_average,
    training_strain_level: input.training_strain_level,
    recurrent_upper_respiratory_infections: input.recurrent_upper_respiratory_infections,
    takes_zinc_vitamin_c: input.takes_zinc_vitamin_c,
    record_id: IMMUNE_RECORD_ID,
  };
}

/** Compatibility alias; returns the observation record, never a score. */
export const optimizeImmuneSystem = recordImmuneObservations;
