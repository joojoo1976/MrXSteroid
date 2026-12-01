'use client';
/** Tool #067 GENIUS-12 shell: descriptive same-unit quotient, no balance model. */
import React, { useState } from 'react';
import {
  TOOL_067_CROSS_TOOL_LINKS,
  TOOL_067_MAX_T,
  TOOL_067_MIN_T,
  parseDecimalText,
} from '@/lib/tools/r6/tool-067-estrogen-balance-calculator-contract';
import { requireTool } from '@/lib/tools/registry';
import type { EstrogenBalanceDescriptiveResult } from '@/lib/tools/schemas/tool-067-estrogen-balance-calculator';

interface Props {
  result: EstrogenBalanceDescriptiveResult | null;
  state: string;
  t: Record<string, unknown>;
  isRtl: boolean;
  canExport: boolean;
  onExport: () => void;
}

export default function Tool067Genius({
  result,
  state,
  t,
  isRtl,
  canExport,
  onExport,
}: Props) {
  const [whatIf, setWhatIf] = useState('');
  const whatIfParsed = parseDecimalText(whatIf, TOOL_067_MIN_T, TOOL_067_MAX_T);
  const hypotheticalT = whatIfParsed.status === 'valid' ? whatIfParsed.value : null;
  const whatIfQuotient = result && hypotheticalT !== null
    ? Math.round(((hypotheticalT * 10) / result.estradiol_pg_ml) * 100) / 100
    : null;

  const related = TOOL_067_CROSS_TOOL_LINKS.map((link) => ({
    slug: link.targetSlug,
    href: requireTool(link.targetSlug).href,
    label: String(t[link.labelKey]),
    reason: String(t[link.reasonKey]),
  }));

  const boxes = [
    <div key="kpi">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_kpi)}</p>
      <p className="text-sm font-semibold">
        {result ? result.same_unit_mass_concentration_quotient.toFixed(2) : String(t.not_available)}
      </p>
      <p className="text-[10px] text-zinc-500">{String(t.kpi_caption)}</p>
    </div>,
    <div key="primary">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_primary)}</p>
      <p className="text-sm font-semibold">{String(t.primary_label)}</p>
      <p className="mt-1 font-mono text-lg">{result ? result.same_unit_mass_concentration_quotient.toFixed(2) : String(t.not_available)}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.primary_caption)}</p>
    </div>,
    <div key="formula">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_formula)}</p>
      <p className="whitespace-pre-line font-mono text-[10px]">{String(t.formula_body)}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.formula_note)}</p>
    </div>,
    <div key="inputs">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_inputs)}</p>
      <p className="text-xs">{result ? String(t.inputs_recorded) : String(t.inputs_missing)}</p>
      <p className="text-[10px] text-zinc-500">{String(t.inputs_note)}</p>
    </div>,
    <div key="whatif">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_whatif)}</p>
      <label className="mt-1 block text-[10px]">
        <span className="sr-only">{String(t.whatif_label)}</span>
        <input
          type="text"
          inputMode="decimal"
          dir="ltr"
          value={whatIf}
          onChange={(event) => setWhatIf(event.target.value)}
          placeholder={String(t.whatif_placeholder)}
          aria-label={String(t.whatif_label)}
          data-r6-whatif="true"
          className="w-full rounded border border-zinc-300 bg-transparent p-1.5 text-xs dark:border-zinc-700"
        />
      </label>
      <p data-r6-whatif-result={whatIfQuotient !== null ? 'true' : undefined} className="mt-1 text-[10px] text-zinc-500">
        {whatIfQuotient === null
          ? String(t.whatif_empty)
          : whatIfQuotient.toFixed(2) + ' ' + String(t.unit_dimensionless)}
      </p>
      <p className="text-[10px] text-zinc-500">{String(t.whatif_note)}</p>
    </div>,
    <div key="balance">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_balance)}</p>
      <p className="text-[11px]">{String(t.balance_body)}</p>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.balance_note)}</p>
    </div>,
    <div key="safety">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_safety)}</p>
      <ul className="list-disc ps-4 text-[10px]">
        <li>{String(t.safety_1)}</li>
        <li>{String(t.safety_2)}</li>
        <li>{String(t.safety_3)}</li>
        <li>{String(t.safety_4)}</li>
      </ul>
    </div>,
    <div key="cross">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_cross)}</p>
      <ul className="space-y-1 text-[10px]">
        {related.map((link) => (
          <li key={link.slug}>
            <a className="underline" href={link.href}>{link.label}</a>
            <span className="block text-zinc-500">{link.reason}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.cross_note)}</p>
    </div>,
    <div key="evidence">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_evidence)}</p>
      <p className="text-[10px]">{String(t.evidence_body)}</p>
      <p className="mt-1 font-mono text-[10px] text-amber-600 dark:text-amber-400">{String(t.source_status)}</p>
    </div>,
    <div key="export">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_export)}</p>
      <button
        type="button"
        onClick={onExport}
        disabled={!canExport}
        className="mt-1 rounded border border-zinc-300 px-2 py-1 text-[10px] disabled:opacity-40 dark:border-zinc-700"
      >
        {String(t.export_box_button)}
      </button>
      <p className="mt-1 text-[10px] text-zinc-500">{String(t.export_box_note)}</p>
    </div>,
    <div key="history">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_history)}</p>
      <p className="text-[10px]">{String(t.history_body)}</p>
    </div>,
    <div key="next">
      <p className="text-[10px] uppercase text-zinc-500">{String(t.box_next)}</p>
      <p className="text-[10px] font-medium">{String(t.state_label)}: {state}</p>
      <ul className="mt-1 list-disc ps-4 text-[10px]">
        <li>{String(t.next_1)}</li>
        <li>{String(t.next_2)}</li>
        <li>{String(t.next_3)}</li>
      </ul>
    </div>,
  ];

  return (
    <section aria-label={String(t.aria_genius)} data-r6-genius="12" className="space-y-3" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="space-y-1">
        <h2 className="text-lg font-semibold">{String(t.genius_title)}</h2>
        <p className="text-xs text-zinc-500">{String(t.genius_subtitle)}</p>
      </header>
      <div className="grid gap-3 md:grid-cols-2">
        {boxes.map((box, index) => {
          const boxNumber = index + 1;
          const core =
            boxNumber === 2 ? 'c1' : boxNumber === 3 ? 'c2' : boxNumber === 7 ? 'c3' : boxNumber === 9 ? 'c4' : boxNumber === 12 ? 'c5' : undefined;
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
