/**
 * Tool #076 — Blood Viscosity Calculator
 * Strict contract for a descriptive blood-rheology observation.
 *
 * No viscosity is calculated. Hematocrit, optional total protein, self-reported
 * context and an optional directly measured viscosity are echoed with explicit
 * provenance. The legacy HCT-to-cP equation, score, bands, corrections,
 * confidence and fixed reference range are retired.
 */
import { z } from 'zod';

export const BV_HCT_MIN = 30;
export const BV_HCT_MAX = 65;
export const BV_TOTAL_PROTEIN_MIN = 4.5;
export const BV_TOTAL_PROTEIN_MAX = 10;
export const BV_MEASURED_VISCOSITY_MIN = 0.1;
export const BV_MEASURED_VISCOSITY_MAX = 200;
export const BV_SHEAR_RATE_MIN = 0.01;
export const BV_SHEAR_RATE_MAX = 10000;
export const BV_TEMPERATURE_MIN = 4;
export const BV_TEMPERATURE_MAX = 42;
export const BV_RECORD_ID = 'blood-rheology-observation-v1' as const;
export const BV_CLAIMS_SUPPRESSED = 10 as const;

export const BV_HYDRATION_STATUSES = ['dehydrated', 'adequate', 'well_hydrated', 'unknown'] as const;
export const BV_ANDROGEN_EXPOSURES = ['yes', 'no', 'unknown'] as const;
export const BV_SPECIMENS = ['whole_blood', 'plasma', 'serum'] as const;
export const BV_UNITS = ['cP', 'mPa_s'] as const;
export const BV_PROVENANCE_STATUSES = ['COMPLETE', 'PARTIAL'] as const;

export type BloodViscosityHydration = (typeof BV_HYDRATION_STATUSES)[number];
export type BloodViscosityAndrogen = (typeof BV_ANDROGEN_EXPOSURES)[number];
export type BloodViscositySpecimen = (typeof BV_SPECIMENS)[number];
export type BloodViscosityUnit = (typeof BV_UNITS)[number];
export type BloodViscosityProvenanceStatus = (typeof BV_PROVENANCE_STATUSES)[number];

const Hematocrit = z.number().finite().min(BV_HCT_MIN).max(BV_HCT_MAX);
const TotalProtein = z.number().finite().min(BV_TOTAL_PROTEIN_MIN).max(BV_TOTAL_PROTEIN_MAX);
const MeasuredValue = z.number().finite().min(BV_MEASURED_VISCOSITY_MIN).max(BV_MEASURED_VISCOSITY_MAX);
const ShearRate = z.number().finite().min(BV_SHEAR_RATE_MIN).max(BV_SHEAR_RATE_MAX);
const Temperature = z.number().finite().min(BV_TEMPERATURE_MIN).max(BV_TEMPERATURE_MAX);

const ShortText = z.string().trim().min(1).max(120);

const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}, 'Expected a real calendar date in YYYY-MM-DD form');

export const MeasuredViscosityInputSchema = z
  .object({
    value: MeasuredValue,
    unit: z.enum(BV_UNITS),
    specimen: z.enum(BV_SPECIMENS),
    shear_rate_s: ShearRate.optional(),
    method: ShortText.optional(),
    temperature_c: Temperature.optional(),
    measured_on: IsoDate.optional(),
    source: ShortText.optional(),
  })
  .strict();

export type MeasuredViscosityInput = z.infer<typeof MeasuredViscosityInputSchema>;

export const BloodViscosityInputSchema = z
  .object({
    hematocrit_pct: Hematocrit,
    total_protein_g_dl: TotalProtein.optional(),
    hydration_status: z.enum(BV_HYDRATION_STATUSES).optional(),
    androgen_exposure: z.enum(BV_ANDROGEN_EXPOSURES).optional(),
    measured_viscosity: MeasuredViscosityInputSchema.optional(),
  })
  .strict();

export type BloodViscosityInput = z.infer<typeof BloodViscosityInputSchema>;

export const BloodViscosityObservationSchema = z
  .object({
    hematocrit_pct: Hematocrit,
    total_protein_g_dl: TotalProtein.optional(),
    hydration_status: z.enum(BV_HYDRATION_STATUSES).optional(),
    androgen_exposure: z.enum(BV_ANDROGEN_EXPOSURES).optional(),
    measured_viscosity: MeasuredViscosityInputSchema.optional(),
    record_id: z.literal(BV_RECORD_ID),
  })
  .strict();

export type BloodViscosityObservation = z.infer<typeof BloodViscosityObservationSchema>;

export const MeasuredViscosityResultSchema = z
  .object({
    value: MeasuredValue,
    unit: z.enum(BV_UNITS),
    specimen: z.enum(BV_SPECIMENS),
    shear_rate_s: ShearRate.nullable(),
    method: ShortText.nullable(),
    temperature_c: Temperature.nullable(),
    measured_on: IsoDate.nullable(),
    source: ShortText.nullable(),
    provenance_status: z.enum(BV_PROVENANCE_STATUSES),
    comparison_status: z.literal('NOT_AVAILABLE'),
    comparison_reason: z.enum([
      'INCOMPLETE_MEASUREMENT_CONTEXT',
      'NO_METHOD_MATCHED_REFERENCE_INTERVAL',
    ]),
  })
  .strict();

export type MeasuredViscosityResult = z.infer<typeof MeasuredViscosityResultSchema>;

export const BV_SUPPRESSED_FIELDS = [
  'estimated_viscosity_cp',
  'relative_viscosity_score',
  'viscosity_band',
  'thrombotic_risk',
  'hyperviscosity_probability',
  'clinical_severity',
] as const;

export type BloodViscositySuppressedField = (typeof BV_SUPPRESSED_FIELDS)[number];

export const BloodViscositySuppressedOutputSchema = z
  .object({
    field: z.enum(BV_SUPPRESSED_FIELDS),
    status: z.literal('NOT_AVAILABLE'),
    reason: z.literal('NO_VALIDATED_VISCOSITY_MODEL'),
  })
  .strict();

export const BloodViscositySuppressedOutputsSchema = z
  .array(BloodViscositySuppressedOutputSchema)
  .length(BV_SUPPRESSED_FIELDS.length);

export const BloodViscosityResultSchema = z
  .object({
    record_id: z.literal(BV_RECORD_ID),
    hematocrit_pct: Hematocrit,
    total_protein_g_dl: TotalProtein.nullable(),
    hydration_status: z.enum(BV_HYDRATION_STATUSES).nullable(),
    androgen_exposure: z.enum(BV_ANDROGEN_EXPOSURES).nullable(),
    measured_viscosity: MeasuredViscosityResultSchema.nullable(),
    hematocrit_interpretation: z.literal('NOT_AVAILABLE'),
    hematocrit_reason: z.literal('NO_APPROVED_REFERENCE_INTERVAL'),
    protein_interpretation: z.literal('NOT_AVAILABLE'),
    protein_reason: z.literal('NO_VALIDATED_PROTEIN_VISCOSITY_MODEL'),
    hydration_interpretation: z.literal('NOT_AVAILABLE'),
    hydration_reason: z.literal('SELF_REPORT_IS_NOT_A_MEASUREMENT'),
    androgen_interpretation: z.literal('NOT_AVAILABLE'),
    androgen_reason: z.literal('SELF_REPORT_IS_NOT_A_THROMBOTIC_RISK_MODEL'),
    clinical_assessment: z.literal('NOT_AVAILABLE'),
    clinical_reason: z.literal('NO_VALIDATED_VISCOSITY_MODEL'),
    reference_range: z.null(),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
    claims_suppressed: z.literal(BV_CLAIMS_SUPPRESSED),
    suppressed_outputs: BloodViscositySuppressedOutputsSchema,
  })
  .strict();

export type BloodViscosityResult = z.infer<typeof BloodViscosityResultSchema>;

/** Canonical ToolOutput guard for the descriptive result. */
export const BloodViscosityCanonicalOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.076-blood-viscosity-calculator'),
    toolSlug: z.literal('tool-076-blood-viscosity-calculator'),
    calculatedAt: z.string().datetime({ offset: true }),
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: BloodViscosityResultSchema,
    provenance: z
      .object({
        source: z.literal('manual'),
        recordedAt: z.string().datetime({ offset: true }),
        timezone: z.string().min(1),
        unit: z.literal('mixed'),
        originalUnit: z.string().min(1),
        measurementMethod: z.string().min(1),
        deviceId: z.string().optional(),
        confidence: z.null(),
        dataQuality: z.literal('not_assessed'),
        referenceRange: z.null().optional(),
      })
      .strict(),
    keyFindings: z
      .array(
        z
          .object({
            code: z.string().min(1),
            labelAr: z.string().min(1),
            labelEn: z.string().min(1),
            value: z.union([z.string(), z.number()]),
            severity: z.enum(['info', 'monitor', 'important']),
          })
          .strict(),
      )
      .min(1)
      .max(12),
    seoLinks: z
      .object({
        nextTool: z
          .object({ titleAr: z.string(), titleEn: z.string(), slug: z.string() })
          .strict(),
        prevTool: z
          .object({ titleAr: z.string(), titleEn: z.string(), slug: z.string() })
          .strict(),
      })
      .strict(),
  })
  .strict();

export type BloodViscosityCanonicalOutput = z.infer<typeof BloodViscosityCanonicalOutputSchema>;
