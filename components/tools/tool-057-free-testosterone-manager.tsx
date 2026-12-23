'use client';
/**
 * Tool #057 — Free Testosterone Manager (R6.1 calculated-estimate surface).
 *
 * - Starts EMPTY; no fabricated total testosterone, SHBG or albumin value.
 * - Blank fields stay unanswered (never coerced to 0).
 * - The estimate is computed only by the guarded pipeline; the UI never
 *   performs free-T arithmetic and never rounds a number itself.
 * - No band, no reference range, no confidence score, no invented status.
 * - No persistence: no auto-save, no Local Storage, no Bio-Dashboard, no cloud.
 */
import React, { useEffect, useId, useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import { getToolNeighbors, requireTool } from '@/lib/tools/registry';
import {
  runFreeTestosterone,
  type FreeTestosteroneBuildOptions,
} from '@/lib/tools/r6/tool-057-free-testosterone-manager-pipeline';
import {
  TOOL_057_DEBOUNCE_MS,
  TOOL_057_EMPTY_DRAFT,
  TOOL_057_FIELD_CONTRACT,
  evaluateFreeTestosteroneDraft,
  type Tool057Draft,
  type Tool057FieldId,
  type Tool057IssueCode,
  type Tool057UiState,
} from '@/lib/tools/r6/tool-057-free-testosterone-manager-contract';
import Tool057Genius from './tool-057-free-testosterone-manager.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-057-free-testosterone-manager.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const TOOL_SLUG = 'tool-057-free-testosterone-manager';

const STATE_KEY: Record<Tool057UiState, string> = {
  EMPTY: 'state_empty',
  PARTIAL: 'state_partial',
  FULL: 'state_full',
  INVALID: 'state_invalid',
  DEGRADED: 'state_degraded',
};

const HINT_KEY: Record<Tool057UiState, string> = {
  EMPTY: 'state_hint_empty',
  PARTIAL: 'state_hint_partial',
  FULL: 'state_hint_full',
  INVALID: 'state_hint_invalid',
  DEGRADED: 'state_hint_degraded',
};

const ERROR_KEY: Record<Tool057IssueCode, string> = {
  required: 'error_required',
  invalid_number: 'error_invalid_number',
  out_of_range: 'error_out_of_range',
  schema_mismatch: 'error_schema_mismatch',
};

const NUMBER_FIELDS = TOOL_057_FIELD_CONTRACT;

export default function Tool057FreeTestosteroneManager() {
  const tool = requireTool(TOOL_SLUG);
  const neighbors = getToolNeighbors(TOOL_SLUG);
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const uid = useId();

  const [draft, setDraft] = useState<Tool057Draft>(TOOL_057_EMPTY_DRAFT);

  const options = useMemo<FreeTestosteroneBuildOptions>(() => {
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

  const evaluation = useMemo(() => evaluateFreeTestosteroneDraft(draft), [draft]);
  const [settledInput, setSettledInput] = useState<typeof evaluation.input>(null);

  useEffect(() => {
    if (!evaluation.input) {
      setSettledInput(null);
      return;
    }
    const timer = setTimeout(() => setSettledInput(evaluation.input), TOOL_057_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [evaluation.input]);

  // Only a settled draft may display a result; a stale result stays hidden
  // during the 120 ms window after an edit.
  const activeInput =
    settledInput !== null && settledInput === evaluation.input ? settledInput : null;
  const run = activeInput ? runFreeTestosterone(activeInput, options) : null;
  const result = run && run.ok ? run.output.result : null;

  const uiState: Tool057UiState =
    evaluation.state === 'READY'
      ? activeInput
        ? run && run.ok
          ? 'FULL'
          : 'DEGRADED'
        : 'PARTIAL'
      : evaluation.state;

  const issueFor = (field: Tool057FieldId) =>
    evaluation.issues.find((issue) => issue.field === field);
  const issueMessage = (code: Tool057IssueCode): string => t[ERROR_KEY[code]] ?? t.error_required;

  const setField = (field: Tool057FieldId, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  const clearAll = () => setDraft(TOOL_057_EMPTY_DRAFT);

  const partialMessage = String(t.partial_status)
    .replace('{done}', String(evaluation.completeCount))
    .replace('{total}', String(TOOL_057_FIELD_CONTRACT.length));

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
        {NUMBER_FIELDS.map((field) => {
          const issue = issueFor(field.fieldId);
          const messageId = `${uid}-${field.fieldId}-message`;
          return (
            <label key={field.fieldId} className="text-[10px] font-bold text-zinc-500">
              {t[field.labelKey]}
              <input
                data-r6-field={field.fieldId}
                type="number"
                inputMode="decimal"
                min={field.min}
                max={field.max}
                step={field.step}
                value={draft[field.fieldId]}
                onChange={(event) => setField(field.fieldId, event.target.value)}
                aria-invalid={issue ? true : undefined}
                aria-describedby={messageId}
                placeholder={field.example}
                className="mt-1 w-full rounded border border-zinc-300 bg-white px-2 py-1.5 font-mono text-sm text-zinc-900 focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
              <span className="ms-1 font-mono text-[10px] font-normal text-zinc-500">{field.unit}</span>
              <span
                id={messageId}
                className={`mt-1 block text-[10px] font-normal ${issue ? 'text-red-400' : 'text-zinc-500'}`}
              >
                {issue ? issueMessage(issue.code) : t[field.helpKey]}
              </span>
            </label>
          );
        })}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-r6-action="clear"
          onClick={clearAll}
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          {t.clear}
        </button>
        <p role="status" className="text-xs text-zinc-500">
          {evaluation.state === 'PARTIAL' || evaluation.state === 'EMPTY' ? partialMessage : ''}
        </p>
      </div>

      {uiState === 'FULL' && result && (
        <div
          data-r6-summary="full"
          className="mb-4 rounded border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/30"
        >
          <h2 className="mb-2 text-sm font-black text-emerald-950 dark:text-emerald-100">
            {t.result_title}
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                {t.free_t_label}
              </p>
              <p dir="ltr" className="font-mono text-2xl font-black text-emerald-950 dark:text-emerald-50">
                {result.free_t_pg_ml_display} {t.pg_ml_unit}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                {t.free_pct_label}
              </p>
              <p dir="ltr" className="font-mono text-2xl font-black text-emerald-950 dark:text-emerald-50">
                {result.free_t_pct_display}{t.pct_unit}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
                {t.result_formula}
              </p>
              <p dir="ltr" className="font-mono text-xs text-emerald-900 dark:text-emerald-200">
                {result.formula_id}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-emerald-900 dark:text-emerald-200">{t.result_estimate_note}</p>
          <p className="mt-1 text-[11px] font-bold text-amber-800 dark:text-amber-300">
            {t.clinical_not_available}
          </p>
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

      <Tool057Genius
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
