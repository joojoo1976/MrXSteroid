import { describe, expect, it } from 'vitest';
import {
  calculateImmuneSystemOutput,
  toDescriptiveImmuneResult,
} from './tool-073-immune-system-optimizer-pipeline';
import { ImmuneSystemOutputSchema } from '@/lib/tools/schemas/tool-073-immune-system-optimizer';

const OPTIONS = {
  calculatedAt: '2026-12-02T00:00:00.000Z',
  recordedAt: '2026-12-02T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

const input = {
  vitamin_d_ng_ml: 45,
  sleep_hours_average: 7.5,
  training_strain_level: 'hard' as const,
  recurrent_upper_respiratory_infections: false,
  takes_zinc_vitamin_c: true,
};

describe('Tool #073 pipeline', () => {
  it('runs strict input -> observation -> descriptive result -> canonical output', () => {
    const run = calculateImmuneSystemOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(ImmuneSystemOutputSchema.safeParse(run.output).success).toBe(true);
    expect(run.output.toolId).toBe('mrx.tool.073-immune-system-optimizer');
    expect(run.output.toolSlug).toBe('tool-073-immune-system-optimizer');
    expect(run.output.result.vitamin_d_ng_ml).toBe(45);
    expect(run.output.result.sleep_hours_average).toBe(7.5);
    expect(run.output.result.training_strain_level).toBe('hard');
    expect(run.output.result.recurrent_upper_respiratory_infections).toBe(false);
    expect(run.output.result.takes_zinc_vitamin_c).toBe(true);
  });

  it('suppresses the score, band, vitamin D context, priorities, warning and clinical assessment', () => {
    const run = calculateImmuneSystemOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const result = run.output.result;
    expect(result.immune_resilience_score).toBe('NOT_AVAILABLE');
    expect(result.resilience_band).toBe('NOT_AVAILABLE');
    expect(result.vitamin_d_context).toBe('NOT_AVAILABLE');
    expect(result.targeted_priorities).toBe('NOT_AVAILABLE');
    expect(result.warnings).toBe('NOT_AVAILABLE');
    expect(result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(result.reference_range).toBeNull();
    expect(result.confidence).toBeNull();
    expect(result.dataQuality).toBe('not_assessed');
    expect(result.claims_suppressed).toBe(16);
  });

  it('returns null, not zero or a default, for an omitted vitamin D', () => {
    const { vitamin_d_ng_ml: _omitted, ...withoutVitaminD } = input;
    const run = calculateImmuneSystemOutput(withoutVitaminD, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.result.vitamin_d_ng_ml).toBeNull();
    const finding = run.output.keyFindings.find((item) => item.code === 'VITAMIN_D');
    expect(finding?.value).toBe('NOT_PROVIDED');
  });

  it('emits exactly eleven key findings, including the five exact entries', () => {
    const run = calculateImmuneSystemOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.keyFindings).toHaveLength(11);
    expect(run.output.keyFindings.map((item) => item.code)).toEqual([
      'VITAMIN_D',
      'SLEEP_HOURS',
      'TRAINING_STRAIN',
      'RECURRENT_INFECTIONS',
      'ZINC_VITAMIN_C',
      'IMMUNE_RESILIENCE_SCORE',
      'RESILIENCE_BAND',
      'VITAMIN_D_CONTEXT',
      'TARGETED_PRIORITIES',
      'WARNINGS',
      'CLINICAL_ASSESSMENT',
    ]);
  });

  it('labels the provenance as an observation record, not a score', () => {
    const run = calculateImmuneSystemOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.provenance.unit).toBe('observation');
    expect(run.output.provenance.originalUnit).toBe('ng/mL + hours/night + level + yes/no');
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.dataQuality).toBe('not_assessed');
    expect(run.output.provenance.measurementMethod).toContain('Not a validated immunity instrument');
  });

  it('fails closed on invalid or retired input', () => {
    expect(calculateImmuneSystemOutput({ ...input, sleep_hours_average: 2 }, OPTIONS).ok).toBe(false);
    expect(calculateImmuneSystemOutput({ ...input, vitamin_d_ng_ml: 0 }, OPTIONS).ok).toBe(false);
    expect(calculateImmuneSystemOutput({ ...input, training_strain_level: 'moderate' } as never, OPTIONS).ok).toBe(false);
    expect(calculateImmuneSystemOutput({ ...input, immune_resilience_score: 80 } as never, OPTIONS).ok).toBe(false);
  });

  it('fails closed on an invalid timestamp instead of emitting a raw result', () => {
    expect(calculateImmuneSystemOutput(input, { ...OPTIONS, calculatedAt: 'not-a-date' }).ok).toBe(false);
  });

  it('does not mutate its input', () => {
    const copy = { ...input };
    calculateImmuneSystemOutput(copy, OPTIONS);
    expect(copy).toEqual(input);
  });

  it('makes every finding traceable to an entered value or NOT_AVAILABLE', () => {
    const run = calculateImmuneSystemOutput(input, OPTIONS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    for (const finding of run.output.keyFindings) {
      expect([45, 7.5, 'hard', 'yes', 'no', 'NOT_AVAILABLE']).toContain(finding.value);
    }
  });

  it('builds the descriptive extension without recalculating', () => {
    const result = toDescriptiveImmuneResult({
      vitamin_d_ng_ml: 18,
      sleep_hours_average: 5,
      training_strain_level: 'extreme-overreaching',
      recurrent_upper_respiratory_infections: true,
      takes_zinc_vitamin_c: false,
      record_id: 'immune-observation-record-v1',
    });
    expect(result.immune_resilience_score).toBe('NOT_AVAILABLE');
    expect(result.resilience_band).toBe('NOT_AVAILABLE');
    expect(result.vitamin_d_context).toBe('NOT_AVAILABLE');
    expect(result.warnings).toBe('NOT_AVAILABLE');
  });
});
