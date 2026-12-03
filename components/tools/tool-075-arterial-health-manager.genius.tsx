'use client';
/** Tool #075 GENIUS-12 shell: arithmetic record, no score or stiffness claim. */
import React from 'react';
import type { ArterialHealthResult } from '@/lib/tools/schemas/tool-075-arterial-health-manager';

interface Props {
  result: ArterialHealthResult | null;
  state: string;
  completeCount: number;
  t: Record<string, unknown>;
  isRtl: boolean;
  canExport: boolean;
  onExport: () => void;
}

const CORE_BOXES = new Set([2, 3, 7, 9, 12]);

export default function Tool075Genius({
  result,
  state,
  completeCount,
  t,
  isRtl,
}: Props) {
  const na = String(t.genius_not_available);
  const ratio = (value: number | null | undefined): string => (typeof value === 'number' ? String(value) : na);
  const boxes = [
    <div key="input">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_input)}</p>
      <p className="text-sm font-semibold">{result ? result.systolic_mmhg + ' / ' + result.diastolic_mmhg : na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.genius_recorded)}</p>
    </div>,
    <div key="bp">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_bp)}</p>
      <p className="text-sm font-semibold">{result ? result.category : na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.category_label)}</p>
    </div>,
    <div key="pp">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_pp)}</p>
      <p className="text-sm font-semibold">{result ? result.pulse_pressure + ' mmHg' : na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">SBP − DBP</p>
    </div>,
    <div key="map">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_map)}</p>
      <p className="text-sm font-semibold">{result ? result.mean_arterial_pressure + ' mmHg' : na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">DBP + (SBP − DBP) ÷ 3</p>
    </div>,
    <div key="tc">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_tc)}</p>
      <p className="text-sm font-semibold">{ratio(result?.tc_to_hdl_ratio)}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.ratio_help)}</p>
    </div>,
    <div key="tg">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_tg)}</p>
      <p className="text-sm font-semibold">{ratio(result?.tg_to_hdl_ratio)}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.ratio_help)}</p>
    </div>,
    <div key="context">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_context)}</p>
      <p className="text-sm font-semibold">
        {result?.age === null || result?.age === undefined ? na : result.age + ' ' + String(t.unit_years)}
        {' / '}
        {result?.smoker === null || result?.smoker === undefined ? na : result.smoker ? String(t.smoker_yes) : String(t.smoker_no)}
      </p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.genius_unscored)}</p>
    </div>,
    <div key="risk">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_risk)}</p>
      <p className="text-sm font-semibold">{na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.risk_reason)}</p>
    </div>,
    <div key="stiffness">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_stiffness)}</p>
      <p className="text-sm font-semibold">{na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.stiffness_reason)}</p>
    </div>,
    <div key="lipid">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_lipid)}</p>
      <p className="text-sm font-semibold">{na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.lipid_reason)}</p>
    </div>,
    <div key="diagnosis">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_diagnosis)}</p>
      <p className="text-sm font-semibold">{na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.reason_diagnosis)}</p>
    </div>,
    <div key="emergency">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.genius_emergency)}</p>
      <p className="text-sm font-semibold">{na}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.reason_emergency)}</p>
    </div>,
  ];

  return (
    <section aria-label={String(t.aria_genius)} data-r6-genius="12" className="space-y-3" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="space-y-1">
        <h2 className="text-lg font-semibold">{String(t.genius_title)}</h2>
        <p className="text-xs text-zinc-500">{String(t.genius_subtitle)}</p>
        <p className="text-[10px] text-zinc-500">{String(t.state_label)}: {state} · {completeCount}/7</p>
      </header>
      <div className="grid gap-3 md:grid-cols-2">
        {boxes.map((box, index) => {
          const boxNumber = index + 1;
          const core = CORE_BOXES.has(boxNumber) ? 'c' + boxNumber : undefined;
          return (
            <div
              key={box.key}
              data-r6-box={boxNumber}
              data-core={core}
              className="rounded-lg border border-zinc-300 p-3 dark:border-zinc-700"
            >
              {box}
            </div>
          );
        })}
      </div>
    </section>
  );
}
