/**
 * Tool #070 — Oxidative Stress Calculator
 * Strict contract for a descriptive self-report record.
 *
 * No approved oxidative-stress score, burden tier, redox-balance model,
 * recommendation, warning or clinical decision rule exists.
 * The tool echoes what the user reports and returns explicit N/A elsewhere.
 */
import { z } from 'zod';

export const OXIDATIVE_SLEEP_MIN_H = 3;
export const OXIDATIVE_SLEEP_MAX_H = 12;
export const OXIDATIVE_TRAINING_MIN_H = 0;
export const OXIDATIVE_TRAINING_MAX_H = 25;
export const OXIDATIVE_ANDROGEN_MAX_MG = 3000;
export const OXIDATIVE_ANTIOXIDANT_MAX_SERVINGS = 12;
export const OXIDATIVE_RECORD_ID = 'oxidative-stress-observation-record-v1' as const;
export const OXIDATIVE_CLAIMS_SUPPRESSED = 15 as const;

export const OxidativeStressInputSchema = z
  .object({
    sleep_hours_night: z.number().finite().min(OXIDATIVE_SLEEP_MIN_H).max(OXIDATIVE_SLEEP_MAX_H),
    hard_training_hours_week: z.number().finite().min(OXIDATIVE_TRAINING_MIN_H).max(OXIDATIVE_TRAINING_MAX_H),
    androgen_dose_mg_week: z.number().finite().min(0).max(OXIDATIVE_ANDROGEN_MAX_MG),
    antioxidant_rich_servings_day: z.number().finite().min(0).max(OXIDATIVE_ANTIOXIDANT_MAX_SERVINGS),
    smoker_or_vaper: z.boolean(),
    high_sugar_ultraprocessed_diet: z.boolean(),
  })
  .strict();

export type OxidativeStressInput = z.infer<typeof OxidativeStressInputSchema>;

export const OxidativeStressObservationSchema = z
  .object({
    sleep_hours_night: z.number().finite().min(OXIDATIVE_SLEEP_MIN_H).max(OXIDATIVE_SLEEP_MAX_H),
    hard_training_hours_week: z.number().finite().min(OXIDATIVE_TRAINING_MIN_H).max(OXIDATIVE_TRAINING_MAX_H),
    androgen_dose_mg_week: z.number().finite().min(0).max(OXIDATIVE_ANDROGEN_MAX_MG),
    antioxidant_rich_servings_day: z.number().finite().min(0).max(OXIDATIVE_ANTIOXIDANT_MAX_SERVINGS),
    smoker_or_vaper: z.boolean(),
    high_sugar_ultraprocessed_diet: z.boolean(),
    record_id: z.literal(OXIDATIVE_RECORD_ID),
  })
  .strict();

export type OxidativeStressObservation = z.infer<typeof OxidativeStressObservationSchema>;

export const OxidativeStressResultSchema = OxidativeStressObservationSchema.extend({
  oxidative_burden_score: z.literal('NOT_AVAILABLE'),
  oxidative_score_reason: z.literal('NO_APPROVED_OXIDATIVE_STRESS_MODEL'),
  burden_tier: z.literal('NOT_AVAILABLE'),
  burden_tier_reason: z.literal('NO_APPROVED_BURDEN_TIER_MODEL'),
  redox_balance_assessment: z.literal('NOT_AVAILABLE'),
  redox_reason: z.literal('NO_APPROVED_REDOX_MODEL'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
  recommendations: z.literal('NOT_AVAILABLE'),
  recommendations_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
  clinical_warnings: z.literal('NOT_AVAILABLE'),
  warnings_reason: z.literal('NO_APPROVED_WARNING_RULE'),
  reference_range: z.null(),
  confidence: z.null(),
  dataQuality: z.literal('not_assessed'),
  claims_suppressed: z.literal(OXIDATIVE_CLAIMS_SUPPRESSED),
}).strict();

export type OxidativeStressResult = z.infer<typeof OxidativeStressResultSchema>;

export const OxidativeStressDescriptiveResultSchema = OxidativeStressResultSchema;
export type OxidativeStressDescriptiveResult = OxidativeStressResult;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const OxidativeStressProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('observation'),
    originalUnit: z.literal('hours + mg/week + servings/day + yes/no'),
    measurementMethod: z.string().min(1).max(360),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const OxidativeStressKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const OxidativeStressToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const OxidativeStressOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.070-oxidative-stress-calculator'),
    toolSlug: z.literal('tool-070-oxidative-stress-calculator'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: OxidativeStressDescriptiveResultSchema,
    provenance: OxidativeStressProvenanceSchema,
    keyFindings: z.array(OxidativeStressKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: OxidativeStressToolLinkSchema, nextTool: OxidativeStressToolLinkSchema }).strict(),
  })
  .strict();

export type OxidativeStressOutput = z.infer<typeof OxidativeStressOutputSchema>;
