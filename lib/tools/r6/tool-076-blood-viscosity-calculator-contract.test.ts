import { describe, expect, it } from 'vitest';
import { describeBloodRheology } from '../engines/tool-076-blood-viscosity-calculator';
import {
  TOOL_076_EMPTY_DRAFT,
  buildBloodViscosityCsv,
  evaluateBloodRheologyDraft,
  parseTool076Number,
  type Tool076Draft,
} from './tool-076-blood-viscosity-calculator-contract';

const draft = (overrides: Partial<Tool076Draft>): Tool076Draft => ({ ...TOOL_076_EMPTY_DRAFT, ...overrides });
const fullMeasurement: Partial<Tool076Draft> = {
  measuredValue: '4.8',
  measuredUnit: 'cP',
  specimen: 'whole_blood',
  shear: '100',
  method: 'Rotational viscometer',
  temperature: '37',
  measuredOn: '2026-12-01',
  source: 'Hospital laboratory',
};

describe('Tool #076 UI evaluation contract', () => {
  it('starts EMPTY with zero of twelve fields and no patient-like defaults', () => {
    const evaluation = evaluateBloodRheologyDraft(TOOL_076_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.completeCount).toBe(0);
    expect(evaluation.totalCount).toBe(12);
    expect(TOOL_076_EMPTY_DRAFT).toEqual({
      hematocrit: '', totalProtein: '', hydration: '', androgen: '', measuredValue: '',
      measuredUnit: '', specimen: '', shear: '', method: '', temperature: '', measuredOn: '', source: '',
    });
  });

  it('returns PARTIAL when only optional context is present', () => {
    const evaluation = evaluateBloodRheologyDraft(draft({ hydration: 'adequate' }));
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(1);
  });

  it('returns FULL for a valid descriptive record and DEGRADED for incomplete measurement context', () => {
    const full = evaluateBloodRheologyDraft(draft({ hematocrit: '44', totalProtein: '7.2', hydration: 'adequate', androgen: 'unknown', ...fullMeasurement }));
    expect(full.state).toBe('FULL');
    expect(full.input?.measured_viscosity?.value).toBe(4.8);

    const degraded = evaluateBloodRheologyDraft(draft({ hematocrit: '44', measuredValue: '4.8', measuredUnit: 'cP', specimen: 'plasma' }));
    expect(degraded.state).toBe('DEGRADED');
    expect(degraded.input?.measured_viscosity?.value).toBe(4.8);
  });

  it('rejects decimals, ranges, incomplete measurement groups and impossible dates', () => {
    expect(evaluateBloodRheologyDraft(draft({ hematocrit: 'abc' })).issues[0]).toEqual({ field: 'hematocrit', code: 'invalid_number' });
    expect(evaluateBloodRheologyDraft(draft({ hematocrit: '80' })).state).toBe('INVALID');
    expect(evaluateBloodRheologyDraft(draft({ measuredValue: '4.1' })).issues.map((issue) => issue.code)).toContain('incomplete_measurement');
    expect(evaluateBloodRheologyDraft(draft({ measuredOn: '2026-02-31' })).state).toBe('INVALID');
  });

  it('parses Arabic-Indic and Eastern Arabic digits without locale coercion', () => {
    expect(parseTool076Number('٤٤')).toBe(44);
    expect(parseTool076Number('۴۴')).toBe(44);
    expect(parseTool076Number('٤٤٫٥')).toBe(44.5);
    expect(Number.isNaN(parseTool076Number('44abc'))).toBe(true);
  });

  it('exports local CSV only with explicit N/A outputs and no estimated viscosity', () => {
    const input = { hematocrit_pct: 44, total_protein_g_dl: 7.2 };
    const csv = buildBloodViscosityCsv(input, describeBloodRheology(input), '2026-12-03T10:00:00.000Z');
    expect(csv).toContain('"hemato');
    expect(csv).toContain('"hematocrit_pct","44"');
    expect(csv).toContain('"estimated_viscosity_cp","NOT_AVAILABLE"');
    expect(csv).toContain('"relative_viscosity_score","NOT_AVAILABLE"');
    expect(csv).toContain('"viscosity_band","NOT_AVAILABLE"');
    expect(csv).toContain('"thrombotic_risk","NOT_AVAILABLE"');
    expect(csv).toContain('"clinical_assessment","NOT_AVAILABLE"');
    expect(csv).not.toMatch(/estimated_viscosity_cp","[0-9]/);
    expect(csv.split('\n')[0]).toBe('"field","value"');
  });
});
