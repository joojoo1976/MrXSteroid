'use client';
/**
 * Tool #056 — Mini PCT Calculator (R6.1 descriptive timeline surface).
 *
 * - Starts EMPTY; no fabricated compound class, cycle length, last-dose date or
 *   day counts.
 * - Blank fields stay unanswered (never coerced to 0).
 * - The tool performs only calendar arithmetic on values supplied by the user
 *   or their clinician. It never chooses a washout, a PCT start, a PCT duration,
 *   a SERM or a dose.
 * - No persistence: no auto-save, no Local Storage, no Bio-Dashboard, no cloud.
 * - Historical washout/duration/band claims are PENDING SPECIALIST APPROVAL and
 *   suppressed from every user-facing result.
 */
import React, { useEffect, useId, useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import { getToolNeighbors, requireTool } from '@/lib/tools/registry';
import {
  runMiniPct,
  type MiniPctBuildOptions,
} from '@/lib/tools/r6/tool-056-mini-pct-calculator-pipeline';
import {
  TOOL_056_DEBOUNCE_MS,
  TOOL_056_LIMITS,
  evaluateMiniPctDraft,
  type Tool056Draft,
  type Tool056FieldId,
  type Tool056IssueCode,
  type Tool056UiState,
} from '@/lib/tools/r6/tool-056-mini-pct-calculator-contract';
import Tool056Genius from './tool-056-mini-pct-calculator.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-056-mini-pct-calculator.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const TOOL_SLUG = 'tool-056-mini-pct-calculator';

const EMPTY_DRAFT: Tool056Draft = {
  lastDoseDate: '',
  statedIntervalDays: '',
  statedDurationDays: '',
};

const STATE_KEY: Record<Tool056UiState, string> = {
  EMPTY: 'state_empty',
  PARTIAL: 'state_partial',
  FULL: 'state_full',
  INVALID: 'state_invalid',
  DEGRADED: 'state_degraded',
};

const HINT_KEY: Record<Tool056UiState, string> = {
  EMPTY: 'state_hint_empty',
  PARTIAL: 'state_hint_partial',
  FULL: 'state_hint_full',
  INVALID: 'state_hint_invalid',
  DEGRADED: 'state_hint_degraded',
};

const ERROR_KEY: Record<Tool056IssueCode, string> = {
  required: 'error_required',
  invalid_date: 'error_invalid_date',
  invalid_number: 'error_invalid_number',
  not_integer: 'error_not_integer',
  out_of_range: 'error_out_of_range',
  schema_mismatch: 'error_schema_mismatch',
};

interface FieldMeta {
  id: Tool056FieldId;
  labelKey: string;
  helpKey: string;
  type: 'date' | 'number';
  unit: string;
  min: number | null;
  max: number | null;
  step: number | null;
  inputMode?: 'numeric';
}

const FIELDS: readonly FieldMeta[] = [
  {
    id: 'lastDoseDate',
    labelKey: 'last_dose_date',
    helpKey: 'help_last_dose_date',
    type: 'date',
    unit: 'YYYY-MM-DD',
    min: null,
    max: null,
    step: null,
  },
  {
    id: 'statedIntervalDays',
    labelKey: 'stated_interval_days',
    helpKey: 'help_stated_interval_days',
    type: 'number',
    unit: 'days',
    min: TOOL_056_LIMITS.intervalDaysMin,
    max: TOOL_056_LIMITS.intervalDaysMax,
    step: 1,
    inputMode: 'numeric',
  },
  {
    id: 'statedDurationDays',
    labelKey: 'stated_duration_days',
    helpKey: 'help_stated_duration_days',
    type: 'number',
    unit: 'days',
    min: TOOL_056_LIMITS.durationDaysMin,
    max: TOOL_056_LIMITS.durationDaysMax,
    step: 1,
    inputMode: 'numeric',
  },
];

export default function Tool056MiniPctCalculator() {
  const tool = requireTool(TOOL_SLUG);
  const neighbors = getToolNeighbors(TOOL_SLUG);
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const uid = useId();

  const [draft, setDraft] = useState<Tool056Draft>(EMPTY_DRAFT);

  const options = useMemo<MiniPctBuildOptions>(() => {
    const now = new Date();
    return {
      calculatedAt: now.toISOString(),
      recordedAt: now.toISOString(),
      locale,
      unitSystem,
      snapshotType: 'submitted_snapshot',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      source: 'manual',
    };
  }, [locale, unitSystem]);

  const evaluation = useMemo(() => evaluateMiniPctDraft(draft), [draft]);
  const [settledInput, setSettledInput] = useState<typeof evaluation.input>(null);

  useEffect(() => {
    if (!evaluation.input) {
      setSettledInput(null);
      return;
    }
    const timer = setTimeout(() => setSettledInput(evaluation.input), TOOL_056_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [evaluation.input]);

  // Only a settled draft may display a result; stale results stay hidden during
  // the 120 ms window after an edit.
  const activeInput =
    settledInput !== null && settledInput === evaluation.input ? settledInput : null;
  const run = activeInput ? runMiniPct(activeInput, options) : null;
  const result = run && run.ok ? run.output.result : null;

  const uiState: Tool056UiState =
    evaluation.state === 'READY'
      ? activeInput
        ? run && run.ok
          ? 'FULL'
          : 'DEGRADED'
        : 'PARTIAL'
      : evaluation.state;

  const issueFor = (field: Tool056FieldId) =>
    evaluation.issues.find((issue) => issue.field === field);
  const issueMessage = (code: Tool056IssueCode): string => t[ERROR_KEY[code]] ?? t.error_required;

  const setField = (field: Tool056FieldId, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  const clearAll = () => setDraft(EMPTY_DRAFT);

  return (
    <section
      dir={isRtl ? 'rtl' : 'ltr'}
      className="mx-auto max-w-5xl px-4 py-6"
      aria-labelledby={`${uid}-title`}
      data-r6-tool={TOOL_SLUG}
      data-r6-persistence="none"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <h1 id={`${uid}-title`} className="text-2xl font-black text-zinc-900 dark:text-white">
          {t.tool_name}
        </h1>
        <div
          data-r6-state={uiState}
          aria-live="polite"
          className="rounded-full border border-zinc-300 bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          {t.state_label}: {t[STATE_KEY[uiState]]}
        </div>
      </div>
      <p className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">{t[HINT_KEY[uiState]]}</p>
      <p
        role="note"
        className="mb-4 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100"
      >
        {t.scope_note}
      </p>

      <h2 className="mb-2 text-sm font-black text-zinc-700 dark:text-zinc-200">{t.inputs_title}</h2>
      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        {FIELDS.map((field) => {
          const issue = issueFor(field.id);
          const describedBy = issue
            ? `${uid}-${field.id}-error`
            : `${uid}-${field.id}-help`;
          return (
            <label key={field.id} className="text-[10px] font-bold text-zinc-500">
              {t[field.labelKey]}
              <input
                data-r6-field={field.id}
                type={field.type}
                inputMode={field.inputMode}
                min={field.min ?? undefined}
                max={field.max ?? undefined}
                step={field.step ?? undefined}
                value={draft[field.id]}
                onChange={(event) => setField(field.id, event.target.value)}
                aria-invalid={issue ? true : undefined}
                aria-describedby={describedBy}
                className="mt-0.5 w-full rounded-lg border border-zinc-300 bg-white px-2 py-1.5 font-mono text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              />
              <span
                id={`${uid}-${field.id}-help`}
                className="mt-1 block text-[10px] font-normal text-zinc-500 dark:text-zinc-400"
              >
                {t[field.helpKey]}
              </span>
              {issue && (
                <span
                  id={`${uid}-${field.id}-error`}
                  role="alert"
                  className="mt-1 block text-[10px] font-bold text-red-500"
                >
                  {issueMessage(issue.code)}
                </span>
              )}
            </label>
          );
        })}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-r6-action="clear"
          onClick={clearAll}
          disabled={draft.lastDoseDate === '' && draft.statedIntervalDays === '' && draft.statedDurationDays === ''}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-bold text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-200"
        >
          {t.clear}
        </button>
      </div>

      {evaluation.state === 'PARTIAL' && (
        <p role="status" className="mb-3 text-xs font-bold text-sky-600 dark:text-sky-300">
          {t.partial_status.replace('{done}', String(evaluation.completeCount)).replace('{total}', String(FIELDS.length))}
        </p>
      )}

      {uiState === 'FULL' && result && (
        <div
          data-r6-summary="full"
          className="mb-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
        >
          <h2 className="mb-3 text-sm font-black text-zinc-700 dark:text-zinc-200">
            {t.result_title}
          </h2>
          <div className="mb-4 grid grid-cols-1 gap-3 text-center md:grid-cols-3">
            <div
              data-r6-kpi="interval_end"
              className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <span className="block text-[10px] text-zinc-500">{t.interval_end}</span>
              <span className="font-mono text-lg font-black text-zinc-900 dark:text-white">
                {result.interval_end_date}
              </span>
            </div>
            <div
              data-r6-kpi="duration_end"
              className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <span className="block text-[10px] text-zinc-500">{t.duration_end}</span>
              <span className="font-mono text-lg font-black text-zinc-900 dark:text-white">
                {result.duration_end_date}
              </span>
            </div>
            <div
              data-r6-kpi="total_days"
              className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <span className="block text-[10px] text-zinc-500">{t.total_days}</span>
              <span className="font-mono text-2xl font-black text-zinc-900 dark:text-white">
                {result.total_days}
              </span>
              <span className="ms-1 text-[10px] text-zinc-500">{t.days_unit}</span>
            </div>
          </div>
          <p className="mb-2 text-[11px] text-zinc-500 dark:text-zinc-400">{t.result_origin_user}</p>
          <div
            role="note"
            className="rounded border border-amber-300 bg-amber-50 p-3 text-xs font-bold text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100"
          >
            {t.clinical_not_available}
          </div>
        </div>
      )}

      {uiState === 'DEGRADED' && (
        <div
          role="alert"
          data-r6-degraded="true"
          className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-xs font-bold text-red-900 dark:border-red-800 dark:bg-red-950/30 dark:text-red-100"
        >
          {t.degraded_panel}
        </div>
      )}

      {run && run.ok ? <EngineOutputAudit output={run.output} locale={locale} /> : null}

      <Tool056Genius
        locale={locale}
        state={uiState}
        input={activeInput}
        output={run && run.ok ? run.output : null}
        options={options}
        prevTool={neighbors.prevTool}
        nextTool={neighbors.nextTool}
      />

      <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-4 text-xs dark:border-zinc-800 md:flex-row">
        <a
          href={requireTool(neighbors.prevTool.slug).href}
          rel="prev"
          className="flex items-center gap-2 text-zinc-500 transition hover:text-lime-500"
        >
          <span>←</span>
          <span>
            {isRtl
              ? `الأداة السابقة: ${neighbors.prevTool.titleAr}`
              : `Prev Tool: ${neighbors.prevTool.titleEn}`}
          </span>
        </a>
        <a
          href={requireTool(neighbors.nextTool.slug).href}
          rel="next"
          className="flex items-center gap-2 text-zinc-500 transition hover:text-lime-500"
        >
          <span>
            {isRtl
              ? `الأداة التالية: ${neighbors.nextTool.titleAr}`
              : `Next Tool: ${neighbors.nextTool.titleEn}`}
          </span>
          <span>→</span>
        </a>
      </div>
      <p className="mt-2 text-[10px] text-zinc-500">
        {tool.toolId} · v{tool.version}
      </p>
    </section>
  );
}
