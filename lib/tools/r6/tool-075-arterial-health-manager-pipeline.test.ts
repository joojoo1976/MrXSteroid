import { describe, expect, it } from 'vitest';
import {
  calculateArterialHealthOutput,
  toArterialHealthResult,
  type ArterialHealthBuildOptions,
} from './tool-075-arterial-health-manager-pipeline';
import type { ArterialHealthInput } from '@/lib/tools/schemas/tool-075-arterial-health-manager';

const now = '2026-12-03T10:00:00.000Z';
const options: ArterialHealthBuildOptions = {
  calculatedAt: now,
  recordedAt: now,
  locale: 'en',
  unitSystem: 'metric',
  snapshotType: 'draft',
  timezone: 'UTC',
};

describe('Tool #075 guarded pipeline', () => {
  it('produces a canonical record with exact input echo and arithmetic only', () => {
    const input = {
      age: 52,
      systolic_mmhg: 155,
      diastolic_mmhg: 85,
      total_cholesterol_mg_dl: 260,
      hdl_mg_dl: 35,
      triglycerides_mg_dl: 210,
      smoker: true,
    };
    const run = calculateArterialHealthOutput(input, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.result).toMatchObject({
      age: 52,
      systolic_mmhg: 155,
      diastolic_mmhg: 85,
      total_cholesterol_mg_dl: 260,
      hdl_mg_dl: 35,
      triglycerides_mg_dl: 210,
      smoker: true,
      record_id: 'arterial-health-reading-v1',
      category: 'stage-2-hypertension',
      pulse_pressure: 70,
      mean_arterial_pressure: 108.3,
      tc_to_hdl_ratio: 7.4,
      tg_to_hdl_ratio: 6,
      arterial_risk_score: 'NOT_AVAILABLE',
      stiffness_risk_band: 'NOT_AVAILABLE',
      lipid_interpretation: 'NOT_AVAILABLE',
      diagnosis: 'NOT_AVAILABLE',
      clinical_assessment: 'NOT_AVAILABLE',
      emergency_determination: 'NOT_AVAILABLE',
      reference_range: null,
      confidence: null,
      dataQuality: 'not_assessed',
      claims_suppressed: 10,
    });
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.dataQuality).toBe('not_assessed');
    expect(run.output.keyFindings).toHaveLength(12);
    expect(run.output.seoLinks.prevTool.slug).toBe('tool-074-blood-pressure-tracker');
    expect(run.output.seoLinks.nextTool.slug).toBe('tool-076-blood-viscosity-calculator');
  });

  it('returns null ratios when the optional lipid pair is absent', () => {
    const run = calculateArterialHealthOutput({ systolic_mmhg: 115, diastolic_mmhg: 75 }, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.result.tc_to_hdl_ratio).toBeNull();
    expect(run.output.result.tg_to_hdl_ratio).toBeNull();
    expect(run.output.result.age).toBeNull();
    expect(run.output.result.smoker).toBeNull();
  });

  it('flags a severe-range recheck but never an emergency', () => {
    const run = calculateArterialHealthOutput({ systolic_mmhg: 190, diastolic_mmhg: 130 }, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.result.follow_up_needed).toBe(true);
    expect(run.output.result.emergency_determination).toBe('NOT_AVAILABLE');
    expect(run.output.result.emergency_reason).toBe('SYMPTOM_AND_RECHECK_REQUIRED');
  });

  it('rejects unknown and retired keys before the engine', () => {
    const run = calculateArterialHealthOutput(
      { systolic_mmhg: 120, diastolic_mmhg: 80, heart_rate_bpm: 70 } as unknown as ArterialHealthInput,
      options,
    );
    expect(run.ok).toBe(false);
  });

  it('rejects reversed, non-finite and malformed timestamps', () => {
    expect(calculateArterialHealthOutput({ systolic_mmhg: 100, diastolic_mmhg: 110 }, options).ok).toBe(false);
    expect(calculateArterialHealthOutput({ systolic_mmhg: Number.NaN, diastolic_mmhg: 80 }, options).ok).toBe(false);
    expect(calculateArterialHealthOutput({ systolic_mmhg: 120, diastolic_mmhg: 80 }, { ...options, calculatedAt: 'not-a-date' }).ok).toBe(false);
  });

  it('maps optional values to null without rounding the inputs', () => {
    const result = toArterialHealthResult({
      age: 33,
      systolic_mmhg: 121,
      diastolic_mmhg: 79,
      record_id: 'arterial-health-reading-v1',
    });
    expect(result.age).toBe(33);
    expect(result.systolic_mmhg).toBe(121);
    expect(result.diastolic_mmhg).toBe(79);
    expect(result.tc_to_hdl_ratio).toBeNull();
    expect(result.category).toBe('elevated');
  });
});
