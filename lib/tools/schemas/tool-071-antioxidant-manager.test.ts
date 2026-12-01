import { describe, expect, it } from 'vitest';
import {
  ANTIOXIDANT_CLAIMS_SUPPRESSED,
  ANTIOXIDANT_RECORD_ID,
  AntioxidantDescriptiveResultSchema,
  AntioxidantInputSchema,
  AntioxidantOutputSchema,
  AntioxidantResultSchema,
} from './tool-071-antioxidant-manager';

const input = {
  daily_fruit_veg_servings: 4,
  takes_coq10: false,
  takes_vitamin_c_e: true,
  takes_zinc_selenium: false,
  high_oxidative_lifestyle: false,
};

const result = {
  ...input,
  record_id: ANTIOXIDANT_RECORD_ID,
  antioxidant_defense_score: 'NOT_AVAILABLE' as const,
  antioxidant_score_reason: 'NO_APPROVED_ANTIOXIDANT_MODEL' as const,
  defense_tier: 'NOT_AVAILABLE' as const,
  defense_tier_reason: 'NO_APPROVED_DEFENSE_TIER_MODEL' as const,
  key_recommendations: 'NOT_AVAILABLE' as const,
  recommendations_reason: 'NO_APPROVED_RECOMMENDATION' as const,
  warnings: 'NOT_AVAILABLE' as const,
  warnings_reason: 'NO_APPROVED_WARNING_RULE' as const,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL' as const,
  reference_range: null,
  confidence: null,
  dataQuality: 'not_assessed' as const,
  claims_suppressed: ANTIOXIDANT_CLAIMS_SUPPRESSED,
};

describe('Tool #071 strict schemas', () => {
  it('accepts the five required observations', () => {
    expect(AntioxidantInputSchema.safeParse(input).success).toBe(true);
  });

  it('is strict and rejects unknown or retired fields', () => {
    expect(AntioxidantInputSchema.safeParse({ ...input, antioxidant_score: 84 }).success).toBe(false);
    expect(AntioxidantInputSchema.safeParse({ ...input, fruit_veg_servings: 4 }).success).toBe(false);
    expect(AntioxidantInputSchema.safeParse({ ...input, recommendations: [] }).success).toBe(false);
  });

  it('enforces the fruit and vegetable bounds', () => {
    expect(AntioxidantInputSchema.safeParse({ ...input, daily_fruit_veg_servings: 0 }).success).toBe(true);
    expect(AntioxidantInputSchema.safeParse({ ...input, daily_fruit_veg_servings: 15 }).success).toBe(true);
    expect(AntioxidantInputSchema.safeParse({ ...input, daily_fruit_veg_servings: 7.5 }).success).toBe(true);
    expect(AntioxidantInputSchema.safeParse({ ...input, daily_fruit_veg_servings: -0.01 }).success).toBe(false);
    expect(AntioxidantInputSchema.safeParse({ ...input, daily_fruit_veg_servings: 15.01 }).success).toBe(false);
  });

  it('requires booleans for every yes/no entry', () => {
    expect(AntioxidantInputSchema.safeParse({ ...input, takes_coq10: 'yes' }).success).toBe(false);
    expect(AntioxidantInputSchema.safeParse({ ...input, takes_vitamin_c_e: 1 }).success).toBe(false);
    expect(AntioxidantInputSchema.safeParse({ ...input, takes_zinc_selenium: null }).success).toBe(false);
    expect(AntioxidantInputSchema.safeParse({ ...input, high_oxidative_lifestyle: 'no' }).success).toBe(false);
  });

  it('rejects NaN and infinities', () => {
    expect(AntioxidantInputSchema.safeParse({ ...input, daily_fruit_veg_servings: Number.NaN }).success).toBe(false);
    expect(AntioxidantInputSchema.safeParse({ ...input, daily_fruit_veg_servings: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(AntioxidantInputSchema.safeParse({ ...input, daily_fruit_veg_servings: Number.NEGATIVE_INFINITY }).success).toBe(false);
  });

  it('accepts the complete descriptive result', () => {
    expect(AntioxidantResultSchema.safeParse(result).success).toBe(true);
    expect(AntioxidantDescriptiveResultSchema.safeParse(result).success).toBe(true);
  });

  it('rejects a numeric score, tier, recommendation or warning in the record', () => {
    expect(AntioxidantResultSchema.safeParse({ ...result, antioxidant_defense_score: 42 }).success).toBe(false);
    expect(AntioxidantResultSchema.safeParse({ ...result, defense_tier: 'robust' }).success).toBe(false);
    expect(AntioxidantResultSchema.safeParse({ ...result, key_recommendations: ['Eat five servings'] }).success).toBe(false);
    expect(AntioxidantResultSchema.safeParse({ ...result, warnings: ['Low antioxidant intake'] }).success).toBe(false);
  });

  it('rejects a reference range, confidence value or assessed data quality', () => {
    expect(AntioxidantResultSchema.safeParse({ ...result, reference_range: '0-100' }).success).toBe(false);
    expect(AntioxidantResultSchema.safeParse({ ...result, confidence: 0.8 }).success).toBe(false);
    expect(AntioxidantResultSchema.safeParse({ ...result, dataQuality: 'high' }).success).toBe(false);
  });

  it('rejects the wrong claims count', () => {
    expect(AntioxidantResultSchema.safeParse({ ...result, claims_suppressed: 14 }).success).toBe(false);
    expect(AntioxidantResultSchema.safeParse({ ...result, claims_suppressed: 16 }).success).toBe(false);
  });

  it('accepts the canonical envelope and rejects the wrong tool identity', () => {
    const output = {
      toolId: 'mrx.tool.071-antioxidant-manager',
      toolSlug: 'tool-071-antioxidant-manager',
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
        originalUnit: 'servings/day + yes/no',
        measurementMethod: 'Not a clinical assessment.',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [{ code: 'FRUIT_VEG_SERVINGS', labelAr: 'حصص', labelEn: 'Servings', value: 4, severity: 'info' }],
      seoLinks: {
        prevTool: { titleAr: 'سابق', titleEn: 'Prev', slug: 'tool-070-oxidative-stress-calculator' },
        nextTool: { titleAr: 'تالي', titleEn: 'Next', slug: 'tool-072-systemic-inflammation-calculator' },
      },
    };
    expect(AntioxidantOutputSchema.safeParse(output).success).toBe(true);
    expect(AntioxidantOutputSchema.safeParse({ ...output, toolId: 'mrx.tool.070-oxidative-stress-calculator' }).success).toBe(false);
    expect(AntioxidantOutputSchema.safeParse({ ...output, toolSlug: 'tool-070-oxidative-stress-calculator' }).success).toBe(false);
  });
});
