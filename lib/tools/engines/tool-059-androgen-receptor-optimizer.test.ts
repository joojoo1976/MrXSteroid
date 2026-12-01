import { describe, expect, it } from 'vitest';
import { describeReceptorContext } from './tool-059-androgen-receptor-optimizer';

const base = { training_days_per_week: 4, sleep_hours: 7, weeks_since_last_break: 10, current_cycle_week: 0 };

describe('tool-059 descriptive context engine', () => {
  it('returns zero debt at the 7 h/night reference', () => {
    expect(describeReceptorContext(base).sleep_debt_hours_per_week).toBe(0);
  });

  it('computes 14 h/week debt at 5 h/night', () => {
    expect(describeReceptorContext({ ...base, sleep_hours: 5 }).sleep_debt_hours_per_week).toBe(14);
  });

  it('never returns negative debt when sleep exceeds the reference', () => {
    expect(describeReceptorContext({ ...base, sleep_hours: 10 }).sleep_debt_hours_per_week).toBe(0);
  });

  it('preserves every entered value exactly', () => {
    const result = describeReceptorContext({ training_days_per_week: 6, sleep_hours: 6.5, weeks_since_last_break: 3, current_cycle_week: 12 });
    expect(result.training_days_per_week).toBe(6);
    expect(result.sleep_hours).toBe(6.5);
    expect(result.weeks_since_last_break).toBe(3);
    expect(result.current_cycle_week).toBe(12);
    expect(result.sleep_debt_hours_per_week).toBe(3.5);
  });

  it('has no receptor score, band or recommendation channel', () => {
    const result = describeReceptorContext(base) as unknown as Record<string, unknown>;
    expect(result).not.toHaveProperty('score');
    expect(result).not.toHaveProperty('band');
    expect(result).not.toHaveProperty('recommendations');
    expect(result.claims_suppressed).toBe(7);
  });

  it('is deterministic', () => {
    expect(describeReceptorContext(base)).toEqual(describeReceptorContext(base));
  });
});
