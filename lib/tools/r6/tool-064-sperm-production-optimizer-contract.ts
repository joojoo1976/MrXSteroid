/**
 * Tool #064 — R6.1 contract: field contract, draft evaluation, suppressed
 * claims, arithmetic source note, capability statement and CSV export.
 *
 * No recovery score, fertility status, spermatogenesis stage, HCG/age/sleep/
 * training effect, recommendation, diagnosis, reference range, confidence,
 * persistence or AI transfer.
 */
import {
  MONTHS_MAX,
  MONTHS_MIN,
  SLEEP_MAX_HOURS,
  SLEEP_MIN_HOURS,
  SpermTimelineInputSchema,
  type SpermTimelineDescriptiveResult,
  type SpermTimelineInput,
} from '@/lib/tools/schemas/tool-064-sperm-production-optimizer';

export const TOOL_064_DEBOUNCE_MS = 0;
export const TOOL_064_MIN_MONTHS = MONTHS_MIN;
export const TOOL_064_MAX_MONTHS = MONTHS_MAX;
export const TOOL_064_MIN_SLEEP = SLEEP_MIN_HOURS;
export const TOOL_064_MAX_SLEEP = SLEEP_MAX_HOURS;
export const TOOL_064_CSV_FILENAME = 'tool-064-sperm-production-optimizer.csv';

export type Tool064FieldId = 'monthsSinceLastCycle' | 'reportedSleepHours';

export interface Tool064Draft {
  monthsSinceLastCycle: string;
  reportedSleepHours: string;
}

export const TOOL_064_EMPTY_DRAFT: Tool064Draft = {
  monthsSinceLastCycle: '',
  reportedSleepHours: '',
};

export type Tool064ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool064UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool064IssueCode = 'invalid_number' | 'too_many_decimals' | 'out_of_range' | 'schema_mismatch';

export interface Tool064Issue {
  field: Tool064FieldId;
  code: Tool064IssueCode;
}

export interface Tool064Evaluation {
  state: Tool064ContractState;
  issues: Tool064Issue[];
  completeCount: number;
  input: SpermTimelineInput | null;
}

export interface Tool064FieldContract {
  fieldId: Tool064FieldId;
  key: keyof SpermTimelineInput;
  labelKey: string;
  helpKey: string;
  type: 'decimal';
  unit: string;
  unitKey: string;
  min: number;
  max: number;
  step: number;
  required: boolean;
}

export const TOOL_064_FIELD_CONTRACT: readonly Tool064FieldContract[] = [
  {
    fieldId: 'monthsSinceLastCycle',
    key: 'months_since_last_cycle',
    labelKey: 'field_months_since',
    helpKey: 'help_months_since',
    type: 'decimal',
    unit: 'months',
    unitKey: 'unit_months',
    min: TOOL_064_MIN_MONTHS,
    max: TOOL_064_MAX_MONTHS,
    step: 0.5,
    required: true,
  },
  {
    fieldId: 'reportedSleepHours',
    key: 'reported_sleep_hours',
    labelKey: 'field_reported_sleep',
    helpKey: 'help_reported_sleep',
    type: 'decimal',
    unit: 'hours',
    unitKey: 'unit_hours',
    min: TOOL_064_MIN_SLEEP,
    max: TOOL_064_MAX_SLEEP,
    step: 0.5,
    required: false,
  },
];

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool064Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool064Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_064_CLAIMS: readonly Tool064Claim[] = [
  claim('C-064-01', 'A recovery score can be calculated from months since the last cycle.'),
  claim('C-064-02', 'A 74-day spermatogenesis basis predicts an individual recovery timeline.'),
  claim('C-064-03', 'HCG use improves a sperm recovery score or fertility outcome.'),
  claim('C-064-04', 'Age can be used to adjust sperm recovery or production.'),
  claim('C-064-05', 'Sleep hours can be used to adjust sperm recovery or production.'),
  claim('C-064-06', 'A weekly training cap improves sperm production or fertility.'),
  claim('C-064-07', 'Early-recovery, recovering and recovered-context are confirmed biological phases.'),
  claim('C-064-08', 'This tool can diagnose or exclude infertility, azoospermia or oligospermia.'),
  claim('C-064-09', 'Sperm count, motility or morphology can be inferred without a semen analysis.'),
  claim('C-064-10', 'This tool can recommend HCG, clomiphene, testosterone, PCT, a dose or a start date.'),
  claim('C-064-11', 'A reference range or normal recovery window applies to every user.'),
  claim('C-064-12', 'A confidence score or probability can be attached to the descriptive timeline.'),
  claim('C-064-13', 'Months off cycle prove biological recovery or treatment success.'),
  claim('C-064-14', 'Symptoms, severity, risk, infertility or treatment urgency can be classified by this tool.'),
  claim('C-064-15', 'History, auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for this health input.'),
  claim('C-064-16', 'The word optimizer means this page can personalize an individual fertility plan.'),
];

/* ── Arithmetic source only, no clinical pack ───────────────────────────── */

export interface Tool064FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_064_FORMULA_SOURCES: readonly Tool064FormulaSource[] = [
  {
    id: 'descriptive-cycle-free-timeline',
    title: 'Month count converted to weeks (months × 4.345) and completed twelve-week calendar blocks',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope:
      'Describes the entered duration only. It does not estimate a recovery score, fertility, a spermatogenesis stage, an HCG/age/sleep/training effect, a reference range or an individual outcome.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_064_SOURCES: readonly Tool064FormulaSource[] = [];

export const TOOL_064_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.063-testicular-suppression-calculator',
    targetSlug: 'tool-063-testicular-suppression-calculator',
    category: 'hormonal-health',
    labelKey: 'cross_063',
    reasonKey: 'cross_063_reason',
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

export const TOOL_064_CAPABILITY = {
  can: 'Display the entered months since the last cycle in weeks, convert it to one-decimal weeks and count completed twelve-week calendar blocks.',
  cannot:
    'Calculate or label a recovery score; infer fertility, sperm count, motility, morphology or a spermatogenesis stage; apply an HCG, age, sleep or training effect; recommend a drug, dose, protocol or start date; diagnose or exclude infertility; predict an individual outcome; provide a reference range, confidence score, risk, treatment urgency, history, auto-save, dashboard snapshot, AI analysis or cloud transfer.',
  sources: 'Only the arithmetic definitions are sourced (E1). No approved spermatogenesis or fertility source pack exists.',
  why: 'The legacy 30/55/75 score, HCG/age/sleep factors, recovery bands and recommendations were fabricated and audited as unapproved. Months off cycle alone cannot establish fertility or recovery for an individual.',
  cost: 'Local 064 arithmetic only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when months are blank, non-numeric, negative, above 36, have more than two decimals, or fail the strict schema.',
  restore: 'Clear the page and re-enter values; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_064_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'Descriptive duration arithmetic only; no clinical model.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every output is an entered value or a stated arithmetic operation.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type DecimalTextParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: Tool064IssueCode };

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function normalizeDigits(text: string): string {
  return text
    .trim()
    .replace(/[٠-٩]/g, (digit) => {
      const index = ARABIC_DIGITS.indexOf(digit);
      return index >= 0 ? String(index) : digit;
    })
    .replace(/\u066B/g, '.');
}

export function parseDecimalText(text: string, min: number, max: number): DecimalTextParse {
  const normalized = normalizeDigits(text);
  if (normalized === '') return { status: 'empty', value: null, issue: null };
  if (!/^[0-9]+(?:\.[0-9]+)?$/.test(normalized)) {
    return { status: 'invalid', value: null, issue: 'invalid_number' };
  }
  if (/\./.test(normalized) && normalized.split('.')[1].length > 2) {
    return { status: 'invalid', value: null, issue: 'too_many_decimals' };
  }
  const value = Number(normalized);
  if (!Number.isFinite(value)) return { status: 'invalid', value: null, issue: 'invalid_number' };
  if (value < min || value > max) return { status: 'invalid', value: null, issue: 'out_of_range' };
  return { status: 'valid', value, issue: null };
}

export function evaluateSpermDraft(draft: Tool064Draft): Tool064Evaluation {
  const months = parseDecimalText(draft.monthsSinceLastCycle, TOOL_064_MIN_MONTHS, TOOL_064_MAX_MONTHS);
  const sleep = parseDecimalText(draft.reportedSleepHours, TOOL_064_MIN_SLEEP, TOOL_064_MAX_SLEEP);
  const issues: Tool064Issue[] = [];
  if (months.status === 'invalid') issues.push({ field: 'monthsSinceLastCycle', code: months.issue });
  if (sleep.status === 'invalid') issues.push({ field: 'reportedSleepHours', code: sleep.issue });
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  if (months.status === 'empty' && sleep.status === 'empty') {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }
  if (months.status === 'empty') {
    return { state: 'PARTIAL', issues: [], completeCount: 1, input: null };
  }

  const candidate = {
    months_since_last_cycle: months.value,
    reported_sleep_hours: sleep.status === 'valid' ? sleep.value : null,
  };
  const parsed = SpermTimelineInputSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'monthsSinceLastCycle', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return {
    state: 'READY',
    issues: [],
    completeCount: 1 + (sleep.status === 'valid' ? 1 : 0),
    input: parsed.data,
  };
}

export function toTool064UiState(state: Tool064ContractState, hasOutput: boolean): Tool064UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildSpermCsv(
  input: SpermTimelineInput,
  result: SpermTimelineDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.064-sperm-production-optimizer'),
    csvRow('calculated_at', calculatedAt),
    csvRow('months_since_last_cycle', input.months_since_last_cycle),
    csvRow('cycle_weeks', result.cycle_weeks),
    csvRow('completed_12_week_blocks', result.completed_12_week_blocks),
    csvRow('weeks_into_current_block', result.weeks_into_current_block),
    csvRow('reported_sleep_hours', input.reported_sleep_hours ?? 'NOT_PROVIDED'),
    csvRow('sleep_context_status', result.sleep_context_status),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('recovery_score', 'NOT_AVAILABLE'),
    csvRow('fertility_status', result.fertility_status),
    csvRow('spermatogenesis_stage', result.spermatogenesis_stage),
    csvRow('hcg_effect', result.hcg_effect),
    csvRow('age_effect', result.age_effect),
    csvRow('sleep_effect', result.sleep_effect),
    csvRow('training_effect', result.training_effect),
    csvRow('recommendation', result.recommendation),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('formula_id', result.formula_id),
  ];
  return rows.join('\n') + '\n';
}
