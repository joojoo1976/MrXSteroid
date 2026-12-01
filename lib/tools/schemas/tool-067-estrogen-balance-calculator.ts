/**
 * Tool #067 — Estrogen Balance Calculator
 * Strict contract for a descriptive two-measurement record.
 *
 * No approved estrogen-balance model, optimal ratio, classification, warning,
 * reference range or clinical interpretation exists. The only arithmetic is an
 * exact unit conversion and a same-unit mass-concentration quotient.
 */
import { z } from 'zod';

export const T_MIN_NG_DL = 100;
export const T_MAX_NG_DL = 3000;
export const E2_MIN_PG_ML = 5;
export const E2_MAX_PG_ML = 250;
export const T_TO_E2_FORMULA_ID = 'same-unit-mass-concentration-quotient-v1' as const;
export const T_TO_E2_CONSTANTS_ID = 'ng_per_dl_to_pg_per_ml_x10' as const;
export const T_TO_E2_CLAIMS_SUPPRESSED = 17 as const;

export const EstrogenBalanceInputSchema = z
  .object({
    total_testosterone_ng_dl: z.number().finite().min(T_MIN_NG_DL).max(T_MAX_NG_DL),
    estradiol_pg_ml: z.number().finite().min(E2_MIN_PG_ML).max(E2_MAX_PG_ML),
  })
  .strict();

export type EstrogenBalanceInput = z.infer<typeof EstrogenBalanceInputSchema>;

export const EstrogenBalanceResultSchema = z
  .object({
    total_testosterone_ng_dl: z.number().finite().min(T_MIN_NG_DL).max(T_MAX_NG_DL),
    estradiol_pg_ml: z.number().finite().min(E2_MIN_PG_ML).max(E2_MAX_PG_ML),
    total_testosterone_pg_ml: z.number().finite().min(T_MIN_NG_DL * 10).max(T_MAX_NG_DL * 10),
    same_unit_mass_concentration_quotient: z.number().finite().min(0).max(10000),
    formula_id: z.literal(T_TO_E2_FORMULA_ID),
    constants_id: z.literal(T_TO_E2_CONSTANTS_ID),
  })
  .strict();

export type EstrogenBalanceResult = z.infer<typeof EstrogenBalanceResultSchema>;

export const EstrogenBalanceDescriptiveResultSchema = EstrogenBalanceResultSchema.extend({
  quotient_unit: z.literal('dimensionless'),
  balance_classification: z.literal('NOT_AVAILABLE'),
  balance_reason: z.literal('NO_APPROVED_BALANCE_MODEL'),
  optimal_ratio: z.null(),
  optimal_ratio_reason: z.literal('NO_APPROVED_PHYSIOLOGICAL_RATIO'),
  estrogen_status: z.literal('NOT_AVAILABLE'),
  estrogen_reason: z.literal('NO_APPROVED_ESTROGEN_STATUS'),
  androgen_status: z.literal('NOT_AVAILABLE'),
  androgen_reason: z.literal('NO_APPROVED_ANDROGEN_STATUS'),
  clinical_warnings: z.literal('NOT_AVAILABLE'),
  warnings_reason: z.literal('NO_APPROVED_WARNING_RULES'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
  individual_prediction: z.literal('NOT_AVAILABLE'),
  prediction_reason: z.literal('NO_APPROVED_INDIVIDUAL_MODEL'),
  recommendation: z.literal('NOT_AVAILABLE'),
  recommendation_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
  reference_range: z.null(),
  confidence: z.null(),
  dataQuality: z.literal('not_assessed'),
  claims_suppressed: z.literal(T_TO_E2_CLAIMS_SUPPRESSED),
}).strict();

export type EstrogenBalanceDescriptiveResult = z.infer<typeof EstrogenBalanceDescriptiveResultSchema>;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const EstrogenBalanceProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('dimensionless'),
    originalUnit: z.literal('ng/dL + pg/mL'),
    measurementMethod: z.string().min(1).max(320),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const EstrogenBalanceKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const EstrogenBalanceToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const EstrogenBalanceOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.067-estrogen-balance-calculator'),
    toolSlug: z.literal('tool-067-estrogen-balance-calculator'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: EstrogenBalanceDescriptiveResultSchema,
    provenance: EstrogenBalanceProvenanceSchema,
    keyFindings: z.array(EstrogenBalanceKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: EstrogenBalanceToolLinkSchema, nextTool: EstrogenBalanceToolLinkSchema }).strict(),
  })
  .strict();

export type EstrogenBalanceOutput = z.infer<typeof EstrogenBalanceOutputSchema>;
