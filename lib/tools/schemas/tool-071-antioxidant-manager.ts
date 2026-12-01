/**
 * Tool #071 — Antioxidant Manager
 * Strict contract for a descriptive self-report record.
 *
 * No approved antioxidant-defense score, tier, recommendation, warning or
 * clinical decision rule exists. The tool echoes the five reported entries
 * and returns explicit N/A elsewhere.
 */
import { z } from 'zod';

export const ANTIOXIDANT_FRUIT_VEG_MIN = 0;
export const ANTIOXIDANT_FRUIT_VEG_MAX = 15;
export const ANTIOXIDANT_RECORD_ID = 'antioxidant-intake-observation-record-v1' as const;
export const ANTIOXIDANT_CLAIMS_SUPPRESSED = 15 as const;

export const AntioxidantInputSchema = z
  .object({
    daily_fruit_veg_servings: z.number().finite().min(ANTIOXIDANT_FRUIT_VEG_MIN).max(ANTIOXIDANT_FRUIT_VEG_MAX),
    takes_coq10: z.boolean(),
    takes_vitamin_c_e: z.boolean(),
    takes_zinc_selenium: z.boolean(),
    high_oxidative_lifestyle: z.boolean(),
  })
  .strict();

export type AntioxidantInput = z.infer<typeof AntioxidantInputSchema>;

export const AntioxidantObservationSchema = z
  .object({
    daily_fruit_veg_servings: z.number().finite().min(ANTIOXIDANT_FRUIT_VEG_MIN).max(ANTIOXIDANT_FRUIT_VEG_MAX),
    takes_coq10: z.boolean(),
    takes_vitamin_c_e: z.boolean(),
    takes_zinc_selenium: z.boolean(),
    high_oxidative_lifestyle: z.boolean(),
    record_id: z.literal(ANTIOXIDANT_RECORD_ID),
  })
  .strict();

export type AntioxidantObservation = z.infer<typeof AntioxidantObservationSchema>;

export const AntioxidantResultSchema = AntioxidantObservationSchema.extend({
  antioxidant_defense_score: z.literal('NOT_AVAILABLE'),
  antioxidant_score_reason: z.literal('NO_APPROVED_ANTIOXIDANT_MODEL'),
  defense_tier: z.literal('NOT_AVAILABLE'),
  defense_tier_reason: z.literal('NO_APPROVED_DEFENSE_TIER_MODEL'),
  key_recommendations: z.literal('NOT_AVAILABLE'),
  recommendations_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
  warnings: z.literal('NOT_AVAILABLE'),
  warnings_reason: z.literal('NO_APPROVED_WARNING_RULE'),
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_CLINICAL_MODEL'),
  reference_range: z.null(),
  confidence: z.null(),
  dataQuality: z.literal('not_assessed'),
  claims_suppressed: z.literal(ANTIOXIDANT_CLAIMS_SUPPRESSED),
}).strict();

export type AntioxidantResult = z.infer<typeof AntioxidantResultSchema>;

export const AntioxidantDescriptiveResultSchema = AntioxidantResultSchema;
export type AntioxidantDescriptiveResult = AntioxidantResult;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const AntioxidantProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('observation'),
    originalUnit: z.literal('servings/day + yes/no'),
    measurementMethod: z.string().min(1).max(360),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const AntioxidantKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const AntioxidantToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const AntioxidantOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.071-antioxidant-manager'),
    toolSlug: z.literal('tool-071-antioxidant-manager'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: AntioxidantDescriptiveResultSchema,
    provenance: AntioxidantProvenanceSchema,
    keyFindings: z.array(AntioxidantKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: AntioxidantToolLinkSchema, nextTool: AntioxidantToolLinkSchema }).strict(),
  })
  .strict();

export type AntioxidantOutput = z.infer<typeof AntioxidantOutputSchema>;
