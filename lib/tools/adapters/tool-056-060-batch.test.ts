/**
 * Tools #056–#060 — adapter envelope verification (canonical pattern).
 */
import { describe, it, expect } from 'vitest';
import { buildMiniPctOutput } from './tool-056-mini-pct-calculator';
import { buildFreeTestosteroneOutput } from './tool-057-free-testosterone-manager';
import { calculateFreeTestosterone } from '@/lib/tools/engines/tool-057-free-testosterone-manager';
import { buildAndrogenicBalanceOutput } from './tool-058-androgenic-balance-calculator';
import { buildReceptorResponsivenessOutput } from './tool-059-androgen-receptor-optimizer';
import { buildDhtConversionOutput } from './tool-060-5-alpha-conversion-calculator';

const OPTS = {
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  calculatedAt: '2026-01-01T00:00:00.000Z',
  recordedAt: '2026-01-01T00:00:00.000Z',
  timezone: 'UTC',
};

describe('tools 056-060 adapters — canonical envelope', () => {
  it('056 wraps the descriptive timeline with registry identity', () => {
    const out = buildMiniPctOutput(
      {
        last_dose_date: '2026-01-01',
        stated_interval_days: 28,
        stated_duration_days: 28,
        interval_end_date: '2026-01-29',
        duration_end_date: '2026-02-26',
        total_days: 56,
        unit: 'days',
        clinical_assessment: 'NOT_AVAILABLE',
        clinical_assessment_reason: 'PENDING_D_C4_D_CLIN',
      },
      OPTS,
    );
    expect(out.toolId).toBe('mrx.tool.056-mini-pct-calculator');
    expect(out.toolSlug).toBe('tool-056-mini-pct-calculator');
    expect(out.result.interval_end_date).toBe('2026-01-29');
    expect(out.result.total_days).toBe(56);
    expect(out.keyFindings.some((f) => f.code === 'INTERVAL_END_DATE')).toBe(true);
    expect(out.provenance.unit).toBe('days');
    expect(out.provenance.confidence).toBeNull();
    expect(out.provenance.dataQuality).toBe('not_assessed');
    expect(out.provenance).not.toHaveProperty('referenceRange');
    expect(out.result).not.toHaveProperty('washout_days');
    expect(out.result).not.toHaveProperty('band');
  });

  it('057 wraps free testosterone with registry identity', () => {
    const out = buildFreeTestosteroneOutput(
      calculateFreeTestosterone({ total_test_ng_dl: 500, shbg_nmol_l: 30, albumin_g_dl: 4.2 }),
      OPTS,
    );
    expect(out.toolId).toBe('mrx.tool.057-free-testosterone-manager');
    expect(out.result.free_t_pg_ml_display).toBe(112.4);
    expect(out.result.free_t_pct_display).toBe(2.25);
    expect(out.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'FREE_T')).toBe(true);
    expect(out.provenance.unit).toBe('pg/mL');
    expect(out.provenance.confidence).toBeNull();
    expect(out.result).not.toHaveProperty('band');
    expect(out.result.reference_range).toBeNull();
  });

  it('058 wraps androgenic balance with registry identity', () => {
    const out = buildAndrogenicBalanceOutput({ dht_ng_dl: 60, testosterone_ng_dl: 800, estradiol_pg_ml: 35 }, OPTS);
    expect(out.toolId).toBe('mrx.tool.058-androgenic-balance-calculator');
    expect(out.result.dht_t_ratio_pct).toBe(7.5);
    expect(out.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(out.result.reference_range).toBeNull();
    expect(out.result).not.toHaveProperty('dht_band');
    expect(out.keyFindings.some((f) => f.code === 'DHT_T_RATIO')).toBe(true);
    expect(out.provenance.unit).toBe('%');
    expect(out.provenance.confidence).toBeNull();
  });

  it('059 wraps descriptive receptor context with registry identity', () => {
    const out = buildReceptorResponsivenessOutput(
      { training_days_per_week: 4, sleep_hours: 8, weeks_since_last_break: 10, current_cycle_week: 0 },
      OPTS,
    );
    expect(out.toolId).toBe('mrx.tool.059-androgen-receptor-optimizer');
    expect(out.result.sleep_debt_hours_per_week).toBe(0);
    expect(out.result.receptor_activity).toBe('NOT_AVAILABLE');
    expect(out.result).not.toHaveProperty('score');
    expect(out.keyFindings.some((f) => f.code === 'SLEEP_DEBT')).toBe(true);
    expect(out.provenance.unit).toBe('h/week');
    expect(out.provenance.confidence).toBeNull();
  });

  it('060 wraps the measured DHT/testosterone ratio with registry identity', () => {
    const out = buildDhtConversionOutput(
      { testosterone_ng_dl: 800, dht_ng_dl: 80, assay_comparability: 'same_lab_same_assay' },
      OPTS,
    );
    expect(out.toolId).toBe('mrx.tool.060-5-alpha-conversion-calculator');
    expect(out.result.dht_testosterone_ratio_pct).toBe(10);
    expect(out.result.conversion_fraction).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.some((f) => f.code === 'DHT_TESTOSTERONE_RATIO')).toBe(true);
    expect(out.provenance.unit).toBe('%');
  });
});
