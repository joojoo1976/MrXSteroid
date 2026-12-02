/**
 * Tool #073 — Immune System Optimizer
 * Strict contract for a descriptive laboratory/self-report record.
 *
 * No approved immunity score, resilience tier, vitamin D interpretation,
 * recommendation, warning or clinical decision rule exists. The tool echoes
 * the reported entries and returns explicit N/A elsewhere.
 */
import { z } from 'zod';

export const IMMUNE_VITAMIN_D_MIN = 1;
export const IMMUNE_VITAMIN_D_MAX = 150;
export const IMMUNE_SLEEP_MIN = 3;
export const IMMUNE_SLEEP_MAX = 12;
export const IMMUNE_RECORD_ID = 'immune-observation-record-v1' as const;
export const IMMUNE_CLAIMS_SUPPRESSED = 16 as const;

export const IMMUNE_TRAINING_STRAIN_LEVELS = ['light-moderate', 'hard', 'extreme-overreaching'] as const;
export type ImmuneTrainingStrainLevel = (typeof IMMUNE_TRAINING_STRAIN_LEVELS)[number];

const VitaminDNumber = z
  .number()
  .finite()
  .min(IMMUNE_VITAMIN_D_MIN)
  .max(IMMUNE_VITAMIN_D_MAX);

export const ImmuneSystemInputSchema = z
  .object({
    vitamin_d_ng_ml: VitaminDNumber.optional(),
    sleep_hours_average: z.number().finite().min(IMMUNE_SLEEP_MIN).max(IMMUNE_SLEEP_MAX),
    training_strain_level: z.enum(IMMUNE_TRAINING_STRAIN_LEVELS),
    recurrent_upper_respiratory_infections: z.boolean(),
    takes_zinc_vitamin_c: z.boolean(),
  })
  .strict();

export type ImmuneSystemInput = z.infer<typeof ImmuneSystemInputSchema>;

export const ImmuneSystemObservationSchema = z
  .object({
    vitamin_d_ng_ml: VitaminDNumber.nullable(),
    sleep_hours_average: z.number().finite().min(IMMUNE_SLEEP_MIN).max(IMMUNE_SLEEP_MAX),
    training_strain_level: z.enum(IMMUNE_TRAINING_STRAIN_LEVELS),
    recurrent_upper_respiratory_infections: z.boolean(),
    takes_zinc_vitamin_c: z.boolean(),
    record_id: z.literal(IMMUNE_RECORD_ID),
  })
  .strict();

export type ImmuneSystemObservation = z.infer<typeof ImmuneSystemObservationSchema>;

export const ImmuneSystemResultSchema = ImmuneSystemObservationSchema.extend({
  immune_resilience_score: z.literal('NOT_AVAILABLE'),
  score_reason: z.literal('NO_APPROVED_IMMUNITY_MODEL'),
  resilience_band: z.literal('NOT_AVAILABLE'),
  band_reason: z.literal('NO_APPROVED_RESILIENCE_BAND_MODEL'),
  vitamin_d_context: z.literal('NOT_AVAILABLE'),
  vitamin_d_context_reason: z.literal('NO_APPROVED_VITAMIN_D_MODEL'),
  targeted_priorities: z.literal('NOT_AVAILABLE'),
  priorities_reason: z.literal('NO_APPROVED_PRIORITY_RULE'),
  warnings: z.literal('NOT_AVAILABLE'),
  warnings_reason: z.literal('NO_APPROVED_WARNING_RULE'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
  reference_range: z.null(),
  confidence: z.null(),
  dataQuality: z.literal('not_assessed'),
  claims_suppressed: z.literal(IMMUNE_CLAIMS_SUPPRESSED),
}).strict();

export type ImmuneSystemResult = z.infer<typeof ImmuneSystemResultSchema>;
export const ImmuneSystemDescriptiveResultSchema = ImmuneSystemResultSchema;
export type ImmuneSystemDescriptiveResult = ImmuneSystemResult;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const ImmuneSystemProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('observation'),
    originalUnit: z.literal('ng/mL + hours/night + level + yes/no'),
    measurementMethod: z.string().min(1).max(520),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const ImmuneSystemKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const ImmuneSystemToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const ImmuneSystemOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.073-immune-system-optimizer'),
    toolSlug: z.literal('tool-073-immune-system-optimizer'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: ImmuneSystemDescriptiveResultSchema,
    provenance: ImmuneSystemProvenanceSchema,
    keyFindings: z.array(ImmuneSystemKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: ImmuneSystemToolLinkSchema, nextTool: ImmuneSystemToolLinkSchema }).strict(),
  })
  .strict();

export type ImmuneSystemOutput = z.infer<typeof ImmuneSystemOutputSchema>;
