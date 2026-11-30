/**
 * Tool #064 — Sperm Production Optimizer
 * Strict input/result/output contract for a descriptive cycle-free timeline only.
 *
 * There is no approved spermatogenesis, fertility or recovery model. The tool
 * never assigns a recovery score, fertility status, stage, HCG/age/sleep/training
 * effect, recommendation, reference range, confidence score or individual prediction.
 */
import { z } from 'zod';

export const MONTHS_MIN = 0;
export const MONTHS_MAX = 36;
export const SLEEP_MIN_HOURS = 0;
export const SLEEP_MAX_HOURS = 14;

export const SpermTimelineInputSchema = z
  .object({
    months_since_last_cycle: z.number().finite().min(MONTHS_MIN).max(MONTHS_MAX),
    reported_sleep_hours: z.number().finite().min(SLEEP_MIN_HOURS).max(SLEEP_MAX_HOURS).nullable(),
  })
  .strict();

export type SpermTimelineInput = z.infer<typeof SpermTimelineInputSchema>;

/** Backward-compatible aliases; the old age, HCG and training fields are absent. */
export const SpermProductionInputSchema = SpermTimelineInputSchema;
export type SpermProductionInput = SpermTimelineInput;

export const SpermTimelineResultSchema = z
  .object({
    months_since_last_cycle: z.number().finite().min(MONTHS_MIN).max(MONTHS_MAX),
    cycle_weeks: z.number().finite().min(0).max(157),
    completed_12_week_blocks: z.number().int().min(0).max(14),
    weeks_into_current_block: z.number().finite().min(0).max(12),
    reported_sleep_hours: z.number().finite().min(SLEEP_MIN_HOURS).max(SLEEP_MAX_HOURS).nullable(),
    sleep_context_status: z.enum(['NOT_PROVIDED', 'SELF_REPORTED_NOT_CLINICALLY_ASSESSED']),
    formula_id: z.literal('descriptive-cycle-free-timeline-v1'),
    constants_id: z.literal('none'),
  })
  .strict();

export type SpermTimelineResult = z.infer<typeof SpermTimelineResultSchema>;
export const SpermProductionResultSchema = SpermTimelineResultSchema;
export type SpermProductionResult = SpermTimelineResult;

export const SpermTimelineDescriptiveResultSchema = SpermTimelineResultSchema.extend({
  clinical_assessment: z.literal('NOT_AVAILABLE'),
  clinical_reason: z.literal('NO_APPROVED_SPERM_PRODUCTION_MODEL'),
  recovery_score: z.null(),
  recovery_reason: z.literal('NO_APPROVED_RECOVERY_MODEL'),
  fertility_status: z.literal('NOT_AVAILABLE'),
  fertility_reason: z.literal('NO_APPROVED_FERTILITY_MODEL'),
  spermatogenesis_stage: z.literal('NOT_AVAILABLE'),
  stage_reason: z.literal('NO_APPROVED_SPERMATOGENESIS_MODEL'),
  hcg_effect: z.literal('NOT_AVAILABLE'),
  hcg_reason: z.literal('NO_APPROVED_HCG_MODEL'),
  age_effect: z.literal('NOT_AVAILABLE'),
  age_reason: z.literal('NO_APPROVED_AGE_MODEL'),
  sleep_effect: z.literal('NOT_AVAILABLE'),
  sleep_reason: z.literal('NO_APPROVED_SLEEP_MODEL'),
  training_effect: z.literal('NOT_AVAILABLE'),
  training_reason: z.literal('NO_APPROVED_TRAINING_MODEL'),
  individual_prediction: z.literal('NOT_AVAILABLE'),
  prediction_reason: z.literal('NO_APPROVED_INDIVIDUAL_MODEL'),
  recommendation: z.literal('NOT_AVAILABLE'),
  recommendation_reason: z.literal('NO_APPROVED_RECOMMENDATION'),
  reference_range: z.null(),
  claims_suppressed: z.literal(16),
}).strict();

export type SpermTimelineDescriptiveResult = z.infer<typeof SpermTimelineDescriptiveResultSchema>;
export const SpermProductionDescriptiveResultSchema = SpermTimelineDescriptiveResultSchema;
export type SpermProductionDescriptiveResult = SpermTimelineDescriptiveResult;

const IsoTimestampSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)), { message: 'must be an ISO-8601 timestamp' });

export const SpermTimelineProvenanceSchema = z
  .object({
    source: z.literal('manual'),
    recordedAt: IsoTimestampSchema,
    timezone: z.string().min(1).max(64),
    unit: z.literal('months'),
    originalUnit: z.literal('months'),
    measurementMethod: z.string().min(1).max(240),
    confidence: z.null(),
    dataQuality: z.literal('not_assessed'),
  })
  .strict();

export const SpermTimelineKeyFindingSchema = z
  .object({
    code: z.string().min(1).max(64),
    labelAr: z.string().min(1).max(160),
    labelEn: z.string().min(1).max(160),
    value: z.union([z.string().max(160), z.number().finite()]),
    severity: z.enum(['info', 'monitor', 'important']),
  })
  .strict();

export const SpermTimelineToolLinkSchema = z
  .object({
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  })
  .strict();

export const SpermTimelineOutputSchema = z
  .object({
    toolId: z.literal('mrx.tool.064-sperm-production-optimizer'),
    toolSlug: z.literal('tool-064-sperm-production-optimizer'),
    calculatedAt: IsoTimestampSchema,
    locale: z.enum(['ar', 'en']),
    unitSystem: z.enum(['metric', 'imperial']),
    accessTier: z.literal('free'),
    snapshotType: z.enum(['draft', 'submitted_snapshot', 'dashboard_projection']),
    result: SpermTimelineDescriptiveResultSchema,
    provenance: SpermTimelineProvenanceSchema,
    keyFindings: z.array(SpermTimelineKeyFindingSchema).min(1).max(12),
    seoLinks: z.object({ prevTool: SpermTimelineToolLinkSchema, nextTool: SpermTimelineToolLinkSchema }).strict(),
  })
  .strict();

export type SpermTimelineOutput = z.infer<typeof SpermTimelineOutputSchema>;
