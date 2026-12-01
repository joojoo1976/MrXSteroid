import { describe, expect, it } from 'vitest';
import {
  AromatizationInputSchema,
  TestosteroneExposureInputSchema,
  TestosteroneExposureDescriptiveResultSchema,
  TestosteroneExposureOutputSchema,
} from './tool-065-aromatase-conversion-calculator';

const valid = { testosterone_mg_per_dose: 200, doses_per_week: 3 };

describe('tool-065 strict schema', () => {
  it('accepts the two exposure fields', () => {
    expect(TestosteroneExposureInputSchema.safeParse(valid).success).toBe(true);
    expect(AromatizationInputSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects the retired body-fat field', () => {
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, body_fat_pct: 15 }).success).toBe(false);
  });

  it('rejects the retired aromatase-inhibitor field', () => {
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, aromatase_inhibitor: 'anastrozole_1mg' }).success).toBe(false);
  });

  it('rejects an unknown age or hormone field', () => {
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, age: 30 }).success).toBe(false);
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, e2_pg_ml: 45 }).success).toBe(false);
  });

  it('enforces dose bounds', () => {
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, testosterone_mg_per_dose: 0.5 }).success).toBe(false);
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, testosterone_mg_per_dose: 501 }).success).toBe(false);
  });

  it('enforces frequency bounds', () => {
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, doses_per_week: 0 }).success).toBe(false);
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, doses_per_week: 15 }).success).toBe(false);
  });

  it('rejects Infinity and missing fields', () => {
    expect(TestosteroneExposureInputSchema.safeParse({ ...valid, doses_per_week: Infinity }).success).toBe(false);
    expect(TestosteroneExposureInputSchema.safeParse({ testosterone_mg_per_dose: 200 }).success).toBe(false);
  });

  it('accepts a descriptive result with null E2 and no reference range', () => {
    const parsed = TestosteroneExposureDescriptiveResultSchema.safeParse({
      ...valid,
      weekly_testosterone_mg: 600,
      daily_average_testosterone_mg: 85.7,
      formula_id: 'descriptive-weekly-exposure-v1',
      constants_id: 'none',
      clinical_assessment: 'NOT_AVAILABLE',
      clinical_reason: 'NO_APPROVED_AROMATIZATION_MODEL',
      e2_estimate: null,
      e2_reason: 'NO_APPROVED_E2_MODEL',
      aromatization_rate: 'NOT_AVAILABLE',
      rate_reason: 'NO_APPROVED_AROMATIZATION_MODEL',
      e2_band: 'NOT_AVAILABLE',
      band_reason: 'NO_APPROVED_E2_BAND',
      ai_effect: 'NOT_AVAILABLE',
      ai_reason: 'NO_APPROVED_AI_MODEL',
      body_fat_effect: 'NOT_AVAILABLE',
      body_fat_reason: 'NO_APPROVED_BODY_FAT_MODEL',
      individual_prediction: 'NOT_AVAILABLE',
      prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL',
      recommendation: 'NOT_AVAILABLE',
      recommendation_reason: 'NO_APPROVED_RECOMMENDATION',
      reference_range: null,
      claims_suppressed: 16,
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects a numeric E2, a band or a reference range', () => {
    const base = {
      ...valid,
      weekly_testosterone_mg: 600,
      daily_average_testosterone_mg: 85.7,
      formula_id: 'descriptive-weekly-exposure-v1',
      constants_id: 'none',
      clinical_assessment: 'NOT_AVAILABLE',
      clinical_reason: 'NO_APPROVED_AROMATIZATION_MODEL',
      e2_estimate: 45,
      e2_reason: 'NO_APPROVED_E2_MODEL',
      aromatization_rate: 'NOT_AVAILABLE',
      rate_reason: 'NO_APPROVED_AROMATIZATION_MODEL',
      e2_band: 'normal-range',
      band_reason: 'NO_APPROVED_E2_BAND',
      ai_effect: 'NOT_AVAILABLE',
      ai_reason: 'NO_APPROVED_AI_MODEL',
      body_fat_effect: 'NOT_AVAILABLE',
      body_fat_reason: 'NO_APPROVED_BODY_FAT_MODEL',
      individual_prediction: 'NOT_AVAILABLE',
      prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL',
      recommendation: 'NOT_AVAILABLE',
      recommendation_reason: 'NO_APPROVED_RECOMMENDATION',
      reference_range: { low: 20, high: 75 },
      claims_suppressed: 16,
    };
    expect(TestosteroneExposureDescriptiveResultSchema.safeParse(base).success).toBe(false);
  });

  it('pins the canonical output identity', () => {
    expect(TestosteroneExposureOutputSchema.shape.toolId.value).toBe('mrx.tool.065-aromatase-conversion-calculator');
    expect(TestosteroneExposureOutputSchema.shape.result).toBeDefined();
  });
});
