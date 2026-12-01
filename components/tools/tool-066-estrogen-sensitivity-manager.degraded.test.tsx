import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool066 from './tool-066-estrogen-sensitivity-manager';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-066-estrogen-sensitivity-manager-pipeline', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/tools/r6/tool-066-estrogen-sensitivity-manager-pipeline')>();
  return {
    ...original,
    runEstrogenSensitivity: () => ({ ok: false, error: new Error('forced contract failure') }),
  };
});

afterEach(() => cleanup());

describe('tool-066 DEGRADED state', () => {
  it('shows DEGRADED and no classification when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool066 />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('combobox', { name: /Water retention/i }), { target: { value: '2' } });
    fireEvent.change(screen.getByRole('combobox', { name: /Nipple sensitivity/i }), { target: { value: 'no' } });
    fireEvent.change(screen.getByRole('combobox', { name: /Mood lability/i }), { target: { value: '1' } });
    fireEvent.change(screen.getByRole('combobox', { name: /Libido impact/i }), { target: { value: 'reduced' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Export local CSV' })[0]).toHaveProperty('disabled', true);
    expect(document.body.textContent).toContain('Result unavailable');
  });
});
