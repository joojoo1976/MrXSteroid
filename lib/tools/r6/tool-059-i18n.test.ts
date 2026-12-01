import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-059-androgen-receptor-optimizer.json';

describe('tool-059 i18n', () => {
  it('has identical EN/AR key sets', () => {
    expect(Object.keys(i18n.en).sort()).toEqual(Object.keys(i18n.ar).sort());
  });

  it('covers every numbered box', () => {
    for (let n = 1; n <= 12; n += 1) {
      expect(i18n.en).toHaveProperty(`box_${n}_title`);
      expect(i18n.ar).toHaveProperty(`box_${n}_title`);
    }
  });

  it('translates the tool name and disclaimer into Arabic', () => {
    expect(i18n.ar.tool_name).toBe('محسّن مستقبلات الأندروجين');
    expect(i18n.ar.disclaimer).not.toBe(i18n.en.disclaimer);
  });

  it('keeps the safety boundary in both locales', () => {
    expect(i18n.en.safety_1).toContain('No diagnosis');
    expect(i18n.ar.safety_1).toContain('لا تشخيص');
  });
});
