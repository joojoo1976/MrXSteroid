import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import Tool068 from './tool-068-gynecomastia-tracker';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-068-gynecomastia-tracker-pipeline', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/tools/r6/tool-068-gynecomastia-tracker-pipeline')>();
  return {
    ...original,
    runGynecomastiaTracker: () => ({ ok: false, error: new Error('forced contract failure') }),
  };
});

afterEach(() => cleanup());

describe('tool-068 DEGRADED state', () => {
  it('shows DEGRADED and no record when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool068 />, 'en', 'metric'));
    const choose = (group: string, answer: string) =>
      fireEvent.click(within(screen.getByRole('group', { name: group })).getByRole('button', { name: answer }));
    choose('Tenderness or itching', 'Yes');
    choose('Palpable lump', 'No');
    choose('Visible enlargement', 'No');
    choose('Milky nipple discharge', 'No');
    choose('Known prolactin disorder', 'No');
    fireEvent.change(screen.getByRole('textbox', { name: /Symptom duration/ }), { target: { value: '4' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-lump]')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Export CSV' })[0]).toHaveProperty('disabled', true);
    expect(document.body.textContent).toContain('Record unavailable');
  });
});
