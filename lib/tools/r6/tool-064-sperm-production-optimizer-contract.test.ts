import { describe, it, expect } from 'vitest';
import {
  TOOL_064_CLAIMS,
  TOOL_064_CROSS_TOOL_LINKS,
  TOOL_064_EMPTY_DRAFT,
  TOOL_064_FIELD_CONTRACT,
  TOOL_064_SOURCES,
  TOOL_064_CAPABILITY,
  buildSpermCsv,
  evaluateSpermDraft,
  parseDecimalText,
  toTool064UiState,
} from './tool-064-sperm-production-optimizer-contract';
import { calculateSpermTimeline } from '@/lib/tools/engines/tool-064-sperm-production-optimizer';
import { toDescriptiveResult } from '@/lib/tools/r6/tool-064-sperm-production-optimizer-pipeline';

describe('tool-064 contract parsing', () => {
  it('normalizes Arabic digits and the Arabic decimal separator', () => {
    expect(parseDecimalText('٦٫٥', 0, 36)).toEqual({ status: 'valid', value: 6.5, issue: null });
  });

  it('keeps a blank field empty, not zero', () => {
    expect(parseDecimalText('', 0, 36)).toEqual({ status: 'empty', value: null, issue: null });
  });

  it('accepts two decimals and rejects a third', () => {
    expect(parseDecimalText('6.25', 0, 36).status).toBe('valid');
    expect(parseDecimalText('6.253', 0, 36)).toEqual({ status: 'invalid', value: null, issue: 'too_many_decimals' });
  });

  it('rejects negatives, text and out-of-range values', () => {
    expect(parseDecimalText('-1', 0, 36).issue).toBe('invalid_number');
    expect(parseDecimalText('abc', 0, 36).issue).toBe('invalid_number');
    expect(parseDecimalText('36.1', 0, 36).issue).toBe('out_of_range');
  });
});

describe('tool-064 draft states', () => {
  it('is EMPTY with two blank fields', () => {
    expect(evaluateSpermDraft(TOOL_064_EMPTY_DRAFT)).toMatchObject({ state: 'EMPTY', completeCount: 0, input: null });
  });

  it('is PARTIAL when only sleep context is entered', () => {
    const e = evaluateSpermDraft({ monthsSinceLastCycle: '', reportedSleepHours: '7' });
    expect(e.state).toBe('PARTIAL');
    expect(e.completeCount).toBe(1);
  });

  it('is READY when months are valid and sleep is blank', () => {
    const e = evaluateSpermDraft({ monthsSinceLastCycle: '6', reportedSleepHours: '' });
    expect(e.state).toBe('READY');
    expect(e.input).toEqual({ months_since_last_cycle: 6, reported_sleep_hours: null });
  });

  it('is READY with both fields and reports two completed fields', () => {
    const e = evaluateSpermDraft({ monthsSinceLastCycle: '6', reportedSleepHours: '7' });
    expect(e.state).toBe('READY');
    expect(e.completeCount).toBe(2);
  });

  it('is INVALID for a bad months or sleep value', () => {
    expect(evaluateSpermDraft({ monthsSinceLastCycle: '-1', reportedSleepHours: '' }).state).toBe('INVALID');
    expect(evaluateSpermDraft({ monthsSinceLastCycle: '6', reportedSleepHours: '15' }).state).toBe('INVALID');
  });

  it('maps READY with no output to DEGRADED', () => {
    expect(toTool064UiState('READY', true)).toBe('FULL');
    expect(toTool064UiState('READY', false)).toBe('DEGRADED');
  });
});

describe('tool-064 evidence and export', () => {
  it('has two fields and sixteen suppressed claims', () => {
    expect(TOOL_064_FIELD_CONTRACT).toHaveLength(2);
    expect(TOOL_064_CLAIMS).toHaveLength(16);
    expect(TOOL_064_CLAIMS.every((c) => c.suppressed && c.evidenceLevel === 'E0' && c.source === null)).toBe(true);
    expect(TOOL_064_SOURCES).toEqual([]);
  });

  it('uses only manual-reentry cross links', () => {
    expect(TOOL_064_CROSS_TOOL_LINKS).toHaveLength(2);
    expect(TOOL_064_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
    expect(TOOL_064_CAPABILITY.cannot).toContain('recovery score');
  });

  it('exports 21 descriptive rows with explicit N/A values', () => {
    const input = { months_since_last_cycle: 6, reported_sleep_hours: 7 };
    const result = toDescriptiveResult(calculateSpermTimeline(input));
    const csv = buildSpermCsv(input, result, '2026-11-30T00:00:00.000Z');
    const rows = csv.trim().split('\n');
    expect(rows).toHaveLength(21);
    expect(csv).toContain('recovery_score,NOT_AVAILABLE');
    expect(csv).toContain('fertility_status,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).not.toMatch(/recovery_score,\d/);
  });
});
