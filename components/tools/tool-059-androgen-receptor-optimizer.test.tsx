import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool059 from './tool-059-androgen-receptor-optimizer';

beforeEach(() => window.localStorage.clear());
afterEach(() => cleanup());

function renderTool(locale: 'ar' | 'en' = 'en') {
  return render(withToolPreferences(<Tool059 />, locale, 'metric'));
}

function field(name: string): HTMLInputElement {
  const element = document.querySelector(`[data-r6-field="${name}"]`);
  if (!(element instanceof HTMLInputElement)) throw new Error(`missing field ${name}`);
  return element;
}

function fill(overrides: Partial<Record<string, string>> = {}) {
  fireEvent.change(field('training_days_per_week'), { target: { value: overrides.training ?? '4' } });
  fireEvent.change(field('sleep_hours'), { target: { value: overrides.sleep ?? '8' } });
  fireEvent.change(field('weeks_since_last_break'), { target: { value: overrides.weeks ?? '10' } });
  fireEvent.change(field('current_cycle_week'), { target: { value: overrides.cycle ?? '0' } });
}

async function stateIs(state: string) {
  await waitFor(() => expect(document.querySelector(`[data-r6-state="${state}"]`)).not.toBeNull());
}

describe('tool-059 surface states and boundaries', () => {
  it('starts EMPTY with four blank fields and no result', () => {
    renderTool();
    expect(field('training_days_per_week').value).toBe('');
    expect(field('sleep_hours').value).toBe('');
    expect(field('weeks_since_last_break').value).toBe('');
    expect(field('current_cycle_week').value).toBe('');
    expect(document.querySelector('[data-r6-receptor]')).toBeNull();
  });

  it('stays PARTIAL until all four values are present', async () => {
    renderTool();
    fill({ sleep: '' });
    await stateIs('PARTIAL');
    expect(document.querySelector('[data-r6-remaining]')?.textContent).toContain('remaining');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
  });

  it('shows INVALID with aria-invalid and no result', async () => {
    renderTool();
    fill({ sleep: '20' });
    await stateIs('INVALID');
    expect(field('sleep_hours').getAttribute('aria-invalid')).toBe('true');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
  });

  it('shows FULL with the arithmetic debt and NOT_AVAILABLE receptor activity', async () => {
    renderTool();
    fill();
    await stateIs('FULL');
    expect(document.querySelector('[data-r6-primary="sleep-debt"]')?.textContent).toContain('0.0');
    expect(document.querySelector('[data-r6-receptor="NOT_AVAILABLE"]')).not.toBeNull();
    expect(screen.queryByText(/responsiveness score/i)).toBeNull();
  });

  it('never renders a receptor score, band or dose advice', async () => {
    renderTool();
    fill();
    await stateIs('FULL');
    expect(screen.queryByText(/^score$/i)).toBeNull();
    expect(screen.queryByText(/mg\/week/i)).toBeNull();
    expect(document.body.textContent).not.toMatch(/\b\d+\s*mg\b/i);
    expect(document.querySelector('[data-r6-kpi="score"]')).toBeNull();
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
    expect(screen.getByText('محسّن مستقبلات الأندروجين')).toBeTruthy();
  });
});
