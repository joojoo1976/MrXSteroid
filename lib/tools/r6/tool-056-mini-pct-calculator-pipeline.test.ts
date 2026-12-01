import { describe, expect, it } from 'vitest';
import { isToolOutput } from '@/lib/tools/contracts';
import {
  MINI_PCT_RESULT_UNIT,
  runMiniPct,
  toDescriptiveResult,
  type MiniPctBuildOptions,
} from './tool-056-mini-pct-calculator-pipeline';
import { calculateMiniPctTimeline } from '@/lib/tools/engines/tool-056-mini-pct-calculator';

const OPTIONS: MiniPctBuildOptions = {
  calculatedAt: '2026-11-25T04:30:00.000Z',
  recordedAt: '2026-11-25T04:29:59.000Z',
  locale: 'en',
  unitSystem: 'metric',
  snapshotType: 'submitted_snapshot',
  timezone: 'Asia/Riyadh',
  source: 'manual',
};

const INPUT = {
  last_dose_date: '2026-01-01',
  stated_interval_days: 28,
  stated_duration_days: 28,
};

const run = (input: unknown) => runMiniPct(input, OPTIONS);

describe('tool-056 R6.1 pipeline', () => {
  it('turns a valid input into a canonical envelope', () => {
    const outcome = run(INPUT);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.output.toolId).toBe('mrx.tool.056-mini-pct-calculator');
    expect(outcome.output.toolSlug).toBe('tool-056-mini-pct-calculator');
    expect(outcome.output.accessTier).toBe('free');
    expect(outcome.output.result.interval_end_date).toBe('2026-01-29');
    expect(outcome.output.result.duration_end_date).toBe('2026-02-26');
    expect(outcome.output.result.total_days).toBe(56);
    expect(outcome.output.result.unit).toBe(MINI_PCT_RESULT_UNIT);
    expect(isToolOutput(outcome.output)).toBe(true);
  });

  it('forwards the descriptive result only, never a washout, band or protocol', () => {
    const outcome = run(INPUT);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.output.result).not.toHaveProperty('washout_days');
    expect(outcome.output.result).not.toHaveProperty('pct_duration_days');
    expect(outcome.output.result).not.toHaveProperty('start_in_days');
    expect(outcome.output.result).not.toHaveProperty('band');
    expect(outcome.output.result).not.toHaveProperty('warnings');
    expect(outcome.output.result).not.toHaveProperty('referenceRange');
    expect(outcome.output.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(outcome.output.result.clinical_assessment_reason).toBe('PENDING_D_C4_D_CLIN');
  });

  it('carries honest provenance without invented confidence or a reference range', () => {
    const outcome = run(INPUT);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.output.provenance.source).toBe('manual');
    expect(outcome.output.provenance.confidence).toBeNull();
    expect(outcome.output.provenance.dataQuality).toBe('not_assessed');
    expect(outcome.output.provenance.unit).toBe('days');
    expect(outcome.output.provenance.timezone).toBe('Asia/Riyadh');
    expect(outcome.output.provenance).not.toHaveProperty('referenceRange');
    expect(outcome.output.calculatedAt).toBe('2026-11-25T04:30:00.000Z');
  });

  it('carries NOT_AVAILABLE as an important finding and no band finding', () => {
    const outcome = run(INPUT);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    const finding = outcome.output.keyFindings.find((item) => item.code === 'CLINICAL_ASSESSMENT');
    expect(finding?.value).toBe('NOT_AVAILABLE');
    expect(finding?.severity).toBe('important');
    const codes = outcome.output.keyFindings.map((item) => item.code);
    expect(codes).toContain('INTERVAL_END_DATE');
    expect(codes).toContain('DURATION_END_DATE');
    expect(codes).toContain('TOTAL_DAYS');
    expect(codes).not.toContain('WASHOUT');
    expect(codes).not.toContain('START_IN_DAYS');
    expect(codes).not.toContain('BAND');
    expect(codes).not.toContain('WARNING');
  });

  it('rejects a missing field', () => {
    const { stated_duration_days: _duration, ...missing } = INPUT;
    expect(run(missing).ok).toBe(false);
  });

  it('rejects an impossible calendar date', () => {
    expect(run({ ...INPUT, last_dose_date: '2026-02-30' }).ok).toBe(false);
    expect(run({ ...INPUT, last_dose_date: '2026-13-01' }).ok).toBe(false);
    expect(run({ ...INPUT, last_dose_date: '24/11/2026' }).ok).toBe(false);
  });

  it('rejects a fractional day count', () => {
    expect(run({ ...INPUT, stated_interval_days: 3.5 }).ok).toBe(false);
    expect(run({ ...INPUT, stated_duration_days: 1.5 }).ok).toBe(false);
  });

  it('rejects non-finite and out-of-range values', () => {
    expect(run({ ...INPUT, stated_interval_days: Number.NaN }).ok).toBe(false);
    expect(run({ ...INPUT, stated_duration_days: Number.POSITIVE_INFINITY }).ok).toBe(false);
    expect(run({ ...INPUT, stated_interval_days: 0 }).ok).toBe(false);
    expect(run({ ...INPUT, stated_duration_days: 366 }).ok).toBe(false);
  });

  it('rejects unknown keys', () => {
    expect(run({ ...INPUT, compound_class: '19nor' }).ok).toBe(false);
    expect(run({ ...INPUT, extra: 1 }).ok).toBe(false);
  });

  it('maps the engine result without recomputing arithmetic in the UI layer', () => {
    const engine = calculateMiniPctTimeline(INPUT);
    const descriptive = toDescriptiveResult(engine);
    expect(descriptive.interval_end_date).toBe(engine.interval_end_date);
    expect(descriptive.duration_end_date).toBe(engine.duration_end_date);
    expect(descriptive.total_days).toBe(engine.total_days);
    expect(descriptive.unit).toBe('days');
    expect(descriptive.clinical_assessment).toBe('NOT_AVAILABLE');
  });
});
