import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  TOOL_074_CLAIMS,
  TOOL_074_CROSS_TOOL_LINKS,
  TOOL_074_EMPTY_DRAFT,
  TOOL_074_NUMBER_FIELDS,
  buildBloodPressureCsv,
  evaluateBloodPressureDraft,
  parseBloodPressureText,
  toTool074UiState,
} from './tool-074-blood-pressure-tracker-contract';

const csvResult = {
  calculated_at: '2026-12-03T00:00:00.000Z',
  category: 'normal',
  mean_arterial_pressure: 88.3,
  pulse_pressure: 40,
  follow_up_needed: false,
  claims_suppressed: 8,
};

describe('Tool 074 contract and UI states', () => {
  it('starts with two blank fields and no invented default', () => {
    expect(TOOL_074_EMPTY_DRAFT).toEqual({ systolic: '', diastolic: '' });
    expect(TOOL_074_NUMBER_FIELDS.map((field) => field.key)).toEqual(['systolic_mmhg', 'diastolic_mmhg']);
    expect(TOOL_074_NUMBER_FIELDS.some((field) => field.key === 'heart_rate_bpm')).toBe(false);
    expect(evaluateBloodPressureDraft(TOOL_074_EMPTY_DRAFT).state).toBe('EMPTY');
  });

  it('keeps PARTIAL until both values are present', () => {
    expect(evaluateBloodPressureDraft({ systolic: '120', diastolic: '' })).toMatchObject({ state: 'PARTIAL', completeCount: 1, input: null });
    expect(evaluateBloodPressureDraft({ systolic: '', diastolic: '80' })).toMatchObject({ state: 'PARTIAL', completeCount: 1, input: null });
  });

  it('accepts Western and Arabic-Indic digits', () => {
    expect(parseBloodPressureText('120')).toBe(120);
    expect(parseBloodPressureText(' 080 ')).toBe(80);
    expect(parseBloodPressureText('١٢٠')).toBe(120);
    expect(parseBloodPressureText('۸۵')).toBe(85);
    expect(evaluateBloodPressureDraft({ systolic: '١٢٠', diastolic: '٨٠' })).toMatchObject({
      state: 'FULL',
      input: { systolic_mmhg: 120, diastolic_mmhg: 80 },
      issue: null,
    });
  });

  it('rejects malformed numbers instead of coercing them', () => {
    expect(parseBloodPressureText('12.5')).toBeNull();
    expect(parseBloodPressureText('1e2')).toBeNull();
    expect(parseBloodPressureText('-120')).toBeNull();
    expect(parseBloodPressureText('1234')).toBeNull();
    expect(parseBloodPressureText('abc')).toBeNull();
    expect(evaluateBloodPressureDraft({ systolic: 'abc', diastolic: '80' })).toMatchObject({
      state: 'INVALID',
      issue: 'invalid_number',
      issueField: 'systolic',
    });
  });

  it('rejects reversed and out-of-range values without clamping', () => {
    expect(evaluateBloodPressureDraft({ systolic: '100', diastolic: '110' })).toMatchObject({
      state: 'INVALID',
      issue: 'systolic_not_above_diastolic',
      issueField: 'systolic',
    });
    expect(evaluateBloodPressureDraft({ systolic: '69', diastolic: '40' })).toMatchObject({ state: 'INVALID', issue: 'out_of_range', issueField: 'systolic' });
    expect(evaluateBloodPressureDraft({ systolic: '120', diastolic: '151' })).toMatchObject({ state: 'INVALID', issue: 'out_of_range', issueField: 'diastolic' });
    expect(evaluateBloodPressureDraft({ systolic: '240', diastolic: '150' })).toMatchObject({ state: 'FULL' });
  });

  it('maps DEGRADED honestly rather than hiding it', () => {
    expect(toTool074UiState('DEGRADED')).toBe('DEGRADED');
  });

  it('records eight suppressed claims with no source and E0 status', () => {
    expect(TOOL_074_CLAIMS).toHaveLength(8);
    for (const item of TOOL_074_CLAIMS) {
      expect(item.suppressed).toBe(true);
      expect(item.source).toBeNull();
      expect(item.publisher).toBeNull();
      expect(item.reviewedOn).toBeNull();
      expect(item.evidenceLevel).toBe('E0');
      expect(item.status).toBe('PENDING_SPECIALIST_APPROVAL');
    }
  });

  it('links only to manual re-entry destinations', () => {
    expect(TOOL_074_CROSS_TOOL_LINKS.map((link) => link.targetSlug)).toEqual([
      'tool-075-arterial-health-manager',
      'tool-076-blood-viscosity-calculator',
      'tool-073-immune-system-optimizer',
    ]);
  });

  it('exports a 16-row CSV with N/A clinical fields and no history', () => {
    const csv = buildBloodPressureCsv({ systolic_mmhg: 120, diastolic_mmhg: 80 }, csvResult);
    const lines = csv.trimEnd().split(String.fromCharCode(10));
    expect(lines).toHaveLength(16);
    expect(lines[0]).toBe('field,value');
    expect(csv).toContain('systolic_mmhg,120');
    expect(csv).toContain('diagnosis,NOT_AVAILABLE');
    expect(csv).toContain('emergency_determination,NOT_AVAILABLE');
    expect(csv).toContain('confidence,NOT_ASSESSED');
    expect(csv).not.toContain('medication');
    expect(csv).not.toContain('history');
  });

  it('has no persistence, network or AI call in the contract', () => {
    const source = fs.readFileSync(path.join(process.cwd(), 'lib/tools/r6/tool-074-blood-pressure-tracker-contract.ts'), 'utf8');
    expect(source).not.toMatch(/localStorage|sessionStorage|indexedDB|supabase|fetch\(|axios|openai|anthropic/i);
  });
});
