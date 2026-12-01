import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool057 from './tool-057-free-testosterone-manager';
import { calculateFreeTestosterone } from '@/lib/tools/engines/tool-057-free-testosterone-manager';

afterEach(() => cleanup());

function renderTool(locale: 'ar' | 'en' = 'en') {
  return render(withToolPreferences(<Tool057 />, locale, 'metric'));
}

function field(name: string): HTMLInputElement {
  const element = document.querySelector(`[data-r6-field="${name}"]`);
  if (!(element instanceof HTMLInputElement)) throw new Error(`missing field ${name}`);
  return element;
}

function fillAll() {
  fireEvent.change(field('totalTestNgDl'), { target: { value: '500' } });
  fireEvent.change(field('shbgNmolL'), { target: { value: '30' } });
  fireEvent.change(field('albuminGDl'), { target: { value: '4.2' } });
}

async function waitForState(state: string) {
  await waitFor(() => expect(document.querySelector(`[data-r6-state="${state}"]`)).not.toBeNull());
}

function boxes(): HTMLElement[] {
  return Array.from(document.querySelectorAll('[data-r6-box]')) as HTMLElement[];
}

describe('Tool 057 GENIUS-12 surface', () => {
  it('renders twelve ordered boxes with unique ids in the empty state', () => {
    renderTool();
    const all = boxes();
    expect(all).toHaveLength(12);
    expect(all.map((box) => box.getAttribute('data-r6-box'))).toEqual(
      Array.from({ length: 12 }, (_, index) => String(index + 1)),
    );
    expect(new Set(all.map((box) => box.getAttribute('data-r6-box-id'))).size).toBe(12);
    expect(document.querySelector('[data-r6-genius="tool-057"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-persistence="none"]')).not.toBeNull();
  });

  it('marks the CORE-5 subset as boxes 2, 3, 7, 9 and 12', () => {
    renderTool();
    const core = Array.from(document.querySelectorAll('[data-r6-core]')) as HTMLElement[];
    expect(core.map((box) => box.getAttribute('data-r6-box'))).toEqual(['2', '3', '7', '9', '12']);
    expect(core.map((box) => box.getAttribute('data-r6-core'))).toEqual(['c1', 'c2', 'c3', 'c4', 'c5']);
  });

  it('badges every box with its true provenance', () => {
    renderTool();
    const sources = boxes().map((box) => box.getAttribute('data-r6-box-source'));
    expect(sources).toEqual([
      'engine',
      'engine',
      'static',
      'static',
      'engine',
      'not_available',
      'static',
      'static',
      'not_available',
      'static',
      'not_available',
      'static',
    ]);
    expect(document.querySelector('[data-r6-box-source="not_available"]')?.textContent).toContain(
      'NOT_AVAILABLE',
    );
  });

  it('switches to the compact view showing exactly the five core boxes', () => {
    renderTool();
    const compactButton = Array.from(document.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Compact'),
    );
    expect(compactButton).toBeTruthy();
    fireEvent.click(compactButton as HTMLElement);
    expect(boxes().map((box) => box.getAttribute('data-r6-box'))).toEqual(['2', '3', '7', '9', '12']);
    const fullButton = Array.from(document.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Full (12)'),
    );
    fireEvent.click(fullButton as HTMLElement);
    expect(boxes()).toHaveLength(12);
  });

  it('shows the calculated estimate, equation, constants and NOT_AVAILABLE marker', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const text = document.body.textContent ?? '';
    expect(text).toContain('112.4 pg/mL');
    expect(text).toContain('2.25%');
    expect(text).toContain('vermeulen-albumin-binding');
    expect(text).toContain('N = 0.5217·A + 1');
    expect(document.querySelector('[data-r6-constants="true"]')?.textContent).toContain(
      'k=0.5217 L/g',
    );
    expect(document.querySelector('[data-r6-constants="true"]')?.textContent).toContain(
      'M=288.42 g/mol',
    );
    expect(text).toContain('Clinical assessment: NOT_AVAILABLE');
  });

  it('states safety limits without a protocol, dose or reference range', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const safety = document.querySelector('[data-r6-box="7"]')?.textContent ?? '';
    expect(safety).toContain('does not assess whether a value is normal, low or high');
    expect(safety).toContain('No treatment, dose, cycle, supplement or TRT recommendation');
    expect(safety).toContain('emergency care');
    expect(safety).toContain('15-50 pg/mL range is unapproved and suppressed');
    expect(safety).not.toContain('take 200 mg');
  });

  it('shows the bibliography as PENDING_D_C4 and no approved source pack', async () => {
    renderTool();
    const sources = document.querySelector('[data-r6-box="9"]')?.textContent ?? '';
    expect(sources).toContain('SRC-VERMEULEN-1999');
    expect(sources).toContain('SRC-HO-2006');
    expect(sources).toContain('PENDING_D_C4');
    expect(sources).toContain('No approved source pack is attached');
    expect(sources).toContain('No approved clinical reference range');
  });

  it('computes a what-if scenario through the same engine without touching the other inputs', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const alt = document.querySelector('[data-r6-whatif="total"]');
    expect(alt).not.toBeNull();
    fireEvent.change(alt as HTMLInputElement, { target: { value: '600' } });
    const expected = calculateFreeTestosterone({
      total_test_ng_dl: 600,
      shbg_nmol_l: 30,
      albumin_g_dl: 4.2,
    });
    await waitFor(() =>
      expect(document.querySelector('[data-r6-whatif-result="true"]')).not.toBeNull(),
    );
    const scenario = document.querySelector('[data-r6-whatif-result="true"]')?.textContent ?? '';
    expect(scenario).toContain(`${expected.free_t_pg_ml_display} pg/mL`);
    expect(scenario).toContain(`${expected.free_t_pct_display}%`);
    expect(scenario).toContain('Difference from the current estimate');
    expect(field('shbgNmolL').value).toBe('30');
    expect(field('albuminGDl').value).toBe('4.2');
    const summary = document.querySelector('[data-r6-summary="full"]')?.textContent ?? '';
    expect(summary).toContain('112.4');
  });

  it('rejects a what-if value outside the declared bounds', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    fireEvent.change(document.querySelector('[data-r6-whatif="total"]') as HTMLInputElement, {
      target: { value: '5000' },
    });
    expect(document.querySelector('[data-r6-box="5"]')?.textContent).toContain(
      'outside the accepted range',
    );
    expect(document.querySelector('[data-r6-whatif-result="true"]')).toBeNull();
  });

  it('keeps the export enabled only when a full result exists', async () => {
    renderTool();
    const exportButton = document.querySelector('[data-r6-action="export"]') as HTMLButtonElement;
    expect(exportButton).not.toBeNull();
    expect(exportButton.disabled).toBe(true);
    fillAll();
    await waitForState('FULL');
    expect((document.querySelector('[data-r6-action="export"]') as HTMLButtonElement).disabled).toBe(
      false,
    );
  });

  it('states that cross-tool hand-off is manual re-entry only', async () => {
    renderTool();
    fillAll();
    await waitForState('FULL');
    const box = document.querySelector('[data-r6-box="8"]')?.textContent ?? '';
    expect(box).toContain('No result, no free-T estimate and no interpretation are transferred');
    expect(box).toContain('re-entered by hand');
    expect(box).toContain('Androgenic Balance Calculator');
    expect(box).toContain('SHBG Modulator');
  });

  it('localizes the twelve boxes and core labels into Arabic', async () => {
    renderTool('ar');
    expect(document.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    const text = document.body.textContent ?? '';
    expect(text).toContain('كيف يُحسب');
    expect(text).toContain('السلامة والحدود');
    expect(text).toContain('المصادر');
    expect(text).toContain('غير متاح');
    expect(document.querySelector('[data-r6-box="1"] [data-r6-box-source="engine"]')).toBeNull();
    expect(document.querySelector('[data-r6-box="1"]')?.textContent).toContain('المحرك');
  });
});
