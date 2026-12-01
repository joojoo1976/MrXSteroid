import { describe, expect, it } from 'vitest';
import {
  buildAntioxidantOutputFromResult,
  calculateAntioxidantOutput,
  runAntioxidantManager,
  toDescriptiveAntioxidantResult,
} from './tool-071-antioxidant-manager-pipeline';
import { recordAntioxidantIntakeObservations } from '@/lib/tools/engines/tool-071-antioxidant-manager';
import { AntioxidantOutputSchema } from '@/lib/tools/schemas/tool-071-antioxidant-manager';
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
  daily_fruit_veg_servings: 4.5,
  takes_coq10: true,
  takes_vitamin_c_e: false,
  takes_zinc_selenium: true,
  high_oxidative_lifestyle: false,
};

describe('tool-071 guarded pipeline', () => {
  it('produces the canonical envelope with the observation record', () => {
    const run = runAntioxidantManager(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(isToolOutput(run.output)).toBe(true);
    expect(run.output.toolId).toBe('mrx.tool.071-antioxidant-manager');
    expect(run.output.toolSlug).toBe('tool-071-antioxidant-manager');
    expect(run.output.result.daily_fruit_veg_servings).toBe(4.5);
    expect(run.output.result.takes_coq10).toBe(true);
    expect(run.output.result.takes_vitamin_c_e).toBe(false);
    expect(run.output.result.takes_zinc_selenium).toBe(true);
    expect(run.output.result.high_oxidative_lifestyle).toBe(false);
    expect(run.output.provenance.unit).toBe('observation');
    expect(run.output.provenance.originalUnit).toBe('servings/day + yes/no');
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.dataQuality).toBe('not_assessed');
  });

  it('validates the envelope against the strict output schema', () => {
    const run = runAntioxidantManager(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(AntioxidantOutputSchema.safeParse(run.output).success).toBe(true);
  });

  it('emits exactly 10 findings: five observations and five N/A panels', () => {
    const run = runAntioxidantManager(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.keyFindings).toHaveLength(10);
    expect(run.output.keyFindings.filter((finding) => finding.value === 'NOT_AVAILABLE')).toHaveLength(5);
    expect(run.output.keyFindings.map((finding) => finding.code)).toEqual([
      'FRUIT_VEG_SERVINGS', 'COQ10', 'VITAMIN_C_E', 'ZINC_SELENIUM', 'HIGH_OXIDATIVE_LIFESTYLE',
      'ANTIOXIDANT_DEFENSE_SCORE', 'DEFENSE_TIER', 'KEY_RECOMMENDATIONS', 'WARNINGS', 'CLINICAL_ASSESSMENT',
    ]);
  });

  it('keeps every clinical output unavailable with a documented reason', () => {
    const observation = recordAntioxidantIntakeObservations(input);
    const result = toDescriptiveAntioxidantResult(observation);
    expect(result.antioxidant_defense_score).toBe('NOT_AVAILABLE');
    expect(result.antioxidant_score_reason).toBe('NO_APPROVED_ANTIOXIDANT_MODEL');
    expect(result.defense_tier).toBe('NOT_AVAILABLE');
    expect(result.defense_tier_reason).toBe('NO_APPROVED_DEFENSE_TIER_MODEL');
    expect(result.key_recommendations).toBe('NOT_AVAILABLE');
    expect(result.recommendations_reason).toBe('NO_APPROVED_RECOMMENDATION');
    expect(result.warnings).toBe('NOT_AVAILABLE');
    expect(result.warnings_reason).toBe('NO_APPROVED_WARNING_RULE');
    expect(result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(result.clinical_reason).toBe('NO_APPROVED_CLINICAL_MODEL');
    expect(result.reference_range).toBeNull();
    expect(result.confidence).toBeNull();
    expect(result.dataQuality).toBe('not_assessed');
    expect(result.claims_suppressed).toBe(15);
  });

  it('rejects malformed, out-of-range and schema-drift input before building', () => {
    expect(calculateAntioxidantOutput({ ...input, daily_fruit_veg_servings: -1 } as never, OPTS).ok).toBe(false);
    expect(calculateAntioxidantOutput({ ...input, daily_fruit_veg_servings: Number.NaN } as never, OPTS).ok).toBe(false);
    expect(calculateAntioxidantOutput({ ...input, daily_fruit_veg_servings: 16 } as never, OPTS).ok).toBe(false);
    expect(calculateAntioxidantOutput({ ...input, legacy_score: 40 } as never, OPTS).ok).toBe(false);
    expect(calculateAntioxidantOutput({ ...input, takes_coq10: 'yes' } as never, OPTS).ok).toBe(false);
  });

  it('keeps runAntioxidantManager wired to the guarded path', () => {
    expect(runAntioxidantManager(input, OPTS)).toEqual(calculateAntioxidantOutput(input, OPTS));
  });

  it('builds from a validated observation without recomputing a score', () => {
    const observation = recordAntioxidantIntakeObservations(input);
    const output = buildAntioxidantOutputFromResult(observation, OPTS);
    expect(output.result.antioxidant_defense_score).toBe('NOT_AVAILABLE');
    expect(output.result.daily_fruit_veg_servings).toBe(4.5);
    expect(output.seoLinks.prevTool.slug).toBe('tool-070-oxidative-stress-calculator');
    expect(output.seoLinks.nextTool.slug).toBe('tool-072-systemic-inflammation-calculator');
  });

  it('rejects a malformed build option timestamp at the contract boundary', () => {
    const observation = recordAntioxidantIntakeObservations(input);
    expect(() => buildAntioxidantOutputFromResult(observation, { ...OPTS, calculatedAt: 'not-a-date' })).toThrow();
  });
});
