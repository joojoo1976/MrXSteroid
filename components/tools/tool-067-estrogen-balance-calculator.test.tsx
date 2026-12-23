import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool067 from './tool-067-estrogen-balance-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool067 />, locale, 'metric'));

const typeT = (value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: /Total testosterone|التستوستيرون الكلي/ }), {
    target: { value },
  });
const typeE2 = (value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: /Estradiol|الإستراديول/ }), {
    target: { value },
  });

describe('tool-067 descriptive UI', () => {
  it('starts EMPTY with blank fields, no 600/30 defaults and no result', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect((screen.getByRole('textbox', { name: /^Total testosterone$/ }) as HTMLInputElement).value).toBe('');
    expect((screen.getByRole('textbox', { name: /^Estradiol \(E2\)$/ }) as HTMLInputElement).value).toBe('');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.querySelector('[data-r6-quotient]')).toBeNull();
  });

  it('shows PARTIAL until both measurements are present', async () => {
    renderTool();
    typeT('600');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).toContain('Enter both measurements');
  });

  it('shows INVALID with a localized error for malformed input', async () => {
    renderTool();
    typeE2('30');
    typeT('-1');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('digits only');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
  });

  it('shows FULL with the same-unit quotient and no clinical outputs', async () => {
    renderTool();
    typeT('600');
    typeE2('30');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="quotient"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-t="600"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-e2="30"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-t-pg="6000"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-quotient="200"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-balance="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-optimal="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-estrogen="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-androgen="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-warnings="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-reference="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-confidence="NOT_ASSESSED"]')).not.toBeNull();
    expect(document.body.textContent).toContain('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-warnings]')?.getAttribute('data-r6-warnings')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-optimal]')?.getAttribute('data-r6-optimal')).toBe('NOT_AVAILABLE');
    expect(document.body.textContent).not.toContain('Estrogen Dominance');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders exactly 12 GENIUS boxes and marks CORE-5 as 2,3,7,9,12', async () => {
    renderTool();
    typeT('600');
    typeE2('30');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelector('[data-r6-box="2"]')?.getAttribute('data-core')).toBe('c1');
    expect(document.querySelector('[data-r6-box="3"]')?.getAttribute('data-core')).toBe('c2');
    expect(document.querySelector('[data-r6-box="7"]')?.getAttribute('data-core')).toBe('c3');
    expect(document.querySelector('[data-r6-box="9"]')?.getAttribute('data-core')).toBe('c4');
    expect(document.querySelector('[data-r6-box="12"]')?.getAttribute('data-core')).toBe('c5');
    expect(document.querySelector('[data-r6-box="1"]')?.getAttribute('data-core')).toBeNull();
    expect(document.querySelector('[data-r6-box="8"]')?.textContent).toContain('Estrogen Sensitivity Manager');
    expect(document.querySelector('[data-r6-box="8"]')?.textContent).toContain('Gynecomastia Tracker');
  });

  it('keeps export disabled until both measurements are valid', async () => {
    renderTool();
    const button = screen.getAllByRole('button', { name: 'Export local CSV' })[0];
    expect((button as HTMLButtonElement).disabled).toBe(true);
    typeT('600');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(true);
    typeE2('30');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it('recomputes only the same arithmetic for a hypothetical total T', async () => {
    renderTool();
    typeT('600');
    typeE2('30');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    fireEvent.change(screen.getByRole('textbox', { name: /Hypothetical total testosterone/i }), {
      target: { value: '500' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-whatif-result="true"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-whatif-result="true"]')?.textContent).toContain('166.67');
    expect(document.body.textContent).not.toContain('predicts');
  });

  it('does not read or write browser storage', async () => {
    const localGet = vi.spyOn(Storage.prototype, 'getItem');
    const localSet = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    typeT('600');
    typeE2('30');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(localGet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
  });

  it('renders Arabic RTL, accepts Arabic-Indic digits and translates the precision error', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'حاسبة التوازن الإستروجيني' })).toBeTruthy();
    typeT('٦٠٠');
    typeE2('٣٠');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-quotient="200"]')).not.toBeNull();
    typeE2('30.123');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('منزلتين عشريتين');
    expect(document.body.textContent).not.toContain('Estrogen Balance Calculator');
  });
});
