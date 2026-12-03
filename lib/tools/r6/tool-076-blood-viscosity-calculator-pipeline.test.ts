import { describe, expect, it } from 'vitest';
import {
  BloodViscosityCanonicalOutputSchema,
  BloodViscosityResultSchema,
} from '../schemas/tool-076-blood-viscosity-calculator';
import { calculateBloodViscosityOutput } from './tool-076-blood-viscosity-calculator-pipeline';

const options = {
  calculatedAt: '2026-12-03T10:00:00.000Z',
  recordedAt: '2026-12-03T10:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

const measurement = {
  value: 4.8,
  unit: 'cP' as const,
  specimen: 'whole_blood' as const,
  shear_rate_s: 100,
  method: 'Rotational viscometer',
  temperature_c: 37,
  measured_on: '2026-12-01',
  source: 'Hospital laboratory',
};

describe('Tool #076 guarded pipeline', () => {
  it('returns a canonical, strict descriptive ToolOutput', () => {
    const run = calculateBloodViscosityOutput({ hematocrit_pct: 50, measured_viscosity: measurement }, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.toolId).toBe('mrx.tool.076-blood-viscosity-calculator');
    expect(run.output.toolSlug).toBe('tool-076-blood-viscosity-calculator');
    expect(run.output.provenance).toMatchObject({
      source: 'manual',
      confidence: null,
      dataQuality: 'not_assessed',
      unit: 'mixed',
    });
    expect(run.output.keyFindings.length).toBeGreaterThanOrEqual(1);
    expect(run.output.keyFindings.length).toBeLessThanOrEqual(12);
    expect(run.output.seoLinks.prevTool.slug).toBeTruthy();
    expect(run.output.seoLinks.nextTool.slug).toBeTruthy();
    expect(run.output.result.hematocrit_interpretation).toBe('NOT_AVAILABLE');
    expect(run.output.result.measured_viscosity?.provenance_status).toBe('COMPLETE');
    expect(BloodViscosityResultSchema.safeParse(run.output.result).success).toBe(true);
    expect(BloodViscosityCanonicalOutputSchema.safeParse(run.output).success).toBe(true);
  });

  it('rejects missing, coerced and out-of-range input without fabrication', () => {
    for (const raw of [
      {},
      { hematocrit_pct: '44' },
      { hematocrit_pct: 10 },
      { hematocrit_pct: 44, total_protein_g_dl: 99 },
      { hematocrit_pct: 44, measured_viscosity: { value: 4.1, unit: 'cP' } },
      { hematocrit_pct: 44, measured_viscosity: { ...measurement, specimen: 'urine' } },
    ]) {
      const run = calculateBloodViscosityOutput(raw, options);
      expect(run.ok).toBe(false);
      if (!run.ok) expect(run.error).toBeTruthy();
    }
  });

  it('rejects retired claim, score and persistence keys at the boundary', () => {
    for (const key of ['estimated_viscosity_cp', 'relative_viscosity_score', 'viscosity_band', 'thrombotic_risk', 'confidence', 'history', 'aiContext']) {
      expect(calculateBloodViscosityOutput({ hematocrit_pct: 44, [key]: 1 }, options).ok).toBe(false);
    }
  });

  it('rejects an invalid injected timestamp through the canonical contract', () => {
    expect(calculateBloodViscosityOutput({ hematocrit_pct: 44 }, { ...options, calculatedAt: 'not-a-time' }).ok).toBe(false);
    expect(calculateBloodViscosityOutput({ hematocrit_pct: 44 }, { ...options, locale: 'fr' as 'en' }).ok).toBe(false);
  });

  it('never returns raw engine fields outside the guarded result', () => {
    const run = calculateBloodViscosityOutput({ hematocrit_pct: 44 }, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output).not.toHaveProperty('summary');
    expect(run.output.result).not.toHaveProperty('estimated_viscosity_cp');
    expect(JSON.stringify(run.output)).not.toContain('1.45');
    expect(JSON.stringify(run.output)).not.toContain('0.0225');
  });
});
