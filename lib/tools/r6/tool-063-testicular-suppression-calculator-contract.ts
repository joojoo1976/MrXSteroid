/**
 * Tool #063 — R6.1 contract: field contract, draft evaluation, suppressed
 * claims, arithmetic source note, capability statement and CSV export.
 *
 * No suppression percentage, recovery projection, tier interpretation, age
 * rule, PCT recommendation, diagnosis, reference range, confidence,
 * persistence or AI transfer.
 */
import {
  CYCLE_MAX_WEEKS,
  CYCLE_MIN_WEEKS,
  SuppressionInputSchema,
  type SuppressionDescriptiveResult,
  type SuppressionInput,
  type SuppressionLabel,
} from '@/lib/tools/schemas/tool-063-testicular-suppression-calculator';

export const TOOL_063_DEBOUNCE_MS = 0;
export const TOOL_063_MIN_WEEKS = CYCLE_MIN_WEEKS;
export const TOOL_063_MAX_WEEKS = CYCLE_MAX_WEEKS;
export const TOOL_063_CSV_FILENAME = 'tool-063-testicular-suppression-calculator.csv';

export type Tool063FieldId = 'weeksOnCycle' | 'reportedLabel';

export interface Tool063Draft {
  weeksOnCycle: string;
  reportedLabel: SuppressionLabel;
}

export const TOOL_063_EMPTY_DRAFT: Tool063Draft = {
  weeksOnCycle: '',
  reportedLabel: 'not_set',
};

export type Tool063ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool063UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool063IssueCode = 'invalid_number' | 'not_integer' | 'out_of_range' | 'schema_mismatch';

export interface Tool063Issue {
  field: Tool063FieldId;
  code: Tool063IssueCode;
}

export interface Tool063Evaluation {
  state: Tool063ContractState;
  issues: Tool063Issue[];
  completeCount: number;
  input: SuppressionInput | null;
}

export interface Tool063FieldContract {
  fieldId: Tool063FieldId;
  key: keyof SuppressionInput;
  labelKey: string;
  helpKey: string;
  type: 'integer' | 'select';
  unit?: string;
  unitKey?: string;
  min?: number;
  max?: number;
  step?: number;
  required: boolean;
  options?: readonly SuppressionLabel[];
}

export const TOOL_063_FIELD_CONTRACT: readonly Tool063FieldContract[] = [
  {
    fieldId: 'weeksOnCycle',
    key: 'weeks_on_cycle',
    labelKey: 'field_weeks_on_cycle',
    helpKey: 'help_weeks_on_cycle',
    type: 'integer',
    unit: 'weeks',
    unitKey: 'unit_weeks',
    min: TOOL_063_MIN_WEEKS,
    max: TOOL_063_MAX_WEEKS,
    step: 1,
    required: true,
  },
  {
    fieldId: 'reportedLabel',
    key: 'reported_suppression_label',
    labelKey: 'field_reported_label',
    helpKey: 'help_reported_label',
    type: 'select',
    required: false,
    options: ['not_set', 'mild', 'moderate', 'severe'],
  },
];

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool063Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool063Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_063_CLAIMS: readonly Tool063Claim[] = [
  claim('C-063-01', 'A suppression percentage can be calculated from weeks on cycle or a reported label.'),
  claim('C-063-02', 'Mild, moderate and severe are confirmed medical suppression levels in this tool.'),
  claim('C-063-03', 'Recovery months can be estimated from cycle length, age and suppression tier.'),
  claim('C-063-04', 'This tool can recommend a PCT protocol, dose, drug, taper or start date.'),
  claim('C-063-05', 'Age can be used to adjust suppression depth or recovery time.'),
  claim('C-063-06', 'Cycle length predicts an individual suppression depth or recovery outcome.'),
  claim('C-063-07', 'This tool can diagnose or exclude testicular suppression or hypogonadism.'),
  claim('C-063-08', 'Fertility or sperm production can be inferred from the entered cycle duration.'),
  claim('C-063-09', 'Testosterone, LH or FSH can be inferred without a measured laboratory value.'),
  claim('C-063-10', 'A reference range or “normal” recovery window applies to every user.'),
  claim('C-063-11', 'A confidence score or probability can be attached to the descriptive timeline.'),
  claim('C-063-12', 'Symptoms, severity, risk or treatment urgency can be classified by this tool.'),
  claim('C-063-13', 'A change in cycle duration proves treatment success, progression or biological recovery.'),
  claim('C-063-14', 'History, auto-saved drafts, AI analysis or cloud transfer may be used for this health input.'),
];

/* ── Arithmetic source only, no clinical pack ───────────────────────────── */

export interface Tool063FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_063_FORMULA_SOURCES: readonly Tool063FormulaSource[] = [
  {
    id: 'descriptive-cycle-timeline',
    title: 'Integer week count converted to months (weeks / 4.345) and completed eight-week blocks',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope:
      'Describes the entered duration only. It does not estimate suppression depth, recovery, a tier, fertility, testosterone, a reference range or an individual outcome.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_063_SOURCES: readonly Tool063FormulaSource[] = [];

export const TOOL_063_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.062-prostate-health-manager',
    targetSlug: 'tool-062-prostate-health-manager',
    category: 'medical-monitoring',
    labelKey: 'cross_062',
    reasonKey: 'cross_062_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.064-sperm-production-optimizer',
    targetSlug: 'tool-064-sperm-production-optimizer',
    category: 'reproductive-wellbeing',
    labelKey: 'cross_064',
    reasonKey: 'cross_064_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_063_CAPABILITY = {
  can: 'Display the entered integer cycle duration in weeks, convert it to a one-decimal month figure and count completed eight-week blocks.',
  cannot:
    'Calculate or label suppression depth; treat mild/moderate/severe as confirmed medical levels; estimate recovery months; recommend a PCT protocol, dose, drug or taper; apply an age rule; predict an individual outcome; diagnose or exclude hypogonadism; infer fertility, sperm production, testosterone, LH or FSH; provide a reference range, confidence score, risk, treatment urgency, history, auto-save, AI analysis or cloud transfer.',
  sources:
    'Only the arithmetic definitions are sourced (E1). No approved suppression or recovery source pack exists.',
  why: 'The legacy percentages, tier adjustments, age adjustments and recovery formula were fabricated and audited as unapproved. Cycle length alone cannot establish suppression depth or recovery for an individual.',
  cost: 'Local 063 arithmetic only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when the week entry is blank, non-numeric, fractional, negative, above 104, or fails the strict schema.',
  restore: 'Clear the page and re-enter values; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_063_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'Descriptive duration arithmetic only; no clinical model.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every output is an entered value or a stated arithmetic operation.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type WeekTextParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: Tool063IssueCode };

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

export function parseWeekText(text: string): WeekTextParse {
  const normalized = normalizeDigits(text);
  if (normalized === '') return { status: 'empty', value: null, issue: null };

  if (/^[0-9]+\.[0-9]+$/.test(normalized)) {
    return { status: 'invalid', value: null, issue: 'not_integer' };
  }
  if (!/^[0-9]+$/.test(normalized)) {
    return { status: 'invalid', value: null, issue: 'invalid_number' };
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return { status: 'invalid', value: null, issue: 'invalid_number' };
  }
  if (value < TOOL_063_MIN_WEEKS || value > TOOL_063_MAX_WEEKS) {
    return { status: 'invalid', value: null, issue: 'out_of_range' };
  }
  return { status: 'valid', value, issue: null };
}

export function evaluateSuppressionDraft(draft: Tool063Draft): Tool063Evaluation {
  const weeks = parseWeekText(draft.weeksOnCycle);
  const label = draft.reportedLabel;

  if (weeks.status === 'invalid') {
    return {
      state: 'INVALID',
      issues: [{ field: 'weeksOnCycle', code: weeks.issue }],
      completeCount: 0,
      input: null,
    };
  }

  if (weeks.status === 'empty' && label === 'not_set') {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }
  if (weeks.status === 'empty') {
    return { state: 'PARTIAL', issues: [], completeCount: 1, input: null };
  }

  const candidate = {
    weeks_on_cycle: weeks.value,
    reported_suppression_label: label,
  };
  const parsed = SuppressionInputSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'weeksOnCycle', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return {
    state: 'READY',
    issues: [],
    completeCount: 1 + (label !== 'not_set' ? 1 : 0),
    input: parsed.data,
  };
}

export function toTool063UiState(state: Tool063ContractState, hasOutput: boolean): Tool063UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildSuppressionCsv(
  input: SuppressionInput,
  result: SuppressionDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.063-testicular-suppression-calculator'),
    csvRow('calculated_at', calculatedAt),
    csvRow('weeks_on_cycle', input.weeks_on_cycle),
    csvRow('reported_suppression_label', input.reported_suppression_label),
    csvRow('cycle_months', result.cycle_months),
    csvRow('completed_8_week_blocks', result.completed_8_week_blocks),
    csvRow('weeks_into_current_block', result.weeks_into_current_block),
    csvRow('label_status', result.label_status),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('suppression_depth_pct', 'NOT_AVAILABLE'),
    csvRow('recovery_months', 'NOT_AVAILABLE'),
    csvRow('tier_interpretation', result.tier_interpretation),
    csvRow('individual_prediction', result.individual_prediction),
    csvRow('pct_recommendation', result.pct_recommendation),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('formula_id', result.formula_id),
  ];
  return rows.join('\n') + '\n';
}
