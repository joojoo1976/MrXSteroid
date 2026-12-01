import { describe, expect, it } from 'vitest';
import {
  EstrogenSensitivityDescriptiveResultSchema,
  EstrogenSensitivityInputSchema,
  EstrogenSensitivityOutputSchema,
  EstrogenSensitivityResultSchema,
} from './tool-066-estrogen-sensitivity-manager';

const validInput = {
  e2_level_pg_ml: 30,
  water_retention_score: 1,
  nipple_sensitivity: false,
  mood_lability_score: 2,
  libido_impact: 'reduced' as const,
};

describe('tool-066 strict schema', () => {
  it('accepts the strict input with optional E2 context', () => {
    expect(EstrogenSensitivityInputSchema.safeParse(validInput).success).toBe(true);
    expect(EstrogenSensitivityInputSchema.safeParse({ ...validInput, e2_level_pg_ml: null }).success).toBe(true);
  });

  it('rejects missing required symptom fields', () => {
    const { water_retention_score, ...missing } = validInput;
    expect(EstrogenSensitivityInputSchema.safeParse(missing).success).toBe(false);
    expect(water_retention_score).toBe(1);
  });

  it('rejects retired body-fat, inhibitor and pattern fields', () => {
    for (const extra of [{ body_fat_pct: 15 }, { aromatase_inhibitor: 'none' }, { sensitivity_pattern: 'high' }]) {
      expect(EstrogenSensitivityInputSchema.safeParse({ ...validInput, ...extra }).success).toBe(false);
    }
  });

  it('enforces 0–3 integer symptom scores and the libido enum', () => {
    expect(EstrogenSensitivityInputSchema.safeParse({ ...validInput, water_retention_score: 4 }).success).toBe(false);
    expect(EstrogenSensitivityInputSchema.safeParse({ ...validInput, mood_lability_score: 1.5 }).success).toBe(false);
    expect(EstrogenSensitivityInputSchema.safeParse({ ...validInput, libido_impact: 'high' }).success).toBe(false);
  });

  it('enforces E2 context range and finiteness when present', () => {
    expect(EstrogenSensitivityInputSchema.safeParse({ ...validInput, e2_level_pg_ml: -1 }).success).toBe(false);
    expect(EstrogenSensitivityInputSchema.safeParse({ ...validInput, e2_level_pg_ml: 1001 }).success).toBe(false);
    expect(EstrogenSensitivityInputSchema.safeParse({ ...validInput, e2_level_pg_ml: Number.POSITIVE_INFINITY }).success).toBe(false);
  });

  it('accepts a strict result with 0–4 domains and the formula id', () => {
    const result = {
      ...validInput,
      symptom_domains_reported: 3,
      formula_id: 'descriptive-symptom-domain-count-v1',
      constants_id: 'none',
    };
    expect(EstrogenSensitivityResultSchema.safeParse(result).success).toBe(true);
    expect(EstrogenSensitivityResultSchema.safeParse({ ...result, symptom_domains_reported: 5 }).success).toBe(false);
  });

  it('keeps the descriptive extension free of a pattern, score, band or range', () => {
    const descriptive = {
      ...validInput,
      symptom_domains_reported: 3,
      formula_id: 'descriptive-symptom-domain-count-v1',
      constants_id: 'none',
      sensitivity_pattern: 'NOT_AVAILABLE',
      pattern_reason: 'NO_APPROVED_SENSITIVITY_MODEL',
      sensitivity_score: null,
      score_reason: 'NO_APPROVED_SENSITIVITY_SCORE',
      e2_interpretation: 'NOT_AVAILABLE',
      e2_reason: 'NO_APPROVED_E2_INTERPRETATION',
      e2_band: 'NOT_AVAILABLE',
      band_reason: 'NO_APPROVED_E2_BAND',
      estrogen_status: 'NOT_AVAILABLE',
      status_reason: 'NO_APPROVED_ESTROGEN_STATUS',
      clinical_assessment: 'NOT_AVAILABLE',
      clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
      individual_prediction: 'NOT_AVAILABLE',
      prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL',
      recommendation: 'NOT_AVAILABLE',
      recommendation_reason: 'NO_APPROVED_RECOMMENDATION',
      reference_range: null,
      confidence: null,
      dataQuality: 'not_assessed',
      claims_suppressed: 17,
    };
    expect(EstrogenSensitivityDescriptiveResultSchema.safeParse(descriptive).success).toBe(true);
    expect(EstrogenSensitivityDescriptiveResultSchema.safeParse({ ...descriptive, sensitivity_score: 8 }).success).toBe(false);
    expect(EstrogenSensitivityDescriptiveResultSchema.safeParse({ ...descriptive, claims_suppressed: 16 }).success).toBe(false);
  });

  it('validates the canonical envelope identity', () => {
    const envelope = {
      toolId: 'mrx.tool.066-estrogen-sensitivity-manager',
      toolSlug: 'tool-066-estrogen-sensitivity-manager',
      calculatedAt: '2026-12-01T00:00:00.000Z',
      locale: 'en',
      unitSystem: 'metric',
      accessTier: 'free',
      snapshotType: 'draft',
      result: {
        ...validInput,
        symptom_domains_reported: 3,
        formula_id: 'descriptive-symptom-domain-count-v1',
        constants_id: 'none',
        sensitivity_pattern: 'NOT_AVAILABLE',
        pattern_reason: 'NO_APPROVED_SENSITIVITY_MODEL',
        sensitivity_score: null,
        score_reason: 'NO_APPROVED_SENSITIVITY_SCORE',
        e2_interpretation: 'NOT_AVAILABLE',
        e2_reason: 'NO_APPROVED_E2_INTERPRETATION',
        e2_band: 'NOT_AVAILABLE',
        band_reason: 'NO_APPROVED_E2_BAND',
        estrogen_status: 'NOT_AVAILABLE',
        status_reason: 'NO_APPROVED_ESTROGEN_STATUS',
        clinical_assessment: 'NOT_AVAILABLE',
        clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
        individual_prediction: 'NOT_AVAILABLE',
        prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL',
        recommendation: 'NOT_AVAILABLE',
        recommendation_reason: 'NO_APPROVED_RECOMMENDATION',
        reference_range: null,
        confidence: null,
        dataQuality: 'not_assessed',
        claims_suppressed: 17,
      },
      provenance: {
        source: 'manual',
        recordedAt: '2026-12-01T00:00:00.000Z',
        timezone: 'UTC',
        unit: 'domains',
        originalUnit: 'domains',
        measurementMethod: 'User-entered symptom domains; descriptive count only.',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [{ code: 'DOMAINS_REPORTED', labelAr: 'المجالات', labelEn: 'Domains', value: 3, severity: 'info' }],
      seoLinks: {
        prevTool: { titleAr: 'حاسبة التحويل', titleEn: 'Aromatase Conversion Calculator', slug: 'tool-065-aromatase-conversion-calculator' },
        nextTool: { titleAr: 'حاسبة التوازن', titleEn: 'Estrogen Balance Calculator', slug: 'tool-067-estrogen-balance-calculator' },
      },
    };
    expect(EstrogenSensitivityOutputSchema.safeParse(envelope).success).toBe(true);
    expect(EstrogenSensitivityOutputSchema.safeParse({ ...envelope, toolSlug: 'tool-065-aromatase-conversion-calculator' }).success).toBe(false);
  });

  it('rejects non-ISO timestamps', () => {
    expect(EstrogenSensitivityOutputSchema.safeParse({}).success).toBe(false);
  });
});
