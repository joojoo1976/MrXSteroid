'use client';
/**
 * Tool #058 — Androgenic Balance Calculator (R6.1 surface).
 *
 * - Starts EMPTY; no fabricated DHT, testosterone or estradiol value.
 * - Computes only through the guarded pipeline; the UI does no ratio arithmetic.
 * - No clinical band, reference range, confidence score or recommendation.
 * - No persistence: no draft, Local Storage, Bio-Dashboard or cloud write.
 */
import React, { useEffect, useId, useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import { getToolNeighbors, requireTool } from '@/lib/tools/registry';
import {
  runAndrogenicBalance,
  type AndrogenicBalanceBuildOptions,
} from '@/lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline';
import {
  TOOL_058_DEBOUNCE_MS,
  TOOL_058_EMPTY_DRAFT,
  TOOL_058_FIELD_CONTRACT,
  evaluateAndrogenicBalanceDraft,
  type Tool058Draft,
  type Tool058FieldId,
  type Tool058IssueCode,
  type Tool058UiState,
} from '@/lib/tools/r6/tool-058-androgenic-balance-calculator-contract';
import Tool058Genius from './tool-058-androgenic-balance-calculator.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-058-androgenic-balance-calculator.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const TOOL_SLUG = 'tool-058-androgenic-balance-calculator';

const STATE_LABEL: Record<Tool058UiState, string> = {
  EMPTY: 'state_empty_title',
  PARTIAL: 'state_partial_title',
  INVALID: 'state_invalid_title',
  FULL: 'state_full_title',
  DEGRADED: 'state_degraded_title',
};

const ERROR_KEY: Record<Tool058IssueCode, string> = {
  required: 'err_required',
  invalid_number: 'err_invalid_number',
  out_of_range: 'err_out_of_range',
  schema_mismatch: 'err_schema',
};

export default function Tool058AndrogenicBalanceCalculator() {
  const tool = requireTool(TOOL_SLUG);
  const neighbors = getToolNeighbors(TOOL_SLUG);
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const uid = useId();

  const [draft, setDraft] = useState<Tool058Draft>(TOOL_058_EMPTY_DRAFT);

  const options = useMemo<AndrogenicBalanceBuildOptions>(() => {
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

  const evaluation = useMemo(() => evaluateAndrogenicBalanceDraft(draft), [draft]);
  const [settledInput, setSettledInput] = useState<typeof evaluation.input>(null);

  useEffect(() => {
    if (!evaluation.input) {
      setSettledInput(null);
      return;
    }
    const timer = setTimeout(() => setSettledInput(evaluation.input), TOOL_058_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [evaluation.input]);

  const activeInput =
    settledInput !== null && settledInput === evaluation.input ? settledInput : null;
  const run = useMemo(
    () => (activeInput ? runAndrogenicBalance(activeInput, options) : null),
    [activeInput, options],
  );
  const output = run && run.ok ? run.output : null;
  const result = output ? output.result : null;

  const uiState: Tool058UiState =
    evaluation.state === 'READY'
      ? activeInput
        ? run && run.ok
          ? 'FULL'
          : 'DEGRADED'
        : 'PARTIAL'
      : evaluation.state;

  const issueFor = (field: Tool058FieldId) =>
    evaluation.issues.find((issue) => issue.field === field);
  const issueMessage = (code: Tool058IssueCode): string => t[ERROR_KEY[code]] ?? t.err_required;

  const setField = (field: Tool058FieldId, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));
  const clearAll = () => setDraft(TOOL_058_EMPTY_DRAFT);

  const partialCount = TOOL_058_FIELD_CONTRACT.length - evaluation.completeCount;
  const lead = String(t.tool_name);

  return (
    <main
      data-r6-tool={TOOL_SLUG}
      data-r6-persistence="none"
      data-r6-state={uiState}
      dir={isRtl ? 'rtl' : 'ltr'}
      lang={locale}
      className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6"
    >
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
          <span>{String(t.tool_short_name)}</span>
          <span aria-hidden="true">·</span>
          <span>{String(t.clinical_gate_label)}: {String(t.clinical_gate_value)}</span>
        </div>
        <h1 className="text-2xl font-semibold">{lead}</h1>
        <p className="max-w-3xl text-sm text-zinc-400">{String(t.intro)}</p>
      </header>

      <section
        aria-label={String(t.aria_inputs)}
        className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4"
      >
        <div
          data-r6-state-panel={uiState}
          role={uiState === 'INVALID' ? 'alert' : 'status'}
          aria-live="polite"
          className="mb-4 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 text-sm"
        >
          <p className="font-medium">{String(t[STATE_LABEL[uiState]])}</p>
          <p className="mt-1 text-xs text-zinc-400">
            {uiState === 'EMPTY'
              ? String(t.state_empty_body)
              : uiState === 'PARTIAL'
                ? `${String(t.state_partial_body)} (${evaluation.completeCount}/${TOOL_058_FIELD_CONTRACT.length})`
                : uiState === 'INVALID'
                  ? String(t.state_invalid_body)
                  : uiState === 'FULL'
                    ? String(t.state_full_body)
                    : String(t.state_degraded_body)}
          </p>
          {uiState === 'PARTIAL' && partialCount > 0 ? (
            <p className="mt-1 text-xs text-amber-400">
              {String(t.state_partial_title)}: {partialCount}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {TOOL_058_FIELD_CONTRACT.map((spec) => {
            const issue = issueFor(spec.fieldId);
            const inputId = `${uid}-${spec.fieldId}`;
            const helpId = `${inputId}-help`;
            const errorId = `${inputId}-error`;
            return (
              <div key={spec.fieldId} className="space-y-1">
                <label htmlFor={inputId} className="text-sm font-medium">
                  {String(t[spec.labelKey])}
                </label>
                <input
                  id={inputId}
                  data-r6-field={spec.fieldId}
                  data-r6-slider="false"
                  type="number"
                  inputMode="decimal"
                  min={spec.min}
                  max={spec.max}
                  step={spec.step}
                  value={draft[spec.fieldId]}
                  onChange={(event) => setField(spec.fieldId, event.target.value)}
                  aria-invalid={issue ? 'true' : 'false'}
                  aria-describedby={issue ? `${helpId} ${errorId}` : helpId}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm"
                />
                <p id={helpId} className="text-xs text-zinc-500">
                  {String(t[spec.helpKey])}
                </p>
                {issue ? (
                  <p id={errorId} data-r6-error={spec.fieldId} className="text-xs text-rose-400">
                    {issueMessage(issue.code)}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-r6-action="clear"
            onClick={clearAll}
            className="rounded-lg border border-zinc-700 px-3 py-2 text-sm"
          >
            {String(t.clear)}
          </button>
          {uiState === 'INVALID' ? (
            <span className="text-xs text-rose-400">{String(t.fix_errors)}</span>
          ) : null}
        </div>
      </section>

      {result ? (
        <section
          aria-label={String(t.aria_results)}
          data-r6-summary="full"
          className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">{String(t.primary_title)}</h2>
            <span className="text-xs text-zinc-500">{String(t.result_caption)}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div data-r6-result="dht_t" className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
              <p className="text-xs uppercase tracking-wide text-zinc-500">{String(t.dht_t)}</p>
              <output className="mt-1 block text-3xl font-semibold">
                {result.dht_t_ratio_pct_display.toFixed(1)}%
              </output>
            </div>
            <div data-r6-result="e2_t" className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
              <p className="text-xs uppercase tracking-wide text-zinc-500">{String(t.e2_t)}</p>
              <output className="mt-1 block text-3xl font-semibold">
                {result.e2_t_ratio_pct_display.toFixed(2)}%
              </output>
            </div>
          </div>

          <dl className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-lg border border-zinc-800 p-3">
              <dt className="text-xs text-zinc-500">{String(t.clinical)}</dt>
              <dd data-r6-clinical="NOT_AVAILABLE" className="font-medium">
                {String(t.not_available)}
              </dd>
              <dd className="mt-1 text-xs text-zinc-500">{String(t.clinical_reason)}</dd>
            </div>
            <div className="rounded-lg border border-zinc-800 p-3">
              <dt className="text-xs text-zinc-500">{String(t.range)}</dt>
              <dd className="font-medium">{String(t.not_available)}</dd>
            </div>
            <div className="rounded-lg border border-zinc-800 p-3">
              <dt className="text-xs text-zinc-500">{String(t.status)}</dt>
              <dd className="font-medium">{String(t.not_available)}</dd>
            </div>
          </dl>
          <p className="text-xs text-zinc-500">{String(t.calc_note)}</p>
        </section>
      ) : null}

      {output ? <EngineOutputAudit output={output} locale={locale} /> : null}

      <Tool058Genius
        locale={locale}
        state={uiState}
        input={activeInput}
        output={output}
        options={options}
        prevTool={neighbors.prevTool}
        nextTool={neighbors.nextTool}
      />

      <footer className="space-y-1 border-t border-zinc-800 pt-3 text-xs text-zinc-500">
        <p>{String(t.disclaimer)}</p>
        <p data-r6-identity="true">
          {String(t.tool_id_label)}: {tool.toolId} · {String(t.version_label)} {tool.version}
        </p>
      </footer>
    </main>
  );
}