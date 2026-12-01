/**
 * Tool #061 — R6.1 contract: field contract, draft evaluation, suppressed
 * claims, arithmetic source, capability statement and local CSV export.
 *
 * No clinical band, diagnosis, cause, prediction, DHT, photo, dose or storage.
 */
import {
  HairLossTrackerInputSchema,
  type HairLossDescriptiveResult,
  type HairLossTrackerInput,
} from '@/lib/tools/schemas/tool-061-hair-loss-tracker';

export const TOOL_061_DEBOUNCE_MS = 0;
export const TOOL_061_MIN_COUNTS = 3;
export const TOOL_061_MAX_COUNTS = 12;
export const TOOL_061_MAX_VALUE = 500;
export const TOOL_061_CSV_FILENAME = 'tool-061-hair-loss-tracker.csv';

export type Tool061FieldId = 'weeklyShedCounts' | 'norwoodStage';

export interface Tool061Draft {
  weeklyShedCounts: string;
  norwoodStage: string;
}

export const TOOL_061_EMPTY_DRAFT: Tool061Draft = {
  weeklyShedCounts: '',
  norwoodStage: '',
};

export type Tool061ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool061UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool061IssueCode =
  | 'invalid_number'
  | 'out_of_range'
  | 'too_many'
  | 'invalid_option'
  | 'schema_mismatch';

export interface Tool061Issue {
  field: Tool061FieldId;
  code: Tool061IssueCode;
}

export interface Tool061Evaluation {
  state: Tool061ContractState;
  issues: Tool061Issue[];
  completeCount: number;
  input: HairLossTrackerInput | null;
}

export interface Tool061StageOption {
  value: string;
  labelKey: string;
}

export const TOOL_061_STAGE_OPTIONS: readonly Tool061StageOption[] = [
  { value: '', labelKey: 'stage_unspecified' },
  { value: 'unknown', labelKey: 'stage_unknown' },
  { value: '1', labelKey: 'stage_1' },
  { value: '2', labelKey: 'stage_2' },
  { value: '3', labelKey: 'stage_3' },
  { value: '4', labelKey: 'stage_4' },
  { value: '5', labelKey: 'stage_5' },
  { value: '6', labelKey: 'stage_6' },
  { value: '7', labelKey: 'stage_7' },
];

export interface Tool061FieldContract {
  fieldId: Tool061FieldId;
  key: keyof HairLossTrackerInput;
  labelKey: string;
  helpKey: string;
  type: 'counts' | 'select';
  unit: string | null;
  unitKey: string | null;
  min: number | null;
  max: number | null;
  step: number | null;
  required: boolean;
  options?: readonly Tool061StageOption[];
}

export const TOOL_061_FIELD_CONTRACT: readonly Tool061FieldContract[] = [
  {
    fieldId: 'weeklyShedCounts',
    key: 'weekly_shed_counts',
    labelKey: 'field_counts',
    helpKey: 'help_counts',
    type: 'counts',
    unit: 'counts/week',
    unitKey: 'unit_counts_week',
    min: 0,
    max: TOOL_061_MAX_VALUE,
    step: 1,
    required: true,
  },
  {
    fieldId: 'norwoodStage',
    key: 'norwood_stage',
    labelKey: 'field_norwood',
    helpKey: 'help_norwood',
    type: 'select',
    unit: null,
    unitKey: null,
    min: null,
    max: null,
    step: null,
    required: false,
    options: TOOL_061_STAGE_OPTIONS,
  },
];

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool061Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool061Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_061_CLAIMS: readonly Tool061Claim[] = [
  claim('C-061-01', 'An average weekly shed count diagnoses hair loss or its cause.'),
  claim('C-061-02', 'A count below 50, between 50 and 100, or above 100 defines stable, monitor or accelerated shedding.'),
  claim('C-061-03', 'A Norwood stage can be converted into minimal, moderate or advanced severity by this tool.'),
  claim('C-061-04', 'Norwood stage 5 or higher requires a dermatology referral.'),
  claim('C-061-05', 'Reported 5-ARI use explains transient shedding or should change the result.'),
  claim('C-061-06', 'Weekly shed counts predict future hair loss, density or treatment response.'),
  claim('C-061-07', 'Ordinary photographs can establish hair density or a clinical stage.'),
  claim('C-061-08', 'DHT activity or 5-alpha-reductase conversion can be inferred from counts or Norwood stage.'),
  claim('C-061-09', 'A change in reported counts proves biological change or treatment success.'),
  claim('C-061-10', 'A 0–100 reference range applies to self-reported weekly shed counts.'),
];

/* ── Arithmetic source only, no clinical pack ───────────────────────────── */

export interface Tool061FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_061_FORMULA_SOURCES: readonly Tool061FormulaSource[] = [
  {
    id: 'descriptive-mean',
    title: 'Arithmetic mean, minimum, maximum and first-to-last difference',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope:
      'Describes the entered counts only. It does not define normal or abnormal shedding, a clinical stage, a diagnosis, a cause, a prediction or a treatment response.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_061_SOURCES: readonly Tool061FormulaSource[] = [];

export const TOOL_061_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.062-prostate-health-manager',
    targetSlug: 'tool-062-prostate-health-manager',
    category: 'medical-monitoring',
    labelKey: 'cross_062',
    reasonKey: 'cross_062_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.065-aromatase-conversion-calculator',
    targetSlug: 'tool-065-aromatase-conversion-calculator',
    category: 'pharmacokinetics',
    labelKey: 'cross_065',
    reasonKey: 'cross_065_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_061_CAPABILITY = {
  can: 'Display self-reported weekly shed counts and compute their count, arithmetic mean, minimum, maximum and first-to-last reported change.',
  cannot:
    'Diagnose hair loss or its cause; define normal or abnormal shedding; stage severity or band Norwood; predict future loss or density; interpret 5-ARI use; infer DHT; analyse photos; recommend a drug, dose, cycle or protocol; claim treatment success; provide a reference range, confidence score or persistent history; use AI or transmit data.',
  sources:
    'Only the arithmetic definitions are sourced (E1). No approved clinical or population source pack exists.',
  why: 'A self-reported count is not a clinical measurement, and no validated model maps it to diagnosis, prognosis or treatment.',
  cost: 'Local 061 computation only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when a count is non-integer, out of range, outside 3–12 entries, or a stage is not null/unknown/1–7.',
  restore: 'Clear the page and re-enter counts; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_061_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'Descriptive arithmetic only; no clinical model.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every output is an entered value or a stated arithmetic operation.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type WeeklyShedCountsParse =
  | { status: 'empty'; values: null; issue: null }
  | { status: 'invalid'; values: null; issue: Tool061IssueCode }
  | { status: 'incomplete'; values: number[]; issue: null }
  | { status: 'ready'; values: number[]; issue: null };

const COUNT_TOKEN = /^[0-9]+$/;

export function parseWeeklyShedCounts(text: string): WeeklyShedCountsParse {
  const trimmed = text.trim();
  if (trimmed === '') return { status: 'empty', values: null, issue: null };

  const tokens = trimmed.split(/[\s,;\u060C]+/).filter((token) => token !== '');
  if (tokens.length === 0) return { status: 'empty', values: null, issue: null };
  if (tokens.length > TOOL_061_MAX_COUNTS) {
    return { status: 'invalid', values: null, issue: 'too_many' };
  }

  const values: number[] = [];
  for (const token of tokens) {
    if (!COUNT_TOKEN.test(token)) return { status: 'invalid', values: null, issue: 'invalid_number' };
    const value = Number(token);
    if (!Number.isFinite(value) || value < 0 || value > TOOL_061_MAX_VALUE) {
      return { status: 'invalid', values: null, issue: 'out_of_range' };
    }
    values.push(value);
  }

  if (values.length < TOOL_061_MIN_COUNTS) {
    return { status: 'incomplete', values, issue: null };
  }
  return { status: 'ready', values, issue: null };
}

export type StageParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'unknown'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: 'invalid_option' };

export function parseNorwoodStage(text: string): StageParse {
  const trimmed = text.trim();
  if (trimmed === '') return { status: 'empty', value: null, issue: null };
  if (trimmed === 'unknown') return { status: 'unknown', value: null, issue: null };
  if (!/^[1-7]$/.test(trimmed)) return { status: 'invalid', value: null, issue: 'invalid_option' };
  return { status: 'valid', value: Number(trimmed), issue: null };
}

export function evaluateHairLossDraft(draft: Tool061Draft): Tool061Evaluation {
  const counts = parseWeeklyShedCounts(draft.weeklyShedCounts);
  const stage = parseNorwoodStage(draft.norwoodStage);
  const issues: Tool061Issue[] = [];

  if (counts.status === 'invalid') {
    issues.push({ field: 'weeklyShedCounts', code: counts.issue });
  }
  if (stage.status === 'invalid') {
    issues.push({ field: 'norwoodStage', code: stage.issue });
  }
  if (issues.length > 0) {
    return { state: 'INVALID', issues, completeCount: 0, input: null };
  }

  const stageComplete = stage.status === 'valid' || stage.status === 'unknown';
  if (counts.status === 'empty' && !stageComplete) {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }
  if (counts.status !== 'ready') {
    return { state: 'PARTIAL', issues: [], completeCount: stageComplete ? 1 : 0, input: null };
  }

  const candidate = {
    weekly_shed_counts: counts.values,
    norwood_stage: stage.value,
  };
  const parsed = HairLossTrackerInputSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'weeklyShedCounts', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return {
    state: 'READY',
    issues: [],
    completeCount: 1 + (stageComplete ? 1 : 0),
    input: parsed.data,
  };
}

export function toTool061UiState(state: Tool061ContractState, hasOutput: boolean): Tool061UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildHairLossCsv(
  input: HairLossTrackerInput,
  result: HairLossDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.061-hair-loss-tracker'),
    csvRow('calculated_at', calculatedAt),
    csvRow('weekly_shed_counts', input.weekly_shed_counts.join('|')),
    csvRow('entry_count', result.entry_count),
    csvRow('average_weekly_shed', result.average_weekly_shed),
    csvRow('min_weekly_shed', result.min_weekly_shed),
    csvRow('max_weekly_shed', result.max_weekly_shed),
    csvRow('reported_change', result.reported_change),
    csvRow('reported_direction', result.reported_direction),
    csvRow(
      'self_reported_norwood_stage',
      result.self_reported_norwood_stage === null ? 'NOT_REPORTED' : result.self_reported_norwood_stage,
    ),
    csvRow('trend_interpretation', result.trend_interpretation),
    csvRow('stage_interpretation', result.stage_interpretation),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('dht_analysis', result.dht_analysis),
    csvRow('reference_range', 'NOT_AVAILABLE'),
  ];
  return rows.join('\r\n') + '\r\n';
}
