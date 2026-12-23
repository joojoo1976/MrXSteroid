import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool066 from './tool-066-estrogen-sensitivity-manager';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool066 />, locale, 'metric'));

const choose = (name: RegExp | string, value: string) =>
  fireEvent.change(screen.getByRole('combobox', { name }), { target: { value } });

const complete = () => {
  choose(/Water retention/i, '2');
  choose(/Nipple sensitivity/i, 'no');
  choose(/Mood lability/i, '1');
  choose(/Libido impact/i, 'reduced');
};

describe('tool-066 descriptive UI', () => {
  it('starts EMPTY with blank fields, not the legacy 30 pg/mL / score defaults', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect((screen.getByRole('textbox', { name: /E2 context/i }) as HTMLInputElement).value).toBe('');
    expect((screen.getByRole('combobox', { name: /Water retention/i }) as HTMLSelectElement).value).toBe('');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).not.toContain('45');
    expect(document.body.textContent).not.toContain('high-sensitivity');
  });

  it('shows PARTIAL until all four symptom items are selected', async () => {
    renderTool();
    choose(/Water retention/i, '2');
    choose(/Nipple sensitivity/i, 'no');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).toContain('Complete the four symptom items');
  });

  it('shows INVALID and a localized error for a negative E2 value', async () => {
    renderTool();
    complete();
    fireEvent.change(screen.getByRole('textbox', { name: /E2 context/i }), { target: { value: '-1' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('Enter a number using digits only');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
  });

  it('shows FULL with three domains and explicit N/A classification', async () => {
    renderTool();
    fireEvent.change(screen.getByRole('textbox', { name: /E2 context/i }), { target: { value: '30' } });
    complete();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="symptoms"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-domains="3"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-e2-context="30"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-pattern="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-score="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-band="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-reference="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-confidence="NOT_ASSESSED"]')).not.toBeNull();
    expect(document.body.textContent).toContain('NOT_AVAILABLE');
    expect(document.body.textContent).not.toContain('normal range');
    expect(document.body.textContent).not.toContain('high-sensitivity');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('records E2 as optional context and can complete without it', async () => {
    renderTool();
    complete();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-e2-context="NOT_RECORDED"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-domains="3"]')).not.toBeNull();
  });

  it('renders exactly 12 GENIUS boxes and marks CORE-5 as 2,3,7,9,12', async () => {
    renderTool();
    complete();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelector('[data-r6-box="2"]')?.getAttribute('data-core')).toBe('c1');
    expect(document.querySelector('[data-r6-box="3"]')?.getAttribute('data-core')).toBe('c2');
    expect(document.querySelector('[data-r6-box="7"]')?.getAttribute('data-core')).toBe('c3');
    expect(document.querySelector('[data-r6-box="9"]')?.getAttribute('data-core')).toBe('c4');
    expect(document.querySelector('[data-r6-box="12"]')?.getAttribute('data-core')).toBe('c5');
    expect(document.querySelector('[data-r6-box="1"]')?.getAttribute('data-core')).toBeNull();
    expect(document.querySelector('[data-r6-box="8"]')?.textContent).toContain('Aromatase Conversion Calculator');
    expect(document.querySelector('[data-r6-box="8"]')?.textContent).toContain('Estrogen Balance Calculator');
  });

  it('keeps export disabled until all four symptom items are valid', async () => {
    renderTool();
    const button = screen.getAllByRole('button', { name: 'Export local CSV' })[0];
    expect((button as HTMLButtonElement).disabled).toBe(true);
    choose(/Water retention/i, '2');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(true);
    complete();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(false);
  });

  it('recounts domains for a hypothetical water score without a sensitivity claim', async () => {
    renderTool();
    complete();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    fireEvent.change(screen.getByRole('textbox', { name: /Hypothetical water-retention score/i }), {
      target: { value: '0' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-whatif-result="true"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-whatif-result="true"]')?.textContent).toContain('2 / 4');
  });

  it('does not read or write browser storage', async () => {
    const localGet = vi.spyOn(Storage.prototype, 'getItem');
    const localSet = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    complete();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(localGet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
  });

  it('renders Arabic RTL, accepts Arabic-Indic digits and translates the precision error', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'مدير حساسية الإستروجين' })).toBeTruthy();
    const e2 = screen.getByRole('textbox', { name: 'سياق E2 (اختياري)' });
    fireEvent.change(e2, { target: { value: '٣٠' } });
    choose('احتباس الماء', '2');
    choose('حساسية الحلمة', 'no');
    choose('تقلب المزاج', '1');
    choose('تأثر الرغبة الجنسية', 'reduced');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-domains="3"]')).not.toBeNull();
    fireEvent.change(e2, { target: { value: '30.123' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('منزلتين عشريتين');
    expect(document.body.textContent).not.toContain('Estrogen Sensitivity Manager');
  });
});
