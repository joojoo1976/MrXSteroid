import { describe, expect, it } from 'vitest';
import {
  IMMUNE_CLAIMS_SUPPRESSED,
  IMMUNE_RECORD_ID,
  ImmuneSystemDescriptiveResultSchema,
  ImmuneSystemInputSchema,
  ImmuneSystemObservationSchema,
  ImmuneSystemOutputSchema,
  ImmuneSystemResultSchema,
} from './tool-073-immune-system-optimizer';

const input = {
  vitamin_d_ng_ml: 45,
  sleep_hours_average: 7.5,
  training_strain_level: 'hard' as const,
  recurrent_upper_respiratory_infections: false,
  takes_zinc_vitamin_c: true,
};

const result = {
  ...input,
  record_id: IMMUNE_RECORD_ID,
  immune_resilience_score: 'NOT_AVAILABLE' as const,
  score_reason: 'NO_APPROVED_IMMUNITY_MODEL' as const,
  resilience_band: 'NOT_AVAILABLE' as const,
  band_reason: 'NO_APPROVED_RESILIENCE_BAND_MODEL' as const,
  vitamin_d_context: 'NOT_AVAILABLE' as const,
  vitamin_d_context_reason: 'NO_APPROVED_VITAMIN_D_MODEL' as const,
  targeted_priorities: 'NOT_AVAILABLE' as const,
  priorities_reason: 'NO_APPROVED_PRIORITY_RULE' as const,
  warnings: 'NOT_AVAILABLE' as const,
  warnings_reason: 'NO_APPROVED_WARNING_RULE' as const,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL' as const,
  reference_range: null,
  confidence: null,
  dataQuality: 'not_assessed' as const,
  claims_suppressed: IMMUNE_CLAIMS_SUPPRESSED,
};

describe('Tool #073 strict schemas', () => {
  it('accepts the required observations with or without vitamin D', () => {
    expect(ImmuneSystemInputSchema.safeParse(input).success).toBe(true);
    const { vitamin_d_ng_ml: _omitted, ...withoutVitaminD } = input;
    expect(ImmuneSystemInputSchema.safeParse(withoutVitaminD).success).toBe(true);
  });

  it('is strict and rejects retired score, band, priority and warning fields', () => {
    for (const retired of [
      { immune_resilience_score: 80 },
      { resilience_band: 'robust-resilience' },
      { targeted_priorities: ['optimize_serum_vitamin_d_levels'] },
      { warnings: ['educational_immune_resilience_assessment'] },
      { clinical_assessment: 'robust' },
      { raw_engine_result: {} },
    ]) {
      expect(ImmuneSystemInputSchema.safeParse({ ...input, ...retired }).success).toBe(false);
    }
  });

  it('enforces the vitamin D form bounds when the optional value is present', () => {
    expect(ImmuneSystemInputSchema.safeParse({ ...input, vitamin_d_ng_ml: 1 }).success).toBe(true);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, vitamin_d_ng_ml: 150 }).success).toBe(true);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, vitamin_d_ng_ml: 0 }).success).toBe(false);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, vitamin_d_ng_ml: 150.1 }).success).toBe(false);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, vitamin_d_ng_ml: -1 }).success).toBe(false);
  });

  it('enforces the sleep form bounds', () => {
    expect(ImmuneSystemInputSchema.safeParse({ ...input, sleep_hours_average: 3 }).success).toBe(true);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, sleep_hours_average: 12 }).success).toBe(true);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, sleep_hours_average: 2.9 }).success).toBe(false);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, sleep_hours_average: 12.1 }).success).toBe(false);
  });

  it('restricts training strain to the three self-report categories', () => {
    for (const level of ['light-moderate', 'hard', 'extreme-overreaching']) {
      expect(ImmuneSystemInputSchema.safeParse({ ...input, training_strain_level: level }).success).toBe(true);
    }
    expect(ImmuneSystemInputSchema.safeParse({ ...input, training_strain_level: 'moderate' }).success).toBe(false);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, training_strain_level: 3 }).success).toBe(false);
  });

  it('requires booleans and rejects NaN, infinities and numeric strings', () => {
    expect(ImmuneSystemInputSchema.safeParse({ ...input, takes_zinc_vitamin_c: 'yes' }).success).toBe(false);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, recurrent_upper_respiratory_infections: 1 }).success).toBe(false);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, sleep_hours_average: Number.NaN }).success).toBe(false);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, sleep_hours_average: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(ImmuneSystemInputSchema.safeParse({ ...input, vitamin_d_ng_ml: '45' }).success).toBe(false);
  });

  it('represents an untested vitamin D as null in the observation, never zero', () => {
    const { vitamin_d_ng_ml: _omitted, ...withoutVitaminD } = input;
    expect(ImmuneSystemObservationSchema.safeParse({ ...withoutVitaminD, vitamin_d_ng_ml: null, record_id: IMMUNE_RECORD_ID }).success).toBe(true);
    expect(ImmuneSystemObservationSchema.safeParse({ ...withoutVitaminD, vitamin_d_ng_ml: 0, record_id: IMMUNE_RECORD_ID }).success).toBe(false);
  });

  it('accepts the complete descriptive result', () => {
    expect(ImmuneSystemResultSchema.safeParse(result).success).toBe(true);
    expect(ImmuneSystemDescriptiveResultSchema.safeParse(result).success).toBe(true);
  });

  it('rejects a numeric score, band, vitamin D context or priority in the result', () => {
    for (const injected of [
      { immune_resilience_score: 80 },
      { resilience_band: 'robust-resilience' },
      { vitamin_d_context: 'optimal' },
      { targeted_priorities: ['deload'] },
      { warnings: ['extreme_overreaching_creates_transient_immunosuppressive_window'] },
      { immune_resilience_score: 'NOT_AVAILABLE', extra: true },
    ]) {
      expect(ImmuneSystemResultSchema.safeParse({ ...result, ...injected }).success).toBe(false);
    }
  });

  it('requires null reference range and confidence and locks data quality', () => {
    expect(ImmuneSystemResultSchema.safeParse({ ...result, reference_range: '40-70' }).success).toBe(false);
    expect(ImmuneSystemResultSchema.safeParse({ ...result, confidence: 0.8 }).success).toBe(false);
    expect(ImmuneSystemResultSchema.safeParse({ ...result, dataQuality: 'validated' }).success).toBe(false);
    expect(ImmuneSystemResultSchema.safeParse({ ...result, claims_suppressed: 15 }).success).toBe(false);
  });

  it('keeps the canonical envelope strict', () => {
    expect(ImmuneSystemOutputSchema.safeParse({ toolId: 'mrx.tool.073-immune-system-optimizer' }).success).toBe(false);
    expect(ImmuneSystemOutputSchema.safeParse({ result, extra: true }).success).toBe(false);
  });
});
