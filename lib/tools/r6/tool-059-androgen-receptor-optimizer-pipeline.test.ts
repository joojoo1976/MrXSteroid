import { describe, expect, it } from 'vitest';
import { runReceptorContext } from './tool-059-androgen-receptor-optimizer-pipeline';

const options = {
  calculatedAt: '2026-11-28T00:00:00.000Z',
  recordedAt: '2026-11-28T00:00:00.000Z',
  locale: 'en' as const,
  unitSystem: 'metric' as const,
  snapshotType: 'draft' as const,
  timezone: 'UTC',
};
const input = { training_days_per_week: 4, sleep_hours: 6, weeks_since_last_break: 10, current_cycle_week: 0 };

describe('tool-059 guarded pipeline', () => {
  it('returns a canonical envelope with descriptive values', () => {
    const run = runReceptorContext(input, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.toolId).toBe('mrx.tool.059-androgen-receptor-optimizer');
    expect(run.output.result.sleep_debt_hours_per_week).toBe(7);
    expect(run.output.result.receptor_activity).toBe('NOT_AVAILABLE');
    expect(run.output.result.reference_range).toBeNull();
    expect(run.output.provenance.confidence).toBeNull();
    expect(run.output.provenance.unit).toBe('h/week');
  });

  it('rejects missing, extra, non-finite and out-of-range input', () => {
    expect(runReceptorContext({ ...input, sleep_hours: undefined }, options).ok).toBe(false);
    expect(runReceptorContext({ ...input, extra: 1 }, options).ok).toBe(false);
    expect(runReceptorContext({ ...input, sleep_hours: Number.NaN }, options).ok).toBe(false);
    expect(runReceptorContext({ ...input, cycleWeek: 54 }, options).ok).toBe(false);
    expect(runReceptorContext({ ...input, training_days_per_week: 8 }, options).ok).toBe(false);
  });

  it('never produces a score or clinical classification', () => {
    const run = runReceptorContext(input, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;
    expect(run.output.result).not.toHaveProperty('score');
    expect(run.output.result).not.toHaveProperty('band');
    expect(run.output.result.clinical_assessment).toBe('NOT_AVAILABLE');
  });

  it('is deterministic for identical input', () => {
    const a = runReceptorContext(input, options);
    const b = runReceptorContext(input, options);
    expect(a.ok && b.ok && a.output.result).toEqual(b.ok ? b.output.result : null);
  });
});
