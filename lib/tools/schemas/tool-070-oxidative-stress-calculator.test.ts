import { describe, expect, it } from 'vitest';
import {
  OXIDATIVE_CLAIMS_SUPPRESSED,
  OXIDATIVE_RECORD_ID,
  OxidativeStressDescriptiveResultSchema,
  OxidativeStressInputSchema,
  OxidativeStressOutputSchema,
  OxidativeStressResultSchema,
} from './tool-070-oxidative-stress-calculator';

const input = {
  sleep_hours_night: 7.5,
  hard_training_hours_week: 6,
  androgen_dose_mg_week: 0,
  antioxidant_rich_servings_day: 4,
  smoker_or_vaper: false,
  high_sugar_ultraprocessed_diet: false,
};

const result = {
  ...input,
  record_id: OXIDATIVE_RECORD_ID,
  oxidative_burden_score: 'NOT_AVAILABLE' as const,
  oxidative_score_reason: 'NO_APPROVED_OXIDATIVE_STRESS_MODEL' as const,
  burden_tier: 'NOT_AVAILABLE' as const,
  burden_tier_reason: 'NO_APPROVED_BURDEN_TIER_MODEL' as const,
  redox_balance_assessment: 'NOT_AVAILABLE' as const,
  redox_reason: 'NO_APPROVED_REDOX_MODEL' as const,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL' as const,
  recommendations: 'NOT_AVAILABLE' as const,
  recommendations_reason: 'NO_APPROVED_RECOMMENDATION' as const,
  clinical_warnings: 'NOT_AVAILABLE' as const,
  warnings_reason: 'NO_APPROVED_WARNING_RULE' as const,
  reference_range: null,
  confidence: null,
  dataQuality: 'not_assessed' as const,
  claims_suppressed: OXIDATIVE_CLAIMS_SUPPRESSED,
};

describe('Tool #070 strict schemas', () => {
  it('accepts the six required observations', () => {
    expect(OxidativeStressInputSchema.safeParse(input).success).toBe(true);
  });

  it('is strict and rejects unknown or retired fields', () => {
    expect(OxidativeStressInputSchema.safeParse({ ...input, legacy_score: 1 }).success).toBe(false);
    expect(OxidativeStressInputSchema.safeParse({ ...input, sleep_hours_per_night: 8 }).success).toBe(false);
  });

  it('enforces every numeric bound', () => {
    expect(OxidativeStressInputSchema.safeParse({ ...input, sleep_hours_night: 3 }).success).toBe(true);
    expect(OxidativeStressInputSchema.safeParse({ ...input, sleep_hours_night: 12 }).success).toBe(true);
    expect(OxidativeStressInputSchema.safeParse({ ...input, sleep_hours_night: 2.99 }).success).toBe(false);
    expect(OxidativeStressInputSchema.safeParse({ ...input, sleep_hours_night: 12.01 }).success).toBe(false);
    expect(OxidativeStressInputSchema.safeParse({ ...input, hard_training_hours_week: 0 }).success).toBe(true);
    expect(OxidativeStressInputSchema.safeParse({ ...input, hard_training_hours_week: 25 }).success).toBe(true);
    expect(OxidativeStressInputSchema.safeParse({ ...input, hard_training_hours_week: 25.01 }).success).toBe(false);
    expect(OxidativeStressInputSchema.safeParse({ ...input, androgen_dose_mg_week: 3000 }).success).toBe(true);
    expect(OxidativeStressInputSchema.safeParse({ ...input, androgen_dose_mg_week: 3000.01 }).success).toBe(false);
    expect(OxidativeStressInputSchema.safeParse({ ...input, antioxidant_rich_servings_day: 12 }).success).toBe(true);
    expect(OxidativeStressInputSchema.safeParse({ ...input, antioxidant_rich_servings_day: 12.01 }).success).toBe(false);
  });

  it('requires booleans for smoking and diet', () => {
    expect(OxidativeStressInputSchema.safeParse({ ...input, smoker_or_vaper: 'yes' }).success).toBe(false);
    expect(OxidativeStressInputSchema.safeParse({ ...input, high_sugar_ultraprocessed_diet: 1 }).success).toBe(false);
  });

  it('rejects NaN and infinities', () => {
    expect(OxidativeStressInputSchema.safeParse({ ...input, sleep_hours_night: Number.NaN }).success).toBe(false);
    expect(OxidativeStressInputSchema.safeParse({ ...input, androgen_dose_mg_week: Number.POSITIVE_INFINITY }).success).toBe(false);
  });

  it('accepts the complete descriptive result', () => {
    expect(OxidativeStressResultSchema.safeParse(result).success).toBe(true);
    expect(OxidativeStressDescriptiveResultSchema.safeParse(result).success).toBe(true);
  });

  it('rejects a numeric score or tier in the descriptive result', () => {
    expect(OxidativeStressResultSchema.safeParse({ ...result, oxidative_burden_score: 42 }).success).toBe(false);
    expect(OxidativeStressResultSchema.safeParse({ ...result, burden_tier: 'low-oxidative-stress' }).success).toBe(false);
  });

  it('rejects a reference range or confidence value', () => {
    expect(OxidativeStressResultSchema.safeParse({ ...result, reference_range: '0-100' }).success).toBe(false);
    expect(OxidativeStressResultSchema.safeParse({ ...result, confidence: 0.8 }).success).toBe(false);
  });

  it('rejects the wrong claims count', () => {
    expect(OxidativeStressResultSchema.safeParse({ ...result, claims_suppressed: 14 }).success).toBe(false);
  });

  it('accepts the canonical envelope and rejects the wrong tool id', () => {
    const output = {
      toolId: 'mrx.tool.070-oxidative-stress-calculator',
      toolSlug: 'tool-070-oxidative-stress-calculator',
      calculatedAt: '2026-12-01T00:00:00.000Z',
      locale: 'en',
      unitSystem: 'metric',
      accessTier: 'free',
      snapshotType: 'draft',
      result,
      provenance: {
        source: 'manual',
        recordedAt: '2026-12-01T00:00:00.000Z',
        timezone: 'UTC',
        unit: 'observation',
        originalUnit: 'hours + mg/week + servings/day + yes/no',
        measurementMethod: 'Not a clinical assessment.',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [{ code: 'SLEEP_HOURS', labelAr: 'نوم', labelEn: 'Sleep', value: 7.5, severity: 'info' }],
      seoLinks: {
        prevTool: { titleAr: 'سابق', titleEn: 'Prev', slug: 'tool-069-detoxification-optimizer' },
        nextTool: { titleAr: 'تالي', titleEn: 'Next', slug: 'tool-071-antioxidant-manager' },
      },
    };
    expect(OxidativeStressOutputSchema.safeParse(output).success).toBe(true);
    expect(OxidativeStressOutputSchema.safeParse({ ...output, toolId: 'mrx.tool.069-detoxification-optimizer' }).success).toBe(false);
  });
});
