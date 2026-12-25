import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Tool070 from './tool-070-oxidative-stress-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const renderTool = (locale: 'en' | 'ar' = 'en') =>
  render(withToolPreferences(<Tool070 />, locale, 'metric'));

const type = (name: RegExp, value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });

const choose = (group: string, answer: string) =>
  fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name: answer }));

const answerAll = () => {
  type(/Sleep per night/, '7.5');
  type(/Hard training per week/, '6');
  type(/Weekly androgen dose/, '0');
  type(/Antioxidant-rich servings per day/, '4');
  choose('Smoking or vaping', 'No');
  choose('High-sugar or ultraprocessed diet', 'No');
};

describe('tool-070 descriptive UI', () => {
  it('starts EMPTY with no defaults and no result', () => {
    renderTool();
    expect(document.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-sleep]')).toBeNull();
    expect(document.body.textContent).toContain('Answered fields: 0/6');
    const group = screen.getByRole('group', { name: 'Smoking or vaping' });
    expect(within(group).getByRole('button', { name: 'Not answered' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('shows PARTIAL until all six observations are answered', async () => {
    renderTool();
    choose('Smoking or vaping', 'Yes');
    await waitFor(() => expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-sleep]')).toBeNull();
    expect(document.body.textContent).toContain('More observations needed');
  });

  it('shows INVALID with a localized error for malformed sleep', async () => {
    renderTool();
    type(/Sleep per night/, 'abc');
    await waitFor(() => expect(document.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert').textContent).toContain('Enter a number');
  });

  it('rejects excessive decimals and out-of-range values without clamping', async () => {
    renderTool();
    type(/Sleep per night/, '7.255');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('two decimal places'));
    type(/Sleep per night/, '13');
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('outside the allowed form range'));
  });

  it('shows FULL with the six echoed observations and every clinical output N/A', async () => {
    renderTool();
    answerAll();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-sleep]')?.getAttribute('data-r6-sleep')).toBe('7.5');
    expect(document.querySelector('[data-r6-training]')?.getAttribute('data-r6-training')).toBe('6');
    expect(document.querySelector('[data-r6-androgen]')?.getAttribute('data-r6-androgen')).toBe('0');
    expect(document.querySelector('[data-r6-antioxidant]')?.getAttribute('data-r6-antioxidant')).toBe('4');
    expect(document.querySelector('[data-r6-smoker]')?.getAttribute('data-r6-smoker')).toBe('no');
    expect(document.querySelector('[data-r6-diet]')?.getAttribute('data-r6-diet')).toBe('no');
    expect(document.querySelector('[data-r6-score]')?.getAttribute('data-r6-score')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-tier]')?.getAttribute('data-r6-tier')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-redox]')?.getAttribute('data-r6-redox')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-clinical]')?.getAttribute('data-r6-clinical')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-recommendations]')?.getAttribute('data-r6-recommendations')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-warnings]')?.getAttribute('data-r6-warnings')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-reference]')?.getAttribute('data-r6-reference')).toBe('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-confidence]')?.getAttribute('data-r6-confidence')).toBe('NOT_ASSESSED');
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(document.querySelectorAll('[data-core]')).toHaveLength(5);
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('keeps export disabled until the record is complete', async () => {
    renderTool();
    const button = screen.getByRole('button', { name: 'Download local CSV' });
    expect(button).toBeDisabled();
    answerAll();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Download local CSV' })).toBeEnabled());
  });

  it('renders Arabic with RTL direction and no derived score', async () => {
    renderTool('ar');
    expect(screen.getByRole('heading', { name: 'حاسبة الإجهاد التأكسدي' })).toBeInTheDocument();
    expect(document.querySelector('main')?.getAttribute('dir')).toBe('rtl');
    expect(document.body.textContent).toContain('NOT_AVAILABLE');
    expect(document.body.textContent).not.toContain('0/100');
  });
});
