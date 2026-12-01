/**
 * Tool #068 — Gynecomastia Tracker
 * Strict contract for a descriptive self-report record.
 *
 * No approved staging, fibrosis, warning, escalation or clinical model exists.
 * The tool echoes what the user reports and returns explicit N/A elsewhere.
 */
import { z } from 'zod';

export const GYN_DURATION_MIN_WEEKS = 0;
export const GYN_DURATION_MAX_WEEKS = 520;
export const GYN_LUMP_MIN_CM = 0.1;
export const GYN_LUMP_MAX_CM = 10;
export const GYN_RECORD_ID = 'gynecomastia-observation-record-v1' as const;
export const GYN_CLAIMS_SUPPRESSED = 17 as const;

export const GynecomastiaInputSchema = z
  .object({
    has_tenderness_or_itching: z.boolean(),
    has_palpable_lump: z.boolean(),
    lump_size_cm: z.number().finite().min(GYN_LUMP_MIN_CM).max(GYN_LUMP_MAX_CM).nullable(),
    duration_weeks: z.number().int().min(GYN_DURATION_MIN_WEEKS).max(GYN_DURATION_MAX_WEEKS),
    has_visible_enlargement: z.boolean(),
    reports_galactorrhea: z.boolean(),
    reports_known_prolactin_disorder: z.boolean(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (!value.has_palpable_lump && value.lump_size_cm !== null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['lump_size_cm'],
        message: 'lump size requires a reported palpable lump',
      });
    }
  });

export type GynecomastiaInput = z.infer<typeof GynecomastiaInputSchema>;

export const GynecomastiaObservationSchema = z
  .object({
    has_tenderness_or_itching: z.boolean(),
    has_palpable_lump: z.boolean(),
    lump_size_cm: z.number().finite().min(GYN_LUMP_MIN_CM).max(GYN_LUMP_MAX_CM).nullable(),
    duration_weeks: z.number().int().min(GYN_DURATION_MIN_WEEKS).max(GYN_DURATION_MAX_WEEKS),
    has_visible_enlargement: z.boolean(),
    reports_galactorrhea: z.boolean(),
    reports_known_prolactin_disorder: z.boolean(),
    record_id: z.literal(GYN_RECORD_ID),
  })
  .strict();

export type GynecomastiaObservation = z.infer<typeof GynecomastiaObservationSchema>;

export const GynecomastiaResultSchema = GynecomastiaObservationSchema.extend({
    tissue_stage: z.literal('NOT_AVAILABLE'),
    tissue_stage_reason: z.literal('NO_APPROVED_STAGING_MODEL'),
    fibrosis_status: z.literal('NOT_AVAILABLE'),
    fibrosis_reason: z.literal('NO_APPROVED_FIBROSIS_MODEL'),
    clinical_assessment: z.literal('NOT_AVAILABLE'),
    clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
    escalation: z.literal('NOT_AVAILABLE'),
    escalation_reason: z.literal('NO_APPROVED_ESCALATION_RULE'),
    clinical_warnings: z.literal('NOT_AVAILABLE'),
    warnings_reason: z.literal('NO_APPROVED_WARNING_RULE'),
    individual_prediction: z.literal('NOT_AVAILABLE'),
    prediction_reason: z.literal('NO_APPROVED_INDIVIDUAL_MODEL'),
    recommendation: z.literal('NOT_AVAILABLE'),
    recommendation_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
    reference_range: z.null(),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
    claims_suppressed: z.literal(GYN_CLAIMS_SUPPRESSED),
  })
  .strict();

export type GynecomastiaResult = z.infer<typeof GynecomastiaResultSchema>;

export const GynecomastiaDescriptiveResultSchema = GynecomastiaResultSchema;
export type GynecomastiaDescriptiveResult = GynecomastiaResult;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const GynecomastiaProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('observation'),
    originalUnit: z.literal('yes/no + weeks + cm'),
    measurementMethod: z.string().min(1).max(320),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const GynecomastiaKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const GynecomastiaToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const GynecomastiaOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.068-gynecomastia-tracker'),
    toolSlug: z.literal('tool-068-gynecomastia-tracker'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: GynecomastiaDescriptiveResultSchema,
    provenance: GynecomastiaProvenanceSchema,
    keyFindings: z.array(GynecomastiaKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: GynecomastiaToolLinkSchema, nextTool: GynecomastiaToolLinkSchema }).strict(),
  })
  .strict();

export type GynecomastiaOutput = z.infer<typeof GynecomastiaOutputSchema>;
