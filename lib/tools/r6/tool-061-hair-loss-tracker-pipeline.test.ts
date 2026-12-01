import { describe, expect, it } from 'vitest';
import { runHairLossTracker } from './tool-061-hair-loss-tracker-pipeline';

const options = {
  calculatedAt: '2026-11-29T00:00:00.000Z',
  recordedAt: '2026-11-29T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};
const input = { weekly_shed_counts: [30, 40, 50], norwood_stage: 2 };

describe('tool-061 guarded pipeline', () => {
  it('returns a canonical envelope with descriptive arithmetic only', () => {
    const run = runHairLossTracker(input, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.toolId).toBe('mrx.tool.061-hair-loss-tracker');
    expect(run.output.toolSlug).toBe('tool-061-hair-loss-tracker');
    expect(run.output.calculatedAt).toBe(options.calculatedAt);
    expect(run.output.result.average_weekly_shed).toBe(40);
    expect(run.output.result.entry_count).toBe(3);
    expect(run.output.result.reported_change).toBe(20);
    expect(run.output.result.trend_interpretation).toBe('NOT_AVAILABLE');
    expect(run.output.result.stage_interpretation).toBe('NOT_AVAILABLE');
    expect(run.output.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(run.output.result.dht_analysis).toBe('NOT_AVAILABLE');
    expect(run.output.result.reference_range).toBeNull();
    expect(run.output.result.claims_suppressed).toBe(10);
    expect(run.output.provenance.source).toBe('manual');
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.dataQuality).toBe('not_assessed');
    expect(run.output.provenance.referenceRange).toBeUndefined();
    expect(run.output.provenance.unit).toBe('counts/week');
  });

  it('rejects missing, extra, retired, non-finite, float and out-of-range input', () => {
    expect(runHairLossTracker({ ...input, weekly_shed_counts: undefined }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, extra: 1 }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, on_5ari: false }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, weeks_since_start: 8 }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, weekly_shed_counts: [10, Number.NaN, 30] }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, weekly_shed_counts: [10, 20.5, 30] }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, weekly_shed_counts: [10, 20] }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, weekly_shed_counts: Array.from({ length: 13 }, () => 10) }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, weekly_shed_counts: [10, 20, 501] }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, norwood_stage: 0 }, options).ok).toBe(false);
    expect(runHairLossTracker({ ...input, norwood_stage: 8 }, options).ok).toBe(false);
  });

  it('accepts a null or omitted stage as not reported', () => {
    const nullStage = runHairLossTracker({ ...input, norwood_stage: null }, options);
    expect(nullStage.ok).toBe(true);
    if (!nullStage.ok) return;
    expect(nullStage.output.result.self_reported_norwood_stage).toBeNull();

    const missingStage = runHairLossTracker({ weekly_shed_counts: [30, 40, 50] }, options);
    expect(missingStage.ok).toBe(false);
  });

  it('never produces a trend band, stage band, prediction, DHT or dose', () => {
    const run = runHairLossTracker(input, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const result = run.output.result as Record<string, unknown>;
    expect(result).not.toHaveProperty('trend_band');
    expect(result).not.toHaveProperty('stage_band');
    expect(result).not.toHaveProperty('dht_estimate');
    expect(result).not.toHaveProperty('prediction');
    expect(result).not.toHaveProperty('density');
    expect(result).not.toHaveProperty('dose');
    expect(result).not.toHaveProperty('suppression_pct');
    expect(result).not.toHaveProperty('confidence');
  });

  it('emits descriptive findings and no clinical finding', () => {
    const run = runHairLossTracker(input, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const codes = run.output.keyFindings.map((finding) => finding.code);
    expect(codes).toContain('AVERAGE_WEEKLY_SHED');
    expect(codes).toContain('ENTRY_COUNT');
    expect(codes).toContain('REPORTED_DIRECTION');
    expect(codes).toContain('TREND_INTERPRETATION');
    expect(codes).toContain('STAGE_INTERPRETATION');
    expect(codes).toContain('CLINICAL_ASSESSMENT');
    for (const finding of run.output.keyFindings) {
      expect(finding.labelAr.length).toBeGreaterThan(0);
      expect(finding.labelEn.length).toBeGreaterThan(0);
      expect(String(finding.value)).not.toMatch(/dose|diagnosis|predict/i);
    }
  });

  it('is deterministic and preserves the injected timestamp', () => {
    const first = runHairLossTracker(input, options);
    const second = runHairLossTracker(input, options);
    expect(first.ok && second.ok && first.output.result).toEqual(second.ok ? second.output.result : null);
    expect(first.ok && first.output.calculatedAt).toBe(options.calculatedAt);
  });
});
