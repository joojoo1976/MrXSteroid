/**
 * lib/tools/r6/tool-056-mini-pct-calculator-contract.ts
 *
 * Tool-owned R6.1 contract for Tool 056 — Mini PCT Calculator.
 *
 * PURE MODULE — no React, no DOM, no I/O, no clock, no network.
 *
 * The tool is deliberately narrowed to descriptive calendar arithmetic:
 *   last_dose_date + clinician-stated interval + clinician-stated duration.
 *
 * The historical washout windows (21/14/7 days), long-cycle extension (7 days),
 * PCT durations (28/42 days) and "window open" band are inventoried as
 * PENDING SPECIALIST APPROVAL and are NOT computed or rendered. No SERM, dose,
 * protocol, start recommendation or treatment duration is part of this contract.
 */
import {
  MINI_PCT_LIMITS,
  MiniPctInputSchema,
  type MiniPctInput,
} from '@/lib/tools/schemas/tool-056-mini-pct-calculator';
import { HISTORICAL_MINI_PCT_PROTOCOL } from '@/lib/tools/engines/tool-056-mini-pct-calculator';

export interface Tool056Draft {
  lastDoseDate: string;
  statedIntervalDays: string;
  statedDurationDays: string;
}

export type Tool056UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';

export type Tool056FieldId = 'lastDoseDate' | 'statedIntervalDays' | 'statedDurationDays';

export type Tool056IssueCode =
  | 'required'
  | 'invalid_date'
  | 'invalid_number'
  | 'not_integer'
  | 'out_of_range'
  | 'schema_mismatch';

export interface Tool056Issue {
  field: Tool056FieldId;
  code: Tool056IssueCode;
}

export interface Tool056Evaluation {
  state: 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
  issues: Tool056Issue[];
  completeCount: number;
  input: MiniPctInput | null;
}

/** Debounce window for the deterministic result engine (SPEC-R6.1-2.d). */
export const TOOL_056_DEBOUNCE_MS = 120;

export const TOOL_056_LIMITS = {
  intervalDaysMin: MINI_PCT_LIMITS.intervalDaysMin,
  intervalDaysMax: MINI_PCT_LIMITS.intervalDaysMax,
  durationDaysMin: MINI_PCT_LIMITS.durationDaysMin,
  durationDaysMax: MINI_PCT_LIMITS.durationDaysMax,
  totalDaysMax: MINI_PCT_LIMITS.totalDaysMax,
  minYear: MINI_PCT_LIMITS.minYear,
  maxYear: MINI_PCT_LIMITS.maxYear,
  unit: 'days',
} as const;

/* ── Dynamic Input Contract v2 ──────────────────────────────────────────── */

export type Tool056FieldType = 'date' | 'integer';

export interface Tool056FieldContract {
  fieldId: Tool056FieldId;
  labelKey: string;
  helpKey: string;
  type: Tool056FieldType;
  unit: string;
  min: number | null;
  max: number | null;
  step: number | null;
  required: boolean;
  example: string;
  slider: boolean;
  sliderReasonKey: string;
  dependsOn: Tool056FieldId[];
  alwaysVisible: boolean;
  visibilityReason: string;
}

export const TOOL_056_FIELD_CONTRACT: readonly Tool056FieldContract[] = [
  {
    fieldId: 'lastDoseDate',
    labelKey: 'last_dose_date',
    helpKey: 'help_last_dose_date',
    type: 'date',
    unit: 'calendar date',
    min: null,
    max: null,
    step: null,
    required: true,
    example: '2026-01-01',
    slider: false,
    sliderReasonKey: 'slider_reason_date',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'Calendar arithmetic needs its anchor date.',
  },
  {
    fieldId: 'statedIntervalDays',
    labelKey: 'stated_interval_days',
    helpKey: 'help_stated_interval_days',
    type: 'integer',
    unit: 'days',
    min: TOOL_056_LIMITS.intervalDaysMin,
    max: TOOL_056_LIMITS.intervalDaysMax,
    step: 1,
    required: true,
    example: '28',
    slider: false,
    sliderReasonKey: 'slider_reason_integer',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'The interval is stated by the user or clinician; the tool never chooses it.',
  },
  {
    fieldId: 'statedDurationDays',
    labelKey: 'stated_duration_days',
    helpKey: 'help_stated_duration_days',
    type: 'integer',
    unit: 'days',
    min: TOOL_056_LIMITS.durationDaysMin,
    max: TOOL_056_LIMITS.durationDaysMax,
    step: 1,
    required: true,
    example: '28',
    slider: false,
    sliderReasonKey: 'slider_reason_integer',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'The duration is stated by the user or clinician; the tool never chooses it.',
  },
];

/* ── Claim inventory (all unapproved) ───────────────────────────────────── */

export type Tool056ClaimStatus = 'PENDING_SPECIALIST_APPROVAL';

export interface Tool056Claim {
  id: string;
  claim: string;
  threshold: string;
  source: string | null;
  publisher: string | null;
  reviewedOn: string | null;
  evidenceLevel: 'E0' | 'E1' | 'E2';
  status: Tool056ClaimStatus;
  suppressed: true;
}

const H = HISTORICAL_MINI_PCT_PROTOCOL;

export const TOOL_056_CLAIMS: readonly Tool056Claim[] = [
  {
    id: 'CLAIM-WASHOUT-19NOR',
    claim: `A 19-nor compound needs a ${H.washoutDays['19nor']}-day washout before PCT.`,
    threshold: `${H.washoutDays['19nor']} days`,
    source: null,
    publisher: null,
    reviewedOn: null,
    evidenceLevel: 'E0',
    status: 'PENDING_SPECIALIST_APPROVAL',
    suppressed: true,
  },
  {
    id: 'CLAIM-WASHOUT-AROMATIZING',
    claim: `An aromatizing injectable needs a ${H.washoutDays.aromatizing}-day washout before PCT.`,
    threshold: `${H.washoutDays.aromatizing} days`,
    source: null,
    publisher: null,
    reviewedOn: null,
    evidenceLevel: 'E0',
    status: 'PENDING_SPECIALIST_APPROVAL',
    suppressed: true,
  },
  {
    id: 'CLAIM-WASHOUT-ORAL',
    claim: `An oral compound needs a ${H.washoutDays.oral}-day washout before PCT.`,
    threshold: `${H.washoutDays.oral} days`,
    source: null,
    publisher: null,
    reviewedOn: null,
    evidenceLevel: 'E0',
    status: 'PENDING_SPECIALIST_APPROVAL',
    suppressed: true,
  },
  {
    id: 'CLAIM-LONG-CYCLE-EXTENSION',
    claim: `Cycles longer than ${H.longCycleThresholdWeeks} weeks add ${H.longCycleExtensionDays} days to the washout.`,
    threshold: `> ${H.longCycleThresholdWeeks} weeks -> +${H.longCycleExtensionDays} days`,
    source: null,
    publisher: null,
    reviewedOn: null,
    evidenceLevel: 'E0',
    status: 'PENDING_SPECIALIST_APPROVAL',
    suppressed: true,
  },
  {
    id: 'CLAIM-DURATION-BASE',
    claim: `A PCT course lasts ${H.baseDurationDays} days.`,
    threshold: `${H.baseDurationDays} days`,
    source: null,
    publisher: null,
    reviewedOn: null,
    evidenceLevel: 'E0',
    status: 'PENDING_SPECIALIST_APPROVAL',
    suppressed: true,
  },
  {
    id: 'CLAIM-DURATION-EXTENDED',
    claim: `A cycle of ${H.extendedDurationThresholdWeeks} weeks or more needs a ${H.extendedDurationDays}-day PCT course.`,
    threshold: `>= ${H.extendedDurationThresholdWeeks} weeks -> ${H.extendedDurationDays} days`,
    source: null,
    publisher: null,
    reviewedOn: null,
    evidenceLevel: 'E0',
    status: 'PENDING_SPECIALIST_APPROVAL',
    suppressed: true,
  },
  {
    id: 'CLAIM-WINDOW-BAND',
    claim: 'A calculated zero-days-remaining value means the PCT window is open.',
    threshold: 'start_in_days = 0 -> window-open',
    source: null,
    publisher: null,
    reviewedOn: null,
    evidenceLevel: 'E0',
    status: 'PENDING_SPECIALIST_APPROVAL',
    suppressed: true,
  },
  {
    id: 'CLAIM-WARNING-SUPERVISION',
    claim: 'PCT timing is safe to act on without clinician supervision.',
    threshold: 'always',
    source: null,
    publisher: null,
    reviewedOn: null,
    evidenceLevel: 'E0',
    status: 'PENDING_SPECIALIST_APPROVAL',
    suppressed: true,
  },
];

export const TOOL_056_WARNING_CLAIMS: Record<string, string> = {
  educational_not_a_prescription: 'CLAIM-WARNING-SUPERVISION',
  long_cycle_extended_washout: 'CLAIM-LONG-CYCLE-EXTENSION',
};

export function claimForWarning(code: string): Tool056Claim | null {
  const id = TOOL_056_WARNING_CLAIMS[code];
  return TOOL_056_CLAIMS.find((claim) => claim.id === id) ?? null;
}

/** No approved source pack exists for this tool (D-C4 open). */
export const TOOL_056_SOURCES: readonly {
  id: string;
  title: string;
  publisher: string;
  reviewedOn: string;
  evidenceLevel: 'E1' | 'E2' | 'E3';
  url: string;
}[] = [];

/* ── Cross-tool contract (manual re-entry only) ─────────────────────────── */

export interface Tool056CrossToolLink {
  sourceToolId: string;
  targetToolId: string;
  targetTitleKey: string;
  mappedFields: { targetField: string; note: string }[];
  freshnessRule: string;
  staleAction: string;
  transfer: 'manual-reentry';
}

export const TOOL_056_CROSS_TOOL_LINKS: readonly Tool056CrossToolLink[] = [
  {
    sourceToolId: 'mrx.tool.056-mini-pct-calculator',
    targetToolId: 'tool-032-advanced-pct-planner',
    targetTitleKey: 'box8_target_032',
    mappedFields: [
      {
        targetField: 'cycle_end_date',
        note: 'the last-dose date is re-entered by hand; no date and no plan are copied',
      },
    ],
    freshnessRule: 'valid only when the same last-dose date is used in both tools',
    staleAction: 're-enter the date; nothing is copied automatically',
    transfer: 'manual-reentry',
  },
];

/* ── Capability contract (seven parts) ──────────────────────────────────── */

export const TOOL_056_CAPABILITY = {
  can: 'Add the clinician-stated interval and duration you enter to a last-dose date and show the resulting calendar dates.',
  cannot:
    'Choose a washout, choose or recommend a PCT start date, choose a PCT duration, recommend a SERM or any dose, diagnose, interpret symptoms, decide treatment, use an AI/ML model, store or transmit data.',
  sources: 'No approved source pack is attached; every historical washout, duration, band and warning is PENDING SPECIALIST APPROVAL.',
  why: 'Calendar arithmetic is deterministic; PCT design and every treatment decision require an approved source and specialist sign-off.',
  cost: 'Local computation only: no network call, no storage, no provider cost.',
  stop: 'Stop when a date is impossible or a day count is missing, fractional or out of range; incomplete data never reaches the engine.',
  restore: 'Clear the session and re-enter the three values; nothing is persisted.',
  evidence: 'E3',
} as const;

export type Tool056CapabilityStatus = 'SUPPORTED' | 'MANUAL_ONLY' | 'NOT_AVAILABLE';

export interface Tool056CapabilityDimension {
  dimension: 'math' | 'dynamic' | 'cross_tool' | 'adaptive' | 'explainable' | 'ml' | 'community';
  status: Tool056CapabilityStatus;
  note: string;
}

export const TOOL_056_CAPABILITY_ASSESSMENT: readonly Tool056CapabilityDimension[] = [
  {
    dimension: 'math',
    status: 'SUPPORTED',
    note: 'Deterministic UTC calendar arithmetic in the pure engine.',
  },
  {
    dimension: 'dynamic',
    status: 'SUPPORTED',
    note: 'Draft-gated EMPTY / PARTIAL / INVALID / READY, mapped to FULL or DEGRADED.',
  },
  {
    dimension: 'cross_tool',
    status: 'MANUAL_ONLY',
    note: 'One link to Tool 032; the last-dose date is re-entered by hand with a freshness rule.',
  },
  {
    dimension: 'adaptive',
    status: 'NOT_AVAILABLE',
    note: 'No personalization or learning model; no history is stored.',
  },
  {
    dimension: 'explainable',
    status: 'SUPPORTED',
    note: 'The date arithmetic, the three entered values and the absence of clinical interpretation are stated.',
  },
  {
    dimension: 'ml',
    status: 'NOT_AVAILABLE',
    note: 'No ML model, inference, provider call or confidence score.',
  },
  {
    dimension: 'community',
    status: 'NOT_AVAILABLE',
    note: 'No cohort, comparison or shared community data.',
  },
];

/* ── Draft evaluation ───────────────────────────────────────────────────── */

const parseInteger = (text: string): number | null => {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  if (!/^-?\d+(?:\.\d+)?$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
};

const NUMBER_FIELDS: readonly {
  field: 'statedIntervalDays' | 'statedDurationDays';
  key: 'stated_interval_days' | 'stated_duration_days';
  min: number;
  max: number;
}[] = [
  {
    field: 'statedIntervalDays',
    key: 'stated_interval_days',
    min: TOOL_056_LIMITS.intervalDaysMin,
    max: TOOL_056_LIMITS.intervalDaysMax,
  },
  {
    field: 'statedDurationDays',
    key: 'stated_duration_days',
    min: TOOL_056_LIMITS.durationDaysMin,
    max: TOOL_056_LIMITS.durationDaysMax,
  },
];

export function evaluateMiniPctDraft(draft: Tool056Draft): Tool056Evaluation {
  const issues: Tool056Issue[] = [];
  const values: Partial<MiniPctInput> = {};
  let completeCount = 0;

  const dateText = draft.lastDoseDate.trim();
  let dateValid = false;
  if (dateText !== '') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
      issues.push({ field: 'lastDoseDate', code: 'invalid_date' });
    } else {
      const probe = MiniPctInputSchema.safeParse({
        last_dose_date: dateText,
        stated_interval_days: 1,
        stated_duration_days: 1,
      });
      if (probe.success) {
        values.last_dose_date = dateText;
        dateValid = true;
        completeCount += 1;
      } else {
        issues.push({ field: 'lastDoseDate', code: 'invalid_date' });
      }
    }
  }

  for (const spec of NUMBER_FIELDS) {
    const text = draft[spec.field].trim();
    if (text === '') continue;
    const value = parseInteger(text);
    if (value === null) {
      issues.push({ field: spec.field, code: 'invalid_number' });
      continue;
    }
    if (!Number.isInteger(value)) {
      issues.push({ field: spec.field, code: 'not_integer' });
      continue;
    }
    if (value < spec.min || value > spec.max) {
      issues.push({ field: spec.field, code: 'out_of_range' });
      continue;
    }
    completeCount += 1;
    values[spec.key] = value;
  }

  if (issues.length > 0) return { state: 'INVALID', issues, completeCount, input: null };
  if (completeCount === 0) return { state: 'EMPTY', issues, completeCount, input: null };
  if (completeCount < TOOL_056_FIELD_CONTRACT.length || !dateValid) {
    return { state: 'PARTIAL', issues, completeCount, input: null };
  }

  const parsed = MiniPctInputSchema.safeParse(values);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'lastDoseDate', code: 'schema_mismatch' }],
      completeCount,
      input: null,
    };
  }
  return { state: 'READY', issues, completeCount, input: parsed.data };
}

/* ── Descriptive mirror (proves the UI never invents arithmetic) ─────────── */

const DAY_MS = 86_400_000;

function addCalendarDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number);
  const base = Date.UTC(year, month - 1, day);
  return new Date(base + days * DAY_MS).toISOString().slice(0, 10);
}

export function mirrorMiniPctTimeline(input: MiniPctInput): {
  intervalEndDate: string;
  durationEndDate: string;
  totalDays: number;
} {
  const intervalEndDate = addCalendarDays(input.last_dose_date, input.stated_interval_days);
  return {
    intervalEndDate,
    durationEndDate: addCalendarDays(intervalEndDate, input.stated_duration_days),
    totalDays: input.stated_interval_days + input.stated_duration_days,
  };
}

/* ── CSV export (descriptive fields only) ───────────────────────────────── */

export interface Tool056CsvLabels {
  lastDoseDate: string;
  statedInterval: string;
  statedDuration: string;
  intervalEnd: string;
  durationEnd: string;
  totalDays: string;
  clinical: string;
  notAvailable: string;
}

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export function buildMiniPctCsv(
  input: MiniPctInput,
  summary: { intervalEndDate: string; durationEndDate: string; totalDays: number },
  calculatedAt: string,
  labels: Tool056CsvLabels,
): string {
  const rows: string[][] = [
    ['tool', 'tool-056-mini-pct-calculator'],
    ['calculated_at', calculatedAt],
    ['unit', 'days'],
    [labels.clinical, labels.notAvailable],
    [],
    [labels.lastDoseDate, input.last_dose_date],
    [labels.statedInterval, String(input.stated_interval_days)],
    [labels.statedDuration, String(input.stated_duration_days)],
    [labels.intervalEnd, summary.intervalEndDate],
    [labels.durationEnd, summary.durationEndDate],
    [labels.totalDays, String(summary.totalDays)],
  ];
  return rows.map((row) => row.map((cell) => csvCell(cell)).join(',')).join('\r\n');
}
