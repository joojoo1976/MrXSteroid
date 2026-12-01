import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool059 from './tool-059-androgen-receptor-optimizer';

afterEach(() => cleanup());

function fill() {
  const set = (name: string, value: string) => {
    const input = document.querySelector(`[data-r6-field="${name}"]`);
    if (input instanceof HTMLInputElement) fireEvent.change(input, { target: { value } });
  };
  set('training_days_per_week', '4');
  set('sleep_hours', '8');
  set('weeks_since_last_break', '10');
  set('current_cycle_week', '0');
}

describe('tool-059 GENIUS-12', () => {
  it('renders twelve boxes with CORE-5 on 2,3,7,9,12', async () => {
    render(withToolPreferences(<Tool059 />, 'en', 'metric'));
    fill();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    for (const n of [2, 3, 7, 9, 12]) {
      expect(document.querySelector(`[data-r6-box="${n}"]`)?.getAttribute('data-core')).toBeTruthy();
    }
    expect(document.querySelector('[data-r6-box="1"]')?.getAttribute('data-core')).toBeNull();
  });

  it('keeps receptor activity unavailable with a reason', async () => {
    render(withToolPreferences(<Tool059 />, 'en', 'metric'));
    fill();
    await waitFor(() => expect(document.querySelector('[data-r6-box="6"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-box="6"]')?.textContent).toContain('not available');
    expect(document.querySelector('[data-r6-box="9"]')?.textContent).toContain('0 approved');
  });

  it('recomputes the sleep scenario without changing other values', async () => {
    render(withToolPreferences(<Tool059 />, 'en', 'metric'));
    fill();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    const scenario = document.querySelector('#tool-059-whatif-sleep');
    if (!(scenario instanceof HTMLInputElement)) throw new Error('missing scenario input');
    fireEvent.change(scenario, { target: { value: '5' } });
    await waitFor(() => expect(document.querySelector('[data-r6-whatif-result]')?.textContent).toContain('14.0'));
    expect(document.querySelector('[data-r6-value="training"]')?.textContent).toContain('4 days');
  });

  it('has a CSV action that is disabled before a result', () => {
    render(withToolPreferences(<Tool059 />, 'en', 'metric'));
    const action = document.querySelector('[data-r6-action="export"]');
    expect(action).toBeInstanceOf(HTMLButtonElement);
    expect((action as HTMLButtonElement).disabled).toBe(true);
  });

  it('links to neighbouring tools without transferring data', () => {
    render(withToolPreferences(<Tool059 />, 'en', 'metric'));
    expect(document.querySelectorAll('a[href^="/smarttools/hormonal-health/"]').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/No automatic transfer/i).length).toBeGreaterThan(0);
  });
});
