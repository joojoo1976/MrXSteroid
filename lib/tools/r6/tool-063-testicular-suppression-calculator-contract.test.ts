import { describe, expect, it } from 'vitest';
import {
  TOOL_063_CLAIMS,
  TOOL_063_CAPABILITY,
  TOOL_063_CROSS_TOOL_LINKS,
  TOOL_063_EMPTY_DRAFT,
  TOOL_063_FIELD_CONTRACT,
  TOOL_063_FORMULA_SOURCES,
  TOOL_063_SOURCES,
  buildSuppressionCsv,
  evaluateSuppressionDraft,
  parseWeekText,
  toTool063UiState,
} from './tool-063-testicular-suppression-calculator-contract';
import { calculateSuppressionTimeline } from '../engines/tool-063-testicular-suppression-calculator';
import { toDescriptiveResult } from './tool-063-testicular-suppression-calculator-pipeline';

describe('tool-063 R6 contract', () => {
  it('exposes exactly two fields and no age field', () => {
    expect(TOOL_063_FIELD_CONTRACT).toHaveLength(2);
    expect(TOOL_063_FIELD_CONTRACT.map((field) => field.key)).toEqual([
      'weeks_on_cycle',
      'reported_suppression_label',
    ]);
    expect(TOOL_063_FIELD_CONTRACT.some((field) => String(field.key).includes('age'))).toBe(false);
  });

  it('starts empty with no personal default', () => {
    expect(TOOL_063_EMPTY_DRAFT).toEqual({ weeksOnCycle: '', reportedLabel: 'not_set' });
    expect(evaluateSuppressionDraft(TOOL_063_EMPTY_DRAFT).state).toBe('EMPTY');
  });

  it('parses ASCII and Arabic-Indic whole weeks', () => {
    expect(parseWeekText(' 12 ')).toEqual({ status: 'valid', value: 12, issue: null });
    expect(parseWeekText('١٢')).toEqual({ status: 'valid', value: 12, issue: null });
  });

  it('rejects blank, fractional, negative and non-numeric text', () => {
    expect(parseWeekText('').status).toBe('empty');
    expect(parseWeekText('12.5').issue).toBe('not_integer');
    expect(parseWeekText('١٢٫٥').issue).toBe('not_integer');
    expect(parseWeekText('-1').issue).toBe('invalid_number');
    expect(parseWeekText('abc').issue).toBe('invalid_number');
    expect(parseWeekText('105').issue).toBe('out_of_range');
  });

  it('treats a label without weeks as PARTIAL, not as a result', () => {
    const evaluation = evaluateSuppressionDraft({ weeksOnCycle: '', reportedLabel: 'severe' });
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(1);
  });

  it('returns READY only for a valid week entry', () => {
    const evaluation = evaluateSuppressionDraft({ weeksOnCycle: '12', reportedLabel: 'not_set' });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.input).toEqual({ weeks_on_cycle: 12, reported_suppression_label: 'not_set' });
    expect(evaluation.completeCount).toBe(1);
  });

  it('marks malformed weeks INVALID and keeps the field issue', () => {
    const evaluation = evaluateSuppressionDraft({ weeksOnCycle: '12.5', reportedLabel: 'mild' });
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.issues).toEqual([{ field: 'weeksOnCycle', code: 'not_integer' }]);
  });

  it('maps READY without output to DEGRADED, never FULL', () => {
    expect(toTool063UiState('READY', true)).toBe('FULL');
    expect(toTool063UiState('READY', false)).toBe('DEGRADED');
    expect(toTool063UiState('EMPTY', false)).toBe('EMPTY');
  });

  it('records fourteen suppressed E0 claims', () => {
    expect(TOOL_063_CLAIMS).toHaveLength(14);
    expect(new Set(TOOL_063_CLAIMS.map((claim) => claim.id)).size).toBe(14);
    for (const claim of TOOL_063_CLAIMS) {
      expect(claim.source).toBeNull();
      expect(claim.evidenceLevel).toBe('E0');
      expect(claim.status).toBe('PENDING_SPECIALIST_APPROVAL');
      expect(claim.suppressed).toBe(true);
    }
  });

  it('has one E1 arithmetic source and no clinical source pack', () => {
    expect(TOOL_063_FORMULA_SOURCES).toHaveLength(1);
    expect(TOOL_063_FORMULA_SOURCES[0].evidenceLevel).toBe('E1');
    expect(TOOL_063_FORMULA_SOURCES[0].verified).toBe(true);
    expect(TOOL_063_SOURCES).toHaveLength(0);
  });

  it('states that it cannot calculate suppression, recovery or PCT', () => {
    expect(TOOL_063_CAPABILITY.cannot).toContain('suppression depth');
    expect(TOOL_063_CAPABILITY.cannot).toContain('recovery');
    expect(TOOL_063_CAPABILITY.cannot).toContain('PCT');
    expect(TOOL_063_CAPABILITY.cannot).toContain('age rule');
    expect(TOOL_063_CAPABILITY.evidence).toBe('E3');
  });

  it('links 062 and 064 with the correct canonical categories', () => {
    expect(TOOL_063_CROSS_TOOL_LINKS).toHaveLength(2);
    expect(TOOL_063_CROSS_TOOL_LINKS[0].category).toBe('medical-monitoring');
    expect(TOOL_063_CROSS_TOOL_LINKS[1].category).toBe('reproductive-wellbeing');
    for (const link of TOOL_063_CROSS_TOOL_LINKS) expect(link.transfer).toBe('manual-reentry');
  });

  it('exports only descriptive values and explicit NOT AVAILABLE fields', () => {
    const input = { weeks_on_cycle: 12, reported_suppression_label: 'moderate' as const };
    const result = toDescriptiveResult(calculateSuppressionTimeline(input));
    const csv = buildSuppressionCsv(input, result, '2026-11-29T00:00:00.000Z');
    expect(csv).toContain('weeks_on_cycle,12');
    expect(csv).toContain('cycle_months,2.8');
    expect(csv).toContain('suppression_depth_pct,NOT_AVAILABLE');
    expect(csv).toContain('recovery_months,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).not.toContain('40%');
    expect(csv).not.toContain('95%');
  });
});
