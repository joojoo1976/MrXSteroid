import { describe, expect, it } from 'vitest';
import en from '@/i18n/tool-061-hair-loss-tracker.json';
import ar from '@/i18n/tool-061-hair-loss-tracker.json';

describe('tool-061 i18n parity', () => {
  it('has the same complete key set in English and Arabic', () => {
    const enKeys = Object.keys(en.en).sort();
    const arKeys = Object.keys(ar.ar).sort();
    expect(enKeys).toEqual(arKeys);
    expect(enKeys.length).toBeGreaterThanOrEqual(137);
    for (const key of enKeys) {
      expect(String((en.en as Record<string, string>)[key]).trim().length).toBeGreaterThan(0);
      expect(String((ar.ar as Record<string, string>)[key]).trim().length).toBeGreaterThan(0);
    }
  });

  it('uses the exact registry titles and no stale DHT framing', () => {
    expect(en.en.tool_name).toBe('Hair Loss Tracker');
    expect(ar.ar.tool_name).toBe('متتبع تساقط الشعر');
    expect(JSON.stringify(en)).not.toContain('DHT-linked');
    expect(JSON.stringify(ar)).not.toContain('DHT-linked');
    expect(ar.ar.dht_na_reason).toContain('لا يوجد إدخال DHT');
    expect(ar.ar.subtitle).not.toMatch(/Hair Loss|Tracker/i);
  });

  it('states temporary, no-storage and unavailable-history limits in both locales', () => {
    expect(ar.ar.history_na).toContain('W18');
    expect(en.en.history_na).toContain('W18');
    expect(ar.ar.privacy_note).toContain('لا شيء يُحفظ');
    expect(en.en.privacy_note).toContain('Nothing is saved');
    expect(ar.ar.value_not_available).toBe('غير متاح');
    expect(en.en.value_not_available).toBe('NOT AVAILABLE');
  });
});
