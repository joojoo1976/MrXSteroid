/**
 * Tool #066 — Estrogen Sensitivity Manager
 * Strict contract for a descriptive estrogen-symptom log.
 *
 * No approved estrogen-sensitivity model, classification, score, band,
 * interpretation, prediction or recommendation exists. The page counts how
 * many of four symptom domains were reported; it does not weight or grade them.
 */
import { z } from 'zod';

export const E2_CONTEXT_MIN_PG_ML = 0;
export const E2_CONTEXT_MAX_PG_ML = 1000;
export const SYMPTOM_SCORE_MIN = 0;
export const SYMPTOM_SCORE_MAX = 3;
export const DOMAINS_MIN = 0;
export const DOMAINS_MAX = 4;
export const SYMPTOM_FORMULA_ID = 'descriptive-symptom-domain-count-v1' as const;

export const EstrogenSensitivityInputSchema = z
  .object({
    e2_level_pg_ml: z.number().finite().min(E2_CONTEXT_MIN_PG_ML).max(E2_CONTEXT_MAX_PG_ML).nullable(),
    water_retention_score: z.number().int().min(SYMPTOM_SCORE_MIN).max(SYMPTOM_SCORE_MAX),
    nipple_sensitivity: z.boolean(),
    mood_lability_score: z.number().int().min(SYMPTOM_SCORE_MIN).max(SYMPTOM_SCORE_MAX),
    libido_impact: z.enum(['none', 'reduced', 'crashed']),
  })
  .strict();

export type EstrogenSensitivityInput = z.infer<typeof EstrogenSensitivityInputSchema>;

export const EstrogenSensitivityResultSchema = z
  .object({
    e2_level_pg_ml: z.number().finite().min(E2_CONTEXT_MIN_PG_ML).max(E2_CONTEXT_MAX_PG_ML).nullable(),
    water_retention_score: z.number().int().min(SYMPTOM_SCORE_MIN).max(SYMPTOM_SCORE_MAX),
    nipple_sensitivity: z.boolean(),
    mood_lability_score: z.number().int().min(SYMPTOM_SCORE_MIN).max(SYMPTOM_SCORE_MAX),
    libido_impact: z.enum(['none', 'reduced', 'crashed']),
    symptom_domains_reported: z.number().int().min(DOMAINS_MIN).max(DOMAINS_MAX),
    formula_id: z.literal(SYMPTOM_FORMULA_ID),
    constants_id: z.literal('none'),
  })
  .strict();

export type EstrogenSensitivityResult = z.infer<typeof EstrogenSensitivityResultSchema>;

export const EstrogenSensitivityDescriptiveResultSchema = EstrogenSensitivityResultSchema.extend({
  sensitivity_pattern: z.literal('NOT_AVAILABLE'),
  pattern_reason: z.literal('NO_APPROVED_SENSITIVITY_MODEL'),
  sensitivity_score: z.null(),
  score_reason: z.literal('NO_APPROVED_SENSITIVITY_SCORE'),
  e2_interpretation: z.literal('NOT_AVAILABLE'),
  e2_reason: z.literal('NO_APPROVED_E2_INTERPRETATION'),
  e2_band: z.literal('NOT_AVAILABLE'),
  band_reason: z.literal('NO_APPROVED_E2_BAND'),
  estrogen_status: z.literal('NOT_AVAILABLE'),
  status_reason: z.literal('NO_APPROVED_ESTROGEN_STATUS'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
  individual_prediction: z.literal('NOT_AVAILABLE'),
  prediction_reason: z.literal('NO_APPROVED_INDIVIDUAL_MODEL'),
  recommendation: z.literal('NOT_AVAILABLE'),
  recommendation_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
  reference_range: z.null(),
  confidence: z.null(),
  dataQuality: z.literal('not_assessed'),
  claims_suppressed: z.literal(17),
}).strict();

export type EstrogenSensitivityDescriptiveResult = z.infer<typeof EstrogenSensitivityDescriptiveResultSchema>;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const EstrogenSensitivityProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('domains'),
    originalUnit: z.literal('domains'),
    measurementMethod: z.string().min(1).max(280),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const EstrogenSensitivityKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const EstrogenSensitivityToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const EstrogenSensitivityOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.066-estrogen-sensitivity-manager'),
    toolSlug: z.literal('tool-066-estrogen-sensitivity-manager'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: EstrogenSensitivityDescriptiveResultSchema,
    provenance: EstrogenSensitivityProvenanceSchema,
    keyFindings: z.array(EstrogenSensitivityKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: EstrogenSensitivityToolLinkSchema, nextTool: EstrogenSensitivityToolLinkSchema }).strict(),
  })
  .strict();

export type EstrogenSensitivityOutput = z.infer<typeof EstrogenSensitivityOutputSchema>;
