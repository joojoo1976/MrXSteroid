import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Tool073 from './tool-073-immune-system-optimizer';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool073 />, locale, 'metric'));

const type = (name: RegExp, value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });

const choose = (group: string, answer: string) =>
  fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name: answer }));

const answerRequired = () => {
  type(/Average sleep/, '7.5');
  fireEvent.click(screen.getByRole('button', { name: /^Hard/ }));
  choose('Recurrent respiratory infections', 'No');
  choose('Zinc or vitamin C intake', 'Yes');
};

describe('tool-073 descriptive UI', () => {
  it('starts EMPTY with no defaults and no result', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-vitamin-d]')).toBeNull();
    expect(document.body.textContent).toContain('Completed entries: 0/5');
    expect(screen.getByRole('textbox', { name: /Serum 25\(OH\)D/ })).toHaveValue('');
    expect(screen.getByRole('textbox', { name: /Average sleep/ })).toHaveValue('');
    expect(screen.getByRole('group', { name: 'Recurrent respiratory infections' })).toBeInTheDocument();
    expect(within(screen.getByRole('group', { name: 'Zinc or vitamin C intake' })).getByRole('button', { name: 'Not answered' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('shows PARTIAL until the four required entries are answered', async () => {
    renderTool();
    choose('Recurrent respiratory infections', 'Yes');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.body.textContent).toContain('Record incomplete');
    expect(document.querySelector('[data-r6-vitamin-d]')).toBeNull();
  });

  it('shows INVALID with a localized error for a malformed entry', async () => {
    renderTool();
    type(/Average sleep/, 'abc');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('Enter a number using digits only');
  });

  it('rejects excessive decimals and out-of-range values without clamping', async () => {
    renderTool();
    type(/Average sleep/, '7.55');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('at most one decimal place'));
    type(/Average sleep/, '2');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('outside the range this record accepts'));
  });

  it('shows FULL with exact echoes and every clinical output N/A', async () => {
    renderTool();
    answerRequired();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-vitamin-d]')?.getAttribute('data-r6-vitamin-d')).toBe('NOT_PROVIDED');
    expect(document.querySelector('[data-r6-sleep]')?.getAttribute('data-r6-sleep')).toBe('7.5');
    expect(document.querySelector('[data-r6-strain]')?.getAttribute('data-r6-strain')).toBe('hard');
    expect(document.querySelector('[data-r6-infections]')?.getAttribute('data-r6-infections')).toBe('no');
    expect(document.querySelector('[data-r6-zinc]')?.getAttribute('data-r6-zinc')).toBe('yes');
    expect(document.querySelector('[data-r6-score]')?.getAttribute('data-r6-score')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-band]')?.getAttribute('data-r6-band')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-vitamin-d-context]')?.getAttribute('data-r6-vitamin-d-context')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-priorities]')?.getAttribute('data-r6-priorities')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-warnings]')?.getAttribute('data-r6-warnings')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-clinical]')?.getAttribute('data-r6-clinical')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-reference]')?.getAttribute('data-r6-reference')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-confidence]')?.getAttribute('data-r6-confidence')).toBe('NOT_ASSESSED');
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelectorAll('[data-core]')).toHaveLength(5);
    expect(document.body.textContent).not.toContain('robust-resilience');
    expect(document.body.textContent).not.toContain('80/100');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('echoes a supplied vitamin D and never replaces it with a default', async () => {
    renderTool();
    answerRequired();
    type(/Serum 25\(OH\)D/, '45');
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-vitamin-d]')?.getAttribute('data-r6-vitamin-d')).toBe('45');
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
    expect(screen.getByRole('heading', { name: 'محسّن المناعة' })).toBeInTheDocument();
    expect(document.querySelector('main')?.getAttribute('dir')).toBe('rtl');
    expect(document.body.textContent).toContain('NOT_AVAILABLE');
    expect(document.body.textContent).not.toContain('80/100');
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
    render(withToolPreferences(<Tool073 />, 'en', 'imperial'));
    expect(document.querySelector('[data-r6-unit-note="metric-only"]')?.textContent).toContain('No imperial conversion');
    expect(document.body.textContent).toContain('ng/mL');
  });
});
