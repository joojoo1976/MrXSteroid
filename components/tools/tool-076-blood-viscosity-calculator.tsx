'use client';
/**
 * Tool #076 — Blood Viscosity Calculator.
 * A descriptive blood-rheology observation record, not a viscosity calculator.
 * No defaults, calculated cP, score, bands, confidence, reference range,
 * persistence, dashboard write, external request or AI health-data transfer.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import {
  TOOL_076_CSV_FILENAME,
  TOOL_076_CROSS_TOOL_LINKS,
  TOOL_076_EMPTY_DRAFT,
  TOOL_076_FIELD_CONTRACT,
  buildBloodViscosityCsv,
  evaluateBloodRheologyDraft,
  type Tool076Draft,
  type Tool076Field,
  type Tool076IssueCode,
} from '@/lib/tools/r6/tool-076-blood-viscosity-calculator-contract';
import { runBloodViscosityCalculator } from '@/lib/tools/r6/tool-076-blood-viscosity-calculator-pipeline';
import { toHierarchicalHref } from '@/lib/tools/categories';
import Tool076Genius from './tool-076-blood-viscosity-calculator.genius';
import i18nJson from '@/i18n/tool-076-blood-viscosity-calculator.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const ISSUE_KEY: Record<Tool076IssueCode, string> = {
  invalid_number: 'error_invalid_number',
  out_of_range: 'error_range',
  incomplete_measurement: 'error_incomplete_measurement',
  invalid_date: 'error_invalid_date',
  schema_mismatch: 'error_schema',
};

const STATE_KEY: Record<string, string> = {
  EMPTY: 'state_empty',
  PARTIAL: 'state_partial',
  INVALID: 'state_invalid',
  FULL: 'state_full',
  DEGRADED: 'state_degraded',
};

const HYDRATION_KEY: Record<string, string> = {
  dehydrated: 'hydration_dehydrated',
  adequate: 'hydration_adequate',
  well_hydrated: 'hydration_well_hydrated',
  unknown: 'hydration_unknown',
};

const ANDROGEN_KEY: Record<string, string> = {
  yes: 'androgen_yes',
  no: 'androgen_no',
  unknown: 'androgen_unknown',
};

const SPECIMEN_KEY: Record<string, string> = {
  whole_blood: 'specimen_whole_blood',
  plasma: 'specimen_plasma',
  serum: 'specimen_serum',
};

const UNIT_KEY: Record<string, string> = {
  cP: 'unit_cp',
  mPa_s: 'unit_mpa_s',
};

function NumericField({
  field,
  labelKey,
  helpKey,
  unit,
  min,
  max,
  maxLength,
  optional,
  value,
  issue,
  t,
  onChange,
}: {
  field: Tool076Field;
  labelKey: string;
  helpKey: string;
  unit: string;
  min: number;
  max: number;
  maxLength: number;
  optional: boolean;
  value: string;
  issue?: string;
  t: Record<string, unknown>;
  onChange: (value: string) => void;
}) {
  const fieldId = 'tool-076-' + field;
  const helpId = fieldId + '-help';
  const errorId = fieldId + '-error';
  return (
    <div>
      <label htmlFor={fieldId} className="mb-1 block text-xs font-semibold">
        {String(t[labelKey])}
        {optional ? <span className="ms-1 text-[10px] font-normal text-zinc-500">({String(t.optional)})</span> : null}
        <span className="ms-1 text-[10px] font-normal text-zinc-500">{unit}</span>
      </label>
      <p id={helpId} className="mb-1 text-[10px] text-zinc-500">{String(t[helpKey])}</p>
      <input
        id={fieldId}
        data-r6-field={field}
        data-r6-input={field}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={maxLength}
        value={value}
        aria-describedby={issue ? helpId + ' ' + errorId : helpId}
        aria-invalid={issue ? true : undefined}
        placeholder={min + '–' + max}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
      />
      {issue ? <p id={errorId} className="mt-1 text-[10px] text-red-600 dark:text-red-400">{issue}</p> : null}
    </div>
  );
}

export default function Tool076BloodViscosityCalculator() {
  const { locale } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale) as Record<string, unknown>;
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool076Draft>(TOOL_076_EMPTY_DRAFT);
  const [exportError, setExportError] = useState<string | null>(null);

  const evaluation = useMemo(() => evaluateBloodRheologyDraft(draft), [draft]);
  const run = useMemo(() => {
    if (!evaluation.input) return null;
    const now = new Date().toISOString();
    return runBloodViscosityCalculator(evaluation.input, {
      calculatedAt: now,
      recordedAt: now,
      locale,
      unitSystem: 'metric',
      snapshotType: 'draft',
      timezone: 'UTC',
    });
  }, [evaluation.input, locale]);
  const result = run?.ok ? run.output.result : null;
  const state = run && !run.ok ? 'DEGRADED' : evaluation.state;

  const update = <K extends keyof Tool076Draft>(key: K, value: Tool076Draft[K]) => {
    setExportError(null);
    setDraft((previous) => ({ ...previous, [key]: value }));
  };

  const issueFor = (field: Tool076Field): string | undefined => {
    const issue = evaluation.issues.find((item) => item.field === field);
    return issue ? String(t[ISSUE_KEY[issue.code]]) : undefined;
  };

  const exportCsv = () => {
    if (!run?.ok || !evaluation.input) return;
    try {
      const csv = buildBloodViscosityCsv(evaluation.input, run.output.result, run.output.calculatedAt);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = TOOL_076_CSV_FILENAME;
      link.click();
      URL.revokeObjectURL(url);
      setExportError(null);
    } catch {
      setExportError(String(t.export_error));
    }
  };

  const naItems = [
    ['estimated_viscosity_cp', t.na_estimated],
    ['relative_viscosity_score', t.na_score],
    ['viscosity_band', t.na_band],
    ['thrombotic_risk', t.na_thrombotic],
    ['hyperviscosity_probability', t.na_hyperviscosity],
    ['clinical_severity', t.na_severity],
  ] as const;

  return (
    <section
      aria-label={String(t.aria_title)}
      dir={isRtl ? 'rtl' : 'ltr'}
      data-r6-state={state}
      className="space-y-5"
    >
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">{String(t.title)}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{String(t.subtitle)}</p>
        <p className="text-xs text-zinc-500" data-r6-state-label>
          {String(t.state_label)}: <strong data-r6-state-value>{String(t[STATE_KEY[state]])}</strong>
          {' · '}{evaluation.completeCount}/{evaluation.totalCount}
        </p>
      </header>

      <div className="rounded-lg border border-amber-300 bg-amber-50/60 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/20 dark:text-amber-100">
        {String(t.disclaimer)}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <NumericField
          field="hematocrit"
          labelKey="field_hematocrit"
          helpKey="help_hematocrit"
          unit={String(t.unit_percent)}
          min={TOOL_076_FIELD_CONTRACT[0].min}
          max={TOOL_076_FIELD_CONTRACT[0].max}
          maxLength={TOOL_076_FIELD_CONTRACT[0].maxLength}
          optional={false}
          value={draft.hematocrit}
          issue={issueFor('hematocrit')}
          t={t}
          onChange={(value) => update('hematocrit', value)}
        />
        <NumericField
          field="totalProtein"
          labelKey="field_total_protein"
          helpKey="help_total_protein"
          unit={String(t.unit_g_dl)}
          min={TOOL_076_FIELD_CONTRACT[1].min}
          max={TOOL_076_FIELD_CONTRACT[1].max}
          maxLength={TOOL_076_FIELD_CONTRACT[1].maxLength}
          optional
          value={draft.totalProtein}
          issue={issueFor('totalProtein')}
          t={t}
          onChange={(value) => update('totalProtein', value)}
        />
        <div>
          <label htmlFor="tool-076-hydration" className="mb-1 block text-xs font-semibold">
            {String(t.field_hydration)} <span className="ms-1 text-[10px] font-normal text-zinc-500">({String(t.optional)})</span>
          </label>
          <p className="mb-1 text-[10px] text-zinc-500">{String(t.help_hydration)}</p>
          <select
            id="tool-076-hydration"
            data-r6-field="hydration"
            data-r6-input="hydration"
            value={draft.hydration}
            onChange={(event) => update('hydration', event.target.value as Tool076Draft['hydration'])}
            className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
          >
            <option value="">{String(t.option_select)}</option>
            {Object.entries(HYDRATION_KEY).map(([value, key]) => (
              <option key={value} value={value}>{String(t[key])}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tool-076-androgen" className="mb-1 block text-xs font-semibold">
            {String(t.field_androgen)} <span className="ms-1 text-[10px] font-normal text-zinc-500">({String(t.optional)})</span>
          </label>
          <p className="mb-1 text-[10px] text-zinc-500">{String(t.help_androgen)}</p>
          <select
            id="tool-076-androgen"
            data-r6-field="androgen"
            data-r6-input="androgen"
            value={draft.androgen}
            onChange={(event) => update('androgen', event.target.value as Tool076Draft['androgen'])}
            className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
          >
            <option value="">{String(t.option_select)}</option>
            {Object.entries(ANDROGEN_KEY).map(([value, key]) => (
              <option key={value} value={value}>{String(t[key])}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="space-y-3 rounded-lg border border-zinc-300 p-3 dark:border-zinc-700">
        <legend className="px-1 text-sm font-semibold">{String(t.measurement_title)}</legend>
        <p className="text-xs text-zinc-500">{String(t.measurement_intro)}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <NumericField
            field="measuredValue"
            labelKey="field_measured_value"
            helpKey="help_measured_value"
            unit={String(t.unit_viscosity)}
            min={TOOL_076_FIELD_CONTRACT[2].min}
            max={TOOL_076_FIELD_CONTRACT[2].max}
            maxLength={TOOL_076_FIELD_CONTRACT[2].maxLength}
            optional
            value={draft.measuredValue}
            issue={issueFor('measuredValue')}
            t={t}
            onChange={(value) => update('measuredValue', value)}
          />
          <div>
            <label htmlFor="tool-076-unit" className="mb-1 block text-xs font-semibold">{String(t.field_measured_unit)}</label>
            <select
              id="tool-076-unit"
              data-r6-field="measuredUnit"
              value={draft.measuredUnit}
              onChange={(event) => update('measuredUnit', event.target.value as Tool076Draft['measuredUnit'])}
              className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
            >
              <option value="">{String(t.option_select)}</option>
              <option value="cP">{String(t.unit_cp)}</option>
              <option value="mPa_s">{String(t.unit_mpa_s)}</option>
            </select>
          </div>
          <div>
            <label htmlFor="tool-076-specimen" className="mb-1 block text-xs font-semibold">{String(t.field_specimen)}</label>
            <select
              id="tool-076-specimen"
              data-r6-field="specimen"
              value={draft.specimen}
              onChange={(event) => update('specimen', event.target.value as Tool076Draft['specimen'])}
              className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
            >
              <option value="">{String(t.option_select)}</option>
              {Object.entries(SPECIMEN_KEY).map(([value, key]) => (
                <option key={value} value={value}>{String(t[key])}</option>
              ))}
            </select>
          </div>
          <NumericField
            field="shear"
            labelKey="field_shear"
            helpKey="help_shear"
            unit={String(t.unit_shear)}
            min={TOOL_076_FIELD_CONTRACT[3].min}
            max={TOOL_076_FIELD_CONTRACT[3].max}
            maxLength={TOOL_076_FIELD_CONTRACT[3].maxLength}
            optional
            value={draft.shear}
            issue={issueFor('shear')}
            t={t}
            onChange={(value) => update('shear', value)}
          />
          <div>
            <label htmlFor="tool-076-method" className="mb-1 block text-xs font-semibold">{String(t.field_method)} <span className="ms-1 text-[10px] font-normal text-zinc-500">({String(t.optional)})</span></label>
            <input
              id="tool-076-method"
              data-r6-field="method"
              type="text"
              autoComplete="off"
              maxLength={120}
              value={draft.method}
              onChange={(event) => update('method', event.target.value)}
              className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
            />
          </div>
          <NumericField
            field="temperature"
            labelKey="field_temperature"
            helpKey="help_temperature"
            unit={String(t.unit_celsius)}
            min={TOOL_076_FIELD_CONTRACT[4].min}
            max={TOOL_076_FIELD_CONTRACT[4].max}
            maxLength={TOOL_076_FIELD_CONTRACT[4].maxLength}
            optional
            value={draft.temperature}
            issue={issueFor('temperature')}
            t={t}
            onChange={(value) => update('temperature', value)}
          />
          <div>
            <label htmlFor="tool-076-measured-on" className="mb-1 block text-xs font-semibold">{String(t.field_measured_on)} <span className="ms-1 text-[10px] font-normal text-zinc-500">({String(t.optional)})</span></label>
            <input
              id="tool-076-measured-on"
              data-r6-field="measuredOn"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              placeholder="YYYY-MM-DD"
              value={draft.measuredOn}
              onChange={(event) => update('measuredOn', event.target.value)}
              aria-invalid={issueFor('measuredOn') ? true : undefined}
              className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
            />
            {issueFor('measuredOn') ? <p className="mt-1 text-[10px] text-red-600 dark:text-red-400">{issueFor('measuredOn')}</p> : null}
          </div>
          <div>
            <label htmlFor="tool-076-source" className="mb-1 block text-xs font-semibold">{String(t.field_source)} <span className="ms-1 text-[10px] font-normal text-zinc-500">({String(t.optional)})</span></label>
            <input
              id="tool-076-source"
              data-r6-field="source"
              type="text"
              autoComplete="off"
              maxLength={120}
              value={draft.source}
              onChange={(event) => update('source', event.target.value)}
              className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-sm dark:border-zinc-700"
            />
          </div>
        </div>
      </fieldset>

      {evaluation.issues.length > 0 ? (
        <div role="alert" className="rounded border border-red-300 p-3 text-xs text-red-700 dark:border-red-800 dark:text-red-300">
          <p className="font-semibold">{String(t.invalid_heading)}</p>
          <ul className="mt-1 list-inside list-disc">
            {evaluation.issues.map((issue) => (
              <li key={issue.field + '-' + issue.code} data-r6-issue={issue.field}>
                {String(t[ISSUE_KEY[issue.code]])}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {run && !run.ok ? (
        <div role="alert" className="rounded border border-amber-300 p-3 text-xs text-amber-800 dark:border-amber-800 dark:text-amber-200">
          {String(t.pipeline_error)}
        </div>
      ) : null}

      {result && run?.ok ? (
        <div data-r6-result="full" className="space-y-4">
          <div className="rounded-lg border border-zinc-300 p-4 dark:border-zinc-700">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">{String(t.primary_observation)}</p>
            <p className="mt-1 text-2xl font-semibold" data-r6-hematocrit>{result.hematocrit_pct} %</p>
            <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-zinc-500">{String(t.echo_total_protein)}</dt>
                <dd data-r6-total-protein>{result.total_protein_g_dl === null ? String(t.not_provided) : result.total_protein_g_dl + ' g/dL'}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">{String(t.echo_hydration)}</dt>
                <dd data-r6-hydration>{result.hydration_status === null ? String(t.not_provided) : String(t[HYDRATION_KEY[result.hydration_status]])}</dd>
              </div>
              <div>
                <dt className="text-zinc-500">{String(t.echo_androgen)}</dt>
                <dd data-r6-androgen>{result.androgen_exposure === null ? String(t.not_provided) : String(t[ANDROGEN_KEY[result.androgen_exposure]])}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-zinc-300 p-4 dark:border-zinc-700" data-r6-measured>
            <h2 className="text-sm font-semibold">{String(t.measured_title)}</h2>
            {result.measured_viscosity ? (
              <>
                <p className="mt-1 text-xl font-semibold">
                  {result.measured_viscosity.value} {String(t[UNIT_KEY[result.measured_viscosity.unit]])}
                  <span className="ms-2 text-xs font-normal text-zinc-500">({String(t[SPECIMEN_KEY[result.measured_viscosity.specimen]])})</span>
                </p>
                <p className="mt-1 text-xs" data-r6-provenance={result.measured_viscosity.provenance_status}>
                  {String(t.provenance_label)}: <strong>{String(t['provenance_' + result.measured_viscosity.provenance_status.toLowerCase()])}</strong>
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {result.measured_viscosity.comparison_reason === 'INCOMPLETE_MEASUREMENT_CONTEXT'
                    ? String(t.reason_incomplete_measurement)
                    : String(t.reason_no_interval)}
                </p>
                <dl className="mt-3 grid gap-2 text-[11px] sm:grid-cols-2">
                  <div><dt className="text-zinc-500">{String(t.field_shear)}</dt><dd>{result.measured_viscosity.shear_rate_s ?? String(t.not_provided)}</dd></div>
                  <div><dt className="text-zinc-500">{String(t.field_method)}</dt><dd>{result.measured_viscosity.method ?? String(t.not_provided)}</dd></div>
                  <div><dt className="text-zinc-500">{String(t.field_temperature)}</dt><dd>{result.measured_viscosity.temperature_c ?? String(t.not_provided)}</dd></div>
                  <div><dt className="text-zinc-500">{String(t.field_measured_on)}</dt><dd>{result.measured_viscosity.measured_on ?? String(t.not_provided)}</dd></div>
                  <div><dt className="text-zinc-500">{String(t.field_source)}</dt><dd>{result.measured_viscosity.source ?? String(t.not_provided)}</dd></div>
                </dl>
              </>
            ) : (
              <p className="mt-1 text-xs text-zinc-500" data-r6-measured-missing>{String(t.measured_none)}</p>
            )}
          </div>

          <div className="rounded-lg border border-zinc-300 p-4 dark:border-zinc-700">
            <h2 className="text-sm font-semibold">{String(t.na_heading)}</h2>
            <p className="mt-1 text-xs text-zinc-500">{String(t.na_intro)}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {naItems.map(([key, label]) => (
                <div key={key} data-r6-na={key} className="rounded border border-zinc-200 p-2 text-xs dark:border-zinc-800">
                  <p className="font-medium">{String(label)}</p>
                  <p className="text-zinc-500">{String(t.na_value)} — {String(t.reason_model)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded border border-zinc-200 p-2 text-xs dark:border-zinc-800" data-r6-clinical>
              <p className="font-medium">{String(t.clinical_assessment)}</p>
              <p className="text-zinc-500">{result.clinical_assessment} — {String(t.reason_model)}</p>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-300 p-4 text-xs dark:border-zinc-700">
            <h2 className="text-sm font-semibold">{String(t.limits_title)}</h2>
            <ul className="mt-2 list-inside list-disc space-y-1 text-zinc-600 dark:text-zinc-400">
              <li>{String(t.limit_1)}</li>
              <li>{String(t.limit_2)}</li>
              <li>{String(t.limit_3)}</li>
              <li>{String(t.limit_4)}</li>
              <li>{String(t.limit_5)}</li>
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-r6-export
              onClick={exportCsv}
              className="rounded border border-zinc-400 px-3 py-1.5 text-xs font-semibold"
            >
              {String(t.button_export)}
            </button>
            <span className="text-[10px] text-zinc-500">{String(t.csv_local_note)}</span>
          </div>
          {exportError ? <p role="alert" className="text-xs text-red-600">{exportError}</p> : null}
        </div>
      ) : null}

      <div className="text-xs text-zinc-600 dark:text-zinc-400">
        <h2 className="text-sm font-semibold">{String(t.evidence_title)}</h2>
        <p className="mt-1">{String(t.evidence_note)}</p>
        <ul className="mt-1 list-inside list-disc">
          <li><a className="underline" href="https://pubmed.ncbi.nlm.nih.gov/16830959/" target="_blank" rel="noreferrer">Rosencranz &amp; Bogen 2006</a></li>
          <li><a className="underline" href="https://doi.org/10.1111/ejh.13594" target="_blank" rel="noreferrer">Valério de Arruda et al. 2021</a></li>
          <li><a className="underline" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC6842957/" target="_blank" rel="noreferrer">Nader et al. 2019</a></li>
          <li><a className="underline" href="https://doi.org/10.1093/clinchem/42.8.1189" target="_blank" rel="noreferrer">Rosenson et al. 1996</a></li>
          <li><a className="underline" href="https://doi.org/10.3233/CH-1986-6510" target="_blank" rel="noreferrer">ICSH 1986</a></li>
        </ul>
      </div>

      <div className="flex flex-wrap gap-3 text-xs" data-r6-cross-tools>
        {TOOL_076_CROSS_TOOL_LINKS.map((link) => (
          <a key={link.targetSlug} className="underline" href={toHierarchicalHref(link.targetSlug) ?? '/smarttools'}>
            {String(t[link.labelKey])}
          </a>
        ))}
      </div>

      <Tool076Genius
        result={result}
        state={state}
        completeCount={evaluation.completeCount}
        t={t}
        isRtl={isRtl}
        onExport={exportCsv}
        canExport={Boolean(result && run?.ok)}
      />
    </section>
  );
}
