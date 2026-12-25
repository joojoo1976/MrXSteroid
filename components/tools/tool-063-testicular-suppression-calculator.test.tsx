import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool063 from './tool-063-testicular-suppression-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool063 />, locale, 'metric'));

const weeksBox = (name = /Weeks on cycle/i) => screen.getByRole('textbox', { name });

describe('tool-063 descriptive UI', () => {
  it('starts EMPTY with a blank week field, not a 12-week default', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect((weeksBox() as HTMLInputElement).value).toBe('');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).not.toContain('2.8');
  });

  it('shows PARTIAL when a label is selected without weeks', async () => {
    renderTool();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'severe' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).toContain('Partial entry');
  });

  it('shows INVALID and a localized error for a fractional week', async () => {
    renderTool();
    fireEvent.change(weeksBox(), { target: { value: '12.5' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(weeksBox().getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('Fractions of a week are not accepted');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
  });

  it('shows FULL with 2.8 months, one block and explicit unavailable clinical fields', async () => {
    renderTool();
    fireEvent.change(weeksBox(), { target: { value: '12' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="timeline"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-weeks="12"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-months="2.8"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-blocks="1"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-reference="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-confidence="NOT_ASSESSED"]')).not.toBeNull();
    expect(document.body.textContent).toContain('NOT AVAILABLE');
    expect(document.body.textContent).not.toContain('40%');
    expect(document.body.textContent).not.toContain('95%');
    expect(document.body.textContent).not.toContain('6 months');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders exactly 12 GENIUS boxes and marks CORE-5 as 2,3,7,9,12', async () => {
    renderTool();
    fireEvent.change(weeksBox(), { target: { value: '12' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelector('[data-r6-box="2"]')?.getAttribute('data-core')).toBe('c1');
    expect(document.querySelector('[data-r6-box="3"]')?.getAttribute('data-core')).toBe('c2');
    expect(document.querySelector('[data-r6-box="7"]')?.getAttribute('data-core')).toBe('c3');
    expect(document.querySelector('[data-r6-box="9"]')?.getAttribute('data-core')).toBe('c4');
    expect(document.querySelector('[data-r6-box="12"]')?.getAttribute('data-core')).toBe('c5');
    expect(document.querySelector('[data-r6-box="1"]')?.getAttribute('data-core')).toBeNull();
  });

  it('keeps the export disabled until a valid entry, with no defaults', async () => {
    renderTool();
    const button = screen.getByRole('button', { name: 'Export descriptive CSV' });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(weeksBox(), { target: { value: '12' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it('does not read or write browser storage', async () => {
    const localGet = vi.spyOn(Storage.prototype, 'getItem');
    const localSet = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    fireEvent.change(weeksBox(), { target: { value: '12' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(localGet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
  });

  it('renders Arabic RTL, accepts Arabic-Indic digits and translates the error', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'حاسبة قمع الخصية' })).toBeTruthy();
    const arabicWeeks = weeksBox('أسابيع الدورة');
    fireEvent.change(arabicWeeks, { target: { value: '١٢' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-months="2.8"]')).not.toBeNull();
    fireEvent.change(arabicWeeks, { target: { value: '12.5' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('لا تُقبل كسور الأسبوع');
    expect(document.body.textContent).not.toContain('Testicular Suppression Calculator');
  });
});
