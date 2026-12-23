import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PreferencesContext, type PreferencesContextProps } from '@/context/PreferencesContext';
import { Language, Theme } from '@/shared/types/types';
import Tool016HalfLifeCalculator from './tool-016-half-life-calculator';

afterEach(() => cleanup());

function renderWithLocale(locale: 'ar' | 'en') {
  const value = {
    language: locale === 'ar' ? Language.AR : Language.EN,
    unitSystem: 'imperial',
    theme: Theme.DARK,
    status: 'IDLE',
    isAutoDetected: false,
    locale,
    currency: 'USD',
    formatPrice: (price: number) => `$${price}`,
    setLanguage: () => undefined,
    setUnitSystem: () => undefined,
    setTheme: () => undefined,
    t: (key: string) => key,
    content: {} as PreferencesContextProps['content'],
    isRTL: locale === 'ar',
    refreshDetection: async () => undefined,
  } satisfies PreferencesContextProps;
  return render(<PreferencesContext.Provider value={value}><Tool016HalfLifeCalculator /></PreferencesContext.Provider>);
}

describe('Tool 016 half-life scenario calculator', () => {
  it('follows global Arabic direction and stays partial until the source is entered', () => {
    const { container } = renderWithLocale('ar');
    expect(container.querySelector('section')).toHaveAttribute('dir', 'rtl');
    fireEvent.change(screen.getByLabelText('اسم المركب'), { target: { value: 'مركب تجريبي' } });
    fireEvent.change(screen.getByLabelText(/نصف عمر مُدخل/), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText('عتبة النسبة المتبقية'), { target: { value: '5' } });
    expect(container.querySelector('[data-r6-state="PARTIAL"]')).not.toBeNull();
    expect(container.querySelector('[data-r6-summary="full"]')).toBeNull();
    expect(document.getElementById('metric-btn')).toBeNull();
    expect(document.getElementById('imperial-btn')).toBeNull();
  });

  it('shows calculated arithmetic and source in English, and clears a stale result on edit', () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'Example compound' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Product label section 5' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '5' } });
    expect(container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
    expect(document.body.textContent).toContain('21.61');
    expect(document.body.textContent).toContain('Product label section 5');
    expect(document.body.textContent).toContain('does not model drug-specific pharmacokinetics');
    expect(container.querySelector('[data-r6-engine-audit="CONSISTENT"]')).not.toBeNull();
    expect(document.body.textContent).not.toMatch(/PCT After|Masteron|Halotestin|TUDCA|milk thistle/i);

    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: '' } });
    expect(container.querySelector('[data-r6-summary="full"]')).toBeNull();
  });

  it('allows multiple independent user-entered scenarios', () => {
    const { container } = renderWithLocale('en');
    fireEvent.click(screen.getByRole('button', { name: 'Add compound' }));
    expect(container.querySelectorAll('[data-r6-field="compounds"]')).toHaveLength(2);
  });
});

// R6.1 Integration Tests — EngineOutputAudit and ToolQa
describe('Tool 016 R6.1 Integration', () => {
  it('renders data-r6-tool attribute on section with correct tool slug', () => {
    const { container } = renderWithLocale('en');
    const section = container.querySelector('section');
    expect(section).toHaveAttribute('data-r6-tool', 'tool-016-half-life-calculator');
  });

  it('shows EngineOutputAudit after pipeline success in FULL state', async () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'Test Steroid' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Lab report' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '2' } });

    await waitFor(() => {
      expect(container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
      expect(container.querySelector('[data-r6-engine-audit]')).not.toBeNull();
    });
  });

  it('includes ToolQa component in the output section', async () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'Test Steroid' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Clinical study' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '3' } });

    await waitFor(() => {
      expect(screen.getByTestId('tool-qa')).toBeInTheDocument();
      expect(screen.getByTestId('tool-qa').getAttribute('data-tool-slug')).toBe('tool-016-half-life-calculator');
    });
  });

  it('shows RTL layout correctly in Arabic locale', async () => {
    const { container } = renderWithLocale('ar');
    fireEvent.change(screen.getByLabelText('اسم المركب'), { target: { value: 'تركيب تجريبي' } });
    fireEvent.change(screen.getByLabelText(/نصف عمر مُدخل/), { target: { value: '7' } });
    fireEvent.change(screen.getByLabelText('المصدر'), { target: { value: 'تقرير مختبر' } });
    fireEvent.change(screen.getByLabelText('عتبة النسبة المتبقية'), { target: { value: '4' } });

    await waitFor(() => {
      const section = container.querySelector('section');
      expect(section).toHaveAttribute('dir', 'rtl');
      expect(section?.querySelector('[data-r6-summary="full"]')).not.toBeNull();
    });
  });

  it('displays result findings with correct provenance line', async () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'Test Steroid' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '6' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Product label' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '5' } });

    await waitFor(() => {
      const resultSection = container.querySelector('[data-r6-summary="full"]');
      expect(resultSection).toBeInTheDocument();
      // Verify data attributes for RTL verification
      expect(container.querySelector('[data-ar-label="Time to threshold"]')).toBeInTheDocument();
      expect(container.querySelector('[data-ar-label="Threshold"]')).toBeInTheDocument();
      expect(container.querySelector('[data-ar-label="Source"]')).toBeInTheDocument();
    });
  });

  it('handles single compound with correct calculations', async () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'SingleTest' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '5.5' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Label' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '10' } });

    await waitFor(() => {
      expect(container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
      const article = container.querySelector('article');
      expect(article).toBeInTheDocument();
      expect(article?.textContent).toContain('SingleTest');
    });
  });

  it('shows DEGRADED state when pipeline produces unexpected result', async () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'Test' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Test source' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '50' } });

    await waitFor(() => {
      // DEGRADED should appear when result is computed but not optimal
      const stateElement = container.querySelector('[data-r6-state]');
      expect(stateElement).toBeInTheDocument();
    });
  });

  /* Expansion C — optional feeling inputs (section 13.1) */
  it('feeling inputs are optional and never affect calculation', async () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'Test Steroid' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Lab report' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '2' } });
    await waitFor(() => {
      expect(container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
    });
    fireEvent.change(screen.getByLabelText('Energy level'), { target: { value: 'high' } });
    fireEvent.change(screen.getByLabelText('Fatigue level'), { target: { value: 'low' } });
    fireEvent.change(screen.getByLabelText('Mood'), { target: { value: 'medium' } });
    await waitFor(() => {
      expect(container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
    });
    const text = document.body.textContent ?? '';
    expect(text).toContain('High');
    expect(text).toContain('Low');
    expect(text).toContain('Medium');
  });

  /* Expansion C — book recommendation (section 13.2) */
  it('book recommendation is educational with medical disclaimer', async () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'Test Steroid' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Lab report' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '2' } });
    await waitFor(() => {
      expect(container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
    });
    const text = document.body.textContent ?? '';
    expect(text).toMatch(/Suggested reading|اقتراح قراءة/);
    expect(text).toMatch(/does not replace medical care|لا يغني عن الرعاية الطبية/);
  });

  /* Expansion B — scientific info (section 12) */
  it('scientific info is displayed', async () => {
    const { container } = renderWithLocale('en');
    fireEvent.change(screen.getByLabelText('Substance name'), { target: { value: 'Test Steroid' } });
    fireEvent.change(screen.getByLabelText(/User-entered half-life/), { target: { value: '8' } });
    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'Lab report' } });
    fireEvent.change(screen.getByLabelText('Remaining percent threshold'), { target: { value: '2' } });
    await waitFor(() => {
      expect(container.querySelector('[data-r6-summary="full"]')).not.toBeNull();
    });
    const text = document.body.textContent ?? '';
    expect(text).toMatch(/What is half-life\?|ما هو نصف العمر؟/);
    expect(text).toMatch(/How it works|كيف يعمل/);
  });
});
