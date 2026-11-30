import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool065 from './tool-065-aromatase-conversion-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-065-aromatase-conversion-calculator-pipeline', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/tools/r6/tool-065-aromatase-conversion-calculator-pipeline')>();
  return {
    ...original,
    runAromataseCalculator: () => ({ ok: false, error: new Error('forced contract failure') }),
  };
});

afterEach(() => cleanup());

describe('tool-065 DEGRADED state', () => {
  it('shows DEGRADED and no clinical value when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool065 />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('textbox', { name: /Testosterone per administration/i }), {
      target: { value: '200' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /Administrations per week/i }), {
      target: { value: '3' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Export local CSV' })).toHaveProperty('disabled', true);
    expect(document.body.textContent).toContain('Result unavailable');
  });
});
