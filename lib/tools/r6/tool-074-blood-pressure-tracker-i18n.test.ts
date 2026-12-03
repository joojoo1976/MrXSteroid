import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-074-blood-pressure-tracker.json';
import { TOOL_074_CROSS_TOOL_LINKS, TOOL_074_NUMBER_FIELDS } from './tool-074-blood-pressure-tracker-contract';

const en = i18n.en as Record<string, string>;
const ar = i18n.ar as Record<string, string>;

describe('Tool 074 i18n parity', () => {
  it('has identical EN/AR key sets', () => {
    expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
    expect(Object.keys(en)).toHaveLength(98);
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

  it('translates every visible field and state', () => {
    for (const field of TOOL_074_NUMBER_FIELDS) {
      expect(en[field.labelKey]).toBeTruthy();
      expect(ar[field.labelKey]).toBeTruthy();
      expect(en[field.helpKey]).toBeTruthy();
      expect(ar[field.helpKey]).toBeTruthy();
    }
    for (const key of ['state_empty', 'state_partial', 'state_invalid', 'state_full', 'state_degraded', 'error_invalid_number', 'error_range', 'error_relationship']) {
      expect(en[key]).toBeTruthy();
      expect(ar[key]).toBeTruthy();
      expect(en[key]).not.toBe(ar[key]);
    }
  });

  it('localizes every category label', () => {
    for (const category of ['normal', 'elevated', 'stage_1', 'stage_2', 'severe_range']) {
      expect(en['category_' + category]).toBeTruthy();
      expect(ar['category_' + category]).toBeTruthy();
    }
  });

  it('keeps real line breaks in the formula body', () => {
    expect(en.formula_body).toContain(String.fromCharCode(10));
    expect(ar.formula_body).toContain(String.fromCharCode(10));
    expect(en.formula_body).not.toContain(String.fromCharCode(92) + 'n');
  });

  it('has a localized reason for all three manual cross-tool links', () => {
    for (const link of TOOL_074_CROSS_TOOL_LINKS) {
      expect(en[link.labelKey]).toBeTruthy();
      expect(ar[link.labelKey]).toBeTruthy();
      expect(en[link.reasonKey]).toBeTruthy();
      expect(ar[link.reasonKey]).toBeTruthy();
    }
  });
});