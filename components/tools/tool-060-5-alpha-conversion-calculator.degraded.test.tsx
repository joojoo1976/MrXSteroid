import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline')>();
  return {
    ...actual,
    runDhtRatio: vi.fn(() => ({ ok: false as const, error: new Error('forced validation failure') })),
  };
});

import Tool060 from './tool-060-5-alpha-conversion-calculator';

afterEach(() => cleanup());

describe('tool-060 DEGRADED state', () => {
  it('never substitutes an estimate when the guarded pipeline fails', async () => {
    render(withToolPreferences(<Tool060 />, 'en', 'metric'));
    const set = (name: string, value: string) => {
      const input = document.querySelector(`[data-r6-field="${name}"]`);
      if (input instanceof HTMLInputElement || input instanceof HTMLSelectElement) {
        fireEvent.change(input, { target: { value } });
      }
    };
    set('testosterone_ng_dl', '800');
    set('dht_ng_dl', '80');
    set('assay_comparability', 'same_lab_same_assay');
    await waitFor(() => expect(document.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(document.body.textContent).toContain('Result unavailable');
    expect(document.querySelector('[data-r6-primary="ratio"]')).toBeNull();
  });
});
