import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Tool064 from './tool-064-sperm-production-optimizer';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-064-sperm-production-optimizer-pipeline', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/tools/r6/tool-064-sperm-production-optimizer-pipeline')>();
  return {
    ...original,
    runSpermOptimizer: () => ({ ok: false, error: new Error('forced contract failure') }),
  };
});

afterEach(() => cleanup());

describe('tool-064 DEGRADED state', () => {
  it('shows DEGRADED and no clinical value when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool064 />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('textbox', { name: /Months since last cycle/i }), {
      target: { value: '6' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Export descriptive CSV' })).toHaveProperty('disabled', true);
    expect(document.body.textContent).toContain('Result could not be built');
  });
});
