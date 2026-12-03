'use client';
/**
 * Tool #076 GENIUS-12. Twelve descriptive boxes; CORE-5 is [2,3,7,9,12].
 * Unavailable capabilities are explicit NOT_AVAILABLE, never shell filler.
 */
import React from 'react';
import type { BloodViscosityResult } from '@/lib/tools/schemas/tool-076-blood-viscosity-calculator';

const CORE_BOXES = new Set([2, 3, 7, 9, 12]);

interface Props {
  result: BloodViscosityResult | null;
  state: string;
  completeCount: number;
  t: Record<string, unknown>;
  isRtl: boolean;
  canExport: boolean;
  onExport: () => void;
}

export default function Tool076Genius({ result, state, completeCount, t, isRtl, canExport, onExport }: Props) {
  const measured = result?.measured_viscosity ?? null;
  const text = (key: string): string => String(t[key]);

  const boxes: Array<{ key: string; title: string; body: React.ReactNode }> = [
    {
      key: 'primary',
      title: text('genius_primary'),
      body: result
        ? <p data-r6-genius-hematocrit><strong>{result.hematocrit_pct} %</strong> — {text('genius_primary_note')}</p>
        : <p>{text('genius_waiting')}</p>,
    },
    {
      key: 'inputs',
      title: text('genius_inputs'),
      body: <p>{text('genius_inputs_note')} <strong>{completeCount}/12</strong></p>,
    },
    {
      key: 'provenance',
      title: text('genius_provenance'),
      body: <p>{measured ? text('genius_provenance_measured') + ' ' + measured.provenance_status : text('genius_provenance_none')}</p>,
    },
    {
      key: 'presentation',
      title: text('genius_presentation'),
      body: <p>{text('genius_presentation_note')}</p>,
    },
    {
      key: 'safety',
      title: text('genius_safety'),
      body: <p>{text('genius_safety_note')}</p>,
    },
    {
      key: 'evidence',
      title: text('genius_evidence'),
      body: <p>{text('genius_evidence_note')}</p>,
    },
    {
      key: 'measured',
      title: text('genius_measured'),
      body: measured
        ? (
          <div>
            <p><strong>{measured.value} {measured.unit}</strong> · {measured.specimen}</p>
            <p className="text-[10px] text-zinc-500">{text('genius_measured_note')}</p>
          </div>
        )
        : <p>{text('genius_measured_none')}</p>,
    },
    {
      key: 'export',
      title: text('genius_export'),
      body: (
        <div className="space-y-1">
          <p>{text('genius_export_note')}</p>
          <button
            type="button"
            data-r6-genius-export
            onClick={onExport}
            disabled={!canExport}
            className="rounded border border-zinc-400 px-2 py-1 text-[10px] font-semibold disabled:opacity-40"
          >
            {text('button_export')}
          </button>
        </div>
      ),
    },
    {
      key: 'clinical',
      title: text('genius_clinical'),
      body: (
        <div data-r6-genius-clinical="NOT_AVAILABLE">
          <p><strong>NOT_AVAILABLE</strong></p>
          <p className="text-[10px] text-zinc-500">{text('reason_model')}</p>
        </div>
      ),
    },
    {
      key: 'data-quality',
      title: text('genius_data_quality'),
      body: <p><strong>not_assessed</strong> — {text('genius_data_quality_note')}</p>,
    },
    {
      key: 'actions',
      title: text('genius_actions'),
      body: <p>{text('genius_actions_note')}</p>,
    },
    {
      key: 'scope',
      title: text('genius_scope'),
      body: <p>{text('genius_scope_note')}</p>,
    },
  ];

  return (
    <section aria-label={text('aria_genius')} data-r6-genius="12" data-r6-genius-state={state} className="space-y-3" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="space-y-1">
        <h2 className="text-lg font-semibold">{text('genius_title')}</h2>
        <p className="text-xs text-zinc-500">{text('genius_subtitle')}</p>
        <p className="text-[10px] text-zinc-500">{text('state_label')}: {state} · {completeCount}/12</p>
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
              <h3 className="mb-1 text-xs font-semibold">
                {boxNumber}. {box.title}
                {core ? <span className="ms-2 rounded bg-zinc-200 px-1 text-[9px] dark:bg-zinc-800">{text('core_label')}</span> : null}
              </h3>
              <div className="text-xs text-zinc-600 dark:text-zinc-400">{box.body}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
