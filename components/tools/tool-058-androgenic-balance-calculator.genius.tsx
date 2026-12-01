'use client';
/**
 * Tool #058 — GENIUS-12 surface (CORE-5 compact mapping [2,3,7,9,12]).
 * Every box has functional meaning; unavailable capabilities say NOT_AVAILABLE.
 */
import React, { useMemo, useState } from 'react';
import type { ToolOutput } from '@/lib/tools/contracts';
import type { AndrogenicBalanceInput } from '@/lib/tools/schemas/tool-058-androgenic-balance-calculator';
import {
  runAndrogenicBalance,
  type AndrogenicBalanceBuildOptions,
  type AndrogenicBalanceDescriptiveResult,
} from '@/lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline';
import {
  TOOL_058_CLAIMS,
  TOOL_058_CROSS_TOOL_LINKS,
  TOOL_058_CSV_FILENAME,
  TOOL_058_FORMULA_SOURCES,
  TOOL_058_SOURCES,
  buildAndrogenicBalanceCsv,
  type Tool058UiState,
} from '@/lib/tools/r6/tool-058-androgenic-balance-calculator-contract';
import i18nJson from '@/i18n/tool-058-androgenic-balance-calculator.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

type BoxSource = 'engine' | 'static' | 'not_available';

export interface Tool058GeniusProps {
  locale: 'ar' | 'en';
  state: Tool058UiState;
  input: AndrogenicBalanceInput | null;
  output: ToolOutput<AndrogenicBalanceDescriptiveResult> | null;
  options: AndrogenicBalanceBuildOptions;
  prevTool: { slug: string; titleEn: string; titleAr: string };
  nextTool: { slug: string; titleEn: string; titleAr: string };
}

const CORE_MARK: Record<number, string> = { 2: 'c1', 3: 'c2', 7: 'c3', 9: 'c4', 12: 'c5' };

const SOURCE_BADGE: Record<BoxSource, string> = {
  engine: 'engine',
  static: 'static',
  not_available: 'NOT_AVAILABLE',
};

export default function Tool058Genius({
  locale,
  state,
  input,
  output,
  options,
  prevTool,
  nextTool,
}: Tool058GeniusProps) {
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const result = output?.result ?? null;
  const [scenarioDht, setScenarioDht] = useState('100');
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const scenario = useMemo(() => {
    if (!input) return null;
    const value = Number(scenarioDht);
    if (!Number.isFinite(value) || value < 5 || value > 500) return null;
    const run = runAndrogenicBalance({ ...input, dht_ng_dl: value }, options);
    return run.ok ? run.output.result : null;
  }, [input, options, scenarioDht]);

  const delta =
    scenario && result ? scenario.dht_t_ratio_pct - result.dht_t_ratio_pct : null;

  const exportCsv = () => {
    if (!input || !result || !output) {
      setExportMessage(String(t.export_fail));
      return;
    }
    const csv = buildAndrogenicBalanceCsv(input, result, output.calculatedAt);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = TOOL_058_CSV_FILENAME;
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
        id={`tool-058-box-${n}`}
        data-r6-box={n}
        data-r6-panel={id}
        data-r6-source={source}
        data-core={core}
        aria-labelledby={`tool-058-box-${n}-title`}
        className={[
          'rounded-xl border p-4',
          core ? 'border-emerald-700/70 bg-emerald-950/10' : 'border-zinc-800 bg-zinc-900/40',
        ].join(' ')}
      >
        <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
          <h3 id={`tool-058-box-${n}-title`} className="min-w-0 flex-1 text-sm font-semibold">
            {n}. {String(t[`box_${n}_title`])}
          </h3>
          <span className="shrink-0 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-zinc-400">
            {SOURCE_BADGE[source]}{core ? ` · ${String(t.core_label)} ${core}` : ''}
          </span>
        </div>
        <div className="space-y-2 text-sm text-zinc-300">{body}</div>
      </article>
    );
  };

  const na = (text: string) => <p className="text-zinc-500">{text}</p>;

  const boxes: React.ReactNode[] = [
    box(1, 'kpi', 'engine', (
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div><dt className="text-zinc-500">state</dt><dd data-r6-kpi="state">{state}</dd></div>
        <div><dt className="text-zinc-500">ratios</dt><dd>{result ? '2' : '0'}</dd></div>
        <div><dt className="text-zinc-500">clinical</dt><dd>NOT_AVAILABLE</dd></div>
        <div><dt className="text-zinc-500">claims suppressed</dt><dd>{TOOL_058_CLAIMS.length}</dd></div>
      </dl>
    )),
    box(2, 'primary', 'engine', result ? (
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs text-zinc-500">{String(t.dht_t)}</p>
          <p data-r6-primary="dht_t" className="text-2xl font-semibold">{result.dht_t_ratio_pct_display.toFixed(1)}%</p>
        </div>
        <div>
          <p className="text-xs text-zinc-500">{String(t.e2_t)}</p>
          <p data-r6-primary="e2_t" className="text-2xl font-semibold">{result.e2_t_ratio_pct_display.toFixed(2)}%</p>
        </div>
        <p className="text-xs text-zinc-500 sm:col-span-2">{String(t.result_caption)}</p>
      </div>
    ) : na(String(t.state_empty_body))),
    box(3, 'formula', 'static', (
      <div className="space-y-1 text-xs">
        <p>{String(t.formula_dht)}</p>
        <p>{String(t.formula_e2)}</p>
        <p className="text-zinc-500">{String(t.formula_conv)}</p>
        <p className="text-zinc-500">{String(t.formula_constants)}</p>
      </div>
    )),
    box(4, 'inputs', 'engine', input ? (
      <table className="w-full text-xs">
        <tbody>
          <tr><th className="text-start text-zinc-500">{String(t.input_dht)}</th><td>{input.dht_ng_dl} ng/dL</td></tr>
          <tr><th className="text-start text-zinc-500">{String(t.input_t)}</th><td>{input.testosterone_ng_dl} ng/dL</td></tr>
          <tr><th className="text-start text-zinc-500">{String(t.input_e2)}</th><td>{input.estradiol_pg_ml} pg/mL</td></tr>
        </tbody>
      </table>
    ) : na(String(t.state_empty_body))),
    box(5, 'what-if', 'engine', (
      <div data-r6-whatif="dht" className="space-y-2">
        <p className="text-xs text-zinc-500">{String(t.whatif_body)}</p>
        <label className="block text-xs" htmlFor="tool-058-whatif-dht">{String(t.whatif_dht)}</label>
        <input
          id="tool-058-whatif-dht"
          type="number"
          min={5}
          max={500}
          step={1}
          value={scenarioDht}
          onChange={(event) => setScenarioDht(event.target.value)}
          className="w-32 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-sm"
        />
        {result && scenario ? (
          <div data-r6-whatif-result="true" className="rounded border border-cyan-900 bg-cyan-950/30 p-2 text-xs">
            <p>{String(t.whatif_current)}: {result.dht_t_ratio_pct_display.toFixed(1)}% → {String(t.whatif_scenario)}: {scenario.dht_t_ratio_pct_display.toFixed(1)}%</p>
            <p>{String(t.whatif_delta)}: {delta !== null && delta >= 0 ? '+' : ''}{delta !== null ? delta.toFixed(2) : '—'} pp</p>
            <p className="text-zinc-500">{String(t.whatif_note)}</p>
          </div>
        ) : na(String(t.not_available))}
      </div>
    )),
    box(6, 'sensitivity', 'not_available', (
      <div>
        <p>{String(t.sensitivity_body)}</p>
        <p className="text-xs text-zinc-500">NOT_AVAILABLE</p>
      </div>
    )),
    box(7, 'safety', 'static', (
      <div>
        <p className="text-xs text-zinc-500">{String(t.safety_body)}</p>
        <ul className="ms-4 list-disc space-y-1 text-xs">
          <li>{String(t.safety_1)}</li>
          <li>{String(t.safety_2)}</li>
          <li>{String(t.safety_3)}</li>
          <li>{String(t.safety_4)}</li>
        </ul>
        <p className="mt-2 text-xs text-zinc-500">{TOOL_058_CLAIMS.length} claims suppressed · E0</p>
      </div>
    )),
    box(8, 'cross-tool', 'static', (
      <div className="space-y-2">
        {TOOL_058_CROSS_TOOL_LINKS.map((link) => (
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
          {TOOL_058_FORMULA_SOURCES.map((source) => (
            <li key={source.id}>{source.title} <span className="text-zinc-500">({source.evidenceLevel})</span></li>
          ))}
        </ul>
        <p className="text-zinc-500">{String(t.sources_clinical_missing)}</p>
        <p className="text-zinc-500">{TOOL_058_SOURCES.length} approved clinical sources</p>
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
        <p className="text-xs text-zinc-500">{String(t.history_not_available)}</p>
      </div>
    )),
    box(12, 'feedback', 'not_available', (
      <div className="space-y-1 text-xs">
        <p>{String(t.feedback_body)}</p>
        <p className="text-zinc-500">{String(t.feedback_not_available)}</p>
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
    <section
      aria-label={String(t.aria_genius)}
      data-r6-genius="12"
      className="space-y-3"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <header className="space-y-1">
        <h2 className="text-lg font-semibold">{String(t.genius_title)}</h2>
        <p className="text-xs text-zinc-500">{String(t.genius_subtitle)}</p>
      </header>
      <div className="grid gap-3 md:grid-cols-2">{boxes}</div>
      <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
        <a className="underline" href={`/smarttools/hormonal-health/${prevTool.slug}`}>
          {isRtl ? prevTool.titleAr : prevTool.titleEn}
        </a>
        <a className="underline" href={`/smarttools/hormonal-health/${nextTool.slug}`}>
          {isRtl ? nextTool.titleAr : nextTool.titleEn}
        </a>
      </div>
    </section>
  );
}