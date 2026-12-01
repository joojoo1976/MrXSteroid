import { describe, expect, it } from 'vitest';
import i18n from '@/i18n/tool-070-oxidative-stress-calculator.json';

describe('tool-070 i18n parity', () => {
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

  it('defines all numeric placeholder and range keys used by the UI', () => {
    for (const field of ['sleepHours', 'trainingHours', 'androgenDose', 'antioxidantServings']) {
      for (const locale of ['en', 'ar'] as const) {
        expect(i18n[locale]['placeholder_' + field]).toBeTruthy();
        expect(i18n[locale]['range_' + field]).toBeTruthy();
      }
    }
  });

  it('states that no score or clinical assessment is produced', () => {
    expect(i18n.en.subtitle).toContain('no score');
    expect(i18n.ar.subtitle).toContain('بلا درجة');
    expect(i18n.en.clinical_body).toContain('No approved');
    expect(i18n.ar.clinical_body).toContain('لا يوجد نموذج معتمد');
  });

  it('keeps the Arabic title and canonical N/A marker', () => {
    expect(i18n.ar.title).toBe('حاسبة الإجهاد التأكسدي');
    expect(i18n.en.not_available).toBe('NOT_AVAILABLE');
    expect(i18n.ar.not_available).toBe('NOT_AVAILABLE');
  });
});
