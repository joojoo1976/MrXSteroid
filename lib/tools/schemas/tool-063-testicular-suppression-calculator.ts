/**
 * Tool #063 — Testicular Suppression Calculator
 * Strict input/result/output contract for a descriptive cycle timeline only.
 *
 * There is no approved suppression model. The tool never assigns a
 * suppression percentage, recovery duration, tier interpretation, reference
 * range, confidence score or individual prediction.
 */
import { z } from 'zod';

export const CYCLE_MIN_WEEKS = 0;
export const CYCLE_MAX_WEEKS = 104;

export const SuppressionLabelSchema = z.enum(['not_set', 'mild', 'moderate', 'severe']);
export type SuppressionLabel = z.infer<typeof SuppressionLabelSchema>;

export const SuppressionInputSchema = z
  .object({
    weeks_on_cycle: z.number().int().min(CYCLE_MIN_WEEKS).max(CYCLE_MAX_WEEKS),
    reported_suppression_label: SuppressionLabelSchema,
  })
  .strict();

export type SuppressionInput = z.infer<typeof SuppressionInputSchema>;

/** Backward-compatible alias; the old age field is intentionally absent. */
export const SuppressionLegacyInputSchema = SuppressionInputSchema;
export type SuppressionLegacyInput = SuppressionInput;

export const SuppressionResultSchema = z
  .object({
    weeks_on_cycle: z.number().int().min(CYCLE_MIN_WEEKS).max(CYCLE_MAX_WEEKS),
    cycle_months: z.number().finite().min(0).max(24),
    completed_8_week_blocks: z.number().int().min(0).max(13),
    weeks_into_current_block: z.number().int().min(0).max(7),
    reported_suppression_label: SuppressionLabelSchema,
    label_status: z.enum(['NOT_PROVIDED', 'SELF_REPORTED_NOT_CLINICALLY_VALIDATED']),
    formula_id: z.literal('descriptive-cycle-timeline-v1'),
    constants_id: z.literal('none'),
  })
  .strict();

export type SuppressionResult = z.infer<typeof SuppressionResultSchema>;

export const SuppressionDescriptiveResultSchema = SuppressionResultSchema.extend({
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_SUPPRESSION_MODEL'),
  suppression_depth_pct: z.null(),
  suppression_depth_reason: z.literal('NO_APPROVED_SUPPRESSION_MODEL'),
  recovery_months: z.null(),
  recovery_reason: z.literal('NO_APPROVED_RECOVERY_MODEL'),
  tier_interpretation: z.literal('NOT_AVAILABLE'),
  tier_reason: z.literal('SELF_REPORTED_LABEL_NOT_CLINICALLY_VALIDATED'),
  individual_prediction: z.literal('NOT_AVAILABLE'),
  prediction_reason: z.literal('NO_APPROVED_INDIVIDUAL_MODEL'),
  pct_recommendation: z.literal('NOT_AVAILABLE'),
  pct_reason: z.literal('NO_APPROVED_PCT_PROTOCOL'),
  reference_range: z.null(),
  claims_suppressed: z.literal(14),
}).strict();

export type SuppressionDescriptiveResult = z.infer<typeof SuppressionDescriptiveResultSchema>;

const IsoTimestampSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const SuppressionProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('weeks'),
    originalUnit: z.literal('weeks'),
    measurementMethod: z.string().min(1).max(240),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const SuppressionKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const SuppressionToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const SuppressionOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.063-testicular-suppression-calculator'),
    toolSlug: z.literal('tool-063-testicular-suppression-calculator'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: SuppressionDescriptiveResultSchema,
    provenance: SuppressionProvenanceSchema,
    keyFindings: z.array(SuppressionKeyFindingSchema).min(1).max(8),
    seoLinks: z
      .object({
        prevTool: SuppressionToolLinkSchema,
        nextTool: SuppressionToolLinkSchema,
      })
      .strict(),
  })
  .strict();

export type SuppressionOutput = z.infer<typeof SuppressionOutputSchema>;
