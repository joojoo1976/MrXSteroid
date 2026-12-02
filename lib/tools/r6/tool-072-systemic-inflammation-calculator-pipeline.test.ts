import { describe, expect, it } from 'vitest';
import {
  calculateSystemicInflammationOutput,
  toDescriptiveSystemicInflammationResult,
} from './tool-072-systemic-inflammation-calculator-pipeline';
import { SystemicInflammationOutputSchema } from '@/lib/tools/schemas/tool-072-systemic-inflammation-calculator';

const OPTIONS = {
  calculatedAt: '2026-12-02T00:00:00.000Z',
  recordedAt: '2026-12-02T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

const input = {
  hs_crp_mg_l: 0.8,
  waist_circumference_cm: 85,
  sleep_hours_per_night: 7.5,
  smoker_or_heavy_alcohol: false,
  chronic_joint_pain: true,
};

describe('Tool #072 pipeline', () => {
  it('runs strict input -> observation -> descriptive result -> canonical output', () => {
    const run = calculateSystemicInflammationOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(SystemicInflammationOutputSchema.safeParse(run.output).success).toBe(true);
    expect(run.output.toolId).toBe('mrx.tool.072-systemic-inflammation-calculator');
    expect(run.output.toolSlug).toBe('tool-072-systemic-inflammation-calculator');
    expect(run.output.result.hs_crp_mg_l).toBe(0.8);
    expect(run.output.result.waist_circumference_cm).toBe(85);
    expect(run.output.result.sleep_hours_per_night).toBe(7.5);
    expect(run.output.result.smoker_or_heavy_alcohol).toBe(false);
    expect(run.output.result.chronic_joint_pain).toBe(true);
  });

  it('suppresses the score, risk band, CRP context, recommendation, warning and clinical assessment', () => {
    const run = calculateSystemicInflammationOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const result = run.output.result;
    expect(result.inflammation_risk_score).toBe('NOT_AVAILABLE');
    expect(result.risk_band).toBe('NOT_AVAILABLE');
    expect(result.crp_context).toBe('NOT_AVAILABLE');
    expect(result.key_recommendations).toBe('NOT_AVAILABLE');
    expect(result.warnings).toBe('NOT_AVAILABLE');
    expect(result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(result.reference_range).toBeNull();
    expect(result.confidence).toBeNull();
    expect(result.dataQuality).toBe('not_assessed');
    expect(result.claims_suppressed).toBe(15);
  });

  it('returns null, not zero, for an omitted hs-CRP', () => {
    const { hs_crp_mg_l: _omitted, ...withoutCrp } = input;
    const run = calculateSystemicInflammationOutput(withoutCrp, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.result.hs_crp_mg_l).toBeNull();
    const finding = run.output.keyFindings.find((item) => item.code === 'HS_CRP');
    expect(finding?.value).toBe('NOT_PROVIDED');
  });

  it('emits exactly ten key findings, including the five exact entries', () => {
    const run = calculateSystemicInflammationOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.keyFindings).toHaveLength(10);
    expect(run.output.keyFindings.map((item) => item.code)).toEqual([
      'HS_CRP',
      'WAIST_CIRCUMFERENCE',
      'SLEEP_HOURS',
      'SMOKER_OR_HEAVY_ALCOHOL',
      'CHRONIC_JOINT_PAIN',
      'INFLAMMATION_RISK_SCORE',
      'RISK_BAND',
      'CRP_CONTEXT',
      'WARNINGS',
      'CLINICAL_ASSESSMENT',
    ]);
  });

  it('labels the provenance as an observation record, not a score', () => {
    const run = calculateSystemicInflammationOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.provenance.unit).toBe('observation');
    expect(run.output.provenance.originalUnit).toBe('mg/L + cm + hours/night + yes/no');
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.dataQuality).toBe('not_assessed');
    expect(run.output.provenance.measurementMethod).toContain('Not a validated inflammation instrument');
  });

  it('fails closed on invalid or retired input', () => {
    expect(calculateSystemicInflammationOutput({ ...input, waist_circumference_cm: 59 }, OPTIONS).ok).toBe(false);
    expect(calculateSystemicInflammationOutput({ ...input, hs_crp_mg_l: 0 }, OPTIONS).ok).toBe(false);
    expect(calculateSystemicInflammationOutput({ ...input, inflammation_risk_score: 10 } as never, OPTIONS).ok).toBe(false);
  });

  it('fails closed on an invalid timestamp instead of emitting a raw result', () => {
    expect(calculateSystemicInflammationOutput(input, { ...OPTIONS, calculatedAt: 'not-a-date' }).ok).toBe(false);
  });

  it('does not mutate its input', () => {
    const copy = { ...input };
    calculateSystemicInflammationOutput(copy, OPTIONS);
    expect(copy).toEqual(input);
  });

  it('makes every finding traceable to an entered value or NOT_AVAILABLE', () => {
    const run = calculateSystemicInflammationOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    for (const finding of run.output.keyFindings) {
      expect([0.8, 85, 7.5, 'yes', 'no', 'NOT_AVAILABLE']).toContain(finding.value);
    }
  });

  it('builds the descriptive extension without recalculating', () => {
    const result = toDescriptiveSystemicInflammationResult({
      hs_crp_mg_l: 4.5,
      waist_circumference_cm: 106,
      sleep_hours_per_night: 5,
      smoker_or_heavy_alcohol: true,
      chronic_joint_pain: true,
      record_id: 'systemic-inflammation-observation-record-v1',
    });
    expect(result.inflammation_risk_score).toBe('NOT_AVAILABLE');
    expect(result.risk_band).toBe('NOT_AVAILABLE');
    expect(result.crp_context).toBe('NOT_AVAILABLE');
    expect(result.warnings).toBe('NOT_AVAILABLE');
  });
});
