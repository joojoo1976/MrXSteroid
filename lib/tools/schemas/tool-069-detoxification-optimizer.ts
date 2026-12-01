/**
 * Tool #069 — Detoxification Optimizer
 * Strict contract for a descriptive self-report record.
 *
 * No approved hepatic-support score, detox-burden model, tier,
 * recommendation, warning or clinical decision rule exists.
 * The tool echoes what the user reports and returns explicit N/A elsewhere.
 */
import { z } from 'zod';

export const DETOX_WATER_MIN_L = 0.5;
export const DETOX_WATER_MAX_L = 6;
export const DETOX_FIBER_MIN_G = 5;
export const DETOX_FIBER_MAX_G = 60;
export const DETOX_CRUCIFEROUS_MAX = 21;
export const DETOX_ALCOHOL_MAX = 50;
export const DETOX_RECORD_ID = 'detoxification-observation-record-v1' as const;
export const DETOX_CLAIMS_SUPPRESSED = 15 as const;

export const DetoxificationInputSchema = z
  .object({
    daily_water_liters: z.number().finite().min(DETOX_WATER_MIN_L).max(DETOX_WATER_MAX_L),
    daily_fiber_grams: z.number().finite().min(DETOX_FIBER_MIN_G).max(DETOX_FIBER_MAX_G),
    cruciferous_servings_week: z.number().int().min(0).max(DETOX_CRUCIFEROUS_MAX),
    alcohol_drinks_week: z.number().int().min(0).max(DETOX_ALCOHOL_MAX),
    takes_nac_or_glutathione_support: z.boolean(),
    oral_compounds_present: z.boolean(),
  })
  .strict();

export type DetoxificationInput = z.infer<typeof DetoxificationInputSchema>;

export const DetoxificationObservationSchema = z
  .object({
    daily_water_liters: z.number().finite().min(DETOX_WATER_MIN_L).max(DETOX_WATER_MAX_L),
    daily_fiber_grams: z.number().finite().min(DETOX_FIBER_MIN_G).max(DETOX_FIBER_MAX_G),
    cruciferous_servings_week: z.number().int().min(0).max(DETOX_CRUCIFEROUS_MAX),
    alcohol_drinks_week: z.number().int().min(0).max(DETOX_ALCOHOL_MAX),
    takes_nac_or_glutathione_support: z.boolean(),
    oral_compounds_present: z.boolean(),
    record_id: z.literal(DETOX_RECORD_ID),
  })
  .strict();

export type DetoxificationObservation = z.infer<typeof DetoxificationObservationSchema>;

export const DetoxificationResultSchema = DetoxificationObservationSchema.extend({
  hepatic_support_score: z.literal('NOT_AVAILABLE'),
  hepatic_score_reason: z.literal('NO_APPROVED_HEPATIC_SUPPORT_MODEL'),
  support_tier: z.literal('NOT_AVAILABLE'),
  support_tier_reason: z.literal('NO_APPROVED_SUPPORT_TIER_MODEL'),
  detox_burden: z.literal('NOT_AVAILABLE'),
  detox_burden_reason: z.literal('NO_APPROVED_DETOX_BURDEN_MODEL'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
  recommendations: z.literal('NOT_AVAILABLE'),
  recommendations_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
  clinical_warnings: z.literal('NOT_AVAILABLE'),
  warnings_reason: z.literal('NO_APPROVED_WARNING_RULE'),
  reference_range: z.null(),
  confidence: z.null(),
  dataQuality: z.literal('not_assessed'),
  claims_suppressed: z.literal(DETOX_CLAIMS_SUPPRESSED),
}).strict();

export type DetoxificationResult = z.infer<typeof DetoxificationResultSchema>;

export const DetoxificationDescriptiveResultSchema = DetoxificationResultSchema;
export type DetoxificationDescriptiveResult = DetoxificationResult;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const DetoxificationProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('observation'),
    originalUnit: z.literal('liters + grams + servings + drinks + yes/no'),
    measurementMethod: z.string().min(1).max(320),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const DetoxificationKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const DetoxificationToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const DetoxificationOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.069-detoxification-optimizer'),
    toolSlug: z.literal('tool-069-detoxification-optimizer'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: DetoxificationDescriptiveResultSchema,
    provenance: DetoxificationProvenanceSchema,
    keyFindings: z.array(DetoxificationKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: DetoxificationToolLinkSchema, nextTool: DetoxificationToolLinkSchema }).strict(),
  })
  .strict();

export type DetoxificationOutput = z.infer<typeof DetoxificationOutputSchema>;
