import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import Tool050 from './tool-050-mental-health';
import { withToolPreferences } from './tool-preferences.test-utils';

afterEach(() => cleanup());

function field(name: string): HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement {
  const element = document.querySelector(`[data-r6-field="${name}"]`);
  if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement)) {
    throw new Error(`missing field ${name}`);
  }
  return element;
}

describe('Tool 050 mental health — canonical result surface', () => {
  it('mounts the deterministic audit on the same pipeline output', async () => {
    render(withToolPreferences(<Tool050 />, 'en', 'metric'));
    fireEvent.change(field('moodText'), { target: { value: '7,2026-01-01\n8,2026-01-02\n9,2026-01-03' } });
    fireEvent.change(field('sleepHours'), { target: { value: '7.5' } });
    fireEvent.change(field('irritability'), { target: { value: '2' } });
    fireEvent.change(field('aggression'), { target: { value: '1' } });
    fireEvent.change(field('uses19Nor'), { target: { value: 'no' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
    const audit = document.querySelector('[data-r6-engine-audit]');
    expect(audit).not.toBeNull();
    expect(audit?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });
});