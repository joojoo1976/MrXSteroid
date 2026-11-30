import { describe, expect, it } from 'vitest';
import {
  TOOL_065_CAPABILITY,
  TOOL_065_CLAIMS,
  TOOL_065_CROSS_TOOL_LINKS,
  buildExposureCsv,
  evaluateExposureDraft,
  parseDecimalText,
  toTool065UiState,
} from './tool-065-aromatase-conversion-calculator-contract';
import { toDescriptiveExposureResult } from './tool-065-aromatase-conversion-calculator-pipeline';
import { calculateTestosteroneExposure } from '../engines/tool-065-aromatase-conversion-calculator';

const result = toDescriptiveExposureResult(
  calculateTestosteroneExposure({ testosterone_mg_per_dose: 200, doses_per_week: 3 }),
);

describe('tool-065 contract', () => {
  it('parses Arabic-Indic digits and the Arabic decimal separator', () => {
    expect(parseDecimalText('٢٠٠', 1, 500)).toEqual({ status: 'valid', value: 200, issue: null });
    expect(parseDecimalText('٣٫٥', 0.5, 14)).toEqual({ status: 'valid', value: 3.5, issue: null });
  });

  it('treats two blank fields as EMPTY, not zero', () => {
    const evaluation = evaluateExposureDraft({ dosePerAdministration: '', dosesPerWeek: '' });
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(0);
  });

  it('treats one blank field as PARTIAL', () => {
    expect(evaluateExposureDraft({ dosePerAdministration: '200', dosesPerWeek: '' }).state).toBe('PARTIAL');
    expect(evaluateExposureDraft({ dosePerAdministration: '', dosesPerWeek: '3' }).state).toBe('PARTIAL');
  });

  it('rejects a negative dose with a localized issue code', () => {
    const evaluation = evaluateExposureDraft({ dosePerAdministration: '-1', dosesPerWeek: '3' });
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.issues[0]).toEqual({ field: 'dosePerAdministration', code: 'invalid_number' });
  });

  it('rejects more than two decimals', () => {
    expect(parseDecimalText('200.123', 1, 500)).toEqual({ status: 'invalid', value: null, issue: 'too_many_decimals' });
  });

  it('rejects values outside the stated ranges', () => {
    expect(parseDecimalText('0', 1, 500).status).toBe('invalid');
    expect(parseDecimalText('501', 1, 500).status).toBe('invalid');
    expect(parseDecimalText('14.1', 0.5, 14).status).toBe('invalid');
  });

  it('returns READY and the strict input for two valid fields', () => {
    const evaluation = evaluateExposureDraft({ dosePerAdministration: '200', dosesPerWeek: '3' });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.completeCount).toBe(2);
    expect(evaluation.input).toEqual({ testosterone_mg_per_dose: 200, doses_per_week: 3 });
    expect(toTool065UiState(evaluation.state, true)).toBe('FULL');
    expect(toTool065UiState(evaluation.state, false)).toBe('DEGRADED');
  });

  it('records exactly 16 suppressed claims at E0', () => {
    expect(TOOL_065_CLAIMS).toHaveLength(16);
    expect(TOOL_065_CLAIMS.every((claim) => claim.evidenceLevel === 'E0' && claim.suppressed)).toBe(true);
    expect(TOOL_065_CLAIMS.some((claim) => /20–75|20-75/.test(claim.claim))).toBe(true);
  });

  it('exports 20 local CSV rows with explicit NOT_AVAILABLE fields', () => {
    const csv = buildExposureCsv({ testosterone_mg_per_dose: 200, doses_per_week: 3 }, result, '2026-12-01T00:00:00.000Z');
    const lines = csv.trimEnd().split('\n');
    expect(lines).toHaveLength(20);
    expect(csv).toContain('weekly_testosterone_mg,600');
    expect(csv).toContain('e2_estimate,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).toContain('claims_suppressed,16');
  });

  it('links 060 and 066 with manual re-entry only', () => {
    expect(TOOL_065_CROSS_TOOL_LINKS.map((link) => link.targetSlug)).toEqual([
      'tool-060-5-alpha-conversion-calculator',
      'tool-066-estrogen-sensitivity-manager',
    ]);
    expect(TOOL_065_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
  });

  it('states the E2 and inhibitor boundaries in the capability contract', () => {
    expect(TOOL_065_CAPABILITY.can).toContain('divide the weekly total by seven');
    expect(TOOL_065_CAPABILITY.cannot).toContain('Estimate or label E2');
    expect(TOOL_065_CAPABILITY.cannot).toContain('aromatase-inhibitor');
    expect(TOOL_065_CAPABILITY.evidence).toBe('E3');
  });

  it('keeps the descriptive result free of a score, band and range', () => {
    expect(result.e2_estimate).toBeNull();
    expect(result.aromatization_rate).toBe('NOT_AVAILABLE');
    expect(result.e2_band).toBe('NOT_AVAILABLE');
    expect(result.reference_range).toBeNull();
    expect(result.claims_suppressed).toBe(16);
  });

  it('does not invent a reference range or confidence in the result', () => {
    expect(JSON.stringify(result)).not.toContain('normal-range');
    expect(JSON.stringify(result)).not.toContain('pg/mL');
    expect(result).not.toHaveProperty('confidence');
    expect(result).not.toHaveProperty('band');
  });
});
