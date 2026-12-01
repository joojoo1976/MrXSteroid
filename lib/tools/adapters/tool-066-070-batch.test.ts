/**
 * Tools #066–#070 — adapter envelope verification (canonical pattern).
 */
import { describe, it, expect } from 'vitest';
import { buildEstrogenSensitivityOutput } from './tool-066-estrogen-sensitivity-manager';
import { buildEstrogenBalanceOutput } from './tool-067-estrogen-balance-calculator';
import { buildGynecomastiaOutput } from './tool-068-gynecomastia-tracker';
import { buildDetoxificationOutput } from './tool-069-detoxification-optimizer';
import { buildOxidativeStressOutput } from './tool-070-oxidative-stress-calculator';

const OPTS = {
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  calculatedAt: '2026-01-01T00:00:00.000Z',
  recordedAt: '2026-01-01T00:00:00.000Z',
  timezone: 'UTC',
};

describe('tools 066-070 adapters — canonical envelope', () => {
  it('066 wraps the descriptive symptom-domain log with registry identity', () => {
    const out = buildEstrogenSensitivityOutput({
      e2_level_pg_ml: 28,
      water_retention_score: 2,
      nipple_sensitivity: true,
      mood_lability_score: 1,
      libido_impact: 'reduced',
    }, OPTS);
    expect(out.toolId).toBe('mrx.tool.066-estrogen-sensitivity-manager');
    expect(out.toolSlug).toBe('tool-066-estrogen-sensitivity-manager');
    expect(out.result.symptom_domains_reported).toBe(4);
    expect(out.result.sensitivity_pattern).toBe('NOT_AVAILABLE');
    expect(out.result.sensitivity_score).toBeNull();
    expect(out.keyFindings.some((f) => f.code === 'SENSITIVITY_PATTERN' && f.value === 'NOT_AVAILABLE')).toBe(true);
    expect(out.provenance.unit).toBe('domains');
  });

  it('067 wraps estrogen balance with registry identity', () => {
    const out = buildEstrogenBalanceOutput({
      total_testosterone_ng_dl: 600,
      estradiol_pg_ml: 30,
    }, OPTS);
    expect(out.toolId).toBe('mrx.tool.067-estrogen-balance-calculator');
    expect(out.result.total_testosterone_pg_ml).toBe(6000);
    expect(out.result.same_unit_mass_concentration_quotient).toBe(200);
    expect(out.result.balance_classification).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'SAME_UNIT_QUOTIENT' && f.value === 200)).toBe(true);
    expect(out.provenance.unit).toBe('dimensionless');
  });

  it('068 wraps the descriptive self-report record with registry identity', () => {
    const out = buildGynecomastiaOutput({
      has_tenderness_or_itching: true,
      has_palpable_lump: true,
      lump_size_cm: 1.0,
      duration_weeks: 4,
      has_visible_enlargement: false,
      reports_galactorrhea: false,
      reports_known_prolactin_disorder: false,
    }, OPTS);
    expect(out.toolId).toBe('mrx.tool.068-gynecomastia-tracker');
    expect(out.result.has_palpable_lump).toBe(true);
    expect(out.result.lump_size_cm).toBe(1);
    expect(out.result.tissue_stage).toBe('NOT_AVAILABLE');
    expect(out.result.fibrosis_status).toBe('NOT_AVAILABLE');
    expect(out.result.escalation).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'TISSUE_STAGE' && f.value === 'NOT_AVAILABLE')).toBe(true);
    expect(out.provenance.unit).toBe('observation');
    expect(out.provenance.confidence).toBeNull();
  });

  it('069 wraps the descriptive self-report record with registry identity', () => {
    const out = buildDetoxificationOutput({
      daily_water_liters: 3.5,
      daily_fiber_grams: 35,
      cruciferous_servings_week: 6,
      alcohol_drinks_week: 0,
      takes_nac_or_glutathione_support: true,
      oral_compounds_present: false,
    }, OPTS);
    expect(out.toolId).toBe('mrx.tool.069-detoxification-optimizer');
    expect(out.result.daily_water_liters).toBe(3.5);
    expect(out.result.hepatic_support_score).toBe('NOT_AVAILABLE');
    expect(out.result.support_tier).toBe('NOT_AVAILABLE');
    expect(out.result.detox_burden).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'HEPATIC_SUPPORT_SCORE' && f.value === 'NOT_AVAILABLE')).toBe(true);
    expect(out.provenance.unit).toBe('observation');
    expect(out.provenance.confidence).toBeNull();
  });

  it('070 wraps the descriptive self-report record with registry identity', () => {
    const out = buildOxidativeStressOutput({
      sleep_hours_night: 7.5,
      hard_training_hours_week: 6,
      androgen_dose_mg_week: 0,
      antioxidant_rich_servings_day: 4,
      smoker_or_vaper: false,
      high_sugar_ultraprocessed_diet: false,
    }, OPTS);
    expect(out.toolId).toBe('mrx.tool.070-oxidative-stress-calculator');
    expect(out.result.sleep_hours_night).toBe(7.5);
    expect(out.result.oxidative_burden_score).toBe('NOT_AVAILABLE');
    expect(out.result.burden_tier).toBe('NOT_AVAILABLE');
    expect(out.result.redox_balance_assessment).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'OXIDATIVE_BURDEN_SCORE' && f.value === 'NOT_AVAILABLE')).toBe(true);
    expect(out.provenance.unit).toBe('observation');
    expect(out.provenance.confidence).toBeNull();
  });
});
