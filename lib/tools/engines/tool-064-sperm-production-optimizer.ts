/**
 * Tool #064 — Sperm Production Optimizer
 * Pure descriptive cycle-free timeline arithmetic.
 *
 * This engine does not estimate a recovery score, fertility, spermatogenesis
 * stage, HCG/age/sleep/training effect, recommendation or any individual
 * clinical outcome. There is no approved model behind those claims, so the
 * result exposes only the entered months, a one-decimal week conversion and
 * completed twelve-week calendar blocks.
 */
import type { SpermTimelineInput, SpermTimelineResult } from '@/lib/tools/schemas/tool-064-sperm-production-optimizer';

export const WEEKS_PER_MONTH = 4.345;
export const BLOCK_WEEKS = 12;
export const FORMULA_ID = 'descriptive-cycle-free-timeline-v1' as const;

const round1 = (value: number): number => Math.round(value * 10) / 10;

export function calculateSpermTimeline(input: SpermTimelineInput): SpermTimelineResult {
  const months = input.months_since_last_cycle;
  const totalWeeks = months * WEEKS_PER_MONTH;
  let completed = Math.floor(totalWeeks / BLOCK_WEEKS);
  let into = round1(totalWeeks - completed * BLOCK_WEEKS);
  if (into >= BLOCK_WEEKS) {
    completed += 1;
    into = 0;
  }

  return {
    months_since_last_cycle: months,
    cycle_weeks: round1(totalWeeks),
    completed_12_week_blocks: completed,
    weeks_into_current_block: into,
    reported_sleep_hours: input.reported_sleep_hours,
    sleep_context_status:
      input.reported_sleep_hours === null
        ? 'NOT_PROVIDED'
        : 'SELF_REPORTED_NOT_CLINICALLY_ASSESSED',
    formula_id: FORMULA_ID,
    constants_id: 'none',
  };
}

/** Compatibility alias for the retired optimization import. */
export const optimizeSpermProduction = calculateSpermTimeline;
export type { SpermTimelineResult };
