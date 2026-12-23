import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Tool071 from './tool-071-antioxidant-manager';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool071 />, locale, 'metric'));

const type = (name: RegExp, value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });

const choose = (group: string, answer: string) =>
  fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name: answer }));

const answerAll = () => {
  type(/Daily fruit and vegetable servings/, '4');
  choose('CoQ10 use', 'No');
  choose('Vitamin C or E use', 'Yes');
  choose('Zinc or selenium use', 'No');
  choose('High-oxidative-lifestyle self-report', 'No');
};

describe('tool-071 descriptive UI', () => {
  it('starts EMPTY with no defaults and no result', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-fruitveg]')).toBeNull();
    expect(document.body.textContent).toContain('Completed entries: 0/5');
    const group = screen.getByRole('group', { name: 'CoQ10 use' });
    expect(within(group).getByRole('button', { name: 'Not answered' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('shows PARTIAL until all five observations are answered', async () => {
    renderTool();
    choose('CoQ10 use', 'Yes');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-fruitveg]')).toBeNull();
    expect(document.body.textContent).toContain('Record in progress');
  });

  it('shows INVALID with a localized error for malformed servings', async () => {
    renderTool();
    type(/Daily fruit and vegetable servings/, 'abc');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('Enter a number');
  });

  it('rejects excessive decimals and out-of-range values without clamping', async () => {
    renderTool();
    type(/Daily fruit and vegetable servings/, '4.255');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('two decimal places'));
    type(/Daily fruit and vegetable servings/, '16');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('outside the accepted form range'));
  });

  it('shows FULL with the five echoed observations and every clinical output N/A', async () => {
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-fruitveg]')?.getAttribute('data-r6-fruitveg')).toBe('4');
    expect(document.querySelector('[data-r6-coq10]')?.getAttribute('data-r6-coq10')).toBe('no');
    expect(document.querySelector('[data-r6-vitamin-ce]')?.getAttribute('data-r6-vitamin-ce')).toBe('yes');
    expect(document.querySelector('[data-r6-zinc-selenium]')?.getAttribute('data-r6-zinc-selenium')).toBe('no');
    expect(document.querySelector('[data-r6-high-oxidative]')?.getAttribute('data-r6-high-oxidative')).toBe('no');
    expect(document.querySelector('[data-r6-score]')?.getAttribute('data-r6-score')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-tier]')?.getAttribute('data-r6-tier')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-clinical]')?.getAttribute('data-r6-clinical')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-recommendations]')?.getAttribute('data-r6-recommendations')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-warnings]')?.getAttribute('data-r6-warnings')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-reference]')?.getAttribute('data-r6-reference')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-confidence]')?.getAttribute('data-r6-confidence')).toBe('NOT_ASSESSED');
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelectorAll('[data-core]')).toHaveLength(5);
    expect(document.body.textContent).not.toContain('Robust antioxidant defense');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('keeps export disabled until the record is complete', async () => {
    renderTool();
    const button = document.querySelector('[data-r6-action="export"]');
    expect(button).toBeDisabled();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-action="export"]')).toBeEnabled());
  });

  it('renders Arabic with RTL direction and no derived score', async () => {
    renderTool('ar');
    expect(screen.getByRole('heading', { name: 'مدير مضادات الأكسدة' })).toBeInTheDocument();
    expect(document.querySelector('main')?.getAttribute('dir')).toBe('rtl');
    expect(document.body.textContent).toContain('غير متاح');
    expect(document.body.textContent).not.toContain('0/100');
  });

  it('does not persist, fetch or auto-save a completed record', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(setItem).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(document.querySelector('[data-r6-action="save"]')).toBeNull();
  });
});
