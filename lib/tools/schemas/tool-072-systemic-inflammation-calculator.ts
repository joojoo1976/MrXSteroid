/**
 * Tool #072 — Systemic Inflammation Calculator
 * Strict contract for a descriptive measurement/self-report record.
 *
 * No approved systemic-inflammation score, risk band, hs-CRP interpretation,
 * recommendation, warning or clinical decision rule exists. The tool echoes
 * the reported entries and returns explicit N/A elsewhere.
 */
import { z } from 'zod';

export const SYSTEMIC_INFLAMMATION_CRP_MIN = 0.1;
export const SYSTEMIC_INFLAMMATION_CRP_MAX = 30;
export const SYSTEMIC_INFLAMMATION_WAIST_MIN = 60;
export const SYSTEMIC_INFLAMMATION_WAIST_MAX = 150;
export const SYSTEMIC_INFLAMMATION_SLEEP_MIN = 3;
export const SYSTEMIC_INFLAMMATION_SLEEP_MAX = 12;
export const SYSTEMIC_INFLAMMATION_RECORD_ID = 'systemic-inflammation-observation-record-v1' as const;
export const SYSTEMIC_INFLAMMATION_CLAIMS_SUPPRESSED = 15 as const;

export const SystemicInflammationInputSchema = z
  .object({
    hs_crp_mg_l: z
      .number()
      .finite()
      .min(SYSTEMIC_INFLAMMATION_CRP_MIN)
      .max(SYSTEMIC_INFLAMMATION_CRP_MAX)
      .optional(),
    waist_circumference_cm: z
      .number()
      .finite()
      .min(SYSTEMIC_INFLAMMATION_WAIST_MIN)
      .max(SYSTEMIC_INFLAMMATION_WAIST_MAX),
    sleep_hours_per_night: z
      .number()
      .finite()
      .min(SYSTEMIC_INFLAMMATION_SLEEP_MIN)
      .max(SYSTEMIC_INFLAMMATION_SLEEP_MAX),
    smoker_or_heavy_alcohol: z.boolean(),
    chronic_joint_pain: z.boolean(),
  })
  .strict();

export type SystemicInflammationInput = z.infer<typeof SystemicInflammationInputSchema>;

export const SystemicInflammationObservationSchema = z
  .object({
    hs_crp_mg_l: z
      .number()
      .finite()
      .min(SYSTEMIC_INFLAMMATION_CRP_MIN)
      .max(SYSTEMIC_INFLAMMATION_CRP_MAX)
      .nullable(),
    waist_circumference_cm: z
      .number()
      .finite()
      .min(SYSTEMIC_INFLAMMATION_WAIST_MIN)
      .max(SYSTEMIC_INFLAMMATION_WAIST_MAX),
    sleep_hours_per_night: z
      .number()
      .finite()
      .min(SYSTEMIC_INFLAMMATION_SLEEP_MIN)
      .max(SYSTEMIC_INFLAMMATION_SLEEP_MAX),
    smoker_or_heavy_alcohol: z.boolean(),
    chronic_joint_pain: z.boolean(),
    record_id: z.literal(SYSTEMIC_INFLAMMATION_RECORD_ID),
  })
  .strict();

export type SystemicInflammationObservation = z.infer<typeof SystemicInflammationObservationSchema>;

export const SystemicInflammationResultSchema = SystemicInflammationObservationSchema.extend({
  inflammation_risk_score: z.literal('NOT_AVAILABLE'),
  inflammation_score_reason: z.literal('NO_APPROVED_INFLAMMATION_MODEL'),
  risk_band: z.literal('NOT_AVAILABLE'),
  risk_band_reason: z.literal('NO_APPROVED_RISK_BAND_MODEL'),
  crp_context: z.literal('NOT_AVAILABLE'),
  crp_context_reason: z.literal('NO_APPROVED_CRP_CONTEXT_MODEL'),
  key_recommendations: z.literal('NOT_AVAILABLE'),
  recommendations_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
  warnings: z.literal('NOT_AVAILABLE'),
  warnings_reason: z.literal('NO_APPROVED_WARNING_RULE'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
  reference_range: z.null(),
  confidence: z.null(),
  dataQuality: z.literal('not_assessed'),
  claims_suppressed: z.literal(SYSTEMIC_INFLAMMATION_CLAIMS_SUPPRESSED),
}).strict();

export type SystemicInflammationResult = z.infer<typeof SystemicInflammationResultSchema>;
export const SystemicInflammationDescriptiveResultSchema = SystemicInflammationResultSchema;
export type SystemicInflammationDescriptiveResult = SystemicInflammationResult;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const SystemicInflammationProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('observation'),
    originalUnit: z.literal('mg/L + cm + hours/night + yes/no'),
    measurementMethod: z.string().min(1).max(520),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const SystemicInflammationKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const SystemicInflammationToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const SystemicInflammationOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.072-systemic-inflammation-calculator'),
    toolSlug: z.literal('tool-072-systemic-inflammation-calculator'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: SystemicInflammationDescriptiveResultSchema,
    provenance: SystemicInflammationProvenanceSchema,
    keyFindings: z.array(SystemicInflammationKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: SystemicInflammationToolLinkSchema, nextTool: SystemicInflammationToolLinkSchema }).strict(),
  })
  .strict();

export type SystemicInflammationOutput = z.infer<typeof SystemicInflammationOutputSchema>;
