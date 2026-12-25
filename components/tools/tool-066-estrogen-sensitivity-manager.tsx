'use client';
/**
 * Tool #066 — Estrogen Sensitivity Manager.
 * Descriptive symptom-domain log only. No sensitivity pattern, sensitivity
 * score, E2 interpretation, band, recommendation, reference range, confidence,
 * persistence or AI transfer.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import {
  TOOL_066_CSV_FILENAME,
  TOOL_066_EMPTY_DRAFT,
  TOOL_066_FIELD_CONTRACT,
  buildSensitivityCsv,
  evaluateSensitivityDraft,
  toTool066UiState,
  type Tool066Draft,
} from '@/lib/tools/r6/tool-066-estrogen-sensitivity-manager-contract';
import {
  runEstrogenSensitivity,
  type SensitivityBuildOptions,
} from '@/lib/tools/r6/tool-066-estrogen-sensitivity-manager-pipeline';
import Tool066Genius from './tool-066-estrogen-sensitivity-manager.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-066-estrogen-sensitivity-manager.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const ISSUE_KEY: Record<string, string> = {
  invalid_number: 'error_number',
  too_many_decimals: 'error_decimals',
  out_of_range: 'error_range',
  invalid_option: 'error_option',
  schema_mismatch: 'error_schema',
};

export default function Tool066EstrogenSensitivityManager() {
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool066Draft>(TOOL_066_EMPTY_DRAFT);

  const evaluation = useMemo(() => evaluateSensitivityDraft(draft), [draft]);
  const options = useMemo<SensitivityBuildOptions>(() => {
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
    () => (evaluation.input ? runEstrogenSensitivity(evaluation.input, options) : null),
    [evaluation.input, options],
  );
  const output = run?.ok ? run.output : null;
  const state = toTool066UiState(evaluation.state, Boolean(output));
  const result = output?.result ?? null;

  const issueFor = (fieldId: string) => evaluation.issues.find((issue) => issue.field === fieldId);
  const stateTitle = String(t['state_' + state.toLowerCase() + '_title']);
  const stateBody = String(t['state_' + state.toLowerCase() + '_body']);

  const setField = (field: keyof Tool066Draft, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  const canExport = Boolean(result && evaluation.input);
  const exportCsv = () => {
    if (!result || !evaluation.input) return;
    const csv = buildSensitivityCsv(evaluation.input, result, options.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = TOOL_066_CSV_FILENAME;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-5xl px-4 py-6 text-start">
      <header className="mb-4">
        <h1 style={{ textAlign: 'start' }} className="text-start text-2xl font-black text-zinc-900 dark:text-white">{String(t.tool_name)}</h1>
        <p className="mt-1 max-w-3xl text-xs text-zinc-500">{String(t.tool_subtitle)}</p>
        <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
          <span className="rounded-full border border-emerald-500/40 px-2 py-0.5 text-emerald-600 dark:text-emerald-400">
            {String(t.badge_descriptive)}
          </span>
          <span className="rounded-full border border-amber-500/40 px-2 py-0.5 text-amber-600 dark:text-amber-400">
            {String(t.badge_no_model)}
          </span>
        </div>
      </header>

      <div data-r6-state={state} role="status" aria-live="polite" className="mb-4 rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
        <p className="text-sm font-semibold">{stateTitle}</p>
        <p className="mt-1 text-xs text-zinc-500">{stateBody}</p>
      </div>

      <section aria-labelledby="tool-066-inputs-title" className="mb-4">
        <h2 id="tool-066-inputs-title" className="mb-2 text-sm font-semibold">
          {String(t.inputs_title)}
        </h2>
        <p className="mb-3 text-xs text-zinc-500">{String(t.inputs_help)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {TOOL_066_FIELD_CONTRACT.map((spec) => {
            const issue = issueFor(spec.fieldId);
            const errorId = 'tool-066-' + spec.fieldId + '-error';
            if (spec.type === 'decimal') {
              return (
                <label key={spec.fieldId} className="text-xs">
                  <span className="mb-1 block font-medium">{String(t[spec.labelKey])}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      inputMode="decimal"
                      dir="ltr"
                      data-r6-field={spec.key}
                      aria-label={String(t[spec.labelKey])}
                      aria-invalid={issue ? true : undefined}
                      aria-describedby={issue ? errorId : undefined}
                      value={draft[spec.fieldId]}
                      onChange={(event) => setField(spec.fieldId, event.target.value)}
                      placeholder={String(t.placeholder_e2)}
                      className="w-full rounded border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <span className="shrink-0 text-zinc-500">{String(t[spec.unitKey])}</span>
                  </div>
                  <span className="mt-1 block text-[10px] text-zinc-500">{String(t[spec.helpKey])}</span>
                  {issue ? (
                    <span id={errorId} role="alert" className="mt-1 block text-[10px] text-red-600">
                      {String(t[ISSUE_KEY[issue.code] ?? 'error_schema'])}
                    </span>
                  ) : null}
                </label>
              );
            }
            return (
              <label key={spec.fieldId} className="text-xs">
                <span className="mb-1 block font-medium">{String(t[spec.labelKey])}</span>
                <select
                  data-r6-field={spec.key}
                  aria-label={String(t[spec.labelKey])}
                  aria-invalid={issue ? true : undefined}
                  aria-describedby={issue ? errorId : undefined}
                  value={draft[spec.fieldId]}
                  onChange={(event) => setField(spec.fieldId, event.target.value)}
                  className="w-full rounded border border-zinc-300 bg-white p-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                >
                  <option value="">{String(t.select_placeholder)}</option>
                  {spec.options?.map((option) => (
                    <option key={option.value} value={option.value}>{String(t[option.labelKey])}</option>
                  ))}
                </select>
                <span className="mt-1 block text-[10px] text-zinc-500">{String(t[spec.helpKey])}</span>
                {issue ? (
                  <span id={errorId} role="alert" className="mt-1 block text-[10px] text-red-600">
                    {String(t[ISSUE_KEY[issue.code] ?? 'error_schema'])}
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
        <p className="mt-3 rounded border border-amber-500/30 bg-amber-500/5 p-2 text-[11px] text-amber-700 dark:text-amber-300">
          {String(t.symptom_note)}
        </p>
      </section>

      <section data-r6-primary={result ? 'symptoms' : undefined} aria-labelledby="tool-066-result-title" className="mb-4">
        <h2 id="tool-066-result-title" className="mb-2 text-sm font-semibold">
          {String(t.result_title)}
        </h2>
        {result ? (
          <>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_e2)}</p>
                <p data-r6-e2-context={result.e2_level_pg_ml === null ? 'NOT_RECORDED' : result.e2_level_pg_ml} className="text-xl font-bold">
                  {result.e2_level_pg_ml === null ? String(t.not_recorded) : result.e2_level_pg_ml}
                </p>
                <p className="text-[10px] text-zinc-500">{String(t.unit_pg_ml)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_domains)}</p>
                <p data-r6-domains={result.symptom_domains_reported} className="text-xl font-bold">{result.symptom_domains_reported}</p>
                <p className="text-[10px] text-zinc-500">{String(t.unit_domains_short)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_water)}</p>
                <p data-r6-water={result.water_retention_score} className="text-xl font-bold">{result.water_retention_score}</p>
                <p className="text-[10px] text-zinc-500">{String(t.unit_score_0_3)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_mood)}</p>
                <p data-r6-mood={result.mood_lability_score} className="text-xl font-bold">{result.mood_lability_score}</p>
                <p className="text-[10px] text-zinc-500">{String(t.unit_score_0_3)}</p>
              </div>
            </div>
            <dl className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
              <div className="flex justify-between gap-3 rounded border border-zinc-200 p-2 dark:border-zinc-800">
                <dt>{String(t.result_nipple)}</dt>
                <dd className="font-mono" data-r6-nipple={result.nipple_sensitivity ? 'yes' : 'no'}>{String(result.nipple_sensitivity ? t.option_yes : t.option_no)}</dd>
              </div>
              <div className="flex justify-between gap-3 rounded border border-zinc-200 p-2 dark:border-zinc-800">
                <dt>{String(t.result_libido)}</dt>
                <dd className="font-mono" data-r6-libido={result.libido_impact}>{String(t['option_' + result.libido_impact])}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="rounded border border-dashed border-zinc-300 p-3 text-xs text-zinc-500 dark:border-zinc-700">
            {String(t.no_result)}
          </p>
        )}
      </section>

      <section data-r6-pattern={result?.sensitivity_pattern ?? 'NOT_AVAILABLE'} data-r6-score={result?.sensitivity_score ?? 'NOT_AVAILABLE'} data-r6-band={result?.e2_band ?? 'NOT_AVAILABLE'} data-r6-clinical={result?.clinical_assessment ?? 'NOT_AVAILABLE'} data-r6-reference={result?.reference_range === null || !result ? 'NOT_AVAILABLE' : 'INVALID'} data-r6-confidence={result?.confidence === null || !result ? 'NOT_ASSESSED' : 'INVALID'} aria-labelledby="tool-066-na-title" className="mb-4">
        <h2 id="tool-066-na-title" className="mb-2 text-sm font-semibold">
          {String(t.clinical_title)}
        </h2>
        <p className="mb-2 text-xs text-zinc-500">{String(t.clinical_body)}</p>
        <dl className="grid gap-2 text-xs sm:grid-cols-2">
          {[
            ['sensitivity_pattern', 'sensitivity_pattern'],
            ['sensitivity_score', 'sensitivity_score'],
            ['e2_interpretation', 'e2_interpretation'],
            ['e2_band', 'e2_band'],
            ['estrogen_status', 'estrogen_status'],
            ['clinical_assessment', 'clinical_assessment'],
            ['individual_prediction', 'individual_prediction'],
            ['recommendation', 'recommendation'],
            ['reference_range', 'reference_range'],
          ].map(([key, label]) => (
            <div key={key} className="flex justify-between gap-3 rounded border border-zinc-200 p-2 dark:border-zinc-800">
              <dt>{String(t[label])}</dt>
              <dd className="font-mono text-zinc-500">{String(t.not_available)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-3 rounded border border-zinc-200 p-2 dark:border-zinc-800">
            <dt>{String(t.confidence)}</dt>
            <dd className="font-mono text-zinc-500">{String(t.not_assessed)}</dd>
          </div>
          <div className="flex justify-between gap-3 rounded border border-zinc-200 p-2 dark:border-zinc-800">
            <dt>{String(t.data_quality)}</dt>
            <dd className="font-mono text-zinc-500">{String(t.not_assessed)}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="tool-066-safety-title" className="mb-4">
        <h2 id="tool-066-safety-title" className="mb-2 text-sm font-semibold">
          {String(t.safety_title)}
        </h2>
        <ul className="list-disc space-y-1 ps-5 text-xs text-zinc-600 dark:text-zinc-300">
          <li>{String(t.safety_1)}</li>
          <li>{String(t.safety_2)}</li>
          <li>{String(t.safety_3)}</li>
          <li>{String(t.safety_4)}</li>
        </ul>
      </section>

      <section aria-labelledby="tool-066-limits-title" className="mb-4">
        <h2 id="tool-066-limits-title" className="mb-2 text-sm font-semibold">
          {String(t.limits_title)}
        </h2>
        <ul className="list-disc space-y-1 ps-5 text-xs text-zinc-600 dark:text-zinc-300">
          <li>{String(t.limits_1)}</li>
          <li>{String(t.limits_2)}</li>
          <li>{String(t.limits_3)}</li>
          <li>{String(t.limits_4)}</li>
        </ul>
      </section>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-r6-action="export"
          onClick={exportCsv}
          disabled={!canExport}
          className="rounded bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-zinc-900"
        >
          {String(t.export_button)}
        </button>
        <span className="text-[10px] text-zinc-500">{canExport ? String(t.export_note) : String(t.export_disabled)}</span>
      </div>

      {output ? <EngineOutputAudit output={output} locale={locale} /> : null}

      <Tool066Genius
        result={result}
        state={state}
        t={t}
        isRtl={isRtl}
        canExport={canExport}
        onExport={exportCsv}
      />
    </main>
  );
}
