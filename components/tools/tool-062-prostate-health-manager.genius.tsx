'use client';
/**
 * Tool #062 — GENIUS-12 surface (CORE-5 = boxes [2,3,7,9,12]).
 * Descriptive PSA arithmetic only. No diagnosis, band, risk, velocity,
 * screening rule, persistence, rating storage or AI.
 */
import React, { useMemo, useState } from 'react';
import type { ToolOutput } from '@/lib/tools/contracts';
import type {
  ProstateHealthDescriptiveResult,
  ProstateHealthInput,
} from '@/lib/tools/schemas/tool-062-prostate-health-manager';
import {
  runProstateHealthManager,
  type ProstateHealthBuildOptions,
} from '@/lib/tools/r6/tool-062-prostate-health-manager-pipeline';
import {
  TOOL_062_CLAIMS,
  TOOL_062_CROSS_TOOL_LINKS,
  TOOL_062_CSV_FILENAME,
  TOOL_062_FORMULA_SOURCES,
  TOOL_062_SOURCES,
  buildProstateHealthCsv,
  parsePsaText,
  type Tool062UiState,
} from '@/lib/tools/r6/tool-062-prostate-health-manager-contract';
import { requireTool } from '@/lib/tools/registry';
import i18nJson from '@/i18n/tool-062-prostate-health-manager.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

type BoxSource = 'engine' | 'static' | 'not_available';
const CORE_MARK: Record<number, string> = { 2: 'c1', 3: 'c2', 7: 'c3', 9: 'c4', 12: 'c5' };

const signed = (value: number, digits = 3): string => {
  const text = value.toFixed(digits);
  return value > 0 ? '+' + text : text;
};

export interface Tool062GeniusProps {
  locale: 'ar' | 'en';
  state: Tool062UiState;
  input: ProstateHealthInput | null;
  output: ToolOutput<ProstateHealthDescriptiveResult> | null;
  options: ProstateHealthBuildOptions;
  prevTool: { slug: string; titleEn: string; titleAr: string };
  nextTool: { slug: string; titleEn: string; titleAr: string };
}

export default function Tool062Genius({
  locale,
  state,
  input,
  output,
  options,
  prevTool,
  nextTool,
}: Tool062GeniusProps) {
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const result = output?.result ?? null;
  const [scenarioValue, setScenarioValue] = useState('');
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const scenario = useMemo(() => {
    if (!input) return null;
    const parsed = parsePsaText(scenarioValue);
    if (parsed.status !== 'valid') return null;
    const run = runProstateHealthManager(
      { current_psa_ng_ml: parsed.value, previous_psa_ng_ml: input.previous_psa_ng_ml },
      options,
    );
    return run.ok ? run.output.result : null;
  }, [input, options, scenarioValue]);

  const exportCsv = () => {
    if (!input || !result || !output) {
      setExportMessage(String(t.export_fail));
      return;
    }
    const csv = buildProstateHealthCsv(input, result, output.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = TOOL_062_CSV_FILENAME;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setExportMessage(String(t.export_done));
  };

  const box = (n: number, id: string, source: BoxSource, body: React.ReactNode) => {
    const core = CORE_MARK[n];
    return (
      <article
        key={id}
        id={'tool-062-box-' + n}
        data-r6-box={n}
        data-r6-panel={id}
        data-r6-source={source}
        data-core={core}
        aria-labelledby={'tool-062-box-' + n + '-title'}
        className={[
          'rounded-xl border p-4',
          core ? 'border-emerald-700/70 bg-emerald-950/10' : 'border-zinc-800 bg-zinc-900/40',
        ].join(' ')}
      >
        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
          <h3 id={'tool-062-box-' + n + '-title'} className="min-w-0 flex-1 text-sm font-semibold">
            {n}. {String(t['box_' + n + '_title'])}
          </h3>
          <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
            {source}{core ? ' · ' + String(t.core_label) + ' ' + core : ''}
          </span>
        </div>
        <div className="space-y-2 text-sm text-zinc-300">{body}</div>
      </article>
    );
  };

  const na = (text: string) => <p className="text-zinc-500">{text}</p>;
  const prevHref = requireTool(prevTool.slug).href;
  const nextHref = requireTool(nextTool.slug).href;
  const percentText =
    result?.psa_percent_change === null
      ? String(t.not_available)
      : result
        ? signed(result.psa_percent_change, 1) + '%'
        : String(t.not_available);

  const boxes: React.ReactNode[] = [
    box(1, 'summary', 'engine', (
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div><dt className="text-zinc-500">{String(t.state_label)}</dt><dd data-r6-kpi="state">{state}</dd></div>
        <div><dt className="text-zinc-500">{String(t.inputs_complete)}</dt><dd>{input ? (input.previous_psa_ng_ml === null ? 1 : 2) : 0}</dd></div>
        <div><dt className="text-zinc-500">{String(t.summary_current)}</dt><dd data-r6-kpi="current">{result ? result.current_psa_ng_ml : 'NOT_AVAILABLE'}</dd></div>
        <div><dt className="text-zinc-500">{String(t.claims_suppressed)}</dt><dd>{TOOL_062_CLAIMS.length}</dd></div>
      </dl>
    )),
    box(2, 'primary', 'engine', result ? (
      <div>
        <p className="text-[11px] text-zinc-500">{String(t.primary_label)}</p>
        <p data-r6-primary="genius-difference" dir={result.psa_difference === null ? 'auto' : 'ltr'} className="text-2xl font-semibold">
          {result.psa_difference === null ? String(t.not_available) : signed(result.psa_difference) + ' ng/mL'}
        </p>
        <p className="text-xs text-zinc-500">{String(t.primary_note)}</p>
        <p className="mt-2 text-xs">{String(t.percent_label)}: <span data-r6-genius-percent dir={result.psa_percent_change === null ? 'auto' : 'ltr'}>{percentText}</span></p>
        <p className="mt-1 text-xs">{String(t.clinical_na)}: <span data-r6-clinical="genius">NOT_AVAILABLE</span></p>
        <p className="text-xs text-zinc-500">{String(t.clinical_reason)}</p>
      </div>
    ) : na(String(t.primary_no_previous))),
    box(3, 'formula', 'static', (
      <div className="space-y-1 text-xs">
        <p className="font-mono" dir="ltr">{String(t.formula_difference)}</p>
        <p className="font-mono" dir="ltr">{String(t.formula_percent)}</p>
        <p className="text-zinc-500">{String(t.constants_label)}: {String(t.constants_none)}</p>
      </div>
    )),
    box(4, 'inputs', 'engine', input ? (
      <div className="space-y-2">
        <table className="w-full text-xs">
          <caption className="sr-only">{String(t.table_caption)}</caption>
          <thead>
            <tr>
              <th className="text-start text-zinc-500">{String(t.table_field)}</th>
              <th className="text-start text-zinc-500">{String(t.table_value)}</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>{String(t.table_current)}</td><td data-r6-input="current" dir="ltr">{input.current_psa_ng_ml} ng/mL</td></tr>
            <tr><td>{String(t.table_previous)}</td><td data-r6-input="previous" dir="ltr">{input.previous_psa_ng_ml === null ? String(t.not_provided) : input.previous_psa_ng_ml + ' ng/mL'}</td></tr>
            <tr><td>{String(t.table_difference)}</td><td data-r6-input="difference" dir="ltr">{result?.psa_difference === null || !result ? String(t.not_available) : signed(result.psa_difference) + ' ng/mL'}</td></tr>
          </tbody>
        </table>
        <p className="text-xs text-zinc-500">{String(t.previous_missing_note)}</p>
      </div>
    ) : na(String(t.state_empty_body))),
    box(5, 'what-if', 'engine', (
      <div data-r6-whatif="current-psa" className="space-y-2">
        <p className="text-xs text-zinc-500">{String(t.scenario_label)}</p>
        <p className="text-xs text-zinc-500">{String(t.scenario_help)}</p>
        <label className="block text-xs" htmlFor="tool-062-whatif-value">
          {String(t.scenario_alternate_label)} (ng/mL)
        </label>
        <input
          id="tool-062-whatif-value"
          type="text"
          inputMode="decimal"
          value={scenarioValue}
          onChange={(event) => setScenarioValue(event.target.value)}
          className="w-36 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm"
          data-r6-whatif-input="current-psa"
        />
        {result && scenario ? (
          <div data-r6-whatif-result="true" className="rounded border border-cyan-900 bg-cyan-950/30 p-2 text-xs">
            <p>{String(t.scenario_current_label)}: {signed(result.psa_difference ?? 0)} → {String(t.scenario_alternate_label)}: {scenario.psa_difference === null ? String(t.not_available) : signed(scenario.psa_difference)} ng/mL</p>
            <p className="text-zinc-500">{String(t.scenario_note)}</p>
          </div>
        ) : scenarioValue.trim() !== '' ? (
          <p className="text-xs text-red-400">{String(t.scenario_invalid)}</p>
        ) : na(String(t.not_available))}
      </div>
    )),
    box(6, 'sensitivity', 'engine', result ? (
      <div className="space-y-1 text-xs">
        <p>{String(t.sensitivity_note)}</p>
        <p>{String(t.sensitivity_precision)}</p>
        <p className="text-zinc-500" data-r6-sensitivity="clinical">{String(t.sensitivity_clinical)}</p>
        <p className="text-zinc-500">{String(t.comparability_na)}: <span data-r6-comparability="genius">NOT_ASSESSED</span></p>
      </div>
    ) : na(String(t.sensitivity_clinical))),
    box(7, 'safety', 'static', (
      <div>
        <p className="text-xs text-zinc-500">{String(t.safety_title)}</p>
        <ul className="ms-4 list-disc space-y-1 text-xs">
          <li>{String(t.safety_1)}</li>
          <li>{String(t.safety_2)}</li>
          <li>{String(t.safety_3)}</li>
          <li>{String(t.safety_4)}</li>
          <li>{String(t.safety_5)}</li>
          <li>{String(t.safety_6)}</li>
        </ul>
        <p className="mt-2 text-xs text-zinc-500">{TOOL_062_CLAIMS.length} suppressed · E0</p>
      </div>
    )),
    box(8, 'cross-tool', 'static', (
      <div className="space-y-2">
        {TOOL_062_CROSS_TOOL_LINKS.map((link) => (
          <div key={link.targetSlug} className="rounded border border-zinc-800 p-2">
            <a className="text-xs underline" href={'/smarttools/' + link.category + '/' + link.targetSlug}>
              {String(t[link.labelKey])}
            </a>
            <p className="text-xs text-zinc-500">{String(t[link.reasonKey])}</p>
            <span className="text-[10px] uppercase text-zinc-600">{String(t.manual_reentry)}</span>
          </div>
        ))}
        <p className="text-xs text-zinc-500">{String(t.cross_manual)}</p>
      </div>
    )),
    box(9, 'evidence', 'not_available', (
      <div className="space-y-1 text-xs">
        <p>{String(t.sources_body)}</p>
        <ul className="ms-4 list-disc">
          {TOOL_062_FORMULA_SOURCES.map((source) => (
            <li key={source.id}>{source.title} <span className="text-zinc-500">({source.evidenceLevel})</span></li>
          ))}
        </ul>
        <p className="text-zinc-500">{String(t.sources_missing)}</p>
        <p className="text-zinc-500">{TOOL_062_SOURCES.length} {String(t.approved_sources)}</p>
      </div>
    )),
    box(10, 'export', 'engine', (
      <div className="space-y-2">
        <p className="text-xs text-zinc-500">{String(t.export_body)}</p>
        <button
          type="button"
          data-r6-action="export"
          onClick={exportCsv}
          disabled={!result}
          className="rounded border border-zinc-700 px-3 py-1.5 text-xs disabled:opacity-40"
        >
          {String(t.export_button)}
        </button>
        {exportMessage ? <p className="text-xs text-emerald-400">{exportMessage}</p> : null}
        <p className="text-[11px] text-zinc-500">{String(t.export_caveat)}</p>
      </div>
    )),
    box(11, 'history', 'not_available', (
      <div>
        <p>{String(t.history_body)}</p>
        <p className="text-xs text-zinc-500">{String(t.history_na)}</p>
      </div>
    )),
    box(12, 'feedback', 'not_available', (
      <div className="space-y-2 text-xs">
        <p>{String(t.feedback_body)}</p>
        <p className="text-zinc-500" data-r6-rating="NOT_AVAILABLE">{String(t.feedback_na)}</p>
        <p className="font-medium">{String(t.next_title)}</p>
        <ul className="ms-4 list-disc">
          <li>{String(t.next_1)}</li>
          <li>{String(t.next_2)}</li>
          <li>{String(t.next_3)}</li>
        </ul>
      </div>
    )),
  ];

  return (
    <section aria-label={String(t.aria_genius)} data-r6-genius="12" className="space-y-3" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="space-y-1">
        <h2 className="text-lg font-semibold">{String(t.genius_title)}</h2>
        <p className="text-xs text-zinc-500">{String(t.genius_subtitle)}</p>
      </header>
      <div className="grid gap-3 md:grid-cols-2">{boxes}</div>
      <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
        <a className="underline" href={prevHref}>{isRtl ? prevTool.titleAr : prevTool.titleEn}</a>
        <a className="underline" href={nextHref}>{isRtl ? nextTool.titleAr : nextTool.titleEn}</a>
      </div>
    </section>
  );
}
