import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-060-5-alpha-conversion-calculator.json';

describe('tool-060 i18n', () => {
  it('has identical EN/AR key sets', () => {
    expect(Object.keys(i18n.en).sort()).toEqual(Object.keys(i18n.ar).sort());
  });

  it('covers every numbered box', () => {
    for (let n = 1; n <= 12; n += 1) {
      expect(i18n.en).toHaveProperty(`box_${n}_title`);
      expect(i18n.ar).toHaveProperty(`box_${n}_title`);
    }
  });

  it('translates the tool name and safety boundary into Arabic', () => {
    expect(i18n.ar.tool_name).toBe('حاسبة التحويل 5-ألفا');
    expect(i18n.ar.safety_1).toContain('لا جرعات');
    expect(i18n.en.safety_1).toContain('No doses');
  });

  it('localizes every state and unit key used by the surface', () => {
    for (const key of ['state_empty_title', 'state_partial_title', 'state_invalid_title', 'state_full_title', 'state_degraded_title', 'unit_ng_dl']) {
      expect(i18n.en).toHaveProperty(key);
      expect(i18n.ar).toHaveProperty(key);
      expect(i18n.ar[key as keyof typeof i18n.ar]).not.toBe(i18n.en[key as keyof typeof i18n.en]);
    }
  });
});
