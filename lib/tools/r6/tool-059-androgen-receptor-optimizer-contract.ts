/**
 * Tool #059 — R6.1 contract. It owns the field contract, suppressed receptor
 * claims, capability statement, draft evaluation and CSV export.
 * No receptor score, band, dose, cycle or treatment recommendation exists.
 */
import {
  ReceptorContextInputSchema,
  type ReceptorContextDescriptiveResult,
  type ReceptorContextInput,
} from '@/lib/tools/schemas/tool-059-androgen-receptor-optimizer';

export const TOOL_059_DEBOUNCE_MS = 120;

export type Tool059FieldId = 'trainingDays' | 'sleepHours' | 'weeksSinceBreak' | 'cycleWeek';

export interface Tool059Draft {
  trainingDays: string;
  sleepHours: string;
  weeksSinceBreak: string;
  cycleWeek: string;
}

export const TOOL_059_EMPTY_DRAFT: Tool059Draft = {
  trainingDays: '',
  sleepHours: '',
  weeksSinceBreak: '',
  cycleWeek: '',
};

export type Tool059ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool059UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool059IssueCode = 'required' | 'invalid_number' | 'out_of_range' | 'schema_mismatch';

export interface Tool059Issue {
  field: Tool059FieldId;
  code: Tool059IssueCode;
}

export interface Tool059Evaluation {
  state: Tool059ContractState;
  issues: Tool059Issue[];
  completeCount: number;
  input: ReceptorContextInput | null;
}

export interface Tool059FieldContract {
  fieldId: Tool059FieldId;
  key: keyof ReceptorContextInput;
  labelKey: string;
  helpKey: string;
  type: 'decimal';
  unit: string;
  unitKey: string;
  min: number;
  max: number;
  step: number;
  required: true;
  slider: false;
  sliderReasonKey: string;
  dependsOn: readonly Tool059FieldId[];
  alwaysVisible: true;
}

export const TOOL_059_FIELD_CONTRACT: readonly Tool059FieldContract[] = [
  {
    fieldId: 'trainingDays',
    key: 'training_days_per_week',
    labelKey: 'field_training',
    helpKey: 'help_training',
    type: 'decimal',
    unit: 'days/week',
    unitKey: 'unit_days_per_week',
    min: 0,
    max: 7,
    step: 1,
    required: true,
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
  },
  {
    fieldId: 'sleepHours',
    key: 'sleep_hours',
    labelKey: 'field_sleep',
    helpKey: 'help_sleep',
    type: 'decimal',
    unit: 'h/night',
    unitKey: 'unit_hours_per_night',
    min: 0,
    max: 14,
    step: 0.5,
    required: true,
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
  },
  {
    fieldId: 'weeksSinceBreak',
    key: 'weeks_since_last_break',
    labelKey: 'field_break',
    helpKey: 'help_break',
    type: 'decimal',
    unit: 'weeks',
    unitKey: 'unit_weeks',
    min: 0,
    max: 104,
    step: 1,
    required: true,
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
  },
  {
    fieldId: 'cycleWeek',
    key: 'current_cycle_week',
    labelKey: 'field_cycle',
    helpKey: 'help_cycle',
    type: 'decimal',
    unit: 'week',
    unitKey: 'unit_week',
    min: 0,
    max: 52,
    step: 1,
    required: true,
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
  },
];

/* ── Suppressed receptor claims: recorded, never evaluated ─────────────── */

export interface Tool059Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool059Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_059_CLAIMS: readonly Tool059Claim[] = [
  claim('C-059-01', 'A high sleep duration increases androgen-receptor sensitivity.'),
  claim('C-059-02', 'Training 4–5 days per week upregulates androgen receptors.'),
  claim('C-059-03', 'A cycle break resets or restores receptor responsiveness.'),
  claim('C-059-04', 'A longer current cycle week downregulates androgen receptors.'),
  claim('C-059-05', 'These four inputs can estimate receptor activity or sensitivity.'),
  claim('C-059-06', 'The described context predicts response to androgens or treatment.'),
  claim('C-059-07', 'A supplement, dose, cycle or protocol can optimize receptor response.'),
];

/* ── Formula sources: arithmetic only, no clinical pack ───────────────── */

export interface Tool059FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_059_FORMULA_SOURCES: readonly Tool059FormulaSource[] = [
  {
    id: 'weekly-arithmetic',
    title: 'Seven days per week and subtraction of logged hours from a stated weekly reference',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope: 'Describes self-reported sleep hours only; says nothing about receptors or health.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_059_SOURCES: readonly Tool059FormulaSource[] = [];

export const TOOL_059_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.058-androgenic-balance-calculator',
    targetSlug: 'tool-058-androgenic-balance-calculator',
    labelKey: 'cross_058',
    reasonKey: 'cross_058_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.060-5-alpha-conversion-calculator',
    targetSlug: 'tool-060-5-alpha-conversion-calculator',
    labelKey: 'cross_060',
    reasonKey: 'cross_060_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_059_CAPABILITY = {
  can: 'Describe the four self-reported context values you enter and compute weekly sleep hours below a stated 7 h/night arithmetic reference.',
  cannot:
    'Measure, score, band or predict androgen-receptor activity or sensitivity; recommend supplements, doses, cycles, protocols or treatment; diagnose; use an AI model; store or transmit data.',
  sources:
    'Only weekly arithmetic is sourced (E1). No approved receptor or clinical source pack exists (D-C4 / D-CLIN).',
  why: 'Receptor sensitivity is not directly measurable from training, sleep or cycle timing; a composite score would invent biology.',
  cost: 'Local computation only: no network call, no storage, no provider cost.',
  stop: 'Stop when a value is missing, non-numeric, non-finite or outside the declared bounds; no result is produced.',
  restore: 'Clear the page and re-enter the four values; nothing is persisted.',
  evidence: 'E3',
} as const;

export const TOOL_059_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'One descriptive subtraction; no receptor model.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'Draft-gated EMPTY / PARTIAL / INVALID / READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual re-entry links; nothing is transferred.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every value and the one arithmetic operation are stated.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Draft evaluation ──────────────────────────────────────────────────── */

const DECIMAL_PATTERN = /^\d+(?:\.\d+)?$/;

const parseDecimal = (text: string): number | null => {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  if (!DECIMAL_PATTERN.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
};

export function evaluateReceptorDraft(draft: Tool059Draft): Tool059Evaluation {
  const issues: Tool059Issue[] = [];
  const values: Partial<ReceptorContextInput> = {};
  let completeCount = 0;

  for (const spec of TOOL_059_FIELD_CONTRACT) {
    const text = draft[spec.fieldId].trim();
    if (text === '') continue;
    const value = parseDecimal(text);
    if (value === null) {
      issues.push({ field: spec.fieldId, code: 'invalid_number' });
      continue;
    }
    if (value < spec.min || value > spec.max) {
      issues.push({ field: spec.fieldId, code: 'out_of_range' });
      continue;
    }
    completeCount += 1;
    values[spec.key] = value;
  }

  if (issues.length > 0) return { state: 'INVALID', issues, completeCount, input: null };
  if (completeCount === 0) return { state: 'EMPTY', issues, completeCount, input: null };
  if (completeCount < TOOL_059_FIELD_CONTRACT.length) {
    return { state: 'PARTIAL', issues, completeCount, input: null };
  }

  const parsed = ReceptorContextInputSchema.safeParse(values);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'trainingDays', code: 'schema_mismatch' }],
      completeCount,
      input: null,
    };
  }
  return { state: 'READY', issues, completeCount, input: parsed.data };
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildReceptorContextCsv(
  input: ReceptorContextInput,
  result: ReceptorContextDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.059-androgen-receptor-optimizer'),
    csvRow('calculated_at', calculatedAt),
    csvRow('training_days_per_week', input.training_days_per_week),
    csvRow('sleep_hours', input.sleep_hours),
    csvRow('weeks_since_last_break', input.weeks_since_last_break),
    csvRow('current_cycle_week', input.current_cycle_week),
    csvRow('sleep_debt_hours_per_week', result.sleep_debt_hours_per_week),
    csvRow('receptor_activity', result.receptor_activity),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('reference_range', 'NOT_AVAILABLE'),
  ];
  return rows.join('\r\n') + '\r\n';
}

export const TOOL_059_CSV_FILENAME = 'tool-059-androgen-receptor-optimizer.csv';
