import { describe, expect, it } from 'vitest';
import {
  GynecomastiaDescriptiveResultSchema,
  GynecomastiaInputSchema,
  GynecomastiaObservationSchema,
  GynecomastiaOutputSchema,
} from './tool-068-gynecomastia-tracker';

const validInput = {
  has_tenderness_or_itching: true,
  has_palpable_lump: true,
  lump_size_cm: 2.5,
  duration_weeks: 12,
  has_visible_enlargement: true,
  reports_galactorrhea: false,
  reports_known_prolactin_disorder: false,
};

const observation = { ...validInput, record_id: 'gynecomastia-observation-record-v1' as const };

const descriptive = {
  ...observation,
  tissue_stage: 'NOT_AVAILABLE' as const,
  tissue_stage_reason: 'NO_APPROVED_STAGING_MODEL' as const,
  fibrosis_status: 'NOT_AVAILABLE' as const,
  fibrosis_reason: 'NO_APPROVED_FIBROSIS_MODEL' as const,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL' as const,
  escalation: 'NOT_AVAILABLE' as const,
  escalation_reason: 'NO_APPROVED_ESCALATION_RULE' as const,
  clinical_warnings: 'NOT_AVAILABLE' as const,
  warnings_reason: 'NO_APPROVED_WARNING_RULE' as const,
  individual_prediction: 'NOT_AVAILABLE' as const,
  prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL' as const,
  recommendation: 'NOT_AVAILABLE' as const,
  recommendation_reason: 'NO_APPROVED_RECOMMENDATION' as const,
  reference_range: null,
  confidence: null,
  dataQuality: 'not_assessed' as const,
  claims_suppressed: 17 as const,
};

describe('tool-068 strict schema', () => {
  it('accepts the strict self-report input at both duration boundaries', () => {
    expect(GynecomastiaInputSchema.safeParse(validInput).success).toBe(true);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, lump_size_cm: null }).success).toBe(true);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, duration_weeks: 0 }).success).toBe(true);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, duration_weeks: 520 }).success).toBe(true);
  });

  it('rejects missing, retired or extra fields', () => {
    expect(GynecomastiaInputSchema.safeParse({ has_palpable_lump: true }).success).toBe(false);
    for (const extra of [
      { progression_stage: 'early-budding' },
      { prolactin_involved: true },
      { fibrosis_risk: 'moderate-risk' },
      { confidence: 0.8 },
    ]) {
      expect(GynecomastiaInputSchema.safeParse({ ...validInput, ...extra }).success).toBe(false);
    }
  });

  it('rejects out-of-range, fractional-week and non-finite values', () => {
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, duration_weeks: -1 }).success).toBe(false);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, duration_weeks: 521 }).success).toBe(false);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, duration_weeks: 2.5 }).success).toBe(false);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, lump_size_cm: 0 }).success).toBe(false);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, lump_size_cm: 10.1 }).success).toBe(false);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, lump_size_cm: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, duration_weeks: Number.NaN }).success).toBe(false);
  });

  it('rejects a lump size when no palpable lump is reported', () => {
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, has_palpable_lump: false }).success).toBe(false);
    expect(GynecomastiaInputSchema.safeParse({ ...validInput, has_palpable_lump: false, lump_size_cm: null }).success).toBe(true);
  });

  it('accepts only the descriptive observation identity', () => {
    expect(GynecomastiaObservationSchema.safeParse(observation).success).toBe(true);
    expect(GynecomastiaObservationSchema.safeParse({ ...observation, record_id: 'legacy-stage-v0' }).success).toBe(false);
    expect(GynecomastiaObservationSchema.safeParse({ ...observation, progression_stage: 'early-budding' }).success).toBe(false);
  });

  it('keeps all clinical outputs explicitly unavailable', () => {
    expect(GynecomastiaDescriptiveResultSchema.safeParse(descriptive).success).toBe(true);
    expect(GynecomastiaDescriptiveResultSchema.safeParse({ ...descriptive, tissue_stage: 'early-budding' }).success).toBe(false);
    expect(GynecomastiaDescriptiveResultSchema.safeParse({ ...descriptive, fibrosis_status: 'moderate-risk' }).success).toBe(false);
    expect(GynecomastiaDescriptiveResultSchema.safeParse({ ...descriptive, escalation: 'clinical_evaluation_advised' }).success).toBe(false);
    expect(GynecomastiaDescriptiveResultSchema.safeParse({ ...descriptive, clinical_warnings: ['clinical_examination_recommended'] }).success).toBe(false);
    expect(GynecomastiaDescriptiveResultSchema.safeParse({ ...descriptive, reference_range: { low: 0, high: 3 } }).success).toBe(false);
    expect(GynecomastiaDescriptiveResultSchema.safeParse({ ...descriptive, confidence: 0.8 }).success).toBe(false);
    expect(GynecomastiaDescriptiveResultSchema.safeParse({ ...descriptive, claims_suppressed: 16 }).success).toBe(false);
  });

  it('validates the canonical envelope identity and rejects drift', () => {
    const envelope = {
      toolId: 'mrx.tool.068-gynecomastia-tracker',
      toolSlug: 'tool-068-gynecomastia-tracker',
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
        originalUnit: 'yes/no + weeks + cm',
        measurementMethod: 'Self-reported observations only.',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [{ code: 'TISSUE_STAGE', labelAr: 'مرحلة النسيج', labelEn: 'Tissue stage', value: 'NOT_AVAILABLE', severity: 'info' }],
      seoLinks: {
        prevTool: { titleAr: 'حاسبة التوازن الإستروجيني', titleEn: 'Estrogen Balance Calculator', slug: 'tool-067-estrogen-balance-calculator' },
        nextTool: { titleAr: 'محسّن إزالة السموم', titleEn: 'Detoxification Optimizer', slug: 'tool-069-detoxification-optimizer' },
      },
    };
    expect(GynecomastiaOutputSchema.safeParse(envelope).success).toBe(true);
    expect(GynecomastiaOutputSchema.safeParse({ ...envelope, toolSlug: 'tool-067-estrogen-balance-calculator' }).success).toBe(false);
    expect(GynecomastiaOutputSchema.safeParse({ ...envelope, result: { ...descriptive, duration_weeks: 2.5 } }).success).toBe(false);
  });

  it('rejects a non-ISO timestamp and an unknown locale', () => {
    expect(GynecomastiaOutputSchema.safeParse({}).success).toBe(false);
    expect(GynecomastiaOutputSchema.safeParse({ calculatedAt: 'yesterday' }).success).toBe(false);
  });
});
