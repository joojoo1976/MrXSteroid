import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Tool072 from './tool-072-systemic-inflammation-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool072 />, locale, 'metric'));

const type = (name: RegExp, value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });

const choose = (group: string, answer: string) =>
  fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name: answer }));

const answerRequired = () => {
  type(/Waist circumference/, '85');
  type(/Usual sleep/, '7.5');
  choose('Smoking or heavy alcohol', 'No');
  choose('Chronic joint pain', 'No');
};

describe('tool-072 descriptive UI', () => {
  it('starts EMPTY with no defaults and no result', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-waist]')).toBeNull();
    expect(document.body.textContent).toContain('Completed entries: 0/5');
    expect(screen.getByRole('textbox', { name: /Waist circumference/ })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: /Usual sleep/ })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: /hs-CRP/ })).toHaveValue('');
    const group = screen.getByRole('group', { name: 'Smoking or heavy alcohol' });
    expect(within(group).getByRole('button', { name: 'Not answered' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('shows PARTIAL until the four required entries are answered', async () => {
    renderTool();
    choose('Chronic joint pain', 'Yes');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-waist]')).toBeNull();
    expect(document.body.textContent).toContain('Record incomplete');
  });

  it('shows INVALID with a localized error for a malformed entry', async () => {
    renderTool();
    type(/Waist circumference/, 'abc');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('Enter a valid number');
  });

  it('rejects excessive decimals and out-of-range values without clamping', async () => {
    renderTool();
    type(/Waist circumference/, '85.55');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('at most one decimal place'));
    type(/Waist circumference/, '200');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('outside the allowed form limits'));
  });

  it('shows FULL with exact echoes and every clinical output N/A', async () => {
    renderTool();
    answerRequired();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-crp]')?.getAttribute('data-r6-crp')).toBe('NOT_PROVIDED');
    expect(document.querySelector('[data-r6-waist]')?.getAttribute('data-r6-waist')).toBe('85');
    expect(document.querySelector('[data-r6-sleep]')?.getAttribute('data-r6-sleep')).toBe('7.5');
    expect(document.querySelector('[data-r6-smoker]')?.getAttribute('data-r6-smoker')).toBe('no');
    expect(document.querySelector('[data-r6-joint]')?.getAttribute('data-r6-joint')).toBe('no');
    expect(document.querySelector('[data-r6-score]')?.getAttribute('data-r6-score')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-band]')?.getAttribute('data-r6-band')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-crp-context]')?.getAttribute('data-r6-crp-context')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-clinical]')?.getAttribute('data-r6-clinical')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-recommendations]')?.getAttribute('data-r6-recommendations')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-warnings]')?.getAttribute('data-r6-warnings')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-reference]')?.getAttribute('data-r6-reference')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-confidence]')?.getAttribute('data-r6-confidence')).toBe('NOT_ASSESSED');
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelectorAll('[data-core]')).toHaveLength(5);
    expect(document.body.textContent).not.toContain('low-inflammatory-burden');
    expect(document.body.textContent).not.toContain('10/100');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('echoes a supplied hs-CRP and never replaces it with a default', async () => {
    renderTool();
    answerRequired();
    type(/hs-CRP/, '0.8');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-crp]')?.getAttribute('data-r6-crp')).toBe('0.8');
    expect(document.body.textContent).toContain('Completed entries: 5/5');
  });

  it('keeps export disabled until the record is complete', async () => {
    renderTool();
    expect(document.querySelector('[data-r6-action="export"]')).toBeDisabled();
    answerRequired();
    await waitFor(() => expect(document.querySelector('[data-r6-action="export"]')).toBeEnabled());
  });

  it('renders Arabic with RTL direction and no derived score', () => {
    renderTool('ar');
    expect(screen.getByRole('heading', { name: 'حاسبة الالتهاب الجهازي' })).toBeInTheDocument();
    expect(document.querySelector('main')?.getAttribute('dir')).toBe('rtl');
    expect(document.body.textContent).toContain('غير متاح');
    expect(document.body.textContent).not.toContain('0/100');
  });

  it('does not persist, fetch, auto-save or send health data', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderTool();
    answerRequired();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(setItem).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.querySelector('[data-r6-action="save"]')).toBeNull();
  });

  it('discloses metric-only units under an imperial preference', () => {
    render(withToolPreferences(<Tool072 />, 'en', 'imperial'));
    expect(document.querySelector('[data-r6-unit-note="metric-only"]')?.textContent).toContain('No imperial conversion');
    expect(document.body.textContent).toContain('cm');
  });
});
