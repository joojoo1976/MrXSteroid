import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool063 from './tool-063-testicular-suppression-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-063-testicular-suppression-calculator-pipeline', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/tools/r6/tool-063-testicular-suppression-calculator-pipeline')>();
  return {
    ...original,
    runSuppressionCalculator: () => ({ ok: false, error: new Error('forced contract failure') }),
  };
});

afterEach(() => cleanup());

describe('tool-063 DEGRADED state', () => {
  it('shows DEGRADED and no clinical value when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool063 />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('textbox', { name: /Weeks on cycle/i }), {
      target: { value: '12' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Export descriptive CSV' })).toHaveProperty('disabled', true);
    expect(document.body.textContent).toContain('Result could not be built');
  });
});
