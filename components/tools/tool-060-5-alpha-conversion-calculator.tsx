'use client';
/**
 * Tool #060 — 5-Alpha Conversion Calculator.
 * Measured-ratio surface only. No conversion model, band, dose, persistence,
 * AI context or automatic transfer.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import { getToolNeighbors, requireTool } from '@/lib/tools/registry';
import {
  TOOL_060_EMPTY_DRAFT,
  TOOL_060_FIELD_CONTRACT,
  evaluateDhtRatioDraft,
  type Tool060Draft,
  type Tool060UiState,
} from '@/lib/tools/r6/tool-060-5-alpha-conversion-calculator-contract';
import {
  runDhtRatio,
  type DhtRatioBuildOptions,
} from '@/lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline';
import Tool060Genius from './tool-060-5-alpha-conversion-calculator.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-060-5-alpha-conversion-calculator.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const TOOL_SLUG = 'tool-060-5-alpha-conversion-calculator';

const ISSUE_KEY: Record<string, string> = {
  required: 'error_required',
  invalid_number: 'error_number',
  out_of_range: 'error_range',
  invalid_option: 'error_option',
  schema_mismatch: 'error_schema',
};

export default function Tool060FiveAlphaConversionCalculator() {
  const tool = requireTool(TOOL_SLUG);
  const neighbors = getToolNeighbors(TOOL_SLUG);
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool060Draft>(TOOL_060_EMPTY_DRAFT);

  const evaluation = useMemo(() => evaluateDhtRatioDraft(draft), [draft]);
  const options = useMemo<DhtRatioBuildOptions>(() => {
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
    () => (evaluation.input ? runDhtRatio(evaluation.input, options) : null),
    [evaluation.input, options],
  );
  const output = run?.ok ? run.output : null;
  const state: Tool060UiState =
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
  const result = output?.result ?? null;

  const setField = (field: keyof Tool060Draft, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-4">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white">{String(t.tool_name)}</h1>
        <p className="mt-1 max-w-3xl text-xs text-zinc-500">{String(t.subtitle)}</p>
      </header>

      <section aria-labelledby="tool-060-inputs-title" className="mb-4">
        <h2 id="tool-060-inputs-title" className="mb-2 text-sm font-semibold">
          {String(t.inputs_title)}
        </h2>
        <p className="mb-3 text-[11px] text-zinc-500">{String(t.no_defaults)}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOL_060_FIELD_CONTRACT.map((spec) => {
            const issue = issueFor(spec.fieldId);
            const errorId = `tool-060-${spec.fieldId}-error`;
            const helpId = `tool-060-${spec.fieldId}-help`;
            const describedBy = issue ? `${helpId} ${errorId}` : helpId;
            return (
              <label key={spec.fieldId} className="block text-start text-[11px] font-bold text-zinc-500">
                {String(t[spec.labelKey])}
                {spec.type === 'decimal' ? (
                  <input
                    type="number"
                    inputMode="decimal"
                    min={spec.min ?? undefined}
                    max={spec.max ?? undefined}
                    step={spec.step ?? undefined}
                    value={draft[spec.fieldId]}
                    onChange={(event) => setField(spec.fieldId, event.target.value)}
                    aria-invalid={issue ? 'true' : 'false'}
                    aria-describedby={describedBy}
                    data-r6-slider="false"
                    data-r6-field={spec.key}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-white px-2 py-1.5 font-mono text-xs text-zinc-900 dark:bg-zinc-950 dark:text-white"
                  />
                ) : (
                  <select
                    value={draft[spec.fieldId]}
                    onChange={(event) => setField(spec.fieldId, event.target.value)}
                    aria-invalid={issue ? 'true' : 'false'}
                    aria-describedby={describedBy}
                    data-r6-field={spec.key}
                    className="mt-1 w-full rounded-lg border border-zinc-700 bg-white px-2 py-1.5 text-xs text-zinc-900 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="">{String(t.assay_placeholder)}</option>
                    {spec.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {String(t[option.labelKey])}
                      </option>
                    ))}
                  </select>
                )}
                <span id={helpId} className="mt-0.5 block font-normal text-zinc-500">
                  {String(t[spec.helpKey])}
                  {spec.unitKey ? ` · ${String(t[spec.unitKey])}` : ''}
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
        aria-labelledby="tool-060-state-title"
        aria-live="polite"
        data-r6-state={state}
        className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
      >
        <h2 id="tool-060-state-title" className="text-sm font-semibold">{stateTitle}</h2>
        <p className="mt-1 text-xs text-zinc-400">{stateBody}</p>
        {evaluation.state === 'PARTIAL' ? (
          <p className="mt-1 text-xs text-zinc-500" data-r6-remaining>
            {TOOL_060_FIELD_CONTRACT.length - evaluation.completeCount} {String(t.remaining)}
          </p>
        ) : null}
        {result ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] text-zinc-500">{String(t.ratio_label)}</p>
              <p data-r6-primary="ratio" className="text-3xl font-semibold">
                {result.dht_testosterone_ratio_pct.toFixed(2)}%
              </p>
              <p className="text-[11px] text-zinc-500">{String(t.ratio_note)}</p>
              <p className="mt-1 text-[11px] text-zinc-400">
                {String(t.comparability_label)}: {String(
                  result.comparability_status === 'ESTABLISHED'
                    ? t.comparability_established
                    : t.comparability_not_established,
                )}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-zinc-500">{String(t.conversion_na)}</p>
              <p data-r6-conversion="NOT_AVAILABLE" className="text-sm font-semibold">
                {String(t.value_not_available)}
              </p>
              <p className="text-[11px] text-zinc-500">{String(t.conversion_na_reason)}</p>
              <p className="mt-2 text-[11px] text-zinc-500">{String(t.clinical_na)}</p>
              <p data-r6-clinical="NOT_AVAILABLE" className="text-sm font-semibold">
                {String(t.value_not_available)}
              </p>
              <p className="text-[11px] text-zinc-500">{String(t.clinical_na_reason)}</p>
            </div>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="tool-060-limits-title" className="mb-5">
        <h2 id="tool-060-limits-title" className="text-sm font-semibold">{String(t.limitations_title)}</h2>
        <ul className="ms-4 mt-1 list-disc space-y-0.5 text-xs text-zinc-400">
          <li>{String(t.limitation_1)}</li>
          <li>{String(t.limitation_2)}</li>
          <li>{String(t.limitation_3)}</li>
          <li>{String(t.limitation_4)}</li>
          <li>{String(t.limitation_5)}</li>
        </ul>
      </section>

      {output ? <EngineOutputAudit output={output} locale={locale} /> : null}

      <Tool060Genius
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
