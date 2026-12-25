import { act } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreferencesContext, type PreferencesContextProps } from '@/context/PreferencesContext';
import { Language, Theme } from '@/shared/types/types';
import Tool142 from '@/components/tools/tool-142-compound-purity-active-yield-estimator';

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mountedRoots: Root[] = [];
const mountedContainers: HTMLElement[] = [];

function withPreferences(language: Language, clock: () => Date) {
  const value = {
    language,
    unitSystem: 'metric',
    theme: Theme.DARK,
    status: 'IDLE',
    isAutoDetected: false,
    locale: language === Language.AR ? 'ar' : 'en',
    currency: 'USD',
    formatPrice: (price: number) => `$${price}`,
    setLanguage: () => undefined,
    setUnitSystem: () => undefined,
    setTheme: () => undefined,
    t: (key: string) => key,
    content: {} as unknown,
    isRTL: language === Language.AR,
    refreshDetection: async () => undefined,
  } as PreferencesContextProps;
  return <PreferencesContext.Provider value={value}><Tool142 now={clock} /></PreferencesContext.Provider>;
}

function mount(html: string): HTMLElement {
  const container = document.createElement('div');
  container.innerHTML = html;
  document.body.appendChild(container);
  mountedContainers.push(container);
  return container;
}

afterEach(async () => {
  await act(async () => {
    while (mountedRoots.length > 0) mountedRoots.pop()?.unmount();
  });
  while (mountedContainers.length > 0) mountedContainers.pop()?.remove();
  vi.restoreAllMocks();
});

describe.each([
  ['English', Language.EN, 'ltr'],
  ['Arabic', Language.AR, 'rtl'],
] as const)('Tool 142 envelope hydration (%s)', (_label, language, direction) => {
  it('renders the empty state on the server and hydrates without reading the clock or mismatching', async () => {
    const clock = vi.fn(() => new Date('2026-12-05T12:00:00.000Z'));
    const serverHtml = renderToString(withPreferences(language, clock));
    expect(serverHtml).toContain(language === Language.AR ? 'حساب كتلة من نتيجة اختبار مدخلة' : 'Mass Arithmetic');
    expect(serverHtml).not.toContain('Deterministic result audit');
    expect(serverHtml).toContain(`dir="${direction}"`);
    expect(clock).not.toHaveBeenCalled();

    const container = mount(serverHtml);
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let root!: Root;
    await act(async () => {
      root = hydrateRoot(container, withPreferences(language, clock));
    });
    mountedRoots.push(root);

    expect(consoleError).not.toHaveBeenCalled();
    expect(clock).not.toHaveBeenCalled();
    expect(container.querySelector('main')).toHaveAttribute('dir', direction);
    expect(container.querySelector('[data-r6-engine-audit]')).toBeNull();
  });
});
