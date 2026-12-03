import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BP_CATEGORIES,
  BP_CLAIMS_SUPPRESSED,
  BP_RECORD_ID,
  BloodPressureInputSchema,
  BloodPressureObservationSchema,
  BloodPressureOutputSchema,
  BloodPressureResultSchema,
} from './tool-074-blood-pressure-tracker';

const input = { systolic_mmhg: 120, diastolic_mmhg: 80 };

const result = {
  systolic_mmhg: 120,
  diastolic_mmhg: 80,
  record_id: BP_RECORD_ID,
  category: 'stage-1-hypertension',
  mean_arterial_pressure: 93.3,
  pulse_pressure: 40,
  follow_up_needed: true,
  diagnosis: 'NOT_AVAILABLE',
  diagnosis_reason: 'NO_APPROVED_DIAGNOSTIC_MODEL',
  clinical_assessment: 'NOT_AVAILABLE',
  clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
  emergency_determination: 'NOT_AVAILABLE',
  emergency_reason: 'SYMPTOM_AND_RECHECK_REQUIRED',
  reference_range: null,
  confidence: null,
  dataQuality: 'not_assessed',
  claims_suppressed: BP_CLAIMS_SUPPRESSED,
};

const output = {
  toolId: 'mrx.tool.074-blood-pressure-tracker',
  toolSlug: 'tool-074-blood-pressure-tracker',
  calculatedAt: '2026-12-03T00:00:00.000Z',
  locale: 'en',
  unitSystem: 'metric',
  accessTier: 'free',
  snapshotType: 'submitted_snapshot',
  result,
  provenance: {
    source: 'manual',
    recordedAt: '2026-12-03T00:00:00.000Z',
    timezone: 'Africa/Cairo',
    unit: 'mmHg',
    originalUnit: 'mmHg',
    measurementMethod: 'one manually entered adult reading; no device validation',
    confidence: null,
    dataQuality: 'not_assessed',
  },
  keyFindings: [{ code: 'BP_CATEGORY', labelAr: 'الفئة', labelEn: 'Category', value: 'stage-1-hypertension', severity: 'monitor' }],
  seoLinks: {
    prevTool: { titleAr: 'المناعة', titleEn: 'Immune System Optimizer', slug: 'tool-073-immune-system-optimizer' },
    nextTool: { titleAr: 'صحة الشرايين', titleEn: 'Arterial Health Manager', slug: 'tool-075-arterial-health-manager' },
  },
};

describe('Tool 074 strict schemas', () => {
  it('accepts one plausible adult reading', () => {
    expect(BloodPressureInputSchema.parse(input)).toEqual(input);
  });

  it('rejects unknown and retired keys instead of stripping them', () => {
    expect(BloodPressureInputSchema.safeParse({ ...input, heart_rate_bpm: 72 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ ...input, on_antihypertensive_medication: false }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ ...input, age: 40 }).success).toBe(false);
  });

  it('rejects missing, non-finite and out-of-bounds values', () => {
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 120 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: Number.NaN, diastolic_mmhg: 80 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 69, diastolic_mmhg: 40 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 241, diastolic_mmhg: 80 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 120, diastolic_mmhg: 39 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 120, diastolic_mmhg: 151 }).success).toBe(false);
  });

  it('rejects a systolic value that is not above diastolic', () => {
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 80, diastolic_mmhg: 80 }).success).toBe(false);
    expect(BloodPressureInputSchema.safeParse({ systolic_mmhg: 100, diastolic_mmhg: 110 }).success).toBe(false);
  });

  it('requires the exact record id in the observation echo', () => {
    expect(BloodPressureObservationSchema.parse({ ...input, record_id: BP_RECORD_ID })).toEqual({ ...input, record_id: BP_RECORD_ID });
    expect(BloodPressureObservationSchema.safeParse({ ...input, record_id: 'other' }).success).toBe(false);
    expect(BloodPressureObservationSchema.safeParse(input).success).toBe(false);
  });

  it('freezes all clinical conclusions as literals and null provenance', () => {
    expect(result.diagnosis).toBe('NOT_AVAILABLE');
    expect(result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(result.emergency_determination).toBe('NOT_AVAILABLE');
    expect(result.reference_range).toBeNull();
    expect(result.confidence).toBeNull();
    expect(result.dataQuality).toBe('not_assessed');
    expect(BloodPressureResultSchema.safeParse({ ...result, diagnosis: 'hypertension' }).success).toBe(false);
    expect(BloodPressureResultSchema.safeParse({ ...result, confidence: 0.8 }).success).toBe(false);
    expect(BloodPressureResultSchema.safeParse({ ...result, claims_suppressed: 7 }).success).toBe(false);
  });

  it('rejects any result key outside the contract', () => {
    expect(BloodPressureResultSchema.safeParse({ ...result, risk_score: 3 }).success).toBe(false);
    expect(BloodPressureResultSchema.safeParse({ ...result, medication_change: 'reduce' }).success).toBe(false);
  });

  it('rejects any canonical output key outside the contract', () => {
    expect(BloodPressureOutputSchema.parse(output)).toEqual(output);
    expect(BloodPressureOutputSchema.safeParse({ ...output, aiContext: { systolic: 120 } }).success).toBe(false);
    expect(BloodPressureOutputSchema.safeParse({ ...output, history: [] }).success).toBe(false);
    expect(BloodPressureOutputSchema.safeParse({ ...output, keyFindings: [{ code: 'x' }] }).success).toBe(false);
    const { result: _result, ...withoutResult } = output;
    expect(BloodPressureOutputSchema.safeParse(withoutResult).success).toBe(false);
  });

  it('has five category literals and eight suppressed claims', () => {
    expect(BP_CATEGORIES).toEqual(['normal', 'elevated', 'stage-1-hypertension', 'stage-2-hypertension', 'severe-range']);
    expect(BP_CLAIMS_SUPPRESSED).toBe(8);
  });

  it('contains no runtime z.any escape hatch', () => {
    const source = fs.readFileSync(path.join(process.cwd(), 'lib/tools/schemas/tool-074-blood-pressure-tracker.ts'), 'utf8');
    expect(source).not.toContain('z.any');
    expect(source).not.toContain('.passthrough()');
    expect(source).not.toContain('.catchall(');
  });
});
