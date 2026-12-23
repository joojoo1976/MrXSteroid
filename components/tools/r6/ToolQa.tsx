'use client';

/**
 * ToolQa — bounded tool-specific Q&A over the existing evidence-guarded explain route.
 *
 * The component never computes a result, never persists input, and never renders a
 * response that carries suppressed identifiers or links. The server remains the
 * authority; this is a presentation and input-understanding shell only.
 */
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { classifyQuestionBoundary, getBoundaryErrorMessage } from '@/lib/tools/evidence/question-boundary';
import { useToolResultContext } from './tool-result-store';
import { assessResponseContent } from '@/lib/tools/evidence/response-boundary';

interface ToolQaProps {
  toolSlug: string;
  locale: 'ar' | 'en';
}

interface QaEvidence {
  level: string;
  claimLevelCitations: boolean;
  claimCount: number;
  sourceCount: number;
}

interface QaAnalysisIssue {
  code: string;
  messageAr: string;
  messageEn: string;
}

interface QaAnalysis {
  contextSupported: boolean;
  state: 'EMPTY' | 'PARTIAL' | 'COMPLETE' | 'CONTRADICTORY';
  findingCount: number;
  contradictions: QaAnalysisIssue[];
  warnings: QaAnalysisIssue[];
  limitationsAr?: string[];
  limitationsEn?: string[];
  recommendationStatus: 'NOT_AVAILABLE';
  knowledgeBoundary: {
    level: string;
    claimLevelCitations: boolean;
    statementAr: string;
    statementEn: string;
  };
}

interface QaResponse {
  ok?: boolean;
  explanation?: string;
  source?: 'model' | 'deterministic';
  disclaimer?: string;
  evidence?: QaEvidence;
  analysis?: QaAnalysis;
  error?: string;
}

type QaError =
  | 'short'
  | 'long'
  | 'rate_limited'
  | 'invalid'
  | 'unavailable'
  | 'boundary'
  | 'medical_directive'
  | 'emergency'
  | 'personal_diagnosis'
  | 'personal_dose'
  | 'personal_treatment';

function errorMessage(code: QaError, ar: boolean): string {
  // Use the shared boundary error messages for the new specific categories
  if (code === 'personal_diagnosis' || code === 'personal_dose' || code === 'personal_treatment' || code === 'medical_directive' || code === 'emergency') {
    return getBoundaryErrorMessage(code as import('@/lib/tools/evidence/question-boundary').QuestionBoundary, ar);
  }
  switch (code) {
    case 'short':
      return ar ? 'اكتب سؤالًا من 8 أحرف على الأقل.' : 'Enter a question of at least 8 characters.';
    case 'long':
      return ar ? 'اجعل السؤال في 500 حرف أو أقل.' : 'Keep the question at 500 characters or fewer.';
    case 'rate_limited':
      return ar ? 'تم بلوغ حد الطلبات مؤقتًا. حاول بعد قليل.' : 'The request limit was reached temporarily. Try again shortly.';
    case 'invalid':
      return ar ? 'تعذّر قبول السؤال. راجعه ثم أعد المحاولة.' : 'The question was not accepted. Review it and try again.';
    case 'boundary':
      return ar ? 'تعذّر عرض الإجابة لأنها تجاوزت حدود الأدلة المتاحة.' : 'The answer could not be shown because it exceeded the available evidence boundary.';
    default:
      return ar ? 'خدمة الشرح غير متاحة الآن. حاول لاحقًا.' : 'The explanation service is unavailable right now. Try again later.';
  }
}

export function ToolQa({ toolSlug, locale }: ToolQaProps) {
  const ar = locale === 'ar';
  const headingId = useId();
  const helpId = useId();
  const [question, setQuestion] = useState('');
  const [error, setError] = useState<QaError | null>(null);
  const [result, setResult] = useState<QaResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const attached = useToolResultContext(toolSlug);
  const requestSeq = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  function invalidateRequest(): void {
    requestSeq.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
  }

  useEffect(() => {
    // A changed engine result invalidates and aborts any response still in
    // flight, then removes an answer that was grounded in the previous result.
    invalidateRequest();
    setSubmitting(false);
    setCancelled(false);
    setResult(null);
    setError(null);
  }, [attached]);

  useEffect(
    () => () => {
      invalidateRequest();
    },
    [],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Every submit attempt supersedes the previous one, including an invalid
    // attempt. Otherwise a late answer could overwrite the validation message.
    invalidateRequest();
    setSubmitting(false);
    setCancelled(false);
    const trimmed = question.trim();
    if (trimmed.length < 8) {
      setError('short');
      setResult(null);
      return;
    }
    if (trimmed.length > 500) {
      setError('long');
      setResult(null);
      return;
    }
    const boundary = classifyQuestionBoundary(trimmed);
    if (boundary) {
      setError(boundary);
      setResult(null);
      return;
    }

    const requestId = ++requestSeq.current;
    const controller = new AbortController();
    abortRef.current = controller;
    const contextAtSubmit = attached;
    setSubmitting(true);
    setError(null);
    setCancelled(false);
    setResult(null);
    try {
      const response = await fetch('/api/smarttools/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toolSlug, locale, question: trimmed, context: contextAtSubmit }),
        signal: controller.signal,
      });
      if (requestSeq.current !== requestId) return;
      if (response.status === 429) {
        setError('rate_limited');
        return;
      }
      if (!response.ok) {
        setError('invalid');
        return;
      }
      const data = (await response.json()) as QaResponse;
      if (requestSeq.current !== requestId) return;
      if (data.ok !== true || typeof data.explanation !== 'string' || data.explanation.trim() === '') {
        setError('unavailable');
        return;
      }
      const unsafe = assessResponseContent(data.explanation);
      if (unsafe) {
        setError(unsafe === 'personal_directive' ? 'medical_directive' : 'boundary');
        return;
      }
      setResult(data);
    } catch {
      if (requestSeq.current === requestId && !controller.signal.aborted) setError('unavailable');
    } finally {
      if (requestSeq.current === requestId) {
        setSubmitting(false);
        abortRef.current = null;
      }
    }
  }

  function cancelRequest(): void {
    invalidateRequest();
    setSubmitting(false);
    setResult(null);
    setError(null);
    setCancelled(true);
  }

  return (
    <section
      data-testid="tool-qa"
      data-tool-slug={toolSlug}
      aria-labelledby={headingId}
      dir={ar ? 'rtl' : 'ltr'}
      className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
    >
      <h3 id={headingId} className="text-sm font-bold">
        {ar ? 'اسأل عن هذه الأداة' : 'Ask about this tool'}
      </h3>
      <p className="mt-1 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
        {ar
          ? 'أسئلة عامة عن وظيفة الأداة ومنهجيتها وحدودها. لا تُدخل بيانات طبية شخصية. الإجابة تفسيرية ولا تغيّر نتيجة المحرك.'
          : 'General questions about the tool, its method, and its limits. Do not enter personal medical data. The answer is explanatory and never changes the engine result.'}
      </p>
      {attached.findings.length > 0 ? (
        <p data-testid="qa-context-attached" className="mt-2 rounded-lg border border-sky-300 bg-sky-50 p-2 text-xs leading-6 text-sky-900 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
          {ar
            ? 'سيُرفق أحدث نتائج هذه الأداة مع سؤالك لتفسيرها. لا يُحفظ أي شيء.'
            : 'The latest result from this tool will be attached to your question for interpretation. Nothing is stored.'}
        </p>
      ) : null}
      <form className="mt-3 space-y-2" onSubmit={handleSubmit} noValidate>
        <label htmlFor={headingId + '-question'} className="block text-xs font-semibold">
          {ar ? 'سؤالك' : 'Your question'}
        </label>
        <textarea
          id={headingId + '-question'}
          value={question}
          maxLength={500}
          rows={3}
          aria-describedby={helpId}
          onChange={(event) => setQuestion(event.target.value)}
          className="w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm text-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />
        <p id={helpId} className="text-xs leading-6 text-zinc-500 dark:text-zinc-400">
          {ar ? 'من 8 إلى 500 حرف.' : '8 to 500 characters.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-amber-600 px-3 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {submitting ? (ar ? 'جارٍ الإرسال…' : 'Sending…') : (ar ? 'اسأل' : 'Ask')}
          </button>
          {submitting ? (
            <button
              type="button"
              onClick={cancelRequest}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              {ar ? 'إلغاء' : 'Cancel'}
            </button>
          ) : null}
        </div>
      </form>
      {cancelled ? (
        <p role="status" data-testid="qa-cancelled" className="mt-3 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
          {ar ? 'أُلغي الطلب. لم تُعرض إجابة.' : 'Request cancelled. No answer was shown.'}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 rounded-lg border border-rose-300 bg-rose-50 p-2 text-xs leading-6 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {errorMessage(error, ar)}
        </p>
      ) : null}
      {result ? (
        <div aria-live="polite" className="mt-3 space-y-2 rounded-lg border border-emerald-300 bg-emerald-50/60 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
          <p className="text-sm leading-7 text-zinc-800 dark:text-zinc-200">{result.explanation}</p>
          <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {ar ? 'مستوى الدليل:' : 'Evidence level:'} {result.evidence?.level ?? 'E2'} ·
            {' '}
            {ar
              ? result.evidence?.claimLevelCitations ? 'إسناد على مستوى الادعاء' : 'مراجع فئة فقط'
              : result.evidence?.claimLevelCitations ? 'claim-level citations' : 'category references only'}
          </p>
          {result.evidence && !result.evidence.claimLevelCitations ? (
            <p className="text-xs leading-6 text-zinc-600 dark:text-zinc-400">
              {ar
                ? 'لا يوجد إسناد لكل ادعاء لهذه الأداة؛ هذه ليست أدلة على مستوى الادعاء.'
                : 'No per-claim evidence exists for this tool; this is not claim-level proof.'}
            </p>
          ) : null}
          {result.analysis?.contextSupported ? (
            <div
              data-testid="qa-analysis"
              className="space-y-2 rounded-lg border border-zinc-300 bg-white/60 p-2 dark:border-zinc-700 dark:bg-zinc-950/30"
            >
              <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                {ar ? 'فحص اتساق السياق:' : 'Context consistency check:'}{' '}
                {ar
                  ? { EMPTY: 'لا نتيجة مرفقة', PARTIAL: 'جزئي', COMPLETE: 'متسق', CONTRADICTORY: 'تعارض' }[result.analysis.state]
                  : { EMPTY: 'no attached result', PARTIAL: 'partial', COMPLETE: 'consistent', CONTRADICTORY: 'contradictory' }[result.analysis.state]}
              </p>
              {result.analysis.contradictions.map((item) => (
                <p
                  key={item.code}
                  data-testid="qa-contradiction"
                  role="alert"
                  className="text-xs leading-6 text-rose-800 dark:text-rose-300"
                >
                  {ar ? item.messageAr : item.messageEn}
                </p>
              ))}
              {result.analysis.contradictions.length === 0
                ? result.analysis.warnings.map((item) => (
                    <p
                      key={item.code}
                      data-testid="qa-warning"
                      className="text-xs leading-6 text-amber-800 dark:text-amber-300"
                    >
                      {ar ? item.messageAr : item.messageEn}
                    </p>
                  ))
                : null}
              <p className="text-xs leading-6 text-zinc-600 dark:text-zinc-400">
                {ar ? result.analysis.knowledgeBoundary.statementAr : result.analysis.knowledgeBoundary.statementEn}
              </p>
              {(ar ? result.analysis.limitationsAr : result.analysis.limitationsEn)?.slice(0, 2).map((item) => (
                <p key={item} data-testid="qa-limitation" className="text-xs leading-6 text-zinc-600 dark:text-zinc-400">
                  {item}
                </p>
              ))}
            </div>
          ) : null}
          {result.disclaimer ? (
            <p className="text-xs leading-6 text-zinc-600 dark:text-zinc-400">{result.disclaimer}</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export default ToolQa;