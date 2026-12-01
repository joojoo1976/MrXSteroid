import { describe, it, expect } from 'vitest';
import { calculateDhtRatio } from './tool-060-5-alpha-conversion-calculator';

const base = {
  testosterone_ng_dl: 800,
  dht_ng_dl: 80,
  assay_comparability: 'same_lab_same_assay' as const,
};

describe('tool-060 measured-ratio engine', () => {
  it('computes the arithmetic percentage ratio, not a conversion factor', () => {
    const r = calculateDhtRatio(base);
    expect(r.dht_testosterone_ratio_pct).toBe(10);
    expect(r.ratio_definition).toBe('measured-dht-over-testosterone-v1');
    expect(r.formula_id).toBe('ratio-arithmetic-v1');
    expect(r).not.toHaveProperty('dht_estimate_ng_dl');
    expect(r).not.toHaveProperty('est_conversion_pct');
    expect(r).not.toHaveProperty('suppression_pct');
    expect(r).not.toHaveProperty('band');
  });

  it('rounds to two decimals', () => {
    const r = calculateDhtRatio({ ...base, testosterone_ng_dl: 300, dht_ng_dl: 70 });
    expect(r.dht_testosterone_ratio_pct).toBe(23.33);
  });

  it('echoes measured inputs and marks comparability', () => {
    const same = calculateDhtRatio(base);
    expect(same.testosterone_ng_dl).toBe(800);
    expect(same.dht_ng_dl).toBe(80);
    expect(same.comparability_status).toBe('ESTABLISHED');

    const unknown = calculateDhtRatio({ ...base, assay_comparability: 'different_or_unknown' });
    expect(unknown.comparability_status).toBe('NOT_ESTABLISHED');
  });

  it('is deterministic and does not mutate input', () => {
    const input = { ...base };
    const a = calculateDhtRatio(input);
    const b = calculateDhtRatio(input);
    expect(a).toEqual(b);
    expect(input).toEqual(base);
  });

  it('handles allowable extremes without fabricating a band', () => {
    expect(calculateDhtRatio({ ...base, testosterone_ng_dl: 1, dht_ng_dl: 1000 }).dht_testosterone_ratio_pct).toBe(100000);
    expect(calculateDhtRatio({ ...base, testosterone_ng_dl: 5000, dht_ng_dl: 1 }).dht_testosterone_ratio_pct).toBe(0.02);
  });
});
