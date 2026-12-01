import { describe, expect, it } from 'vitest';
import {
  HISTORICAL_MINI_PCT_PROTOCOL,
  calculateMiniPctTimeline,
} from './tool-056-mini-pct-calculator';

const INPUT = {
  last_dose_date: '2026-01-01',
  stated_interval_days: 28,
  stated_duration_days: 28,
};

describe('tool-056 descriptive timeline engine', () => {
  it('adds the user-stated interval and duration as calendar days', () => {
    const result = calculateMiniPctTimeline(INPUT);
    expect(result.interval_end_date).toBe('2026-01-29');
    expect(result.duration_end_date).toBe('2026-02-26');
    expect(result.total_days).toBe(56);
    expect(result.stated_interval_days).toBe(28);
    expect(result.stated_duration_days).toBe(28);
  });

  it('handles a leap day without timezone drift', () => {
    const result = calculateMiniPctTimeline({
      last_dose_date: '2024-02-28',
      stated_interval_days: 2,
      stated_duration_days: 1,
    });
    expect(result.interval_end_date).toBe('2024-03-01');
    expect(result.duration_end_date).toBe('2024-03-02');
  });

  it('handles a year boundary', () => {
    const result = calculateMiniPctTimeline({
      last_dose_date: '2026-12-20',
      stated_interval_days: 14,
      stated_duration_days: 7,
    });
    expect(result.interval_end_date).toBe('2027-01-03');
    expect(result.duration_end_date).toBe('2027-01-10');
  });

  it('is deterministic for the same input', () => {
    expect(calculateMiniPctTimeline(INPUT)).toEqual(calculateMiniPctTimeline(INPUT));
  });

  it('rejects an impossible calendar date', () => {
    expect(() =>
      calculateMiniPctTimeline({ ...INPUT, last_dose_date: '2026-02-30' }),
    ).toThrow(RangeError);
    expect(() =>
      calculateMiniPctTimeline({ ...INPUT, last_dose_date: '2026-13-01' }),
    ).toThrow(RangeError);
  });

  it('rejects non-finite, fractional and out-of-range day counts', () => {
    expect(() =>
      calculateMiniPctTimeline({ ...INPUT, stated_interval_days: Number.NaN }),
    ).toThrow(RangeError);
    expect(() =>
      calculateMiniPctTimeline({ ...INPUT, stated_interval_days: 1.5 }),
    ).toThrow(RangeError);
    expect(() =>
      calculateMiniPctTimeline({ ...INPUT, stated_interval_days: 0 }),
    ).toThrow(RangeError);
    expect(() =>
      calculateMiniPctTimeline({ ...INPUT, stated_duration_days: 366 }),
    ).toThrow(RangeError);
  });

  it('never exports the historical washout or duration values', () => {
    const result = calculateMiniPctTimeline(INPUT) as unknown as Record<string, unknown>;
    expect(result).not.toHaveProperty('washout_days');
    expect(result).not.toHaveProperty('pct_duration_days');
    expect(result).not.toHaveProperty('start_in_days');
    expect(result).not.toHaveProperty('band');
    expect(result).not.toHaveProperty('warnings');
    expect(HISTORICAL_MINI_PCT_PROTOCOL.baseDurationDays).toBe(28);
  });
});
