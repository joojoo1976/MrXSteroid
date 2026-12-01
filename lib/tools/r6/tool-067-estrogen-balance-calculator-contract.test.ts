import { describe, expect, it } from 'vitest';
import {
  TOOL_067_CLAIMS,
  TOOL_067_CROSS_TOOL_LINKS,
  TOOL_067_FIELD_CONTRACT,
  TOOL_067_FORMULA_SOURCES,
  TOOL_067_SOURCES,
  TOOL_067_EMPTY_DRAFT,
  buildBalanceCsv,
  evaluateBalanceDraft,
  parseDecimalText,
  toTool067UiState,
} from './tool-067-estrogen-balance-calculator-contract';
import { recordEstrogenBalanceMeasurements } from '@/lib/tools/engines/tool-067-estrogen-balance-calculator';
import { toDescriptiveBalanceResult } from './tool-067-estrogen-balance-calculator-pipeline';

describe('tool-067 contract', () => {
  it('defines exactly two required descriptive fields', () => {
    expect(TOOL_067_FIELD_CONTRACT).toHaveLength(2);
    expect(TOOL_067_FIELD_CONTRACT.map((field) => field.key)).toEqual([
      'total_testosterone_ng_dl',
      'estradiol_pg_ml',
    ]);
    expect(TOOL_067_FIELD_CONTRACT.every((field) => field.required)).toBe(true);
  });

  it('starts EMPTY with no default value and no output', () => {
    const evaluation = evaluateBalanceDraft(TOOL_067_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.input).toBeNull();
    expect(TOOL_067_EMPTY_DRAFT.totalTestosterone).toBe('');
    expect(TOOL_067_EMPTY_DRAFT.estradiol).toBe('');
  });

  it('is PARTIAL when only one valid field is present', () => {
    const onlyT = evaluateBalanceDraft({ totalTestosterone: '600', estradiol: '' });
    const onlyE2 = evaluateBalanceDraft({ totalTestosterone: '', estradiol: '30' });
    expect(onlyT.state).toBe('PARTIAL');
    expect(onlyT.completeCount).toBe(1);
    expect(onlyT.input).toBeNull();
    expect(onlyE2.state).toBe('PARTIAL');
    expect(onlyE2.completeCount).toBe(1);
  });

  it('is READY only when both strict values are present', () => {
    const evaluation = evaluateBalanceDraft({ totalTestosterone: '600', estradiol: '30' });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.issues).toEqual([]);
    expect(evaluation.completeCount).toBe(2);
    expect(evaluation.input).toEqual({ total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 });
  });

  it('is INVALID for malformed, too-precise or out-of-range input', () => {
    expect(evaluateBalanceDraft({ totalTestosterone: 'abc', estradiol: '30' }).issues[0].code).toBe('invalid_number');
    expect(evaluateBalanceDraft({ totalTestosterone: '600.123', estradiol: '30' }).issues[0].code).toBe('too_many_decimals');
    expect(evaluateBalanceDraft({ totalTestosterone: '99', estradiol: '30' }).issues[0].code).toBe('out_of_range');
    expect(evaluateBalanceDraft({ totalTestosterone: '600', estradiol: '251' }).issues[0].code).toBe('out_of_range');
  });

  it('normalizes Arabic-Indic digits and the Arabic decimal separator', () => {
    expect(parseDecimalText('٦٠٠', 100, 3000)).toEqual({ status: 'valid', value: 600, issue: null });
    expect(parseDecimalText('٣٠٫٥', 5, 250)).toEqual({ status: 'valid', value: 30.5, issue: null });
    expect(parseDecimalText('   ', 100, 3000).status).toBe('empty');
  });

  it('maps contract states to the five UI states without inventing FULL', () => {
    expect(toTool067UiState('EMPTY', false)).toBe('EMPTY');
    expect(toTool067UiState('PARTIAL', false)).toBe('PARTIAL');
    expect(toTool067UiState('INVALID', false)).toBe('INVALID');
    expect(toTool067UiState('READY', false)).toBe('DEGRADED');
    expect(toTool067UiState('READY', true)).toBe('FULL');
  });

  it('records 17 suppressed claims with no fabricated source or approval', () => {
    expect(TOOL_067_CLAIMS).toHaveLength(17);
    expect(new Set(TOOL_067_CLAIMS.map((claim) => claim.id)).size).toBe(17);
    expect(TOOL_067_CLAIMS.every((claim) => claim.suppressed && claim.evidenceLevel === 'E0')).toBe(true);
    expect(TOOL_067_CLAIMS.every((claim) => claim.source === null && claim.status === 'PENDING_SPECIALIST_APPROVAL')).toBe(true);
    expect(TOOL_067_CLAIMS.some((claim) => claim.claim.includes('14:1 to 30:1'))).toBe(true);
    expect(TOOL_067_CLAIMS.some((claim) => claim.claim.includes('estrogen dominance'))).toBe(true);
  });

  it('records exact arithmetic sources and only context-level external evidence', () => {
    expect(TOOL_067_FORMULA_SOURCES).toHaveLength(2);
    expect(TOOL_067_FORMULA_SOURCES.every((source) => source.evidenceLevel === 'E1' && source.url === null)).toBe(true);
    expect(TOOL_067_SOURCES).toHaveLength(1);
    expect(TOOL_067_SOURCES[0].url).toContain('PMC12257316');
    expect(TOOL_067_SOURCES[0].scope).toContain('10–30');
    expect(TOOL_067_SOURCES[0].scope).toContain('optimal value has not been determined');
    expect(TOOL_067_SOURCES[0].scope).toContain('does not establish 14:1–30:1');
  });

  it('keeps cross-tool links manual-only and free of values', () => {
    expect(TOOL_067_CROSS_TOOL_LINKS).toHaveLength(2);
    expect(TOOL_067_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
    expect(TOOL_067_CROSS_TOOL_LINKS.map((link) => link.targetSlug)).toEqual([
      'tool-066-estrogen-sensitivity-manager',
      'tool-068-gynecomastia-tracker',
    ]);
  });

  it('exports all values and N/A fields in a deterministic local CSV', () => {
    const input = { total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 };
    const result = toDescriptiveBalanceResult(recordEstrogenBalanceMeasurements(input));
    const csv = buildBalanceCsv(input, result, '2026-12-01T00:00:00.000Z');
    expect(csv.split('\n')).toHaveLength(21);
    expect(csv).toContain('same_unit_mass_concentration_quotient,200');
    expect(csv).toContain('quotient_unit,dimensionless');
    expect(csv).toContain('optimal_ratio,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).toContain('claims_suppressed,17');
    expect(csv).not.toContain('clinical_warning,low');
  });
});
