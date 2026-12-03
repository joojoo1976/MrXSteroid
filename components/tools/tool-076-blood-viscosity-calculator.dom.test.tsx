import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool076BloodViscosityCalculator from './tool-076-blood-viscosity-calculator';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function fillMinimal(container: HTMLElement, value = '44') {
  fireEvent.change(container.querySelector('[data-r6-field="hematocrit"]') as HTMLInputElement, { target: { value } });
}

describe('Tool 076 descriptive blood-rheology UI', () => {
  it('starts EMPTY with twelve blank fields, no defaults, no result and no persistence', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'));
    const storageSpy = vi.spyOn(Storage.prototype, 'setItem');
    const { container } = render(withToolPreferences(<Tool076BloodViscosityCalculator />, 'en', 'metric'));
    expect(screen.getByRole('heading', { name: 'Blood Viscosity Calculator' })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-r6-field]')).toHaveLength(12);
    container.querySelectorAll('[data-r6-field]').forEach((field) => expect(field).toHaveValue(''));
    expect(container.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(container.querySelector('[data-r6-result]')).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(storageSpy).not.toHaveBeenCalled();
    expect(container.firstElementChild).toHaveAttribute('dir', 'ltr');
  });

  it('keeps PARTIAL without inventing a hematocrit', async () => {
    const { container } = render(withToolPreferences(<Tool076BloodViscosityCalculator />, 'en', 'metric'));
    fireEvent.change(container.querySelector('[data-r6-field="hydration"]') as HTMLSelectElement, { target: { value: 'adequate' } });
    await waitFor(() => expect(container.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(container.querySelector('[data-r6-result]')).toBeNull();
    expect(container.querySelector('[data-r6-field="hematocrit"]')).toHaveValue('');
  });

  it('shows INVALID and no result for an out-of-range hematocrit', async () => {
    const { container } = render(withToolPreferences(<Tool076BloodViscosityCalculator />, 'en', 'metric'));
    fillMinimal(container, '99');
    await waitFor(() => expect(container.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert')).toHaveTextContent(/outside the supported plausibility range/);
    expect(container.querySelector('[data-r6-result]')).toBeNull();
  });

  it('shows FULL with six explicit N/A panels and no synthetic viscosity or risk label', async () => {
    const { container } = render(withToolPreferences(<Tool076BloodViscosityCalculator />, 'en', 'metric'));
    fillMinimal(container, '44');
    await waitFor(() => expect(container.querySelector('[data-r6-result="full"]')).not.toBeNull());
    expect(container.querySelector('[data-r6-hematocrit]')).toHaveTextContent('44 %');
    expect(container.querySelectorAll('[data-r6-na]')).toHaveLength(6);
    for (const key of ['estimated_viscosity_cp', 'relative_viscosity_score', 'viscosity_band', 'thrombotic_risk', 'hyperviscosity_probability', 'clinical_severity']) {
      expect(container.querySelector('[data-r6-na="' + key + '"]')).toHaveTextContent('NOT AVAILABLE');
    }
    expect(container.querySelector('[data-r6-clinical]')).toHaveTextContent('NOT_AVAILABLE');
    expect(container.textContent).not.toContain('Normal range');
    expect(container.textContent).not.toContain('1.45');
    expect(container.querySelector('[data-r6-genius="12"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-r6-box]')).toHaveLength(12);
    expect(Array.from(container.querySelectorAll('[data-core]')).map((el) => el.getAttribute('data-core'))).toEqual(['c2', 'c3', 'c7', 'c9', 'c12']);
    expect(container.textContent).not.toMatch(/History|Rating/);
    expect(container.querySelector('[data-r6-export]')).toBeInTheDocument();
  });

  it('shows DEGRADED with the verbatim measured value and PARTIAL provenance', async () => {
    const { container } = render(withToolPreferences(<Tool076BloodViscosityCalculator />, 'en', 'metric'));
    fillMinimal(container, '48');
    fireEvent.change(container.querySelector('[data-r6-field="measuredValue"]') as HTMLInputElement, { target: { value: '5.2' } });
    fireEvent.change(container.querySelector('[data-r6-field="measuredUnit"]') as HTMLSelectElement, { target: { value: 'cP' } });
    fireEvent.change(container.querySelector('[data-r6-field="specimen"]') as HTMLSelectElement, { target: { value: 'plasma' } });
    await waitFor(() => expect(container.querySelector('[data-r6-state="DEGRADED"]')).not.toBeNull());
    expect(container.querySelector('[data-r6-measured]')).toHaveTextContent('5.2 cP');
    expect(container.querySelector('[data-r6-provenance]')).toHaveAttribute('data-r6-provenance', 'PARTIAL');
    expect(container.textContent).toContain('NOT AVAILABLE');
  });

  it('renders Arabic RTL labels without changing the record contract', () => {
    const { container } = render(withToolPreferences(<Tool076BloodViscosityCalculator />, 'ar', 'metric'));
    expect(container.firstElementChild).toHaveAttribute('dir', 'rtl');
    expect(screen.getByRole('heading', { name: 'حاسبة لزوجة الدم' })).toBeInTheDocument();
    expect(container.querySelectorAll('[data-r6-field]')).toHaveLength(12);
    expect(container.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
  });

  it('creates a local CSV only on explicit action', async () => {
    const createObjectURL = vi.fn(() => 'blob:tool076');
    const revokeObjectURL = vi.fn();
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL, revokeObjectURL }));
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { container } = render(withToolPreferences(<Tool076BloodViscosityCalculator />, 'en', 'metric'));
    fillMinimal(container, '44');
    await waitFor(() => expect(container.querySelector('[data-r6-export]')).not.toBeNull());
    expect(createObjectURL).not.toHaveBeenCalled();
    fireEvent.click(container.querySelector('[data-r6-export]') as HTMLButtonElement);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:tool076');
    const blob = (createObjectURL.mock.calls[0] as unknown as [Blob])[0];
    const text = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blob);
    });
    expect(text).toContain('"estimated_viscosity_cp","NOT_AVAILABLE"');
    expect(text).toContain('"thrombotic_risk","NOT_AVAILABLE"');
  });
});
