import { describe, expect, it } from 'vitest';
import { calculateHairLossTracker } from './tool-061-hair-loss-tracker';

describe('tool-061 descriptive engine', () => {
  it('computes count, mean, extrema, change and direction without bands', () => {
    const result = calculateHairLossTracker({
      weekly_shed_counts: [30, 40, 50],
      norwood_stage: 2,
    });
    expect(result).toEqual({
      weekly_shed_counts: [30, 40, 50],
      entry_count: 3,
      average_weekly_shed: 40,
      min_weekly_shed: 30,
      max_weekly_shed: 50,
      reported_change: 20,
      reported_direction: 'increased',
      self_reported_norwood_stage: 2,
      formula_id: 'descriptive-shed-arithmetic-v1',
      constants_id: 'none',
    });
    expect(result).not.toHaveProperty('trend_band');
    expect(result).not.toHaveProperty('stage_band');
    expect(result).not.toHaveProperty('warnings');
  });

  it('reports a decrease and keeps a null stage as not reported', () => {
    const result = calculateHairLossTracker({
      weekly_shed_counts: [80, 60, 40],
      norwood_stage: null,
    });
    expect(result.average_weekly_shed).toBe(60);
    expect(result.reported_change).toBe(-40);
    expect(result.reported_direction).toBe('decreased');
    expect(result.self_reported_norwood_stage).toBeNull();
  });

  it('reports unchanged when the first and last counts match', () => {
    const result = calculateHairLossTracker({
      weekly_shed_counts: [50, 70, 50],
      norwood_stage: 3,
    });
    expect(result.reported_change).toBe(0);
    expect(result.reported_direction).toBe('unchanged');
  });

  it('rounds the mean to one decimal and accepts boundary values', () => {
    const rounded = calculateHairLossTracker({
      weekly_shed_counts: [10, 20, 31],
      norwood_stage: null,
    });
    expect(rounded.average_weekly_shed).toBe(20.3);

    const boundary = calculateHairLossTracker({
      weekly_shed_counts: [0, 0, 500],
      norwood_stage: 7,
    });
    expect(boundary.min_weekly_shed).toBe(0);
    expect(boundary.max_weekly_shed).toBe(500);
    expect(boundary.average_weekly_shed).toBe(166.7);
  });

  it('does not mutate the input and is deterministic', () => {
    const input = {
      weekly_shed_counts: [12, 15, 18],
      norwood_stage: 1,
    } as const;
    const first = calculateHairLossTracker(input);
    const second = calculateHairLossTracker(input);
    expect(first).toEqual(second);
    expect(input.weekly_shed_counts).toEqual([12, 15, 18]);
  });
});
