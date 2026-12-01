/**
 * Tool #061 — Hair Loss Tracker
 * Pure descriptive arithmetic over self-reported weekly shed counts.
 * No band, stage interpretation, referral, drug, prediction or DHT logic.
 */
import type {
  HairLossTrackerInput,
  HairLossTrackerResult,
} from '@/lib/tools/schemas/tool-061-hair-loss-tracker';

export type { HairLossTrackerInput, HairLossTrackerResult };

const round1 = (value: number): number => {
  const rounded = Math.round(value * 10) / 10;
  return rounded === 0 ? 0 : rounded;
};

export function calculateHairLossTracker(input: HairLossTrackerInput): HairLossTrackerResult {
  const counts = input.weekly_shed_counts;
  if (counts.length === 0) {
    throw new Error('weekly_shed_counts must contain at least one value');
  }

  const total = counts.reduce((sum, value) => sum + value, 0);
  const average = round1(total / counts.length);
  const change = round1(counts[counts.length - 1] - counts[0]);

  return {
    weekly_shed_counts: [...counts],
    entry_count: counts.length,
    average_weekly_shed: average,
    min_weekly_shed: Math.min(...counts),
    max_weekly_shed: Math.max(...counts),
    reported_change: change,
    reported_direction: change > 0 ? 'increased' : change < 0 ? 'decreased' : 'unchanged',
    self_reported_norwood_stage: input.norwood_stage,
    formula_id: 'descriptive-shed-arithmetic-v1',
    constants_id: 'none',
  };
}

/** Explicitly retired API: the old banding engine must not be reintroduced. */
export const LEGACY_TREND_BANDING_RETIRED = true;
