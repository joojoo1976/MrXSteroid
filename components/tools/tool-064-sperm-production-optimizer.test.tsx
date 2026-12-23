import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool064 from './tool-064-sperm-production-optimizer';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool064 />, locale, 'metric'));

const monthsBox = (name = /Months since last cycle/i) => screen.getByRole('textbox', { name });

describe('tool-064 descriptive UI', () => {
  it('starts EMPTY with blank month and sleep fields, not a six-month default', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect((monthsBox() as HTMLInputElement).value).toBe('');
    expect((screen.getByRole('textbox', { name: /Self-reported sleep/i }) as HTMLInputElement).value).toBe('');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).not.toContain('26.1');
  });

  it('shows PARTIAL when sleep is entered without months', async () => {
    renderTool();
    fireEvent.change(screen.getByRole('textbox', { name: /Self-reported sleep/i }), { target: { value: '7' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).toContain('Partial entry');
  });

  it('shows INVALID and a localized error for a negative month', async () => {
    renderTool();
    fireEvent.change(monthsBox(), { target: { value: '-1' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(monthsBox().getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('Enter a number using digits only');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
  });

  it('shows FULL with 26.1 weeks, two blocks and explicit unavailable clinical fields', async () => {
    renderTool();
    fireEvent.change(monthsBox(), { target: { value: '6' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="timeline"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-months="6"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-weeks="26.1"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-blocks="2"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-reference="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-confidence="NOT_ASSESSED"]')).not.toBeNull();
    expect(document.body.textContent).toContain('NOT AVAILABLE');
    expect(document.body.textContent).not.toContain('85');
    expect(document.body.textContent).not.toContain('recovered-context');
    expect(document.body.textContent).not.toContain('wait_spermatogenesis');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders exactly 12 GENIUS boxes and marks CORE-5 as 2,3,7,9,12', async () => {
    renderTool();
    fireEvent.change(monthsBox(), { target: { value: '6' } });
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
    fireEvent.change(monthsBox(), { target: { value: '6' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it('does not read or write browser storage', async () => {
    const localGet = vi.spyOn(Storage.prototype, 'getItem');
    const localSet = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    fireEvent.change(monthsBox(), { target: { value: '6' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(localGet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
  });

  it('renders Arabic RTL, accepts Arabic-Indic digits and translates the precision error', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'محسّن إنتاج الحيوانات المنوية' })).toBeTruthy();
    const arabicMonths = monthsBox('الأشهر منذ آخر دورة');
    fireEvent.change(arabicMonths, { target: { value: '٦' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-weeks="26.1"]')).not.toBeNull();
    fireEvent.change(arabicMonths, { target: { value: '6.253' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('خانتين عشريتين');
    expect(document.body.textContent).not.toContain('Sperm Production Optimizer');
  });
});
