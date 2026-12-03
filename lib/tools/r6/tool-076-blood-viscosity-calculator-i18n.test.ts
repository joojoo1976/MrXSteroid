import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-076-blood-viscosity-calculator.json';
import { TOOL_076_CROSS_TOOL_LINKS, TOOL_076_NUMBER_FIELDS } from './tool-076-blood-viscosity-calculator-contract';

const en = i18n.en as Record<string, string>;
const ar = i18n.ar as Record<string, string>;

describe('Tool 076 i18n parity', () => {
  it('has identical EN/AR key sets', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
    expect(Object.keys(en)).toHaveLength(127);
  });

  it('has no empty or placeholder values', () => {
    for (const [locale, dictionary] of [['en', en], ['ar', ar]] as const) {
      for (const [key, value] of Object.entries(dictionary)) {
        expect(typeof value, locale + '.' + key).toBe('string');
        expect(value.trim(), locale + '.' + key).not.toBe('');
        expect(value, locale + '.' + key).not.toMatch(/TODO|TBD|PLACEHOLDER|\{\{/);
      }
    }
  });

  it('translates every visible numeric field and state', () => {
    for (const field of TOOL_076_NUMBER_FIELDS) {
      expect(en[field.labelKey]).toBeTruthy();
      expect(ar[field.labelKey]).toBeTruthy();
      expect(en[field.helpKey]).toBeTruthy();
      expect(ar[field.helpKey]).toBeTruthy();
    }
    for (const key of ['field_hydration', 'field_androgen', 'hydration_unknown', 'androgen_unknown', 'state_empty', 'state_partial', 'state_invalid', 'state_full', 'state_degraded', 'error_invalid_number', 'error_range', 'error_incomplete_measurement', 'error_invalid_date', 'error_schema']) {
      expect(en[key]).toBeTruthy();
      expect(ar[key]).toBeTruthy();
      expect(en[key]).not.toBe(ar[key]);
    }
  });

  it('localizes every N/A panel, limitation and provenance status', () => {
    for (const key of ['na_estimated', 'na_score', 'na_band', 'na_thrombotic', 'na_hyperviscosity', 'na_severity', 'na_value', 'clinical_assessment', 'reason_model', 'provenance_complete', 'provenance_partial', 'limit_1', 'limit_2', 'limit_3', 'limit_4', 'limit_5']) {
      expect(en[key]).toBeTruthy();
      expect(ar[key]).toBeTruthy();
    }
  });

  it('has a localized reason for all three manual cross-tool links', () => {
    for (const link of TOOL_076_CROSS_TOOL_LINKS) {
      expect(en[link.labelKey]).toBeTruthy();
      expect(ar[link.labelKey]).toBeTruthy();
      expect(en[link.reasonKey]).toBeTruthy();
      expect(ar[link.reasonKey]).toBeTruthy();
    }
  });

  it('labels every GENIUS box and CORE marker in both languages', () => {
    for (const key of ['genius_title', 'genius_subtitle', 'genius_primary', 'genius_inputs', 'genius_provenance', 'genius_presentation', 'genius_safety', 'genius_evidence', 'genius_measured', 'genius_export', 'genius_clinical', 'genius_data_quality', 'genius_actions', 'genius_scope', 'genius_waiting', 'core_label']) {
      expect(en[key]).toBeTruthy();
      expect(ar[key]).toBeTruthy();
    }
  });
});
