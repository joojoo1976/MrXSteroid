/**
 * Tool #074 — Blood Pressure Tracker
 * Strict contract for one adult blood-pressure reading.
 *
 * Only the AHA/ACC 2025 adult category boundaries, MAP and pulse pressure are
 * calculated. There is no approved diagnosis, emergency rule, risk score,
 * target, trend, reference range or confidence model.
 */
import { z } from 'zod';

export const BP_SYSTOLIC_MIN = 70;
export const BP_SYSTOLIC_MAX = 240;
export const BP_DIASTOLIC_MIN = 40;
export const BP_DIASTOLIC_MAX = 150;
export const BP_RECORD_ID = 'blood-pressure-reading-v1' as const;
export const BP_CLAIMS_SUPPRESSED = 8 as const;

export const BP_CATEGORIES = [
  'normal',
  'elevated',
  'stage-1-hypertension',
  'stage-2-hypertension',
  'severe-range',
] as const;
export type BloodPressureCategory = (typeof BP_CATEGORIES)[number];

const Systolic = z.number().finite().min(BP_SYSTOLIC_MIN).max(BP_SYSTOLIC_MAX);
const Diastolic = z.number().finite().min(BP_DIASTOLIC_MIN).max(BP_DIASTOLIC_MAX);

export const BloodPressureInputSchema = z
  .object({
    systolic_mmhg: Systolic,
    diastolic_mmhg: Diastolic,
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

export type BloodPressureInput = z.infer<typeof BloodPressureInputSchema>;

export const BloodPressureObservationSchema = z
  .object({
    systolic_mmhg: Systolic,
    diastolic_mmhg: Diastolic,
    record_id: z.literal(BP_RECORD_ID),
  })
  .strict();

export type BloodPressureObservation = z.infer<typeof BloodPressureObservationSchema>;

export const BloodPressureResultSchema = z
  .object({
    systolic_mmhg: Systolic,
    diastolic_mmhg: Diastolic,
    record_id: z.literal(BP_RECORD_ID),
    category: z.enum(BP_CATEGORIES),
    mean_arterial_pressure: z.number().finite().min(1).max(300),
    pulse_pressure: z.number().finite().min(1).max(200),
    follow_up_needed: z.boolean(),
    diagnosis: z.literal('NOT_AVAILABLE'),
    diagnosis_reason: z.literal('NO_APPROVED_DIAGNOSTIC_MODEL'),
    clinical_assessment: z.literal('NOT_AVAILABLE'),
    clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
    emergency_determination: z.literal('NOT_AVAILABLE'),
    emergency_reason: z.literal('SYMPTOM_AND_RECHECK_REQUIRED'),
    reference_range: z.null(),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
    claims_suppressed: z.literal(BP_CLAIMS_SUPPRESSED),
  })
  .strict();

export type BloodPressureResult = z.infer<typeof BloodPressureResultSchema>;

const IsoTimestampSchema = z
  .string()
  .refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const BloodPressureProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('mmHg'),
    originalUnit: z.literal('mmHg'),
    measurementMethod: z.string().min(1).max(520),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const BloodPressureKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const BloodPressureToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const BloodPressureOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.074-blood-pressure-tracker'),
    toolSlug: z.literal('tool-074-blood-pressure-tracker'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: BloodPressureResultSchema,
    provenance: BloodPressureProvenanceSchema,
    keyFindings: z.array(BloodPressureKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: BloodPressureToolLinkSchema, nextTool: BloodPressureToolLinkSchema }).strict(),
  })
  .strict();

export type BloodPressureOutput = z.infer<typeof BloodPressureOutputSchema>;
