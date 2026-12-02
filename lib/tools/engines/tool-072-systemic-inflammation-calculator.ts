/**
 * Tool #072 — Systemic Inflammation Calculator
 * Deterministic descriptive recorder.
 *
 * The former weighted 0–100 inflammation score, risk bands and hs-CRP
 * interpretation had no approved source. This engine records the reported
 * values exactly and never computes, substitutes or classifies inflammation.
 */
import type {
  SystemicInflammationInput,
  SystemicInflammationObservation,
} from '@/lib/tools/schemas/tool-072-systemic-inflammation-calculator';
import { SYSTEMIC_INFLAMMATION_RECORD_ID } from '@/lib/tools/schemas/tool-072-systemic-inflammation-calculator';

export function recordSystemicInflammationObservations(
  input: SystemicInflammationInput,
): SystemicInflammationObservation {
  return {
    hs_crp_mg_l: typeof input.hs_crp_mg_l === 'number' ? input.hs_crp_mg_l : null,
    waist_circumference_cm: input.waist_circumference_cm,
    sleep_hours_per_night: input.sleep_hours_per_night,
    smoker_or_heavy_alcohol: input.smoker_or_heavy_alcohol,
    chronic_joint_pain: input.chronic_joint_pain,
    record_id: SYSTEMIC_INFLAMMATION_RECORD_ID,
  };
}

/** Backward-compatible name for callers that still import the old symbol. */
export const calculateSystemicInflammation = recordSystemicInflammationObservations;
