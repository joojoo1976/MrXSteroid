'use client';
/**
 * Tool #068 — Gynecomastia Tracker.
 * Descriptive self-report record. No staging, fibrosis grade, warning,
 * escalation, reference range, confidence, recommendation, persistence or AI.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import {
  TOOL_068_BOOLEAN_FIELDS,
  TOOL_068_CSV_FILENAME,
  TOOL_068_EMPTY_DRAFT,
  TOOL_068_MAX_DURATION,
  TOOL_068_MAX_LUMP,
  TOOL_068_MIN_DURATION,
  TOOL_068_MIN_LUMP,
  buildGynecomastiaCsv,
  evaluateGynecomastiaDraft,
  toTool068UiState,
  type Tool068Draft,
  type Tool068TriState,
} from '@/lib/tools/r6/tool-068-gynecomastia-tracker-contract';
import {
  runGynecomastiaTracker,
  type GynecomastiaBuildOptions,
} from '@/lib/tools/r6/tool-068-gynecomastia-tracker-pipeline';
import Tool068Genius from './tool-068-gynecomastia-tracker.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-068-gynecomastia-tracker.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const ISSUE_KEY: Record<string, string> = {
  invalid_number: 'error_number',
  invalid_integer: 'error_integer',
  too_many_decimals: 'error_decimals',
  out_of_range: 'error_range',
  lump_size_without_lump: 'error_lump_size_without_lump',
  schema_mismatch: 'error_schema',
};

const N_A_FIELDS = [
  ['tissue_stage', 'tissue_stage'],
  ['fibrosis_status', 'fibrosis_status'],
  ['clinical_assessment', 'clinical_assessment'],
  ['escalation', 'escalation'],
  ['clinical_warnings', 'clinical_warnings'],
  ['individual_prediction', 'individual_prediction'],
  ['recommendation', 'recommendation'],
  ['reference_range', 'reference_range'],
] as const;

function yesNoLabel(value: boolean, t: Record<string, unknown>): string {
  return value ? String(t.answer_yes) : String(t.answer_no);
}

function TriField({
  fieldId,
  label,
  help,
  value,
  issue,
  t,
  onChange,
}: {
  fieldId: string;
  label: string;
  help: string;
  value: Tool068TriState;
  issue?: string;
  t: Record<string, unknown>;
  onChange: (value: Tool068TriState) => void;
}) {
  const options: Array<[Tool068TriState, string]> = [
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
      {issue ? <p role="alert" className="mt-1 text-[10px] text-red-600">{issue}</p> : null}
    </fieldset>
  );
}

export default function Tool068GynecomastiaTracker() {
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool068Draft>(TOOL_068_EMPTY_DRAFT);

  const evaluation = useMemo(() => evaluateGynecomastiaDraft(draft), [draft]);
  const options = useMemo<GynecomastiaBuildOptions>(() => {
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
    () => (evaluation.input ? runGynecomastiaTracker(evaluation.input, options) : null),
    [evaluation.input, options],
  );
  const output = run?.ok ? run.output : null;
  const state = toTool068UiState(evaluation.state, Boolean(output));
  const result = output?.result ?? null;

  const issueFor = (fieldId: string) => {
    const issue = evaluation.issues.find((item) => item.field === fieldId);
    return issue ? String(t[ISSUE_KEY[issue.code] ?? 'error_schema']) : undefined;
  };
  const stateTitle = String(t['state_' + state.toLowerCase() + '_title']);
  const stateBody = String(t['state_' + state.toLowerCase() + '_body']);

  const setField = (field: keyof Tool068Draft, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  const canExport = Boolean(result && evaluation.input);
  const exportCsv = () => {
    if (!result || !evaluation.input) return;
    const csv = buildGynecomastiaCsv(evaluation.input, result, options.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = TOOL_068_CSV_FILENAME;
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
        <p className="mt-1 text-[10px] text-zinc-500">{String(t.complete_count)}: {evaluation.completeCount}/7</p>
      </section>

      <section aria-labelledby="tool-068-input-title" className="mb-4">
        <h2 id="tool-068-input-title" className="mb-2 text-sm font-semibold">{String(t.input_title)}</h2>
        <p className="mb-3 text-[11px] text-zinc-500">{String(t.input_body)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {TOOL_068_BOOLEAN_FIELDS.map((field) => (
            <TriField
              key={field.fieldId}
              fieldId={field.fieldId}
              label={String(t[field.labelKey])}
              help={String(t[field.helpKey])}
              value={draft[field.fieldId] as Tool068TriState}
              issue={issueFor(field.fieldId)}
              t={t}
              onChange={(value) => setField(field.fieldId, value)}
            />
          ))}

          <div className="rounded border border-zinc-200 p-3 dark:border-zinc-800">
            <label htmlFor="tool-068-duration" className="text-xs font-semibold">{String(t.field_duration)}</label>
            <p className="mb-2 text-[10px] text-zinc-500">{String(t.help_duration)}</p>
            <div className="flex items-center gap-2">
              <input
                id="tool-068-duration"
                type="text"
                inputMode="numeric"
                dir="ltr"
                data-r6-input="duration"
                value={draft.duration}
                onChange={(event) => setField('duration', event.target.value)}
                aria-invalid={Boolean(issueFor('duration'))}
                aria-describedby="tool-068-duration-help"
                placeholder={String(t.placeholder_duration)}
                className="w-full rounded border border-zinc-300 bg-transparent p-1.5 text-xs dark:border-zinc-700"
              />
              <span className="text-[10px] text-zinc-500">{String(t.unit_weeks)}</span>
            </div>
            <p id="tool-068-duration-help" className="mt-1 text-[10px] text-zinc-500">{String(t.range_duration)} {TOOL_068_MIN_DURATION}–{TOOL_068_MAX_DURATION}</p>
            {issueFor('duration') ? <p role="alert" className="mt-1 text-[10px] text-red-600">{issueFor('duration')}</p> : null}
          </div>

          <div className="rounded border border-zinc-200 p-3 dark:border-zinc-800">
            <label htmlFor="tool-068-lump-size" className="text-xs font-semibold">{String(t.field_lump_size)}</label>
            <p className="mb-2 text-[10px] text-zinc-500">{String(t.help_lump_size)}</p>
            <div className="flex items-center gap-2">
              <input
                id="tool-068-lump-size"
                type="text"
                inputMode="decimal"
                dir="ltr"
                data-r6-input="lumpSize"
                value={draft.lumpSize}
                onChange={(event) => setField('lumpSize', event.target.value)}
                aria-invalid={Boolean(issueFor('lumpSize'))}
                aria-describedby="tool-068-lump-size-help"
                placeholder={String(t.placeholder_lump_size)}
                className="w-full rounded border border-zinc-300 bg-transparent p-1.5 text-xs dark:border-zinc-700"
              />
              <span className="text-[10px] text-zinc-500">{String(t.unit_cm)}</span>
            </div>
            <p id="tool-068-lump-size-help" className="mt-1 text-[10px] text-zinc-500">{String(t.range_lump_size)} {TOOL_068_MIN_LUMP}–{TOOL_068_MAX_LUMP}</p>
            {issueFor('lumpSize') ? <p role="alert" className="mt-1 text-[10px] text-red-600">{issueFor('lumpSize')}</p> : null}
          </div>
        </div>
      </section>

      <section aria-labelledby="tool-068-result-title" className="mb-4">
        <h2 id="tool-068-result-title" className="mb-2 text-sm font-semibold">{String(t.result_title)}</h2>
        {result ? (
          <>
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.field_lump)}</p>
                <p data-r6-lump={result.has_palpable_lump ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.has_palpable_lump, t)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.result_lump_size)}</p>
                <p data-r6-size={result.lump_size_cm ?? 'NOT_PROVIDED'} className="text-sm font-semibold">{result.lump_size_cm === null ? String(t.not_provided) : result.lump_size_cm + ' ' + String(t.unit_cm)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.field_duration)}</p>
                <p data-r6-duration={result.duration_weeks} className="text-sm font-semibold">{result.duration_weeks} {String(t.unit_weeks)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.field_tenderness)}</p>
                <p data-r6-tenderness={result.has_tenderness_or_itching ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.has_tenderness_or_itching, t)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.field_visible)}</p>
                <p data-r6-visible={result.has_visible_enlargement ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.has_visible_enlargement, t)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.field_galactorrhea)}</p>
                <p data-r6-galactorrhea={result.reports_galactorrhea ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.reports_galactorrhea, t)}</p>
              </div>
              <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
                <p className="text-[10px] uppercase text-zinc-500">{String(t.field_prolactin)}</p>
                <p data-r6-prolactin={result.reports_known_prolactin_disorder ? 'yes' : 'no'} className="text-sm font-semibold">{yesNoLabel(result.reports_known_prolactin_disorder, t)}</p>
              </div>
            </div>
            <p className="mt-2 rounded border border-zinc-200 p-2 text-[11px] text-zinc-500 dark:border-zinc-800">{String(t.record_note)}</p>
          </>
        ) : (
          <p className="rounded border border-dashed border-zinc-300 p-3 text-xs text-zinc-500 dark:border-zinc-700">{String(t.no_result)}</p>
        )}
      </section>

      <section
        data-r6-stage={result?.tissue_stage ?? 'NOT_AVAILABLE'}
        data-r6-fibrosis={result?.fibrosis_status ?? 'NOT_AVAILABLE'}
        data-r6-clinical={result?.clinical_assessment ?? 'NOT_AVAILABLE'}
        data-r6-escalation={result?.escalation ?? 'NOT_AVAILABLE'}
        data-r6-warnings={result?.clinical_warnings ?? 'NOT_AVAILABLE'}
        data-r6-reference={result?.reference_range === null || !result ? 'NOT_AVAILABLE' : 'INVALID'}
        data-r6-confidence={result?.confidence === null || !result ? 'NOT_ASSESSED' : 'INVALID'}
        aria-labelledby="tool-068-na-title"
        className="mb-4"
      >
        <h2 id="tool-068-na-title" className="mb-2 text-sm font-semibold">{String(t.clinical_title)}</h2>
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
      </section>

      <section aria-labelledby="tool-068-safety-title" className="mb-4">
        <h2 id="tool-068-safety-title" className="mb-2 text-sm font-semibold">{String(t.safety_title)}</h2>
        <ul className="list-disc space-y-1 ps-5 text-xs text-zinc-600 dark:text-zinc-300">
          <li>{String(t.safety_1)}</li>
          <li>{String(t.safety_2)}</li>
          <li>{String(t.safety_3)}</li>
          <li>{String(t.safety_4)}</li>
          <li>{String(t.safety_5)}</li>
          <li>{String(t.safety_6)}</li>
        </ul>
      </section>

      <section aria-labelledby="tool-068-limits-title" className="mb-4">
        <h2 id="tool-068-limits-title" className="mb-2 text-sm font-semibold">{String(t.limits_title)}</h2>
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

      <Tool068Genius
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
