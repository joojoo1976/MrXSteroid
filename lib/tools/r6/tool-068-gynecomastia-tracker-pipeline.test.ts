import { describe, expect, it } from 'vitest';
import {
  buildGynecomastiaOutputFromResult,
  calculateGynecomastiaOutput,
  runGynecomastia,
  runGynecomastiaTracker,
  toDescriptiveGynecomastiaResult,
} from './tool-068-gynecomastia-tracker-pipeline';
import { recordGynecomastiaObservations } from '@/lib/tools/engines/tool-068-gynecomastia-tracker';
import { GynecomastiaOutputSchema } from '@/lib/tools/schemas/tool-068-gynecomastia-tracker';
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
  has_tenderness_or_itching: true,
  has_palpable_lump: true,
  lump_size_cm: 2.5,
  duration_weeks: 12,
  has_visible_enlargement: true,
  reports_galactorrhea: false,
  reports_known_prolactin_disorder: false,
};

describe('tool-068 guarded pipeline', () => {
  it('produces the canonical envelope with the observation record', () => {
    const run = runGynecomastiaTracker(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const output = run.output;
    expect(isToolOutput(output)).toBe(true);
    expect(output.toolId).toBe('mrx.tool.068-gynecomastia-tracker');
    expect(output.toolSlug).toBe('tool-068-gynecomastia-tracker');
    expect(output.result.has_palpable_lump).toBe(true);
    expect(output.result.lump_size_cm).toBe(2.5);
    expect(output.result.duration_weeks).toBe(12);
    expect(output.result.tissue_stage).toBe('NOT_AVAILABLE');
    expect(output.result.fibrosis_status).toBe('NOT_AVAILABLE');
    expect(output.provenance.unit).toBe('observation');
    expect(output.provenance.originalUnit).toBe('yes/no + weeks + cm');
    expect(output.provenance.confidence).toBeNull();
    expect(output.provenance.dataQuality).toBe('not_assessed');
    expect(output.result.confidence).toBeNull();
    expect(output.result.dataQuality).toBe('not_assessed');
  });

  it('validates the envelope against the strict output schema', () => {
    const run = runGynecomastiaTracker(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(GynecomastiaOutputSchema.safeParse(run.output).success).toBe(true);
  });

  it('emits 12 findings with five explicit N/A panels and no stage', () => {
    const run = runGynecomastiaTracker(input, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const findings = run.output.keyFindings;
    expect(findings).toHaveLength(12);
    expect(findings.filter((finding) => finding.value === 'NOT_AVAILABLE')).toHaveLength(5);
    expect(findings.some((finding) => finding.code === 'TISSUE_STAGE' && finding.value === 'NOT_AVAILABLE')).toBe(true);
    expect(findings.some((finding) => finding.code === 'FIBROSIS_STATUS' && finding.value === 'NOT_AVAILABLE')).toBe(true);
    expect(findings.some((finding) => finding.code === 'ESCALATION')).toBe(false);
    expect(findings.some((finding) => finding.code === 'WARNING')).toBe(false);
    expect(run.output.result.escalation).toBe('NOT_AVAILABLE');
    expect(run.output.result.clinical_warnings).toBe('NOT_AVAILABLE');
    expect(run.output.result.reference_range).toBeNull();
    expect(run.output.result.recommendation).toBe('NOT_AVAILABLE');
    expect(run.output.result.claims_suppressed).toBe(17);
  });

  it('rejects invalid raw input before the engine runs', () => {
    for (const bad of [
      {},
      { has_palpable_lump: true },
      { ...input, duration_weeks: -1 },
      { ...input, duration_weeks: 2.5 },
      { ...input, has_palpable_lump: false },
      { ...input, prolactin_involved: true },
      { ...input, has_palpable_lump: 'yes' },
    ]) {
      const run = runGynecomastiaTracker(bad as never, OPTS);
      expect(run.ok).toBe(false);
    }
  });

  it('builds from a validated observation and exposes only descriptive fields', () => {
    const observation = recordGynecomastiaObservations({ ...input, lump_size_cm: null });
    const output = buildGynecomastiaOutputFromResult(observation, OPTS);
    expect(output.result.lump_size_cm).toBeNull();
    expect(output.result).not.toHaveProperty('progression_stage');
    expect(output.result).not.toHaveProperty('fibrosis_risk');
    expect(output.result).not.toHaveProperty('escalation_needed');
    expect(output.seoLinks.prevTool.slug).toBe('tool-067-estrogen-balance-calculator');
    expect(output.seoLinks.nextTool.slug).toBe('tool-069-detoxification-optimizer');
  });

  it('fills the descriptive extension with all N/A markers', () => {
    const observation = recordGynecomastiaObservations(input);
    const descriptive = toDescriptiveGynecomastiaResult(observation);
    expect(descriptive.tissue_stage).toBe('NOT_AVAILABLE');
    expect(descriptive.fibrosis_status).toBe('NOT_AVAILABLE');
    expect(descriptive.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(descriptive.escalation).toBe('NOT_AVAILABLE');
    expect(descriptive.clinical_warnings).toBe('NOT_AVAILABLE');
    expect(descriptive.individual_prediction).toBe('NOT_AVAILABLE');
    expect(descriptive.recommendation).toBe('NOT_AVAILABLE');
    expect(descriptive.reference_range).toBeNull();
    expect(descriptive.claims_suppressed).toBe(17);
  });

  it('keeps the public calculate and alias entry points consistent', () => {
    const direct = calculateGynecomastiaOutput(input, OPTS);
    const alias = runGynecomastia(input, OPTS);
    expect(direct.ok).toBe(true);
    expect(alias.ok).toBe(true);
    if (direct.ok && alias.ok) expect(alias.output.result).toEqual(direct.output.result);
  });
});
