import { describe, expect, it } from 'vitest';
import {
  SYSTEMIC_INFLAMMATION_CLAIMS_SUPPRESSED,
  SYSTEMIC_INFLAMMATION_RECORD_ID,
  SystemicInflammationDescriptiveResultSchema,
  SystemicInflammationInputSchema,
  SystemicInflammationObservationSchema,
  SystemicInflammationOutputSchema,
  SystemicInflammationResultSchema,
} from './tool-072-systemic-inflammation-calculator';

const input = {
  hs_crp_mg_l: 0.8,
  waist_circumference_cm: 85,
  sleep_hours_per_night: 7.5,
  smoker_or_heavy_alcohol: false,
  chronic_joint_pain: false,
};

const result = {
  ...input,
  record_id: SYSTEMIC_INFLAMMATION_RECORD_ID,
  inflammation_risk_score: 'NOT_AVAILABLE' as const,
  inflammation_score_reason: 'NO_APPROVED_INFLAMMATION_MODEL' as const,
  risk_band: 'NOT_AVAILABLE' as const,
  risk_band_reason: 'NO_APPROVED_RISK_BAND_MODEL' as const,
  crp_context: 'NOT_AVAILABLE' as const,
  crp_context_reason: 'NO_APPROVED_CRP_CONTEXT_MODEL' as const,
  key_recommendations: 'NOT_AVAILABLE' as const,
  recommendations_reason: 'NO_APPROVED_RECOMMENDATION' as const,
  warnings: 'NOT_AVAILABLE' as const,
  warnings_reason: 'NO_APPROVED_WARNING_RULE' as const,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL' as const,
  reference_range: null,
  confidence: null,
  dataQuality: 'not_assessed' as const,
  claims_suppressed: SYSTEMIC_INFLAMMATION_CLAIMS_SUPPRESSED,
};

describe('Tool #072 strict schemas', () => {
  it('accepts the required observations with or without hs-CRP', () => {
    expect(SystemicInflammationInputSchema.safeParse(input).success).toBe(true);
    const { hs_crp_mg_l: _omitted, ...withoutCrp } = input;
    expect(SystemicInflammationInputSchema.safeParse(withoutCrp).success).toBe(true);
  });

  it('is strict and rejects retired score, band, context and warning fields', () => {
    for (const retired of [
      { inflammation_risk_score: 10 },
      { risk_band: 'low-inflammatory-burden' },
      { crp_context: 'optimal' },
      { warnings: [] },
      { key_recommendations: 'take curcumin' },
      { esr_mm_h: 12 },
      { raw_engine_result: {} },
    ]) {
      expect(SystemicInflammationInputSchema.safeParse({ ...input, ...retired }).success).toBe(false);
    }
  });

  it('enforces the hs-CRP form bounds when the optional value is present', () => {
    expect(SystemicInflammationInputSchema.safeParse({ ...input, hs_crp_mg_l: 0.1 }).success).toBe(true);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, hs_crp_mg_l: 30 }).success).toBe(true);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, hs_crp_mg_l: 0 }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, hs_crp_mg_l: 30.1 }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, hs_crp_mg_l: -1 }).success).toBe(false);
  });

  it('enforces waist and sleep form bounds', () => {
    expect(SystemicInflammationInputSchema.safeParse({ ...input, waist_circumference_cm: 60 }).success).toBe(true);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, waist_circumference_cm: 150 }).success).toBe(true);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, waist_circumference_cm: 59.9 }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, waist_circumference_cm: 150.1 }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, sleep_hours_per_night: 3 }).success).toBe(true);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, sleep_hours_per_night: 12 }).success).toBe(true);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, sleep_hours_per_night: 2.9 }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, sleep_hours_per_night: 12.1 }).success).toBe(false);
  });

  it('requires booleans and rejects NaN, infinities and numeric strings', () => {
    expect(SystemicInflammationInputSchema.safeParse({ ...input, smoker_or_heavy_alcohol: 'no' }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, chronic_joint_pain: 1 }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, waist_circumference_cm: Number.NaN }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, waist_circumference_cm: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(SystemicInflammationInputSchema.safeParse({ ...input, hs_crp_mg_l: '0.8' }).success).toBe(false);
  });

  it('represents an untested hs-CRP as null in the observation, never zero', () => {
    const { hs_crp_mg_l: _omitted, ...withoutCrp } = input;
    expect(SystemicInflammationObservationSchema.safeParse({ ...withoutCrp, hs_crp_mg_l: null, record_id: SYSTEMIC_INFLAMMATION_RECORD_ID }).success).toBe(true);
    expect(SystemicInflammationObservationSchema.safeParse({ ...withoutCrp, hs_crp_mg_l: 0, record_id: SYSTEMIC_INFLAMMATION_RECORD_ID }).success).toBe(false);
  });

  it('accepts the complete descriptive result', () => {
    expect(SystemicInflammationResultSchema.safeParse(result).success).toBe(true);
    expect(SystemicInflammationDescriptiveResultSchema.safeParse(result).success).toBe(true);
  });

  it('rejects a numeric score, band or CRP interpretation in the result', () => {
    for (const injected of [
      { inflammation_risk_score: 10 },
      { risk_band: 'low-inflammatory-burden' },
      { crp_context: 'optimal' },
      { warnings: ['hs_crp_over_3_high_systemic_inflammatory_state'] },
      { inflammation_risk_score: 'NOT_AVAILABLE', extra: true },
    ]) {
      expect(SystemicInflammationResultSchema.safeParse({ ...result, ...injected }).success).toBe(false);
    }
  });

  it('requires null reference range and confidence and locks data quality', () => {
    expect(SystemicInflammationResultSchema.safeParse({ ...result, reference_range: '<1.0' }).success).toBe(false);
    expect(SystemicInflammationResultSchema.safeParse({ ...result, confidence: 0.9 }).success).toBe(false);
    expect(SystemicInflammationResultSchema.safeParse({ ...result, dataQuality: 'validated' }).success).toBe(false);
    expect(SystemicInflammationResultSchema.safeParse({ ...result, claims_suppressed: 14 }).success).toBe(false);
  });

  it('keeps the canonical envelope strict', () => {
    expect(SystemicInflammationOutputSchema.safeParse({ toolId: 'mrx.tool.072-systemic-inflammation-calculator' }).success).toBe(false);
    expect(SystemicInflammationOutputSchema.safeParse({ result, extra: true }).success).toBe(false);
  });
});
