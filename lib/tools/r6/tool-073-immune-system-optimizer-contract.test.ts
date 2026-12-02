import { describe, expect, it } from 'vitest';
import {
  TOOL_073_CLAIMS,
  TOOL_073_CROSS_TOOL_LINKS,
  TOOL_073_EMPTY_DRAFT,
  TOOL_073_SOURCES,
  buildImmuneCsv,
  evaluateImmuneDraft,
  parseDecimalText,
  toTool073UiState,
  type Tool073Draft,
} from './tool-073-immune-system-optimizer-contract';
import { toDescriptiveImmuneResult } from './tool-073-immune-system-optimizer-pipeline';
import { IMMUNE_RECORD_ID } from '../schemas/tool-073-immune-system-optimizer';

const complete: Tool073Draft = {
  vitaminD: '',
  sleepHours: '7.5',
  strain: 'hard',
  recurrentInfections: 'no',
  zincVitaminC: 'yes',
};

describe('Tool #073 contract', () => {
  it('starts EMPTY with no numeric, strain or supplement defaults', () => {
    const evaluation = evaluateImmuneDraft(TOOL_073_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.completeCount).toBe(0);
    expect(evaluation.input).toBeNull();
    expect(TOOL_073_EMPTY_DRAFT.vitaminD).toBe('');
    expect(TOOL_073_EMPTY_DRAFT.sleepHours).toBe('');
    expect(TOOL_073_EMPTY_DRAFT.strain).toBe('unanswered');
    expect(TOOL_073_EMPTY_DRAFT.recurrentInfections).toBe('unanswered');
    expect(TOOL_073_EMPTY_DRAFT.zincVitaminC).toBe('unanswered');
  });

  it('reports PARTIAL for an incomplete or vitamin-D-only draft', () => {
    expect(evaluateImmuneDraft({ ...TOOL_073_EMPTY_DRAFT, vitaminD: '45' })).toMatchObject({
      state: 'PARTIAL',
      completeCount: 1,
      input: null,
    });
    expect(evaluateImmuneDraft({ ...TOOL_073_EMPTY_DRAFT, sleepHours: '7.5' })).toMatchObject({
      state: 'PARTIAL',
      completeCount: 1,
      input: null,
    });
    expect(evaluateImmuneDraft({ ...TOOL_073_EMPTY_DRAFT, strain: 'hard' })).toMatchObject({ state: 'PARTIAL', completeCount: 1 });
  });

  it('reports INVALID for malformed, over-precise or out-of-range entries without clamping', () => {
    expect(evaluateImmuneDraft({ ...complete, sleepHours: 'abc' })).toMatchObject({
      state: 'INVALID',
      completeCount: 0,
      input: null,
    });
    expect(evaluateImmuneDraft({ ...complete, sleepHours: '7.55' })).toMatchObject({ state: 'INVALID' });
    expect(evaluateImmuneDraft({ ...complete, sleepHours: '2' })).toMatchObject({ state: 'INVALID' });
    expect(evaluateImmuneDraft({ ...complete, vitaminD: '0' })).toMatchObject({ state: 'INVALID' });
    expect(evaluateImmuneDraft({ ...complete, vitaminD: '151' })).toMatchObject({ state: 'INVALID' });
  });

  it('becomes READY without vitamin D and keeps the optional field absent', () => {
    const evaluation = evaluateImmuneDraft(complete);
    expect(evaluation.state).toBe('READY');
    expect(evaluation.completeCount).toBe(4);
    expect(evaluation.input).toEqual({
      sleep_hours_average: 7.5,
      training_strain_level: 'hard',
      recurrent_upper_respiratory_infections: false,
      takes_zinc_vitamin_c: true,
    });
    expect(evaluation.input).not.toHaveProperty('vitamin_d_ng_ml');
  });

  it('becomes READY with a valid optional vitamin D and counts it', () => {
    const evaluation = evaluateImmuneDraft({ ...complete, vitaminD: '45' });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.completeCount).toBe(5);
    expect(evaluation.input?.vitamin_d_ng_ml).toBe(45);
  });

  it('requires strain and both yes/no reports before READY', () => {
    expect(evaluateImmuneDraft({ ...complete, strain: 'unanswered' })).toMatchObject({ state: 'PARTIAL', completeCount: 3 });
    expect(evaluateImmuneDraft({ ...complete, recurrentInfections: 'unanswered' })).toMatchObject({ state: 'PARTIAL', completeCount: 3 });
    expect(evaluateImmuneDraft({ ...complete, zincVitaminC: 'unanswered' })).toMatchObject({ state: 'PARTIAL', completeCount: 3 });
  });

  it('parses Arabic digits and one decimal without inventing a value', () => {
    expect(parseDecimalText('٤٥٫٥', 1, 150)).toEqual({ status: 'valid', value: 45.5, issue: null });
    expect(parseDecimalText('', 1, 150)).toEqual({ status: 'empty', value: null, issue: null });
    expect(parseDecimalText('45.55', 1, 150).status).toBe('invalid');
  });

  it('maps READY to FULL or DEGRADED and preserves the input states', () => {
    expect(toTool073UiState('READY', true)).toBe('FULL');
    expect(toTool073UiState('READY', false)).toBe('DEGRADED');
    expect(toTool073UiState('EMPTY', false)).toBe('EMPTY');
    expect(toTool073UiState('PARTIAL', false)).toBe('PARTIAL');
    expect(toTool073UiState('INVALID', false)).toBe('INVALID');
  });

  it('exports the exact observation record with explicit N/A and no score', () => {
    const evaluation = evaluateImmuneDraft(complete);
    expect(evaluation.state).toBe('READY');
    const result = toDescriptiveImmuneResult({
      vitamin_d_ng_ml: null,
      sleep_hours_average: 7.5,
      training_strain_level: 'hard',
      recurrent_upper_respiratory_infections: false,
      takes_zinc_vitamin_c: true,
      record_id: IMMUNE_RECORD_ID,
    });
    const csv = buildImmuneCsv(evaluation.input!, result, '2026-12-02T00:00:00.000Z');
    expect(csv.trimEnd().split('\n')).toHaveLength(18);
    expect(csv).toContain('vitamin_d_ng_ml,NOT_PROVIDED');
    expect(csv).toContain('immune_resilience_score,NOT_AVAILABLE');
    expect(csv).toContain('resilience_band,NOT_AVAILABLE');
    expect(csv).toContain('vitamin_d_context,NOT_AVAILABLE');
    expect(csv).toContain('targeted_priorities,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).not.toContain(',80\n');
  });

  it('records exactly sixteen suppressed claims at E0 and one E1 record definition', () => {
    expect(TOOL_073_CLAIMS).toHaveLength(16);
    expect(TOOL_073_CLAIMS.map((item) => item.id)).toEqual(Array.from({ length: 16 }, (_, index) => 'C-073-' + String(index + 1).padStart(2, '0')));
    expect(TOOL_073_CLAIMS.every((item) => item.evidenceLevel === 'E0' && item.suppressed)).toBe(true);
    expect(TOOL_073_SOURCES).toHaveLength(1);
    expect(TOOL_073_SOURCES[0].evidenceLevel).toBe('E1');
    expect(TOOL_073_SOURCES[0].url).toBeNull();
  });

  it('exposes only manual-reentry links and no value transfer', () => {
    expect(TOOL_073_CROSS_TOOL_LINKS).toHaveLength(3);
    expect(TOOL_073_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
  });
});
