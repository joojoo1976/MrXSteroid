import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool065 from './tool-065-aromatase-conversion-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool065 />, locale, 'metric'));

const doseBox = (name = /Testosterone per administration/i) => screen.getByRole('textbox', { name });
const frequencyBox = (name = /Administrations per week/i) => screen.getByRole('textbox', { name });

describe('tool-065 descriptive UI', () => {
  it('starts EMPTY with blank fields, not the legacy 200 mg / 3 default', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect((doseBox() as HTMLInputElement).value).toBe('');
    expect((frequencyBox() as HTMLInputElement).value).toBe('');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).not.toContain('600');
    expect(document.body.textContent).not.toContain('45');
  });

  it('shows PARTIAL when only the dose is entered', async () => {
    renderTool();
    fireEvent.change(doseBox(), { target: { value: '200' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).toContain('One field is still blank');
  });

  it('shows INVALID and a localized error for a negative dose', async () => {
    renderTool();
    fireEvent.change(doseBox(), { target: { value: '-1' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(doseBox().getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('Enter a number using digits only');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
  });

  it('shows FULL with 600 mg/week and 85.7 mg/day, and no E2 or band', async () => {
    renderTool();
    fireEvent.change(doseBox(), { target: { value: '200' } });
    fireEvent.change(frequencyBox(), { target: { value: '3' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="exposure"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-weekly="600"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-daily="85.7"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-e2="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-band="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-reference="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-confidence="NOT_ASSESSED"]')).not.toBeNull();
    expect(document.body.textContent).toContain('NOT_AVAILABLE');
    expect(document.body.textContent).not.toContain('normal-range');
    expect(document.body.textContent).not.toContain('45 pg/mL');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders exactly 12 GENIUS boxes and marks CORE-5 as 2,3,7,9,12', async () => {
    renderTool();
    fireEvent.change(doseBox(), { target: { value: '200' } });
    fireEvent.change(frequencyBox(), { target: { value: '3' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelector('[data-r6-box="2"]')?.getAttribute('data-core')).toBe('c1');
    expect(document.querySelector('[data-r6-box="3"]')?.getAttribute('data-core')).toBe('c2');
    expect(document.querySelector('[data-r6-box="7"]')?.getAttribute('data-core')).toBe('c3');
    expect(document.querySelector('[data-r6-box="9"]')?.getAttribute('data-core')).toBe('c4');
    expect(document.querySelector('[data-r6-box="12"]')?.getAttribute('data-core')).toBe('c5');
    expect(document.querySelector('[data-r6-box="1"]')?.getAttribute('data-core')).toBeNull();
    expect(document.querySelector('[data-r6-box="8"]')?.textContent).toContain('5-Alpha Conversion Calculator');
    expect(document.querySelector('[data-r6-box="8"]')?.textContent).toContain('Estrogen Sensitivity Manager');
  });

  it('keeps the export disabled until both fields are valid', async () => {
    renderTool();
    const button = screen.getByRole('button', { name: 'Export local CSV' });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(doseBox(), { target: { value: '200' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(frequencyBox(), { target: { value: '3' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it('computes the descriptive what-if daily average without a clinical claim', async () => {
    renderTool();
    fireEvent.change(doseBox(), { target: { value: '200' } });
    fireEvent.change(frequencyBox(), { target: { value: '3' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    fireEvent.change(screen.getByRole('textbox', { name: /Hypothetical weekly total/i }), {
      target: { value: '700' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-whatif-result="true"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-whatif-result="true"]')?.textContent).toContain('100');
  });

  it('does not read or write browser storage', async () => {
    const localGet = vi.spyOn(Storage.prototype, 'getItem');
    const localSet = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    fireEvent.change(doseBox(), { target: { value: '200' } });
    fireEvent.change(frequencyBox(), { target: { value: '3' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(localGet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
  });

  it('renders Arabic RTL, accepts Arabic-Indic digits and translates the precision error', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'حاسبة التحويل الأروماتي' })).toBeTruthy();
    const arabicDose = doseBox('التستوستيرون لكل إعطاء');
    fireEvent.change(arabicDose, { target: { value: '٢٠٠' } });
    fireEvent.change(frequencyBox('مرات الإعطاء أسبوعياً'), { target: { value: '٣' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-weekly="600"]')).not.toBeNull();
    fireEvent.change(arabicDose, { target: { value: '200.123' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('منزلتين عشريتين');
    expect(document.body.textContent).not.toContain('Aromatase Conversion Calculator');
  });
});
