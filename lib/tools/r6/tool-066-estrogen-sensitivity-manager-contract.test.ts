import { describe, expect, it } from 'vitest';
import {
  TOOL_066_CAPABILITY,
  TOOL_066_CLAIMS,
  TOOL_066_CROSS_TOOL_LINKS,
  TOOL_066_FIELD_CONTRACT,
  buildSensitivityCsv,
  evaluateSensitivityDraft,
  parseDecimalText,
  toTool066UiState,
} from './tool-066-estrogen-sensitivity-manager-contract';
import { toDescriptiveSensitivityResult } from './tool-066-estrogen-sensitivity-manager-pipeline';
import { recordEstrogenSymptoms } from '../engines/tool-066-estrogen-sensitivity-manager';

const completeDraft = {
  e2Context: '30',
  waterRetention: '2',
  nippleSensitivity: 'no',
  moodLability: '1',
  libidoImpact: 'reduced',
};

const result = toDescriptiveSensitivityResult(
  recordEstrogenSymptoms({
    e2_level_pg_ml: 30,
    water_retention_score: 2,
    nipple_sensitivity: false,
    mood_lability_score: 1,
    libido_impact: 'reduced',
  }),
);

describe('tool-066 contract', () => {
  it('parses Arabic-Indic digits and the Arabic decimal separator', () => {
    expect(parseDecimalText('٣٠', 0, 1000)).toEqual({ status: 'valid', value: 30, issue: null });
    expect(parseDecimalText('٣٠٫٥', 0, 1000)).toEqual({ status: 'valid', value: 30.5, issue: null });
  });

  it('treats the untouched form as EMPTY, not zero', () => {
    const evaluation = evaluateSensitivityDraft({ e2Context: '', waterRetention: '', nippleSensitivity: '', moodLability: '', libidoImpact: '' });
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(0);
  });

  it('treats missing symptom items as PARTIAL even when E2 is present', () => {
    expect(evaluateSensitivityDraft({ ...completeDraft, waterRetention: '' }).state).toBe('PARTIAL');
    expect(evaluateSensitivityDraft({ ...completeDraft, libidoImpact: '' }).state).toBe('PARTIAL');
  });

  it('accepts E2 blank as optional context once four items are complete', () => {
    const evaluation = evaluateSensitivityDraft({ ...completeDraft, e2Context: '' });
    expect(evaluation.state).toBe('READY');
    expect(evaluation.input?.e2_level_pg_ml).toBeNull();
  });

  it('rejects a negative or out-of-range E2 context', () => {
    const negative = evaluateSensitivityDraft({ ...completeDraft, e2Context: '-1' });
    expect(negative.state).toBe('INVALID');
    expect(negative.issues[0]).toEqual({ field: 'e2Context', code: 'invalid_number' });
    expect(evaluateSensitivityDraft({ ...completeDraft, e2Context: '1001' }).issues[0]?.code).toBe('out_of_range');
  });

  it('rejects more than two decimals and invalid options', () => {
    expect(parseDecimalText('30.123', 0, 1000)).toEqual({ status: 'invalid', value: null, issue: 'too_many_decimals' });
    const badOption = evaluateSensitivityDraft({ ...completeDraft, nippleSensitivity: 'maybe' });
    expect(badOption.state).toBe('INVALID');
    expect(badOption.issues[0]).toEqual({ field: 'nippleSensitivity', code: 'invalid_option' });
  });

  it('maps a complete draft to the strict input and READY/FULL', () => {
    const evaluation = evaluateSensitivityDraft(completeDraft);
    expect(evaluation.state).toBe('READY');
    expect(evaluation.input).toEqual({
      e2_level_pg_ml: 30,
      water_retention_score: 2,
      nipple_sensitivity: false,
      mood_lability_score: 1,
      libido_impact: 'reduced',
    });
    expect(toTool066UiState(evaluation.state, true)).toBe('FULL');
    expect(toTool066UiState(evaluation.state, false)).toBe('DEGRADED');
  });

  it('exposes five fields with the four symptom items required', () => {
    expect(TOOL_066_FIELD_CONTRACT).toHaveLength(5);
    expect(TOOL_066_FIELD_CONTRACT.filter((field) => field.required)).toHaveLength(4);
    expect(TOOL_066_FIELD_CONTRACT[0].required).toBe(false);
  });

  it('records exactly 17 suppressed claims at E0', () => {
    expect(TOOL_066_CLAIMS).toHaveLength(17);
    expect(TOOL_066_CLAIMS.every((claim) => claim.evidenceLevel === 'E0' && claim.suppressed)).toBe(true);
    expect(TOOL_066_CLAIMS.some((claim) => /20 to 80/.test(claim.claim))).toBe(true);
  });

  it('exports 21 local CSV rows with explicit NOT_AVAILABLE fields', () => {
    const csv = buildSensitivityCsv(
      { e2_level_pg_ml: 30, water_retention_score: 2, nipple_sensitivity: false, mood_lability_score: 1, libido_impact: 'reduced' },
      result,
      '2026-12-01T00:00:00.000Z',
    );
    const lines = csv.trimEnd().split('\n');
    expect(lines).toHaveLength(21);
    expect(csv).toContain('symptom_domains_reported,3');
    expect(csv).toContain('sensitivity_pattern,NOT_AVAILABLE');
    expect(csv).toContain('reference_range,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).toContain('claims_suppressed,17');
  });

  it('links 065 and 067 with manual re-entry only', () => {
    expect(TOOL_066_CROSS_TOOL_LINKS.map((link) => link.targetSlug)).toEqual([
      'tool-065-aromatase-conversion-calculator',
      'tool-067-estrogen-balance-calculator',
    ]);
    expect(TOOL_066_CROSS_TOOL_LINKS.every((link) => link.transfer === 'manual-reentry')).toBe(true);
  });

  it('states the classification and recommendation boundaries', () => {
    expect(TOOL_066_CAPABILITY.can).toContain('count how many domains');
    expect(TOOL_066_CAPABILITY.cannot).toContain('Classify estrogen sensitivity');
    expect(TOOL_066_CAPABILITY.cannot).toContain('aromatase inhibitor');
    expect(TOOL_066_CAPABILITY.evidence).toBe('E3');
  });

  it('keeps the descriptive result free of a pattern, score and range', () => {
    expect(result.sensitivity_pattern).toBe('NOT_AVAILABLE');
    expect(result.sensitivity_score).toBeNull();
    expect(result.e2_band).toBe('NOT_AVAILABLE');
    expect(result.reference_range).toBeNull();
    expect(result.claims_suppressed).toBe(17);
    expect(result).not.toHaveProperty('total_symptom_score');
  });
});
