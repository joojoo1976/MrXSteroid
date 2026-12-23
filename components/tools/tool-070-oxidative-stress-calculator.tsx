'use client';
/**
 * Tool #070 — Oxidative Stress Calculator.
 * Descriptive self-report record. No score, tier, redox assessment,
 * recommendation, warning, reference range, confidence, persistence or AI.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import {
  TOOL_070_BOOLEAN_FIELDS,
  TOOL_070_CSV_FILENAME,
  TOOL_070_EMPTY_DRAFT,
  TOOL_070_NUMBER_FIELDS,
  buildOxidativeStressCsv,
  evaluateOxidativeStressDraft,
  toTool070UiState,
  type Tool070Draft,
  type Tool070TriState,
} from '@/lib/tools/r6/tool-070-oxidative-stress-calculator-contract';
import {
  runOxidativeStressCalculator,
  type OxidativeStressBuildOptions,
} from '@/lib/tools/r6/tool-070-oxidative-stress-calculator-pipeline';
import Tool070Genius from './tool-070-oxidative-stress-calculator.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-070-oxidative-stress-calculator.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const ISSUE_KEY: Record<string, string> = {
  invalid_number: 'error_number',
  invalid_integer: 'error_integer',
  too_many_decimals: 'error_decimals',
  out_of_range: 'error_range',
  schema_mismatch: 'error_schema',
};

const N_A_FIELDS = [
  ['oxidative_burden_score', 'oxidative_burden_score'],
  ['burden_tier', 'burden_tier'],
  ['redox_balance_assessment', 'redox_balance_assessment'],
  ['clinical_assessment', 'clinical_assessment'],
  ['recommendations', 'recommendations'],
  ['clinical_warnings', 'clinical_warnings'],
  ['reference_range', 'reference_range'],
] as const;

const N_A_REASONS = [
  'reason_score',
  'reason_tier',
  'reason_redox',
  'reason_clinical',
  'reason_recommendations',
  'reason_warnings',
  'reason_reference',
] as const;

function yesNoLabel(value: boolean, t: Record<string, unknown>): string {
  return value ? String(t.answer_yes) : String(t.answer_no);
}

function TriField({
  fieldId,
  label,
  help,
  value,
  t,
  onChange,
}: {
  fieldId: string;
  label: string;
  help: string;
  value: Tool070TriState;
  t: Record<string, unknown>;
  onChange: (value: Tool070TriState) => void;
}) {
  const options: Array<[Tool070TriState, string]> = [
    ['yes', String(t.answer_yes)],
    ['no', String(t.answer_no)],
    ['unanswered', String(t.answer_unanswered)],
  ];
  return (
    <fieldset data-r6-field={fieldId} className="rounded border border-zinc-200 p-3 dark:border-zinc-800">
      <legend className="px-1 text-xs font-semibold">{label}</legend>
      <p className="mb-2 text-[10px] text-zinc-500">{help}</p>
      <div className="flex flex-wrap gap-1">
        {options.map(([option, text]) => (
          <button
            key={option}
            type="button"
            data-r6-value={option}
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={
              'rounded border px-2 py-1 text-[11px] ' +
              (value === option
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900'
                : 'border-zinc-300 dark:border-zinc-700')
            }
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function NumericField({
  fieldId,
  label,
  help,
  unit,
  min,
  max,
  value,
  issue,
  t,
  onChange,
}: {
  fieldId: string;
  label: string;
  help: string;
  unit: string;
  min: number;
  max: number;
  value: string;
  issue?: string;
  t: Record<string, unknown>;
  onChange: (value: string) => void;
}) {
  const helpId = 'tool-070-' + fieldId + '-help';
  return (
    <div data-r6-field={fieldId} className="rounded border border-zinc-200 p-3 dark:border-zinc-800">
      <label htmlFor={'tool-070-' + fieldId} className="text-xs font-semibold">{label}</label>
      <p className="mb-2 text-[10px] text-zinc-500">{help}</p>
      <div className="flex items-center gap-2">
        <input
          id={'tool-070-' + fieldId}
          type="text"
          inputMode="decimal"
          dir="ltr"
          data-r6-input={fieldId}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(issue)}
          aria-describedby={helpId}
          placeholder={String(t['placeholder_' + fieldId] ?? '')}
          className="w-full rounded border border-zinc-300 bg-transparent p-1.5 text-xs dark:border-zinc-700"
        />
        <span className="text-[10px] text-zinc-500">{unit}</span>
      </div>
      <p id={helpId} className="mt-1 text-[10px] text-zinc-500">{String(t['range_' + fieldId] ?? '')} {min}–{max}</p>
      {issue ? <p role="alert" className="mt-1 text-[10px] text-red-600">{issue}</p> : null}
    </div>
  );
}

export default function Tool070OxidativeStressCalculator() {
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool070Draft>(TOOL_070_EMPTY_DRAFT);

  const evaluation = useMemo(() => evaluateOxidativeStressDraft(draft), [draft]);
  const options = useMemo<OxidativeStressBuildOptions>(() => {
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
    () => (evaluation.input ? runOxidativeStressCalculator(evaluation.input, options) : null),
    [evaluation.input, options],
  );
  const output = run?.ok ? run.output : null;
  const state = toTool070UiState(evaluation.state, Boolean(output));
  const result = output?.result ?? null;

  const issueFor = (fieldId: keyof Tool070Draft) => {
    const issue = evaluation.issues.find((item) => item.field === fieldId);
    return issue ? String(t[ISSUE_KEY[issue.code] ?? 'error_schema']) : undefined;
  };
  const stateTitle = String(t['state_' + state.toLowerCase() + '_title']);
  const stateBody = String(t['state_' + state.toLowerCase() + '_body']);

  const setField = (field: keyof Tool070Draft, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  const canExport = Boolean(result && evaluation.input);
  const exportCsv = () => {
    if (!result || !evaluation.input) return;
    const csv = buildOxidativeStressCsv(evaluation.input, result, options.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = TOOL_070_CSV_FILENAME;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-5xl px-4 py-6 text-start">
      <header className="mb-4">
        <h1 style={{ textAlign: 'start' }} className="text-start text-2xl font-black text-zinc-900 dark:text-white">{String(t.title)}</h1>
        <p className="mt-1 text-xs text-zinc-500">{String(t.subtitle)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span data-r6-state={state} className="rounded border border-zinc-300 px-2 py-0.5 text-[10px] font-semibold dark:border-zinc-700">{state}</span>
          <span className="text-[10px] text-zinc-500">{String(t.privacy_badge)}</span>
        </div>
      </header>

      <section data-r6-state-panel={state} className="mb-4 rounded border border-zinc-300 p-3 dark:border-zinc-700">
        <h2 className="text-sm font-semibold">{stateTitle}</h2>
        <p className="mt-1 text-xs text-zinc-500">{stateBody}</p>
        <p className="mt-1 text-[10px] text-zinc-500">{String(t.complete_count)}: {evaluation.completeCount}/6</p>
      </section>

      <section aria-labelledby="tool-070-input-title" className="mb-4">
        <h2 id="tool-070-input-title" className="mb-2 text-sm font-semibold">{String(t.input_title)}</h2>
        <p className="mb-3 text-[11px] text-zinc-500">{String(t.input_body)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {TOOL_070_NUMBER_FIELDS.map((field) => (
            <NumericField
              key={field.fieldId}
              fieldId={field.fieldId}
              label={String(t[field.labelKey])}
              help={String(t[field.helpKey])}
              unit={String(t[field.unitKey])}
              min={field.min}
              max={field.max}
              value={draft[field.fieldId]}
              issue={issueFor(field.fieldId)}
              t={t}
              onChange={(value) => setField(field.fieldId, value)}
            />
          ))}
          {TOOL_070_BOOLEAN_FIELDS.map((field) => (
            <TriField
              key={field.fieldId}
              fieldId={field.fieldId}
              label={String(t[field.labelKey])}
              help={String(t[field.helpKey])}
              value={draft[field.fieldId]}
              t={t}
              onChange={(value) => setField(field.fieldId, value)}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="tool-070-result-title" className="mb-4">
        <h2 id="tool-070-result-title" className="mb-2 text-sm font-semibold">{String(t.result_title)}</h2>
        {result ? (
          <>
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_sleep)}</p>
                <p data-r6-sleep={result.sleep_hours_night} className="text-sm font-semibold">{result.sleep_hours_night} {String(t.unit_hours)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_training)}</p>
                <p data-r6-training={result.hard_training_hours_week} className="text-sm font-semibold">{result.hard_training_hours_week} {String(t.unit_hours_week)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_androgen)}</p>
                <p data-r6-androgen={result.androgen_dose_mg_week} className="text-sm font-semibold">{result.androgen_dose_mg_week} {String(t.unit_mg_week)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_antioxidant)}</p>
                <p data-r6-antioxidant={result.antioxidant_rich_servings_day} className="text-sm font-semibold">{result.antioxidant_rich_servings_day} {String(t.unit_servings_day)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.field_smoker)}</p>
                <p data-r6-smoker={result.smoker_or_vaper ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.smoker_or_vaper, t)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.field_diet)}</p>
                <p data-r6-diet={result.high_sugar_ultraprocessed_diet ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.high_sugar_ultraprocessed_diet, t)}</p>
              </div>
            </div>
            <p className="mt-2 rounded border border-zinc-200 p-2 text-[11px] text-zinc-500 dark:border-zinc-800">{String(t.record_note)}</p>
          </>
        ) : (
          <p className="rounded border border-dashed border-zinc-300 p-3 text-xs text-zinc-500 dark:border-zinc-700">{String(t.no_result)}</p>
        )}
      </section>

      <section
        data-r6-score={result?.oxidative_burden_score ?? 'NOT_AVAILABLE'}
        data-r6-tier={result?.burden_tier ?? 'NOT_AVAILABLE'}
        data-r6-redox={result?.redox_balance_assessment ?? 'NOT_AVAILABLE'}
        data-r6-clinical={result?.clinical_assessment ?? 'NOT_AVAILABLE'}
        data-r6-recommendations={result?.recommendations ?? 'NOT_AVAILABLE'}
        data-r6-warnings={result?.clinical_warnings ?? 'NOT_AVAILABLE'}
        data-r6-reference={result?.reference_range === null || !result ? 'NOT_AVAILABLE' : 'INVALID'}
        data-r6-confidence={result?.confidence === null || !result ? 'NOT_ASSESSED' : 'INVALID'}
        aria-labelledby="tool-070-na-title"
        className="mb-4"
      >
        <h2 id="tool-070-na-title" className="mb-2 text-sm font-semibold">{String(t.clinical_title)}</h2>
        <p className="mb-2 text-xs text-zinc-500">{String(t.clinical_body)}</p>
        <dl className="grid gap-2 text-xs sm:grid-cols-2">
          {N_A_FIELDS.map(([key, label]) => (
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
        <ul className="mt-2 list-disc space-y-0.5 ps-5 text-[10px] text-zinc-500">
          {N_A_REASONS.map((key) => <li key={key}>{String(t[key])}</li>)}
        </ul>
      </section>

      <section aria-labelledby="tool-070-safety-title" className="mb-4">
        <h2 id="tool-070-safety-title" className="mb-2 text-sm font-semibold">{String(t.safety_title)}</h2>
        <ul className="list-disc space-y-1 ps-5 text-xs text-zinc-600 dark:text-zinc-300">
          <li>{String(t.safety_1)}</li>
          <li>{String(t.safety_2)}</li>
          <li>{String(t.safety_3)}</li>
          <li>{String(t.safety_4)}</li>
          <li>{String(t.safety_5)}</li>
          <li>{String(t.safety_6)}</li>
        </ul>
      </section>

      <section aria-labelledby="tool-070-limits-title" className="mb-4">
        <h2 id="tool-070-limits-title" className="mb-2 text-sm font-semibold">{String(t.limits_title)}</h2>
        <ul className="list-disc space-y-1 ps-5 text-xs text-zinc-600 dark:text-zinc-300">
          <li>{String(t.limits_1)}</li>
          <li>{String(t.limits_2)}</li>
          <li>{String(t.limits_3)}</li>
          <li>{String(t.limits_4)}</li>
          <li>{String(t.limits_5)}</li>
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

      <Tool070Genius
        result={result}
        state={state}
        completeCount={evaluation.completeCount}
        t={t}
        isRtl={isRtl}
        canExport={canExport}
        onExport={exportCsv}
      />
    </main>
  );
}
