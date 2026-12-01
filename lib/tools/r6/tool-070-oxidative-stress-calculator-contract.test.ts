import { describe, expect, it } from 'vitest';
import {
  TOOL_070_CLAIMS,
  TOOL_070_EMPTY_DRAFT,
  TOOL_070_FIELD_CONTRACT,
  TOOL_070_SOURCES,
  buildOxidativeStressCsv,
  evaluateOxidativeStressDraft,
  parseDecimalText,
  parseIntegerText,
  toTool070UiState,
  type Tool070Draft,
} from './tool-070-oxidative-stress-calculator-contract';
import { recordOxidativeStressObservations } from '@/lib/tools/engines/tool-070-oxidative-stress-calculator';
import { toDescriptiveOxidativeStressResult } from '@/lib/tools/r6/tool-070-oxidative-stress-calculator-pipeline';

const complete: Tool070Draft = {
  sleepHours: '7.5',
  trainingHours: '6',
  androgenDose: '0',
  antioxidantServings: '4',
  smoker: 'no',
  highSugarDiet: 'no',
};

describe('tool-070 contract and draft evaluation', () => {
  it('defines six unique fields in a fixed order', () => {
    expect(TOOL_070_FIELD_CONTRACT).toHaveLength(6);
    expect(new Set(TOOL_070_FIELD_CONTRACT.map((field) => field.fieldId)).size).toBe(6);
    expect(TOOL_070_FIELD_CONTRACT.map((field) => field.fieldId)).toEqual([
      'sleepHours', 'trainingHours', 'androgenDose', 'antioxidantServings', 'smoker', 'highSugarDiet',
    ]);
  });

  it('starts EMPTY with no defaults', () => {
    const evaluation = evaluateOxidativeStressDraft(TOOL_070_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.completeCount).toBe(0);
    expect(evaluation.input).toBeNull();
    expect(Object.values(TOOL_070_EMPTY_DRAFT)).toEqual(['', '', '', '', 'unanswered', 'unanswered']);
  });

  it('stays PARTIAL until all six fields are answered', () => {
    expect(evaluateOxidativeStressDraft({ ...TOOL_070_EMPTY_DRAFT, sleepHours: '7.5' }).state).toBe('PARTIAL');
    expect(evaluateOxidativeStressDraft({ ...TOOL_070_EMPTY_DRAFT, smoker: 'yes' }).state).toBe('PARTIAL');
    expect(evaluateOxidativeStressDraft({ ...complete, highSugarDiet: 'unanswered' }).state).toBe('PARTIAL');
    expect(evaluateOxidativeStressDraft({ ...complete, androgenDose: '' }).state).toBe('PARTIAL');
  });

  it('rejects malformed numbers with field-level issues', () => {
    expect(evaluateOxidativeStressDraft({ ...complete, sleepHours: 'abc' }).issues[0]).toEqual({ field: 'sleepHours', code: 'invalid_number' });
    expect(evaluateOxidativeStressDraft({ ...complete, trainingHours: '6,5' }).issues[0].code).toBe('invalid_number');
    expect(evaluateOxidativeStressDraft({ ...complete, androgenDose: '1.234' }).issues[0].code).toBe('too_many_decimals');
    expect(evaluateOxidativeStressDraft({ ...complete, antioxidantServings: '13' }).issues[0].code).toBe('out_of_range');
  });

  it('rejects out-of-range values without clamping', () => {
    expect(evaluateOxidativeStressDraft({ ...complete, sleepHours: '2.9' }).issues[0].code).toBe('out_of_range');
    expect(evaluateOxidativeStressDraft({ ...complete, sleepHours: '12.1' }).issues[0].code).toBe('out_of_range');
    expect(evaluateOxidativeStressDraft({ ...complete, trainingHours: '-1' }).issues[0].code).toBe('invalid_number');
    expect(evaluateOxidativeStressDraft({ ...complete, androgenDose: '3001' }).issues[0].code).toBe('out_of_range');
  });

  it('accepts Arabic-Indic digits and the Arabic decimal separator', () => {
    const evaluation = evaluateOxidativeStressDraft({
      ...complete,
      sleepHours: '٧٫٥',
      trainingHours: '٦',
      androgenDose: '٠',
      antioxidantServings: '٤',
    });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.input).toEqual({
      sleep_hours_night: 7.5,
      hard_training_hours_week: 6,
      androgen_dose_mg_week: 0,
      antioxidant_rich_servings_day: 4,
      smoker_or_vaper: false,
      high_sugar_ultraprocessed_diet: false,
    });
  });

  it('maps a complete draft to READY and then FULL or DEGRADED', () => {
    const evaluation = evaluateOxidativeStressDraft(complete);
    expect(evaluation.state).toBe('READY');
    expect(evaluation.completeCount).toBe(6);
    expect(toTool070UiState('READY', true)).toBe('FULL');
    expect(toTool070UiState('READY', false)).toBe('DEGRADED');
    expect(toTool070UiState('PARTIAL', false)).toBe('PARTIAL');
    expect(toTool070UiState('INVALID', true)).toBe('INVALID');
  });

  it('parses decimal text with two-decimal precision and bounds', () => {
    expect(parseDecimalText('7.25', 3, 12)).toEqual({ status: 'valid', value: 7.25, issue: null });
    expect(parseDecimalText('', 3, 12).status).toBe('empty');
    expect(parseDecimalText('7.255', 3, 12).issue).toBe('too_many_decimals');
    expect(parseDecimalText('2', 3, 12).issue).toBe('out_of_range');
  });

  it('keeps the integer parser available for contract checks', () => {
    expect(parseIntegerText('6', 0, 25)).toEqual({ status: 'valid', value: 6, issue: null });
    expect(parseIntegerText('6.5', 0, 25).issue).toBe('invalid_integer');
    expect(parseIntegerText('26', 0, 25).issue).toBe('out_of_range');
  });

  it('records fifteen E0 suppressed claims with unique identifiers', () => {
    expect(TOOL_070_CLAIMS).toHaveLength(15);
    expect(new Set(TOOL_070_CLAIMS.map((claim) => claim.id)).size).toBe(15);
    expect(TOOL_070_CLAIMS.every((claim) => claim.evidenceLevel === 'E0' && claim.suppressed && claim.source === null)).toBe(true);
  });

  it('exposes one E1 record-definition source', () => {
    expect(TOOL_070_SOURCES).toHaveLength(1);
    expect(TOOL_070_SOURCES[0].evidenceLevel).toBe('E1');
    expect(TOOL_070_SOURCES[0].url).toBeNull();
  });

  it('emits 19 CSV rows with the observation and every N/A output', () => {
    const observation = recordOxidativeStressObservations(evaluateOxidativeStressDraft(complete).input!);
    const result = toDescriptiveOxidativeStressResult(observation);
    const csv = buildOxidativeStressCsv(evaluateOxidativeStressDraft(complete).input!, result, '2026-12-01T00:00:00.000Z');
    const rows = csv.split('\n').filter(Boolean);
    expect(rows).toHaveLength(19);
    expect(csv).toContain('sleep_hours_night,7.5');
    expect(csv).toContain('smoker_or_vaper,no');
    expect(csv).toContain('oxidative_burden_score,NOT_AVAILABLE');
    expect(csv).toContain('burden_tier,NOT_AVAILABLE');
    expect(csv).toContain('redox_balance_assessment,NOT_AVAILABLE');
    expect(csv).toContain('recommendations,NOT_AVAILABLE');
    expect(csv).toContain('clinical_warnings,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).toContain('claims_suppressed,15');
    expect(csv.endsWith('\n')).toBe(true);
  });
});
