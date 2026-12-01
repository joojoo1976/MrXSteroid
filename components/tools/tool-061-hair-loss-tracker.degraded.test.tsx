import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-061-hair-loss-tracker-pipeline', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/tools/r6/tool-061-hair-loss-tracker-pipeline')>();
  return {
    ...actual,
    runHairLossTracker: vi.fn(() => ({ ok: false, error: new Error('forced failure') })),
  };
});

import Tool061 from './tool-061-hair-loss-tracker';

afterEach(cleanup);

describe('tool-061 degraded state', () => {
  it('shows DEGRADED with no substitute value when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool061 />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('textbox', { name: /Weekly shed counts/i }), {
      target: { value: '30, 40, 50' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.body.textContent).toContain('The guarded calculation failed. No substitute value is shown.');
    expect(document.querySelector('[data-r6-primary="average"]')).toBeNull();
    expect(document.querySelector('[data-r6-whatif-result="true"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });
});
