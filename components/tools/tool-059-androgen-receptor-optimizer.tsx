'use client';
/**
 * Tool #059 — Androgen Receptor Optimizer.
 * Descriptive, local-only surface. No score, band, dose, persistence or AI.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import { getToolNeighbors, requireTool } from '@/lib/tools/registry';
import {
  TOOL_059_EMPTY_DRAFT,
  TOOL_059_FIELD_CONTRACT,
  evaluateReceptorDraft,
  type Tool059Draft,
  type Tool059UiState,
} from '@/lib/tools/r6/tool-059-androgen-receptor-optimizer-contract';
import {
  runReceptorContext,
  type ReceptorContextBuildOptions,
} from '@/lib/tools/r6/tool-059-androgen-receptor-optimizer-pipeline';
import Tool059Genius from './tool-059-androgen-receptor-optimizer.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-059-androgen-receptor-optimizer.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const TOOL_SLUG = 'tool-059-androgen-receptor-optimizer';

const ISSUE_KEY: Record<string, string> = {
  required: 'error_required',
  invalid_number: 'error_number',
  out_of_range: 'error_range',
  schema_mismatch: 'error_schema',
};

export default function Tool059AndrogenReceptorOptimizer() {
  const tool = requireTool(TOOL_SLUG);
  const neighbors = getToolNeighbors(TOOL_SLUG);
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool059Draft>(TOOL_059_EMPTY_DRAFT);

  const evaluation = useMemo(() => evaluateReceptorDraft(draft), [draft]);
  const options = useMemo<ReceptorContextBuildOptions>(() => {
    const now = new Date().toISOString();
    return {
      calculatedAt: now,
      recordedAt: now,
      locale,
      unitSystem,
      snapshotType: 'draft',
      timezone: 'UTC',
    };
  }, [locale, unitSystem]);

  const run = useMemo(
    () => (evaluation.input ? runReceptorContext(evaluation.input, options) : null),
    [evaluation.input, options],
  );
  const output = run?.ok ? run.output : null;
  const state: Tool059UiState =
    evaluation.state === 'INVALID'
      ? 'INVALID'
      : evaluation.state === 'READY'
        ? output
          ? 'FULL'
          : 'DEGRADED'
        : evaluation.state;

  const issueFor = (fieldId: string) => evaluation.issues.find((issue) => issue.field === fieldId);
  const stateBody = String(t[`state_${state.toLowerCase()}_body`]);
  const stateTitle = String(t[`state_${state.toLowerCase()}_title`]);

  const setField = (field: keyof Tool059Draft, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-4">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white">{String(t.tool_name)}</h1>
        <p className="mt-1 text-xs text-zinc-500">{String(t.subtitle)}</p>
      </header>

      <section aria-labelledby="tool-059-inputs-title" className="mb-4">
        <h2 id="tool-059-inputs-title" className="mb-2 text-sm font-semibold">
          {String(t.inputs_title)}
        </h2>
        <p className="mb-3 text-[11px] text-zinc-500">{String(t.no_defaults)}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOOL_059_FIELD_CONTRACT.map((spec) => {
            const issue = issueFor(spec.fieldId);
            const errorId = `tool-059-${spec.fieldId}-error`;
            return (
              <label key={spec.fieldId} className="block text-[11px] font-bold text-zinc-500">
                {String(t[spec.labelKey])}
                <input
                  type="number"
                  inputMode="decimal"
                  min={spec.min}
                  max={spec.max}
                  step={spec.step}
                  value={draft[spec.fieldId]}
                  onChange={(event) => setField(spec.fieldId, event.target.value)}
                  aria-invalid={issue ? 'true' : 'false'}
                  aria-describedby={issue ? errorId : undefined}
                  data-r6-slider="false"
                  data-r6-field={spec.key}
                  className="mt-1 w-full rounded-lg border border-zinc-700 bg-white px-2 py-1.5 font-mono text-xs text-zinc-900 dark:bg-zinc-950 dark:text-white"
                />
                <span className="mt-0.5 block font-normal text-zinc-500">
                  {String(t[spec.helpKey])} · {String(t[spec.unitKey])}
                </span>
                {issue ? (
                  <span id={errorId} role="alert" className="mt-1 block font-bold text-red-500">
                    {String(t[ISSUE_KEY[issue.code] ?? 'error_schema'])}
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="tool-059-state-title"
        data-r6-state={state}
        className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
      >
        <h2 id="tool-059-state-title" className="text-sm font-semibold">{stateTitle}</h2>
        <p className="mt-1 text-xs text-zinc-400">{stateBody}</p>
        {evaluation.state === 'PARTIAL' ? (
          <p className="mt-1 text-xs text-zinc-500" data-r6-remaining>
            {TOOL_059_FIELD_CONTRACT.length - evaluation.completeCount} {String(t.remaining)}
          </p>
        ) : null}
        {output ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-[11px] text-zinc-500">{String(t.sleep_debt)}</p>
              <p data-r6-primary="sleep-debt" className="text-3xl font-semibold">
                {output.result.sleep_debt_hours_per_week.toFixed(1)} h
              </p>
              <p className="text-[11px] text-zinc-500">{String(t.sleep_debt_note)}</p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500">{String(t.receptor_na)}</p>
              <p data-r6-receptor="NOT_AVAILABLE" className="text-sm font-semibold">
                {String(t.value_not_available)}
              </p>
              <p className="text-[11px] text-zinc-500">{String(t.receptor_na_reason)}</p>
            </div>
          </div>
        ) : null}
      </section>

      {output ? <EngineOutputAudit output={output} locale={locale} /> : null}

      <Tool059Genius
        locale={locale}
        state={state}
        input={evaluation.input}
        output={output}
        options={options}
        prevTool={neighbors.prevTool}
        nextTool={neighbors.nextTool}
      />

      <p className="mt-4 text-[10px] text-zinc-600">
        {tool.toolId} · v{tool.version}
      </p>
    </main>
  );
}

