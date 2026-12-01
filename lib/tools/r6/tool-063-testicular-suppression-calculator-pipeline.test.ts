import { describe, expect, it } from 'vitest';
import {
  buildSuppressionOutputFromResult,
  calculateSuppressionOutput,
  runSuppressionCalculator,
  toDescriptiveResult,
  type SuppressionBuildOptions,
} from './tool-063-testicular-suppression-calculator-pipeline';
import { SuppressionOutputSchema } from '@/lib/tools/schemas/tool-063-testicular-suppression-calculator';
import { calculateSuppressionTimeline } from '@/lib/tools/engines/tool-063-testicular-suppression-calculator';

const options: SuppressionBuildOptions = {
  calculatedAt: '2026-11-29T00:00:00.000Z',
  recordedAt: '2026-11-29T00:00:00.000Z',
  locale: 'en',
  unitSystem: 'metric',
  snapshotType: 'draft',
  timezone: 'UTC',
};

describe('tool-063 guarded pipeline', () => {
  it('builds a valid canonical envelope for a valid week entry', () => {
    const run = runSuppressionCalculator({ weeks_on_cycle: 12, reported_suppression_label: 'not_set' }, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(SuppressionOutputSchema.safeParse(run.output).success).toBe(true);
    expect(run.output.toolId).toBe('mrx.tool.063-testicular-suppression-calculator');
    expect(run.output.result.cycle_months).toBe(2.8);
  });

  it('keeps every clinical field explicitly unavailable', () => {
    const output = calculateSuppressionOutput({ weeks_on_cycle: 12, reported_suppression_label: 'mild' }, options);
    expect(output.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(output.result.suppression_depth_pct).toBeNull();
    expect(output.result.recovery_months).toBeNull();
    expect(output.result.tier_interpretation).toBe('NOT_AVAILABLE');
    expect(output.result.individual_prediction).toBe('NOT_AVAILABLE');
    expect(output.result.pct_recommendation).toBe('NOT_AVAILABLE');
    expect(output.result.reference_range).toBeNull();
    expect(output.result.claims_suppressed).toBe(14);
    expect(output.provenance.confidence).toBeNull();
    expect(output.provenance.dataQuality).toBe('not_assessed');
    expect(output.provenance.unit).toBe('weeks');
  });

  it('rejects fractional or unknown input before the engine', () => {
    expect(runSuppressionCalculator({ weeks_on_cycle: 12.5, reported_suppression_label: 'mild' }, options).ok).toBe(false);
    expect(runSuppressionCalculator({ weeks_on_cycle: 12 }, options).ok).toBe(false);
  });

  it('emits exactly eight findings led by entered and unavailable values', () => {
    const output = buildSuppressionOutputFromResult(
      calculateSuppressionTimeline({ weeks_on_cycle: 12, reported_suppression_label: 'severe' }),
      options,
    );
    expect(output.keyFindings).toHaveLength(8);
    expect(new Set(output.keyFindings.map((finding) => finding.code))).toEqual(
      new Set([
        'WEEKS_ENTERED',
        'CYCLE_MONTHS',
        'COMPLETED_BLOCKS',
        'LABEL_STATUS',
        'CLINICAL_ASSESSMENT',
        'SUPPRESSION_DEPTH',
        'RECOVERY_ESTIMATE',
        'PCT_RECOMMENDATION',
      ]),
    );
    expect(output.keyFindings.find((finding) => finding.code === 'CYCLE_MONTHS')?.value).toBe('2.8');
    expect(toDescriptiveResult(calculateSuppressionTimeline({ weeks_on_cycle: 0, reported_suppression_label: 'not_set' })).cycle_months).toBe(0);
  });
});
