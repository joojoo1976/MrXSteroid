import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { calculateFreeTestosterone } from '@/lib/tools/engines/tool-057-free-testosterone-manager';
import { runFreeTestosterone, type FreeTestosteroneBuildOptions } from './tool-057-free-testosterone-manager-pipeline';

const read = (relative: string) => readFileSync(resolve(process.cwd(), relative), 'utf8');

const ENGINE = 'lib/tools/engines/tool-057-free-testosterone-manager.ts';
const CONTRACT = 'lib/tools/r6/tool-057-free-testosterone-manager-contract.ts';
const PIPELINE = 'lib/tools/r6/tool-057-free-testosterone-manager-pipeline.ts';
const SCHEMA = 'lib/tools/schemas/tool-057-free-testosterone-manager.ts';
const ADAPTER = 'lib/tools/adapters/tool-057-free-testosterone-manager.ts';
const COMPONENT = 'components/tools/tool-057-free-testosterone-manager.tsx';
const GENIUS = 'components/tools/tool-057-free-testosterone-manager.genius.tsx';

const OPTIONS: FreeTestosteroneBuildOptions = {
  calculatedAt: '2026-11-27T09:30:00.000Z',
  recordedAt: '2026-11-27T09:29:59.000Z',
  locale: 'en',
  unitSystem: 'metric',
  snapshotType: 'submitted_snapshot',
  timezone: 'UTC',
  source: 'manual',
};

describe('tool-057 privacy and purity static audit', () => {
  it('keeps the engine, contract and pipeline free of I/O, time, randomness and storage', () => {
    for (const file of [ENGINE, CONTRACT, PIPELINE]) {
      const source = read(file);
      for (const forbidden of [
        'fetch(',
        'localStorage',
        'sessionStorage',
        'indexedDB',
        'document.cookie',
        'Math.random',
        'Date.now',
        'new Date',
        'XMLHttpRequest',
        'supabase',
        'console.',
      ]) {
        expect(source.includes(forbidden), `${file} contains ${forbidden}`).toBe(false);
      }
    }
  });

  it('never renders a band and never calls the retired estimator', () => {
    expect(read(ENGINE)).not.toMatch(/\bband\b/);
    expect(read(SCHEMA)).not.toMatch(/\bband\b/);
    expect(read(PIPELINE)).not.toMatch(/\bband\b/);
    for (const file of [COMPONENT, GENIUS, ADAPTER]) {
      expect(read(file)).not.toContain('estimateFreeTestosterone');
      expect(read(file)).not.toMatch(/BAND_COLOR|referenceRange|confidence:\s*0\./);
    }
  });

  it('keeps the strict schema strict (no any, passthrough or catch)', () => {
    const source = read(SCHEMA);
    expect(source).not.toContain('z.any()');
    expect(source).not.toContain('passthrough');
    expect(source).not.toContain('.catch(');
    expect(source).not.toContain('z.unknown()');
  });

  it('keeps the UI free of persistence, epoch timestamps and zero coercion', () => {
    for (const file of [COMPONENT, GENIUS]) {
      const source = read(file);
      for (const forbidden of [
        'localStorage',
        'sessionStorage',
        'indexedDB',
        'document.cookie',
        'saveDraft',
        'loadDraft',
        'commitDashboardSnapshot',
        '1970-01-01',
        'fetch(',
        'defaultValue',
      ]) {
        expect(source.includes(forbidden), `${file} contains ${forbidden}`).toBe(false);
      }
      expect(source).not.toMatch(/\?\?\s*0\b/);
      expect(source).not.toMatch(/\|\|\s*0\b/);
    }
    expect(read(COMPONENT)).toContain('data-r6-persistence="none"');
  });

  it('rejects a prototype-polluted payload without polluting Object.prototype', () => {
    const payload = JSON.parse(
      '{"total_test_ng_dl":500,"shbg_nmol_l":30,"albumin_g_dl":4.2,"__proto__":{"polluted":true}}',
    );
    expect(runFreeTestosterone(payload, OPTIONS).ok).toBe(false);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('does not mutate a frozen input', () => {
    const input = Object.freeze({ total_test_ng_dl: 500, shbg_nmol_l: 30, albumin_g_dl: 4.2 });
    const result = calculateFreeTestosterone(input);
    expect(result.free_t_pg_ml_display).toBe(112.4);
    expect(input).toEqual({ total_test_ng_dl: 500, shbg_nmol_l: 30, albumin_g_dl: 4.2 });
  });

  it('returns a JSON-serializable envelope with no NaN or Infinity', () => {
    const outcome = runFreeTestosterone(
      { total_test_ng_dl: 3000, shbg_nmol_l: 5, albumin_g_dl: 3 },
      OPTIONS,
    );
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    const roundTrip = JSON.parse(JSON.stringify(outcome.output));
    expect(roundTrip).toEqual(outcome.output);
    expect(JSON.stringify(outcome.output)).not.toMatch(/NaN|Infinity/);
    expect(outcome.output.result.free_t_pg_ml).toBeLessThan(10000);
  });
});
