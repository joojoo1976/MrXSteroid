import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool074BloodPressureTracker from './tool-074-blood-pressure-tracker';
import { getToolResultContext } from './r6/tool-result-store';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Tool 074 blood-pressure UI states and safety copy', () => {
  it('starts EMPTY with no default 120/80 and no result', () => {
    const { container } = render(withToolPreferences(<Tool074BloodPressureTracker />, 'en', 'metric'));
    expect(screen.getByRole('heading', { name: 'Blood Pressure Tracker' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Systolic Blood Pressure/)).toHaveValue('');
    expect(screen.getByLabelText(/Diastolic Blood Pressure/)).toHaveValue('');
    expect(container.querySelector('[data-r6-result="full"]')).toBeNull();
    expect(container.querySelector('[data-r6-state="EMPTY"]')).not.toBeNull();
    expect(screen.queryByText('Normal range')).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute('dir', 'ltr');
  });

  it('publishes only its own Q&A context and clears it on unmount', async () => {
    const { unmount } = render(withToolPreferences(<Tool074BloodPressureTracker />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '115' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '75' } });
    await waitFor(() => expect(getToolResultContext('tool-074-blood-pressure-tracker').findings.length).toBeGreaterThan(0));
    const category = getToolResultContext('tool-074-blood-pressure-tracker').findings.find((finding) => finding.code === 'BP_CATEGORY');
    expect(category?.value).toContain('Normal');
    expect(category?.value).toContain('(normal)');
    expect(category?.value).not.toMatch(/[\u0600-\u06FF]/);
    expect(getToolResultContext('tool-036-v4')).toEqual({ findings: [] });
    unmount();
    expect(getToolResultContext('tool-074-blood-pressure-tracker')).toEqual({ findings: [] });
  });

  it('keeps PARTIAL without inventing the missing value', async () => {
    const { container } = render(withToolPreferences(<Tool074BloodPressureTracker />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '120' } });
    await waitFor(() => expect(container.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull());
    expect(container.querySelector('[data-r6-result="full"]')).toBeNull();
    expect(screen.getByLabelText(/Diastolic Blood Pressure/)).toHaveValue('');
  });

  it('shows INVALID for a reversed reading without producing a category', async () => {
    const { container } = render(withToolPreferences(<Tool074BloodPressureTracker />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '110' } });
    await waitFor(() => expect(container.querySelector('[data-r6-state="INVALID"]')).not.toBeNull());
    expect(screen.getByRole('alert')).toHaveTextContent(/Systolic must be greater than diastolic/);
    expect(container.querySelector('[data-r6-result="full"]')).toBeNull();
  });

  it('shows a normal reading with arithmetic only and explicit N/A clinical fields', async () => {
    const { container } = render(withToolPreferences(<Tool074BloodPressureTracker />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '115' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '75' } });
    await waitFor(() => expect(screen.getByText('Normal range')).toBeInTheDocument());
    expect(container.querySelector('[data-r6-map]')).toHaveTextContent('88.3 mmHg');
    expect(container.querySelector('[data-r6-pp]')).toHaveTextContent('40 mmHg');
    expect(container.querySelector('[data-r6-na="diagnosis"]')).toHaveTextContent('NOT AVAILABLE');
    expect(container.querySelector('[data-r6-na="emergency_determination"]')).toHaveTextContent('NOT AVAILABLE');
    expect(container.querySelector('[data-r6-guidance="normal"]')).toBeInTheDocument();
    expect(container.querySelector('[data-r6-engine-audit]')?.getAttribute('data-r6-engine-audit')).toBe('CONSISTENT');
  });

  it('shows severe-range recheck and symptom-dependent emergency guidance, not an emergency finding', async () => {
    const { container } = render(withToolPreferences(<Tool074BloodPressureTracker />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '181' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '121' } });
    await waitFor(() => expect(screen.getByText('Severe range')).toBeInTheDocument());
    const guidance = container.querySelector('[data-r6-guidance="severe-range"]');
    expect(guidance).toHaveTextContent(/wait at least one minute and repeat/);
    expect(guidance).toHaveTextContent(/call local emergency services now/);
    expect(guidance).toHaveTextContent(/does not assess symptoms or determine an emergency/);
    expect(screen.getByRole('link', { name: 'Source: American Heart Association (2025)' })).toHaveAttribute('href', expect.stringContaining('heart.org'));
    expect(container.querySelector('[data-r6-na="emergency_determination"]')).toHaveTextContent('NOT AVAILABLE');
  });

  it('accepts Arabic-Indic digits and renders RTL', async () => {
    const { container } = render(withToolPreferences(<Tool074BloodPressureTracker />, 'ar', 'metric'));
    fireEvent.change(screen.getByLabelText(/ضغط الدم الانقباضي/), { target: { value: '١١٥' } });
    fireEvent.change(screen.getByLabelText(/ضغط الدم الانبساطي/), { target: { value: '٧٥' } });
    await waitFor(() => expect(screen.getByText('ضمن النطاق الطبيعي المرجعي')).toBeInTheDocument());
    expect(container.firstElementChild).toHaveAttribute('dir', 'rtl');
    expect(screen.getByRole('link', { name: 'المصدر: جمعية القلب الأمريكية (2025)' })).toBeInTheDocument();
  });

  it('renders all twelve GENIUS boxes in fixed order with CORE-5 at 2,3,7,9,12', () => {
    const { container } = render(withToolPreferences(<Tool074BloodPressureTracker />, 'en', 'metric'));
    const boxes = Array.from(container.querySelectorAll('[data-r6-genius="12"] [data-r6-box]'));
    expect(boxes.map((box) => box.getAttribute('data-r6-box'))).toEqual(['1','2','3','4','5','6','7','8','9','10','11','12']);
    const core = boxes.filter((box) => box.getAttribute('data-core'));
    expect(core.map((box) => box.getAttribute('data-r6-box'))).toEqual(['2','3','7','9','12']);
  });

  it('does not persist or send the reading', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(withToolPreferences(<Tool074BloodPressureTracker />, 'en', 'metric'));
    fireEvent.change(screen.getByLabelText(/Systolic Blood Pressure/), { target: { value: '115' } });
    fireEvent.change(screen.getByLabelText(/Diastolic Blood Pressure/), { target: { value: '75' } });
    expect(setItem).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    setItem.mockRestore();
    fetchSpy.mockRestore();
  });
});