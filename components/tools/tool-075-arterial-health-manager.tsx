'use client';
/**
 * Tool #075 — Arterial Health Manager.
 * One adult BP/lipid record. Strict entry, deterministic arithmetic, AHA/ACC
 * reference category, explicit N/A. No defaults, score, stiffness measurement,
 * diagnosis, emergency determination, persistence, history or AI.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import {
  TOOL_075_CSV_FILENAME,
  TOOL_075_CROSS_TOOL_LINKS,
  TOOL_075_EMPTY_DRAFT,
  TOOL_075_FIELD_CONTRACT,
  buildArterialHealthCsv,
  evaluateArterialDraft,
  type Tool075Draft,
  type Tool075Issue,
} from '@/lib/tools/r6/tool-075-arterial-health-manager-contract';
import {
  runArterialHealthCalculator,
  type ArterialHealthBuildOptions,
} from '@/lib/tools/r6/tool-075-arterial-health-manager-pipeline';
import { toHierarchicalHref } from '@/lib/tools/categories';
import type { ArterialHealthCategory } from '@/lib/tools/schemas/tool-075-arterial-health-manager';
import Tool075Genius from './tool-075-arterial-health-manager.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-075-arterial-health-manager.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const ISSUE_KEY: Record<Tool075Issue | 'schema_mismatch', string> = {
  invalid_number: 'error_invalid_number',
  out_of_range: 'error_range',
  systolic_not_above_diastolic: 'error_relationship',
  schema_mismatch: 'error_schema',
};

const CATEGORY_KEY: Record<ArterialHealthCategory, string> = {
  normal: 'category_normal',
  elevated: 'category_elevated',
  'stage-1-hypertension': 'category_stage_1',
  'stage-2-hypertension': 'category_stage_2',
  'severe-range': 'category_severe_range',
};

const STATE_KEY: Record<string, string> = {
  EMPTY: 'state_empty',
  PARTIAL: 'state_partial',
  INVALID: 'state_invalid',
  FULL: 'state_full',
  DEGRADED: 'state_degraded',
};

const GUIDANCE_KEY: Record<ArterialHealthCategory, string> = {
  normal: 'guidance_normal',
  elevated: 'guidance_elevated',
  'stage-1-hypertension': 'guidance_stage_1',
  'stage-2-hypertension': 'guidance_stage_2',
  'severe-range': 'guidance_severe',
};

function NumericField({
  fieldId,
  label,
  help,
  unit,
  min,
  max,
  maxLength,
  value,
  issue,
  onChange,
}: {
  fieldId: string;
  label: string;
  help: string;
  unit: string;
  min: number;
  max: number;
  maxLength: number;
  value: string;
  issue?: string;
  onChange: (value: string) => void;
}) {
  const helpId = 'tool-075-' + fieldId + '-help';
  const errorId = 'tool-075-' + fieldId + '-error';
  return (
    <div>
      <label htmlFor={fieldId} className="mb-1 block text-xs font-semibold">
        {label}
        <span className="ms-1 text-[10px] font-normal text-zinc-500">{unit}</span>
      </label>
      <p id={helpId} className="mb-1 text-[10px] text-zinc-500">{help}</p>
      <input
        id={fieldId}
        data-r6-field={fieldId}
        data-r6-input={fieldId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={maxLength}
        value={value}
        minLength={0}
        aria-describedby={issue ? helpId + ' ' + errorId : helpId}
        aria-invalid={issue ? true : undefined}
        placeholder={min + '–' + max}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
      />
      {issue ? <p id={errorId} role="alert" className="mt-1 text-[10px] text-red-600 dark:text-red-400">{issue}</p> : null}
    </div>
  );
}

export default function Tool075ArterialHealthManager() {
  const { locale } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool075Draft>(TOOL_075_EMPTY_DRAFT);
  const [exportError, setExportError] = useState<string | null>(null);

  const evaluation = useMemo(() => evaluateArterialDraft(draft), [draft]);
  const run = useMemo(() => {
    if (!evaluation.input) return null;
    const now = new Date().toISOString();
    const options: ArterialHealthBuildOptions = {
      calculatedAt: now,
      recordedAt: now,
      locale,
      unitSystem: 'metric',
      snapshotType: 'draft',
      timezone: 'UTC',
    };
    return runArterialHealthCalculator(evaluation.input, options);
  }, [evaluation.input, locale]);

  const output = run && run.ok ? run.output : null;
  const result = output?.result ?? null;
  const uiState = run && !run.ok ? 'DEGRADED' : evaluation.state;
  const issue = evaluation.issue
    ? String(t[ISSUE_KEY[evaluation.issue]])
    : run && !run.ok
      ? String(t[ISSUE_KEY.schema_mismatch])
      : null;

  const exportCsv = () => {
    if (!output || !evaluation.input) return;
    try {
      const csv = buildArterialHealthCsv(evaluation.input, {
        calculated_at: output.calculatedAt,
        category: output.result.category,
        mean_arterial_pressure: output.result.mean_arterial_pressure,
        pulse_pressure: output.result.pulse_pressure,
        tc_to_hdl_ratio: output.result.tc_to_hdl_ratio,
        tg_to_hdl_ratio: output.result.tg_to_hdl_ratio,
        follow_up_needed: output.result.follow_up_needed,
        claims_suppressed: output.result.claims_suppressed,
      });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = TOOL_075_CSV_FILENAME;
      anchor.rel = 'noopener';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      setExportError(null);
    } catch {
      setExportError(String(t.export_error));
    }
  };

  const naPanels = [
    ['arterial_risk_score', 'risk_label', 'risk_reason'],
    ['stiffness_risk_band', 'stiffness_label', 'stiffness_reason'],
    ['lipid_interpretation', 'lipid_interpretation_label', 'lipid_reason'],
    ['diagnosis', 'diagnosis_label', 'reason_diagnosis'],
    ['clinical_assessment', 'clinical_label', 'reason_clinical'],
    ['emergency_determination', 'emergency_label', 'reason_emergency'],
  ] as const;

  return (
    <section dir={isRtl ? 'rtl' : 'ltr'} className="space-y-5" data-r6-tool="075">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">{String(t.tool_name)}</h1>
        <p className="max-w-2xl text-xs text-zinc-500">{String(t.tool_subtitle)}</p>
        <p className="inline-block rounded border border-amber-300 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-700 dark:text-amber-300">
          {String(t.badge)}
        </p>
      </header>

      <section aria-label={String(t.required_title)} className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
        <h2 className="mb-2 text-sm font-semibold">{String(t.required_title)}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {TOOL_075_FIELD_CONTRACT.slice(0, 2).map((field) => (
            <NumericField
              key={field.fieldId}
              fieldId={field.fieldId}
              label={String(t[field.labelKey])}
              help={String(t[field.helpKey])}
              unit={String(t.unit_mmhg)}
              min={field.min}
              max={field.max}
              maxLength={field.maxLength}
              value={draft[field.fieldId as keyof Tool075Draft] as string}
              issue={evaluation.issueField === field.fieldId && issue ? issue : undefined}
              onChange={(value) => setDraft((current) => ({ ...current, [field.fieldId]: value }))}
            />
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
        <h2 className="mb-2 text-sm font-semibold">{String(t.optional_context_title)}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumericField
            fieldId="age"
            label={String(t.field_age)}
            help={String(t.help_age)}
            unit={String(t.unit_years)}
            min={20}
            max={90}
            maxLength={2}
            value={draft.age}
            issue={evaluation.issueField === 'age' && issue ? issue : undefined}
            onChange={(value) => setDraft((current) => ({ ...current, age: value }))}
          />
          <div>
            <label htmlFor="tool-075-smoker" className="mb-1 block text-xs font-semibold">{String(t.field_smoker)}</label>
            <p id="tool-075-smoker-help" className="mb-1 text-[10px] text-zinc-500">{String(t.help_smoker)}</p>
            <select
              id="tool-075-smoker"
              data-r6-field="smoker"
              data-r6-input="smoker"
              value={draft.smoker}
              aria-describedby="tool-075-smoker-help"
              onChange={(event) => setDraft((current) => ({ ...current, smoker: event.target.value as Tool075Draft['smoker'] }))}
              className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
            >
              <option value="">{String(t.smoker_unset)}</option>
              <option value="yes">{String(t.smoker_yes)}</option>
              <option value="no">{String(t.smoker_no)}</option>
            </select>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
        <h2 className="mb-2 text-sm font-semibold">{String(t.optional_lipids_title)}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {TOOL_075_FIELD_CONTRACT.slice(3).map((field) => (
            <NumericField
              key={field.fieldId}
              fieldId={field.fieldId}
              label={String(t[field.labelKey])}
              help={String(t[field.helpKey])}
              unit={String(t.unit_mgdl)}
              min={field.min}
              max={field.max}
              maxLength={field.maxLength}
              value={draft[field.fieldId as keyof Tool075Draft] as string}
              issue={evaluation.issueField === field.fieldId && issue ? issue : undefined}
              onChange={(value) => setDraft((current) => ({ ...current, [field.fieldId]: value }))}
            />
          ))}
        </div>
        <p data-r6-state={uiState} className="mt-3 text-[11px] text-zinc-500" aria-live="polite">
          {String(t.state_label)}: {String(t[STATE_KEY[uiState] ?? 'state_degraded'])}
        </p>
        {issue && !evaluation.issueField && uiState === 'INVALID' ? (
          <p role="alert" className="mt-1 text-[11px] text-red-600 dark:text-red-400">{issue}</p>
        ) : null}
        {exportError ? <p role="alert" className="mt-1 text-[11px] text-red-600">{exportError}</p> : null}
      </section>

      {result ? (
        <section data-r6-result="full" className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
              <p className="text-[10px] uppercase text-zinc-500">{String(t.category_label)}</p>
              <p data-r6-category={result.category} className="text-lg font-bold">{String(t[CATEGORY_KEY[result.category]])}</p>
              <p className="text-[10px] text-zinc-500">{result.category}</p>
            </div>
            <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
              <p className="text-[10px] uppercase text-zinc-500">{String(t.pp_label)}</p>
              <p className="text-lg font-bold" data-r6-pp>{result.pulse_pressure} mmHg</p>
              <p className="text-[10px] text-zinc-500">{String(t.pp_help)}</p>
            </div>
            <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
              <p className="text-[10px] uppercase text-zinc-500">{String(t.map_label)}</p>
              <p className="text-lg font-bold" data-r6-map>{result.mean_arterial_pressure} mmHg</p>
              <p className="text-[10px] text-zinc-500">{String(t.map_help)}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
            <h2 className="mb-2 text-sm font-semibold">{String(t.ratio_title)}</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              <p data-r6-ratio="tc_hdl" className="text-xs">
                {String(t.tc_hdl_label)}: <strong>{result.tc_to_hdl_ratio === null ? String(t.ratio_not_available) : result.tc_to_hdl_ratio}</strong>
              </p>
              <p data-r6-ratio="tg_hdl" className="text-xs">
                {String(t.tg_hdl_label)}: <strong>{result.tg_to_hdl_ratio === null ? String(t.ratio_not_available) : result.tg_to_hdl_ratio}</strong>
              </p>
            </div>
            <p className="mt-1 text-[10px] text-zinc-500">{String(t.ratio_help)}</p>
          </div>

          <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
            <h2 className="mb-1 text-sm font-semibold">{String(t.context_title)}</h2>
            <p className="text-xs" data-r6-context>
              {String(t.context_age)}: {result.age === null ? String(t.context_not_provided) : result.age + ' ' + String(t.unit_years)}
              {' · '}
              {String(t.context_smoking)}: {result.smoker === null ? String(t.context_not_provided) : result.smoker ? String(t.smoker_yes) : String(t.smoker_no)}
            </p>
            <p className="mt-1 text-[10px] text-zinc-500">{String(t.genius_unscored)}</p>
          </div>

          <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
            <h2 className="mb-1 text-sm font-semibold">{String(t.guidance_title)}</h2>
            <p data-r6-guidance={result.category} className="text-xs leading-relaxed">{String(t[GUIDANCE_KEY[result.category]])}</p>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold">{String(t.na_title)}</h2>
            <dl className="grid gap-2 sm:grid-cols-3">
              {naPanels.map(([code, labelKey, reasonKey]) => (
                <div key={code} data-r6-na={code} data-r6-value="NOT_AVAILABLE" className="rounded border border-zinc-300 p-2 dark:border-zinc-700">
                  <dt className="text-[10px] uppercase text-zinc-500">{String(t[labelKey])}</dt>
                  <dd className="text-xs font-semibold">{String(t.not_available)}</dd>
                  <dd className="mt-1 text-[10px] text-zinc-500">{String(t[reasonKey])}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
            <h2 className="mb-1 text-sm font-semibold">{String(t.limitations_title)}</h2>
            <ul className="list-disc space-y-1 ps-5 text-[10px] leading-relaxed text-zinc-600 dark:text-zinc-400">
              {[t.limit_1, t.limit_2, t.limit_3, t.limit_4, t.limit_5].map((item, index) => (
                <li key={index}>{String(item)}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[10px] text-zinc-500">
            <span>{String(t.confidence_label)}: {String(t.confidence_na)}</span>
            <span>{String(t.reference_label)}: NOT_AVAILABLE</span>
            <button type="button" onClick={exportCsv} data-r6-action="export" className="rounded border border-zinc-300 px-2 py-1 text-[10px] dark:border-zinc-700">
              {String(t.export_button)}
            </button>
          </div>
          <p className="text-[10px] text-zinc-500">{String(t.export_note)}</p>

          <nav aria-label={String(t.cross_title)} className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
            <h2 className="mb-1 text-sm font-semibold">{String(t.cross_title)}</h2>
            <ul className="space-y-1 text-[10px]">
              {TOOL_075_CROSS_TOOL_LINKS.map((link) => (
                <li key={link.targetSlug}>
                  <a className="underline" href={toHierarchicalHref(link.targetSlug) ?? '/smarttools'}>
                    {String(t[link.labelKey])}
                  </a>
                  {' — '}
                  {String(t[link.reasonKey])}
                </li>
              ))}
            </ul>
          </nav>
        </section>
      ) : null}

      <p className="text-[10px] leading-relaxed text-zinc-500">{String(t.disclaimer)}</p>
      <div className="text-[10px]">
        <a
          href="https://professional.heart.org/en/science-news/2025-high-blood-pressure-guideline/top-things-to-know"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {String(t.source_label)}
        </a>
        <p className="mt-1 text-zinc-500">{String(t.source_note)}</p>
      </div>

      {output ? <EngineOutputAudit output={output} locale={locale} /> : null}

      <Tool075Genius
        result={result}
        state={uiState}
        completeCount={evaluation.completeCount}
        t={t}
        isRtl={isRtl}
        canExport={Boolean(output)}
        onExport={exportCsv}
      />
    </section>
  );
}
