import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { withToolPreferences } from './tool-preferences.test-utils';
import Tool034 from './tool-034-compound-clearance';

afterEach(() => cleanup());

function renderTool(locale: 'ar' | 'en', unitSystem: 'metric' | 'imperial' = 'metric') {
  return render(withToolPreferences(<Tool034 />, locale, unitSystem));
}

describe('Tool 034 fractional-decay UI', () => {
  it('starts empty and states that the threshold is arithmetic only', () => {
    const { container } = renderTool('ar');
    expect(container.querySelector('section')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText(/الإزالة حساب أُحادي الأسي حتمي/)).toBeInTheDocument();
    expect(screen.getByText(/أدخل اسم المركب ونصف عمر/)).toBeInTheDocument();
    expect(container.querySelector('[data-r6-summary="full"]')).toBeNull();
  });

  it('calculates only after explicit source-backed inputs and follows the global language setting', () => {
    const view = renderTool('ar');
    fireEvent.change(screen.getByLabelText('اسم المركب'), { target: { value: 'Example label' } });
    fireEvent.change(screen.getByLabelText('نصف عمر (أيام)'), { target: { value: '4.5' } });
    fireEvent.change(screen.getByLabelText('مصدر نصف عمر'), { target: { value: 'Source name or URL' } });
    fireEvent.change(screen.getByLabelText('تاريخ آخر جرعة (YYYY-MM-DD)'), { target: { value: '2026-01-01' } });
    fireEvent.change(screen.getByLabelText('تاريخ التقييم (YYYY-MM-DD)'), { target: { value: '2026-01-31' } });
    fireEvent.change(screen.getByLabelText('العتبة (0.001–0.2)'), { target: { value: '0.01' } });

    expect(view.container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
    expect(screen.getByDisplayValue('Source name or URL')).toBeInTheDocument();
    expect(view.container.querySelector('[data-r6-summary="full"]')?.textContent).toContain('%');

    view.rerender(withToolPreferences(<Tool034 />, 'en', 'imperial'));
    expect(screen.getByRole('heading', { name: 'Compound Clearance Calculator' })).toBeInTheDocument();
    expect(view.container.querySelector('section')).toHaveAttribute('dir', 'ltr');
    expect(screen.getByDisplayValue('4.5')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Source name or URL')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /English|عربي|Metric|Imperial|اللغة|القياس/i })).not.toBeInTheDocument();
  });
});
