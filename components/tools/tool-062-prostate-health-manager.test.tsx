import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool062 from './tool-062-prostate-health-manager';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool062 />, locale, 'metric'));

const currentBox = () => screen.getByRole('textbox', { name: /Current PSA/i });
const previousBox = () => screen.getByRole('textbox', { name: /Previous PSA/i });

const enter = (value: string, previous = '') => {
  fireEvent.change(currentBox(), { target: { value } });
  if (previous !== '' || previousBox().value !== '') {
    fireEvent.change(previousBox(), { target: { value: previous } });
  }
};

describe('tool-062 descriptive UI', () => {
  it('starts EMPTY with blank fields and no value prefilled', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect((currentBox() as HTMLInputElement).value).toBe('');
    expect((previousBox() as HTMLInputElement).value).toBe('');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).not.toContain('3.0');
  });

  it('shows PARTIAL for a previous value without the current value', async () => {
    renderTool();
    fireEvent.change(previousBox(), { target: { value: '2.8' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.body.textContent).toContain('The current PSA is required.');
  });

  it('shows INVALID, aria-invalid and a localized error for malformed input', async () => {
    renderTool();
    enter('abc');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(currentBox().getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toContain('Use a plain decimal number only');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
  });

  it('shows FULL arithmetic with a 2-decimal difference, percentage and explicit N/A panels', async () => {
    renderTool();
    enter('3.4', '2.8');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="difference"]')?.textContent).toContain('+0.600');
    expect(document.querySelector('[data-r6-current]')?.textContent).toContain('3.4');
    expect(document.querySelector('[data-r6-previous]')?.textContent).toContain('2.8');
    expect(document.querySelector('[data-r6-percent]')?.textContent).toContain('+21.4%');
    expect(document.querySelector('[data-r6-direction]')?.textContent).toContain('Higher');
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-risk="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-screening="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-velocity="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-reference="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-confidence="NOT_ASSESSED"]')).not.toBeNull();
    expect(document.body.textContent).not.toContain('Age-specific ceiling');
    expect(document.body.textContent).not.toContain('PSA band');
    expect(document.body.textContent).not.toContain('rapid_psa_rise');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders exactly 12 GENIUS boxes and marks CORE-5 as 2,3,7,9,12', async () => {
    renderTool();
    enter('3.4', '2.8');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelector('[data-r6-box="2"]')?.getAttribute('data-core')).toBe('c1');
    expect(document.querySelector('[data-r6-box="3"]')?.getAttribute('data-core')).toBe('c2');
    expect(document.querySelector('[data-r6-box="7"]')?.getAttribute('data-core')).toBe('c3');
    expect(document.querySelector('[data-r6-box="9"]')?.getAttribute('data-core')).toBe('c4');
    expect(document.querySelector('[data-r6-box="12"]')?.getAttribute('data-core')).toBe('c5');
    expect(document.querySelector('[data-r6-box="1"]')?.getAttribute('data-core')).toBeNull();
  });

  it('shows the current value as the primary result when no previous value exists', async () => {
    renderTool();
    enter('3.4');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="current"]')?.textContent).toContain('3.4');
    expect(document.querySelector('[data-r6-primary="difference"]')).toBeNull();
    expect(document.querySelector('[data-r6-percent]')?.textContent).toContain('NOT_AVAILABLE');
  });

  it('does not read or write browser storage', async () => {
    const localGet = vi.spyOn(Storage.prototype, 'getItem');
    const localSet = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    enter('3.4', '2.8');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(localGet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
  });

  it('renders Arabic RTL, accepts Arabic-Indic digits and translates the error', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByRole('heading', { name: 'مدير صحة البروستاتا' })).toBeTruthy();
    const arabicCurrent = document.querySelector('[data-r6-field="current_psa_ng_ml"]') as HTMLInputElement;
    fireEvent.change(arabicCurrent, { target: { value: '٣٫٤' } });
    fireEvent.change(document.querySelector('[data-r6-field="previous_psa_ng_ml"]') as HTMLInputElement, {
      target: { value: '٢٫٨' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary="difference"]')?.textContent).toContain('+0.600');
    expect(document.querySelector('[data-r6-direction]')?.textContent).toContain('أعلى');
    fireEvent.change(arabicCurrent, { target: { value: 'abc' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('استخدم رقماً عشرياً بسيطاً');
    expect(document.body.textContent).not.toContain('Prostate Health Manager');
  });
});
