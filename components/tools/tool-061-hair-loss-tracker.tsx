'use client';
/**
 * Tool #061 — Hair Loss Tracker.
 * Descriptive surface only. No band, diagnosis, prediction, persistence,
 * AI context or automatic transfer.
 */
import React, { useMemo, useState } from 'react';
import { useToolDisplayPreferences } from './useToolDisplayPreferences';
import { getToolNeighbors, requireTool } from '@/lib/tools/registry';
import {
  TOOL_061_EMPTY_DRAFT,
  TOOL_061_FIELD_CONTRACT,
  evaluateHairLossDraft,
  toTool061UiState,
  type Tool061Draft,
} from '@/lib/tools/r6/tool-061-hair-loss-tracker-contract';
import {
  runHairLossTracker,
  type HairLossBuildOptions,
} from '@/lib/tools/r6/tool-061-hair-loss-tracker-pipeline';
import Tool061Genius from './tool-061-hair-loss-tracker.genius';
import EngineOutputAudit from './r6/EngineOutputAudit';
import i18nJson from '@/i18n/tool-061-hair-loss-tracker.json';
import { pickToolI18n } from '@/lib/tools/i18nHelper';

const TOOL_SLUG = 'tool-061-hair-loss-tracker';

const ISSUE_KEY: Record<string, string> = {
  invalid_number: 'error_number',
  out_of_range: 'error_range',
  too_many: 'error_too_many',
  invalid_option: 'error_option',
  schema_mismatch: 'error_schema',
};

const DIRECTION_KEY: Record<string, string> = {
  increased: 'direction_increased',
  decreased: 'direction_decreased',
  unchanged: 'direction_unchanged',
};

export default function Tool061HairLossTracker() {
  const tool = requireTool(TOOL_SLUG);
  const neighbors = getToolNeighbors(TOOL_SLUG);
  const { locale, unitSystem } = useToolDisplayPreferences();
  const t = pickToolI18n(i18nJson, locale);
  const isRtl = locale === 'ar';
  const [draft, setDraft] = useState<Tool061Draft>(TOOL_061_EMPTY_DRAFT);

  const evaluation = useMemo(() => evaluateHairLossDraft(draft), [draft]);
  const options = useMemo<HairLossBuildOptions>(() => {
    const now = new Date().toISOString();
    return {
      calculatedAt: now,
      recordedAt: now,
      locale,
      unitSystem,
      snapshotType: 'draft',
      timezone: 'UTC',
    };
  }, [locale, unitSystem]);

  const run = useMemo(
    () => (evaluation.input ? runHairLossTracker(evaluation.input, options) : null),
    [evaluation.input, options],
  );
  const output = run?.ok ? run.output : null;
  const state = toTool061UiState(evaluation.state, Boolean(output));
  const result = output?.result ?? null;

  const issueFor = (fieldId: string) => evaluation.issues.find((issue) => issue.field === fieldId);
  const stateTitle = String(t['state_' + state.toLowerCase() + '_title']);
  const stateBody = String(t['state_' + state.toLowerCase() + '_body']);

  const setField = (field: keyof Tool061Draft, value: string) =>
    setDraft((previous) => ({ ...previous, [field]: value }));

  const signed = (value: number): string => {
    const text = value.toFixed(1);
    return value > 0 ? '+' + text : text;
  };

  return (
    <main dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-5xl px-4 py-6">
      <header className="mb-4">
        <h1 className="text-2xl font-black text-zinc-900 dark:text-white">{String(t.tool_name)}</h1>
        <p className="mt-1 max-w-3xl text-xs text-zinc-500">{String(t.subtitle)}</p>
      </header>

      <section aria-labelledby="tool-061-inputs-title" className="mb-4">
        <h2 id="tool-061-inputs-title" className="mb-2 text-sm font-semibold">
          {String(t.inputs_title)}
        </h2>
        <p className="mb-3 text-[11px] text-zinc-500">{String(t.no_defaults)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {TOOL_061_FIELD_CONTRACT.map((spec) => {
            const issue = issueFor(spec.fieldId);
            const errorId = 'tool-061-' + spec.fieldId + '-error';
            const helpId = 'tool-061-' + spec.fieldId + '-help';
            const describedBy = issue ? helpId + ' ' + errorId : helpId;
            const common = {
              'aria-invalid': issue ? 'true' : 'false',
              'aria-describedby': describedBy,
              'data-r6-field': spec.key,
              className:
                'mt-1 w-full rounded-lg border border-zinc-700 bg-white px-2 py-1.5 font-mono text-xs text-zinc-900 dark:bg-zinc-950 dark:text-white',
            } as const;

            return (
              <label key={spec.fieldId} className="block text-start text-[11px] font-bold text-zinc-500">
                {String(t[spec.labelKey])}
                {spec.type === 'counts' ? (
                  <textarea
                    {...common}
                    rows={3}
                    value={draft.weeklyShedCounts}
                    onChange={(event) => setField('weeklyShedCounts', event.target.value)}
                    placeholder={String(t.counts_placeholder)}
                    data-r6-slider="false"
                  />
                ) : (
                  <select
                    {...common}
                    value={draft.norwoodStage}
                    onChange={(event) => setField('norwoodStage', event.target.value)}
                  >
                    {spec.options?.map((option) => (
                      <option key={option.value} value={option.value}>
                        {String(t[option.labelKey])}
                      </option>
                    ))}
                  </select>
                )}
                <span id={helpId} className="mt-0.5 block font-normal text-zinc-500">
                  {String(t[spec.helpKey])}
                  {spec.unitKey ? ' · ' + String(t[spec.unitKey]) : ''}
                </span>
                {issue ? (
                  <span id={errorId} role="alert" className="mt-1 block font-bold text-red-500">
                    {String(t[ISSUE_KEY[issue.code] ?? 'error_schema'])}
                  </span>
                ) : null}
              </label>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="tool-061-state-title"
        aria-live="polite"
        data-r6-state={state}
        className="mb-5 rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
      >
        <h2 id="tool-061-state-title" className="text-sm font-semibold">{stateTitle}</h2>
        <p className="mt-1 text-xs text-zinc-400">{stateBody}</p>
        {evaluation.state === 'PARTIAL' ? (
          <p className="mt-1 text-xs text-zinc-500" data-r6-remaining>
            {String(t.state_partial_hint)}
          </p>
        ) : null}
        {result ? (
          <div className="mt-3 space-y-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] text-zinc-500">{String(t.average_label)}</p>
                <p data-r6-primary="average" className="text-3xl font-semibold">
                  {result.average_weekly_shed.toFixed(1)}
                </p>
                <p className="text-[11px] text-zinc-500">{String(t.average_note)}</p>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-zinc-500">{String(t.entries_label)}</dt>
                  <dd data-r6-entries>{result.entry_count}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">{String(t.range_label)}</dt>
                  <dd data-r6-range>{result.min_weekly_shed + '–' + result.max_weekly_shed}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">{String(t.change_label)}</dt>
                  <dd data-r6-change>{signed(result.reported_change)}</dd>
                </div>
                <div>
                  <dt className="text-zinc-500">{String(t.direction_label)}</dt>
                  <dd data-r6-direction>{String(t[DIRECTION_KEY[result.reported_direction]])}</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-zinc-500">{String(t.stage_record_label)}</dt>
                  <dd data-r6-stage-record>
                    {result.self_reported_norwood_stage === null
                      ? String(t.stage_not_reported)
                      : String(t.stage_record_prefix) + ' ' + String(result.self_reported_norwood_stage)}
                  </dd>
                </div>
              </dl>
            </div>
            <div className="grid gap-2 text-xs sm:grid-cols-2">
              <div data-r6-trend="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.trend_na)}</p>
                <p className="font-semibold">{String(t.value_not_available)}</p>
                <p className="text-zinc-500">{String(t.trend_na_reason)}</p>
              </div>
              <div data-r6-stage="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.stage_na)}</p>
                <p className="font-semibold">{String(t.value_not_available)}</p>
                <p className="text-zinc-500">{String(t.stage_na_reason)}</p>
              </div>
              <div data-r6-clinical="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.clinical_na)}</p>
                <p className="font-semibold">{String(t.value_not_available)}</p>
                <p className="text-zinc-500">{String(t.clinical_na_reason)}</p>
              </div>
              <div data-r6-dht="NOT_AVAILABLE">
                <p className="text-zinc-500">{String(t.dht_na)}</p>
                <p className="font-semibold">{String(t.value_not_available)}</p>
                <p className="text-zinc-500">{String(t.dht_na_reason)}</p>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="tool-061-limits-title" className="mb-5">
        <h2 id="tool-061-limits-title" className="text-sm font-semibold">{String(t.limitations_title)}</h2>
        <ul className="ms-4 mt-1 list-disc space-y-0.5 text-xs text-zinc-400">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <li key={n}>{String(t['limitation_' + n])}</li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-zinc-500">{String(t.privacy_note)}</p>
      </section>

      {output ? <EngineOutputAudit output={output} locale={locale} /> : null}

      <Tool061Genius
        locale={locale}
        state={state}
        input={evaluation.input}
        output={output}
        options={options}
        prevTool={neighbors.prevTool}
        nextTool={neighbors.nextTool}
      />

      <p className="mt-4 text-[10px] text-zinc-600">
        {tool.toolId} · v{tool.version}
      </p>
    </main>
  );
}
