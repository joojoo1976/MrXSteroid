import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-071-antioxidant-manager.json';

describe('tool-071 i18n parity', () => {
  it('has identical EN and AR keys', () => {
    expect(Object.keys(i18n.en).sort()).toEqual(Object.keys(i18n.ar).sort());
  });

  it('has no empty strings', () => {
    for (const locale of ['en', 'ar'] as const) {
      for (const [key, value] of Object.entries(i18n[locale])) {
        expect(value.trim(), locale + '.' + key).not.toBe('');
      }
    }
  });

  it('defines the numeric placeholder and range keys used by the UI', () => {
    for (const locale of ['en', 'ar'] as const) {
      expect(i18n[locale]['placeholder_fruitVegServings']).toBeTruthy();
      expect(i18n[locale]['range_fruitVegServings']).toBeTruthy();
    }
  });

  it('states that no score or clinical assessment is produced', () => {
    expect(i18n.en.subtitle).toContain('No score');
    expect(i18n.ar.subtitle).toContain('لا درجة');
    expect(i18n.en.clinical_body).toContain('No approved');
    expect(i18n.ar.clinical_body).toContain('لا يوجد نموذج معتمد');
  });

  it('keeps the Arabic title and localized N/A labels', () => {
    expect(i18n.ar.title).toBe('مدير مضادات الأكسدة');
    expect(i18n.en.not_available).toBe('NOT AVAILABLE');
    expect(i18n.ar.not_available).toBe('غير متاح');
    expect(i18n.en.not_assessed).toBe('NOT ASSESSED');
    expect(i18n.ar.not_assessed).toBe('غير مُقيَّم');
  });
});
