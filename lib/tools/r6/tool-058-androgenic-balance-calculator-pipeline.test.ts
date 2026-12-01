import { describe, expect, it } from 'vitest';
import { isToolOutput } from '@/lib/tools/contracts';
import {
  buildAndrogenicBalanceOutputFromResult,
  calculateAndrogenicBalanceOutput,
  runAndrogenicBalance,
  toDescriptiveResult,
} from './tool-058-androgenic-balance-calculator-pipeline';
import { calculateAndrogenicBalance } from '@/lib/tools/engines/tool-058-androgenic-balance-calculator';

const OPTIONS = {
  calculatedAt: '2026-11-28T00:00:00.000Z',
  recordedAt: '2026-11-28T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

const INPUT = { dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 };

describe('tool-058 guarded pipeline', () => {
  it('produces a canonical envelope with the registry identity', () => {
    const run = runAndrogenicBalance(INPUT, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(isToolOutput(run.output)).toBe(true);
    expect(run.output.toolId).toBe('mrx.tool.058-androgenic-balance-calculator');
    expect(run.output.toolSlug).toBe('tool-058-androgenic-balance-calculator');
    expect(run.output.result.dht_t_ratio_pct_display).toBe(7.5);
    expect(run.output.result.e2_t_ratio_pct_display).toBe(0.44);
  });

  it('marks clinical assessment and status NOT_AVAILABLE and the range null', () => {
    const out = calculateAndrogenicBalanceOutput(INPUT, OPTIONS);
    expect(out.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(out.result.clinical_assessment_reason).toBe('PENDING_D_C4_D_CLIN');
    expect(out.result.status_classification).toBe('NOT_AVAILABLE');
    expect(out.result.reference_range).toBeNull();
  });

  it('never invents provenance confidence or a reference range', () => {
    const out = calculateAndrogenicBalanceOutput(INPUT, OPTIONS);
    expect(out.provenance.confidence).toBeNull();
    expect(out.provenance.dataQuality).toBe('not_assessed');
    expect(out.provenance.unit).toBe('%');
    expect(out.provenance).not.toHaveProperty('referenceRange');
    expect(out.provenance.measurementMethod).toContain('not a clinical assessment');
  });

  it('exposes only descriptive key findings', () => {
    const out = calculateAndrogenicBalanceOutput(INPUT, OPTIONS);
    expect(new Set(out.keyFindings.map((finding) => finding.code))).toEqual(
      new Set(['DHT_T_RATIO', 'E2_T_RATIO', 'CLINICAL_ASSESSMENT']),
    );
    expect(out.keyFindings.every((finding) => finding.severity === 'info' || finding.severity === 'important')).toBe(true);
    expect(out.keyFindings.map((finding) => finding.value)).not.toContain('balanced');
  });

  it('rejects a missing, extra, non-finite or out-of-domain input before the engine', () => {
    for (const bad of [
      {},
      { ...INPUT, extra: 1 },
      { ...INPUT, dht_ng_dl: Number.NaN },
      { ...INPUT, testosterone_ng_dl: 49 },
      { ...INPUT, estradiol_pg_ml: '35' },
      null,
      'input',
    ]) {
      const run = runAndrogenicBalance(bad, OPTIONS);
      expect(run.ok, JSON.stringify(bad)).toBe(false);
    }
  });

  it('keeps the descriptive conversion identical to the engine result', () => {
    const engine = calculateAndrogenicBalance(INPUT);
    const descriptive = toDescriptiveResult(engine);
    expect(descriptive.dht_t_ratio_pct).toBe(engine.dht_t_ratio_pct);
    expect(descriptive.reference_range).toBeNull();
  });

  it('builds from a validated engine result without re-running the engine', () => {
    const out = buildAndrogenicBalanceOutputFromResult(calculateAndrogenicBalance(INPUT), OPTIONS);
    expect(out.result.dht_ng_dl).toBe(60);
    expect(out.calculatedAt).toBe(OPTIONS.calculatedAt);
    expect(out.locale).toBe('en');
  });

  it('is deterministic for the same input and options', () => {
    expect(calculateAndrogenicBalanceOutput(INPUT, OPTIONS)).toEqual(
      calculateAndrogenicBalanceOutput(INPUT, OPTIONS),
    );
  });
});