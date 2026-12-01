/**
 * Tool #068 — Gynecomastia Tracker
 * Descriptive observation engine. It records user-reported facts and performs
 * no staging, fibrosis grading, escalation, warning or clinical interpretation.
 */
import {
  GYN_RECORD_ID,
  GynecomastiaInputSchema,
  GynecomastiaObservationSchema,
  type GynecomastiaInput,
  type GynecomastiaObservation,
} from '@/lib/tools/schemas/tool-068-gynecomastia-tracker';

export function recordGynecomastiaObservations(input: GynecomastiaInput): GynecomastiaObservation {
  const parsed = GynecomastiaInputSchema.parse(input);
  return GynecomastiaObservationSchema.parse({
    has_tenderness_or_itching: parsed.has_tenderness_or_itching,
    has_palpable_lump: parsed.has_palpable_lump,
    lump_size_cm: parsed.lump_size_cm,
    duration_weeks: parsed.duration_weeks,
    has_visible_enlargement: parsed.has_visible_enlargement,
    reports_galactorrhea: parsed.reports_galactorrhea,
    reports_known_prolactin_disorder: parsed.reports_known_prolactin_disorder,
    record_id: GYN_RECORD_ID,
  });
}

/** Backward-compatible export name; the function no longer returns a stage. */
export const trackGynecomastia = recordGynecomastiaObservations;

export type { GynecomastiaInput, GynecomastiaObservation };
