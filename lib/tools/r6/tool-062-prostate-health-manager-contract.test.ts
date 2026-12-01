import { describe, expect, it } from 'vitest';
import {
  TOOL_062_CLAIMS,
  TOOL_062_CROSS_TOOL_LINKS,
  TOOL_062_EMPTY_DRAFT,
  TOOL_062_FORMULA_SOURCES,
  TOOL_062_SOURCES,
  buildProstateHealthCsv,
  evaluateProstateHealthDraft,
  parsePsaText,
  toTool062UiState,
} from './tool-062-prostate-health-manager-contract';
import { calculateProstatePsa } from '@/lib/tools/engines/tool-062-prostate-health-manager';
import { requireTool } from '@/lib/tools/registry';
import i18nJson from '@/i18n/tool-062-prostate-health-manager.json';
import { toDescriptiveResult } from './tool-062-prostate-health-manager-pipeline';

describe('tool-062 field parser and contract', () => {
  it('parses plain, Arabic-Indic and Arabic-decimal input', () => {
    expect(parsePsaText('3.4')).toEqual({ status: 'valid', value: 3.4, issue: null });
    expect(parsePsaText('٣٫٤')).toEqual({ status: 'valid', value: 3.4, issue: null });
    expect(parsePsaText('0')).toEqual({ status: 'valid', value: 0, issue: null });
    expect(parsePsaText('')).toEqual({ status: 'empty', value: null, issue: null });
  });

  it.each([
    ['abc', 'invalid_number'],
    ['1,2', 'invalid_number'],
    ['1e3', 'invalid_number'],
    ['-1', 'invalid_number'],
    ['1000.1', 'out_of_range'],
    ['1.2345', 'too_many_decimals'],
  ] as const)('classifies %s as %s', (text, issue) => {
    expect(parsePsaText(text)).toEqual({ status: 'invalid', value: null, issue });
  });

  it('starts EMPTY and never prefills a value', () => {
    expect(TOOL_062_EMPTY_DRAFT).toEqual({ currentPsa: '', previousPsa: '' });
    expect(evaluateProstateHealthDraft(TOOL_062_EMPTY_DRAFT).state).toBe('EMPTY');
  });

  it('stays PARTIAL when only the previous value is entered', () => {
    const evaluation = evaluateProstateHealthDraft({ currentPsa: '', previousPsa: '2.8' });
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(1);
  });

  it('is INVALID for a bad current or previous field', () => {
    expect(evaluateProstateHealthDraft({ currentPsa: 'abc', previousPsa: '' }).state).toBe('INVALID');
    expect(evaluateProstateHealthDraft({ currentPsa: '3.4', previousPsa: '1.2345' }).state).toBe('INVALID');
  });

  it('is READY with a current value alone, with previous null', () => {
    const evaluation = evaluateProstateHealthDraft({ currentPsa: '3.4', previousPsa: '' });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.input).toEqual({ current_psa_ng_ml: 3.4, previous_psa_ng_ml: null });
  });

  it('maps READY + output to FULL and READY without output to DEGRADED', () => {
    expect(toTool062UiState('READY', true)).toBe('FULL');
    expect(toTool062UiState('READY', false)).toBe('DEGRADED');
    expect(toTool062UiState('EMPTY', false)).toBe('EMPTY');
  });

  it('records 12 E0 suppressed claims and 0 approved clinical sources', () => {
    expect(TOOL_062_CLAIMS).toHaveLength(12);
    expect(TOOL_062_CLAIMS.every((claim) => claim.evidenceLevel === 'E0' && claim.suppressed)).toBe(true);
    expect(TOOL_062_SOURCES).toHaveLength(0);
    expect(TOOL_062_FORMULA_SOURCES.every((source) => source.evidenceLevel === 'E1')).toBe(true);
  });

  it('exports a descriptive CSV with clinical fields explicitly unavailable', () => {
    const input = { current_psa_ng_ml: 3.4, previous_psa_ng_ml: 2.8 };
    const result = toDescriptiveResult(calculateProstatePsa(input));
    const csv = buildProstateHealthCsv(input, result, '2026-11-29T12:00:00.000Z');
    expect(csv).toContain('current_psa_ng_ml,3.4');
    expect(csv).toContain('psa_difference,0.6');
    expect(csv).toContain('clinical_assessment,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).not.toContain('ceiling');
    expect(csv).not.toContain('band');
  });

  it('resolves every cross-tool href and localized label', () => {
    for (const link of TOOL_062_CROSS_TOOL_LINKS) {
      const target = requireTool(link.targetSlug);
      expect(target.href).toBe('/smarttools/' + link.category + '/' + link.targetSlug);
      for (const locale of ['en', 'ar'] as const) {
        const labels = i18nJson[locale] as Record<string, string>;
        expect(labels[link.labelKey]).toBeTruthy();
        expect(labels[link.reasonKey]).toBeTruthy();
      }
    }
  });
});
