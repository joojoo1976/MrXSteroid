import { describe, expect, it } from 'vitest';
import {
  TOOL_071_CLAIMS,
  TOOL_071_CROSS_TOOL_LINKS,
  TOOL_071_EMPTY_DRAFT,
  TOOL_071_FIELD_CONTRACT,
  TOOL_071_SOURCES,
  buildAntioxidantCsv,
  evaluateAntioxidantDraft,
  parseDecimalText,
  parseIntegerText,
  toTool071UiState,
  type Tool071Draft,
} from './tool-071-antioxidant-manager-contract';
import { recordAntioxidantIntakeObservations } from '@/lib/tools/engines/tool-071-antioxidant-manager';
import { toDescriptiveAntioxidantResult } from '@/lib/tools/r6/tool-071-antioxidant-manager-pipeline';

const complete: Tool071Draft = {
  fruitVegServings: '4',
  coq10: 'no',
  vitaminCE: 'yes',
  zincSelenium: 'no',
  highOxidativeLifestyle: 'no',
};

describe('tool-071 contract and draft evaluation', () => {
  it('defines five unique fields in a fixed order', () => {
    expect(TOOL_071_FIELD_CONTRACT).toHaveLength(5);
    expect(new Set(TOOL_071_FIELD_CONTRACT.map((field) => field.fieldId)).size).toBe(5);
    expect(TOOL_071_FIELD_CONTRACT.map((field) => field.fieldId)).toEqual([
      'fruitVegServings', 'coq10', 'vitaminCE', 'zincSelenium', 'highOxidativeLifestyle',
    ]);
  });

  it('starts EMPTY with no defaults', () => {
    const evaluation = evaluateAntioxidantDraft(TOOL_071_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.completeCount).toBe(0);
    expect(evaluation.input).toBeNull();
    expect(Object.values(TOOL_071_EMPTY_DRAFT)).toEqual(['', 'unanswered', 'unanswered', 'unanswered', 'unanswered']);
  });

  it('stays PARTIAL until all five fields are answered', () => {
    expect(evaluateAntioxidantDraft({ ...TOOL_071_EMPTY_DRAFT, fruitVegServings: '4' }).state).toBe('PARTIAL');
    expect(evaluateAntioxidantDraft({ ...TOOL_071_EMPTY_DRAFT, coq10: 'yes' }).state).toBe('PARTIAL');
    expect(evaluateAntioxidantDraft({ ...complete, highOxidativeLifestyle: 'unanswered' }).state).toBe('PARTIAL');
    expect(evaluateAntioxidantDraft({ ...complete, fruitVegServings: '' }).state).toBe('PARTIAL');
  });

  it('rejects malformed numbers with field-level issues', () => {
    expect(evaluateAntioxidantDraft({ ...complete, fruitVegServings: 'abc' }).issues[0]).toEqual({ field: 'fruitVegServings', code: 'invalid_number' });
    expect(evaluateAntioxidantDraft({ ...complete, fruitVegServings: '4,5' }).issues[0].code).toBe('invalid_number');
    expect(evaluateAntioxidantDraft({ ...complete, fruitVegServings: '4.123' }).issues[0].code).toBe('too_many_decimals');
    expect(evaluateAntioxidantDraft({ ...complete, fruitVegServings: '16' }).issues[0].code).toBe('out_of_range');
  });

  it('rejects out-of-range values without clamping', () => {
    expect(evaluateAntioxidantDraft({ ...complete, fruitVegServings: '-0.1' }).issues[0].code).toBe('invalid_number');
    expect(evaluateAntioxidantDraft({ ...complete, fruitVegServings: '15.1' }).issues[0].code).toBe('out_of_range');
  });

  it('accepts Arabic-Indic digits and the Arabic decimal separator', () => {
    const normalized = evaluateAntioxidantDraft({
      ...complete,
      fruitVegServings: '٤٫٥',
      coq10: 'yes',
    });
    expect(normalized.state).toBe('READY');
    expect(normalized.input).toEqual({
      daily_fruit_veg_servings: 4.5,
      takes_coq10: true,
      takes_vitamin_c_e: true,
      takes_zinc_selenium: false,
      high_oxidative_lifestyle: false,
    });
  });

  it('maps a complete draft to READY and then FULL or DEGRADED', () => {
    const evaluation = evaluateAntioxidantDraft(complete);
    expect(evaluation.state).toBe('READY');
    expect(evaluation.completeCount).toBe(5);
    expect(toTool071UiState('READY', true)).toBe('FULL');
    expect(toTool071UiState('READY', false)).toBe('DEGRADED');
    expect(toTool071UiState('PARTIAL', false)).toBe('PARTIAL');
    expect(toTool071UiState('INVALID', true)).toBe('INVALID');
  });

  it('parses decimal text with two-decimal precision and bounds', () => {
    expect(parseDecimalText('7.25', 0, 15)).toEqual({ status: 'valid', value: 7.25, issue: null });
    expect(parseDecimalText('', 0, 15).status).toBe('empty');
    expect(parseDecimalText('7.255', 0, 15).issue).toBe('too_many_decimals');
    expect(parseDecimalText('16', 0, 15).issue).toBe('out_of_range');
  });

  it('keeps the integer parser available for contract checks', () => {
    expect(parseIntegerText('6', 0, 15)).toEqual({ status: 'valid', value: 6, issue: null });
    expect(parseIntegerText('6.5', 0, 15).issue).toBe('invalid_integer');
    expect(parseIntegerText('16', 0, 15).issue).toBe('out_of_range');
  });

  it('records fifteen E0 suppressed claims with unique identifiers', () => {
    expect(TOOL_071_CLAIMS).toHaveLength(15);
    expect(new Set(TOOL_071_CLAIMS.map((claim) => claim.id)).size).toBe(15);
    expect(TOOL_071_CLAIMS.every((claim) => claim.evidenceLevel === 'E0' && claim.suppressed && claim.source === null)).toBe(true);
  });

  it('exposes one E1 record-definition source', () => {
    expect(TOOL_071_SOURCES).toHaveLength(1);
    expect(TOOL_071_SOURCES[0].evidenceLevel).toBe('E1');
    expect(TOOL_071_SOURCES[0].url).toBeNull();
  });

  it('links exactly to Tool 070 and Tool 072 with manual re-entry only', () => {
    expect(TOOL_071_CROSS_TOOL_LINKS).toHaveLength(2);
    expect(TOOL_071_CROSS_TOOL_LINKS.map((link) => link.targetSlug)).toEqual([
      'tool-070-oxidative-stress-calculator',
      'tool-072-systemic-inflammation-calculator',
    ]);
    expect(TOOL_071_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
  });

  it('emits 17 CSV rows with the observation and every N/A output', () => {
    const observation = recordAntioxidantIntakeObservations(evaluateAntioxidantDraft(complete).input!);
    const result = toDescriptiveAntioxidantResult(observation);
    const csv = buildAntioxidantCsv(evaluateAntioxidantDraft(complete).input!, result, '2026-12-01T00:00:00.000Z');
    const rows = csv.split('\n').filter(Boolean);
    expect(rows).toHaveLength(17);
    expect(csv).toContain('daily_fruit_veg_servings,4');
    expect(csv).toContain('takes_vitamin_c_e,yes');
    expect(csv).toContain('antioxidant_defense_score,NOT_AVAILABLE');
    expect(csv).toContain('defense_tier,NOT_AVAILABLE');
    expect(csv).toContain('key_recommendations,NOT_AVAILABLE');
    expect(csv).toContain('warnings,NOT_AVAILABLE');
    expect(csv).toContain('clinical_assessment,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).toContain('claims_suppressed,15');
    expect(csv.endsWith('\n')).toBe(true);
  });
});
