import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { PreferencesContext, type PreferencesContextProps } from '@/context/PreferencesContext';
import { Language, Theme } from '@/shared/types/types';
import Page from './page';

vi.mock('@/lib/hooks/useToolState', () => ({
  useUserToolState: () => ({ data: undefined, isLoading: false }),
  useUpdateToolState: () => ({ mutate: vi.fn(), isPending: false }),
  useDebounce: (callback: (...args: unknown[]) => unknown) => callback,
}));

function renderWithPreferences() {
  const value = {
    language: Language.AR,
    unitSystem: 'metric',
    theme: Theme.DARK,
    status: 'IDLE',
    isAutoDetected: false,
    locale: 'ar',
    currency: 'USD',
    formatPrice: (price: number) => `$${price}`,
    setLanguage: vi.fn(),
    setUnitSystem: vi.fn(),
    setTheme: vi.fn(),
    t: (key: string) => key,
    content: {} as any,
    isRTL: true,
    refreshDetection: vi.fn().mockResolvedValue(undefined),
  } satisfies PreferencesContextProps;

  return render(
    <PreferencesContext.Provider value={value}>
      <Page />
    </PreferencesContext.Provider>
  );
}

describe('Tool 024 Page Route', () => {
  it('renders the Tool 024 component directly', () => {
    const { container } = renderWithPreferences();
    expect(container.querySelector('[data-r6-tool="tool-024-bloodwork-interpreter"]')).not.toBeNull();
  });
});