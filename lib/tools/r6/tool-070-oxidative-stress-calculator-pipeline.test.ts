import { describe, expect, it } from 'vitest';
import {
  buildOxidativeStressOutputFromResult,
  calculateOxidativeStressOutput,
  runOxidativeStress,
  runOxidativeStressCalculator,
  toDescriptiveOxidativeStressResult,
} from './tool-070-oxidative-stress-calculator-pipeline';
import { recordOxidativeStressObservations } from '@/lib/tools/engines/tool-070-oxidative-stress-calculator';
import { OxidativeStressOutputSchema } from '@/lib/tools/schemas/tool-070-oxidative-stress-calculator';
import { isToolOutput } from '@/lib/tools/contracts';

const OPTS = {
  calculatedAt: '2026-12-01T00:00:00.000Z',
  recordedAt: '2026-12-01T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

const input = {
  sleep_hours_night: 7.5,
  hard_training_hours_week: 6,
  androgen_dose_mg_week: 0,
  antioxidant_rich_servings_day: 4,
  smoker_or_vaper: false,
  high_sugar_ultraprocessed_diet: false,
};

describe('tool-070 guarded pipeline', () => {
  it('produces the canonical envelope with the observation record', () => {
    const run = runOxidativeStressCalculator(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(isToolOutput(run.output)).toBe(true);
    expect(run.output.toolId).toBe('mrx.tool.070-oxidative-stress-calculator');
    expect(run.output.toolSlug).toBe('tool-070-oxidative-stress-calculator');
    expect(run.output.result.sleep_hours_night).toBe(7.5);
    expect(run.output.result.hard_training_hours_week).toBe(6);
    expect(run.output.result.androgen_dose_mg_week).toBe(0);
    expect(run.output.result.antioxidant_rich_servings_day).toBe(4);
    expect(run.output.result.smoker_or_vaper).toBe(false);
    expect(run.output.result.high_sugar_ultraprocessed_diet).toBe(false);
    expect(run.output.provenance.unit).toBe('observation');
    expect(run.output.provenance.originalUnit).toBe('hours + mg/week + servings/day + yes/no');
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.dataQuality).toBe('not_assessed');
  });

  it('validates the envelope against the strict output schema', () => {
    const run = runOxidativeStressCalculator(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(OxidativeStressOutputSchema.safeParse(run.output).success).toBe(true);
  });

  it('emits exactly 12 findings: six observations and six N/A panels', () => {
    const run = runOxidativeStressCalculator(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.keyFindings).toHaveLength(12);
    expect(run.output.keyFindings.filter((finding) => finding.value === 'NOT_AVAILABLE')).toHaveLength(6);
    expect(run.output.keyFindings.map((finding) => finding.code)).toEqual([
      'SLEEP_HOURS', 'HARD_TRAINING_HOURS', 'ANDROGEN_DOSE', 'ANTIOXIDANT_SERVINGS',
      'SMOKER_OR_VAPER', 'HIGH_SUGAR_DIET', 'OXIDATIVE_BURDEN_SCORE', 'BURDEN_TIER',
      'REDOX_BALANCE', 'CLINICAL_ASSESSMENT', 'RECOMMENDATIONS', 'CLINICAL_WARNINGS',
    ]);
  });

  it('keeps every clinical output unavailable with a documented reason', () => {
    const observation = recordOxidativeStressObservations(input);
    const result = toDescriptiveOxidativeStressResult(observation);
    expect(result.oxidative_burden_score).toBe('NOT_AVAILABLE');
    expect(result.oxidative_score_reason).toBe('NO_APPROVED_OXIDATIVE_STRESS_MODEL');
    expect(result.burden_tier).toBe('NOT_AVAILABLE');
    expect(result.burden_tier_reason).toBe('NO_APPROVED_BURDEN_TIER_MODEL');
    expect(result.redox_balance_assessment).toBe('NOT_AVAILABLE');
    expect(result.redox_reason).toBe('NO_APPROVED_REDOX_MODEL');
    expect(result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(result.clinical_reason).toBe('NO_APPROVED_CLINICAL_MODEL');
    expect(result.recommendations).toBe('NOT_AVAILABLE');
    expect(result.recommendations_reason).toBe('NO_APPROVED_RECOMMENDATION');
    expect(result.clinical_warnings).toBe('NOT_AVAILABLE');
    expect(result.warnings_reason).toBe('NO_APPROVED_WARNING_RULE');
    expect(result.reference_range).toBeNull();
    expect(result.confidence).toBeNull();
    expect(result.dataQuality).toBe('not_assessed');
    expect(result.claims_suppressed).toBe(15);
  });

  it('rejects malformed, out-of-range and schema-drift input before building', () => {
    expect(calculateOxidativeStressOutput({ ...input, sleep_hours_night: 2 } as never, OPTS).ok).toBe(false);
    expect(calculateOxidativeStressOutput({ ...input, androgen_dose_mg_week: Number.NaN } as never, OPTS).ok).toBe(false);
    expect(calculateOxidativeStressOutput({ ...input, legacy_score: 40 } as never, OPTS).ok).toBe(false);
  });

  it('keeps the two compatibility aliases wired to the guarded path', () => {
    expect(runOxidativeStress(input, OPTS)).toEqual(calculateOxidativeStressOutput(input, OPTS));
    expect(runOxidativeStressCalculator(input, OPTS)).toEqual(runOxidativeStress(input, OPTS));
  });

  it('builds from a validated observation without recomputing a score', () => {
    const observation = recordOxidativeStressObservations(input);
    const output = buildOxidativeStressOutputFromResult(observation, OPTS);
    expect(output.result.oxidative_burden_score).toBe('NOT_AVAILABLE');
    expect(output.result.sleep_hours_night).toBe(7.5);
    expect(output.seoLinks.prevTool.slug).toBe('tool-069-detoxification-optimizer');
    expect(output.seoLinks.nextTool.slug).toBe('tool-071-antioxidant-manager');
  });

  it('rejects a malformed build option timestamp at the contract boundary', () => {
    const observation = recordOxidativeStressObservations(input);
    expect(() => buildOxidativeStressOutputFromResult(observation, { ...OPTS, calculatedAt: 'not-a-date' })).toThrow();
  });
});
