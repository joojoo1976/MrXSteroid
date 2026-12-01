import { describe, expect, it } from 'vitest';
import {
  TOOL_069_BOOLEAN_FIELDS,
  TOOL_069_CAPABILITY_ASSESSMENT,
  TOOL_069_CLAIMS,
  TOOL_069_CROSS_TOOL_LINKS,
  TOOL_069_EMPTY_DRAFT,
  TOOL_069_FIELD_CONTRACT,
  TOOL_069_NUMBER_FIELDS,
  TOOL_069_SOURCES,
  buildDetoxificationCsv,
  evaluateDetoxificationDraft,
  parseDecimalText,
  parseIntegerText,
  toTool069UiState,
  type Tool069Draft,
} from './tool-069-detoxification-optimizer-contract';
import { recordDetoxificationObservations } from '@/lib/tools/engines/tool-069-detoxification-optimizer';
import { toDescriptiveDetoxificationResult } from './tool-069-detoxification-optimizer-pipeline';

const complete: Tool069Draft = {
  waterLiters: '3.5',
  fiberGrams: '35',
  cruciferousServings: '6',
  alcoholDrinks: '0',
  nacSupport: 'yes',
  oralCompounds: 'no',
};

describe('tool-069 contract', () => {
  it('defines six required observations: two yes/no and four numeric', () => {
    expect(TOOL_069_BOOLEAN_FIELDS).toHaveLength(2);
    expect(TOOL_069_NUMBER_FIELDS).toHaveLength(4);
    expect(TOOL_069_FIELD_CONTRACT).toHaveLength(6);
  });

  it('starts EMPTY with no defaults and no output', () => {
    const evaluation = evaluateDetoxificationDraft(TOOL_069_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.completeCount).toBe(0);
    expect(evaluation.input).toBeNull();
    expect(TOOL_069_EMPTY_DRAFT.nacSupport).toBe('unanswered');
    expect(TOOL_069_EMPTY_DRAFT.oralCompounds).toBe('unanswered');
    expect(TOOL_069_EMPTY_DRAFT.waterLiters).toBe('');
    expect(TOOL_069_EMPTY_DRAFT.fiberGrams).toBe('');
  });

  it('is PARTIAL until all six observations are answered', () => {
    const one = evaluateDetoxificationDraft({ ...TOOL_069_EMPTY_DRAFT, nacSupport: 'yes' });
    expect(one.state).toBe('PARTIAL');
    expect(one.completeCount).toBe(1);
    expect(one.input).toBeNull();

    const five = evaluateDetoxificationDraft({ ...complete, oralCompounds: 'unanswered' });
    expect(five.state).toBe('PARTIAL');
    expect(five.completeCount).toBe(5);
    expect(five.input).toBeNull();
  });

  it('is READY only when all six observations are valid', () => {
    const evaluation = evaluateDetoxificationDraft(complete);
    expect(evaluation.state).toBe('READY');
    expect(evaluation.issues).toEqual([]);
    expect(evaluation.completeCount).toBe(6);
    expect(evaluation.input).toEqual({
      daily_water_liters: 3.5,
      daily_fiber_grams: 35,
      cruciferous_servings_week: 6,
      alcohol_drinks_week: 0,
      takes_nac_or_glutathione_support: true,
      oral_compounds_present: false,
    });
  });

  it('reports INVALID for malformed numbers instead of clamping', () => {
    const cases: Array<[Partial<Tool069Draft>, string]> = [
      [{ waterLiters: 'abc' }, 'invalid_number'],
      [{ waterLiters: '3.456' }, 'too_many_decimals'],
      [{ waterLiters: '0.4' }, 'out_of_range'],
      [{ fiberGrams: '4' }, 'out_of_range'],
      [{ cruciferousServings: '2.5' }, 'invalid_integer'],
      [{ alcoholDrinks: '-1' }, 'invalid_number'],
      [{ alcoholDrinks: '51' }, 'out_of_range'],
    ];
    for (const [patch, code] of cases) {
      const evaluation = evaluateDetoxificationDraft({ ...complete, ...patch });
      expect(evaluation.state).toBe('INVALID');
      expect(evaluation.input).toBeNull();
      expect(evaluation.issues[0].code).toBe(code);
    }
  });

  it('accepts Arabic-Indic digits and the Arabic decimal separator', () => {
    expect(parseDecimalText('٣٫٥', 0.5, 6)).toEqual({ status: 'valid', value: 3.5, issue: null });
    expect(parseIntegerText('٦', 0, 21)).toEqual({ status: 'valid', value: 6, issue: null });
  });

  it('parses every numeric boundary without rounding', () => {
    expect(parseDecimalText('0.5', 0.5, 6).value).toBe(0.5);
    expect(parseDecimalText('6', 0.5, 6).value).toBe(6);
    expect(parseDecimalText('60', 5, 60).value).toBe(60);
    expect(parseIntegerText('0', 0, 50).value).toBe(0);
    expect(parseIntegerText('50', 0, 50).value).toBe(50);
    expect(parseDecimalText('', 0.5, 6).status).toBe('empty');
  });

  it('maps READY to FULL or DEGRADED and keeps every incomplete state', () => {
    expect(toTool069UiState('READY', true)).toBe('FULL');
    expect(toTool069UiState('READY', false)).toBe('DEGRADED');
    expect(toTool069UiState('EMPTY', false)).toBe('EMPTY');
    expect(toTool069UiState('PARTIAL', false)).toBe('PARTIAL');
    expect(toTool069UiState('INVALID', false)).toBe('INVALID');
  });

  it('keeps 15 suppressed E0 claims and one E1 non-clinical source', () => {
    expect(TOOL_069_CLAIMS).toHaveLength(15);
    expect(TOOL_069_CLAIMS.every((claim) => claim.evidenceLevel === 'E0' && claim.suppressed && claim.source === null)).toBe(true);
    expect(TOOL_069_SOURCES).toHaveLength(1);
    expect(TOOL_069_SOURCES[0].evidenceLevel).toBe('E1');
    expect(TOOL_069_SOURCES[0].url).toBeNull();
  });

  it('defines two manual-reentry cross links and seven capability dimensions', () => {
    expect(TOOL_069_CROSS_TOOL_LINKS).toHaveLength(2);
    expect(TOOL_069_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
    expect(TOOL_069_CAPABILITY_ASSESSMENT).toHaveLength(7);
    expect(TOOL_069_CAPABILITY_ASSESSMENT.map((item) => item.dimension)).toEqual([
      'math', 'dynamic', 'cross_tool', 'adaptive', 'explainable', 'ml', 'community',
    ]);
    expect(TOOL_069_CAPABILITY_ASSESSMENT.find((item) => item.dimension === 'math')?.status).toBe('NOT_AVAILABLE');
  });

  it('exports a 19-row CSV with observations and explicit unavailable outputs', () => {
    const observation = recordDetoxificationObservations({
      daily_water_liters: 3.5,
      daily_fiber_grams: 35,
      cruciferous_servings_week: 6,
      alcohol_drinks_week: 0,
      takes_nac_or_glutathione_support: true,
      oral_compounds_present: false,
    });
    const result = toDescriptiveDetoxificationResult(observation);
    const csv = buildDetoxificationCsv(observation, result, '2026-12-01T00:00:00.000Z');
    const rows = csv.split('\n').filter(Boolean);
    expect(rows).toHaveLength(19);
    expect(csv).toContain('daily_water_liters,3.5');
    expect(csv).toContain('hepatic_support_score,NOT_AVAILABLE');
    expect(csv).toContain('support_tier,NOT_AVAILABLE');
    expect(csv).toContain('detox_burden,NOT_AVAILABLE');
    expect(csv).toContain('recommendations,NOT_AVAILABLE');
    expect(csv).toContain('clinical_warnings,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).toContain('claims_suppressed,15');
    expect(csv.endsWith('\n')).toBe(true);
  });
});
