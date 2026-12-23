import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool060 from './tool-060-5-alpha-conversion-calculator';

beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

function renderTool(locale: 'ar' | 'en' = 'en') {
  return render(withToolPreferences(<Tool060 />, locale, 'metric'));
}

function control(name: string): HTMLInputElement | HTMLSelectElement {
  const element = document.querySelector(`[data-r6-field="${name}"]`);
  if (!(element instanceof HTMLInputElement) && !(element instanceof HTMLSelectElement)) {
    throw new Error(`missing field ${name}`);
  }
  return element;
}

function fill(overrides: Partial<Record<'testosterone' | 'dht' | 'assay', string>> = {}) {
  fireEvent.change(control('testosterone_ng_dl'), { target: { value: overrides.testosterone ?? '800' } });
  fireEvent.change(control('dht_ng_dl'), { target: { value: overrides.dht ?? '80' } });
  fireEvent.change(control('assay_comparability'), { target: { value: overrides.assay ?? 'same_lab_same_assay' } });
}

async function stateIs(state: string) {
  await waitFor(() => expect(document.querySelector(`[data-r6-state="${state}"]`)).not.toBeNull());
}

describe('tool-060 surface states and boundaries', () => {
  it('starts EMPTY with blank fields and no result', () => {
    renderTool();
    expect(control('testosterone_ng_dl').value).toBe('');
    expect(control('dht_ng_dl').value).toBe('');
    expect(control('assay_comparability').value).toBe('');
    expect(document.querySelector('[data-r6-primary="ratio"]')).toBeNull();
  });

  it('stays PARTIAL until both values and the assay declaration are present', async () => {
    renderTool();
    fill({ dht: '' });
    await stateIs('PARTIAL');
    expect(document.querySelector('[data-r6-remaining]')?.textContent).toContain('remaining');
    expect(document.querySelector('[data-r6-primary="ratio"]')).toBeNull();
  });

  it('shows INVALID with aria-invalid and no result', async () => {
    renderTool();
    fill({ dht: '0' });
    await stateIs('INVALID');
    expect(control('dht_ng_dl').getAttribute('aria-invalid')).toBe('true');
    expect(document.querySelector('[data-r6-primary="ratio"]')).toBeNull();
  });

  it('shows FULL with the arithmetic ratio and explicit NOT_AVAILABLE outputs', async () => {
    renderTool();
    fill();
    await stateIs('FULL');
    expect(document.querySelector('[data-r6-primary="ratio"]')?.textContent).toContain('10.00%');
    expect(document.querySelector('[data-r6-conversion="NOT_AVAILABLE"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-clinical="NOT_AVAILABLE"]')).not.toBeNull();
    expect(screen.queryByText(/Estimated DHT/i)).toBeNull();
  });

  it('never renders a conversion estimate, band, dose or save action', async () => {
    renderTool();
    fill();
    await stateIs('FULL');
    expect(document.body.textContent).not.toMatch(/Estimated DHT|Suppression vs baseline|normal-range|elevated-dht/i);
    expect(document.body.textContent).not.toMatch(/\b\d+\s*mg\b/i);
    expect(screen.queryByText(/Save to Bio-Dashboard/i)).toBeNull();
    expect(screen.queryByText(/AI context/i)).toBeNull();
  });

  it('marks unknown assay comparability without changing the arithmetic', async () => {
    renderTool();
    fill({ assay: 'different_or_unknown' });
    await stateIs('FULL');
    expect(document.querySelector('[data-r6-primary="ratio"]')?.textContent).toContain('10.00%');
    expect(document.body.textContent).toContain('Comparability not established');
  });

  it('mounts the deterministic audit on the same pipeline output', async () => {
    renderTool();
    fill();
    await stateIs('FULL');
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('renders Arabic RTL with translated labels', async () => {
    renderTool('ar');
    expect(document.querySelector('[dir="rtl"]')).not.toBeNull();
    expect(screen.getByText('حاسبة التحويل 5-ألفا')).toBeTruthy();
  });
});
