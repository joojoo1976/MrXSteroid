import { describe, expect, it } from 'vitest';
import { calculateSuppressionTimeline } from './tool-063-testicular-suppression-calculator';
import { SuppressionResultSchema } from '@/lib/tools/schemas/tool-063-testicular-suppression-calculator';

const input = (weeks: number, label: 'not_set' | 'mild' | 'moderate' | 'severe' = 'not_set') => ({
  weeks_on_cycle: weeks,
  reported_suppression_label: label,
});

describe('tool-063 descriptive cycle timeline', () => {
  it('converts 12 weeks to 2.8 months and one completed block', () => {
    const r = calculateSuppressionTimeline(input(12, 'moderate'));
    expect(r.cycle_months).toBe(2.8);
    expect(r.completed_8_week_blocks).toBe(1);
    expect(r.weeks_into_current_block).toBe(4);
    expect(r.label_status).toBe('SELF_REPORTED_NOT_CLINICALLY_VALIDATED');
    expect(SuppressionResultSchema.safeParse(r).success).toBe(true);
  });

  it('keeps an explicit zero at zero without inventing a value', () => {
    const r = calculateSuppressionTimeline(input(0));
    expect(r.weeks_on_cycle).toBe(0);
    expect(r.cycle_months).toBe(0);
    expect(r.completed_8_week_blocks).toBe(0);
    expect(r.weeks_into_current_block).toBe(0);
    expect(r.label_status).toBe('NOT_PROVIDED');
  });

  it('handles the maximum 104 weeks as 13 blocks and 23.9 months', () => {
    const r = calculateSuppressionTimeline(input(104));
    expect(r.cycle_months).toBe(23.9);
    expect(r.completed_8_week_blocks).toBe(13);
    expect(r.weeks_into_current_block).toBe(0);
  });

  it('handles an exact eight-week boundary', () => {
    const r = calculateSuppressionTimeline(input(8));
    expect(r.cycle_months).toBe(1.8);
    expect(r.completed_8_week_blocks).toBe(1);
    expect(r.weeks_into_current_block).toBe(0);
  });

  it('keeps seven weeks inside the first block', () => {
    const r = calculateSuppressionTimeline(input(7));
    expect(r.cycle_months).toBe(1.6);
    expect(r.completed_8_week_blocks).toBe(0);
    expect(r.weeks_into_current_block).toBe(7);
  });

  it('records a self-reported label without turning it into a tier outcome', () => {
    const r = calculateSuppressionTimeline(input(8, 'severe'));
    expect(r.reported_suppression_label).toBe('severe');
    expect(r.label_status).toBe('SELF_REPORTED_NOT_CLINICALLY_VALIDATED');
    expect(r).not.toHaveProperty('suppression_depth_pct');
    expect(r).not.toHaveProperty('recovery_months');
    expect(r).not.toHaveProperty('tier');
  });

  it('uses the arithmetic formula id and no constants', () => {
    const r = calculateSuppressionTimeline(input(12));
    expect(r.formula_id).toBe('descriptive-cycle-timeline-v1');
    expect(r.constants_id).toBe('none');
  });
});
