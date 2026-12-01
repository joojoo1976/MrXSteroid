import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import dictionary from '@/i18n/tool-058-androgenic-balance-calculator.json';
import { TOOL_058_CROSS_TOOL_LINKS, TOOL_058_FIELD_CONTRACT } from '@/lib/tools/r6/tool-058-androgenic-balance-calculator-contract';

const en = dictionary.en as Record<string, string>;
const ar = dictionary.ar as Record<string, string>;
const read = (relative: string) => readFileSync(resolve(process.cwd(), relative), 'utf8');

const SOURCES = [
  'components/tools/tool-058-androgenic-balance-calculator.tsx',
  'components/tools/tool-058-androgenic-balance-calculator.genius.tsx',
];

describe('tool-058 bilingual dictionary', () => {
  it('has the same non-empty key set in English and Arabic', () => {
    const enKeys = Object.keys(en).sort();
    expect(enKeys.length).toBeGreaterThan(130);
    expect(Object.keys(ar).sort()).toEqual(enKeys);
    for (const key of enKeys) {
      expect(en[key]?.trim().length, key).toBeGreaterThan(0);
      expect(ar[key]?.trim().length, key).toBeGreaterThan(0);
    }
  });

  it('translates the Arabic surface instead of copying English', () => {
    for (const key of ['tool_name', 'field_testosterone', 'state_empty_body', 'box_7_body', 'capability_cannot']) {
      expect(ar[key]).not.toBe(en[key]);
      expect(ar[key]).toMatch(/[\u0600-\u06FF]/);
    }
    expect(ar.tool_name).toBe('حاسبة التوازن الأندروجيني');
    expect(en.tool_name).toBe('Androgenic Balance Calculator');
  });

  it('keeps the English surface free of Arabic characters', () => {
    for (const [key, value] of Object.entries(en)) {
      expect(value, key).not.toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('resolves every field, cross-tool and box key', () => {
    for (const field of TOOL_058_FIELD_CONTRACT) {
      for (const key of [field.labelKey, field.helpKey, field.sliderReasonKey]) {
        expect(en[key], key).toBeTruthy();
        expect(ar[key], key).toBeTruthy();
      }
    }
    for (const link of TOOL_058_CROSS_TOOL_LINKS) {
      for (const key of [link.labelKey, link.reasonKey]) {
        expect(en[key], key).toBeTruthy();
        expect(ar[key], key).toBeTruthy();
      }
    }
    for (let n = 1; n <= 12; n += 1) {
      expect(en[`box_${n}_title`], `box ${n}`).toBeTruthy();
      expect(en[`box_${n}_body`], `box ${n}`).toBeTruthy();
      expect(ar[`box_${n}_title`], `box ${n}`).toBeTruthy();
    }
  });

  it('resolves every static t.<key> lookup used by the two components', () => {
    const keys = new Set(Object.keys(en));
    for (const file of SOURCES) {
      const source = read(file);
      const literals = [...source.matchAll(/\bt\.([a-z0-9_]+)/g)].map((match) => match[1]);
      for (const key of literals) expect(keys.has(key as string), `${file} -> ${key}`).toBe(true);
    }
  });

  it('contains no approved clinical band or reference label', () => {
    const text = Object.values(en).join(' ').toLowerCase();
    expect(text).not.toContain('dht-low');
    expect(text).not.toContain('androgenic-dominant');
    expect(text).not.toContain('e2-dominant');
    expect(text).not.toContain('10–25');
    expect(text).not.toContain('0.2–0.6');
    expect(text).toContain('d-c4');
  });
});