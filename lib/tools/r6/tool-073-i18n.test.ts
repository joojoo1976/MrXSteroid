import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-073-immune-system-optimizer.json';
import { TOOL_073_BOOLEAN_FIELDS, TOOL_073_NUMBER_FIELDS, TOOL_073_STRAIN_OPTIONS } from './tool-073-immune-system-optimizer-contract';

describe('Tool #073 i18n', () => {
  it('has identical EN and AR key sets', () => {
    expect(Object.keys(i18n.en).sort()).toEqual(Object.keys(i18n.ar).sort());
    expect(Object.keys(i18n.en).length).toBeGreaterThanOrEqual(140);
  });

  it('defines every field label, help, unit and range key', () => {
    for (const locale of ['en', 'ar'] as const) {
      for (const field of [...TOOL_073_NUMBER_FIELDS, ...TOOL_073_BOOLEAN_FIELDS]) {
        expect(i18n[locale][field.labelKey]).toBeTruthy();
        expect(i18n[locale][field.helpKey]).toBeTruthy();
        if ('unitKey' in field) {
          expect(i18n[locale][field.unitKey]).toBeTruthy();
          expect(i18n[locale]['range_' + field.fieldId]).toBeTruthy();
        }
      }
      for (const option of TOOL_073_STRAIN_OPTIONS) {
        expect(i18n[locale][option.labelKey]).toBeTruthy();
        expect(i18n[locale][option.helpKey]).toBeTruthy();
      }
    }
  });

  it('states that no score or clinical assessment is produced', () => {
    expect(i18n.en.subtitle).toContain('No immune resilience score');
    expect(i18n.ar.subtitle).toContain('لا تُنتج الأداة درجة');
    expect(i18n.en.not_produced_help).toContain('approved clinical model');
    expect(i18n.ar.not_produced_help).toContain('نموذجًا سريريًا معتمدًا');
    expect(i18n.en.formula_body).toBe('score = suppressed');
  });

  it('keeps the Arabic title and the explicit not-available label', () => {
    expect(i18n.ar.title).toBe('محسّن المناعة');
    expect(i18n.en.not_available).toBe('NOT_AVAILABLE');
    expect(i18n.ar.not_available).toBe('NOT_AVAILABLE');
    expect(i18n.en.not_provided).toBe('Not provided');
    expect(i18n.ar.not_provided).toBe('غير متوفر');
  });

  it('provides all GENIUS-12 labels, reasons and cross links', () => {
    for (const locale of ['en', 'ar'] as const) {
      for (let box = 1; box <= 12; box += 1) {
        const keys = ['box_kpi', 'box_primary', 'box_formula', 'box_inputs', 'box_whatif', 'box_context', 'box_safety', 'box_cross', 'box_evidence', 'box_export', 'box_history', 'box_next'];
        expect(i18n[locale][keys[box - 1]]).toBeTruthy();
      }
      for (const key of ['reason_score', 'reason_band', 'reason_vitamin_d', 'reason_priorities', 'reason_warnings', 'reason_clinical']) {
        expect(i18n[locale][key]).toBeTruthy();
      }
      for (const key of ['cross_071', 'cross_071_reason', 'cross_072', 'cross_072_reason', 'cross_074', 'cross_074_reason']) {
        expect(i18n[locale][key]).toBeTruthy();
      }
    }
  });
});
