import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PreferencesContext, type PreferencesContextProps } from '@/context/PreferencesContext';
import { Language, Theme } from '@/shared/types/types';
import AIInsightPanel from './AIInsightPanel';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function withPreferences(children: React.ReactNode) {
  const value = {
    language: Language.EN,
    unitSystem: 'metric',
    theme: Theme.DARK,
    status: 'IDLE',
    isAutoDetected: false,
    locale: 'en',
    currency: 'USD',
    formatPrice: (price: number) => `$${price}`,
    setLanguage: () => undefined,
    setUnitSystem: () => undefined,
    setTheme: () => undefined,
    t: (key: string) => key,
    content: {} as unknown,
    isRTL: false,
    refreshDetection: async () => undefined,
  } as PreferencesContextProps;
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

describe('AIInsightPanel result privacy', () => {
  it('does not send findings until the user opts in, then labels deterministic output honestly', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, configured: false }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, source: 'deterministic', explanation: 'Grounded summary.', disclaimer: 'Informational only.' }) });
    vi.stubGlobal('fetch', fetchMock);

    render(withPreferences(<AIInsightPanel
      toolSlug="tool-149-physique-trajectory-simulator"
      provenanceLine="manual; kg"
      findings={[{ code: 'SCENARIO_1', labelAr: 'الوزن', labelEn: 'Weight', value: '82 kg', severity: 'info' }]}
    />));

    expect(screen.getByRole('button', { name: 'Explain this tool' })).toBeEnabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Explain my results' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const request = fetchMock.mock.calls[1][1] as RequestInit;
    const body = JSON.parse(String(request.body)) as { context?: { findings?: Array<{ value: string }> } };
    expect(body.context?.findings?.[0].value).toBe('82 kg');
    expect(await screen.findByText(/deterministic explanation; no live model used/i)).toBeInTheDocument();
  });

  it('supports a user question while keeping available results out of the request until consent', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, configured: true }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, source: 'deterministic', explanation: 'The tool compares the entered values.', disclaimer: 'Informational only.' }) });
    vi.stubGlobal('fetch', fetchMock);

    render(withPreferences(<AIInsightPanel
      toolSlug="tool-144-homebrew-chemistry-calculator"
      provenanceLine="manual measurements"
      findings={[{ code: 'DENSITY', labelAr: 'الكثافة', labelEn: 'Density', value: '1 g/mL', severity: 'info' }]}
    />));

    fireEvent.change(await screen.findByLabelText(/Ask about the tool/i), { target: { value: 'How is density used?' } });
    const askButton = screen.getByRole('button', { name: 'Ask assistant' });
    expect(askButton).toBeDisabled();
    fireEvent.click(screen.getByText(/I agree to send my question text/i).previousElementSibling as HTMLInputElement);
    expect(askButton).toBeEnabled();
    fireEvent.click(askButton);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const request = fetchMock.mock.calls[1][1] as RequestInit;
    const body = JSON.parse(String(request.body)) as { question?: string; context?: unknown };
    expect(body.question).toBe('How is density used?');
    expect(body.context).toBeUndefined();
    expect(await screen.findByText('The tool compares the entered values.')).toBeInTheDocument();
  });

  it('revokes question consent when the user edits the question', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true, configured: true }) }));
    render(withPreferences(<AIInsightPanel toolSlug="tool-144-homebrew-chemistry-calculator" />));
    const question = await screen.findByLabelText(/Ask about the tool/i);
    fireEvent.change(question, { target: { value: 'What does this tool calculate?' } });
    fireEvent.click(screen.getByText(/I agree to send my question text/i).previousElementSibling as HTMLInputElement);
    expect(screen.getByRole('button', { name: 'Ask assistant' })).toBeEnabled();

    fireEvent.change(question, { target: { value: 'What are its limits?' } });
    expect(screen.getByRole('button', { name: 'Ask assistant' })).toBeDisabled();
  });

  it('renders the server evidence boundary and contradiction audit instead of hiding them', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, configured: true }) })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          ok: true,
          source: 'deterministic',
          explanation: 'The attached values are inconsistent.',
          disclaimer: 'Informational only.',
          evidence: { level: 'E2', claimLevelCitations: false, claimCount: 0, sourceCount: 0 },
          analysis: {
            state: 'CONTRADICTORY',
            contradictions: [{ code: 'VALUE_MISMATCH', messageAr: 'القيم غير متسقة.', messageEn: 'The values are inconsistent.' }],
            warnings: [{ code: 'SINGLE_READING', messageAr: 'قراءة واحدة فقط.', messageEn: 'A single reading only.' }],
            knowledgeBoundary: { statementAr: 'حدود المعرفة.', statementEn: 'Knowledge boundary.' },
          },
        }),
      });
    vi.stubGlobal('fetch', fetchMock);
    render(withPreferences(<AIInsightPanel toolSlug="tool-144-homebrew-chemistry-calculator" />));
    fireEvent.click(await screen.findByRole('button', { name: 'Explain this tool' }));
    expect(await screen.findByText('The attached values are inconsistent.')).toBeInTheDocument();
    expect(screen.getByRole('alert').textContent).toContain('The values are inconsistent.');
    expect(screen.getByText(/A single reading only/)).toBeInTheDocument();
    expect(screen.getByText(/Evidence level:/).textContent).toContain('E2');
    expect(screen.getByText(/category references only/)).toBeInTheDocument();
    expect(screen.getByText('Knowledge boundary.')).toBeInTheDocument();
  });

  it('aborts a pending explanation and ignores it when the result context changes', async () => {
    let resolvePost!: (value: unknown) => void;
    const pendingPost = new Promise((resolve) => {
      resolvePost = resolve;
    });
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, configured: true }) })
      .mockReturnValueOnce(pendingPost);
    vi.stubGlobal('fetch', fetchMock);

    const view = render(withPreferences(<AIInsightPanel
      toolSlug="tool-144-homebrew-chemistry-calculator"
      findings={[{ code: 'OLD', labelAr: 'قديم', labelEn: 'Old', value: '1', severity: 'info' }]}
    />));
    fireEvent.click(await screen.findByRole('button', { name: 'Explain this tool' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const request = fetchMock.mock.calls[1][1] as RequestInit;

    view.rerender(withPreferences(<AIInsightPanel
      toolSlug="tool-144-homebrew-chemistry-calculator"
      findings={[{ code: 'NEW', labelAr: 'جديد', labelEn: 'New', value: '2', severity: 'info' }]}
    />));
    await waitFor(() => expect((request.signal as AbortSignal).aborted).toBe(true));

    resolvePost({ ok: true, json: async () => ({ ok: true, source: 'model', explanation: 'STALE PANEL ANSWER', disclaimer: 'Informational only.' }) });
    await waitFor(() => expect(screen.queryByText('STALE PANEL ANSWER')).toBeNull());
    expect(screen.getByRole('button', { name: 'Explain this tool' })).toBeEnabled();
  });

  it('does not present free-form questions as AI when no live provider is configured', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, configured: false }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, source: 'deterministic', explanation: 'Tool description.', disclaimer: 'Informational only.' }) });
    vi.stubGlobal('fetch', fetchMock);

    render(withPreferences(<AIInsightPanel toolSlug="tool-144-homebrew-chemistry-calculator" />));

    expect(await screen.findByText(/Free-form questions require a live model provider/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Ask about this tool/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Explain this tool' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(/deterministic explanation; no live model used/i)).toBeInTheDocument();
  });
});
