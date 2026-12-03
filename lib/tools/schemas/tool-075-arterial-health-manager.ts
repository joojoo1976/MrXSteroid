/**
 * Tool #075 — Arterial Health Manager
 * Strict contract for one arterial-health observation.
 *
 * Only source-proven arithmetic (pulse pressure, MAP, TC/HDL, TG/HDL) and the
 * AHA/ACC 2025 adult reference category are calculated. There is no validated
 * arterial risk score, stiffness measurement, lipid cut-off, diagnosis,
 * event prediction or treatment recommendation.
 */
import { z } from 'zod';

export const AH_SYSTOLIC_MIN = 70;
export const AH_SYSTOLIC_MAX = 240;
export const AH_DIASTOLIC_MIN = 40;
export const AH_DIASTOLIC_MAX = 150;
export const AH_AGE_MIN = 20;
export const AH_AGE_MAX = 90;
export const AH_TOTAL_CHOLESTEROL_MIN = 100;
export const AH_TOTAL_CHOLESTEROL_MAX = 500;
export const AH_HDL_MIN = 10;
export const AH_HDL_MAX = 150;
export const AH_TRIGLYCERIDES_MIN = 30;
export const AH_TRIGLYCERIDES_MAX = 1000;
export const AH_RECORD_ID = 'arterial-health-reading-v1' as const;
export const AH_CLAIMS_SUPPRESSED = 10 as const;

export const AH_BP_CATEGORIES = [
  'normal',
  'elevated',
  'stage-1-hypertension',
  'stage-2-hypertension',
  'severe-range',
] as const;
export type ArterialHealthCategory = (typeof AH_BP_CATEGORIES)[number];

const Systolic = z.number().finite().min(AH_SYSTOLIC_MIN).max(AH_SYSTOLIC_MAX);
const Diastolic = z.number().finite().min(AH_DIASTOLIC_MIN).max(AH_DIASTOLIC_MAX);
const Age = z.number().int().min(AH_AGE_MIN).max(AH_AGE_MAX);
const TotalCholesterol = z.number().finite().min(AH_TOTAL_CHOLESTEROL_MIN).max(AH_TOTAL_CHOLESTEROL_MAX);
const Hdl = z.number().finite().min(AH_HDL_MIN).max(AH_HDL_MAX);
const Triglycerides = z.number().finite().min(AH_TRIGLYCERIDES_MIN).max(AH_TRIGLYCERIDES_MAX);

export const ArterialHealthInputSchema = z
  .object({
    age: Age.optional(),
    systolic_mmhg: Systolic,
    diastolic_mmhg: Diastolic,
    total_cholesterol_mg_dl: TotalCholesterol.optional(),
    hdl_mg_dl: Hdl.optional(),
    triglycerides_mg_dl: Triglycerides.optional(),
    smoker: z.boolean().optional(),
  })
  .strict()
  .superRefine((input, ctx) => {
    if (input.systolic_mmhg <= input.diastolic_mmhg) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['systolic_mmhg'],
        message: 'Systolic pressure must be greater than diastolic pressure',
      });
    }
  });

export type ArterialHealthInput = z.infer<typeof ArterialHealthInputSchema>;

export const ArterialHealthObservationSchema = z
  .object({
    age: Age.optional(),
    systolic_mmhg: Systolic,
    diastolic_mmhg: Diastolic,
    total_cholesterol_mg_dl: TotalCholesterol.optional(),
    hdl_mg_dl: Hdl.optional(),
    triglycerides_mg_dl: Triglycerides.optional(),
    smoker: z.boolean().optional(),
    record_id: z.literal(AH_RECORD_ID),
  })
  .strict();

export type ArterialHealthObservation = z.infer<typeof ArterialHealthObservationSchema>;

export const ArterialHealthResultSchema = z
  .object({
    age: Age.nullable(),
    systolic_mmhg: Systolic,
    diastolic_mmhg: Diastolic,
    total_cholesterol_mg_dl: TotalCholesterol.nullable(),
    hdl_mg_dl: Hdl.nullable(),
    triglycerides_mg_dl: Triglycerides.nullable(),
    smoker: z.boolean().nullable(),
    record_id: z.literal(AH_RECORD_ID),
    category: z.enum(AH_BP_CATEGORIES),
    mean_arterial_pressure: z.number().finite().min(1).max(300),
    pulse_pressure: z.number().finite().min(1).max(200),
    tc_to_hdl_ratio: z.number().finite().positive().max(50).nullable(),
    tg_to_hdl_ratio: z.number().finite().positive().max(50).nullable(),
    follow_up_needed: z.boolean(),
    arterial_risk_score: z.literal('NOT_AVAILABLE'),
    arterial_risk_reason: z.literal('NO_VALIDATED_OUTCOME_MODEL'),
    stiffness_risk_band: z.literal('NOT_AVAILABLE'),
    stiffness_reason: z.literal('NO_DIRECT_STIFFNESS_MEASUREMENT'),
    lipid_interpretation: z.literal('NOT_AVAILABLE'),
    lipid_reason: z.literal('NO_CONSENSUS_RATIO_CUTOFF'),
    diagnosis: z.literal('NOT_AVAILABLE'),
    diagnosis_reason: z.literal('NO_APPROVED_DIAGNOSTIC_MODEL'),
    clinical_assessment: z.literal('NOT_AVAILABLE'),
    clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
    emergency_determination: z.literal('NOT_AVAILABLE'),
    emergency_reason: z.literal('SYMPTOM_AND_RECHECK_REQUIRED'),
    reference_range: z.null(),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
    claims_suppressed: z.literal(AH_CLAIMS_SUPPRESSED),
  })
  .strict();

export type ArterialHealthResult = z.infer<typeof ArterialHealthResultSchema>;

const IsoTimestampSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const ArterialHealthProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('mixed'),
    originalUnit: z.literal('mmHg + mg/dL'),
    measurementMethod: z.string().min(1).max(520),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const ArterialHealthKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const ArterialHealthToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const ArterialHealthOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.075-arterial-health-manager'),
    toolSlug: z.literal('tool-075-arterial-health-manager'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: ArterialHealthResultSchema,
    provenance: ArterialHealthProvenanceSchema,
    keyFindings: z.array(ArterialHealthKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: ArterialHealthToolLinkSchema, nextTool: ArterialHealthToolLinkSchema }).strict(),
  })
  .strict();

export type ArterialHealthOutput = z.infer<typeof ArterialHealthOutputSchema>;
