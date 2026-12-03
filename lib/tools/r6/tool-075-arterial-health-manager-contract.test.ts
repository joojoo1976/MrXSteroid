import { describe, expect, it } from 'vitest';
import {
  TOOL_075_EMPTY_DRAFT,
  TOOL_075_FIELD_CONTRACT,
  buildArterialHealthCsv,
  evaluateArterialDraft,
  parseArterialNumber,
} from './tool-075-arterial-health-manager-contract';

describe('Tool #075 draft contract', () => {
  it('starts EMPTY with no fabricated defaults', () => {
    const evaluation = evaluateArterialDraft(TOOL_075_EMPTY_DRAFT);
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.input).toBeNull();
    expect(evaluation.completeCount).toBe(0);
    expect(TOOL_075_EMPTY_DRAFT).toEqual({
      age: '', systolic: '', diastolic: '', totalCholesterol: '', hdl: '', triglycerides: '', smoker: '',
    });
  });

  it('keeps PARTIAL without inventing the missing BP value', () => {
    const evaluation = evaluateArterialDraft({ ...TOOL_075_EMPTY_DRAFT, systolic: '120' });
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.input).toBeNull();
  });

  it('accepts a BP pair with optional fields omitted', () => {
    const evaluation = evaluateArterialDraft({ ...TOOL_075_EMPTY_DRAFT, systolic: '115', diastolic: '75' });
    expect(evaluation.state).toBe('FULL');
    expect(evaluation.input).toEqual({ systolic_mmhg: 115, diastolic_mmhg: 75 });
  });

  it('accepts optional context and lipid fields without a score', () => {
    const evaluation = evaluateArterialDraft({
      age: '45', systolic: '115', diastolic: '75', totalCholesterol: '200', hdl: '50', triglycerides: '150', smoker: 'yes',
    });
    expect(evaluation.state).toBe('FULL');
    expect(evaluation.input).toEqual({
      age: 45,
      systolic_mmhg: 115,
      diastolic_mmhg: 75,
      total_cholesterol_mg_dl: 200,
      hdl_mg_dl: 50,
      triglycerides_mg_dl: 150,
      smoker: true,
    });
  });

  it('rejects reversed, malformed and out-of-range values with a field', () => {
    const reversed = evaluateArterialDraft({ ...TOOL_075_EMPTY_DRAFT, systolic: '100', diastolic: '110' });
    expect(reversed.state).toBe('INVALID');
    expect(reversed.issue).toBe('systolic_not_above_diastolic');
    expect(reversed.issueField).toBe('systolic');

    const malformed = evaluateArterialDraft({ ...TOOL_075_EMPTY_DRAFT, systolic: '12.5', diastolic: '80' });
    expect(malformed.state).toBe('INVALID');
    expect(malformed.issue).toBe('invalid_number');

    const outOfRange = evaluateArterialDraft({ ...TOOL_075_EMPTY_DRAFT, systolic: '120', diastolic: '75', hdl: '5' });
    expect(outOfRange.state).toBe('INVALID');
    expect(outOfRange.issue).toBe('out_of_range');
    expect(outOfRange.issueField).toBe('hdl');

    const decimalAge = evaluateArterialDraft({ ...TOOL_075_EMPTY_DRAFT, systolic: '120', diastolic: '75', age: '40.5' });
    expect(decimalAge.state).toBe('INVALID');
    expect(decimalAge.issueField).toBe('age');
  });

  it('parses Arabic-Indic and Eastern Arabic digits but no coercion', () => {
    expect(parseArterialNumber('١٢٠')).toBe(120);
    expect(parseArterialNumber('۱۲۰')).toBe(120);
    expect(parseArterialNumber('')).toBeNull();
    expect(parseArterialNumber('12.5')).toBeNull();
    expect(parseArterialNumber('1e2')).toBeNull();
    expect(parseArterialNumber('12345')).toBeNull();
  });

  it('has six numeric field contracts including two required BP fields', () => {
    expect(TOOL_075_FIELD_CONTRACT).toHaveLength(6);
    expect(TOOL_075_FIELD_CONTRACT[0].fieldId).toBe('systolic');
    expect(TOOL_075_FIELD_CONTRACT[1].fieldId).toBe('diastolic');
  });

  it('exports a local 25-line CSV with explicit N/A values', () => {
    const csv = buildArterialHealthCsv(
      { systolic_mmhg: 115, diastolic_mmhg: 75 },
      {
        calculated_at: '2026-12-03T00:00:00.000Z',
        category: 'normal',
        mean_arterial_pressure: 88.3,
        pulse_pressure: 40,
        tc_to_hdl_ratio: null,
        tg_to_hdl_ratio: null,
        follow_up_needed: false,
        claims_suppressed: 10,
      },
    );
    const lines = csv.trimEnd().split(String.fromCharCode(10));
    expect(lines).toHaveLength(25);
    expect(csv).toContain('arterial_risk_score,NOT_AVAILABLE');
    expect(csv).toContain('stiffness_risk_band,NOT_AVAILABLE');
    expect(csv).toContain('lipid_interpretation,NOT_AVAILABLE');
    expect(csv).toContain('tc_to_hdl_ratio,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
  });
});
