import { describe, it, expect } from 'vitest';
import { calculateSpermOutput, runSpermOptimizer, toDescriptiveResult } from './tool-064-sperm-production-optimizer-pipeline';
import { calculateSpermTimeline } from '@/lib/tools/engines/tool-064-sperm-production-optimizer';

const OPTS = {
  calculatedAt: '2026-11-30T00:00:00.000Z',
  recordedAt: '2026-11-30T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
};

describe('tool-064 guarded pipeline', () => {
  it('builds a canonical descriptive envelope', () => {
    const out = calculateSpermOutput({ months_since_last_cycle: 6, reported_sleep_hours: null }, OPTS);
    expect(out.toolId).toBe('mrx.tool.064-sperm-production-optimizer');
    expect(out.result.cycle_weeks).toBe(26.1);
    expect(out.result.recovery_score).toBeNull();
    expect(out.result.fertility_status).toBe('NOT_AVAILABLE');
    expect(out.result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(out.result.claims_suppressed).toBe(16);
  });

  it('uses months as provenance unit and null confidence', () => {
    const out = calculateSpermOutput({ months_since_last_cycle: 3, reported_sleep_hours: 7 }, OPTS);
    expect(out.provenance.unit).toBe('months');
    expect(out.provenance.confidence).toBeNull();
    expect(out.provenance.dataQuality).toBe('not_assessed');
    expect(out.result.sleep_context_status).toBe('SELF_REPORTED_NOT_CLINICALLY_ASSESSED');
  });

  it('rejects retired fields through the strict schema', () => {
    const result = runSpermOptimizer({ months_since_last_cycle: 6, reported_sleep_hours: null, age: 30 } as never, OPTS);
    expect(result.ok).toBe(false);
  });

  it('emits nine descriptive findings and no clinical result finding', () => {
    const out = calculateSpermOutput({ months_since_last_cycle: 6, reported_sleep_hours: null }, OPTS);
    expect(out.keyFindings).toHaveLength(9);
    expect(out.keyFindings.find((f) => f.code === 'RECOVERY_SCORE')?.value).toBe('NOT_AVAILABLE');
    expect(out.keyFindings.find((f) => f.code === 'FERTILITY_STATUS')?.value).toBe('NOT_AVAILABLE');
  });

  it('toDescriptiveResult preserves arithmetic and adds explicit nulls', () => {
    const r = toDescriptiveResult(calculateSpermTimeline({ months_since_last_cycle: 12, reported_sleep_hours: null }));
    expect(r.completed_12_week_blocks).toBe(4);
    expect(r.hcg_effect).toBe('NOT_AVAILABLE');
    expect(r.age_effect).toBe('NOT_AVAILABLE');
    expect(r.reference_range).toBeNull();
  });
});
