import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Tool069 from './tool-069-detoxification-optimizer';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool069 />, locale, 'metric'));

const type = (name: RegExp, value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });

const choose = (group: string, answer: string) =>
  fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name: answer }));

const answerAll = () => {
  type(/Daily water/, '3.5');
  type(/Daily fiber/, '35');
  type(/Cruciferous servings per week/, '6');
  type(/Alcoholic drinks per week/, '0');
  choose('NAC or glutathione support', 'Yes');
  choose('Oral compounds', 'No');
};

describe('tool-069 descriptive UI', () => {
  it('starts EMPTY with no defaults and no result', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-water]')).toBeNull();
    expect(document.body.textContent).toContain('Answered fields: 0/6');
    const firstGroup = screen.getByRole('group', { name: 'NAC or glutathione support' });
    expect(within(firstGroup).getByRole('button', { name: 'Not answered' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('shows PARTIAL until all six observations are answered', async () => {
    renderTool();
    choose('NAC or glutathione support', 'Yes');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-water]')).toBeNull();
    expect(document.body.textContent).toContain('More observations needed');
  });

  it('shows INVALID with a localized error for malformed water', async () => {
    renderTool();
    type(/Daily water/, 'abc');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('Enter a number');
  });

  it('rejects excessive decimals and out-of-range values without clamping', async () => {
    renderTool();
    type(/Daily water/, '3.456');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('two decimal places'));
    type(/Daily water/, '7');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('outside the allowed form range'));
  });

  it('shows FULL with the six echoed observations and every clinical output N/A', async () => {
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-water]')?.getAttribute('data-r6-water')).toBe('3.5');
    expect(document.querySelector('[data-r6-fiber]')?.getAttribute('data-r6-fiber')).toBe('35');
    expect(document.querySelector('[data-r6-cruciferous]')?.getAttribute('data-r6-cruciferous')).toBe('6');
    expect(document.querySelector('[data-r6-alcohol]')?.getAttribute('data-r6-alcohol')).toBe('0');
    expect(document.querySelector('[data-r6-nac]')?.getAttribute('data-r6-nac')).toBe('yes');
    expect(document.querySelector('[data-r6-oral]')?.getAttribute('data-r6-oral')).toBe('no');
    expect(document.querySelector('[data-r6-score]')?.getAttribute('data-r6-score')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-tier]')?.getAttribute('data-r6-tier')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-burden]')?.getAttribute('data-r6-burden')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-clinical]')?.getAttribute('data-r6-clinical')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-recommendations]')?.getAttribute('data-r6-recommendations')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-warnings]')?.getAttribute('data-r6-warnings')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-reference]')?.getAttribute('data-r6-reference')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-confidence]')?.getAttribute('data-r6-confidence')).toBe('NOT_ASSESSED');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders all 12 GENIUS boxes with CORE-5 marked', async () => {
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelectorAll('[data-core]')).toHaveLength(5);
    expect(document.querySelector('[data-r6-genius="12"]')).not.toBeNull();
  });

  it('enables local CSV export only after a complete record', async () => {
    const create = vi.fn(() => 'blob:local');
    const revoke = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: create });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    renderTool();
    const button = screen.getByRole('button', { name: 'Download local CSV' });
    expect(button).toBeDisabled();
    answerAll();
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    expect(create).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    expect(revoke).toHaveBeenCalledTimes(1);
  });

  it('renders Arabic labels and RTL without changing the numeric contract', async () => {
    renderTool('ar');
    expect(document.querySelector('main')?.getAttribute('dir')).toBe('rtl');
    expect(document.body.textContent).toContain('محسّن إزالة السموم');
    expect(screen.getByRole('textbox', { name: 'الماء اليومي' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'دعم NAC أو الجلوتاثيون' })).toBeTruthy();
    type(/الماء اليومي/, '3.5');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
  });

  it('does not write to localStorage or sessionStorage', async () => {
    const local = vi.spyOn(Storage.prototype, 'setItem');
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(local).not.toHaveBeenCalled();
  });
});
