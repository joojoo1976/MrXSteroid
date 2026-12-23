import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool061 from './tool-061-hair-loss-tracker';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool061 />, locale, 'metric'));

const countsBox = () => screen.getByRole('textbox', { name: /Weekly shed counts/i }) as HTMLTextAreaElement;
const stageBox = () => screen.getByRole('combobox', { name: /Norwood stage/i }) as HTMLSelectElement;

const enterCounts = (value: string) => fireEvent.change(countsBox(), { target: { value } });

describe('tool-061 descriptive UI', () => {
  it('starts EMPTY with blank fields and no result', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(countsBox().value).toBe('');
    expect(stageBox().value).toBe('');
    expect(document.querySelector('[data-r6-primary="average"]')).toBeNull();
    expect(document.body.textContent).not.toContain('40, 50, 60');
  });

  it('shows PARTIAL for fewer than three counts without producing a result', async () => {
    renderTool();
    enterCounts('10, 20');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="average"]')).toBeNull();
    expect(document.body.textContent).toContain('At least 3 weekly counts are required.');
  });

  it('shows INVALID, aria-invalid and a localized error for a malformed token', async () => {
    renderTool();
    enterCounts('10, abc, 30');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(countsBox().getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('Use whole numbers only.');
    expect(document.querySelector('[data-r6-primary="average"]')).toBeNull();
  });

  it('shows FULL arithmetic with explicit NOT_AVAILABLE clinical panels', async () => {
    renderTool();
    enterCounts('30, 40, 50');
    fireEvent.change(stageBox(), { target: { value: 'unknown' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="average"]')?.textContent).toContain('40.0');
    expect(document.querySelector('[data-r6-entries]')?.textContent).toBe('3');
    expect(document.querySelector('[data-r6-range]')?.textContent).toBe('30–50');
    expect(document.querySelector('[data-r6-change]')?.textContent).toBe('+20.0');
    expect(document.querySelector('[data-r6-direction]')?.textContent).toBe('Increased');
    expect(document.querySelector('[data-r6-stage-record]')?.textContent).toContain('Not reported');
    expect(document.querySelector('[data-r6-trend="NOT_AVAILABLE"]')?.textContent).toContain('NOT AVAILABLE');
    expect(document.querySelector('[data-r6-stage="NOT_AVAILABLE"]')?.textContent).toContain('NOT AVAILABLE');
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')?.textContent).toContain('NOT AVAILABLE');
    expect(document.querySelector('[data-r6-dht="NOT_AVAILABLE"]')?.textContent).toContain('NOT AVAILABLE');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders all twelve GENIUS boxes and the five CORE marks', async () => {
    renderTool();
    enterCounts('30, 40, 50');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    const core = Array.from(document.querySelectorAll('[data-core]')).map((element) => element.getAttribute('data-core'));
    expect(core).toEqual(['c1', 'c2', 'c3', 'c4', 'c5']);
    expect(document.querySelector('[data-r6-genius="12"]')).not.toBeNull();
  });

  it('computes a transparent what-if without labelling it a forecast', async () => {
    renderTool();
    enterCounts('30, 40, 50');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    const scenario = screen.getByLabelText(/Replace the latest weekly count with/i);
    fireEvent.change(scenario, { target: { value: '60' } });
    await waitFor(() =>
      expect(document.querySelector('[data-r6-whatif-result="true"]')?.textContent).toContain('40.0'),
    );
    expect(document.querySelector('[data-r6-whatif-result="true"]')?.textContent).toContain('43.3');
    expect(document.body.textContent).toContain('not a prediction');
  });

  it('keeps feedback local and states history is NOT_AVAILABLE', async () => {
    renderTool();
    enterCounts('30, 40, 50');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Rating 4' }));
    expect(screen.getByText(/Thanks. The rating is not saved or submitted./)).toBeTruthy();
    expect(document.body.textContent).toContain('History is unavailable in this build.');
    expect(document.body.textContent).toContain('W18 is not approved');
  });

  it('does not render save, draft, dashboard, sync or AI-context controls', async () => {
    renderTool();
    enterCounts('30, 40, 50');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(screen.queryByRole('button', { name: /save|dashboard|sync|draft/i })).toBeNull();
    expect(screen.queryByText(/AI context/i)).toBeNull();
    expect(screen.queryByText(/Save to Bio-Dashboard/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /upload|photo|camera/i })).toBeNull();
  });

  it('exports a local CSV without any network call', async () => {
    const createObjectURL = vi.fn(() => 'blob:tool-061');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, writable: true, value: createObjectURL });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, writable: true, value: revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    try {
      renderTool();
      enterCounts('30, 40, 50');
      await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
      fireEvent.click(screen.getByRole('button', { name: 'Download CSV' }));
      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(click).toHaveBeenCalledTimes(1);
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:tool-061');
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(screen.getByText(/CSV created locally/)).toBeTruthy();
    } finally {
      delete (URL as unknown as Record<string, unknown>).createObjectURL;
      delete (URL as unknown as Record<string, unknown>).revokeObjectURL;
      vi.unstubAllGlobals();
    }
  });

  it('does not touch localStorage or sessionStorage', async () => {
    const localGet = vi.spyOn(Storage.prototype, 'getItem');
    const localSet = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    enterCounts('30, 40, 50');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(localGet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
  });

  it('renders Arabic RTL with translated labels and errors', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'متتبع تساقط الشعر' })).toBeTruthy();
    const arabicCounts = document.querySelector('[data-r6-field="weekly_shed_counts"]') as HTMLTextAreaElement;
    fireEvent.change(arabicCounts, { target: { value: '10, abc, 30' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('استخدم أعداداً صحيحة فقط.');
    expect(document.body.textContent).not.toContain('Hair Loss Tracker');
  });
});
