import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';

const hoisted = vi.hoisted(() => ({
  runSpy: vi.fn(),
  actual: {
    fn: null as
      | null
      | (typeof import('@/lib/tools/r6/tool-057-free-testosterone-manager-pipeline'))['runFreeTestosterone'],
  },
}));

vi.mock('@/lib/tools/r6/tool-057-free-testosterone-manager-pipeline', async (importOriginal) => {
  const actual = await importOriginal<
    typeof import('@/lib/tools/r6/tool-057-free-testosterone-manager-pipeline')
  >();
  hoisted.actual.fn = actual.runFreeTestosterone;
  hoisted.runSpy.mockImplementation(actual.runFreeTestosterone);
  return { ...actual, runFreeTestosterone: hoisted.runSpy };
});

import Tool057 from './tool-057-free-testosterone-manager';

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
  return render(withToolPreferences(<Tool057 />, locale, 'metric'));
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

function fillAll(values: Partial<Record<'totalTestNgDl' | 'shbgNmolL' | 'albuminGDl', string>> = {}) {
  fireEvent.change(field('totalTestNgDl'), { target: { value: values.totalTestNgDl ?? '500' } });
  fireEvent.change(field('shbgNmolL'), { target: { value: values.shbgNmolL ?? '30' } });
  fireEvent.change(field('albuminGDl'), { target: { value: values.albuminGDl ?? '4.2' } });
}

async function waitForState(state: string) {
  await waitFor(() => expect(document.querySelector(`[data-r6-state="${state}"]`)).not.toBeNull());
}

describe('Tool 057 free testosterone manager — states', () => {
  it('starts EMPTY with no fabricated value and no result', () => {
    renderTool();
    expect(field('totalTestNgDl').value).toBe('');
    expect(field('shbgNmolL').value).toBe('');
    expect(field('albuminGDl').value).toBe('');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('keeps a blank field unanswered instead of turning it into zero', async () => {
    renderTool();
    fireEvent.change(field('albuminGDl'), { target: { value: '4.2' } });
    fireEvent.change(field('albuminGDl'), { target: { value: '' } });
    expect(field('albuminGDl').value).toBe('');
    await waitForState('EMPTY');
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('stays PARTIAL with an explicit count until all three values are supplied', async () => {
    renderTool();
    fillAll({ albuminGDl: '' });
    await waitForState('PARTIAL');
    expect(screen.getByRole('status').textContent).toContain('2 of 3');
    expect(runSpy).not.toHaveBeenCalled();
    fireEvent.change(field('albuminGDl'), { target: { value: '4.2' } });
    await waitForState('FULL');
    expect(runSpy).toHaveBeenCalledTimes(1);
  });

  it('computes the published estimate on a complete input and labels it as calculated', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const summary = document.querySelector('[data-r6-summary="full"]');
    expect(summary?.textContent).toContain('112.4');
    expect(summary?.textContent).toContain('2.25');
    expect(summary?.textContent).toContain('Clinical assessment: NOT_AVAILABLE');
    expect(summary?.textContent).toContain('not a measured free-testosterone result');
    const passed = runSpy.mock.calls[0]?.[0];
    expect(passed).toEqual({ total_test_ng_dl: 500, shbg_nmol_l: 30, albumin_g_dl: 4.2 });
  });

  it('mounts the deterministic audit on the same pipeline output', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('shows no low/normal/high band anywhere in the rendered page', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const text = document.body.textContent?.toLowerCase() ?? '';
    expect(text).not.toContain('low free fraction');
    expect(text).not.toContain('normal free fraction');
    expect(text).not.toContain('high free fraction');
    expect(document.querySelector('[data-r6-summary="full"]')?.textContent).not.toContain('15-50');
    expect(text).toContain('unapproved and suppressed');
  });

  it('marks an out-of-range value INVALID, flags the field and shows no result', async () => {
    renderTool();
    fillAll({ totalTestNgDl: '5000' });
    await waitForState('INVALID');
    expect(field('totalTestNgDl').getAttribute('aria-invalid')).toBe('true');
    expect(document.body.textContent).toContain('outside the accepted range');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('clears back to EMPTY and discards the result', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    fireEvent.click(action('clear'));
    await waitForState('EMPTY');
    expect(field('totalTestNgDl').value).toBe('');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
  });

  it('never writes to Local Storage or any browser store', async () => {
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

  it('maps a rejected pipeline result to DEGRADED instead of showing a number', async () => {
    runSpy.mockReturnValue({ ok: false, error: new Error('guard failed') });
    renderTool();
    fillAll();
    await waitForState('DEGRADED');
    expect(screen.getByRole('alert').textContent).toContain('A validation guard rejected the result');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
  });
});

describe('Tool 057 free testosterone manager — bilingual surface', () => {
  it('renders Arabic RTL with the Arabic tool name, state and clinical marker', async () => {
    renderTool('ar');
    const section = document.querySelector('[data-r6-tool="tool-057-free-testosterone-manager"]');
    expect(section?.getAttribute('dir')).toBe('rtl');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('مدير التستوستيرون الحر');
    expect(section?.textContent).toContain('الحالة: فارغ');
    fillAll();
    await waitForState('FULL');
    expect(document.querySelector('[data-r6-summary="full"]')?.textContent).toContain(
      'التقييم السريري: غير متاح',
    );
  });

  it('keeps the calculated number LTR inside the Arabic surface', async () => {
    renderTool('ar');
    fillAll();
    await waitForState('FULL');
    const numbers = Array.from(document.querySelectorAll('[data-r6-summary="full"] [dir="ltr"]'));
    expect(numbers.length).toBeGreaterThan(0);
    expect(numbers[0]?.textContent).toContain('112.4');
  });

  it('provides an accessible cause for every input', () => {
    renderTool();
    for (const name of ['totalTestNgDl', 'shbgNmolL', 'albuminGDl']) {
      const describedBy = field(name).getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      expect(document.getElementById(describedBy as string)).not.toBeNull();
    }
  });
});
