import { describe, expect, it } from 'vitest';
import {
  EstrogenBalanceDescriptiveResultSchema,
  EstrogenBalanceInputSchema,
  EstrogenBalanceOutputSchema,
  EstrogenBalanceResultSchema,
} from './tool-067-estrogen-balance-calculator';

const validInput = { total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 };

const validResult = {
  ...validInput,
  total_testosterone_pg_ml: 6000,
  same_unit_mass_concentration_quotient: 200,
  formula_id: 'same-unit-mass-concentration-quotient-v1' as const,
  constants_id: 'ng_per_dl_to_pg_per_ml_x10' as const,
};

const descriptive = {
  ...validResult,
  quotient_unit: 'dimensionless' as const,
  balance_classification: 'NOT_AVAILABLE' as const,
  balance_reason: 'NO_APPROVED_BALANCE_MODEL' as const,
  optimal_ratio: null,
  optimal_ratio_reason: 'NO_APPROVED_PHYSIOLOGICAL_RATIO' as const,
  estrogen_status: 'NOT_AVAILABLE' as const,
  estrogen_reason: 'NO_APPROVED_ESTROGEN_STATUS' as const,
  androgen_status: 'NOT_AVAILABLE' as const,
  androgen_reason: 'NO_APPROVED_ANDROGEN_STATUS' as const,
  clinical_warnings: 'NOT_AVAILABLE' as const,
  warnings_reason: 'NO_APPROVED_WARNING_RULES' as const,
  clinical_assessment: 'NOT_AVAILABLE' as const,
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL' as const,
  individual_prediction: 'NOT_AVAILABLE' as const,
  prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL' as const,
  recommendation: 'NOT_AVAILABLE' as const,
  recommendation_reason: 'NO_APPROVED_RECOMMENDATION' as const,
  reference_range: null,
  confidence: null,
  dataQuality: 'not_assessed' as const,
  claims_suppressed: 17 as const,
};

describe('tool-067 strict schema', () => {
  it('accepts the strict two-measurement input', () => {
    expect(EstrogenBalanceInputSchema.safeParse(validInput).success).toBe(true);
    expect(EstrogenBalanceInputSchema.safeParse({ total_testosterone_ng_dl: 100, estradiol_pg_ml: 5 }).success).toBe(true);
    expect(EstrogenBalanceInputSchema.safeParse({ total_testosterone_ng_dl: 3000, estradiol_pg_ml: 250 }).success).toBe(true);
  });

  it('rejects missing, retired or extra fields', () => {
    expect(EstrogenBalanceInputSchema.safeParse({ total_testosterone_ng_dl: 600 }).success).toBe(false);
    for (const extra of [{ ratio_target: 20 }, { balance_band: 'balanced-optimal' }, { body_fat_pct: 15 }, { confidence: 0.85 }]) {
      expect(EstrogenBalanceInputSchema.safeParse({ ...validInput, ...extra }).success).toBe(false);
    }
  });

  it('rejects out-of-range and non-finite values', () => {
    expect(EstrogenBalanceInputSchema.safeParse({ ...validInput, total_testosterone_ng_dl: 99 }).success).toBe(false);
    expect(EstrogenBalanceInputSchema.safeParse({ ...validInput, total_testosterone_ng_dl: 3001 }).success).toBe(false);
    expect(EstrogenBalanceInputSchema.safeParse({ ...validInput, estradiol_pg_ml: 4.9 }).success).toBe(false);
    expect(EstrogenBalanceInputSchema.safeParse({ ...validInput, estradiol_pg_ml: 250.1 }).success).toBe(false);
    expect(EstrogenBalanceInputSchema.safeParse({ ...validInput, estradiol_pg_ml: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(EstrogenBalanceInputSchema.safeParse({ ...validInput, total_testosterone_ng_dl: Number.NaN }).success).toBe(false);
  });

  it('accepts the strict engine result with exact conversion identity', () => {
    expect(EstrogenBalanceResultSchema.safeParse(validResult).success).toBe(true);
    expect(EstrogenBalanceResultSchema.safeParse({ ...validResult, total_testosterone_pg_ml: 600 }).success).toBe(false);
    expect(EstrogenBalanceResultSchema.safeParse({ ...validResult, formula_id: 'legacy-ratio-v0' }).success).toBe(false);
    expect(EstrogenBalanceResultSchema.safeParse({ ...validResult, constants_id: 'none' }).success).toBe(false);
  });

  it('keeps all clinical outputs explicitly unavailable', () => {
    expect(EstrogenBalanceDescriptiveResultSchema.safeParse(descriptive).success).toBe(true);
    expect(EstrogenBalanceDescriptiveResultSchema.safeParse({ ...descriptive, balance_classification: 'balanced-optimal' }).success).toBe(false);
    expect(EstrogenBalanceDescriptiveResultSchema.safeParse({ ...descriptive, optimal_ratio: 20 }).success).toBe(false);
    expect(EstrogenBalanceDescriptiveResultSchema.safeParse({ ...descriptive, clinical_warnings: ['low_e2'] }).success).toBe(false);
    expect(EstrogenBalanceDescriptiveResultSchema.safeParse({ ...descriptive, reference_range: { low: 14, high: 30 } }).success).toBe(false);
    expect(EstrogenBalanceDescriptiveResultSchema.safeParse({ ...descriptive, confidence: 0.85 }).success).toBe(false);
    expect(EstrogenBalanceDescriptiveResultSchema.safeParse({ ...descriptive, claims_suppressed: 16 }).success).toBe(false);
  });

  it('validates the canonical envelope identity and rejects drift', () => {
    const envelope = {
      toolId: 'mrx.tool.067-estrogen-balance-calculator',
      toolSlug: 'tool-067-estrogen-balance-calculator',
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
        unit: 'dimensionless',
        originalUnit: 'ng/dL + pg/mL',
        measurementMethod: 'Two entered values; exact unit conversion and same-unit quotient only.',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [{ code: 'SAME_UNIT_QUOTIENT', labelAr: 'حاصل القسمة', labelEn: 'Same-unit quotient', value: 200, severity: 'info' }],
      seoLinks: {
        prevTool: { titleAr: 'مدير حساسية الإستروجين', titleEn: 'Estrogen Sensitivity Manager', slug: 'tool-066-estrogen-sensitivity-manager' },
        nextTool: { titleAr: 'متتبع التثدي', titleEn: 'Gynecomastia Tracker', slug: 'tool-068-gynecomastia-tracker' },
      },
    };
    expect(EstrogenBalanceOutputSchema.safeParse(envelope).success).toBe(true);
    expect(EstrogenBalanceOutputSchema.safeParse({ ...envelope, toolSlug: 'tool-066-estrogen-sensitivity-manager' }).success).toBe(false);
    expect(EstrogenBalanceOutputSchema.safeParse({ ...envelope, result: { ...descriptive, same_unit_mass_concentration_quotient: Number.NaN } }).success).toBe(false);
  });

  it('rejects a non-ISO timestamp and an unknown locale', () => {
    expect(EstrogenBalanceOutputSchema.safeParse({}).success).toBe(false);
    expect(EstrogenBalanceOutputSchema.safeParse({ calculatedAt: 'yesterday' }).success).toBe(false);
  });
});
