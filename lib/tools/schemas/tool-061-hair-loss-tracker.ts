/**
 * Tool #061 — Hair Loss Tracker
 * Strict input/result schemas for descriptive shed-count arithmetic.
 * No band, stage classification, DHT, prediction, confidence or storage.
 */
import { z } from 'zod';

export const WEEKLY_SHED_MIN_COUNT = 3;
export const WEEKLY_SHED_MAX_COUNT = 12;
export const WEEKLY_SHED_VALUE_MAX = 500;

export const NorwoodStageSchema = z.union([
  z.literal(null),
  z.number().int().min(1).max(7),
]);
export type NorwoodStage = z.infer<typeof NorwoodStageSchema>;

export const HairLossTrackerInputSchema = z
  .object({
    weekly_shed_counts: z
      .array(z.number().int().min(0).max(WEEKLY_SHED_VALUE_MAX))
      .min(WEEKLY_SHED_MIN_COUNT)
      .max(WEEKLY_SHED_MAX_COUNT),
    norwood_stage: NorwoodStageSchema,
  })
  .strict();

export type HairLossTrackerInput = z.infer<typeof HairLossTrackerInputSchema>;

/** Backward-compatible name used by earlier imports. */
export const HairLossInputSchema = HairLossTrackerInputSchema;
export type HairLossInput = HairLossTrackerInput;

export const HairLossTrackerResultSchema = z
  .object({
    weekly_shed_counts: z
      .array(z.number().int().min(0).max(WEEKLY_SHED_VALUE_MAX))
      .min(WEEKLY_SHED_MIN_COUNT)
      .max(WEEKLY_SHED_MAX_COUNT),
    entry_count: z.number().int().min(WEEKLY_SHED_MIN_COUNT).max(WEEKLY_SHED_MAX_COUNT),
    average_weekly_shed: z.number().min(0).max(WEEKLY_SHED_VALUE_MAX),
    min_weekly_shed: z.number().int().min(0).max(WEEKLY_SHED_VALUE_MAX),
    max_weekly_shed: z.number().int().min(0).max(WEEKLY_SHED_VALUE_MAX),
    reported_change: z.number().min(-WEEKLY_SHED_VALUE_MAX).max(WEEKLY_SHED_VALUE_MAX),
    reported_direction: z.enum(['increased', 'decreased', 'unchanged']),
    self_reported_norwood_stage: NorwoodStageSchema,
    formula_id: z.literal('descriptive-shed-arithmetic-v1'),
    constants_id: z.literal('none'),
  })
  .strict();

export type HairLossTrackerResult = z.infer<typeof HairLossTrackerResultSchema>;
/** Backward-compatible name used by earlier imports. */
export type HairLossResult = HairLossTrackerResult;
export const HairLossResultSchema = HairLossTrackerResultSchema;

export const HairLossDescriptiveResultSchema = HairLossTrackerResultSchema.extend({
  trend_interpretation: z.literal('NOT_AVAILABLE'),
  trend_reason: z.literal('NO_VALIDATED_HAIR_LOSS_MODEL'),
  stage_interpretation: z.literal('NOT_AVAILABLE'),
  stage_reason: z.literal('NO_APPROVED_NORWOOD_BANDING'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_DIAGNOSIS_OR_CAUSE'),
  dht_analysis: z.literal('NOT_AVAILABLE'),
  dht_reason: z.literal('NO_DHT_INPUT_OR_ASSAY'),
  reference_range: z.null(),
  claims_suppressed: z.literal(10),
}).strict();

export type HairLossDescriptiveResult = z.infer<typeof HairLossDescriptiveResultSchema>;
