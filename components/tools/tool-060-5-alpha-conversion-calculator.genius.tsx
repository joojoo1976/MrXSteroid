'use client';
/**
 * Tool #060 — GENIUS-12 surface (CORE-5 = boxes [2,3,7,9,12]).
 * Functional meaning only; conversion and clinical capabilities stay
 * NOT_AVAILABLE. No chart implies causality.
 */
import React, { useMemo, useState } from 'react';
import type { ToolOutput } from '@/lib/tools/contracts';
import type {
  DhtRatioDescriptiveResult,
  DhtRatioInput,
} from '@/lib/tools/schemas/tool-060-5-alpha-conversion-calculator';
import {
  runDhtRatio,
  type DhtRatioBuildOptions,
} from '@/lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline';
import {
  TOOL_060_CLAIMS,
  TOOL_060_CROSS_TOOL_LINKS,
  TOOL_060_CSV_FILENAME,
  TOOL_060_FORMULA_SOURCES,
  TOOL_060_SOURCES,
  buildDhtRatioCsv,
  type Tool060UiState,
} from '@/lib/tools/r6/tool-060-5-alpha-conversion-calculator-contract';
import { requireTool } from '@/lib/tools/registry';
import i18nJson from '@/i18n/tool-060-5-alpha-conversion-calculator.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

type BoxSource = 'engine' | 'static' | 'not_available';
const CORE_MARK: Record<number, string> = { 2: 'c1', 3: 'c2', 7: 'c3', 9: 'c4', 12: 'c5' };

export interface Tool060GeniusProps {
  locale: 'ar' | 'en';
  state: Tool060UiState;
  input: DhtRatioInput | null;
  output: ToolOutput<DhtRatioDescriptiveResult> | null;
  options: DhtRatioBuildOptions;
  prevTool: { slug: string; titleEn: string; titleAr: string };
  nextTool: { slug: string; titleEn: string; titleAr: string };
}

export default function Tool060Genius({
  locale,
  state,
  input,
  output,
  options,
  prevTool,
  nextTool,
}: Tool060GeniusProps) {
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const result = output?.result ?? null;
  const [scenarioDht, setScenarioDht] = useState('');
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const scenario = useMemo(() => {
    if (!input || scenarioDht.trim() === '') return null;
    const value = Number(scenarioDht);
    if (!Number.isFinite(value) || value < 1 || value > 1000) return null;
    const run = runDhtRatio({ ...input, dht_ng_dl: value }, options);
    return run.ok ? run.output.result : null;
  }, [input, options, scenarioDht]);

  const exportCsv = () => {
    if (!input || !result || !output) {
      setExportMessage(String(t.export_fail));
      return;
    }
    const csv = buildDhtRatioCsv(input, result, output.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = TOOL_060_CSV_FILENAME;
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
        id={`tool-060-box-${n}`}
        data-r6-box={n}
        data-r6-panel={id}
        data-r6-source={source}
        data-core={core}
        aria-labelledby={`tool-060-box-${n}-title`}
        className={[
          'rounded-xl border p-4',
          core ? 'border-emerald-700/70 bg-emerald-950/10' : 'border-zinc-800 bg-zinc-900/40',
        ].join(' ')}
      >
        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
          <h3 id={`tool-060-box-${n}-title`} className="min-w-0 flex-1 text-sm font-semibold">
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
  const prevHref = requireTool(prevTool.slug).href;
  const nextHref = requireTool(nextTool.slug).href;

  const boxes: React.ReactNode[] = [
    box(1, 'summary', 'engine', (
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div><dt className="text-zinc-500">{String(t.state_label)}</dt><dd data-r6-kpi="state">{state}</dd></div>
        <div><dt className="text-zinc-500">{String(t.inputs_complete)}</dt><dd>{input ? 3 : 0}</dd></div>
        <div><dt className="text-zinc-500">{String(t.ratio_label)}</dt><dd data-r6-kpi="ratio">{result ? `${result.dht_testosterone_ratio_pct.toFixed(2)}%` : 'NOT_AVAILABLE'}</dd></div>
        <div><dt className="text-zinc-500">{String(t.claims_suppressed)}</dt><dd>{TOOL_060_CLAIMS.length}</dd></div>
      </dl>
    )),
    box(2, 'primary', 'engine', result ? (
      <div>
        <p className="text-[11px] text-zinc-500">{String(t.ratio_label)}</p>
        <p data-r6-primary="genius-ratio" className="text-2xl font-semibold">{result.dht_testosterone_ratio_pct.toFixed(2)}%</p>
        <p className="text-xs text-zinc-500">{String(t.ratio_note)}</p>
        <p className="mt-2 text-xs">{String(t.conversion_na)}: <span data-r6-conversion="genius">NOT_AVAILABLE</span></p>
        <p className="text-xs text-zinc-500">{String(t.conversion_na_reason)}</p>
      </div>
    ) : na(String(t.state_empty_body))),
    box(3, 'formula', 'static', (
      <div className="space-y-1 text-xs">
        <p className="font-mono" dir="ltr">{String(t.formula_body)}</p>
        <p className="text-zinc-500">{String(t.constants)}</p>
      </div>
    )),
    box(4, 'inputs', 'engine', input ? (
      <table className="w-full text-xs">
        <caption className="sr-only">{String(t.table_caption)}</caption>
        <tbody>
          <tr><th className="text-start text-zinc-500">{String(t.table_testosterone)}</th><td>{input.testosterone_ng_dl} {String(t.unit_ng_dl)}</td></tr>
          <tr><th className="text-start text-zinc-500">{String(t.table_dht)}</th><td>{input.dht_ng_dl} {String(t.unit_ng_dl)}</td></tr>
          <tr><th className="text-start text-zinc-500">{String(t.table_ratio)}</th><td>{result ? `${result.dht_testosterone_ratio_pct.toFixed(2)}%` : String(t.not_available)}</td></tr>
          <tr><th className="text-start text-zinc-500">{String(t.table_comparability)}</th><td>{String(input.assay_comparability === 'same_lab_same_assay' ? t.comparability_established : t.comparability_not_established)}</td></tr>
        </tbody>
      </table>
    ) : na(String(t.state_empty_body))),
    box(5, 'what-if', 'engine', (
      <div data-r6-whatif="dht" className="space-y-2">
        <p className="text-xs text-zinc-500">{String(t.scenario_label)}</p>
        <label className="block text-xs" htmlFor="tool-060-whatif-dht">{String(t.scenario_dht)}</label>
        <input
          id="tool-060-whatif-dht"
          type="number"
          min={1}
          max={1000}
          step={0.1}
          value={scenarioDht}
          onChange={(event) => setScenarioDht(event.target.value)}
          className="w-36 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm"
        />
        {result && scenario ? (
          <div data-r6-whatif-result="true" className="rounded border border-cyan-900 bg-cyan-950/30 p-2 text-xs">
            <p>{String(t.scenario_current)}: {result.dht_testosterone_ratio_pct.toFixed(2)}% → {String(t.scenario_alternative)}: {scenario.dht_testosterone_ratio_pct.toFixed(2)}%</p>
            <p className="text-zinc-500">{String(t.scenario_note)}</p>
          </div>
        ) : na(String(t.not_available))}
      </div>
    )),
    box(6, 'sensitivity', 'not_available', (
      <div>
        <p>{String(t.not_available)}</p>
        <p className="text-xs text-zinc-500">{String(t.sensitivity_body)}</p>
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
        <p className="mt-2 text-xs text-zinc-500">{TOOL_060_CLAIMS.length} suppressed · E0</p>
      </div>
    )),
    box(8, 'cross-tool', 'static', (
      <div className="space-y-2">
        {TOOL_060_CROSS_TOOL_LINKS.map((link) => (
          <div key={link.targetSlug} className="rounded border border-zinc-800 p-2">
            <a className="text-xs underline" href={`/smarttools/${link.category}/${link.targetSlug}`}>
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
          {TOOL_060_FORMULA_SOURCES.map((source) => (
            <li key={source.id}>{source.title} <span className="text-zinc-500">({source.evidenceLevel})</span></li>
          ))}
        </ul>
        <p className="text-zinc-500">{String(t.sources_missing)}</p>
        <p className="text-zinc-500">{TOOL_060_SOURCES.length} approved clinical sources</p>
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
        <a className="underline" href={prevHref}>{isRtl ? prevTool.titleAr : prevTool.titleEn}</a>
        <a className="underline" href={nextHref}>{isRtl ? nextTool.titleAr : nextTool.titleEn}</a>
      </div>
    </section>
  );
}
