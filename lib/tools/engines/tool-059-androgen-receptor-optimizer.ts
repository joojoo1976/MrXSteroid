/**
 * Tool #059 — Androgen Receptor Optimizer
 *
 * Safe scope: the entered training/sleep/break/cycle values are DESCRIBED.
 * Receptor activity, sensitivity and upregulation are NOT measurable from
 * these inputs, so the engine deliberately produces no score, band,
 * recommendation or receptor prediction. No I/O, no Date, no randomness.
 */

export interface ReceptorContextInput {
  training_days_per_week: number;
  sleep_hours: number;
  weeks_since_last_break: number;
  current_cycle_week: number;
}

export interface ReceptorContextResult {
  training_days_per_week: number;
  sleep_hours: number;
  weeks_since_last_break: number;
  current_cycle_week: number;
  sleep_debt_hours_per_week: number;
  formula_id: 'context-descriptive-v1';
  constants_id: 'sleep-reference-7h';
  claims_suppressed: 7;
}

export const SLEEP_REFERENCE_HOURS_PER_NIGHT = 7;
export const DAYS_PER_WEEK = 7;

const round1 = (value: number): number => Math.round(value * 10) / 10;

/**
 * Descriptive arithmetic only: weekly hours below the 7 h/night reference.
 * The reference is an arithmetic baseline for a self-reported log, not a
 * clinical sleep requirement and not a receptor measurement.
 */
export function describeReceptorContext(input: ReceptorContextInput): ReceptorContextResult {
  const weeklyReference = SLEEP_REFERENCE_HOURS_PER_NIGHT * DAYS_PER_WEEK;
  const weeklySleep = input.sleep_hours * DAYS_PER_WEEK;
  const debt = Math.max(0, weeklyReference - weeklySleep);

  return {
    training_days_per_week: input.training_days_per_week,
    sleep_hours: input.sleep_hours,
    weeks_since_last_break: input.weeks_since_last_break,
    current_cycle_week: input.current_cycle_week,
    sleep_debt_hours_per_week: round1(debt),
    formula_id: 'context-descriptive-v1',
    constants_id: 'sleep-reference-7h',
    claims_suppressed: 7,
  };
}
