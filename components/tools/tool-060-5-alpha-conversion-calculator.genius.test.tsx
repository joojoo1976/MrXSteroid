import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool060 from './tool-060-5-alpha-conversion-calculator';

afterEach(() => cleanup());

function fill() {
  const set = (name: string, value: string) => {
    const input = document.querySelector(`[data-r6-field="${name}"]`);
    if (input instanceof HTMLInputElement || input instanceof HTMLSelectElement) {
      fireEvent.change(input, { target: { value } });
    }
  };
  set('testosterone_ng_dl', '800');
  set('dht_ng_dl', '80');
  set('assay_comparability', 'same_lab_same_assay');
}

describe('tool-060 GENIUS-12', () => {
  it('renders twelve boxes with CORE-5 on 2,3,7,9,12', async () => {
    render(withToolPreferences(<Tool060 />, 'en', 'metric'));
    fill();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    for (const n of [2, 3, 7, 9, 12]) {
      expect(document.querySelector(`[data-r6-box="${n}"]`)?.getAttribute('data-core')).toBeTruthy();
    }
    expect(document.querySelector('[data-r6-box="1"]')?.getAttribute('data-core')).toBeNull();
  });

  it('keeps conversion unavailable with a reason and zero clinical sources', async () => {
    render(withToolPreferences(<Tool060 />, 'en', 'metric'));
    fill();
    await waitFor(() => expect(document.querySelector('[data-r6-box="6"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-box="2"]')?.textContent).toContain('NOT_AVAILABLE');
    expect(document.querySelector('[data-r6-box="6"]')?.textContent).toContain('Not available');
    expect(document.querySelector('[data-r6-box="9"]')?.textContent).toContain('0 approved');
  });

  it('recomputes a DHT-only arithmetic scenario without changing testosterone', async () => {
    render(withToolPreferences(<Tool060 />, 'en', 'metric'));
    fill();
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    const scenario = document.querySelector('#tool-060-whatif-dht');
    if (!(scenario instanceof HTMLInputElement)) throw new Error('missing scenario input');
    fireEvent.change(scenario, { target: { value: '40' } });
    await waitFor(() => expect(document.querySelector('[data-r6-whatif-result]')?.textContent).toContain('5.00%'));
    expect(document.querySelector('[data-r6-box="4"]')?.textContent).toContain('800');
  });

  it('has a CSV action that is disabled before a result', () => {
    render(withToolPreferences(<Tool060 />, 'en', 'metric'));
    const action = document.querySelector('[data-r6-action="export"]');
    expect(action).toBeInstanceOf(HTMLButtonElement);
    expect((action as HTMLButtonElement).disabled).toBe(true);
  });

  it('links to related tools manually without transferring data', () => {
    render(withToolPreferences(<Tool060 />, 'en', 'metric'));
    expect(document.querySelectorAll('a[href^="/smarttools/"]').length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByText(/Manual re-entry only/i).length).toBeGreaterThan(0);
    expect(document.body.textContent).toContain('History is unavailable');
    expect(document.body.textContent).toContain('Rating and outcome feedback are unavailable');
  });
});
