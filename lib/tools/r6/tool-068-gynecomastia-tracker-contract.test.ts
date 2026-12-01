import { describe, expect, it } from 'vitest';
import {
  TOOL_068_BOOLEAN_FIELDS,
  TOOL_068_CLAIMS,
  TOOL_068_CROSS_TOOL_LINKS,
  TOOL_068_EMPTY_DRAFT,
  TOOL_068_FIELD_CONTRACT,
  TOOL_068_NUMBER_FIELDS,
  TOOL_068_SOURCES,
  buildGynecomastiaCsv,
  evaluateGynecomastiaDraft,
  parseDecimalText,
  parseIntegerText,
  toTool068UiState,
  type Tool068Draft,
} from './tool-068-gynecomastia-tracker-contract';
import { recordGynecomastiaObservations } from '@/lib/tools/engines/tool-068-gynecomastia-tracker';
import { toDescriptiveGynecomastiaResult } from './tool-068-gynecomastia-tracker-pipeline';

const complete: Tool068Draft = {
  tenderness: 'yes',
  lump: 'yes',
  lumpSize: '2.5',
  duration: '12',
  visible: 'yes',
  galactorrhea: 'no',
  prolactin: 'no',
};

describe('tool-068 contract', () => {
  it('defines five required observations and two numeric fields', () => {
    expect(TOOL_068_BOOLEAN_FIELDS).toHaveLength(5);
    expect(TOOL_068_NUMBER_FIELDS).toHaveLength(2);
    expect(TOOL_068_FIELD_CONTRACT).toHaveLength(7);
    expect(TOOL_068_BOOLEAN_FIELDS.every((field) => field.required)).toBe(true);
    expect(TOOL_068_NUMBER_FIELDS.find((field) => field.fieldId === 'duration')?.required).toBe(true);
    expect(TOOL_068_NUMBER_FIELDS.find((field) => field.fieldId === 'lumpSize')?.required).toBe(false);
  });

  it('starts EMPTY with no default answer and no output', () => {
    const evaluation = evaluateGynecomastiaDraft(TOOL_068_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.completeCount).toBe(0);
    expect(evaluation.input).toBeNull();
    expect(TOOL_068_EMPTY_DRAFT.tenderness).toBe('unanswered');
    expect(TOOL_068_EMPTY_DRAFT.lump).toBe('unanswered');
    expect(TOOL_068_EMPTY_DRAFT.lumpSize).toBe('');
    expect(TOOL_068_EMPTY_DRAFT.duration).toBe('');
  });

  it('is PARTIAL until every required observation is answered', () => {
    const evaluation = evaluateGynecomastiaDraft({ ...TOOL_068_EMPTY_DRAFT, tenderness: 'yes' });
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.completeCount).toBe(1);
    expect(evaluation.input).toBeNull();
  });

  it('is READY only when all five observations and duration are present', () => {
    const evaluation = evaluateGynecomastiaDraft(complete);
    expect(evaluation.state).toBe('READY');
    expect(evaluation.issues).toEqual([]);
    expect(evaluation.completeCount).toBe(7);
    expect(evaluation.input).toEqual({
      has_tenderness_or_itching: true,
      has_palpable_lump: true,
      lump_size_cm: 2.5,
      duration_weeks: 12,
      has_visible_enlargement: true,
      reports_galactorrhea: false,
      reports_known_prolactin_disorder: false,
    });
  });

  it('is INVALID for malformed, fractional or out-of-range numbers', () => {
    expect(evaluateGynecomastiaDraft({ ...complete, duration: 'abc' }).issues[0].code).toBe('invalid_number');
    expect(evaluateGynecomastiaDraft({ ...complete, duration: '2.5' }).issues[0].code).toBe('invalid_integer');
    expect(evaluateGynecomastiaDraft({ ...complete, duration: '521' }).issues[0].code).toBe('out_of_range');
    expect(evaluateGynecomastiaDraft({ ...complete, lumpSize: '2.555' }).issues[0].code).toBe('too_many_decimals');
    expect(evaluateGynecomastiaDraft({ ...complete, lumpSize: '0' }).issues[0].code).toBe('out_of_range');
  });

  it('rejects a size when the lump answer is no', () => {
    const evaluation = evaluateGynecomastiaDraft({ ...complete, lump: 'no' });
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.issues.some((issue) => issue.code === 'lump_size_without_lump')).toBe(true);
  });

  it('normalizes Arabic-Indic digits and the Arabic decimal separator', () => {
    expect(parseIntegerText('١٢', 0, 520)).toEqual({ status: 'valid', value: 12, issue: null });
    expect(parseDecimalText('٢٫٥', 0.1, 10)).toEqual({ status: 'valid', value: 2.5, issue: null });
    expect(parseIntegerText('   ', 0, 520).status).toBe('empty');
  });

  it('maps contract states to the five UI states without inventing FULL', () => {
    expect(toTool068UiState('EMPTY', false)).toBe('EMPTY');
    expect(toTool068UiState('PARTIAL', false)).toBe('PARTIAL');
    expect(toTool068UiState('INVALID', false)).toBe('INVALID');
    expect(toTool068UiState('READY', false)).toBe('DEGRADED');
    expect(toTool068UiState('READY', true)).toBe('FULL');
  });

  it('records 17 suppressed claims with no fabricated source or approval', () => {
    expect(TOOL_068_CLAIMS).toHaveLength(17);
    expect(new Set(TOOL_068_CLAIMS.map((claim) => claim.id)).size).toBe(17);
    expect(TOOL_068_CLAIMS.every((claim) => claim.suppressed && claim.evidenceLevel === 'E0')).toBe(true);
    expect(TOOL_068_CLAIMS.every((claim) => claim.source === null && claim.status === 'PENDING_SPECIALIST_APPROVAL')).toBe(true);
    expect(TOOL_068_CLAIMS.some((claim) => claim.claim.includes('2 cm'))).toBe(true);
    expect(TOOL_068_CLAIMS.some((claim) => claim.claim.includes('24 weeks'))).toBe(true);
    expect(TOOL_068_CLAIMS.some((claim) => claim.claim.includes('prolactin'))).toBe(true);
  });

  it('records one E1 record definition and no clinical authority', () => {
    expect(TOOL_068_SOURCES).toHaveLength(1);
    expect(TOOL_068_SOURCES[0].evidenceLevel).toBe('E1');
    expect(TOOL_068_SOURCES[0].url).toBeNull();
    expect(TOOL_068_SOURCES[0].scope).toContain('not a validated instrument');
    expect(TOOL_068_SOURCES[0].publisher).toContain('no clinical authority');
  });

  it('keeps cross-tool links manual-only and free of values', () => {
    expect(TOOL_068_CROSS_TOOL_LINKS).toHaveLength(2);
    expect(TOOL_068_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
    expect(TOOL_068_CROSS_TOOL_LINKS.map((link) => link.targetSlug)).toEqual([
      'tool-067-estrogen-balance-calculator',
      'tool-069-detoxification-optimizer',
    ]);
  });

  it('exports all observations and N/A fields in a deterministic local CSV', () => {
    const input = {
      has_tenderness_or_itching: true,
      has_palpable_lump: true,
      lump_size_cm: 2.5,
      duration_weeks: 12,
      has_visible_enlargement: true,
      reports_galactorrhea: false,
      reports_known_prolactin_disorder: false,
    };
    const result = toDescriptiveGynecomastiaResult(recordGynecomastiaObservations(input));
    const csv = buildGynecomastiaCsv(input, result, '2026-12-01T00:00:00.000Z');
    expect(csv.split('\n')).toHaveLength(22);
    expect(csv).toContain('has_palpable_lump,yes');
    expect(csv).toContain('lump_size_cm,2.5');
    expect(csv).toContain('duration_weeks,12');
    expect(csv).toContain('tissue_stage,NOT_AVAILABLE');
    expect(csv).toContain('fibrosis_status,NOT_AVAILABLE');
    expect(csv).toContain('escalation,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).toContain('claims_suppressed,17');
    expect(csv).not.toContain('progression_stage');
    expect(csv).not.toContain('fibrosis_risk');
  });
});
