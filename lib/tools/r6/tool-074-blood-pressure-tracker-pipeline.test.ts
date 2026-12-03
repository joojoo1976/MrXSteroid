import { describe, it, expect } from 'vitest';
import { calculateBloodPressureOutput, runBloodPressureCalculator, toBloodPressureResult } from './tool-074-blood-pressure-tracker-pipeline';
import {
  BloodPressureInputSchema,
  BloodPressureObservationSchema,
  BloodPressureOutputSchema,
} from '../schemas/tool-074-blood-pressure-tracker';

const OPTS = {
  calculatedAt: '2026-12-03T00:00:00.000Z',
  recordedAt: '2026-12-03T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

describe('Tool #074 guarded pipeline', () => {
  it('produces the canonical ToolOutput envelope from validated input', () => {
    const run = calculateBloodPressureOutput({ systolic_mmhg: 120, diastolic_mmhg: 80 }, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.toolId).toBe('mrx.tool.074-blood-pressure-tracker');
    expect(run.output.toolSlug).toBe('tool-074-blood-pressure-tracker');
    expect(run.output.result.systolic_mmhg).toBe(120);
    expect(run.output.result.diastolic_mmhg).toBe(80);
    expect(run.output.result.category).toBe('stage-1-hypertension');
    expect(run.output.result.mean_arterial_pressure).toBe(93.3);
    expect(run.output.result.diagnosis).toBe('NOT_AVAILABLE');
    expect(run.output.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(run.output.result.emergency_determination).toBe('NOT_AVAILABLE');
    expect(run.output.result.reference_range).toBeNull();
    expect(run.output.result.confidence).toBeNull();
    expect(run.output.provenance.unit).toBe('mmHg');
    expect(run.output.keyFindings.some((finding) => finding.code === 'BP_CATEGORY')).toBe(true);
    expect(BloodPressureOutputSchema.safeParse(run.output).success).toBe(true);
  });

  it('returns { ok: false } rather than raw engine output for invalid input', () => {
    const run = calculateBloodPressureOutput({ systolic_mmhg: 100, diastolic_mmhg: 110 }, OPTS);
    expect(run.ok).toBe(false);
    if (!run.ok) expect(run).not.toHaveProperty('output');
  });

  it('does not accept heart rate or unapproved medication context', () => {
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 120, diastolic_mmhg: 80, heart_rate_bpm: 60 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 120, diastolic_mmhg: 80, on_antihypertensive_medication: false }).success).toBe(false);
  });

  it('keeps the observation exact and strict', () => {
    const observation = { systolic_mmhg: 181, diastolic_mmhg: 121, record_id: 'blood-pressure-reading-v1' } as const;
    expect(BloodPressureObservationSchema.safeParse(observation).success).toBe(true);
    expect(BloodPressureObservationSchema.safeParse({ ...observation, heart_rate_bpm: 60 }).success).toBe(false);
    const result = toBloodPressureResult(observation);
    expect(result.category).toBe('severe-range');
    expect(result.follow_up_needed).toBe(true);
  });

  it('rejects an output with an added unapproved field', () => {
    const run = calculateBloodPressureOutput({ systolic_mmhg: 115, diastolic_mmhg: 75 }, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(BloodPressureOutputSchema.safeParse({ ...run.output, aiContext: {} }).success).toBe(false);
    expect(BloodPressureOutputSchema.safeParse({ ...run.output, result: { ...run.output.result, risk_score: 4 } }).success).toBe(false);
  });

  it('exposes the same guarded function under the calculator alias', () => {
    expect(runBloodPressureCalculator).toBe(calculateBloodPressureOutput);
  });
});