import { describe, expect, it } from 'vitest';
import {
  buildDetoxificationOutputFromResult,
  calculateDetoxificationOutput,
  runDetoxification,
  runDetoxificationOptimizer,
  toDescriptiveDetoxificationResult,
} from './tool-069-detoxification-optimizer-pipeline';
import { recordDetoxificationObservations } from '@/lib/tools/engines/tool-069-detoxification-optimizer';
import { DetoxificationOutputSchema } from '@/lib/tools/schemas/tool-069-detoxification-optimizer';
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
  daily_water_liters: 3.5,
  daily_fiber_grams: 35,
  cruciferous_servings_week: 6,
  alcohol_drinks_week: 0,
  takes_nac_or_glutathione_support: true,
  oral_compounds_present: false,
};

describe('tool-069 guarded pipeline', () => {
  it('produces the canonical envelope with the observation record', () => {
    const run = runDetoxificationOptimizer(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const output = run.output;
    expect(isToolOutput(output)).toBe(true);
    expect(output.toolId).toBe('mrx.tool.069-detoxification-optimizer');
    expect(output.toolSlug).toBe('tool-069-detoxification-optimizer');
    expect(output.result.daily_water_liters).toBe(3.5);
    expect(output.result.daily_fiber_grams).toBe(35);
    expect(output.result.cruciferous_servings_week).toBe(6);
    expect(output.result.alcohol_drinks_week).toBe(0);
    expect(output.result.takes_nac_or_glutathione_support).toBe(true);
    expect(output.result.oral_compounds_present).toBe(false);
    expect(output.provenance.unit).toBe('observation');
    expect(output.provenance.originalUnit).toBe('liters + grams + servings + drinks + yes/no');
    expect(output.provenance.confidence).toBeNull();
    expect(output.provenance.dataQuality).toBe('not_assessed');
  });

  it('validates the envelope against the strict output schema', () => {
    const run = runDetoxificationOptimizer(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(DetoxificationOutputSchema.safeParse(run.output).success).toBe(true);
  });

  it('emits exactly 12 findings: six observations and six N/A panels', () => {
    const run = runDetoxificationOptimizer(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.keyFindings).toHaveLength(12);
    expect(run.output.keyFindings.filter((finding) => finding.value === 'NOT_AVAILABLE')).toHaveLength(6);
    expect(run.output.keyFindings.map((finding) => finding.code)).toEqual([
      'DAILY_WATER', 'DAILY_FIBER', 'CRUCIFEROUS_SERVINGS', 'ALCOHOL_DRINKS',
      'NAC_SUPPORT', 'ORAL_COMPOUNDS', 'HEPATIC_SUPPORT_SCORE', 'SUPPORT_TIER',
      'DETOX_BURDEN', 'CLINICAL_ASSESSMENT', 'RECOMMENDATIONS', 'CLINICAL_WARNINGS',
    ]);
  });

  it('keeps every clinical output unavailable with a documented reason', () => {
    const observation = recordDetoxificationObservations(input);
    const result = toDescriptiveDetoxificationResult(observation);
    expect(result.hepatic_support_score).toBe('NOT_AVAILABLE');
    expect(result.hepatic_score_reason).toBe('NO_APPROVED_HEPATIC_SUPPORT_MODEL');
    expect(result.support_tier).toBe('NOT_AVAILABLE');
    expect(result.support_tier_reason).toBe('NO_APPROVED_SUPPORT_TIER_MODEL');
    expect(result.detox_burden).toBe('NOT_AVAILABLE');
    expect(result.detox_burden_reason).toBe('NO_APPROVED_DETOX_BURDEN_MODEL');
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

  it('keeps the batch adapter builder on the same guarded path', () => {
    const observation = recordDetoxificationObservations(input);
    const direct = buildDetoxificationOutputFromResult(observation, OPTS);
    const run = runDetoxificationOptimizer(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(direct.result).toEqual(run.output.result);
  });

  it('rejects invalid input without producing an envelope', () => {
    const run = calculateDetoxificationOutput({ ...input, alcohol_drinks_week: 51 }, OPTS);
    expect(run.ok).toBe(false);
  });

  it('keeps both compatibility aliases on the same function', () => {
    expect(runDetoxification(input, OPTS)).toEqual(runDetoxificationOptimizer(input, OPTS));
    expect(calculateDetoxificationOutput(input, OPTS)).toEqual(runDetoxificationOptimizer(input, OPTS));
  });

  it('builds 068/070 SEO neighbors from the registry', () => {
    const run = runDetoxificationOptimizer(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.seoLinks.prevTool.slug).toBe('tool-068-gynecomastia-tracker');
    expect(run.output.seoLinks.nextTool.slug).toBe('tool-070-oxidative-stress-calculator');
  });
});
