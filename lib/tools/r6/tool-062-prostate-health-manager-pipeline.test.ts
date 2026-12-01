import { describe, expect, it } from 'vitest';
import {
  calculateProstateHealthOutput,
  runProstateHealthManager,
  toDescriptiveResult,
} from './tool-062-prostate-health-manager-pipeline';
import {
  ProstateHealthDescriptiveResultSchema,
  ProstateHealthOutputSchema,
} from '@/lib/tools/schemas/tool-062-prostate-health-manager';

const OPTIONS = {
  calculatedAt: '2026-11-29T12:00:00.000Z',
  recordedAt: '2026-11-29T12:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

describe('tool-062 guarded pipeline', () => {
  it('rejects extra input fields and malformed values', () => {
    expect(runProstateHealthManager({ current_psa_ng_ml: 3.4, previous_psa_ng_ml: null, age: 55 }, OPTIONS).ok).toBe(false);
    expect(runProstateHealthManager({ current_psa_ng_ml: -1, previous_psa_ng_ml: null }, OPTIONS).ok).toBe(false);
    expect(runProstateHealthManager({ current_psa_ng_ml: 3.4 }, OPTIONS).ok).toBe(false);
  });

  it('produces a strict canonical envelope with null confidence and no clinical fields', () => {
    const run = runProstateHealthManager({ current_psa_ng_ml: 3.4, previous_psa_ng_ml: 2.8 }, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;

    expect(run.output.toolId).toBe('mrx.tool.062-prostate-health-manager');
    expect(run.output.toolSlug).toBe('tool-062-prostate-health-manager');
    expect(run.output.accessTier).toBe('free');
    expect(run.output.calculatedAt).toBe(OPTIONS.calculatedAt);
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.dataQuality).toBe('not_assessed');
    expect(run.output.provenance.referenceRange).toBeUndefined();
    expect(run.output.provenance.unit).toBe('ng/mL');
    expect(run.output.result.psa_difference).toBe(0.6);
    expect(run.output.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(run.output.result.risk_interpretation).toBe('NOT_AVAILABLE');
    expect(run.output.result.screening_recommendation).toBe('NOT_AVAILABLE');
    expect(run.output.result.velocity_interpretation).toBe('NOT_AVAILABLE');
    expect(run.output.result.measurement_comparability).toBe('NOT_ASSESSED');
    expect(run.output.result.reference_range).toBeNull();
    expect(run.output.result.claims_suppressed).toBe(12);
    expect(ProstateHealthOutputSchema.safeParse(run.output).success).toBe(true);

    const serialized = JSON.stringify(run.output);
    expect(serialized).not.toContain('"band"');
    expect(serialized).not.toContain('"psa_ceiling"');
    expect(serialized).not.toContain('"confidence":0.85');
    expect(serialized).not.toContain('1970-01-01');
  });

  it('handles a current value without a previous value', () => {
    const run = runProstateHealthManager({ current_psa_ng_ml: 3.4, previous_psa_ng_ml: null }, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.result.psa_difference).toBeNull();
    expect(run.output.result.direction).toBe('not_comparable');
    expect(run.output.keyFindings.some((f) => f.code === 'PSA_DIFFERENCE' && f.value === 'NOT_AVAILABLE')).toBe(true);
  });

  it('keeps the descriptive extension non-clinical and strict', () => {
    const output = calculateProstateHealthOutput(
      { current_psa_ng_ml: 2, previous_psa_ng_ml: 3 },
      OPTIONS,
    );
    expect(ProstateHealthDescriptiveResultSchema.safeParse(output.result).success).toBe(true);
    expect(toDescriptiveResult(output.result).psa_difference).toBe(-1);
  });
});
