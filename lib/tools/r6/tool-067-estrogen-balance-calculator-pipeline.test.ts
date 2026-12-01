import { describe, expect, it } from 'vitest';
import {
  buildBalanceOutputFromResult,
  calculateBalanceOutput,
  runEstrogenBalance,
  runEstrogenBalanceCalculator,
  toDescriptiveBalanceResult,
} from './tool-067-estrogen-balance-calculator-pipeline';
import { recordEstrogenBalanceMeasurements } from '@/lib/tools/engines/tool-067-estrogen-balance-calculator';
import { EstrogenBalanceOutputSchema } from '@/lib/tools/schemas/tool-067-estrogen-balance-calculator';
import { isToolOutput } from '@/lib/tools/contracts';

const OPTS = {
  calculatedAt: '2026-12-01T00:00:00.000Z',
  recordedAt: '2026-12-01T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};

describe('tool-067 guarded pipeline', () => {
  it('produces the canonical envelope with the same-unit quotient', () => {
    const run = runEstrogenBalance({ total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 }, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const output = run.output;
    expect(isToolOutput(output)).toBe(true);
    expect(output.toolId).toBe('mrx.tool.067-estrogen-balance-calculator');
    expect(output.toolSlug).toBe('tool-067-estrogen-balance-calculator');
    expect(output.result.same_unit_mass_concentration_quotient).toBe(200);
    expect(output.result.total_testosterone_pg_ml).toBe(6000);
    expect(output.result.quotient_unit).toBe('dimensionless');
    expect(output.provenance.unit).toBe('dimensionless');
    expect(output.provenance.originalUnit).toBe('ng/dL + pg/mL');
    expect(output.provenance.confidence).toBeNull();
    expect(output.provenance.dataQuality).toBe('not_assessed');
    expect(output.result.confidence).toBeNull();
    expect(output.result.dataQuality).toBe('not_assessed');
  });

  it('validates the envelope against the strict output schema', () => {
    const run = runEstrogenBalance({ total_testosterone_ng_dl: 800, estradiol_pg_ml: 12 }, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(EstrogenBalanceOutputSchema.safeParse(run.output).success).toBe(true);
  });

  it('emits explicit N/A findings and never a target or warning', () => {
    const run = runEstrogenBalance({ total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 }, OPTS);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    const findings = run.output.keyFindings;
    expect(findings).toHaveLength(9);
    expect(findings.filter((finding) => finding.value === 'NOT_AVAILABLE')).toHaveLength(5);
    expect(findings.some((finding) => finding.code === 'TE2_RATIO')).toBe(false);
    expect(findings.some((finding) => finding.code === 'OPTIMAL_RATIO' && finding.value === 'NOT_AVAILABLE')).toBe(true);
    expect(findings.some((finding) => finding.code === 'CLINICAL_WARNINGS' && finding.value === 'NOT_AVAILABLE')).toBe(true);
    expect(run.output.result.balance_classification).toBe('NOT_AVAILABLE');
    expect(run.output.result.optimal_ratio).toBeNull();
    expect(run.output.result.reference_range).toBeNull();
    expect(run.output.result.clinical_warnings).toBe('NOT_AVAILABLE');
    expect(run.output.result.recommendation).toBe('NOT_AVAILABLE');
    expect(run.output.result.claims_suppressed).toBe(17);
  });

  it('rejects invalid raw input before the engine runs', () => {
    for (const bad of [
      {},
      { total_testosterone_ng_dl: 600 },
      { total_testosterone_ng_dl: 99, estradiol_pg_ml: 30 },
      { total_testosterone_ng_dl: 600, estradiol_pg_ml: 0 },
      { total_testosterone_ng_dl: '600', estradiol_pg_ml: 30 },
      { total_testosterone_ng_dl: 600, estradiol_pg_ml: 30, ratio_target: 20 },
    ]) {
      const run = runEstrogenBalance(bad, OPTS);
      expect(run.ok).toBe(false);
    }
  });

  it('builds from a validated engine result and exposes only descriptive fields', () => {
    const result = recordEstrogenBalanceMeasurements({ total_testosterone_ng_dl: 487.25, estradiol_pg_ml: 22.75 });
    const output = buildBalanceOutputFromResult(result, OPTS);
    expect(output.result.same_unit_mass_concentration_quotient).toBe(214.18);
    expect(output.result).not.toHaveProperty('t_to_e2_ratio');
    expect(output.result).not.toHaveProperty('balance_band');
    expect(output.result).not.toHaveProperty('warnings');
    expect(output.seoLinks.prevTool.slug).toBe('tool-066-estrogen-sensitivity-manager');
    expect(output.seoLinks.nextTool.slug).toBe('tool-068-gynecomastia-tracker');
  });

  it('fills the descriptive extension with all N/A markers', () => {
    const result = recordEstrogenBalanceMeasurements({ total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 });
    const descriptive = toDescriptiveBalanceResult(result);
    expect(descriptive.balance_classification).toBe('NOT_AVAILABLE');
    expect(descriptive.optimal_ratio).toBeNull();
    expect(descriptive.estrogen_status).toBe('NOT_AVAILABLE');
    expect(descriptive.androgen_status).toBe('NOT_AVAILABLE');
    expect(descriptive.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(descriptive.individual_prediction).toBe('NOT_AVAILABLE');
    expect(descriptive.recommendation).toBe('NOT_AVAILABLE');
    expect(descriptive.claims_suppressed).toBe(17);
  });

  it('keeps the public calculate and alias entry points consistent', () => {
    const direct = calculateBalanceOutput({ total_testosterone_ng_dl: 500, estradiol_pg_ml: 50 }, OPTS);
    const alias = runEstrogenBalanceCalculator({ total_testosterone_ng_dl: 500, estradiol_pg_ml: 50 }, OPTS);
    expect(direct.result.same_unit_mass_concentration_quotient).toBe(100);
    expect(alias.ok).toBe(true);
    if (alias.ok) expect(alias.output.result).toEqual(direct.result);
  });
});
