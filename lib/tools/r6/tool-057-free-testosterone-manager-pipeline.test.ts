import { describe, expect, it } from 'vitest';
import { isToolOutput } from '@/lib/tools/contracts';
import {
  FREE_T_RESULT_UNIT,
  calculateFreeTestosteroneOutput,
  runFreeTestosterone,
  toDescriptiveResult,
  type FreeTestosteroneBuildOptions,
} from './tool-057-free-testosterone-manager-pipeline';
import { calculateFreeTestosterone } from '@/lib/tools/engines/tool-057-free-testosterone-manager';

const OPTIONS: FreeTestosteroneBuildOptions = {
  calculatedAt: '2026-11-27T09:30:00.000Z',
  recordedAt: '2026-11-27T09:29:59.000Z',
  locale: 'en',
  unitSystem: 'metric',
  snapshotType: 'submitted_snapshot',
  timezone: 'Asia/Riyadh',
  source: 'manual',
};

const INPUT = { total_test_ng_dl: 500, shbg_nmol_l: 30, albumin_g_dl: 4.2 };

const run = (input: unknown) => runFreeTestosterone(input, OPTIONS);

describe('tool-057 R6.1 pipeline', () => {
  it('turns a valid input into a canonical envelope', () => {
    const outcome = run(INPUT);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.output.toolId).toBe('mrx.tool.057-free-testosterone-manager');
    expect(outcome.output.toolSlug).toBe('tool-057-free-testosterone-manager');
    expect(outcome.output.accessTier).toBe('free');
    expect(outcome.output.result.free_t_pg_ml_display).toBe(112.4);
    expect(outcome.output.result.free_t_pct_display).toBe(2.25);
    expect(outcome.output.result.formula_id).toBe('vermeulen-albumin-binding');
    expect(outcome.output.result.constants_id).toBe('FREE_T_CONSTANTS_V1');
    expect(outcome.output.result.unit).toBe(FREE_T_RESULT_UNIT);
    expect(isToolOutput(outcome.output)).toBe(true);
  });

  it('forwards the descriptive result only, never a band, warning or reference range', () => {
    const outcome = run(INPUT);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.output.result).not.toHaveProperty('band');
    expect(outcome.output.result).not.toHaveProperty('warnings');
    expect(outcome.output.result).not.toHaveProperty('referenceRange');
    expect(outcome.output.result).not.toHaveProperty('confidence');
    expect(outcome.output.result.reference_range).toBeNull();
    expect(outcome.output.result.status_classification).toBe('NOT_AVAILABLE');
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
    expect(outcome.output.provenance.unit).toBe('pg/mL');
    expect(outcome.output.provenance.timezone).toBe('Asia/Riyadh');
    expect(outcome.output.provenance.measurementMethod).toContain('not a laboratory measurement');
    expect(outcome.output.provenance).not.toHaveProperty('referenceRange');
    expect(outcome.output.calculatedAt).toBe('2026-11-27T09:30:00.000Z');
  });

  it('carries NOT_AVAILABLE as an important finding and no band finding', () => {
    const outcome = run(INPUT);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    const finding = outcome.output.keyFindings.find((item) => item.code === 'CLINICAL_ASSESSMENT');
    expect(finding?.value).toBe('NOT_AVAILABLE');
    expect(finding?.severity).toBe('important');
    const codes = outcome.output.keyFindings.map((item) => item.code);
    expect([...codes].sort()).toEqual(['CLINICAL_ASSESSMENT', 'FORMULA', 'FREE_PCT', 'FREE_T']);
    expect(codes).not.toContain('BAND');
    expect(codes).not.toContain('WARNING');
  });

  it('rejects a missing field, an unknown field and a numeric string', () => {
    const { albumin_g_dl: _albumin, ...missing } = INPUT;
    expect(run(missing).ok).toBe(false);
    expect(run({ ...INPUT, free_t_pg_ml: 112.4 }).ok).toBe(false);
    expect(run({ ...INPUT, total_test_ng_dl: '500' }).ok).toBe(false);
    expect(run(null).ok).toBe(false);
    expect(run(undefined).ok).toBe(false);
  });

  it('rejects non-finite and out-of-range values', () => {
    for (const bad of [
      { ...INPUT, total_test_ng_dl: Number.NaN },
      { ...INPUT, shbg_nmol_l: Number.POSITIVE_INFINITY },
      { ...INPUT, albumin_g_dl: Number.NEGATIVE_INFINITY },
      { ...INPUT, total_test_ng_dl: 9 },
      { ...INPUT, total_test_ng_dl: 3001 },
      { ...INPUT, shbg_nmol_l: 4 },
      { ...INPUT, albumin_g_dl: 7 },
      { ...INPUT, albumin_g_dl: 0 },
    ]) {
      expect(run(bad).ok).toBe(false);
    }
  });

  it('accepts both declared bounds and stays finite', () => {
    for (const low of [
      { total_test_ng_dl: 10, shbg_nmol_l: 5, albumin_g_dl: 3 },
      { total_test_ng_dl: 3000, shbg_nmol_l: 200, albumin_g_dl: 6 },
    ]) {
      const outcome = run(low);
      expect(outcome.ok).toBe(true);
      if (!outcome.ok) return;
      expect(Number.isFinite(outcome.output.result.free_t_pg_ml)).toBe(true);
      expect(outcome.output.result.free_t_pg_ml).toBeGreaterThan(0);
    }
  });

  it('is deterministic for the same input and options', () => {
    const first = run(INPUT);
    const second = run(INPUT);
    expect(second).toEqual(first);
  });

  it('maps the engine result without recomputing or re-rounding it', () => {
    const engine = calculateFreeTestosterone(INPUT);
    const descriptive = toDescriptiveResult(engine);
    expect(descriptive.free_t_pg_ml).toBe(engine.free_t_pg_ml);
    expect(descriptive.free_t_pct).toBe(engine.free_t_pct);
    expect(descriptive.free_t_pg_ml_display).toBe(engine.free_t_pg_ml_display);
    expect(descriptive.total_test_nmol_l).toBe(engine.total_test_nmol_l);
    const output = calculateFreeTestosteroneOutput(INPUT, OPTIONS);
    expect(output.result).toEqual(descriptive);
  });
});
