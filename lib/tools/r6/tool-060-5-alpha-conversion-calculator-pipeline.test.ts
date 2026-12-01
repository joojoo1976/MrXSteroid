import { describe, expect, it } from 'vitest';
import { runDhtRatio } from './tool-060-5-alpha-conversion-calculator-pipeline';

const options = {
  calculatedAt: '2026-11-29T00:00:00.000Z',
  recordedAt: '2026-11-29T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};
const input = { testosterone_ng_dl: 800, dht_ng_dl: 80, assay_comparability: 'same_lab_same_assay' as const };

describe('tool-060 guarded pipeline', () => {
  it('returns a canonical envelope with a measured ratio only', () => {
    const run = runDhtRatio(input, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.toolId).toBe('mrx.tool.060-5-alpha-conversion-calculator');
    expect(run.output.result.dht_testosterone_ratio_pct).toBe(10);
    expect(run.output.result.conversion_fraction).toBe('NOT_AVAILABLE');
    expect(run.output.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(run.output.result.reference_range).toBeNull();
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.unit).toBe('%');
  });

  it('rejects missing, extra, non-finite, out-of-range and invalid assay input', () => {
    expect(runDhtRatio({ ...input, dht_ng_dl: undefined }, options).ok).toBe(false);
    expect(runDhtRatio({ ...input, extra: 1 }, options).ok).toBe(false);
    expect(runDhtRatio({ ...input, dht_ng_dl: Number.NaN }, options).ok).toBe(false);
    expect(runDhtRatio({ ...input, testosterone_ng_dl: 5001 }, options).ok).toBe(false);
    expect(runDhtRatio({ ...input, dht_ng_dl: 0 }, options).ok).toBe(false);
    expect(runDhtRatio({ ...input, assay_comparability: 'assumed' }, options).ok).toBe(false);
  });

  it('never produces a conversion estimate, band, suppression or dose', () => {
    const run = runDhtRatio(input, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.result).not.toHaveProperty('dht_estimate_ng_dl');
    expect(run.output.result).not.toHaveProperty('est_conversion_pct');
    expect(run.output.result).not.toHaveProperty('suppression_pct');
    expect(run.output.result).not.toHaveProperty('band');
    expect(run.output.result).not.toHaveProperty('dose');
  });

  it('is deterministic for identical input', () => {
    const a = runDhtRatio(input, options);
    const b = runDhtRatio(input, options);
    expect(a.ok && b.ok && a.output.result).toEqual(b.ok ? b.output.result : null);
  });
});
