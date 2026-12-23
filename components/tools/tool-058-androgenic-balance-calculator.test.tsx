import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';

const hoisted = vi.hoisted(() => ({
  runSpy: vi.fn(),
  actual: {
    fn: null as
      | null
      | (typeof import('@/lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline'))['runAndrogenicBalance'],
  },
}));

vi.mock('@/lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline', async (importOriginal) => {
  const actual = await importOriginal<
    typeof import('@/lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline')
  >();
  hoisted.actual.fn = actual.runAndrogenicBalance;
  hoisted.runSpy.mockImplementation(actual.runAndrogenicBalance);
  return { ...actual, runAndrogenicBalance: hoisted.runSpy };
});

import Tool058 from './tool-058-androgenic-balance-calculator';

const runSpy = hoisted.runSpy;

beforeEach(() => {
  window.localStorage.clear();
  runSpy.mockReset();
  runSpy.mockImplementation((input, options) => {
    if (!hoisted.actual.fn) throw new Error('the real pipeline was not captured');
    return hoisted.actual.fn(input, options);
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderTool(locale: 'ar' | 'en' = 'en') {
  return render(withToolPreferences(<Tool058 />, locale, 'metric'));
}

function field(name: string): HTMLInputElement {
  const element = document.querySelector(`[data-r6-field="${name}"]`);
  if (!(element instanceof HTMLInputElement)) throw new Error(`missing field ${name}`);
  return element;
}

function action(name: string): HTMLElement {
  const element = document.querySelector(`[data-r6-action="${name}"]`);
  if (!(element instanceof HTMLElement)) throw new Error(`missing action ${name}`);
  return element;
}

function fillAll(values: Partial<Record<'dhtNgDl' | 'testosteroneNgDl' | 'estradiolPgMl', string>> = {}) {
  fireEvent.change(field('dhtNgDl'), { target: { value: values.dhtNgDl ?? '60' } });
  fireEvent.change(field('testosteroneNgDl'), { target: { value: values.testosteroneNgDl ?? '800' } });
  fireEvent.change(field('estradiolPgMl'), { target: { value: values.estradiolPgMl ?? '35' } });
}

async function waitForState(state: string) {
  await waitFor(() => expect(document.querySelector(`[data-r6-state="${state}"]`)).not.toBeNull());
}

describe('Tool 058 androgenic balance — five states', () => {
  it('starts EMPTY with three blank fields and no result', () => {
    renderTool();
    expect(field('dhtNgDl').value).toBe('');
    expect(field('testosteroneNgDl').value).toBe('');
    expect(field('estradiolPgMl').value).toBe('');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('stays PARTIAL with an explicit count and no ratio', async () => {
    renderTool();
    fillAll({ estradiolPgMl: '' });
    await waitForState('PARTIAL');
    expect(screen.getByRole('status').textContent).toContain('2/3');
    expect(runSpy).not.toHaveBeenCalled();
    fireEvent.change(field('estradiolPgMl'), { target: { value: '35' } });
    await waitForState('FULL');
    expect(runSpy).toHaveBeenCalled();
    expect(runSpy.mock.calls[0]?.[0]).toEqual({
      dht_ng_dl: 60,
      testosterone_ng_dl: 800,
      estradiol_pg_ml: 35,
    });
  });

  it('computes both ratios and marks clinical assessment NOT_AVAILABLE', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const summary = document.querySelector('[data-r6-summary="full"]');
    expect(summary?.textContent).toContain('7.5%');
    expect(summary?.textContent).toContain('0.44%');
    expect(summary?.textContent).toContain('Clinical assessment');
    expect(summary?.textContent).toContain('Unavailable: pending an approved clinical source');
    expect(summary?.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(runSpy.mock.calls[0]?.[0]).toEqual({
      dht_ng_dl: 60,
      testosterone_ng_dl: 800,
      estradiol_pg_ml: 35,
    });
  });

  it('mounts the deterministic audit on the same pipeline output', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('shows no low/normal/balanced/high band and no reference number', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const text = (document.body.textContent ?? '').toLowerCase();
    expect(text).not.toContain('androgenic-dominant');
    expect(text).not.toContain('dht-low');
    expect(text).not.toContain('e2-dominant');
    expect(text).not.toContain('low-e2-context');
    expect(text).not.toContain('10–25');
    expect(text).not.toContain('0.2–0.6');
  });

  it('marks an out-of-range value INVALID, flags the field and produces no result', async () => {
    renderTool();
    fillAll({ dhtNgDl: '600' });
    await waitForState('INVALID');
    expect(field('dhtNgDl').getAttribute('aria-invalid')).toBe('true');
    expect(document.querySelector('[data-r6-error="dhtNgDl"]')?.textContent).toContain('outside');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('clears back to EMPTY and discards the result', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    fireEvent.click(action('clear'));
    await waitForState('EMPTY');
    expect(field('dhtNgDl').value).toBe('');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
  });

  it('never reads or writes a browser store', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const getItem = vi.spyOn(Storage.prototype, 'getItem');
    renderTool();
    fillAll();
    await waitForState('FULL');
    fireEvent.click(action('clear'));
    expect(setItem).not.toHaveBeenCalled();
    expect(getItem).not.toHaveBeenCalled();
    expect(window.localStorage.length).toBe(0);
    expect(document.querySelector('[data-r6-persistence="none"]')).not.toBeNull();
  });

  it('maps a rejected pipeline to DEGRADED without showing a number', async () => {
    runSpy.mockReturnValue({ ok: false, error: new Error('guard failed') });
    renderTool();
    fillAll();
    await waitForState('DEGRADED');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
  });
});

describe('Tool 058 androgenic balance — bilingual and accessible surface', () => {
  it('renders Arabic RTL with the Arabic name and clinical marker', async () => {
    renderTool('ar');
    const section = document.querySelector('[data-r6-tool="tool-058-androgenic-balance-calculator"]');
    expect(section?.getAttribute('dir')).toBe('rtl');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('حاسبة التوازن الأندروجيني');
    fillAll();
    await waitForState('FULL');
    expect(document.querySelector('[data-r6-summary="full"]')?.textContent).toContain('غير متاح');
  });

  it('provides an accessible description for every input', () => {
    renderTool();
    for (const name of ['dhtNgDl', 'testosteroneNgDl', 'estradiolPgMl']) {
      const describedBy = field(name).getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      expect(document.getElementById(describedBy as string)).not.toBeNull();
    }
  });
});