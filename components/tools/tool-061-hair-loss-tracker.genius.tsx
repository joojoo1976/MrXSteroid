'use client';
/**
 * Tool #061 — GENIUS-12 surface (CORE-5 = boxes [2,3,7,9,12]).
 * Descriptive arithmetic only. No diagnosis, band, prediction, photo or AI.
 */
import React, { useMemo, useState } from 'react';
import type { ToolOutput } from '@/lib/tools/contracts';
import type {
  HairLossDescriptiveResult,
  HairLossTrackerInput,
} from '@/lib/tools/schemas/tool-061-hair-loss-tracker';
import {
  runHairLossTracker,
  type HairLossBuildOptions,
} from '@/lib/tools/r6/tool-061-hair-loss-tracker-pipeline';
import {
  TOOL_061_CLAIMS,
  TOOL_061_CROSS_TOOL_LINKS,
  TOOL_061_CSV_FILENAME,
  TOOL_061_FORMULA_SOURCES,
  TOOL_061_SOURCES,
  buildHairLossCsv,
  type Tool061UiState,
} from '@/lib/tools/r6/tool-061-hair-loss-tracker-contract';
import { requireTool } from '@/lib/tools/registry';
import i18nJson from '@/i18n/tool-061-hair-loss-tracker.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

type BoxSource = 'engine' | 'static' | 'not_available';
const CORE_MARK: Record<number, string> = { 2: 'c1', 3: 'c2', 7: 'c3', 9: 'c4', 12: 'c5' };
const DIRECTION_KEY: Record<string, string> = {
  increased: 'direction_increased',
  decreased: 'direction_decreased',
  unchanged: 'direction_unchanged',
};

export interface Tool061GeniusProps {
  locale: 'ar' | 'en';
  state: Tool061UiState;
  input: HairLossTrackerInput | null;
  output: ToolOutput<HairLossDescriptiveResult> | null;
  options: HairLossBuildOptions;
  prevTool: { slug: string; titleEn: string; titleAr: string };
  nextTool: { slug: string; titleEn: string; titleAr: string };
}

export default function Tool061Genius({
  locale,
  state,
  input,
  output,
  options,
  prevTool,
  nextTool,
}: Tool061GeniusProps) {
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const result = output?.result ?? null;
  const [scenarioCount, setScenarioCount] = useState('');
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [rating, setRating] = useState(0);

  const scenario = useMemo(() => {
    const trimmed = scenarioCount.trim();
    if (!input || trimmed === '' || !/^[0-9]+$/.test(trimmed)) return null;
    const value = Number(trimmed);
    if (!Number.isInteger(value) || value < 0 || value > 500) return null;
    const counts = [...input.weekly_shed_counts];
    counts[counts.length - 1] = value;
    const run = runHairLossTracker({ ...input, weekly_shed_counts: counts }, options);
    return run.ok ? run.output.result : null;
  }, [input, options, scenarioCount]);

  const exportCsv = () => {
    if (!input || !result || !output) {
      setExportMessage(String(t.export_fail));
      return;
    }
    const csv = buildHairLossCsv(input, result, output.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = TOOL_061_CSV_FILENAME;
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
        id={'tool-061-box-' + n}
        data-r6-box={n}
        data-r6-panel={id}
        data-r6-source={source}
        data-core={core}
        aria-labelledby={'tool-061-box-' + n + '-title'}
        className={[
          'rounded-xl border p-4',
          core ? 'border-emerald-700/70 bg-emerald-950/10' : 'border-zinc-800 bg-zinc-900/40',
        ].join(' ')}
      >
        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
          <h3 id={'tool-061-box-' + n + '-title'} className="min-w-0 flex-1 text-sm font-semibold">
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

  const boxes: React.ReactNode[] = [
    box(1, 'summary', 'engine', (
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div><dt className="text-zinc-500">{String(t.state_label)}</dt><dd data-r6-kpi="state">{state}</dd></div>
        <div><dt className="text-zinc-500">{String(t.inputs_complete)}</dt><dd>{input ? input.weekly_shed_counts.length : 0}</dd></div>
        <div><dt className="text-zinc-500">{String(t.summary_average)}</dt><dd data-r6-kpi="average">{result ? result.average_weekly_shed.toFixed(1) : 'NOT_AVAILABLE'}</dd></div>
        <div><dt className="text-zinc-500">{String(t.claims_suppressed)}</dt><dd>{TOOL_061_CLAIMS.length}</dd></div>
      </dl>
    )),
    box(2, 'primary', 'engine', result ? (
      <div>
        <p className="text-[11px] text-zinc-500">{String(t.average_label)}</p>
        <p data-r6-primary="genius-average" className="text-2xl font-semibold">{result.average_weekly_shed.toFixed(1)}</p>
        <p className="text-xs text-zinc-500">{String(t.average_note)}</p>
        <p className="mt-2 text-xs">{String(t.trend_na)}: <span data-r6-trend="genius">NOT_AVAILABLE</span></p>
        <p className="text-xs text-zinc-500">{String(t.trend_na_reason)}</p>
        <p className="mt-1 text-xs">{String(t.stage_na)}: <span data-r6-stage="genius">NOT_AVAILABLE</span></p>
        <p className="text-xs text-zinc-500">{String(t.stage_na_reason)}</p>
      </div>
    ) : na(String(t.state_empty_body))),
    box(3, 'formula', 'static', (
      <div className="space-y-1 text-xs">
        <p className="font-mono" dir="ltr">{String(t.formula_mean)}</p>
        <p className="font-mono" dir="ltr">{String(t.formula_change)}</p>
        <p className="text-zinc-500">{String(t.constants_label)}: {String(t.constants_none)}</p>
      </div>
    )),
    box(4, 'inputs', 'engine', input ? (
      <div className="space-y-2">
        <table className="w-full text-xs">
          <caption className="sr-only">{String(t.table_caption)}</caption>
          <thead>
            <tr><th className="text-start text-zinc-500">{String(t.table_week)}</th><th className="text-start text-zinc-500">{String(t.table_count)}</th></tr>
          </thead>
          <tbody>
            {input.weekly_shed_counts.map((count, index) => (
              <tr key={index}><td>{index + 1}</td><td data-r6-count={index}>{count}</td></tr>
            ))}
          </tbody>
        </table>
        <dl className="grid grid-cols-2 gap-1 text-xs">
          <div><dt className="text-zinc-500">{String(t.table_norwood)}</dt><dd>{input.norwood_stage === null ? String(t.stage_not_reported) : input.norwood_stage}</dd></div>
          <div><dt className="text-zinc-500">{String(t.table_average)}</dt><dd>{result ? result.average_weekly_shed.toFixed(1) : 'NOT_AVAILABLE'}</dd></div>
          <div><dt className="text-zinc-500">{String(t.table_range)}</dt><dd>{result ? result.min_weekly_shed + '–' + result.max_weekly_shed : 'NOT_AVAILABLE'}</dd></div>
          <div><dt className="text-zinc-500">{String(t.table_change)}</dt><dd>{result ? result.reported_change.toFixed(1) : 'NOT_AVAILABLE'}</dd></div>
          <div><dt className="text-zinc-500">{String(t.table_direction)}</dt><dd>{result ? String(t[DIRECTION_KEY[result.reported_direction]]) : 'NOT_AVAILABLE'}</dd></div>
        </dl>
      </div>
    ) : na(String(t.state_empty_body))),
    box(5, 'what-if', 'engine', (
      <div data-r6-whatif="last-count" className="space-y-2">
        <p className="text-xs text-zinc-500">{String(t.scenario_label)}</p>
        <label className="block text-xs" htmlFor="tool-061-whatif-count">{String(t.scenario_count)}</label>
        <input
          id="tool-061-whatif-count"
          type="number"
          min={0}
          max={500}
          step={1}
          value={scenarioCount}
          onChange={(event) => setScenarioCount(event.target.value)}
          className="w-36 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm"
        />
        {result && scenario ? (
          <div data-r6-whatif-result="true" className="rounded border border-cyan-900 bg-cyan-950/30 p-2 text-xs">
            <p>{String(t.scenario_current)}: {result.average_weekly_shed.toFixed(1)} → {String(t.scenario_alternative)}: {scenario.average_weekly_shed.toFixed(1)}</p>
            <p className="text-zinc-500">{String(t.scenario_note)}</p>
          </div>
        ) : scenarioCount.trim() !== '' && scenario === null ? (
          <p className="text-xs text-red-400">{String(t.scenario_invalid)}</p>
        ) : na(String(t.not_available))}
      </div>
    )),
    box(6, 'sensitivity', 'engine', result ? (
      <div>
        <p className="text-xs text-zinc-500">{String(t.sensitivity_prefix)} {result.entry_count} {String(t.sensitivity_mid)} {(1 / result.entry_count).toFixed(4)} {String(t.sensitivity_suffix)}</p>
      </div>
    ) : na(String(t.sensitivity_no_result))),
    box(7, 'safety', 'static', (
      <div>
        <p className="text-xs text-zinc-500">{String(t.safety_title)}</p>
        <ul className="ms-4 list-disc space-y-1 text-xs">
          <li>{String(t.safety_1)}</li>
          <li>{String(t.safety_2)}</li>
          <li>{String(t.safety_3)}</li>
          <li>{String(t.safety_4)}</li>
          <li>{String(t.safety_5)}</li>
        </ul>
        <p className="mt-2 text-xs text-zinc-500">{TOOL_061_CLAIMS.length} suppressed · E0</p>
      </div>
    )),
    box(8, 'cross-tool', 'static', (
      <div className="space-y-2">
        {TOOL_061_CROSS_TOOL_LINKS.map((link) => (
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
          {TOOL_061_FORMULA_SOURCES.map((source) => (
            <li key={source.id}>{source.title} <span className="text-zinc-500">({source.evidenceLevel})</span></li>
          ))}
        </ul>
        <p className="text-zinc-500">{String(t.sources_missing)}</p>
        <p className="text-zinc-500">{TOOL_061_SOURCES.length} {String(t.approved_sources)}</p>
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
        <p className="font-medium">{String(t.feedback_question)}</p>
        <div className="flex flex-wrap gap-1" role="group" aria-label={String(t.rating_label)}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              aria-label={String(t.rating_label) + ' ' + value}
              aria-pressed={rating === value}
              onClick={() => setRating(value)}
              className={'rounded border px-2 py-0.5 ' + (rating === value ? 'border-emerald-600' : 'border-zinc-700')}
            >
              {value}
            </button>
          ))}
        </div>
        {rating > 0 ? <p className="text-emerald-400">{String(t.feedback_thanks)}</p> : <p className="text-zinc-500">{String(t.feedback_na)}</p>}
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
