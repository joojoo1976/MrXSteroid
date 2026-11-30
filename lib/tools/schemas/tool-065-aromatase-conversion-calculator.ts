/**
 * Tool #065 — Aromatase Conversion Calculator
 * Strict contract for descriptive weekly testosterone exposure arithmetic.
 *
 * No approved aromatization or estradiol model exists. The tool never estimates
 * E2, an aromatization rate, a band, an inhibitor effect, a body-fat effect, an
 * individual response, a reference range or a confidence score.
 */
import { z } from 'zod';

export const DOSE_MIN_MG = 1;
export const DOSE_MAX_MG = 500;
export const FREQUENCY_MIN_PER_WEEK = 0.5;
export const FREQUENCY_MAX_PER_WEEK = 14;
export const WEEKLY_MAX_MG = 7000;
export const DAILY_MAX_MG = 1000;

export const TestosteroneExposureInputSchema = z
  .object({
    testosterone_mg_per_dose: z.number().finite().min(DOSE_MIN_MG).max(DOSE_MAX_MG),
    doses_per_week: z.number().finite().min(FREQUENCY_MIN_PER_WEEK).max(FREQUENCY_MAX_PER_WEEK),
  })
  .strict();

export type TestosteroneExposureInput = z.infer<typeof TestosteroneExposureInputSchema>;

/** Backward-compatible name; the body-fat and aromatase-inhibitor fields are absent. */
export const AromatizationInputSchema = TestosteroneExposureInputSchema;
export type AromatizationInput = TestosteroneExposureInput;

export const TestosteroneExposureResultSchema = z
  .object({
    testosterone_mg_per_dose: z.number().finite().min(DOSE_MIN_MG).max(DOSE_MAX_MG),
    doses_per_week: z.number().finite().min(FREQUENCY_MIN_PER_WEEK).max(FREQUENCY_MAX_PER_WEEK),
    weekly_testosterone_mg: z.number().finite().min(0).max(WEEKLY_MAX_MG),
    daily_average_testosterone_mg: z.number().finite().min(0).max(DAILY_MAX_MG),
    formula_id: z.literal('descriptive-weekly-exposure-v1'),
    constants_id: z.literal('none'),
  })
  .strict();

export type TestosteroneExposureResult = z.infer<typeof TestosteroneExposureResultSchema>;
export const AromatizationResultSchema = TestosteroneExposureResultSchema;
export type AromatizationResult = TestosteroneExposureResult;

export const TestosteroneExposureDescriptiveResultSchema = TestosteroneExposureResultSchema.extend({
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_AROMATIZATION_MODEL'),
  e2_estimate: z.null(),
  e2_reason: z.literal('NO_APPROVED_E2_MODEL'),
  aromatization_rate: z.literal('NOT_AVAILABLE'),
  rate_reason: z.literal('NO_APPROVED_AROMATIZATION_MODEL'),
  e2_band: z.literal('NOT_AVAILABLE'),
  band_reason: z.literal('NO_APPROVED_E2_BAND'),
  ai_effect: z.literal('NOT_AVAILABLE'),
  ai_reason: z.literal('NO_APPROVED_AI_MODEL'),
  body_fat_effect: z.literal('NOT_AVAILABLE'),
  body_fat_reason: z.literal('NO_APPROVED_BODY_FAT_MODEL'),
  individual_prediction: z.literal('NOT_AVAILABLE'),
  prediction_reason: z.literal('NO_APPROVED_INDIVIDUAL_MODEL'),
  recommendation: z.literal('NOT_AVAILABLE'),
  recommendation_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
  reference_range: z.null(),
  claims_suppressed: z.literal(16),
}).strict();

export type TestosteroneExposureDescriptiveResult = z.infer<typeof TestosteroneExposureDescriptiveResultSchema>;
export const AromatizationDescriptiveResultSchema = TestosteroneExposureDescriptiveResultSchema;
export type AromatizationDescriptiveResult = TestosteroneExposureDescriptiveResult;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const TestosteroneExposureProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('mg/week'),
    originalUnit: z.literal('mg/week'),
    measurementMethod: z.string().min(1).max(240),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const TestosteroneExposureKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const TestosteroneExposureToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const TestosteroneExposureOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.065-aromatase-conversion-calculator'),
    toolSlug: z.literal('tool-065-aromatase-conversion-calculator'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: TestosteroneExposureDescriptiveResultSchema,
    provenance: TestosteroneExposureProvenanceSchema,
    keyFindings: z.array(TestosteroneExposureKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: TestosteroneExposureToolLinkSchema, nextTool: TestosteroneExposureToolLinkSchema }).strict(),
  })
  .strict();

export type TestosteroneExposureOutput = z.infer<typeof TestosteroneExposureOutputSchema>;
