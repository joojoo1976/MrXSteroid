import { describe, expect, it } from 'vitest';
import {
  calculateExposureOutput,
  runAromataseCalculator,
  toDescriptiveExposureResult,
} from './tool-065-aromatase-conversion-calculator-pipeline';
import { calculateTestosteroneExposure } from '../engines/tool-065-aromatase-conversion-calculator';

const options = {
  calculatedAt: '2026-12-01T00:00:00.000Z',
  recordedAt: '2026-12-01T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

describe('tool-065 guarded pipeline', () => {
  it('builds the canonical envelope for 200 mg × 3', () => {
    const out = calculateExposureOutput({ testosterone_mg_per_dose: 200, doses_per_week: 3 }, options);
    expect(out.toolId).toBe('mrx.tool.065-aromatase-conversion-calculator');
    expect(out.toolSlug).toBe('tool-065-aromatase-conversion-calculator');
    expect(out.result.weekly_testosterone_mg).toBe(600);
    expect(out.result.daily_average_testosterone_mg).toBe(85.7);
    expect(out.provenance.unit).toBe('mg/week');
    expect(out.provenance.confidence).toBeNull();
    expect(out.provenance.dataQuality).toBe('not_assessed');
    expect('referenceRange' in out.provenance).toBe(false);
  });

  it('keeps E2, rate, band and recommendation explicitly unavailable', () => {
    const result = toDescriptiveExposureResult(
      calculateTestosteroneExposure({ testosterone_mg_per_dose: 100, doses_per_week: 2 }),
    );
    expect(result.e2_estimate).toBeNull();
    expect(result.e2_band).toBe('NOT_AVAILABLE');
    expect(result.aromatization_rate).toBe('NOT_AVAILABLE');
    expect(result.ai_effect).toBe('NOT_AVAILABLE');
    expect(result.body_fat_effect).toBe('NOT_AVAILABLE');
    expect(result.individual_prediction).toBe('NOT_AVAILABLE');
    expect(result.recommendation).toBe('NOT_AVAILABLE');
    expect(result.reference_range).toBeNull();
    expect(result.claims_suppressed).toBe(16);
  });

  it('emits nine findings with explicit NOT_AVAILABLE clinical entries', () => {
    const out = calculateExposureOutput({ testosterone_mg_per_dose: 200, doses_per_week: 3 }, options);
    expect(out.keyFindings).toHaveLength(9);
    expect(out.keyFindings.map((finding) => finding.code).sort()).toEqual([
      'DOSE_ENTERED',
      'FREQUENCY_ENTERED',
      'WEEKLY_EXPOSURE',
      'DAILY_AVERAGE',
      'CLINICAL_ASSESSMENT',
      'E2_ESTIMATE',
      'AROMATIZATION_RATE',
      'E2_BAND',
      'RECOMMENDATION',
    ].sort());
    expect(out.keyFindings.filter((finding) => finding.value === 'NOT_AVAILABLE')).toHaveLength(5);
  });

  it('rejects the retired body-fat and inhibitor fields through the guard', () => {
    const bad = runAromataseCalculator(
      { testosterone_mg_per_dose: 200, doses_per_week: 3, body_fat_pct: 15 },
      options,
    );
    expect(bad.ok).toBe(false);
    const badAi = runAromataseCalculator(
      { testosterone_mg_per_dose: 200, doses_per_week: 3, aromatase_inhibitor: 'none' },
      options,
    );
    expect(badAi.ok).toBe(false);
  });

  it('returns a guarded success for the minimum and maximum', () => {
    const min = runAromataseCalculator({ testosterone_mg_per_dose: 1, doses_per_week: 0.5 }, options);
    const max = runAromataseCalculator({ testosterone_mg_per_dose: 500, doses_per_week: 14 }, options);
    expect(min.ok).toBe(true);
    expect(max.ok).toBe(true);
    if (min.ok) expect(min.output.result.weekly_testosterone_mg).toBe(0.5);
    if (max.ok) expect(max.output.result.weekly_testosterone_mg).toBe(7000);
  });
});
