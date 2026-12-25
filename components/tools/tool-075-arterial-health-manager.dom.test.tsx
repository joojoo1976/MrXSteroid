import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool075ArterialHealthManager from './tool-075-arterial-health-manager';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Tool 075 arterial-health UI states and safety copy', () => {
  it('starts EMPTY with no defaults and no result', () => {
    const { container } = render(withToolPreferences(<Tool075ArterialHealthManager />, 'en', 'metric'));
    expect(screen.getByRole('heading', { name: 'Arterial Health Manager' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Systolic Blood Pressure/)).toHaveValue('');
    expect(screen.getByLabelText(/Diastolic Blood Pressure/)).toHaveValue('');
    expect(screen.getByLabelText(/Age/)).toHaveValue('');
    expect(container.querySelector('[data-r6-result="full"]')).toBeNull();
    expect(container.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(screen.queryByText('Normal range')).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('dir', 'ltr');
  });

  it('keeps PARTIAL without inventing the missing value', async () => {
    const { container } = render(withToolPreferences(<Tool075ArterialHealthManager />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '120' } });
    await waitFor(() => expect(container.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(container.querySelector('[data-r6-result="full"]')).toBeNull();
    expect(screen.getByLabelText(/Diastolic Blood Pressure/)).toHaveValue('');
  });

  it('shows INVALID for a reversed reading without producing a category', async () => {
    const { container } = render(withToolPreferences(<Tool075ArterialHealthManager />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '110' } });
    await waitFor(() => expect(container.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert')).toHaveTextContent(/Systolic must be greater than diastolic/);
    expect(container.querySelector('[data-r6-result="full"]')).toBeNull();
  });

  it('shows a normal reading with arithmetic only and six explicit N/A panels', async () => {
    const { container } = render(withToolPreferences(<Tool075ArterialHealthManager />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '115' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '75' } });
    await waitFor(() => expect(screen.getByText('Normal range')).toBeInTheDocument());
    expect(container.querySelector('[data-r6-map]')).toHaveTextContent('88.3 mmHg');
    expect(container.querySelector('[data-r6-pp]')).toHaveTextContent('40 mmHg');
    expect(container.querySelectorAll('[data-r6-na]')).toHaveLength(6);
    expect(container.querySelector('[data-r6-na="diagnosis"]')).toHaveTextContent('NOT AVAILABLE');
    expect(container.querySelector('[data-r6-na="emergency_determination"]')).toHaveTextContent('NOT AVAILABLE');
    expect(container.querySelector('[data-r6-na="arterial_risk_score"]')).toHaveTextContent('NOT AVAILABLE');
    expect(container.querySelector('[data-r6-na="stiffness_risk_band"]')).toHaveTextContent('NOT AVAILABLE');
    expect(container.querySelector('[data-r6-guidance="normal"]')).toBeInTheDocument();
    expect(container.querySelector('[data-r6-engine-audit]')?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
    expect(container.querySelector('[data-r6-ratio="tc_hdl"]')).toHaveTextContent('Not available');
  });

  it('shows optional lipid ratios and unscored context when supplied', async () => {
    const { container } = render(withToolPreferences(<Tool075ArterialHealthManager />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '155' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '85' } });
    fireEvent.change(screen.getByLabelText(/^Age/), { target: { value: '52' } });
    fireEvent.change(screen.getByLabelText(/Smoking status/), { target: { value: 'yes' } });
    fireEvent.change(screen.getByLabelText(/Total Cholesterol/), { target: { value: '260' } });
    fireEvent.change(screen.getByLabelText(/HDL Cholesterol/), { target: { value: '35' } });
    fireEvent.change(screen.getByLabelText(/Triglycerides/), { target: { value: '210' } });
    await waitFor(() => expect(container.querySelector('[data-r6-category="stage-2-hypertension"]')).not.toBeNull());
    expect(container.querySelector('[data-r6-ratio="tc_hdl"]')).toHaveTextContent('7.4');
    expect(container.querySelector('[data-r6-ratio="tg_hdl"]')).toHaveTextContent('6');
    expect(container.querySelector('[data-r6-context]')).toHaveTextContent('52');
    expect(container.querySelector('[data-r6-context]')).toHaveTextContent('Current smoker');
    expect(container.querySelector('[data-r6-na="arterial_risk_score"]')).toHaveTextContent('NOT AVAILABLE');
  });

  it('shows severe-range recheck and symptom-dependent emergency guidance, not an emergency finding', async () => {
    const { container } = render(withToolPreferences(<Tool075ArterialHealthManager />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '181' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '121' } });
    await waitFor(() => expect(screen.getByText('Severe range (>180 or >120)')).toBeInTheDocument());
    const guidance = container.querySelector('[data-r6-guidance="severe-range"]');
    expect(guidance).toHaveTextContent(/Wait at least one minute and repeat/);
    expect(guidance).toHaveTextContent(/call local emergency services now/);
    expect(guidance).toHaveTextContent(/does not assess symptoms or determine an emergency/);
    expect(screen.getByRole('link', { name: 'Source: American Heart Association (2025)' })).toHaveAttribute('href', expect.stringContaining('heart.org'));
    expect(container.querySelector('[data-r6-na="emergency_determination"]')).toHaveTextContent('NOT AVAILABLE');
  });

  it('accepts Arabic-Indic digits and renders RTL', async () => {
    const { container } = render(withToolPreferences(<Tool075ArterialHealthManager />, 'ar', 'metric'));
    fireEvent.change(screen.getByLabelText(/ضغط الدم الانقباضي/), { target: { value: '١١٥' } });
    fireEvent.change(screen.getByLabelText(/ضغط الدم الانبساطي/), { target: { value: '٧٥' } });
    await waitFor(() => expect(screen.getByText('ضمن النطاق الطبيعي')).toBeInTheDocument());
    expect(container.firstElementChild).toHaveAttribute('dir', 'rtl');
    expect(screen.getByRole('link', { name: 'المصدر: جمعية القلب الأمريكية (2025)' })).toBeInTheDocument();
  });

  it('renders all twelve GENIUS boxes in fixed order with CORE-5 at 2,3,7,9,12', () => {
    const { container } = render(withToolPreferences(<Tool075ArterialHealthManager />, 'en', 'metric'));
    const boxes = Array.from(container.querySelectorAll('[data-r6-genius="12"] [data-r6-box]'));
    expect(boxes.map((box) => box.getAttribute('data-r6-box'))).toEqual(['1','2','3','4','5','6','7','8','9','10','11','12']);
    const core = boxes.filter((box) => box.getAttribute('data-core'));
    expect(core.map((box) => box.getAttribute('data-r6-box'))).toEqual(['2','3','7','9','12']);
  });

  it('does not persist or send the record', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(withToolPreferences(<Tool075ArterialHealthManager />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '115' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '75' } });
    expect(setItem).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    setItem.mockRestore();
    fetchSpy.mockRestore();
  });
});
