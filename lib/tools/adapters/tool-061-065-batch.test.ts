/**
 * Tools #061–#065 — adapter envelope verification (canonical pattern).
 */
import { describe, it, expect } from 'vitest';
import { buildHairLossOutput } from './tool-061-hair-loss-tracker';
import { buildProstateHealthOutput } from './tool-062-prostate-health-manager';
import { buildSuppressionOutput } from './tool-063-testicular-suppression-calculator';
import { buildSpermProductionOutput } from './tool-064-sperm-production-optimizer';
import { buildAromatizationOutput } from './tool-065-aromatase-conversion-calculator';

const OPTS = {
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  calculatedAt: '2026-01-01T00:00:00.000Z',
  recordedAt: '2026-01-01T00:00:00.000Z',
  timezone: 'UTC',
};

describe('tools 061-065 adapters — canonical envelope', () => {
  it('061 wraps descriptive shed arithmetic with registry identity', () => {
    const out = buildHairLossOutput({ norwood_stage: 2, weekly_shed_counts: [30, 40, 50] }, OPTS);
    expect(out.toolId).toBe('mrx.tool.061-hair-loss-tracker');
    expect(out.toolSlug).toBe('tool-061-hair-loss-tracker');
    expect(out.result.average_weekly_shed).toBe(40);
    expect(out.result.trend_interpretation).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'AVERAGE_WEEKLY_SHED')).toBe(true);
    expect(out.provenance.unit).toBe('counts/week');
    expect(out.provenance.confidence).toBeNull();
  });

  it('062 wraps descriptive PSA arithmetic with registry identity', () => {
    const out = buildProstateHealthOutput(
      { current_psa_ng_ml: 3.4, previous_psa_ng_ml: 2.8 },
      OPTS,
    );
    expect(out.toolId).toBe('mrx.tool.062-prostate-health-manager');
    expect(out.result.psa_difference).toBe(0.6);
    expect(out.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'PSA_DIFFERENCE')).toBe(true);
    expect(out.keyFindings.some((f) => f.code === 'PSA_BAND')).toBe(false);
    expect(out.provenance.unit).toBe('ng/mL');
    expect(out.provenance.confidence).toBeNull();
  });

  it('063 wraps descriptive cycle duration with registry identity', () => {
    const out = buildSuppressionOutput(
      { weeks_on_cycle: 12, reported_suppression_label: 'moderate' },
      OPTS,
    );
    expect(out.toolId).toBe('mrx.tool.063-testicular-suppression-calculator');
    expect(out.result.cycle_months).toBe(2.8);
    expect(out.result.suppression_depth_pct).toBeNull();
    expect(out.result.recovery_months).toBeNull();
    expect(out.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'RECOVERY_ESTIMATE')).toBe(true);
    expect(out.provenance.unit).toBe('weeks');
    expect(out.provenance.confidence).toBeNull();
  });

  it('064 wraps the descriptive cycle-free timeline with registry identity', () => {
    const out = buildSpermProductionOutput(
      { months_since_last_cycle: 6, reported_sleep_hours: null },
      OPTS,
    );
    expect(out.toolId).toBe('mrx.tool.064-sperm-production-optimizer');
    expect(out.result.cycle_weeks).toBe(26.1);
    expect(out.result.recovery_score).toBeNull();
    expect(out.result.fertility_status).toBe('NOT_AVAILABLE');
    expect(out.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'RECOVERY_SCORE')).toBe(true);
    expect(out.provenance.unit).toBe('months');
    expect(out.provenance.confidence).toBeNull();
  });

  it('065 wraps descriptive exposure with registry identity', () => {
    const out = buildAromatizationOutput({ testosterone_mg_per_dose: 200, doses_per_week: 3 }, OPTS);
    expect(out.toolId).toBe('mrx.tool.065-aromatase-conversion-calculator');
    expect(out.result.weekly_testosterone_mg).toBe(600);
    expect(out.result.e2_estimate).toBeNull();
    expect(out.result.e2_band).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'E2_ESTIMATE')).toBe(true);
    expect(out.provenance.unit).toBe('mg/week');
    expect(out.provenance.confidence).toBeNull();
  });
});
