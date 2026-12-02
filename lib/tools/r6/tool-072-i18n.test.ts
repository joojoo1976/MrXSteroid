import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-072-systemic-inflammation-calculator.json';
import { TOOL_072_BOOLEAN_FIELDS, TOOL_072_NUMBER_FIELDS } from './tool-072-systemic-inflammation-calculator-contract';

describe('Tool #072 i18n', () => {
  it('has identical EN and AR key sets', () => {
    expect(Object.keys(i18n.en).sort()).toEqual(Object.keys(i18n.ar).sort());
    expect(Object.keys(i18n.en).length).toBeGreaterThanOrEqual(120);
  });

  it('defines every field label, help, placeholder and form-limit key', () => {
    for (const locale of ['en', 'ar'] as const) {
      for (const field of [...TOOL_072_NUMBER_FIELDS, ...TOOL_072_BOOLEAN_FIELDS]) {
        expect(i18n[locale][field.labelKey]).toBeTruthy();
        expect(i18n[locale][field.helpKey]).toBeTruthy();
        if ('unitKey' in field) {
          expect(i18n[locale][field.unitKey]).toBeTruthy();
          expect(i18n[locale]['placeholder_' + field.fieldId]).toBeTruthy();
          expect(i18n[locale]['range_' + field.fieldId]).toBeTruthy();
        }
      }
    }
  });

  it('states that no score or clinical assessment is produced', () => {
    expect(i18n.en.subtitle).toContain('No score');
    expect(i18n.ar.subtitle).toContain('لا تُنتج درجة');
    expect(i18n.en.clinical_body).toContain('No approved model');
    expect(i18n.ar.clinical_body).toContain('لا يوجد نموذج معتمد');
    expect(i18n.en.formula_body).toBe('NO APPROVED FORMULA');
  });

  it('keeps the Arabic title and localized N/A labels', () => {
    expect(i18n.ar.title).toBe('حاسبة الالتهاب الجهازي');
    expect(i18n.en.not_available).toBe('NOT AVAILABLE');
    expect(i18n.ar.not_available).toBe('غير متاح');
    expect(i18n.en.not_assessed).toBe('NOT ASSESSED');
    expect(i18n.ar.not_assessed).toBe('غير مُقيَّم');
  });

  it('provides all GENIUS-12 labels, reasons and cross links', () => {
    for (const locale of ['en', 'ar'] as const) {
      for (let box = 1; box <= 12; box += 1) {
        const keys = ['box_kpi', 'box_primary', 'box_formula', 'box_inputs', 'box_whatif', 'box_context', 'box_safety', 'box_cross', 'box_evidence', 'box_export', 'box_history', 'box_next'];
        expect(i18n[locale][keys[box - 1]]).toBeTruthy();
      }
      for (const key of ['reason_score', 'reason_band', 'reason_crp', 'reason_recommendations', 'reason_warnings', 'reason_clinical', 'reason_reference']) {
        expect(i18n[locale][key]).toBeTruthy();
      }
      for (const key of ['cross_071', 'cross_071_reason', 'cross_073', 'cross_073_reason', 'cross_070', 'cross_070_reason']) {
        expect(i18n[locale][key]).toBeTruthy();
      }
    }
  });
});
