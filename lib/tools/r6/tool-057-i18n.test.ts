import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import en from '@/i18n/tool-057-free-testosterone-manager.json';
import { TOOL_057_FIELD_CONTRACT } from '@/lib/tools/r6/tool-057-free-testosterone-manager-contract';

const dictionary = en as unknown as Record<'en' | 'ar', Record<string, string>>;

const read = (relative: string) => readFileSync(resolve(process.cwd(), relative), 'utf8');

const SOURCES = [
  'components/tools/tool-057-free-testosterone-manager.tsx',
  'components/tools/tool-057-free-testosterone-manager.genius.tsx',
];

describe('tool-057 bilingual dictionary', () => {
  it('has the same non-empty key set in English and Arabic', () => {
    const enKeys = Object.keys(dictionary.en).sort();
    const arKeys = Object.keys(dictionary.ar).sort();
    expect(enKeys.length).toBeGreaterThan(120);
    expect(arKeys).toEqual(enKeys);
    for (const key of enKeys) {
      expect(dictionary.en[key]?.trim().length, key).toBeGreaterThan(0);
      expect(dictionary.ar[key]?.trim().length, key).toBeGreaterThan(0);
    }
  });

  it('translates the Arabic prose instead of copying English', () => {
    for (const key of ['tool_name', 'scope_note', 'box3_title', 'box7_urgent', 'capability_cannot']) {
      expect(dictionary.ar[key]).not.toBe(dictionary.en[key]);
      expect(dictionary.ar[key]).toMatch(/[\u0600-\u06FF]/);
    }
    expect(dictionary.ar.tool_name).toBe('مدير التستوستيرون الحر');
    expect(dictionary.en.tool_name).toBe('Free Testosterone Manager');
  });

  it('keeps the English surface free of Arabic characters', () => {
    for (const [key, value] of Object.entries(dictionary.en)) {
      expect(value, key).not.toMatch(/[\u0600-\u06FF]/);
    }
  });

  it('resolves every static t.<key> lookup used by the two components', () => {
    const keys = new Set(Object.keys(dictionary.en));
    for (const file of SOURCES) {
      const source = read(file);
      const literals = [...source.matchAll(/\bt\.([a-z0-9_]+)/g)].map((match) => match[1]);
      expect(literals.length, file).toBeGreaterThan(10);
      for (const key of literals) {
        expect(keys.has(key as string), `${file} -> ${key}`).toBe(true);
      }
    }
  });

  it('resolves every label and help key declared by the field contract', () => {
    for (const field of TOOL_057_FIELD_CONTRACT) {
      expect(dictionary.en[field.labelKey]).toBeTruthy();
      expect(dictionary.ar[field.labelKey]).toBeTruthy();
      expect(dictionary.en[field.helpKey]).toBeTruthy();
      expect(dictionary.ar[field.helpKey]).toBeTruthy();
      expect(dictionary.en[field.sliderReasonKey]).toBeTruthy();
    }
  });

  it('contains no unapproved band or reference-range label', () => {
    const text = Object.values(dictionary.en).join(' ').toLowerCase();
    expect(text).not.toContain('normal free fraction');
    expect(text).not.toContain('low free fraction');
    expect(text).not.toContain('high free fraction');
    expect(text).toContain('unapproved and suppressed');
  });

  it('states the exact conversion constant used by the engine', () => {
    expect(dictionary.en.box3_constants).toContain('0.0346717');
    expect(dictionary.ar.box3_constants).toContain('0.0346717');
    expect(dictionary.en.box3_constants).toContain('288.42');
    expect(dictionary.ar.box3_constants).toContain('288.42');
  });
});
