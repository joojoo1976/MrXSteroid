'use client';
/**
 * Tool #073 — Immune System Optimizer.
 * Descriptive observation record. No score, resilience band, vitamin D
 * interpretation, priority, warning, reference range, confidence,
 * persistence or AI.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import {
  TOOL_073_BOOLEAN_FIELDS,
  TOOL_073_CSV_FILENAME,
  TOOL_073_EMPTY_DRAFT,
  TOOL_073_NUMBER_FIELDS,
  TOOL_073_STRAIN_OPTIONS,
  buildImmuneCsv,
  evaluateImmuneDraft,
  toTool073UiState,
  type Tool073Draft,
  type Tool073TriState,
} from '@/lib/tools/r6/tool-073-immune-system-optimizer-contract';
import {
  runImmuneSystemCalculator,
  type ImmuneSystemBuildOptions,
  type ImmuneSystemRun,
} from '@/lib/tools/r6/tool-073-immune-system-optimizer-pipeline';
import Tool073Genius from './tool-073-immune-system-optimizer.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-073-immune-system-optimizer.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const ISSUE_KEY: Record<string, string> = {
  invalid_number: 'error_number',
  too_many_decimals: 'error_decimals',
  out_of_range: 'error_range',
  schema_mismatch: 'error_schema',
};

const N_A_FIELDS = [
  ['immune_resilience_score', 'immune_resilience_score'],
  ['resilience_band', 'resilience_band'],
  ['vitamin_d_context', 'vitamin_d_context'],
  ['targeted_priorities', 'targeted_priorities'],
  ['warnings', 'warnings'],
  ['clinical_assessment', 'clinical_assessment'],
] as const;

const N_A_REASONS = [
  'reason_score',
  'reason_band',
  'reason_vitamin_d',
  'reason_priorities',
  'reason_warnings',
  'reason_clinical',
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
  value: Tool073TriState;
  t: Record<string, unknown>;
  onChange: (value: Tool073TriState) => void;
}) {
  const options: Array<[Tool073TriState, string]> = [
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
  optional,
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
  optional: boolean;
  value: string;
  issue?: string;
  t: Record<string, unknown>;
  onChange: (value: string) => void;
}) {
  const helpId = 'tool-073-' + fieldId + '-help';
  const errorId = 'tool-073-' + fieldId + '-error';
  return (
    <div>
      <label htmlFor={fieldId} className="mb-1 block text-xs font-semibold">
        {label}
        {optional ? <span className="ms-1 text-[10px] font-normal text-zinc-500">({String(t.optional)})</span> : null}
        <span className="ms-1 text-[10px] font-normal text-zinc-500">{unit}</span>
      </label>
      <p id={helpId} className="mb-1 text-[10px] text-zinc-500">{help}</p>
      <input
        id={fieldId}
        data-r6-input={fieldId}
        type="text"
        inputMode="decimal"
        min={min}
        max={max}
        step="0.1"
        value={value}
        aria-describedby={helpId}
        aria-invalid={issue ? true : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded border border-zinc-300 bg-white px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
      />
      <p className="mt-1 text-[10px] text-zinc-500">{String(t['range_' + fieldId] ?? '')} {min}-{max} {unit}</p>
      {issue ? (
        <p id={errorId} role="alert" className="mt-1 text-[10px] text-red-500">
          {issue}
        </p>
      ) : null}
    </div>
  );
}

export default function Tool073ImmuneSystemOptimizer() {
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool073Draft>(TOOL_073_EMPTY_DRAFT);

  const evaluation = useMemo(() => evaluateImmuneDraft(draft), [draft]);

  const run = useMemo<ImmuneSystemRun | null>(() => {
    if (evaluation.state !== 'READY' || !evaluation.input) return null;
    const now = new Date().toISOString();
    const options: ImmuneSystemBuildOptions = {
      calculatedAt: now,
      recordedAt: now,
      locale,
      unitSystem,
      snapshotType: 'draft',
    };
    return runImmuneSystemCalculator(evaluation.input, options);
  }, [evaluation, locale, unitSystem]);

  const state = toTool073UiState(evaluation.state, Boolean(run?.ok));
  const result = run?.ok ? run.output.result : null;
  const canExport = state === 'FULL' && Boolean(run?.ok);
  const issueFor = (field: string) => evaluation.issues.find((issue) => issue.field === field)?.code;

  const update = (field: keyof Tool073Draft, value: string) => {
    setDraft((previous) => ({ ...previous, [field]: value }));
  };

  const exportCsv = () => {
    if (!run?.ok || !evaluation.input) return;
    const csv = buildImmuneCsv(evaluation.input, run.output.result, run.output.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = TOOL_073_CSV_FILENAME;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const strainLabel = (value: string) => {
    if (value === 'light-moderate') return String(t.strain_light);
    if (value === 'hard') return String(t.strain_hard);
    if (value === 'extreme-overreaching') return String(t.strain_extreme);
    return String(t.answer_unanswered);
  };

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-5xl px-4 py-8" data-r6-tool="tool-073">
      <nav className="mb-3 text-[11px] text-zinc-500">
        <span>{String(t.breadcrumb_home)}</span>
        <span className="mx-1">/</span>
        <span>{String(t.breadcrumb_smart_tools)}</span>
        <span className="mx-1">/</span>
        <span>{String(t.breadcrumb_category)}</span>
        <span className="mx-1">/</span>
        <span>{String(t.breadcrumb_tool)}</span>
      </nav>

      <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] text-zinc-500">
        <span className="rounded-full border border-zinc-300 px-2 py-0.5 dark:border-zinc-700">{String(t.tool_index)}</span>
        <span>{String(t.privacy_badge)}</span>
        <span>{String(t.status_label)}: <b>{state}</b></span>
        <span>{String(t.completed_entries)}: {evaluation.completeCount}/{String(t.entries_required)}</span>
      </div>

      <div className="mb-5 rounded border border-amber-300 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
        {String(t.disclaimer)}
      </div>

      <h1 className="text-2xl font-semibold tracking-tight">{String(t.title)}</h1>
      <p className="mt-1 max-w-3xl text-xs text-zinc-600 dark:text-zinc-400">{String(t.subtitle)}</p>
      <p className="mb-4 mt-1 text-[10px] text-zinc-500">{String(t.engine_note)}</p>

      <section data-r6-state-panel={state} className="mb-5 rounded border border-zinc-200 p-3 dark:border-zinc-800">
        <p className="text-sm font-semibold">{String(t['state_' + state.toLowerCase() + '_title'])}</p>
        <p className="mt-1 text-xs text-zinc-500">{String(t['state_' + state.toLowerCase() + '_body'])}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px]">
        <span data-r6-state={state} className="rounded bg-zinc-100 px-2 py-1 dark:bg-zinc-800">{state}</span>
        {state === 'PARTIAL' ? <span className="text-zinc-500">{String(t.state_partial_note)}</span> : null}
        {state === 'INVALID' ? <span className="text-red-500">{String(t.state_invalid_note)}</span> : null}
        {state === 'FULL' ? <span className="text-emerald-600">{String(t.state_full_note)}</span> : null}
        {state === 'DEGRADED' ? <span className="text-red-500">{String(t.state_degraded_note)}</span> : null}
        </div>
      </section>

      <section className="mb-6 rounded border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">{String(t.observations_title)}</h2>
        <p className="mb-3 text-[11px] text-zinc-500">{String(t.observations_help)}</p>
        {unitSystem === 'imperial' ? (
          <p data-r6-unit-note="metric-only" className="mb-3 rounded border border-zinc-300 p-2 text-[10px] text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
            {String(t.imperial_note)}
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          {TOOL_073_NUMBER_FIELDS.map((field) => (
            <NumericField
              key={field.fieldId}
              fieldId={field.fieldId}
              label={String(t[field.labelKey])}
              help={String(t[field.helpKey])}
              unit={String(t[field.unitKey])}
              min={field.min}
              max={field.max}
              optional={field.optional}
              value={draft[field.fieldId]}
              issue={issueFor(field.fieldId) ? String(t[ISSUE_KEY[issueFor(field.fieldId) as string]]) : undefined}
              t={t}
              onChange={(value) => update(field.fieldId, value)}
            />
          ))}
        </div>

        <fieldset data-r6-field="strain" className="mt-4 rounded border border-zinc-200 p-3 dark:border-zinc-800">
          <legend className="px-1 text-xs font-semibold">{String(t.field_strain)}</legend>
          <p className="mb-2 text-[10px] text-zinc-500">{String(t.help_strain)}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {TOOL_073_STRAIN_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                data-r6-value={option.value}
                aria-pressed={draft.strain === option.value}
                onClick={() => setDraft((previous) => ({ ...previous, strain: option.value }))}
                className={
                  'rounded border p-2 text-start text-[11px] ' +
                  (draft.strain === option.value
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900'
                    : 'border-zinc-300 dark:border-zinc-700')
                }
              >
                <span className="block font-semibold">{String(t[option.labelKey])}</span>
                <span className="mt-0.5 block text-[10px] opacity-70">{String(t[option.helpKey])}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {TOOL_073_BOOLEAN_FIELDS.map((field) => (
            <TriField
              key={field.fieldId}
              fieldId={field.fieldId}
              label={String(t[field.labelKey])}
              help={String(t[field.helpKey])}
              value={draft[field.fieldId]}
              t={t}
              onChange={(value) => setDraft((previous) => ({ ...previous, [field.fieldId]: value }))}
            />
          ))}
        </div>
      </section>

      {state === 'FULL' && result && evaluation.input ? (
        <section className="mb-6 rounded border border-zinc-200 p-4 dark:border-zinc-800">
          <h2 className="text-sm font-semibold">{String(t.record_title)}</h2>
          <p className="mb-3 text-[11px] text-zinc-500">{String(t.record_help)}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded border border-zinc-200 p-2 dark:border-zinc-800">
              <div className="text-[10px] text-zinc-500">{String(t.field_vitamin_d)}</div>
              <div data-r6-vitamin-d={result.vitamin_d_ng_ml === null ? 'NOT_PROVIDED' : String(result.vitamin_d_ng_ml)} className="text-sm font-semibold">{result.vitamin_d_ng_ml === null ? String(t.not_provided) : String(result.vitamin_d_ng_ml) + ' ng/mL'}</div>
            </div>
            <div className="rounded border border-zinc-200 p-2 dark:border-zinc-800">
              <div className="text-[10px] text-zinc-500">{String(t.field_sleep)}</div>
              <div data-r6-sleep={result.sleep_hours_average} className="text-sm font-semibold">{String(result.sleep_hours_average)} {String(t.unit_hours)}</div>
            </div>
            <div className="rounded border border-zinc-200 p-2 dark:border-zinc-800">
              <div className="text-[10px] text-zinc-500">{String(t.field_strain)}</div>
              <div data-r6-strain={result.training_strain_level} className="text-sm font-semibold">{strainLabel(result.training_strain_level)}</div>
            </div>
            <div className="rounded border border-zinc-200 p-2 dark:border-zinc-800">
              <div className="text-[10px] text-zinc-500">{String(t.field_infections)}</div>
              <div data-r6-infections={result.recurrent_upper_respiratory_infections ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.recurrent_upper_respiratory_infections, t)}</div>
            </div>
            <div className="rounded border border-zinc-200 p-2 dark:border-zinc-800">
              <div className="text-[10px] text-zinc-500">{String(t.field_zinc)}</div>
              <div data-r6-zinc={result.takes_zinc_vitamin_c ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.takes_zinc_vitamin_c, t)}</div>
            </div>
          </div>
          <p className="mt-3 text-[10px] text-zinc-500">{String(t.record_note)}</p>
        </section>
      ) : null}

      <section
        data-r6-score={result?.immune_resilience_score ?? 'NOT_AVAILABLE'}
        data-r6-band={result?.resilience_band ?? 'NOT_AVAILABLE'}
        data-r6-vitamin-d-context={result?.vitamin_d_context ?? 'NOT_AVAILABLE'}
        data-r6-priorities={result?.targeted_priorities ?? 'NOT_AVAILABLE'}
        data-r6-warnings={result?.warnings ?? 'NOT_AVAILABLE'}
        data-r6-clinical={result?.clinical_assessment ?? 'NOT_AVAILABLE'}
        data-r6-reference={result?.reference_range === null || !result ? 'NOT_AVAILABLE' : 'INVALID'}
        data-r6-confidence={result?.confidence === null || !result ? 'NOT_ASSESSED' : 'INVALID'}
        className="mb-6 rounded border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">{String(t.not_produced_title)}</h2>
        <p className="mb-3 text-[11px] text-zinc-500">{String(t.not_produced_help)}</p>
        <div className="overflow-x-auto">
          <table className="w-full text-start text-[11px]">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-1 text-start font-medium">{String(t.col_output)}</th>
                <th className="py-1 text-start font-medium">{String(t.col_status)}</th>
                <th className="py-1 text-start font-medium">{String(t.col_reason)}</th>
              </tr>
            </thead>
            <tbody>
              {N_A_FIELDS.map(([key, labelKey], index) => (
                <tr key={key} className="border-b border-zinc-100 last:border-0 dark:border-zinc-900">
                  <td className="py-1.5">{String(t[labelKey])}</td>
                  <td className="py-1.5 font-mono text-[10px] text-zinc-500">NOT_AVAILABLE</td>
                  <td className="py-1.5 text-[10px] text-zinc-500">{String(t[N_A_REASONS[index]])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-4 grid gap-2 text-[11px] sm:grid-cols-3">
          <div className="rounded border border-zinc-200 p-2 dark:border-zinc-800">
            <dt className="text-[10px] text-zinc-500">{String(t.reference_range)}</dt>
            <dd data-r6-reference-value="NOT_AVAILABLE" className="font-semibold">NOT_AVAILABLE</dd>
          </div>
          <div className="rounded border border-zinc-200 p-2 dark:border-zinc-800">
            <dt className="text-[10px] text-zinc-500">{String(t.confidence)}</dt>
            <dd data-r6-confidence-value="NOT_ASSESSED" className="font-semibold">NOT_ASSESSED</dd>
          </div>
          <div className="rounded border border-zinc-200 p-2 dark:border-zinc-800">
            <dt className="text-[10px] text-zinc-500">{String(t.data_quality)}</dt>
            <dd data-r6-quality-value="not_assessed" className="font-semibold">not_assessed</dd>
          </div>
        </dl>
      </section>

      <section className="mb-6 rounded border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">{String(t.safety_title)}</h2>
        <ul className="mt-2 list-disc space-y-1 ps-4 text-[11px] text-zinc-600 dark:text-zinc-400">
          {[1, 2, 3, 4, 5].map((n) => <li key={n}>{String(t['safety_' + n])}</li>)}
        </ul>
        <h3 className="mt-4 text-xs font-semibold">{String(t.limitations_title)}</h3>
        <ul className="mt-2 list-disc space-y-1 ps-4 text-[10px] text-zinc-500">
          {[1, 2, 3, 4, 5].map((n) => <li key={n}>{String(t['limits_' + n])}</li>)}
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

      {run?.ok ? <EngineOutputAudit output={run.output} locale={locale} /> : null}

      <Tool073Genius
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
