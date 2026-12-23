'use client';
/**
 * Tool #074 — Blood Pressure Tracker.
 * One adult reading. Strict entry, deterministic AHA/ACC category, MAP and
 * pulse pressure. No defaults, diagnosis, emergency rule, persistence,
 * history or AI.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import {
  TOOL_074_CSV_FILENAME,
  TOOL_074_EMPTY_DRAFT,
  TOOL_074_FIELD_CONTRACT,
  buildBloodPressureCsv,
  evaluateBloodPressureDraft,
  type Tool074Draft,
  type Tool074Issue,
} from '@/lib/tools/r6/tool-074-blood-pressure-tracker-contract';
import {
  runBloodPressureCalculator,
  type BloodPressureBuildOptions,
} from '@/lib/tools/r6/tool-074-blood-pressure-tracker-pipeline';
import type { BloodPressureCategory } from '@/lib/tools/schemas/tool-074-blood-pressure-tracker';
import Tool074Genius from './tool-074-blood-pressure-tracker.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-074-blood-pressure-tracker.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';
import { publishToolResult, type ToolResultFinding } from './r6/tool-result-store';

const ISSUE_KEY: Record<Tool074Issue | 'schema_mismatch', string> = {
  invalid_number: 'error_invalid_number',
  out_of_range: 'error_range',
  systolic_not_above_diastolic: 'error_relationship',
  schema_mismatch: 'error_schema',
};

const CATEGORY_KEY: Record<BloodPressureCategory, string> = {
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

const GUIDANCE_KEY: Record<BloodPressureCategory, string> = {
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
  value: string;
  issue?: string;
  onChange: (value: string) => void;
}) {
  const helpId = 'tool-074-' + fieldId + '-help';
  const errorId = 'tool-074-' + fieldId + '-error';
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
        maxLength={3}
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

export default function Tool074BloodPressureTracker() {
  const { locale } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool074Draft>(TOOL_074_EMPTY_DRAFT);
  const [exportError, setExportError] = useState<string | null>(null);

  const evaluation = useMemo(() => evaluateBloodPressureDraft(draft), [draft]);
  const run = useMemo(() => {
    if (!evaluation.input) return null;
    const now = new Date().toISOString();
    const options: BloodPressureBuildOptions = {
      calculatedAt: now,
      recordedAt: now,
      locale,
      unitSystem: 'metric',
      snapshotType: 'draft',
      timezone: 'UTC',
    };
    return runBloodPressureCalculator(evaluation.input, options);
  }, [evaluation.input, locale]);

  const output = run && run.ok ? run.output : null;
  const result = output?.result ?? null;
  const uiState = run && !run.ok ? 'DEGRADED' : evaluation.state;
  const issue = evaluation.issue
    ? String(t[ISSUE_KEY[evaluation.issue]])
    : run && !run.ok
      ? String(t[ISSUE_KEY.schema_mismatch])
      : null;
  const resultContext = useMemo<{ findings: ToolResultFinding[]; provenanceLine?: string }>(() => {
    if (!result) return { findings: [] };
    const copy = pickToolI18n(i18nJson, locale);
    const categoryKey = CATEGORY_KEY[result.category];
    const severity =
      result.category === 'severe-range' || result.category === 'stage-2-hypertension'
        ? 'important'
        : result.category === 'normal'
          ? 'info'
          : 'monitor';
    return {
      findings: [
        {
          code: 'BP_CATEGORY',
          labelAr: 'فئة ضغط الدم',
          labelEn: 'Blood pressure category',
          value: String(copy[categoryKey]) + ' (' + result.category + ')',
          severity,
        },
        {
          code: 'MAP',
          labelAr: 'متوسط الضغط الشرياني',
          labelEn: 'Mean arterial pressure',
          value: result.mean_arterial_pressure + ' mmHg',
          severity: 'info',
        },
        {
          code: 'PULSE_PRESSURE',
          labelAr: 'ضغط النبض',
          labelEn: 'Pulse pressure',
          value: result.pulse_pressure + ' mmHg',
          severity: 'info',
        },
        {
          code: 'FOLLOW_UP',
          labelAr: 'الحاجة إلى إعادة القياس',
          labelEn: 'Recheck needed',
          value: result.follow_up_needed
            ? locale === 'ar' ? 'نعم' : 'Yes'
            : locale === 'ar' ? 'لا' : 'No',
          severity: result.follow_up_needed ? 'important' : 'info',
        },
      ],
      provenanceLine:
        'AHA/ACC 2025 adult blood-pressure categories · deterministic engine · ' +
        (output?.calculatedAt ?? 'unknown'),
    };
  }, [result, output?.calculatedAt, locale]);

  useEffect(() => {
    publishToolResult('tool-074-blood-pressure-tracker', resultContext.findings, resultContext.provenanceLine);
    return () => {
      publishToolResult('tool-074-blood-pressure-tracker', []);
    };
  }, [resultContext]);

  const exportCsv = () => {
    if (!output || !evaluation.input) return;
    try {
      const csv = buildBloodPressureCsv(evaluation.input, {
        calculated_at: output.calculatedAt,
        category: output.result.category,
        mean_arterial_pressure: output.result.mean_arterial_pressure,
        pulse_pressure: output.result.pulse_pressure,
        follow_up_needed: output.result.follow_up_needed,
        claims_suppressed: output.result.claims_suppressed,
      });
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = TOOL_074_CSV_FILENAME;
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

  return (
    <section dir={isRtl ? 'rtl' : 'ltr'} className="space-y-5" data-r6-tool="074">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">{String(t.tool_name)}</h1>
        <p className="max-w-2xl text-xs text-zinc-500">{String(t.tool_subtitle)}</p>
        <p className="inline-block rounded border border-amber-300 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-700 dark:text-amber-300">
          {String(t.badge)}
        </p>
      </header>

      <section aria-label={String(t.aria_status)} className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
        <div className="grid gap-4 sm:grid-cols-2">
          {TOOL_074_FIELD_CONTRACT.map((field) => (
            <NumericField
              key={field.fieldId}
              fieldId={field.fieldId}
              label={String(t[field.labelKey])}
              help={String(t[field.helpKey])}
              unit={String(t.unit_mmhg)}
              min={field.min}
              max={field.max}
              value={draft[field.fieldId as keyof Tool074Draft]}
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
              <p className="text-[10px] uppercase text-zinc-500">{String(t.map_label)}</p>
              <p className="text-lg font-bold" data-r6-map>{result.mean_arterial_pressure} mmHg</p>
              <p className="text-[10px] text-zinc-500">{String(t.map_help)}</p>
            </div>
            <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
              <p className="text-[10px] uppercase text-zinc-500">{String(t.pulse_pressure_label)}</p>
              <p className="text-lg font-bold" data-r6-pp>{result.pulse_pressure} mmHg</p>
              <p className="text-[10px] text-zinc-500">{String(t.pp_help)}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
            <h2 className="mb-1 text-sm font-semibold">{String(t.guidance_title)}</h2>
            <p data-r6-guidance={result.category} className="text-xs leading-relaxed">{String(t[GUIDANCE_KEY[result.category]])}</p>
          </div>

          <dl className="grid gap-2 sm:grid-cols-3">
            {[
              ['diagnosis', 'diagnosis_label', 'reason_diagnosis'],
              ['clinical_assessment', 'clinical_label', 'reason_clinical'],
              ['emergency_determination', 'emergency_label', 'reason_emergency'],
            ].map(([code, labelKey, reasonKey]) => (
              <div key={code} data-r6-na={code} data-r6-value="NOT_AVAILABLE" className="rounded border border-zinc-300 p-2 dark:border-zinc-700">
                <dt className="text-[10px] uppercase text-zinc-500">{String(t[labelKey])}</dt>
                <dd className="text-xs font-semibold">{String(t.not_available)}</dd>
                <dd className="mt-1 text-[10px] text-zinc-500">{String(t[reasonKey])}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-3 text-[10px] text-zinc-500">
            <span>{String(t.confidence_label)}: {String(t.confidence_na)}</span>
            <span>{String(t.reference_label)}: NOT_AVAILABLE</span>
            <button type="button" onClick={exportCsv} data-r6-action="export" className="rounded border border-zinc-300 px-2 py-1 text-[10px] dark:border-zinc-700">
              {String(t.export_button)}
            </button>
          </div>
          <p className="text-[10px] text-zinc-500">{String(t.export_note)}</p>
        </section>
      ) : null}

      <p className="text-[10px] leading-relaxed text-zinc-500">{String(t.disclaimer)}</p>
      <div className="text-[10px]">
        <a
          href="https://www.heart.org/en/health-topics/high-blood-pressure"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {String(t.source_label)}
        </a>
        <p className="mt-1 text-zinc-500">{String(t.source_note)}</p>
      </div>

      {output ? <EngineOutputAudit output={output} locale={locale} /> : null}

      <Tool074Genius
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