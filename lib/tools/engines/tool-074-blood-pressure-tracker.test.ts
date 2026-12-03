import { describe, it, expect } from 'vitest';
import { categorizeBloodPressure, recordBloodPressureReading, trackBloodPressure } from './tool-074-blood-pressure-tracker';
import { BloodPressureInputSchema, BloodPressureResultSchema } from '../schemas/tool-074-blood-pressure-tracker';

describe('Tool #074 — AHA/ACC 2025 adult reading engine', () => {
  it('classifies normal and computes MAP and pulse pressure', () => {
    const res = trackBloodPressure({ systolic_mmhg: 115, diastolic_mmhg: 75 });
    expect(res.category).toBe('normal');
    expect(res.pulse_pressure).toBe(40);
    expect(res.mean_arterial_pressure).toBe(88.3);
    expect(res.follow_up_needed).toBe(false);
  });

  it('classifies elevated only when systolic is 120–129 and diastolic is below 80', () => {
    expect(categorizeBloodPressure(119, 79)).toBe('normal');
    expect(categorizeBloodPressure(120, 79)).toBe('elevated');
    expect(categorizeBloodPressure(129, 79)).toBe('elevated');
    expect(categorizeBloodPressure(129, 80)).toBe('stage-1-hypertension');
    expect(categorizeBloodPressure(130, 70)).toBe('stage-1-hypertension');
  });

  it('classifies stage 1 by either 130–139 systolic or 80–89 diastolic', () => {
    expect(categorizeBloodPressure(139, 89)).toBe('stage-1-hypertension');
    expect(categorizeBloodPressure(140, 70)).toBe('stage-2-hypertension');
    expect(categorizeBloodPressure(120, 90)).toBe('stage-2-hypertension');
  });

  it('classifies stage 2 and keeps the strict severe boundary', () => {
    expect(categorizeBloodPressure(180, 120)).toBe('stage-2-hypertension');
    expect(categorizeBloodPressure(181, 120)).toBe('severe-range');
    expect(categorizeBloodPressure(180, 121)).toBe('severe-range');
    const severe = trackBloodPressure({ systolic_mmhg: 190, diastolic_mmhg: 110 });
    expect(severe.category).toBe('severe-range');
    expect(severe.follow_up_needed).toBe(true);
    expect(BloodPressureResultSchema.safeParse({
      ...recordBloodPressureReading({ systolic_mmhg: 190, diastolic_mmhg: 110 }),
      ...severe,
      diagnosis: 'NOT_AVAILABLE',
      diagnosis_reason: 'NO_APPROVED_DIAGNOSTIC_MODEL',
      clinical_assessment: 'NOT_AVAILABLE',
      clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
      emergency_determination: 'NOT_AVAILABLE',
      emergency_reason: 'SYMPTOM_AND_RECHECK_REQUIRED',
      reference_range: null,
      confidence: null,
      dataQuality: 'not_assessed',
      claims_suppressed: 8,
    }).success).toBe(true);
  });

  it('rejects reversed, non-finite, out-of-range and extra fields', () => {
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 100, diastolic_mmhg: 110 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 120, diastolic_mmhg: 80, heart_rate_bpm: 60 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 120, diastolic_mmhg: 80, on_antihypertensive_medication: false }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: Number.NaN, diastolic_mmhg: 80 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 69, diastolic_mmhg: 40 }).success).toBe(false);
    expect(() => recordBloodPressureReading({ systolic_mmhg: 100, diastolic_mmhg: 110 })).toThrow();
    const highDifference = trackBloodPressure({ systolic_mmhg: 240, diastolic_mmhg: 40 });
    expect(highDifference.pulse_pressure).toBe(200);
  });
});
