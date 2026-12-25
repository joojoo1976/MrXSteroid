import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesContext, type PreferencesContextProps } from '@/context/PreferencesContext';
import { Language, Theme } from '@/shared/types/types';
import Tool027EsterConversion from '@/components/tools/tool-027-ester-conversion';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

beforeEach(() => vi.mocked(localStorage.setItem).mockClear());

function renderWithLocale(locale: 'en' | 'ar') {
  const preferences: PreferencesContextProps = {
    language: locale === 'ar' ? Language.AR : Language.EN,
    unitSystem: 'metric',
    theme: Theme.DARK,
    status: 'IDLE',
    isAutoDetected: false,
    locale: locale === 'ar' ? 'ar-EG' : 'en-US',
    currency: 'USD',
    formatPrice: (price) => `$${price}`,
    setLanguage: () => undefined,
    setUnitSystem: () => undefined,
    setTheme: () => undefined,
    t: () => '',
    content: {} as PreferencesContextProps['content'],
    isRTL: locale === 'ar',
    refreshDetection: async () => undefined,
  };
  return render(<PreferencesContext.Provider value={preferences}><Tool027EsterConversion /></PreferencesContext.Provider>);
}

function fillScenario() {
  fireEvent.change(screen.getByLabelText('Source substance'), { target: { value: 'Material A' } });
  fireEvent.change(screen.getByLabelText('Source mass'), { target: { value: '100' } });
  fireEvent.change(screen.getByLabelText('Source mass unit'), { target: { value: 'mg' } });
  fireEvent.change(screen.getByLabelText('Source molar mass'), { target: { value: '100' } });
  fireEvent.change(screen.getByLabelText('Source molar mass source'), { target: { value: 'Source A' } });
  fireEvent.change(screen.getByLabelText('Target substance'), { target: { value: 'Material B' } });
  fireEvent.change(screen.getByLabelText('Target molar mass'), { target: { value: '200' } });
  fireEvent.change(screen.getByLabelText('Target molar mass source'), { target: { value: 'Source B' } });
  fireEvent.change(screen.getByLabelText('Target mass unit'), { target: { value: 'mg' } });
}

describe('Tool 027 ester conversion calculator', () => {
  it('requires complete sourced values and recalculates deterministically', () => {
    const { container } = renderWithLocale('en');
    expect(container.querySelector('[data-r6-summary="full"]')).toBeNull();
    fillScenario();

    const summary = container.querySelector('[data-r6-summary="full"]');
    expect(summary).not.toBeNull();
    expect(summary?.textContent).toContain('200');
    expect(summary?.textContent).toContain('mg');
    expect(summary?.textContent).not.toMatch(/dose|potency|bioavailability|recommendation/i);
    expect(localStorage.setItem).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Target molar mass'), { target: { value: '250' } });
    expect(container.querySelector('[data-r6-summary="full"]')?.textContent).toContain('250');
  });

  it('uses Arabic RTL without local language or unit controls', () => {
    const { container } = renderWithLocale('ar');
    expect(container.querySelector('section')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByRole('heading', { name: 'حاسبة تحويل الإستر' })).toBeInTheDocument();
    expect(screen.getByText(/النتيجة تحويل حتمي للكتلة المولية/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /metric|imperial|وحدات/i })).toBeNull();
  });
});
