/**
 * Tool #062 — Prostate Health Manager
 * Strict input/result/output contract for descriptive PSA arithmetic only.
 *
 * There is no age input, no ceiling, no band, no risk score, no velocity,
 * no screening recommendation, no reference range and no confidence score.
 */
import { z } from 'zod';

export const PSA_MIN_NG_ML = 0;
export const PSA_MAX_NG_ML = 1000;
export const PSA_MAX_DECIMALS = 3;

const hasAtMostThreeDecimals = (value: number): boolean => {
  const scaled = value * 1000;
  return Math.abs(scaled - Math.round(scaled)) < 1e-6;
};

export const PsaValueSchema = z
  .number()
  .finite()
  .min(PSA_MIN_NG_ML)
  .max(PSA_MAX_NG_ML)
  .refine(hasAtMostThreeDecimals, { message: 'PSA accepts at most 3 decimal places' });

export const ProstateHealthInputSchema = z
  .object({
    current_psa_ng_ml: PsaValueSchema,
    previous_psa_ng_ml: PsaValueSchema.nullable(),
  })
  .strict();

export type ProstateHealthInput = z.infer<typeof ProstateHealthInputSchema>;

/** Backward-compatible input alias; the old age field is intentionally absent. */
export const ProstateHealthLegacyInputSchema = ProstateHealthInputSchema;
export type ProstateHealthLegacyInput = ProstateHealthInput;

export const PsaDirectionSchema = z.enum([
  'increased',
  'decreased',
  'unchanged',
  'not_comparable',
]);
export type PsaDirection = z.infer<typeof PsaDirectionSchema>;

export const PercentChangeReasonSchema = z
  .enum(['NO_PREVIOUS_VALUE', 'PREVIOUS_ZERO'])
  .nullable();

export const ProstateHealthResultSchema = z
  .object({
    current_psa_ng_ml: PsaValueSchema,
    previous_psa_ng_ml: PsaValueSchema.nullable(),
    psa_difference: z.number().finite().min(-PSA_MAX_NG_ML).max(PSA_MAX_NG_ML).nullable(),
    psa_percent_change: z.number().finite().min(-100).max(100_000_000).nullable(),
    percent_change_reason: PercentChangeReasonSchema,
    direction: PsaDirectionSchema,
    formula_id: z.literal('descriptive-psa-difference-v1'),
    constants_id: z.literal('none'),
  })
  .strict();

export type ProstateHealthResult = z.infer<typeof ProstateHealthResultSchema>;
/** Compatibility name for the old result import. */
export const ProstateHealthLegacyResultSchema = ProstateHealthResultSchema;
export type ProstateHealthLegacyResult = ProstateHealthResult;

export const ProstateHealthDescriptiveResultSchema = ProstateHealthResultSchema.extend({
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
  risk_interpretation: z.literal('NOT_AVAILABLE'),
  risk_reason: z.literal('NO_VALIDATED_RISK_MODEL'),
  screening_recommendation: z.literal('NOT_AVAILABLE'),
  screening_reason: z.literal('NO_APPROVED_PERSONAL_SCREENING_RULE'),
  velocity_interpretation: z.literal('NOT_AVAILABLE'),
  velocity_reason: z.literal('NO_VERIFIED_INTERVAL_OR_ASSAY'),
  measurement_comparability: z.literal('NOT_ASSESSED'),
  comparability_reason: z.literal('ASSAY_AND_CLINICAL_CONTEXT_UNKNOWN'),
  reference_range: z.null(),
  claims_suppressed: z.literal(12),
}).strict();

export type ProstateHealthDescriptiveResult = z.infer<typeof ProstateHealthDescriptiveResultSchema>;

const IsoTimestampSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const ProstateHealthProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('ng/mL'),
    originalUnit: z.literal('ng/mL'),
    measurementMethod: z.string().min(1).max(240),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const ProstateHealthKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const ProstateHealthToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const ProstateHealthOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.062-prostate-health-manager'),
    toolSlug: z.literal('tool-062-prostate-health-manager'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: ProstateHealthDescriptiveResultSchema,
    provenance: ProstateHealthProvenanceSchema,
    keyFindings: z.array(ProstateHealthKeyFindingSchema).min(1).max(8),
    seoLinks: z
      .object({
        prevTool: ProstateHealthToolLinkSchema,
        nextTool: ProstateHealthToolLinkSchema,
      })
      .strict(),
  })
  .strict();

export type ProstateHealthOutput = z.infer<typeof ProstateHealthOutputSchema>;
