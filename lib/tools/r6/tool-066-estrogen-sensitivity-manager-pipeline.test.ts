import { describe, expect, it } from 'vitest';
import {
  calculateSensitivityOutput,
  runEstrogenSensitivity,
  toDescriptiveSensitivityResult,
} from './tool-066-estrogen-sensitivity-manager-pipeline';
import { recordEstrogenSymptoms } from '../engines/tool-066-estrogen-sensitivity-manager';

const options = {
  calculatedAt: '2026-12-01T00:00:00.000Z',
  recordedAt: '2026-12-01T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

const input = {
  e2_level_pg_ml: 30,
  water_retention_score: 2 as const,
  nipple_sensitivity: false,
  mood_lability_score: 1 as const,
  libido_impact: 'reduced' as const,
};

describe('tool-066 guarded pipeline', () => {
  it('builds the canonical envelope with a domain count', () => {
    const out = calculateSensitivityOutput(input, options);
    expect(out.toolId).toBe('mrx.tool.066-estrogen-sensitivity-manager');
    expect(out.toolSlug).toBe('tool-066-estrogen-sensitivity-manager');
    expect(out.result.symptom_domains_reported).toBe(3);
    expect(out.provenance.unit).toBe('domains');
    expect(out.provenance.confidence).toBeNull();
    expect(out.provenance.dataQuality).toBe('not_assessed');
    expect('referenceRange' in out.provenance).toBe(false);
  });

  it('keeps pattern, score, band and recommendation unavailable', () => {
    const result = toDescriptiveSensitivityResult(recordEstrogenSymptoms(input));
    expect(result.sensitivity_pattern).toBe('NOT_AVAILABLE');
    expect(result.sensitivity_score).toBeNull();
    expect(result.e2_band).toBe('NOT_AVAILABLE');
    expect(result.estrogen_status).toBe('NOT_AVAILABLE');
    expect(result.individual_prediction).toBe('NOT_AVAILABLE');
    expect(result.recommendation).toBe('NOT_AVAILABLE');
    expect(result.reference_range).toBeNull();
    expect(result.claims_suppressed).toBe(17);
  });

  it('emits nine findings with explicit NOT_AVAILABLE clinical entries', () => {
    const out = calculateSensitivityOutput(input, options);
    expect(out.keyFindings).toHaveLength(9);
    expect(out.keyFindings.map((finding) => finding.code).sort()).toEqual([
      'E2_CONTEXT',
      'WATER_RETENTION',
      'NIPPLE_SENSITIVITY',
      'MOOD_LABILITY',
      'LIBIDO_IMPACT',
      'DOMAINS_REPORTED',
      'SENSITIVITY_PATTERN',
      'E2_INTERPRETATION',
      'RECOMMENDATION',
    ].sort());
    expect(out.keyFindings.filter((finding) => finding.value === 'NOT_AVAILABLE')).toHaveLength(3);
  });

  it('rejects the retired pattern, score and body-fat fields through the guard', () => {
    expect(runEstrogenSensitivity({ ...input, sensitivity_pattern: 'high' }, options).ok).toBe(false);
    expect(runEstrogenSensitivity({ ...input, sensitivity_score: 8 }, options).ok).toBe(false);
    expect(runEstrogenSensitivity({ ...input, body_fat_pct: 15 }, options).ok).toBe(false);
  });

  it('returns a guarded success for all-negative and all-reported boundaries', () => {
    const none = runEstrogenSensitivity(
      { e2_level_pg_ml: null, water_retention_score: 0, nipple_sensitivity: false, mood_lability_score: 0, libido_impact: 'none' },
      options,
    );
    const all = runEstrogenSensitivity(
      { e2_level_pg_ml: 1000, water_retention_score: 3, nipple_sensitivity: true, mood_lability_score: 3, libido_impact: 'crashed' },
      options,
    );
    expect(none.ok).toBe(true);
    expect(all.ok).toBe(true);
    if (none.ok) expect(none.output.result.symptom_domains_reported).toBe(0);
    if (all.ok) expect(all.output.result.symptom_domains_reported).toBe(4);
  });
});
