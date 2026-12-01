import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-062-prostate-health-manager-pipeline', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/tools/r6/tool-062-prostate-health-manager-pipeline')>();
  return {
    ...actual,
    runProstateHealthManager: vi.fn(() => ({ ok: false, error: new Error('forced failure') })),
  };
});

import Tool062 from './tool-062-prostate-health-manager';

afterEach(cleanup);

describe('tool-062 degraded state', () => {
  it('shows DEGRADED with no substitute value when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool062 />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('textbox', { name: /Current PSA/i }), {
      target: { value: '3.4' },
    });
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.body.textContent).toContain('The guarded calculation failed. No substitute value is shown.');
    expect(document.querySelector('[data-r6-primary]')).toBeNull();
    expect(document.querySelector('[data-r6-whatif-result="true"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Download CSV' })).toBeDisabled();
  });
});
