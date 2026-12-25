import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';

const hoisted = vi.hoisted(() => ({
  runSpy: vi.fn(),
  actual: {
    fn: null as
      | null
      | (typeof import('@/lib/tools/r6/tool-056-mini-pct-calculator-pipeline'))['runMiniPct'],
  },
}));

vi.mock('@/lib/tools/r6/tool-056-mini-pct-calculator-pipeline', async (importOriginal) => {
  const actual = await importOriginal<
    typeof import('@/lib/tools/r6/tool-056-mini-pct-calculator-pipeline')
  >();
  hoisted.actual.fn = actual.runMiniPct;
  hoisted.runSpy.mockImplementation(actual.runMiniPct);
  return { ...actual, runMiniPct: hoisted.runSpy };
});

import Tool056 from './tool-056-mini-pct-calculator';

const runSpy = hoisted.runSpy;

beforeEach(() => {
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
  return render(withToolPreferences(<Tool056 />, locale, 'metric'));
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

function fillAll(values: Partial<Record<string, string>> = {}) {
  fireEvent.change(field('lastDoseDate'), { target: { value: values.lastDoseDate ?? '2026-01-01' } });
  fireEvent.change(field('statedIntervalDays'), {
    target: { value: values.statedIntervalDays ?? '28' },
  });
  fireEvent.change(field('statedDurationDays'), {
    target: { value: values.statedDurationDays ?? '28' },
  });
}

async function waitForState(state: string) {
  await waitFor(() => expect(document.querySelector(`[data-r6-state="${state}"]`)).not.toBeNull());
}

function box(n: number): HTMLElement {
  const element = document.querySelector(`[data-r6-box="${n}"]`);
  if (!(element instanceof HTMLElement)) throw new Error(`missing box ${n}`);
  return element;
}

describe('Tool 056 mini PCT timeline — states and arithmetic', () => {
  it('starts EMPTY with no fabricated date, interval or duration', async () => {
    renderTool();
    await waitForState('EMPTY');
    expect(field('lastDoseDate').value).toBe('');
    expect(field('statedIntervalDays').value).toBe('');
    expect(field('statedDurationDays').value).toBe('');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('keeps a blank numeric field unanswered instead of showing 0', async () => {
    renderTool();
    fireEvent.change(field('statedIntervalDays'), { target: { value: '28' } });
    fireEvent.change(field('statedIntervalDays'), { target: { value: '' } });
    expect(field('statedIntervalDays').value).toBe('');
    await waitForState('EMPTY');
  });

  it('remains PARTIAL until all three values are supplied', async () => {
    renderTool();
    fillAll({ statedDurationDays: '' });
    await waitForState('PARTIAL');
    expect(screen.getByRole('status').textContent).toContain('2 of 3');
    expect(runSpy).not.toHaveBeenCalled();
    fireEvent.change(field('statedDurationDays'), { target: { value: '28' } });
    await waitForState('FULL');
  });

  it('calculates descriptive dates on a complete valid input', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const summary = document.querySelector('[data-r6-summary="full"]');
    expect(summary?.textContent).toContain('2026-01-29');
    expect(summary?.textContent).toContain('2026-02-26');
    expect(summary?.textContent).toContain('56');
    expect(summary?.textContent).toContain('Clinical assessment: NOT_AVAILABLE');
    expect(document.body.textContent).toContain('not a recommended course length');
  });

  it('marks an out-of-range date year INVALID with field feedback and no result', async () => {
    renderTool();
    fillAll({ lastDoseDate: '9999-01-01' });
    await waitForState('INVALID');
    expect(field('lastDoseDate').getAttribute('aria-invalid')).toBe('true');
    expect(field('lastDoseDate').getAttribute('aria-describedby')).toContain('error');
    expect(screen.getAllByRole('alert').map((node) => node.textContent).join(' ')).toContain(
      'real calendar date',
    );
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('marks a fractional day count INVALID without calculating', async () => {
    renderTool();
    fillAll({ statedIntervalDays: '3.5' });
    await waitForState('INVALID');
    expect(field('statedIntervalDays').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getAllByRole('alert').map((node) => node.textContent).join(' ')).toContain(
      'whole number',
    );
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('marks an out-of-range day count INVALID without calculating', async () => {
    renderTool();
    fillAll({ statedDurationDays: '366' });
    await waitForState('INVALID');
    expect(field('statedDurationDays').getAttribute('aria-invalid')).toBe('true');
    expect(screen.getAllByRole('alert').map((node) => node.textContent).join(' ')).toContain(
      'outside the accepted range',
    );
    expect(runSpy).not.toHaveBeenCalled();
  });

  it('clears all values back to EMPTY', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    fireEvent.click(action('clear'));
    await waitForState('EMPTY');
    expect(field('lastDoseDate').value).toBe('');
    expect(field('statedIntervalDays').value).toBe('');
    expect(field('statedDurationDays').value).toBe('');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
  });

  it('mounts the deterministic audit on the same pipeline output', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('shows DEGRADED when the guarded pipeline fails', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    runSpy.mockImplementation(() => ({ ok: false, error: new Error('envelope guard failed') }));
    fireEvent.change(field('statedIntervalDays'), { target: { value: '29' } });
    await waitForState('DEGRADED');
    expect(document.body.textContent).toContain('validation guard rejected');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
  });

  it('debounces the result engine: no pipeline call inside 120 ms, exactly one after', async () => {
    vi.useFakeTimers();
    try {
      renderTool();
      fillAll();
      expect(runSpy).not.toHaveBeenCalled();
      await act(async () => {
        vi.advanceTimersByTime(119);
      });
      expect(runSpy).not.toHaveBeenCalled();
      await act(async () => {
        vi.advanceTimersByTime(1);
      });
      expect(runSpy).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('hides the previous result while a new value is settling', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    fireEvent.change(field('statedIntervalDays'), { target: { value: '29' } });
    await waitForState('PARTIAL');
    expect(document.querySelector('[data-r6-summary="full"]')).toBeNull();
    await waitForState('FULL');
    expect(document.querySelector('[data-r6-summary="full"]')?.textContent).toContain('2026-01-30');
  });
});

describe('Tool 056 mini PCT timeline — safety, GENIUS and privacy', () => {
  it('renders twelve boxes in order and keeps the CORE-5 compact set', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    expect(
      Array.from(document.querySelectorAll('[data-r6-box]')).map((element) =>
        element.getAttribute('data-r6-box'),
      ),
    ).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']);
    const fullC1 = box(2).textContent;
    fireEvent.click(screen.getByRole('button', { name: 'Compact' }));
    await waitFor(() => expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(5));
    expect(
      Array.from(document.querySelectorAll('[data-r6-box]')).map((element) =>
        element.getAttribute('data-r6-box'),
      ),
    ).toEqual(['2', '3', '7', '9', '12']);
    expect(box(2).textContent).toBe(fullC1);
  });

  it('suppresses the historical washout, duration, band and warning codes', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const body = document.body.textContent ?? '';
    expect(body).not.toContain('window-open');
    expect(body).not.toContain('window-pending');
    expect(body).not.toContain('long_cycle_extended_washout');
    expect(body).not.toContain('medical_supervision_required');
    expect(body).not.toContain('washout_days');
    expect(body).not.toContain('Suggested PCT duration');
    expect(body).toContain('PENDING SPECIALIST APPROVAL');
    expect(box(7).textContent).toContain('No PCT start');
    expect(box(7).textContent).toContain('No medication');
  });

  it('shows no approved source pack, no history and the seven-part capability contract', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    expect(box(5).textContent).toContain('NOT_AVAILABLE');
    expect(box(6).textContent).toContain('NOT_AVAILABLE');
    expect(box(9).textContent).toContain('No approved source pack');
    expect(box(9).querySelectorAll('a')).toHaveLength(0);
    expect(box(11).textContent).toContain('W18 pending');
    for (const part of ['Can:', 'Cannot:', 'Sources:', 'Why:', 'Cost:', 'Stop:', 'Restore:']) {
      expect(box(12).textContent).toContain(part);
    }
  });

  it('does not write to Local Storage, Session Storage or the network', async () => {
    const localSet = vi.spyOn(window.localStorage, 'setItem');
    const sessionSet = vi.spyOn(window.sessionStorage, 'setItem');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(''));
    renderTool();
    fillAll();
    await waitForState('FULL');
    fireEvent.change(field('statedIntervalDays'), { target: { value: '29' } });
    expect(localSet).not.toHaveBeenCalled();
    expect(sessionSet).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.querySelector('[data-r6-persistence="none"]')).not.toBeNull();
  });

  it('localizes Arabic, keeps RTL and never shows a protocol recommendation', async () => {
    renderTool('ar');
    await waitForState('EMPTY');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    fillAll();
    await waitForState('FULL');
    const body = document.body.textContent ?? '';
    expect(body).toContain('التقييم السريري: غير متاح');
    expect(body).toContain('لا يُوصى ببداية PCT');
    expect(body).not.toContain('window-open');
    expect(body).not.toContain('Suggested PCT duration');
    expect(box(8).textContent).toContain('مخطط PCT المتقدم');
    expect(box(8).textContent).not.toContain('valid only when both tools');
  });

  it('builds the CSV in the browser only, with CRLF rows and no protocol claim', async () => {
    const createObjectURL = vi.fn(() => 'blob:tool-056');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    renderTool();
    await waitForState('EMPTY');
    expect(action('export')).toBeDisabled();

    fillAll();
    await waitForState('FULL');
    const button = action('export');
    expect(button).not.toBeDisabled();
    fireEvent.click(button);
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as unknown as Blob;
    const text = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blob);
    });
    expect(text).toContain('\r\n');
    expect(text).toContain('last_dose_date,2026-01-01');
    expect(text).toContain('interval_end_date,2026-01-29');
    expect(text).toContain('clinical_assessment,NOT_AVAILABLE');
    expect(text).not.toContain('washout');
    expect(text).not.toContain('band');
    expect(click).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:tool-056');
  });
});
