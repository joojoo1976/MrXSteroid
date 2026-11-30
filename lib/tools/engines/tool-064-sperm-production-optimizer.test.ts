import { describe, it, expect } from 'vitest';
import { calculateSpermTimeline, optimizeSpermProduction } from './tool-064-sperm-production-optimizer';

const base = { reported_sleep_hours: null };

describe('tool-064 descriptive sperm timeline engine', () => {
  it('converts six months to weeks and completed twelve-week blocks', () => {
    const r = calculateSpermTimeline({ months_since_last_cycle: 6, ...base });
    expect(r.cycle_weeks).toBe(26.1);
    expect(r.completed_12_week_blocks).toBe(2);
    expect(r.weeks_into_current_block).toBe(2.1);
  });

  it('keeps zero at zero', () => {
    const r = calculateSpermTimeline({ months_since_last_cycle: 0, ...base });
    expect(r.cycle_weeks).toBe(0);
    expect(r.completed_12_week_blocks).toBe(0);
    expect(r.weeks_into_current_block).toBe(0);
  });

  it('rounds three months and completes one block', () => {
    const r = calculateSpermTimeline({ months_since_last_cycle: 3, ...base });
    expect(r.cycle_weeks).toBe(13);
    expect(r.completed_12_week_blocks).toBe(1);
    expect(r.weeks_into_current_block).toBe(1);
  });

  it('handles the 36-month boundary without overflow', () => {
    const r = calculateSpermTimeline({ months_since_last_cycle: 36, ...base });
    expect(r.cycle_weeks).toBe(156.4);
    expect(r.completed_12_week_blocks).toBe(13);
    expect(r.weeks_into_current_block).toBe(0.4);
  });

  it('records sleep as self-reported context without changing arithmetic', () => {
    const without = calculateSpermTimeline({ months_since_last_cycle: 6, reported_sleep_hours: null });
    const withSleep = calculateSpermTimeline({ months_since_last_cycle: 6, reported_sleep_hours: 7 });
    expect(withSleep.cycle_weeks).toBe(without.cycle_weeks);
    expect(withSleep.sleep_context_status).toBe('SELF_REPORTED_NOT_CLINICALLY_ASSESSED');
    expect(without.sleep_context_status).toBe('NOT_PROVIDED');
  });

  it('does not expose a recovery score, band or recommendation', () => {
    const r = calculateSpermTimeline({ months_since_last_cycle: 9, ...base });
    expect(r).not.toHaveProperty('recovery_score');
    expect(r).not.toHaveProperty('band');
    expect(r).not.toHaveProperty('recommendations');
    expect(r.constants_id).toBe('none');
  });

  it('keeps the compatibility alias on the same descriptive function', () => {
    expect(optimizeSpermProduction).toBe(calculateSpermTimeline);
  });
});
