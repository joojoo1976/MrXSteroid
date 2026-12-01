'use client';
/**
 * Tool #059 — GENIUS-12 surface (CORE-5 = boxes [2,3,7,9,12]).
 * Functional meaning only; unavailable receptor claims stay NOT_AVAILABLE.
 */
import React, { useMemo, useState } from 'react';
import type { ToolOutput } from '@/lib/tools/contracts';
import type {
  ReceptorContextDescriptiveResult,
  ReceptorContextInput,
} from '@/lib/tools/schemas/tool-059-androgen-receptor-optimizer';
import {
  runReceptorContext,
  type ReceptorContextBuildOptions,
} from '@/lib/tools/r6/tool-059-androgen-receptor-optimizer-pipeline';
import {
  TOOL_059_CLAIMS,
  TOOL_059_CROSS_TOOL_LINKS,
  TOOL_059_CSV_FILENAME,
  TOOL_059_FORMULA_SOURCES,
  TOOL_059_SOURCES,
  buildReceptorContextCsv,
  type Tool059UiState,
} from '@/lib/tools/r6/tool-059-androgen-receptor-optimizer-contract';
import i18nJson from '@/i18n/tool-059-androgen-receptor-optimizer.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

type BoxSource = 'engine' | 'static' | 'not_available';
const CORE_MARK: Record<number, string> = { 2: 'c1', 3: 'c2', 7: 'c3', 9: 'c4', 12: 'c5' };

export interface Tool059GeniusProps {
  locale: 'ar' | 'en';
  state: Tool059UiState;
  input: ReceptorContextInput | null;
  output: ToolOutput<ReceptorContextDescriptiveResult> | null;
  options: ReceptorContextBuildOptions;
  prevTool: { slug: string; titleEn: string; titleAr: string };
  nextTool: { slug: string; titleEn: string; titleAr: string };
}

export default function Tool059Genius({
  locale,
  state,
  input,
  output,
  options,
  prevTool,
  nextTool,
}: Tool059GeniusProps) {
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const result = output?.result ?? null;
  const [scenarioSleep, setScenarioSleep] = useState('8');
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const scenario = useMemo(() => {
    if (!input || scenarioSleep.trim() === '') return null;
    const value = Number(scenarioSleep);
    if (!Number.isFinite(value) || value < 0 || value > 14) return null;
    const run = runReceptorContext({ ...input, sleep_hours: value }, options);
    return run.ok ? run.output.result : null;
  }, [input, options, scenarioSleep]);

  const exportCsv = () => {
    if (!input || !result || !output) {
      setExportMessage(String(t.export_fail));
      return;
    }
    const csv = buildReceptorContextCsv(input, result, output.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = TOOL_059_CSV_FILENAME;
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
        id={`tool-059-box-${n}`}
        data-r6-box={n}
        data-r6-panel={id}
        data-r6-source={source}
        data-core={core}
        aria-labelledby={`tool-059-box-${n}-title`}
        className={[
          'rounded-xl border p-4',
          core ? 'border-emerald-700/70 bg-emerald-950/10' : 'border-zinc-800 bg-zinc-900/40',
        ].join(' ')}
      >
        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
          <h3 id={`tool-059-box-${n}-title`} className="min-w-0 flex-1 text-sm font-semibold">
            {n}. {String(t[`box_${n}_title`])}
          </h3>
          <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
            {source}{core ? ` · ${String(t.core_label)} ${core}` : ''}
          </span>
        </div>
        <div className="space-y-2 text-sm text-zinc-300">{body}</div>
      </article>
    );
  };

  const na = (text: string) => <p className="text-zinc-500">{text}</p>;

  const boxes: React.ReactNode[] = [
    box(1, 'summary', 'engine', (
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div><dt className="text-zinc-500">{String(t.state_label)}</dt><dd data-r6-kpi="state">{state}</dd></div>
        <div><dt className="text-zinc-500">{String(t.inputs_complete)}</dt><dd>{input ? 4 : 0}</dd></div>
        <div><dt className="text-zinc-500">{String(t.receptor_na)}</dt><dd>NOT_AVAILABLE</dd></div>
        <div><dt className="text-zinc-500">{String(t.claims_suppressed)}</dt><dd>{TOOL_059_CLAIMS.length}</dd></div>
      </dl>
    )),
    box(2, 'context', 'engine', input ? (
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div><dt className="text-zinc-500">{String(t.field_training)}</dt><dd data-r6-value="training">{input.training_days_per_week} {String(t.unit_days_per_week)}</dd></div>
        <div><dt className="text-zinc-500">{String(t.field_sleep)}</dt><dd data-r6-value="sleep">{input.sleep_hours} {String(t.unit_hours_per_night)}</dd></div>
        <div><dt className="text-zinc-500">{String(t.field_break)}</dt><dd data-r6-value="break">{input.weeks_since_last_break} {String(t.unit_weeks)}</dd></div>
        <div><dt className="text-zinc-500">{String(t.field_cycle)}</dt><dd data-r6-value="cycle">{input.current_cycle_week}</dd></div>
      </dl>
    ) : na(String(t.state_empty_body))),
    box(3, 'formula', 'static', (
      <div className="space-y-1 text-xs">
        <p className="font-mono" dir="ltr">{String(t.formula_body)}</p>
        <p className="text-zinc-500">{String(t.constants)}</p>
      </div>
    )),
    box(4, 'inputs', 'engine', input ? (
      <table className="w-full text-xs">
        <tbody>
          <tr><th className="text-start text-zinc-500">{String(t.field_training)}</th><td>{input.training_days_per_week} {String(t.unit_days_per_week)}</td></tr>
          <tr><th className="text-start text-zinc-500">{String(t.field_sleep)}</th><td>{input.sleep_hours} {String(t.unit_hours_per_night)}</td></tr>
          <tr><th className="text-start text-zinc-500">{String(t.field_break)}</th><td>{input.weeks_since_last_break} {String(t.unit_weeks)}</td></tr>
          <tr><th className="text-start text-zinc-500">{String(t.field_cycle)}</th><td>{input.current_cycle_week}</td></tr>
        </tbody>
      </table>
    ) : na(String(t.state_empty_body))),
    box(5, 'what-if', 'engine', (
      <div data-r6-whatif="sleep" className="space-y-2">
        <p className="text-xs text-zinc-500">{String(t.box_5_body)}</p>
        <label className="block text-xs" htmlFor="tool-059-whatif-sleep">{String(t.scenario_sleep)}</label>
        <input
          id="tool-059-whatif-sleep"
          type="number"
          min={0}
          max={14}
          step={0.5}
          value={scenarioSleep}
          onChange={(event) => setScenarioSleep(event.target.value)}
          className="w-32 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm"
        />
        {result && scenario ? (
          <div data-r6-whatif-result="true" className="rounded border border-cyan-900 bg-cyan-950/30 p-2 text-xs">
            <p>{String(t.scenario_current)}: {result.sleep_debt_hours_per_week.toFixed(1)} h → {String(t.scenario_alternative)}: {scenario.sleep_debt_hours_per_week.toFixed(1)} h</p>
            <p className="text-zinc-500">{String(t.scenario_note)}</p>
          </div>
        ) : na(String(t.not_available))}
      </div>
    )),
    box(6, 'sensitivity', 'not_available', (
      <div>
        <p>{String(t.receptor_na)}</p>
        <p className="text-xs text-zinc-500">{String(t.receptor_na_reason)}</p>
      </div>
    )),
    box(7, 'safety', 'static', (
      <div>
        <p className="text-xs text-zinc-500">{String(t.safety_title)}</p>
        <ul className="ms-4 list-disc space-y-1 text-xs">
          <li>{String(t.safety_1)}</li>
          <li>{String(t.safety_2)}</li>
          <li>{String(t.safety_3)}</li>
          <li>{String(t.safety_4)}</li>
        </ul>
        <p className="mt-2 text-xs text-zinc-500">{TOOL_059_CLAIMS.length} suppressed · E0</p>
      </div>
    )),
    box(8, 'cross-tool', 'static', (
      <div className="space-y-2">
        {TOOL_059_CROSS_TOOL_LINKS.map((link) => (
          <div key={link.targetSlug} className="rounded border border-zinc-800 p-2">
            <a className="text-xs underline" href={`/smarttools/hormonal-health/${link.targetSlug}`}>
              {String(t[link.labelKey])}
            </a>
            <p className="text-xs text-zinc-500">{String(t[link.reasonKey])}</p>
            <span className="text-[10px] uppercase text-zinc-600">{link.transfer}</span>
          </div>
        ))}
        <p className="text-xs text-zinc-500">{String(t.cross_manual)}</p>
      </div>
    )),
    box(9, 'evidence', 'not_available', (
      <div className="space-y-1 text-xs">
        <p>{String(t.sources_body)}</p>
        <ul className="ms-4 list-disc">
          {TOOL_059_FORMULA_SOURCES.map((source) => (
            <li key={source.id}>{source.title} <span className="text-zinc-500">({source.evidenceLevel})</span></li>
          ))}
        </ul>
        <p className="text-zinc-500">{String(t.sources_missing)}</p>
        <p className="text-zinc-500">{TOOL_059_SOURCES.length} approved clinical sources</p>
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
      <div className="space-y-1 text-xs">
        <p>{String(t.feedback_body)}</p>
        <p className="text-zinc-500">{String(t.feedback_na)}</p>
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
        <a className="underline" href={`/smarttools/hormonal-health/${prevTool.slug}`}>{isRtl ? prevTool.titleAr : prevTool.titleEn}</a>
        <a className="underline" href={`/smarttools/hormonal-health/${nextTool.slug}`}>{isRtl ? nextTool.titleAr : nextTool.titleEn}</a>
      </div>
    </section>
  );
}
