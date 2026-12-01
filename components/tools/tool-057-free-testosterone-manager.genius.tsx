'use client';
import React, { useState } from 'react';
import type { ToolOutput } from '@/lib/tools/contracts';
import type { FreeTestosteroneInput } from '@/lib/tools/schemas/tool-057-free-testosterone-manager';
import { FREE_T_CONSTANTS } from '@/lib/tools/engines/tool-057-free-testosterone-manager';
import type {
  FreeTestosteroneBuildOptions,
  FreeTestosteroneDescriptiveResult,
} from '@/lib/tools/r6/tool-057-free-testosterone-manager-pipeline';
import { runFreeTestosterone } from '@/lib/tools/r6/tool-057-free-testosterone-manager-pipeline';
import {
  TOOL_057_CAPABILITY,
  TOOL_057_CROSS_TOOL_LINKS,
  TOOL_057_CSV_FILENAME,
  TOOL_057_FORMULA_SOURCES,
  TOOL_057_SOURCES,
  buildFreeTestosteroneCsv,
  evaluateFreeTestosteroneDraft,
  type Tool057UiState,
} from '@/lib/tools/r6/tool-057-free-testosterone-manager-contract';
import i18nJson from '@/i18n/tool-057-free-testosterone-manager.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

type BoxSource = 'engine' | 'static' | 'not_available';

interface BoxDefinition {
  n: number;
  id: string;
  titleKey: string;
  source: BoxSource;
  content: React.ReactNode;
}

interface ToolLink {
  slug: string;
  titleEn: string;
  titleAr: string;
}

export interface Tool057GeniusProps {
  locale: 'ar' | 'en';
  state: Tool057UiState;
  input: FreeTestosteroneInput | null;
  output: ToolOutput<FreeTestosteroneDescriptiveResult> | null;
  options: FreeTestosteroneBuildOptions;
  prevTool: ToolLink;
  nextTool: ToolLink;
}

const SOURCE_BADGES: Record<BoxSource, { en: string; ar: string; className: string }> = {
  engine: {
    en: 'engine',
    ar: 'المحرك',
    className: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
  },
  static: {
    en: 'static',
    ar: 'ثابت',
    className: 'bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300',
  },
  not_available: {
    en: 'NOT_AVAILABLE',
    ar: 'غير متاح',
    className: 'bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  },
};

const BOX_TINT = [
  'bg-zinc-900/60 border-zinc-800',
  'bg-rose-950/20 border-rose-900',
  'bg-blue-950/20 border-blue-900',
  'bg-zinc-900/60 border-zinc-800',
  'bg-cyan-950/20 border-cyan-900',
  'bg-cyan-950/20 border-cyan-900',
  'bg-orange-950/20 border-orange-900',
  'bg-teal-950/20 border-teal-900',
  'bg-purple-950/20 border-purple-900',
  'bg-zinc-900/60 border-zinc-800',
  'bg-zinc-900/60 border-zinc-800',
  'bg-yellow-950/20 border-yellow-900',
];

const CORE_MARK: Record<number, string> = { 2: 'c1', 3: 'c2', 7: 'c3', 9: 'c4', 12: 'c5' };

const CONSTANT_LINE = [
  `M=${FREE_T_CONSTANTS.TESTOSTERONE_MOLAR_MASS_G_PER_MOL} g/mol`,
  `k=${FREE_T_CONSTANTS.ALBUMIN_BINDING_COEFFICIENT_L_PER_G} L/g`,
  `offset=+${FREE_T_CONSTANTS.ALBUMIN_BINDING_OFFSET}`,
  `1 ng/dL=${FREE_T_CONSTANTS.NG_DL_TO_NMOL_L.toFixed(7)} nmol/L`,
  `1 nmol/L=${FREE_T_CONSTANTS.NMOL_L_TO_PG_ML} pg/mL`,
].join(' · ');

export default function Tool057Genius({
  locale,
  state,
  input,
  output,
  options,
  prevTool,
  nextTool,
}: Tool057GeniusProps) {
  const t = pickToolI18n(i18nJson, locale);
  const isAr = locale === 'ar';
  const [compact, setCompact] = useState(false);
  const [altTotal, setAltTotal] = useState('');
  const result = output?.result ?? null;

  const renderPrimary = (): React.ReactNode => (
    <div className="space-y-2 text-sm">
      {result && input ? (
        <>
          <p dir="ltr" className="font-mono text-2xl font-black text-zinc-100">
            {result.free_t_pg_ml_display} pg/mL
          </p>
          <p className="text-[11px] text-zinc-400">
            {t.box2_share}: <span dir="ltr" className="font-mono">{result.free_t_pct_display}%</span>
          </p>
          <p className="text-[11px] text-zinc-400">{t.box2_formula_value}</p>
          <p className="text-xs font-bold text-amber-300">{t.clinical_not_available}</p>
          <p className="text-[10px] text-zinc-500">{t.box2_not_measured}</p>
        </>
      ) : (
        <p className="text-xs text-zinc-400">{t.state_hint_empty}</p>
      )}
    </div>
  );

  const altDraft = {
    totalTestNgDl: altTotal,
    shbgNmolL: input ? String(input.shbg_nmol_l) : '',
    albuminGDl: input ? String(input.albumin_g_dl) : '',
  };
  const altEvaluation = evaluateFreeTestosteroneDraft(altDraft);
  const scenario =
    input && altEvaluation.state === 'READY'
      ? runFreeTestosterone(altEvaluation.input, options)
      : null;
  const scenarioResult = scenario && scenario.ok ? scenario.output.result : null;
  const delta =
    scenarioResult && result
      ? Math.round((scenarioResult.free_t_pg_ml - result.free_t_pg_ml) * 10) / 10
      : null;

  const renderWhatIf = (): React.ReactNode => {
    if (!input || !result) {
      return <p className="text-xs text-zinc-400">{t.box5_not_available}</p>;
    }
    const altInvalid = altTotal.trim() !== '' && altEvaluation.state === 'INVALID';
    return (
      <div data-r6-panel="what-if" className="space-y-2 text-sm">
        <p className="text-[11px] text-zinc-400">{t.box5_intro}</p>
        <label className="block text-[10px] font-bold text-zinc-500">
          {t.box5_alt_label}
          <input
            data-r6-whatif="total"
            type="number"
            inputMode="decimal"
            min={10}
            max={3000}
            step={1}
            value={altTotal}
            onChange={(event) => setAltTotal(event.target.value)}
            aria-invalid={altInvalid ? true : undefined}
            className="mt-1 w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1 font-mono text-xs text-zinc-100 focus:border-lime-500 focus:outline-none focus:ring-2 focus:ring-lime-400"
          />
          <span className="mt-1 block text-[10px] font-normal text-zinc-500">{t.box5_alt_help}</span>
        </label>
        {altInvalid && <p className="text-[11px] font-bold text-red-400">{t.box5_invalid}</p>}
        {scenarioResult && (
          <div data-r6-whatif-result="true" className="rounded border border-cyan-900 bg-cyan-950/40 p-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-cyan-300">{t.box5_scenario}</p>
            <p dir="ltr" className="font-mono text-xl font-black text-cyan-100">
              {scenarioResult.free_t_pg_ml_display} pg/mL · {scenarioResult.free_t_pct_display}%
            </p>
            <p className="text-[10px] text-cyan-200">
              {t.box5_delta}: <span dir="ltr" className="font-mono">{delta !== null && delta > 0 ? '+' : ''}{delta} pg/mL</span>
            </p>
          </div>
        )}
        <p className="text-[10px] text-zinc-500">{t.box5_label}</p>
      </div>
    );
  };

  const boxes: BoxDefinition[] = [
    {
      n: 1,
      id: 'kpi',
      titleKey: 'box1_title',
      source: 'engine',
      content: (
        <div className="space-y-1 text-sm">
          <p className="font-mono font-bold text-zinc-100">
            {t.kpi_free_t}:{' '}
            {result ? `${result.free_t_pg_ml_display} pg/mL` : t.not_available}
          </p>
          <p className="font-mono text-xs text-zinc-300">
            {t.kpi_free_pct}: {result ? `${result.free_t_pct_display}%` : t.not_available}
          </p>
          <p className="text-[11px] text-zinc-400">{t.box1_note}</p>
        </div>
      ),
    },
    { n: 2, id: 'primary', titleKey: 'box2_title', source: 'engine', content: renderPrimary() },
    {
      n: 3,
      id: 'calculated',
      titleKey: 'box3_title',
      source: 'static',
      content: (
        <div className="space-y-2 text-sm">
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.box3_formula_title}</p>
          <p dir="ltr" className="font-mono text-[11px] text-zinc-300">{t.box3_formula}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.box3_constants_title}</p>
          <p dir="ltr" data-r6-constants="true" className="font-mono text-[10px] text-zinc-400">
            {CONSTANT_LINE}
          </p>
          <p className="text-[11px] text-zinc-400">{t.box3_constants}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.box3_conversion_title}</p>
          <p className="text-[11px] text-zinc-400">{t.box3_conversion}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.box3_assumptions_title}</p>
          <p className="text-[11px] text-zinc-400">{t.box3_assumptions}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.box3_uncertainty_title}</p>
          <p className="text-[11px] text-zinc-400">{t.box3_uncertainty}</p>
        </div>
      ),
    },
    {
      n: 4,
      id: 'inputs',
      titleKey: 'box4_title',
      source: 'static',
      content: (
        <div data-r6-panel="inputs" className="space-y-2 text-sm">
          {input && result ? (
            <ul className="space-y-1 text-[11px] text-zinc-300">
              <li>
                {t.total_test_ng_dl}: <span dir="ltr" className="font-mono">{input.total_test_ng_dl}</span> →{' '}
                <span dir="ltr" className="font-mono">{result.total_test_nmol_l.toFixed(4)} nmol/L</span>
              </li>
              <li>
                {t.shbg_nmol_l}: <span dir="ltr" className="font-mono">{input.shbg_nmol_l} nmol/L</span>
              </li>
              <li>
                {t.albumin_g_dl}: <span dir="ltr" className="font-mono">{input.albumin_g_dl} g/dL → {result.albumin_g_l} g/L</span>
              </li>
              <li>
                {t.result_binding_capacity}:{' '}
                <span dir="ltr" className="font-mono">{result.albumin_binding_capacity_nmol_l.toFixed(4)} nmol/L</span>
              </li>
            </ul>
          ) : (
            <p className="text-xs text-zinc-400">{t.box4_empty}</p>
          )}
          <p className="text-[10px] text-zinc-500">{t.box4_source}</p>
        </div>
      ),
    },
    { n: 5, id: 'what-if', titleKey: 'box5_title', source: 'engine', content: renderWhatIf() },
    {
      n: 6,
      id: 'sensitivity',
      titleKey: 'box6_title',
      source: 'not_available',
      content: (
        <div data-r6-panel="sensitivity" className="space-y-1 text-sm">
          <p className="text-xs text-zinc-400">{t.box6_not_available}</p>
          <p className="text-[11px] text-zinc-500">{t.box6_note}</p>
        </div>
      ),
    },
    {
      n: 7,
      id: 'safety',
      titleKey: 'box7_title',
      source: 'static',
      content: (
        <div className="space-y-2 text-sm">
          <p className="text-xs font-bold text-amber-300">{t.box7_no_assessment}</p>
          <p className="text-[11px] text-zinc-400">{t.box7_no_range}</p>
          <p className="text-[11px] font-bold text-zinc-200">{t.box7_no_protocol}</p>
          <p className="text-[11px] text-zinc-400">{t.box7_no_dosing}</p>
          <p className="text-[11px] font-bold text-amber-200">{t.box7_urgent}</p>
          <p className="text-[11px] text-zinc-400">{t.box7_do_not}</p>
        </div>
      ),
    },
    {
      n: 8,
      id: 'cross-tool',
      titleKey: 'box8_title',
      source: 'static',
      content: (
        <div data-r6-panel="cross-tool" className="space-y-2 text-sm">
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.box8_intro}</p>
          {TOOL_057_CROSS_TOOL_LINKS.map((link) => (
            <div key={link.targetToolId} className="rounded border border-zinc-800 bg-zinc-950/60 p-2">
              <p className="text-[11px] font-bold text-zinc-200">{t[link.targetTitleKey]}</p>
              <p className="text-[11px] text-zinc-400">{t.box8_manual}</p>
              <p className="text-[11px] text-zinc-400">{t.box8_no_transfer}</p>
              <p className="text-[10px] text-zinc-500">{t.box8_freshness}: {link.freshnessRule}</p>
              <p className="text-[10px] text-zinc-500">{t.box8_stale}: {link.staleAction}</p>
            </div>
          ))}
          <p className="text-[11px] text-zinc-400">
            <a className="text-cyan-300 underline" href={`/smarttools/${prevTool.slug}`}>
              {isAr ? prevTool.titleAr : prevTool.titleEn}
            </a>
            {' · '}
            <a className="text-cyan-300 underline" href={`/smarttools/${nextTool.slug}`}>
              {isAr ? nextTool.titleAr : nextTool.titleEn}
            </a>
          </p>
          <p className="text-[10px] text-zinc-500">
            {t.box8_calculated_at}: {output ? output.calculatedAt : t.state_hint_empty}
          </p>
        </div>
      ),
    },
    {
      n: 9,
      id: 'sources',
      titleKey: 'box9_title',
      source: 'not_available',
      content: (
        <div className="space-y-2 text-sm">
          <p className="text-xs font-bold text-zinc-200">
            {TOOL_057_SOURCES.length === 0 ? t.box9_no_source : t.box9_pending}
          </p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.box9_bibliographic}</p>
          <ul className="space-y-1 text-[11px] text-zinc-300">
            {TOOL_057_FORMULA_SOURCES.map((source) => (
              <li key={source.id}>
                <span dir="ltr" className="font-mono text-[10px] text-zinc-400">
                  {source.id}</span>{' '}
                {source.title}. <em>{source.publisher}</em> {source.year};{source.volume}:{source.pages}.
              </li>
            ))}
          </ul>
          <p className="text-[11px] font-bold text-amber-300">{t.box9_pending}</p>
          <p className="text-[11px] text-zinc-400">{t.box9_no_clinical}</p>
        </div>
      ),
    },
    {
      n: 10,
      id: 'export',
      titleKey: 'box10_title',
      source: 'static',
      content: (
        <div data-r6-panel="export" className="space-y-2 text-sm">
          <p className="text-[11px] text-zinc-400">{t.box10_intro}</p>
          <button
            type="button"
            data-r6-action="export"
            disabled={!result || !input}
            onClick={() => {
              if (!result || !input) return;
              if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
              const csv = buildFreeTestosteroneCsv(input, result, output?.calculatedAt ?? options.calculatedAt);
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = TOOL_057_CSV_FILENAME;
              document.body.appendChild(link);
              link.click();
              link.remove();
              URL.revokeObjectURL(url);
            }}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-bold text-zinc-100 hover:bg-zinc-700 disabled:opacity-40"
          >
            {t.box10_button}
          </button>
          <p className="text-[11px] text-zinc-500">{result ? t.box10_note : t.box10_unavailable}</p>
        </div>
      ),
    },
    {
      n: 11,
      id: 'history',
      titleKey: 'box11_title',
      source: 'not_available',
      content: <p className="text-xs text-zinc-400">{t.box11_na}</p>,
    },
    {
      n: 12,
      id: 'next-actions',
      titleKey: 'box12_title',
      source: 'static',
      content: (
        <div className="space-y-2 text-sm">
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.box12_next_step}</p>
          <p className="text-xs text-zinc-300">{t.box12_not_protocol}</p>
          <p className="text-[11px] text-zinc-400">{t.box12_referral}</p>
          <p className="text-[10px] text-zinc-500">{t.box12_limitation}</p>
          <p className="text-[10px] text-zinc-500">{t.box12_rating_na}</p>
          <div className="rounded border border-zinc-800 bg-zinc-950/70 p-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">{t.capability_title}</p>
            <ul className="mt-1 space-y-1 text-[11px] text-zinc-300">
              <li>{t.capability_can}</li>
              <li>{t.capability_cannot}</li>
              <li>{t.capability_sources}</li>
              <li>{t.capability_why}</li>
              <li>{t.capability_cost}</li>
              <li>{t.capability_stop}</li>
              <li>{t.capability_restore}</li>
              <li>
                {t.capability_evidence}: {TOOL_057_CAPABILITY.evidence}
              </li>
            </ul>
          </div>
        </div>
      ),
    },
  ];

  const visible = compact ? [boxes[1], boxes[2], boxes[6], boxes[8], boxes[11]] : boxes;

  return (
    <section
      className="mt-8 space-y-4"
      aria-label={t.genius_section_label}
      data-r6-genius="tool-057"
      data-r6-genius-state={state}
      data-r6-persistence="none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">
          {compact ? t.genius_title_compact : t.genius_title}
        </h2>
        <div className="flex gap-2" role="group" aria-label={t.genius_mode_label}>
          <button
            type="button"
            onClick={() => setCompact(true)}
            aria-pressed={compact}
            className={`rounded px-3 py-1 text-xs font-bold ${compact ? 'bg-lime-500 text-slate-950' : 'bg-zinc-800 text-zinc-200'}`}
          >
            {t.genius_compact}
          </button>
          <button
            type="button"
            onClick={() => setCompact(false)}
            aria-pressed={!compact}
            className={`rounded px-3 py-1 text-xs font-bold ${!compact ? 'bg-lime-500 text-slate-950' : 'bg-zinc-800 text-zinc-200'}`}
          >
            {t.genius_full}
          </button>
        </div>
      </div>
      {visible.map((box) => {
        const badge = SOURCE_BADGES[box.source];
        return (
          <article
            key={box.id}
            data-r6-box={String(box.n)}
            data-r6-box-id={box.id}
            data-r6-box-source={box.source}
            {...(CORE_MARK[box.n] ? { 'data-r6-core': CORE_MARK[box.n] } : {})}
            className={`rounded border p-4 ${BOX_TINT[box.n - 1] ?? BOX_TINT[0]}`}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold">
                <span className="me-1 font-mono text-zinc-500">{box.n}.</span>
                {t[box.titleKey]}
              </h3>
              <span
                className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badge.className}`}
              >
                {isAr ? badge.ar : badge.en}
              </span>
            </div>
            {box.content}
          </article>
        );
      })}
    </section>
  );
}
