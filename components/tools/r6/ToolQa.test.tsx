import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ToolQa } from './ToolQa';
import { getToolResultContext, publishToolResult } from './tool-result-store';

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('ToolQa', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    publishToolResult('tool-036-v4', []);
    publishToolResult('tool-074-blood-pressure-tracker', []);
  });

  it('renders in Arabic RTL with a bounded question field', () => {
    render(<ToolQa locale="ar" toolSlug="tool-074-blood-pressure-tracker" />);
    const section = screen.getByTestId('tool-qa');
    expect(section.getAttribute('dir')).toBe('rtl');
    expect(screen.getByText('اسأل عن هذه الأداة')).toBeTruthy();
    expect(screen.getByLabelText('سؤالك')).toHaveAttribute('maxlength', '500');
    expect(screen.getByRole('button', { name: 'اسأل' })).toBeTruthy();
  });

  it('rejects a question shorter than eight characters without calling the model route', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'why?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByRole('alert').textContent).toContain('at least 8 characters');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('asks the existing evidence-guarded route and shows the evidence level', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      ok: true,
      explanation: 'This tool explains one adult reading without diagnosing.',
      source: 'deterministic',
      disclaimer: 'Educational only.',
      evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'How does this tool interpret a single reading?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByText('This tool explains one adult reading without diagnosing.')).toBeTruthy());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/smarttools/ai/explain');
    expect(JSON.parse(String(init.body))).toEqual({
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en',
      question: 'How does this tool interpret a single reading?',
      context: { findings: [] },
    });
    expect(screen.getByText(/Evidence level:/).textContent).toContain('E3');
    expect(screen.getByText(/claim-level citations/)).toBeTruthy();
  });

  it('renders the server contradiction audit as an alert, not as a hidden answer', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      ok: true,
      explanation: 'The attached context is contradictory.',
      source: 'deterministic',
      disclaimer: 'Educational only.',
      evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
      analysis: {
        contextSupported: true,
        state: 'CONTRADICTORY',
        findingCount: 4,
        contradictions: [
          { code: 'BP_FOLLOW_UP_MISMATCH', messageAr: 'تعارض في إعادة القياس.', messageEn: 'The recheck flag contradicts the category.' },
        ],
        warnings: [],
        limitationsAr: ['لا تُحسب قيمة جديدة.'],
        limitationsEn: ['No new value is calculated.'],
        recommendationStatus: 'NOT_AVAILABLE',
        knowledgeBoundary: {
          level: 'E3',
          claimLevelCitations: true,
          statementAr: 'حدود معرفية.',
          statementEn: 'Knowledge boundary: registered claims only.',
        },
      },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'Does the attached result agree with itself?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByTestId('qa-analysis')).toBeTruthy());
    expect(screen.getByTestId('qa-analysis').textContent).toContain('contradictory');
    expect(screen.getByTestId('qa-contradiction').textContent).toContain('recheck flag contradicts');
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(screen.getByText('Knowledge boundary: registered claims only.')).toBeTruthy();
    expect(screen.getByTestId('qa-limitation').textContent).toBe('No new value is calculated.');
  });

  it('attaches the latest engine result to the guarded question', async () => {
    publishToolResult('tool-074-blood-pressure-tracker', [
      {
        code: 'MAP',
        labelAr: 'متوسط الضغط الشرياني',
        labelEn: 'Mean arterial pressure',
        value: '95 mmHg',
        severity: 'info',
      },
    ], 'engine: deterministic · calculated at 2026-12-04T00:00:00.000Z');
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      ok: true,
      explanation: 'The attached result shows a MAP of 95 mmHg.',
      source: 'model',
      evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    expect(screen.getByTestId('qa-context-attached')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'What does the attached MAP value mean?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByText(/MAP of 95 mmHg/)).toBeTruthy());
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(body.context.findings[0]).toEqual({
      code: 'MAP',
      labelAr: 'متوسط الضغط الشرياني',
      labelEn: 'Mean arterial pressure',
      value: '95 mmHg',
      severity: 'info',
    });
    expect(body.context.provenanceLine).toContain('calculated at');
  });

  it('blocks a response that carries suppressed identifiers or links', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      ok: true,
      explanation: 'SUPPRESSED CLAIM-WASHOUT https://example.test/secret',
      source: 'model',
      evidence: { level: 'E2', claimLevelCitations: false, claimCount: 0, sourceCount: 4 },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-056-mini-pct-calculator" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'What washout does this tool use?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('exceeded the available evidence boundary'));
    expect(screen.queryByText(/CLAIM-WASHOUT/)).toBeNull();
    expect(screen.queryByText(/example\.test/)).toBeNull();
  });

  it('blocks a personal dose request before it reaches the model', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-036-v4" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'What dose should I take?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByRole('alert').textContent).toContain('does not personalize a dose');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the Arabic diagnosis boundary explicit and RTL', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="ar" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('سؤالك'), {
      target: { value: 'هل أعاني من ارتفاع الضغط؟' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'اسأل' }));
    expect(screen.getByRole('alert').textContent).toContain('لا تشخّص');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('routes a possible emergency to local services without a model call', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'I have chest pain and cannot breathe' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    expect(screen.getByRole('alert').textContent).toContain('emergency services');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('replaces the attached result and removes an answer grounded in the old one', async () => {
    publishToolResult('tool-074-blood-pressure-tracker', [
      { code: 'OLD_CATEGORY', labelAr: 'قديم', labelEn: 'Old', value: 'old', severity: 'info' },
    ]);
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      ok: true,
      explanation: 'OLD CONTEXT ANSWER',
      source: 'model',
      evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'What does the current attached result show?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByText('OLD CONTEXT ANSWER')).toBeTruthy());

    act(() => {
      publishToolResult('tool-074-blood-pressure-tracker', [
        { code: 'NEW_CATEGORY', labelAr: 'جديد', labelEn: 'New', value: 'new', severity: 'info' },
      ]);
    });
    await waitFor(() => expect(screen.queryByText('OLD CONTEXT ANSWER')).toBeNull());

    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(body.context.findings.map((f: { code: string }) => f.code)).toEqual(['NEW_CATEGORY']);
  });

  it('shares a same-tool result across two mounted Q&A instances without cross-tool leakage', () => {
    publishToolResult('tool-036-v4', [
      { code: 'WEEKLY_DOSE_TOTAL', labelAr: 'إجمالي', labelEn: 'Total', value: '250 mg', severity: 'info' },
    ]);
    render(<ToolQa locale="en" toolSlug="tool-036-v4" />);
    render(<ToolQa locale="en" toolSlug="tool-036-v4" />);
    expect(screen.getAllByTestId('qa-context-attached')).toHaveLength(2);
    expect(getToolResultContext('tool-074-blood-pressure-tracker')).toEqual({ findings: [] });
  });

  it('keeps concurrent requests for two tools bound to their own context', async () => {
    publishToolResult('tool-036-v4', [
      { code: 'WEEKLY_DOSE_TOTAL', labelAr: 'إجمالي', labelEn: 'Total', value: '250 mg', severity: 'info' },
    ]);
    publishToolResult('tool-074-blood-pressure-tracker', [
      { code: 'MAP', labelAr: 'متوسط', labelEn: 'MAP', value: '95 mmHg', severity: 'info' },
    ]);
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      ok: true,
      explanation: 'Grounded answer.',
      source: 'model',
      evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-036-v4" />);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    const sections = screen.getAllByTestId('tool-qa');
    const first = within(sections[0]);
    const second = within(sections[1]);
    fireEvent.change(first.getByLabelText('Your question'), { target: { value: 'Explain this schedule result.' } });
    fireEvent.click(first.getByRole('button', { name: 'Ask' }));
    fireEvent.change(second.getByLabelText('Your question'), { target: { value: 'Explain this blood pressure result.' } });
    fireEvent.click(second.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    const bodies = fetchMock.mock.calls.map(([, init]) => JSON.parse(String((init as RequestInit).body)));
    expect(bodies[0].toolSlug).toBe('tool-036-v4');
    expect(bodies[0].context.findings[0].code).toBe('WEEKLY_DOSE_TOTAL');
    expect(bodies[1].toolSlug).toBe('tool-074-blood-pressure-tracker');
    expect(bodies[1].context.findings[0].code).toBe('MAP');
  });

  it('ignores a late response after the attached result changed', async () => {
    let resolveFetch!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });
    const fetchMock = vi.fn().mockReturnValue(pending);
    vi.stubGlobal('fetch', fetchMock);
    publishToolResult('tool-074-blood-pressure-tracker', [
      { code: 'OLD_RESULT', labelAr: 'قديم', labelEn: 'Old', value: 'old', severity: 'info' },
    ]);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'Explain the old attached result.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    act(() => {
      publishToolResult('tool-074-blood-pressure-tracker', [
        { code: 'NEW_RESULT', labelAr: 'جديد', labelEn: 'New', value: 'new', severity: 'info' },
      ]);
    });
    await act(async () => {
      resolveFetch(jsonResponse({
        ok: true,
        explanation: 'OLD RESPONSE MUST NOT APPEAR',
        source: 'model',
        evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
      }));
      await pending;
    });
    expect(screen.queryByText('OLD RESPONSE MUST NOT APPEAR')).toBeNull();
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.signal as AbortSignal).aborted).toBe(true);
  });

  it('cancels an in-flight answer on request and ignores the late response', async () => {
    let resolveFetch!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });
    const fetchMock = vi.fn().mockReturnValue(pending);
    vi.stubGlobal('fetch', fetchMock);
    publishToolResult('tool-074-blood-pressure-tracker', [
      { code: 'OLD_RESULT', labelAr: 'قديم', labelEn: 'Old', value: 'old', severity: 'info' },
    ]);
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'Explain the old attached result.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByTestId('qa-cancelled').textContent).toContain('Request cancelled');
    expect(screen.queryByRole('alert')).toBeNull();
    expect((init.signal as AbortSignal).aborted).toBe(true);

    await act(async () => {
      resolveFetch(jsonResponse({
        ok: true,
        explanation: 'LATE ANSWER AFTER CANCEL',
        source: 'model',
        evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
      }));
      await pending;
    });
    expect(screen.queryByText('LATE ANSWER AFTER CANCEL')).toBeNull();
    expect(screen.getByTestId('qa-cancelled')).toBeTruthy();
  });

  it('aborts an in-flight answer when the Q&A surface unmounts', async () => {
    const pending = new Promise<Response>(() => {});
    const fetchMock = vi.fn().mockReturnValue(pending);
    vi.stubGlobal('fetch', fetchMock);
    const view = render(<ToolQa locale="en" toolSlug="tool-036-v4" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'Explain this schedule result.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    view.unmount();
    expect((init.signal as AbortSignal).aborted).toBe(true);
  });

  it('blocks a personal dose instruction even when a result context is attached', async () => {
    publishToolResult('tool-036-v4', [
      { code: 'WEEKLY_DOSE_TOTAL', labelAr: 'إجمالي', labelEn: 'Total', value: '250 mg', severity: 'info' },
    ]);
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      ok: true,
      explanation: 'Take 5 mg daily and stop your current medication.',
      source: 'model',
      evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-036-v4" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'Does this result change my weekly dose?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('does not diagnose, prescribe'));
    expect(screen.queryByText(/Take 5 mg/)).toBeNull();
  });

  it('sends only the necessary fields and never logs the question or context', async () => {
    publishToolResult('tool-074-blood-pressure-tracker', [
      { code: 'MAP', labelAr: 'متوسط', labelEn: 'MAP', value: '95 mmHg', severity: 'info' },
    ]);
    const fetchMock = vi.fn().mockRejectedValue(new Error('private prompt text'));
    vi.stubGlobal('fetch', fetchMock);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(<ToolQa locale="en" toolSlug="tool-074-blood-pressure-tracker" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'What does the attached reading mean?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('unavailable'));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(Object.keys(body).sort()).toEqual(['context', 'locale', 'question', 'toolSlug']);
    expect(Object.keys(body.context)).toEqual(['findings']);
    expect(Object.keys(body.context.findings[0]).sort()).toEqual(['code', 'labelAr', 'labelEn', 'severity', 'value']);
    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it('allows a methodology question that mentions dose without treating it as a personal directive', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({
      ok: true,
      explanation: 'The tool explains how the weekly total is calculated.',
      source: 'deterministic',
      evidence: { level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 },
    }));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="ar" toolSlug="tool-036-v4" />);
    fireEvent.change(screen.getByLabelText('سؤالك'), {
      target: { value: 'ما منهجية حساب الجرعة الأسبوعية في هذه الأداة؟' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'اسأل' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  });

  it('shows a rate-limit message without exposing provider internals', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: false }, 429));
    vi.stubGlobal('fetch', fetchMock);
    render(<ToolQa locale="en" toolSlug="tool-036-v4" />);
    fireEvent.change(screen.getByLabelText('Your question'), {
      target: { value: 'What does this schedule tool explain?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('request limit'));
  });
});
