import { describe, expect, it } from 'vitest';
import {
  ProstateHealthDescriptiveResultSchema,
  ProstateHealthInputSchema,
  ProstateHealthOutputSchema,
  ProstateHealthResultSchema,
} from './tool-062-prostate-health-manager';

const result = {
  current_psa_ng_ml: 3.4,
  previous_psa_ng_ml: 2.8,
  psa_difference: 0.6,
  psa_percent_change: 21.4,
  percent_change_reason: null,
  direction: 'increased' as const,
  formula_id: 'descriptive-psa-difference-v1' as const,
  constants_id: 'none' as const,
};

const descriptive = {
  ...result,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL' as const,
  risk_interpretation: 'NOT_AVAILABLE' as const,
  risk_reason: 'NO_VALIDATED_RISK_MODEL' as const,
  screening_recommendation: 'NOT_AVAILABLE' as const,
  screening_reason: 'NO_APPROVED_PERSONAL_SCREENING_RULE' as const,
  velocity_interpretation: 'NOT_AVAILABLE' as const,
  velocity_reason: 'NO_VERIFIED_INTERVAL_OR_ASSAY' as const,
  measurement_comparability: 'NOT_ASSESSED' as const,
  comparability_reason: 'ASSAY_AND_CLINICAL_CONTEXT_UNKNOWN' as const,
  reference_range: null,
  claims_suppressed: 12 as const,
};

describe('tool-062 strict schemas', () => {
  it('accepts a current value with null previous and rejects an added age field', () => {
    expect(ProstateHealthInputSchema.safeParse({ current_psa_ng_ml: 3.4, previous_psa_ng_ml: null }).success).toBe(true);
    expect(
      ProstateHealthInputSchema.safeParse({ current_psa_ng_ml: 3.4, previous_psa_ng_ml: null, age: 55 }).success,
    ).toBe(false);
  });

  it.each([-0.1, 1000.1, Number.NaN, Number.POSITIVE_INFINITY, 1.2345])(
    'rejects invalid PSA value %s',
    (value) => {
      expect(ProstateHealthInputSchema.safeParse({ current_psa_ng_ml: value, previous_psa_ng_ml: null }).success).toBe(false);
    },
  );

  it('accepts 0 and exactly 3 decimals', () => {
    expect(ProstateHealthInputSchema.safeParse({ current_psa_ng_ml: 0, previous_psa_ng_ml: 0.001 }).success).toBe(true);
  });

  it('strictly rejects extra result fields', () => {
    expect(ProstateHealthResultSchema.safeParse(result).success).toBe(true);
    expect(ProstateHealthResultSchema.safeParse({ ...result, band: 'age-normal' }).success).toBe(false);
  });

  it('enforces every NOT_AVAILABLE clinical field and 12 suppressed claims', () => {
    expect(ProstateHealthDescriptiveResultSchema.safeParse(descriptive).success).toBe(true);
    expect(ProstateHealthDescriptiveResultSchema.safeParse({ ...descriptive, claims_suppressed: 11 }).success).toBe(false);
    expect(ProstateHealthDescriptiveResultSchema.safeParse({ ...descriptive, reference_range: { low: 0, high: 4 } }).success).toBe(false);
    expect(ProstateHealthDescriptiveResultSchema.safeParse({ ...descriptive, clinical_assessment: 'normal' }).success).toBe(false);
  });

  it('validates the canonical envelope and rejects an altered tool id', () => {
    const envelope = {
      toolId: 'mrx.tool.062-prostate-health-manager',
      toolSlug: 'tool-062-prostate-health-manager',
      calculatedAt: '2026-11-29T12:00:00.000Z',
      locale: 'en',
      unitSystem: 'metric',
      accessTier: 'free',
      snapshotType: 'draft',
      result: descriptive,
      provenance: {
        source: 'manual',
        recordedAt: '2026-11-29T12:00:00.000Z',
        timezone: 'UTC',
        unit: 'ng/mL',
        originalUnit: 'ng/mL',
        measurementMethod: 'User-entered PSA values; descriptive arithmetic only.',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [
        { code: 'CURRENT_PSA', labelAr: 'الحالي', labelEn: 'Current', value: '3.4', severity: 'info' },
      ],
      seoLinks: {
        prevTool: { titleAr: 'أ', titleEn: 'A', slug: 'tool-061-hair-loss-tracker' },
        nextTool: { titleAr: 'ب', titleEn: 'B', slug: 'tool-063-testicular-suppression-calculator' },
      },
    };
    expect(ProstateHealthOutputSchema.safeParse(envelope).success).toBe(true);
    expect(ProstateHealthOutputSchema.safeParse({ ...envelope, toolId: 'mrx.tool.061-hair-loss-tracker' }).success).toBe(false);
  });
});
