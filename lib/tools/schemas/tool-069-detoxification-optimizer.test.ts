import { describe, expect, it } from 'vitest';
import {
  DETOX_CLAIMS_SUPPRESSED,
  DetoxificationDescriptiveResultSchema,
  DetoxificationInputSchema,
  DetoxificationObservationSchema,
  DetoxificationOutputSchema,
} from './tool-069-detoxification-optimizer';

const validInput = {
  daily_water_liters: 3.5,
  daily_fiber_grams: 35,
  cruciferous_servings_week: 6,
  alcohol_drinks_week: 0,
  takes_nac_or_glutathione_support: true,
  oral_compounds_present: false,
};

const observation = { ...validInput, record_id: 'detoxification-observation-record-v1' as const };

const descriptive = {
  ...observation,
  hepatic_support_score: 'NOT_AVAILABLE' as const,
  hepatic_score_reason: 'NO_APPROVED_HEPATIC_SUPPORT_MODEL' as const,
  support_tier: 'NOT_AVAILABLE' as const,
  support_tier_reason: 'NO_APPROVED_SUPPORT_TIER_MODEL' as const,
  detox_burden: 'NOT_AVAILABLE' as const,
  detox_burden_reason: 'NO_APPROVED_DETOX_BURDEN_MODEL' as const,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL' as const,
  recommendations: 'NOT_AVAILABLE' as const,
  recommendations_reason: 'NO_APPROVED_RECOMMENDATION' as const,
  clinical_warnings: 'NOT_AVAILABLE' as const,
  warnings_reason: 'NO_APPROVED_WARNING_RULE' as const,
  reference_range: null,
  confidence: null,
  dataQuality: 'not_assessed' as const,
  claims_suppressed: 15 as const,
};

describe('tool-069 strict schema', () => {
  it('accepts the strict self-report input at every numeric boundary', () => {
    expect(DetoxificationInputSchema.safeParse(validInput).success).toBe(true);
    expect(DetoxificationInputSchema.safeParse({ ...validInput, daily_water_liters: 0.5 }).success).toBe(true);
    expect(DetoxificationInputSchema.safeParse({ ...validInput, daily_water_liters: 6 }).success).toBe(true);
    expect(DetoxificationInputSchema.safeParse({ ...validInput, daily_fiber_grams: 5 }).success).toBe(true);
    expect(DetoxificationInputSchema.safeParse({ ...validInput, daily_fiber_grams: 60 }).success).toBe(true);
    expect(DetoxificationInputSchema.safeParse({ ...validInput, cruciferous_servings_week: 0 }).success).toBe(true);
    expect(DetoxificationInputSchema.safeParse({ ...validInput, alcohol_drinks_week: 50 }).success).toBe(true);
  });

  it('rejects missing, retired or extra fields', () => {
    expect(DetoxificationInputSchema.safeParse({ daily_water_liters: 3 }).success).toBe(false);
    for (const extra of [
      { hepatic_support_score: 90 },
      { support_tier: 'optimal-support' },
      { detox_burden: 20 },
      { recommendations: ['increase_hydration_3l'] },
      { clinical_warnings: ['zero_alcohol_mandate'] },
      { confidence: 0.8 },
    ]) {
      expect(DetoxificationInputSchema.safeParse({ ...validInput, ...extra }).success).toBe(false);
    }
  });

  it('rejects out-of-range, fractional-count and non-finite values', () => {
    for (const bad of [
      { daily_water_liters: 0.4 },
      { daily_water_liters: 6.1 },
      { daily_fiber_grams: 4 },
      { daily_fiber_grams: 61 },
      { cruciferous_servings_week: -1 },
      { cruciferous_servings_week: 22 },
      { cruciferous_servings_week: 2.5 },
      { alcohol_drinks_week: -1 },
      { alcohol_drinks_week: 51 },
      { alcohol_drinks_week: 1.5 },
      { daily_water_liters: Number.NaN },
    ]) {
      expect(DetoxificationInputSchema.safeParse({ ...validInput, ...bad }).success).toBe(false);
    }
  });

  it('accepts the strict observation with the fixed record id', () => {
    expect(DetoxificationObservationSchema.safeParse(observation).success).toBe(true);
    expect(DetoxificationObservationSchema.safeParse({ ...observation, record_id: 'legacy' }).success).toBe(false);
  });

  it('accepts the descriptive result only with every clinical field unavailable', () => {
    expect(DetoxificationDescriptiveResultSchema.safeParse(descriptive).success).toBe(true);
    expect(DetoxificationDescriptiveResultSchema.safeParse({ ...descriptive, hepatic_support_score: 90 }).success).toBe(false);
    expect(DetoxificationDescriptiveResultSchema.safeParse({ ...descriptive, support_tier: 'optimal-support' }).success).toBe(false);
    expect(DetoxificationDescriptiveResultSchema.safeParse({ ...descriptive, detox_burden: 'low' }).success).toBe(false);
    expect(DetoxificationDescriptiveResultSchema.safeParse({ ...descriptive, clinical_assessment: 'normal' }).success).toBe(false);
    expect(DetoxificationDescriptiveResultSchema.safeParse({ ...descriptive, reference_range: '0-100' }).success).toBe(false);
    expect(DetoxificationDescriptiveResultSchema.safeParse({ ...descriptive, confidence: 0.8 }).success).toBe(false);
    expect(DetoxificationDescriptiveResultSchema.safeParse({ ...descriptive, claims_suppressed: 16 }).success).toBe(false);
  });

  it('exposes the fixed 15-claim suppression count', () => {
    expect(DETOX_CLAIMS_SUPPRESSED).toBe(15);
  });

  it('rejects an envelope with a derived score or wrong unit', () => {
    const output = {
      toolId: 'mrx.tool.069-detoxification-optimizer',
      toolSlug: 'tool-069-detoxification-optimizer',
      calculatedAt: '2026-12-01T00:00:00.000Z',
      locale: 'en',
      unitSystem: 'metric',
      accessTier: 'free',
      snapshotType: 'draft',
      result: descriptive,
      provenance: {
        source: 'manual',
        recordedAt: '2026-12-01T00:00:00.000Z',
        timezone: 'UTC',
        unit: 'observation',
        originalUnit: 'liters + grams + servings + drinks + yes/no',
        measurementMethod: 'Descriptive record.',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [{ code: 'HEPATIC_SUPPORT_SCORE', labelAr: 'درجة', labelEn: 'Score', value: 'NOT_AVAILABLE', severity: 'info' }],
      seoLinks: {
        prevTool: { titleAr: 'سابق', titleEn: 'Previous', slug: 'tool-068-gynecomastia-tracker' },
        nextTool: { titleAr: 'تالي', titleEn: 'Next', slug: 'tool-070-oxidative-stress-calculator' },
      },
    };
    expect(DetoxificationOutputSchema.safeParse(output).success).toBe(true);
    expect(DetoxificationOutputSchema.safeParse({ ...output, result: { ...descriptive, hepatic_support_score: 90 } }).success).toBe(false);
    expect(DetoxificationOutputSchema.safeParse({ ...output, provenance: { ...output.provenance, unit: 'score' } }).success).toBe(false);
  });
});
