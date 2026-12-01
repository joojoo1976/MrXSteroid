import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import Tool069DetoxificationOptimizer from './tool-069-detoxification-optimizer';
import Tool079FatMetabolismCalculator from './tool-079-fat-metabolism-calculator';
import { withToolPreferences } from './tool-preferences.test-utils';

vi.mock('@/lib/tools/adapters/toolLogAdapter', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/tools/adapters/toolLogAdapter')>();
  return { ...original, loadDraft: vi.fn(() => null), saveDraft: vi.fn(() => true) };
});

afterEach(() => cleanup());

describe('Tools 069 and 079 measurement-preference integration', () => {
  it('keeps the Tool 069 descriptive record stable across metric, imperial and Arabic shells', () => {
    const view = render(withToolPreferences(<Tool069DetoxificationOptimizer />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('textbox', { name: 'Daily water' }), { target: { value: '2.5' } });
    expect(document.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull();
    expect(document.querySelector('[data-r6-water]')).toBeNull();

    view.rerender(withToolPreferences(<Tool069DetoxificationOptimizer />, 'en', 'imperial'));
    expect(screen.getByRole('textbox', { name: 'Daily water' })).toHaveValue('2.5');

    fireEvent.change(screen.getByRole('textbox', { name: 'Daily fiber' }), { target: { value: '35' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Cruciferous servings per week' }), { target: { value: '6' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Alcoholic drinks per week' }), { target: { value: '0' } });
    fireEvent.click(within(screen.getByRole('group', { name: 'NAC or glutathione support' })).getByRole('button', { name: 'Yes' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Oral compounds' })).getByRole('button', { name: 'No' }));
    expect(document.querySelector('[data-r6-score]')?.getAttribute('data-r6-score')).toBe('NOT_AVAILABLE');

    view.rerender(withToolPreferences(<Tool069DetoxificationOptimizer />, 'ar', 'metric'));
    expect(screen.getByRole('heading', { name: 'محسّن إزالة السموم' }).closest('[dir]')).toHaveAttribute('dir', 'rtl');
  });

  it('converts body weight kg/lb and keeps fat oxidation outputs stable', () => {
    const view = render(withToolPreferences(<Tool079FatMetabolismCalculator />, 'en', 'metric'));
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Body Weight (kg)' }), { target: { value: '90' } });
    const fatOxidation = screen.getByText('Estimated Fat Oxidation').nextElementSibling?.textContent;

    view.rerender(withToolPreferences(<Tool079FatMetabolismCalculator />, 'en', 'imperial'));
    expect(screen.getByRole('spinbutton', { name: 'Body Weight (lb)' })).toHaveValue(198.4);
    expect(screen.getByText('Estimated Fat Oxidation').nextElementSibling?.textContent).toBe(fatOxidation);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Body Weight (lb)' }), { target: { value: '200' } });
    view.rerender(withToolPreferences(<Tool079FatMetabolismCalculator />, 'ar', 'metric'));
    expect(Number((screen.getByRole('spinbutton', { name: /وزن الجسم/ }) as HTMLInputElement).value)).toBeCloseTo(90.718, 2);
    expect(screen.getByRole('heading', { name: 'حاسبة التمثيل الغذائي للدهون' }).closest('[dir]')).toHaveAttribute('dir', 'rtl');
  });
});
