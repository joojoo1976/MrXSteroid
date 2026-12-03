import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-075-arterial-health-manager.json';
import { TOOL_075_CROSS_TOOL_LINKS, TOOL_075_NUMBER_FIELDS } from './tool-075-arterial-health-manager-contract';

const en = i18n.en as Record<string, string>;
const ar = i18n.ar as Record<string, string>;

describe('Tool 075 i18n parity', () => {
  it('has identical EN/AR key sets', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
    expect(Object.keys(en)).toHaveLength(116);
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

  it('translates every visible field, state and error', () => {
    for (const field of TOOL_075_NUMBER_FIELDS) {
      expect(en[field.labelKey]).toBeTruthy();
      expect(ar[field.labelKey]).toBeTruthy();
      expect(en[field.helpKey]).toBeTruthy();
      expect(ar[field.helpKey]).toBeTruthy();
    }
    for (const key of ['field_smoker', 'smoker_yes', 'smoker_no', 'state_empty', 'state_partial', 'state_invalid', 'state_full', 'state_degraded', 'error_invalid_number', 'error_range', 'error_relationship']) {
      expect(en[key]).toBeTruthy();
      expect(ar[key]).toBeTruthy();
      expect(en[key]).not.toBe(ar[key]);
    }
  });

  it('localizes every category, N/A panel and limitation', () => {
    for (const category of ['normal', 'elevated', 'stage_1', 'stage_2', 'severe_range']) {
      expect(en['category_' + category]).toBeTruthy();
      expect(ar['category_' + category]).toBeTruthy();
      const guidanceKey = category === 'severe_range' ? 'guidance_severe' : 'guidance_' + category;
      expect(en[guidanceKey]).toBeTruthy();
      expect(ar[guidanceKey]).toBeTruthy();
    }
    for (const key of ['risk_label', 'risk_reason', 'stiffness_label', 'stiffness_reason', 'lipid_interpretation_label', 'lipid_reason', 'diagnosis_label', 'reason_diagnosis', 'clinical_label', 'reason_clinical', 'emergency_label', 'reason_emergency', 'limit_1', 'limit_2', 'limit_3', 'limit_4', 'limit_5']) {
      expect(en[key]).toBeTruthy();
      expect(ar[key]).toBeTruthy();
    }
  });

  it('has a localized reason for all three manual cross-tool links', () => {
    for (const link of TOOL_075_CROSS_TOOL_LINKS) {
      expect(en[link.labelKey]).toBeTruthy();
      expect(ar[link.labelKey]).toBeTruthy();
      expect(en[link.reasonKey]).toBeTruthy();
      expect(ar[link.reasonKey]).toBeTruthy();
    }
  });
});
