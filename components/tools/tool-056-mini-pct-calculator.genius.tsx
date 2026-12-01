'use client';
import React, { useState } from 'react';
import type { ToolOutput } from '@/lib/tools/contracts';
import type { MiniPctInput } from '@/lib/tools/schemas/tool-056-mini-pct-calculator';
import type {
  MiniPctBuildOptions,
  MiniPctDescriptiveResult,
} from '@/lib/tools/r6/tool-056-mini-pct-calculator-pipeline';
import { MINI_PCT_RESULT_UNIT } from '@/lib/tools/r6/tool-056-mini-pct-calculator-pipeline';
import {
  TOOL_056_CAPABILITY,
  TOOL_056_CROSS_TOOL_LINKS,
  TOOL_056_SOURCES,
  buildMiniPctCsv,
  type Tool056CsvLabels,
  type Tool056UiState,
} from '@/lib/tools/r6/tool-056-mini-pct-calculator-contract';
import i18nJson from '@/i18n/tool-056-mini-pct-calculator.json';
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

export interface Tool056GeniusProps {
  locale: 'ar' | 'en';
  state: Tool056UiState;
  input: MiniPctInput | null;
  output: ToolOutput<MiniPctDescriptiveResult> | null;
  options: MiniPctBuildOptions;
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

export default function Tool056Genius({
  locale,
  state,
  input,
  output,
  options,
  prevTool,
  nextTool,
}: Tool056GeniusProps) {
  const t = pickToolI18n(i18nJson, locale);
  const isAr = locale === 'ar';
  const [compact, setCompact] = useState(false);
  const result = output?.result ?? null;

  const csvLabels: Tool056CsvLabels = {
    lastDoseDate: t.csv_last_dose_date,
    statedInterval: t.csv_stated_interval,
    statedDuration: t.csv_stated_duration,
    intervalEnd: t.csv_interval_end,
    durationEnd: t.csv_duration_end,
    totalDays: t.csv_total_days,
    clinical: t.csv_clinical,
    notAvailable: t.csv_not_available,
  };

  const renderPrimary = (): React.ReactNode => (
    <div data-r6-core="c1" className="space-y-2 text-sm">
      {result && input ? (
        <>
          <p dir="ltr" className="font-mono text-2xl font-black text-zinc-100">
            {result.interval_end_date} → {result.duration_end_date}
          </p>
          <p className="text-[11px] text-zinc-400">
            {t.box2_total}: {result.total_days} {MINI_PCT_RESULT_UNIT}
          </p>
          <p className="text-[11px] text-zinc-400">{t.box2_formula_value}</p>
          <p className="text-xs font-bold text-amber-300">{t.clinical_not_available}</p>
          <p className="text-[10px] text-zinc-500">{t.result_origin_user}</p>
        </>
      ) : (
        <p className="text-xs text-zinc-400">{t.state_hint_empty}</p>
      )}
    </div>
  );

  const boxes: BoxDefinition[] = [
    {
      n: 1,
      id: 'kpi',
      titleKey: 'box1_title',
      source: 'engine',
      content: (
        <div className="space-y-1 text-sm">
          <p className="font-mono font-bold text-zinc-100">
            {t.kpi_total}: {result ? `${result.total_days} ${MINI_PCT_RESULT_UNIT}` : t.not_available}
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
        <div data-r6-core="c2" className="space-y-2 text-sm">
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">
            {t.box3_formula_title}
          </p>
          <p className="text-[11px] text-zinc-300">{t.box3_formula}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">
            {t.box3_assumptions_title}
          </p>
          <p className="text-[11px] text-zinc-400">{t.box3_assumptions_body}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">
            {t.box3_uncertainty_title}
          </p>
          <p className="text-[11px] text-zinc-400">{t.box3_uncertainty_body}</p>
        </div>
      ),
    },
    {
      n: 4,
      id: 'inputs',
      titleKey: 'box4_title',
      source: 'static',
      content: (
        <div data-r6-core="inputs" className="space-y-2 text-sm">
          {input ? (
            <ul className="space-y-1 text-[11px] text-zinc-300">
              <li>
                {t.last_dose_date}: <span className="font-mono">{input.last_dose_date}</span>
              </li>
              <li>
                {t.stated_interval_days}:{' '}
                <span className="font-mono">{input.stated_interval_days}</span> {t.days_unit}
              </li>
              <li>
                {t.stated_duration_days}:{' '}
                <span className="font-mono">{input.stated_duration_days}</span> {t.days_unit}
              </li>
            </ul>
          ) : (
            <p className="text-xs text-zinc-400">{t.box4_empty}</p>
          )}
        </div>
      ),
    },
    {
      n: 5,
      id: 'what-if',
      titleKey: 'box5_title',
      source: 'not_available',
      content: (
        <div data-r6-core="what-if" className="space-y-1 text-sm">
          <p className="text-xs text-zinc-400">{t.box5_not_available}</p>
        </div>
      ),
    },
    {
      n: 6,
      id: 'sensitivity',
      titleKey: 'box6_title',
      source: 'not_available',
      content: (
        <div data-r6-core="sensitivity" className="space-y-1 text-sm">
          <p className="text-xs text-zinc-400">{t.box6_not_available}</p>
          <p className="text-[11px] text-zinc-500">{t.box6_note}</p>
        </div>
      ),
    },
    {
      n: 7,
      id: 'safety',
      titleKey: 'box7_title',
      source: 'engine',
      content: (
        <div data-r6-core="c3" className="space-y-2 text-sm">
          <p className="text-xs font-bold text-amber-300">{t.box7_no_assessment}</p>
          <p className="text-[11px] font-bold text-zinc-200">{t.box7_no_protocol}</p>
          <p className="text-[11px] text-zinc-400">{t.box7_no_dosing}</p>
          <p className="text-[11px] text-zinc-400">{t.box7_no_washout}</p>
          <p className="text-[11px] font-bold text-zinc-300">{t.box7_do_not}</p>
        </div>
      ),
    },
    {
      n: 8,
      id: 'cross-tool',
      titleKey: 'box8_title',
      source: 'static',
      content: (
        <div data-r6-core="cross-tool" className="space-y-2 text-sm">
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">
            {t.box8_intro}
          </p>
          {TOOL_056_CROSS_TOOL_LINKS.map((link) => (
            <div key={link.targetToolId} className="rounded border border-zinc-800 bg-zinc-950/60 p-2">
              <p className="text-[11px] font-bold text-zinc-200">{t[link.targetTitleKey]}</p>
              <p className="text-[11px] text-zinc-400">{t.box8_manual}</p>
              <p className="text-[11px] text-zinc-400">{t.box8_no_transfer}</p>
              <p className="text-[10px] text-zinc-500">
                {t.box8_freshness}: {t.box8_freshness_value}
              </p>
              <p className="text-[10px] text-zinc-500">
                {t.box8_stale}: {t.box8_stale_value}
              </p>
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
        <div data-r6-core="c4" className="space-y-2 text-sm">
          <p className="text-xs font-bold text-zinc-200">
            {TOOL_056_SOURCES.length === 0 ? t.box9_no_source : t.box9_claims_pending}
          </p>
          <p className="text-[11px] text-zinc-400">{t.box9_claims_pending}</p>
          <p className="text-[11px] text-zinc-400">{t.box9_no_protocol}</p>
        </div>
      ),
    },
    {
      n: 10,
      id: 'export',
      titleKey: 'box10_title',
      source: 'static',
      content: (
        <div data-r6-core="export" className="space-y-2 text-sm">
          <p className="text-[11px] text-zinc-400">{t.box10_intro}</p>
          <button
            type="button"
            data-r6-action="export"
            disabled={!result || !input}
            onClick={() => {
              if (!result || !input) return;
              if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') return;
              const csv = buildMiniPctCsv(
                input,
                {
                  intervalEndDate: result.interval_end_date,
                  durationEndDate: result.duration_end_date,
                  totalDays: result.total_days,
                },
                output?.calculatedAt ?? options.calculatedAt,
                csvLabels,
              );
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = 'tool-056-mini-pct-calculator.csv';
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
        <div data-r6-core="c5" className="space-y-2 text-sm">
          <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">
            {t.box12_next_step}
          </p>
          <p className="text-xs text-zinc-300">{t.box12_not_protocol}</p>
          <p className="text-[11px] text-zinc-400">{t.box12_referral}</p>
          <p className="text-[10px] text-zinc-500">{t.box12_rating_na}</p>
          <div className="rounded border border-zinc-800 bg-zinc-950/70 p-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-zinc-500">
              {t.capability_title}
            </p>
            <ul className="mt-1 space-y-1 text-[11px] text-zinc-300">
              <li>{t.capability_can}</li>
              <li>{t.capability_cannot}</li>
              <li>{t.capability_sources}</li>
              <li>{t.capability_why}</li>
              <li>{t.capability_cost}</li>
              <li>{t.capability_stop}</li>
              <li>{t.capability_restore}</li>
              <li>
                {t.capability_evidence}: {TOOL_056_CAPABILITY.evidence}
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
      data-r6-genius="tool-056"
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
