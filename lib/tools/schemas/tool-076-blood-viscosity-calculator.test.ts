import { describe, expect, it } from 'vitest';
import {
  BV_HCT_MAX,
  BV_HCT_MIN,
  BV_MEASURED_VISCOSITY_MAX,
  BV_MEASURED_VISCOSITY_MIN,
  BV_TOTAL_PROTEIN_MAX,
  BV_TOTAL_PROTEIN_MIN,
  BloodViscosityInputSchema,
  BloodViscosityResultSchema,
  MeasuredViscosityInputSchema,
} from './tool-076-blood-viscosity-calculator';

const minimal = { hematocrit_pct: 44 };
const measured = {
  value: 4.8,
  unit: 'cP' as const,
  specimen: 'whole_blood' as const,
  shear_rate_s: 100,
  method: 'Rotational viscometer',
  temperature_c: 37,
  measured_on: '2026-12-01',
  source: 'Hospital laboratory',
};

describe('Tool #076 strict input schema', () => {
  it('accepts the minimal record and all optional observations', () => {
    expect(BloodViscosityInputSchema.safeParse(minimal).success).toBe(true);
    expect(BloodViscosityInputSchema.safeParse({
      ...minimal,
      total_protein_g_dl: 7.2,
      hydration_status: 'adequate',
      androgen_exposure: 'no',
      measured_viscosity: measured,
    }).success).toBe(true);
  });

  it('rejects retired model, AI, persistence and score keys', () => {
    for (const key of ['estimated_viscosity_cp', 'relative_viscosity_score', 'viscosity_band', 'androgen_use', 'aiContext', 'history', 'draftId']) {
      expect(BloodViscosityInputSchema.safeParse({ ...minimal, [key]: 1 }).success).toBe(false);
    }
  });

  it('enforces inclusive HCT and protein plausibility bounds', () => {
    expect(BloodViscosityInputSchema.safeParse({ hematocrit_pct: BV_HCT_MIN }).success).toBe(true);
    expect(BloodViscosityInputSchema.safeParse({ hematocrit_pct: BV_HCT_MAX }).success).toBe(true);
    expect(BloodViscosityInputSchema.safeParse({ hematocrit_pct: BV_HCT_MIN - 0.1 }).success).toBe(false);
    expect(BloodViscosityInputSchema.safeParse({ hematocrit_pct: BV_HCT_MAX + 0.1 }).success).toBe(false);
    expect(BloodViscosityInputSchema.safeParse({ ...minimal, total_protein_g_dl: BV_TOTAL_PROTEIN_MIN }).success).toBe(true);
    expect(BloodViscosityInputSchema.safeParse({ ...minimal, total_protein_g_dl: BV_TOTAL_PROTEIN_MAX }).success).toBe(true);
    expect(BloodViscosityInputSchema.safeParse({ ...minimal, total_protein_g_dl: BV_TOTAL_PROTEIN_MIN - 0.1 }).success).toBe(false);
    expect(BloodViscosityInputSchema.safeParse({ ...minimal, total_protein_g_dl: BV_TOTAL_PROTEIN_MAX + 0.1 }).success).toBe(false);
  });

  it('rejects coerced, null, NaN and infinite numbers', () => {
    for (const value of ['44', null, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(BloodViscosityInputSchema.safeParse({ hematocrit_pct: value }).success).toBe(false);
    }
    expect(BloodViscosityInputSchema.safeParse({ hematocrit_pct: 44, total_protein_g_dl: null }).success).toBe(false);
  });

  it('distinguishes missing from invalid and enforces specimen/unit/shear fields', () => {
    expect(BloodViscosityInputSchema.safeParse({}).success).toBe(false);
    expect(BloodViscosityInputSchema.safeParse({ hematocrit_pct: 44, hydration_status: null }).success).toBe(false);
    expect(MeasuredViscosityInputSchema.safeParse({ ...measured, unit: 'Pa_s' }).success).toBe(false);
    expect(MeasuredViscosityInputSchema.safeParse({ ...measured, specimen: 'saliva' }).success).toBe(false);
    expect(MeasuredViscosityInputSchema.safeParse({ ...measured, value: BV_MEASURED_VISCOSITY_MIN - 0.1 }).success).toBe(false);
    expect(MeasuredViscosityInputSchema.safeParse({ ...measured, value: BV_MEASURED_VISCOSITY_MAX + 0.1 }).success).toBe(false);
    expect(MeasuredViscosityInputSchema.safeParse({ ...measured, measured_on: '2026-02-31' }).success).toBe(false);
  });

  it('does not accept legacy result fields through the strict result schema', () => {
    const valid = {
      record_id: 'blood-rheology-observation-v1',
      hematocrit_pct: 44,
      total_protein_g_dl: null,
      hydration_status: null,
      androgen_exposure: null,
      measured_viscosity: null,
      hematocrit_interpretation: 'NOT_AVAILABLE',
      hematocrit_reason: 'NO_APPROVED_REFERENCE_INTERVAL',
      protein_interpretation: 'NOT_AVAILABLE',
      protein_reason: 'NO_VALIDATED_PROTEIN_VISCOSITY_MODEL',
      hydration_interpretation: 'NOT_AVAILABLE',
      hydration_reason: 'SELF_REPORT_IS_NOT_A_MEASUREMENT',
      androgen_interpretation: 'NOT_AVAILABLE',
      androgen_reason: 'SELF_REPORT_IS_NOT_A_THROMBOTIC_RISK_MODEL',
      clinical_assessment: 'NOT_AVAILABLE',
      clinical_reason: 'NO_VALIDATED_VISCOSITY_MODEL',
      reference_range: null,
      confidence: null,
      dataQuality: 'not_assessed',
      claims_suppressed: 10,
      suppressed_outputs: [
        'estimated_viscosity_cp', 'relative_viscosity_score', 'viscosity_band',
        'thrombotic_risk', 'hyperviscosity_probability', 'clinical_severity',
      ].map((field) => ({ field, status: 'NOT_AVAILABLE', reason: 'NO_VALIDATED_VISCOSITY_MODEL' })),
    };
    expect(BloodViscosityResultSchema.safeParse(valid).success).toBe(true);
    expect(BloodViscosityResultSchema.safeParse({ ...valid, estimated_viscosity_cp: 4.2 }).success).toBe(false);
    expect(BloodViscosityResultSchema.safeParse({ ...valid, confidence: 0.8 }).success).toBe(false);
    expect(BloodViscosityResultSchema.safeParse({ ...valid, reference_range: { low: 3.5, high: 4.5 } }).success).toBe(false);
  });
});
