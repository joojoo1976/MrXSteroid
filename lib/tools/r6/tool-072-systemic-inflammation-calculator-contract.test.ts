import { describe, expect, it } from 'vitest';
import {
  TOOL_072_CLAIMS,
  TOOL_072_CROSS_TOOL_LINKS,
  TOOL_072_EMPTY_DRAFT,
  TOOL_072_SOURCES,
  buildSystemicInflammationCsv,
  evaluateSystemicInflammationDraft,
  parseDecimalText,
  toTool072UiState,
  type Tool072Draft,
} from './tool-072-systemic-inflammation-calculator-contract';
import { toDescriptiveSystemicInflammationResult } from './tool-072-systemic-inflammation-calculator-pipeline';
import { SYSTEMIC_INFLAMMATION_RECORD_ID } from '../schemas/tool-072-systemic-inflammation-calculator';

const complete: Tool072Draft = {
  hsCrp: '',
  waistCm: '85',
  sleepHours: '7.5',
  smokerAlcohol: 'no',
  jointPain: 'no',
};

describe('Tool #072 contract', () => {
  it('starts EMPTY with no numeric defaults and no hs-CRP default', () => {
    const evaluation = evaluateSystemicInflammationDraft(TOOL_072_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.completeCount).toBe(0);
    expect(evaluation.input).toBeNull();
    expect(TOOL_072_EMPTY_DRAFT.hsCrp).toBe('');
    expect(TOOL_072_EMPTY_DRAFT.waistCm).toBe('');
    expect(TOOL_072_EMPTY_DRAFT.sleepHours).toBe('');
  });

  it('reports PARTIAL for an incomplete or hs-CRP-only draft', () => {
    expect(evaluateSystemicInflammationDraft({ ...TOOL_072_EMPTY_DRAFT, waistCm: '85' })).toMatchObject({
      state: 'PARTIAL',
      completeCount: 1,
      input: null,
    });
    expect(evaluateSystemicInflammationDraft({ ...TOOL_072_EMPTY_DRAFT, hsCrp: '0.8' })).toMatchObject({
      state: 'PARTIAL',
      completeCount: 1,
      input: null,
    });
  });

  it('reports INVALID for malformed, over-precise or out-of-range entries without clamping', () => {
    expect(evaluateSystemicInflammationDraft({ ...complete, waistCm: 'abc' })).toMatchObject({ state: 'INVALID', completeCount: 0, input: null });
    expect(evaluateSystemicInflammationDraft({ ...complete, waistCm: '85.55' })).toMatchObject({ state: 'INVALID' });
    expect(evaluateSystemicInflammationDraft({ ...complete, waistCm: '200' })).toMatchObject({ state: 'INVALID' });
    expect(evaluateSystemicInflammationDraft({ ...complete, sleepHours: '2' })).toMatchObject({ state: 'INVALID' });
    expect(evaluateSystemicInflammationDraft({ ...complete, hsCrp: '0' })).toMatchObject({ state: 'INVALID' });
    expect(evaluateSystemicInflammationDraft({ ...complete, hsCrp: '31' })).toMatchObject({ state: 'INVALID' });
  });

  it('becomes READY without hs-CRP and keeps the optional field null', () => {
    const evaluation = evaluateSystemicInflammationDraft(complete);
    expect(evaluation.state).toBe('READY');
    expect(evaluation.completeCount).toBe(4);
    expect(evaluation.input).toEqual({
      waist_circumference_cm: 85,
      sleep_hours_per_night: 7.5,
      smoker_or_heavy_alcohol: false,
      chronic_joint_pain: false,
    });
    expect(evaluation.input).not.toHaveProperty('hs_crp_mg_l');
  });

  it('becomes READY with a valid optional hs-CRP and counts it', () => {
    const evaluation = evaluateSystemicInflammationDraft({ ...complete, hsCrp: '0.8' });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.completeCount).toBe(5);
    expect(evaluation.input?.hs_crp_mg_l).toBe(0.8);
  });

  it('requires both yes/no reports before READY', () => {
    expect(evaluateSystemicInflammationDraft({ ...complete, smokerAlcohol: 'unanswered' })).toMatchObject({ state: 'PARTIAL', completeCount: 3 });
    expect(evaluateSystemicInflammationDraft({ ...complete, jointPain: 'unanswered' })).toMatchObject({ state: 'PARTIAL', completeCount: 3 });
  });

  it('parses Arabic digits and one decimal without inventing a value', () => {
    expect(parseDecimalText('٨٥٫٥', 60, 150)).toEqual({ status: 'valid', value: 85.5, issue: null });
    expect(parseDecimalText('', 60, 150)).toEqual({ status: 'empty', value: null, issue: null });
    expect(parseDecimalText('85.55', 60, 150).status).toBe('invalid');
  });

  it('maps READY to FULL or DEGRADED and preserves the input states', () => {
    expect(toTool072UiState('READY', true)).toBe('FULL');
    expect(toTool072UiState('READY', false)).toBe('DEGRADED');
    expect(toTool072UiState('EMPTY', false)).toBe('EMPTY');
    expect(toTool072UiState('PARTIAL', false)).toBe('PARTIAL');
    expect(toTool072UiState('INVALID', false)).toBe('INVALID');
  });

  it('exports the exact observation record with explicit N/A and no score', () => {
    const evaluation = evaluateSystemicInflammationDraft(complete);
    expect(evaluation.state).toBe('READY');
    const result = toDescriptiveSystemicInflammationResult({
      ...evaluation.input!,
      hs_crp_mg_l: null,
      record_id: SYSTEMIC_INFLAMMATION_RECORD_ID,
    });
    const csv = buildSystemicInflammationCsv(evaluation.input!, result, '2026-12-02T00:00:00.000Z');
    expect(csv.trimEnd().split('\n')).toHaveLength(18);
    expect(csv).toContain('hs_crp_mg_l,NOT_PROVIDED');
    expect(csv).toContain('inflammation_risk_score,NOT_AVAILABLE');
    expect(csv).toContain('risk_band,NOT_AVAILABLE');
    expect(csv).toContain('crp_context,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).not.toContain(',10\n');
  });

  it('records exactly fifteen suppressed claims at E0 and one E1 record definition', () => {
    expect(TOOL_072_CLAIMS).toHaveLength(15);
    expect(TOOL_072_CLAIMS.map((claim) => claim.id)).toEqual(Array.from({ length: 15 }, (_, index) => 'C-072-' + String(index + 1).padStart(2, '0')));
    expect(TOOL_072_CLAIMS.every((claim) => claim.evidenceLevel === 'E0' && claim.suppressed)).toBe(true);
    expect(TOOL_072_SOURCES).toHaveLength(1);
    expect(TOOL_072_SOURCES[0].evidenceLevel).toBe('E1');
    expect(TOOL_072_SOURCES[0].url).toBeNull();
  });

  it('exposes only manual-reentry links and no value transfer', () => {
    expect(TOOL_072_CROSS_TOOL_LINKS).toHaveLength(3);
    expect(TOOL_072_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
  });
});
