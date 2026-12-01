import { describe, it, expect } from 'vitest';
import {
  SpermTimelineDescriptiveResultSchema,
  SpermTimelineInputSchema,
  SpermTimelineOutputSchema,
  SpermTimelineResultSchema,
} from './tool-064-sperm-production-optimizer';

const descriptive = {
  months_since_last_cycle: 6,
  cycle_weeks: 26.1,
  completed_12_week_blocks: 2,
  weeks_into_current_block: 2.1,
  reported_sleep_hours: null,
  sleep_context_status: 'NOT_PROVIDED' as const,
  formula_id: 'descriptive-cycle-free-timeline-v1' as const,
  constants_id: 'none' as const,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_SPERM_PRODUCTION_MODEL' as const,
  recovery_score: null,
  recovery_reason: 'NO_APPROVED_RECOVERY_MODEL' as const,
  fertility_status: 'NOT_AVAILABLE' as const,
  fertility_reason: 'NO_APPROVED_FERTILITY_MODEL' as const,
  spermatogenesis_stage: 'NOT_AVAILABLE' as const,
  stage_reason: 'NO_APPROVED_SPERMATOGENESIS_MODEL' as const,
  hcg_effect: 'NOT_AVAILABLE' as const,
  hcg_reason: 'NO_APPROVED_HCG_MODEL' as const,
  age_effect: 'NOT_AVAILABLE' as const,
  age_reason: 'NO_APPROVED_AGE_MODEL' as const,
  sleep_effect: 'NOT_AVAILABLE' as const,
  sleep_reason: 'NO_APPROVED_SLEEP_MODEL' as const,
  training_effect: 'NOT_AVAILABLE' as const,
  training_reason: 'NO_APPROVED_TRAINING_MODEL' as const,
  individual_prediction: 'NOT_AVAILABLE' as const,
  prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL' as const,
  recommendation: 'NOT_AVAILABLE' as const,
  recommendation_reason: 'NO_APPROVED_RECOMMENDATION' as const,
  reference_range: null,
  claims_suppressed: 16 as const,
};

describe('tool-064 strict schema', () => {
  it('accepts months and null sleep', () => {
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: 6, reported_sleep_hours: null }).success).toBe(true);
  });

  it('accepts optional sleep hours', () => {
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: 6, reported_sleep_hours: 7 }).success).toBe(true);
  });

  it('rejects the retired age, HCG and training fields', () => {
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: 6, reported_sleep_hours: null, age: 30 }).success).toBe(false);
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: 6, reported_sleep_hours: null, hcg_used: true }).success).toBe(false);
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: 6, reported_sleep_hours: null, weekly_training_hours: 4 }).success).toBe(false);
  });

  it('rejects out-of-range months and sleep', () => {
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: -1, reported_sleep_hours: null }).success).toBe(false);
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: 36.1, reported_sleep_hours: null }).success).toBe(false);
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: 6, reported_sleep_hours: 14.5 }).success).toBe(false);
  });

  it('rejects non-finite and missing values', () => {
    expect(SpermTimelineInputSchema.safeParse({ months_since_last_cycle: Number.POSITIVE_INFINITY, reported_sleep_hours: null }).success).toBe(false);
    expect(SpermTimelineInputSchema.safeParse({ reported_sleep_hours: null }).success).toBe(false);
  });

  it('accepts a valid descriptive engine result', () => {
    const { clinical_assessment, clinical_reason, recovery_score, recovery_reason, fertility_status, fertility_reason, spermatogenesis_stage, stage_reason, hcg_effect, hcg_reason, age_effect, age_reason, sleep_effect, sleep_reason, training_effect, training_reason, individual_prediction, prediction_reason, recommendation, recommendation_reason, reference_range, claims_suppressed, ...engine } = descriptive;
    expect(SpermTimelineResultSchema.safeParse(engine).success).toBe(true);
  });

  it('rejects a recovery score in the engine result', () => {
    const { clinical_assessment, clinical_reason, recovery_score, recovery_reason, fertility_status, fertility_reason, spermatogenesis_stage, stage_reason, hcg_effect, hcg_reason, age_effect, age_reason, sleep_effect, sleep_reason, training_effect, training_reason, individual_prediction, prediction_reason, recommendation, recommendation_reason, reference_range, claims_suppressed, ...engine } = descriptive;
    expect(SpermTimelineResultSchema.safeParse({ ...engine, recovery_score: 85 }).success).toBe(false);
  });

  it('accepts the full descriptive N/A extension', () => {
    expect(SpermTimelineDescriptiveResultSchema.safeParse(descriptive).success).toBe(true);
  });

  it('rejects a non-null recovery score or reference range', () => {
    expect(SpermTimelineDescriptiveResultSchema.safeParse({ ...descriptive, recovery_score: 85 }).success).toBe(false);
    expect(SpermTimelineDescriptiveResultSchema.safeParse({ ...descriptive, reference_range: { low: 0, high: 100 } }).success).toBe(false);
  });

  it('exports a strict output schema with 064 identity', () => {
    expect(SpermTimelineOutputSchema.shape.toolId.value).toBe('mrx.tool.064-sperm-production-optimizer');
    expect(SpermTimelineOutputSchema.shape.toolSlug.value).toBe('tool-064-sperm-production-optimizer');
  });
});
