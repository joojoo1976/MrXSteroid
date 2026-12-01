import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool058 from './tool-058-androgenic-balance-calculator';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function field(name: string): HTMLInputElement {
  const element = document.querySelector(`[data-r6-field="${name}"]`);
  if (!(element instanceof HTMLInputElement)) throw new Error(`missing field ${name}`);
  return element;
}

async function fillAndWait(locale: 'ar' | 'en' = 'en') {
  render(withToolPreferences(<Tool058 />, locale, 'metric'));
  fireEvent.change(field('dhtNgDl'), { target: { value: '60' } });
  fireEvent.change(field('testosteroneNgDl'), { target: { value: '800' } });
  fireEvent.change(field('estradiolPgMl'), { target: { value: '35' } });
  await waitFor(() => expect(document.querySelector('[data-r6-state="FULL"]')).not.toBeNull());
}

describe('Tool 058 GENIUS-12 surface', () => {
  it('renders twelve functional boxes in the governed order', async () => {
    await fillAndWait();
    const panels = Array.from(document.querySelectorAll('[data-r6-box]'));
    expect(panels).toHaveLength(12);
    expect(panels.map((panel) => panel.getAttribute('data-r6-box'))).toEqual(
      Array.from({ length: 12 }, (_, index) => String(index + 1)),
    );
    for (const panel of panels) {
      expect(panel.textContent?.trim().length).toBeGreaterThan(15);
    }
  });

  it('maps CORE-5 onto boxes 2, 3, 7, 9 and 12 exactly once', async () => {
    await fillAndWait();
    const marked = Array.from(document.querySelectorAll('[data-core]')).map((panel) => ({
      box: panel.getAttribute('data-r6-box'),
      core: panel.getAttribute('data-core'),
    }));
    expect(marked).toEqual([
      { box: '2', core: 'c1' },
      { box: '3', core: 'c2' },
      { box: '7', core: 'c3' },
      { box: '9', core: 'c4' },
      { box: '12', core: 'c5' },
    ]);
  });

  it('keeps every unavailable box visible with an explicit reason', async () => {
    await fillAndWait();
    for (const box of ['6', '9', '11', '12']) {
      const panel = document.querySelector(`[data-r6-box="${box}"]`);
      expect(panel?.getAttribute('data-r6-source')).toBe('not_available');
      expect(panel?.textContent).toMatch(/not available|unavailable|no validated|no approved|missing/i);
    }
  });

  it('recomputes a DHT what-if scenario without changing the other inputs', async () => {
    await fillAndWait();
    fireEvent.change(document.querySelector('#tool-058-whatif-dht') as HTMLInputElement, {
      target: { value: '150' },
    });
    await waitFor(() => {
      expect(document.querySelector('[data-r6-whatif-result="true"]')?.textContent).toContain('18.8%');
    });
    expect(document.querySelector('[data-r6-whatif-result="true"]')?.textContent).toContain('+11.25');
    expect(field('testosteroneNgDl').value).toBe('800');
  });

  it('exports a CSV with the NOT_AVAILABLE marker and no band', async () => {
    const create = vi.fn(() => 'blob:tool-058');
    const revoke = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { value: create, configurable: true });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revoke, configurable: true });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);

    await fillAndWait();
    fireEvent.click(document.querySelector('[data-r6-action="export"]') as HTMLElement);

    expect(create).toHaveBeenCalledTimes(1);
    const blob = create.mock.calls[0]?.[0] as Blob;
    const text = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blob);
    });
    expect(text).toContain('clinical_assessment,NOT_AVAILABLE');
    expect(text).toContain('dht_t_ratio_pct,7.5');
    expect(text.toLowerCase()).not.toContain('balanced');
    expect(click).toHaveBeenCalledTimes(1);
    expect(revoke).toHaveBeenCalledWith('blob:tool-058');
  });

  it('renders the GENIUS surface in Arabic with RTL', async () => {
    await fillAndWait('ar');
    const genius = document.querySelector('[data-r6-genius="12"]');
    expect(genius?.getAttribute('dir')).toBe('rtl');
    expect(genius?.textContent).toContain('اثنا عشر');
    expect(screen.getByRole('heading', { name: /GENIUS-12/ })).toBeTruthy();
  });
});