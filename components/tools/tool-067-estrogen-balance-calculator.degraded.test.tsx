import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool067 from './tool-067-estrogen-balance-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-067-estrogen-balance-calculator-pipeline', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/tools/r6/tool-067-estrogen-balance-calculator-pipeline')>();
  return {
    ...original,
    runEstrogenBalance: () => ({ ok: false, error: new Error('forced contract failure') }),
  };
});

afterEach(() => cleanup());

describe('tool-067 DEGRADED state', () => {
  it('shows DEGRADED and no quotient when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool067 />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('textbox', { name: /^Total testosterone$/ }), { target: { value: '600' } });
    fireEvent.change(screen.getByRole('textbox', { name: /^Estradiol \(E2\)$/ }), { target: { value: '30' } });
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Export local CSV' })[0]).toHaveProperty('disabled', true);
    expect(document.body.textContent).toContain('Result unavailable');
  });
});
