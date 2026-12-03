import { describe, expect, it } from 'vitest';
import {
  AH_AGE_MAX,
  AH_AGE_MIN,
  AH_DIASTOLIC_MAX,
  AH_DIASTOLIC_MIN,
  AH_HDL_MAX,
  AH_HDL_MIN,
  AH_SYSTOLIC_MAX,
  AH_SYSTOLIC_MIN,
  AH_TOTAL_CHOLESTEROL_MAX,
  AH_TOTAL_CHOLESTEROL_MIN,
  AH_TRIGLYCERIDES_MAX,
  AH_TRIGLYCERIDES_MIN,
  ArterialHealthInputSchema,
  ArterialHealthOutputSchema,
} from './tool-075-arterial-health-manager';

const valid = { systolic_mmhg: 120, diastolic_mmhg: 80 };

describe('Tool #075 strict input schema', () => {
  it('accepts the minimal BP pair and all optional fields', () => {
    expect(ArterialHealthInputSchema.safeParse(valid).success).toBe(true);
    const full = {
      ...valid,
      age: 40,
      total_cholesterol_mg_dl: 200,
      hdl_mg_dl: 50,
      triglycerides_mg_dl: 150,
      smoker: true,
    };
    expect(ArterialHealthInputSchema.safeParse(full).success).toBe(true);
  });

  it('rejects unknown, retired and AI-transfer keys', () => {
    for (const key of ['heart_rate_bpm', 'arterial_risk_score', 'stiffness_risk_band', 'aiContext', 'history']) {
      expect(ArterialHealthInputSchema.safeParse({ ...valid, [key]: 1 }).success).toBe(false);
    }
  });

  it('rejects reversed or equal systolic/diastolic', () => {
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: 100, diastolic_mmhg: 110 }).success).toBe(false);
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: 100, diastolic_mmhg: 100 }).success).toBe(false);
  });

  it('enforces inclusive plausibility bounds', () => {
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: AH_SYSTOLIC_MIN, diastolic_mmhg: AH_DIASTOLIC_MIN }).success).toBe(true);
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: AH_SYSTOLIC_MAX, diastolic_mmhg: AH_DIASTOLIC_MAX }).success).toBe(true);
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: AH_SYSTOLIC_MIN - 1, diastolic_mmhg: 50 }).success).toBe(false);
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: AH_SYSTOLIC_MAX + 1, diastolic_mmhg: 50 }).success).toBe(false);
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: 120, diastolic_mmhg: AH_DIASTOLIC_MIN - 1 }).success).toBe(false);
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: 120, diastolic_mmhg: AH_DIASTOLIC_MAX + 1 }).success).toBe(false);
  });

  it('enforces optional-field bounds and integer age', () => {
    expect(ArterialHealthInputSchema.safeParse({ ...valid, age: AH_AGE_MIN }).success).toBe(true);
    expect(ArterialHealthInputSchema.safeParse({ ...valid, age: AH_AGE_MAX }).success).toBe(true);
    expect(ArterialHealthInputSchema.safeParse({ ...valid, age: AH_AGE_MIN - 1 }).success).toBe(false);
    expect(ArterialHealthInputSchema.safeParse({ ...valid, age: AH_AGE_MAX + 1 }).success).toBe(false);
    expect(ArterialHealthInputSchema.safeParse({ ...valid, age: 40.5 }).success).toBe(false);
    for (const key of ['total_cholesterol_mg_dl', 'hdl_mg_dl', 'triglycerides_mg_dl'] as const) {
      const min = key === 'total_cholesterol_mg_dl' ? AH_TOTAL_CHOLESTEROL_MIN : key === 'hdl_mg_dl' ? AH_HDL_MIN : AH_TRIGLYCERIDES_MIN;
      const max = key === 'total_cholesterol_mg_dl' ? AH_TOTAL_CHOLESTEROL_MAX : key === 'hdl_mg_dl' ? AH_HDL_MAX : AH_TRIGLYCERIDES_MAX;
      expect(ArterialHealthInputSchema.safeParse({ ...valid, [key]: min }).success).toBe(true);
      expect(ArterialHealthInputSchema.safeParse({ ...valid, [key]: max }).success).toBe(true);
      expect(ArterialHealthInputSchema.safeParse({ ...valid, [key]: min - 1 }).success).toBe(false);
      expect(ArterialHealthInputSchema.safeParse({ ...valid, [key]: max + 1 }).success).toBe(false);
    }
  });

  it('rejects NaN, Infinity and string coercion', () => {
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: Number.NaN, diastolic_mmhg: 80 }).success).toBe(false);
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: Number.POSITIVE_INFINITY, diastolic_mmhg: 80 }).success).toBe(false);
    expect(ArterialHealthInputSchema.safeParse({ systolic_mmhg: '120', diastolic_mmhg: 80 }).success).toBe(false);
  });

  it('does not allow an arbitrary risk score in output', () => {
    const output = {
      toolId: 'mrx.tool.075-arterial-health-manager',
      toolSlug: 'tool-075-arterial-health-manager',
      calculatedAt: new Date().toISOString(),
      locale: 'en',
      unitSystem: 'metric',
      accessTier: 'free',
      snapshotType: 'draft',
      result: {
        age: null,
        systolic_mmhg: 120,
        diastolic_mmhg: 80,
        total_cholesterol_mg_dl: null,
        hdl_mg_dl: null,
        triglycerides_mg_dl: null,
        smoker: null,
        record_id: 'arterial-health-reading-v1',
        category: 'elevated',
        mean_arterial_pressure: 93.3,
        pulse_pressure: 40,
        tc_to_hdl_ratio: null,
        tg_to_hdl_ratio: null,
        follow_up_needed: false,
        arterial_risk_score: 'NOT_AVAILABLE',
        arterial_risk_reason: 'NO_VALIDATED_OUTCOME_MODEL',
        stiffness_risk_band: 'NOT_AVAILABLE',
        stiffness_reason: 'NO_DIRECT_STIFFNESS_MEASUREMENT',
        lipid_interpretation: 'NOT_AVAILABLE',
        lipid_reason: 'NO_CONSENSUS_RATIO_CUTOFF',
        diagnosis: 'NOT_AVAILABLE',
        diagnosis_reason: 'NO_APPROVED_DIAGNOSTIC_MODEL',
        clinical_assessment: 'NOT_AVAILABLE',
        clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
        emergency_determination: 'NOT_AVAILABLE',
        emergency_reason: 'SYMPTOM_AND_RECHECK_REQUIRED',
        reference_range: null,
        confidence: null,
        dataQuality: 'not_assessed',
        claims_suppressed: 10,
      },
      provenance: {
        source: 'manual',
        recordedAt: new Date().toISOString(),
        timezone: 'UTC',
        unit: 'mixed',
        originalUnit: 'mmHg + mg/dL',
        measurementMethod: 'test',
        confidence: null,
        dataQuality: 'not_assessed',
      },
      keyFindings: [{ code: 'X', labelAr: 'س', labelEn: 'X', value: 1, severity: 'info' }],
      seoLinks: {
        prevTool: { titleAr: 'س', titleEn: 'P', slug: 'tool-074-blood-pressure-tracker' },
        nextTool: { titleAr: 'س', titleEn: 'N', slug: 'tool-076-blood-viscosity-calculator' },
      },
    };
    expect(ArterialHealthOutputSchema.safeParse(output).success).toBe(true);
    const numeric = { ...output, result: { ...output.result, arterial_risk_score: 42 } };
    expect(ArterialHealthOutputSchema.safeParse(numeric).success).toBe(false);
    const extra = { ...output, result: { ...output.result, hidden_score: 42 } };
    expect(ArterialHealthOutputSchema.safeParse(extra).success).toBe(false);
  });
});
