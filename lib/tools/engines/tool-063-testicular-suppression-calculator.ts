/**
 * Tool #063 — Testicular Suppression Calculator
 * Pure descriptive cycle-timeline arithmetic.
 *
 * This engine does not estimate suppression depth, recovery time, a tier,
 * an age effect, fertility or any individual clinical outcome. There is no
 * approved model behind those claims, so the result exposes only entered
 * duration, a one-decimal month conversion and completed eight-week blocks.
 */
import type { SuppressionInput, SuppressionResult } from '@/lib/tools/schemas/tool-063-testicular-suppression-calculator';

export const WEEKS_PER_MONTH = 4.345;
export const BLOCK_WEEKS = 8;
export const FORMULA_ID = 'descriptive-cycle-timeline-v1' as const;

const round1 = (value: number): number => Math.round(value * 10) / 10;

export function calculateSuppressionTimeline(input: SuppressionInput): SuppressionResult {
  const weeks = input.weeks_on_cycle;
  const completed = Math.floor(weeks / BLOCK_WEEKS);

  return {
    weeks_on_cycle: weeks,
    cycle_months: round1(weeks / WEEKS_PER_MONTH),
    completed_8_week_blocks: completed,
    weeks_into_current_block: weeks - completed * BLOCK_WEEKS,
    reported_suppression_label: input.reported_suppression_label,
    label_status:
      input.reported_suppression_label === 'not_set'
        ? 'NOT_PROVIDED'
        : 'SELF_REPORTED_NOT_CLINICALLY_VALIDATED',
    formula_id: FORMULA_ID,
    constants_id: 'none',
  };
}

/** Compatibility alias for the retired projection import. */
export const projectSuppression = calculateSuppressionTimeline;
export type { SuppressionResult };
