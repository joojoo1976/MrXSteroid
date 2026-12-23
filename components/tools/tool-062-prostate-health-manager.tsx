'use client';
/**
 * Tool #062 — Prostate Health Manager.
 * Descriptive PSA arithmetic only. No age ceiling, band, velocity, risk,
 * screening rule, reference range, confidence, persistence or AI transfer.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import { getToolNeighbors, requireTool } from '@/lib/tools/registry';
import {
  TOOL_062_EMPTY_DRAFT,
  TOOL_062_FIELD_CONTRACT,
  evaluateProstateHealthDraft,
  toTool062UiState,
  type Tool062Draft,
} from '@/lib/tools/r6/tool-062-prostate-health-manager-contract';
import {
  runProstateHealthManager,
  type ProstateHealthBuildOptions,
} from '@/lib/tools/r6/tool-062-prostate-health-manager-pipeline';
import Tool062Genius from './tool-062-prostate-health-manager.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-062-prostate-health-manager.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const TOOL_SLUG = 'tool-062-prostate-health-manager';

const ISSUE_KEY: Record<string, string> = {
  invalid_number: 'error_number',
  out_of_range: 'error_range',
  too_many_decimals: 'error_decimals',
  schema_mismatch: 'error_schema',
};

const DIRECTION_KEY: Record<string, string> = {
  increased: 'direction_increased',
  decreased: 'direction_decreased',
  unchanged: 'direction_unchanged',
  not_comparable: 'direction_not_comparable',
};

const signed = (value: number, digits = 3): string => {
  const text = value.toFixed(digits);
  return value > 0 ? '+' + text : text;
};

export default function Tool062ProstateHealthManager() {
  const tool = requireTool(TOOL_SLUG);
  const neighbors = getToolNeighbors(TOOL_SLUG);
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool062Draft>(TOOL_062_EMPTY_DRAFT);

  const evaluation = useMemo(() => evaluateProstateHealthDraft(draft), [draft]);
  const options = useMemo<ProstateHealthBuildOptions>(() => {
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
    () => (evaluation.input ? runProstateHealthManager(evaluation.input, options) : null),
    [evaluation.input, options],
  );
  const output = run?.ok ? run.output : null;
  const state = toTool062UiState(evaluation.state, Boolean(output));
  const result = output?.result ?? null;

  const issueFor = (fieldId: string) => evaluation.issues.find((issue) => issue.field === fieldId);
  const stateTitle = String(t['state_' + state.toLowerCase() + '_title']);
  const stateBody = String(t['state_' + state.toLowerCase() + '_body']);

  const setField = (field: keyof Tool062Draft, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  const percentText = result
    ? result.psa_percent_change === null
      ? String(t.not_available)
      : signed(result.psa_percent_change, 1) + '%'
    : String(t.not_available);

  const percentNote = result
    ? result.percent_change_reason === 'PREVIOUS_ZERO'
      ? String(t.percent_zero_note)
      : result.percent_change_reason === 'NO_PREVIOUS_VALUE'
        ? String(t.percent_missing_note)
        : null
    : null;

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-4">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white">{String(t.tool_name)}</h1>
        <p className="mt-1 max-w-3xl text-xs text-zinc-500">{String(t.subtitle)}</p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-500">
          {String(t.privacy_badge)}
        </p>
      </header>

      <section aria-labelledby="tool-062-inputs-title" className="mb-4">
        <h2 id="tool-062-inputs-title" className="mb-2 text-sm font-semibold">
          {String(t.inputs_title)}
        </h2>
        <p className="mb-3 text-[11px] text-zinc-500">{String(t.no_defaults)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {TOOL_062_FIELD_CONTRACT.map((spec) => {
            const issue = issueFor(spec.fieldId);
            const errorId = 'tool-062-' + spec.fieldId + '-error';
            const helpId = 'tool-062-' + spec.fieldId + '-help';
            const describedBy = issue ? helpId + ' ' + errorId : helpId;

            return (
              <label key={spec.fieldId} className="block text-start text-[11px] font-bold text-zinc-500">
                {String(t[spec.labelKey])}
                <input
                  type="text"
                  inputMode="decimal"
                  aria-invalid={issue ? 'true' : 'false'}
                  aria-describedby={describedBy}
                  data-r6-field={spec.key}
                  className="mt-1 w-full rounded-lg border border-zinc-700 bg-white px-2 py-1.5 font-mono text-xs text-zinc-900 dark:bg-zinc-950 dark:text-white"
                  value={draft[spec.fieldId]}
                  onChange={(event) => setField(spec.fieldId, event.target.value)}
                  placeholder={String(t[spec.fieldId === 'currentPsa' ? 'placeholder_current' : 'placeholder_previous'])}
                />
                <span id={helpId} className="mt-0.5 block font-normal text-zinc-500">
                  {String(t[spec.helpKey])}
                  {spec.unitKey ? ' · ' + String(t[spec.unitKey]) : ''}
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
        aria-labelledby="tool-062-state-title"
        aria-live="polite"
        data-r6-state={state}
        className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
      >
        <h2 id="tool-062-state-title" className="text-sm font-semibold">{stateTitle}</h2>
        <p className="mt-1 text-xs text-zinc-400">{stateBody}</p>
        {evaluation.state === 'PARTIAL' ? (
          <p className="mt-1 text-xs text-zinc-500" data-r6-remaining>
            {String(t.state_partial_hint)}
          </p>
        ) : null}
        {result ? (
          <div className="mt-3 space-y-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-zinc-500">
                  {result.previous_psa_ng_ml === null ? String(t.current_label) : String(t.difference_label)}
                </p>
                {result.previous_psa_ng_ml === null ? (
                  <p data-r6-primary="current" dir="ltr" className="text-3xl font-semibold">
                    {result.current_psa_ng_ml} <span className="text-sm font-normal">ng/mL</span>
                  </p>
                ) : (
                  <p data-r6-primary="difference" dir="ltr" className="text-3xl font-semibold">
                    {signed(result.psa_difference ?? 0)} <span className="text-sm font-normal">ng/mL</span>
                  </p>
                )}
                <p className="text-[11px] text-zinc-500">
                  {result.previous_psa_ng_ml === null ? String(t.previous_missing_note) : String(t.primary_note)}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-zinc-500">{String(t.current_label)}</dt>
                  <dd data-r6-current dir="ltr">{result.current_psa_ng_ml} ng/mL</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">{String(t.previous_label)}</dt>
                  <dd data-r6-previous dir={result.previous_psa_ng_ml === null ? 'auto' : 'ltr'}>
                    {result.previous_psa_ng_ml === null ? String(t.not_provided) : result.previous_psa_ng_ml + ' ng/mL'}
                  </dd>
                </div>
                <div>
                  <dt className="text-zinc-500">{String(t.percent_label)}</dt>
                  <dd data-r6-percent dir={result.psa_percent_change === null ? 'auto' : 'ltr'}>{percentText}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">{String(t.direction_label)}</dt>
                  <dd data-r6-direction>{String(t[DIRECTION_KEY[result.direction]])}</dd>
                </div>
              </dl>
            </div>
            {percentNote ? <p className="text-[11px] text-zinc-500">{percentNote}</p> : null}
            <p className="font-mono text-[11px] text-zinc-500" dir="ltr">{String(t.formula_difference)}</p>
            <p className="font-mono text-[11px] text-zinc-500" dir="ltr">{String(t.formula_percent)}</p>
            <p className="text-[11px] text-zinc-500">{String(t.formula_note)}</p>
            <div className="grid gap-2 text-xs sm:grid-cols-2">
              <div data-r6-clinical="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.clinical_na)}</p>
                <p className="font-semibold">NOT_AVAILABLE</p>
                <p className="text-zinc-500">{String(t.clinical_reason)}</p>
              </div>
              <div data-r6-risk="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.risk_na)}</p>
                <p className="font-semibold">NOT_AVAILABLE</p>
                <p className="text-zinc-500">{String(t.risk_reason)}</p>
              </div>
              <div data-r6-screening="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.screening_na)}</p>
                <p className="font-semibold">NOT_AVAILABLE</p>
                <p className="text-zinc-500">{String(t.screening_reason)}</p>
              </div>
              <div data-r6-velocity="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.velocity_na)}</p>
                <p className="font-semibold">NOT_AVAILABLE</p>
                <p className="text-zinc-500">{String(t.velocity_reason)}</p>
              </div>
              <div data-r6-comparability="NOT_ASSESSED">
                <p className="text-zinc-500">{String(t.comparability_na)}</p>
                <p className="font-semibold">NOT_ASSESSED</p>
                <p className="text-zinc-500">{String(t.comparability_reason)}</p>
              </div>
              <div data-r6-reference="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.reference_na)}</p>
                <p className="font-semibold">NOT_AVAILABLE</p>
                <p className="text-zinc-500">{String(t.reference_reason)}</p>
              </div>
              <div data-r6-confidence="NOT_ASSESSED">
                <p className="text-zinc-500">{String(t.confidence_na)}</p>
                <p className="font-semibold">NOT_ASSESSED</p>
                <p className="text-zinc-500">{String(t.confidence_reason)}</p>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="tool-062-limits-title" className="mb-5">
        <h2 id="tool-062-limits-title" className="text-sm font-semibold">{String(t.limits_heading)}</h2>
        <ul className="ms-4 mt-1 list-disc space-y-0.5 text-xs text-zinc-400">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <li key={n}>{String(t['limit_' + n])}</li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-zinc-500">{String(t.privacy_note)}</p>
      </section>

      {output ? <EngineOutputAudit output={output} locale={locale} /> : null}

      <Tool062Genius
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
