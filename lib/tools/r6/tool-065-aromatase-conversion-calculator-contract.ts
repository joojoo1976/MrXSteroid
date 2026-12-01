/**
 * Tool #065 — R6.1 contract: field contract, draft evaluation, suppressed
 * claims, arithmetic source note, capability statement and CSV export.
 *
 * No E2 estimate, aromatization rate, band, inhibitor/body-fat effect,
 * individual response, recommendation, reference range, confidence,
 * persistence or AI transfer.
 */
import {
  DOSE_MAX_MG,
  DOSE_MIN_MG,
  FREQUENCY_MAX_PER_WEEK,
  FREQUENCY_MIN_PER_WEEK,
  TestosteroneExposureInputSchema,
  type TestosteroneExposureDescriptiveResult,
  type TestosteroneExposureInput,
} from '@/lib/tools/schemas/tool-065-aromatase-conversion-calculator';

export const TOOL_065_DEBOUNCE_MS = 0;
export const TOOL_065_MIN_DOSE = DOSE_MIN_MG;
export const TOOL_065_MAX_DOSE = DOSE_MAX_MG;
export const TOOL_065_MIN_FREQUENCY = FREQUENCY_MIN_PER_WEEK;
export const TOOL_065_MAX_FREQUENCY = FREQUENCY_MAX_PER_WEEK;
export const TOOL_065_CSV_FILENAME = 'tool-065-aromatase-conversion-calculator.csv';

export type Tool065FieldId = 'dosePerAdministration' | 'dosesPerWeek';

export interface Tool065Draft {
  dosePerAdministration: string;
  dosesPerWeek: string;
}

export const TOOL_065_EMPTY_DRAFT: Tool065Draft = {
  dosePerAdministration: '',
  dosesPerWeek: '',
};

export type Tool065ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool065UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool065IssueCode = 'invalid_number' | 'too_many_decimals' | 'out_of_range' | 'schema_mismatch';

export interface Tool065Issue {
  field: Tool065FieldId;
  code: Tool065IssueCode;
}

export interface Tool065Evaluation {
  state: Tool065ContractState;
  issues: Tool065Issue[];
  completeCount: number;
  input: TestosteroneExposureInput | null;
}

export interface Tool065FieldContract {
  fieldId: Tool065FieldId;
  key: keyof TestosteroneExposureInput;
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

export const TOOL_065_FIELD_CONTRACT: readonly Tool065FieldContract[] = [
  {
    fieldId: 'dosePerAdministration',
    key: 'testosterone_mg_per_dose',
    labelKey: 'field_dose',
    helpKey: 'help_dose',
    type: 'decimal',
    unit: 'mg',
    unitKey: 'unit_mg',
    min: TOOL_065_MIN_DOSE,
    max: TOOL_065_MAX_DOSE,
    step: 1,
    required: true,
  },
  {
    fieldId: 'dosesPerWeek',
    key: 'doses_per_week',
    labelKey: 'field_frequency',
    helpKey: 'help_frequency',
    type: 'decimal',
    unit: 'per week',
    unitKey: 'unit_per_week',
    min: TOOL_065_MIN_FREQUENCY,
    max: TOOL_065_MAX_FREQUENCY,
    step: 0.5,
    required: true,
  },
];

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool065Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool065Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_065_CLAIMS: readonly Tool065Claim[] = [
  claim('C-065-01', 'E2 can be estimated as testosterone dose × (0.15 + body-fat percentage / 200).'),
  claim('C-065-02', 'Body-fat percentage has a known linear coefficient on aromatization.'),
  claim('C-065-03', 'Weekly testosterone dose predicts estradiol in a linear, individual way.'),
  claim('C-065-04', 'Anastrozole 0.5 mg multiplies E2 by 0.75.'),
  claim('C-065-05', 'Anastrozole 1 mg multiplies E2 by 0.5.'),
  claim('C-065-06', 'Letrozole 2.5 mg multiplies E2 by 0.35.'),
  claim('C-065-07', 'The tool can flag aromatase-inhibitor overtitration from an estimate.'),
  claim('C-065-08', 'E2 below 20 pg/mL is a low-E2 band.'),
  claim('C-065-09', 'E2 from 20 to 75 pg/mL is a normal band.'),
  claim('C-065-10', 'E2 above 75 pg/mL is an elevated-E2 band.'),
  claim('C-065-11', 'An estimate above 75 pg/mL proves elevated E2 or requires action.'),
  claim('C-065-12', 'A 20–75 pg/mL reference range applies to every user.'),
  claim('C-065-13', 'A confidence score of 0.8 or 0.7 can be attached to the estimate.'),
  claim('C-065-14', 'The tool can predict an individual estradiol response or symptoms.'),
  claim('C-065-15', 'Default 200 mg/week and 15% body fat are safe starting values.'),
  claim('C-065-16', 'History, auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for this health input.'),
];

/* ── Arithmetic source only, no clinical pack ───────────────────────────── */

export interface Tool065FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_065_FORMULA_SOURCES: readonly Tool065FormulaSource[] = [
  {
    id: 'descriptive-weekly-exposure',
    title: 'Weekly testosterone exposure (dose per administration × administrations per week) and average daily exposure (weekly ÷ 7)',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope:
      'Describes the entered dose and frequency only. It does not estimate E2, an aromatization rate, a band, an inhibitor or body-fat effect, an individual response, a reference range or a confidence score.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_065_SOURCES: readonly Tool065FormulaSource[] = [];

export const TOOL_065_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.060-5-alpha-conversion-calculator',
    targetSlug: 'tool-060-5-alpha-conversion-calculator',
    category: 'pharmacokinetics',
    labelKey: 'cross_060',
    reasonKey: 'cross_060_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.066-estrogen-sensitivity-manager',
    targetSlug: 'tool-066-estrogen-sensitivity-manager',
    category: 'hormonal-health',
    labelKey: 'cross_066',
    reasonKey: 'cross_066_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_065_CAPABILITY = {
  can: 'Multiply an entered testosterone dose per administration by the entered number of administrations per week, then divide the weekly total by seven for an average daily exposure.',
  cannot:
    'Estimate or label E2; calculate an aromatization rate or band; apply a body-fat or aromatase-inhibitor factor; recommend a drug, dose, protocol or start date; predict an individual response or symptom; provide a reference range, confidence score, risk, urgency, history, auto-save, dashboard snapshot, AI analysis or cloud transfer.',
  sources: 'Only the arithmetic definitions are sourced (E1). No approved aromatization or estradiol source pack exists.',
  why: 'The legacy E2 formula, inhibitor multipliers, 20–75 bands, warning thresholds, confidence 0.8 and reference range were fabricated and audited as unapproved. Dose and frequency alone cannot establish an individual estradiol response.',
  cost: 'Local 065 arithmetic only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when either field is blank, non-numeric, below its minimum, above its maximum, has more than two decimals, or fails the strict schema.',
  restore: 'Clear the page and re-enter values; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_065_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'Descriptive exposure arithmetic only; no clinical model.' },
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
  | { status: 'invalid'; value: null; issue: Tool065IssueCode };

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function normalizeDigits(text: string): string {
  return text
    .trim()
    .replace(/[٠-٩]/g, (digit) => {
      const index = ARABIC_DIGITS.indexOf(digit);
      return index >= 0 ? String(index) : digit;
    })
    .replace(/٫/g, '.');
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

export function evaluateExposureDraft(draft: Tool065Draft): Tool065Evaluation {
  const dose = parseDecimalText(draft.dosePerAdministration, TOOL_065_MIN_DOSE, TOOL_065_MAX_DOSE);
  const frequency = parseDecimalText(draft.dosesPerWeek, TOOL_065_MIN_FREQUENCY, TOOL_065_MAX_FREQUENCY);
  const issues: Tool065Issue[] = [];
  if (dose.status === 'invalid') issues.push({ field: 'dosePerAdministration', code: dose.issue });
  if (frequency.status === 'invalid') issues.push({ field: 'dosesPerWeek', code: frequency.issue });
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  if (dose.status === 'empty' && frequency.status === 'empty') {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }
  if (dose.status === 'empty' || frequency.status === 'empty') {
    return { state: 'PARTIAL', issues: [], completeCount: dose.status === 'valid' || frequency.status === 'valid' ? 1 : 0, input: null };
  }

  const candidate = {
    testosterone_mg_per_dose: dose.value,
    doses_per_week: frequency.value,
  };
  const parsed = TestosteroneExposureInputSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'dosePerAdministration', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return {
    state: 'READY',
    issues: [],
    completeCount: 2,
    input: parsed.data,
  };
}

export function toTool065UiState(state: Tool065ContractState, hasOutput: boolean): Tool065UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildExposureCsv(
  input: TestosteroneExposureInput,
  result: TestosteroneExposureDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.065-aromatase-conversion-calculator'),
    csvRow('calculated_at', calculatedAt),
    csvRow('testosterone_mg_per_dose', input.testosterone_mg_per_dose),
    csvRow('doses_per_week', input.doses_per_week),
    csvRow('weekly_testosterone_mg', result.weekly_testosterone_mg),
    csvRow('daily_average_testosterone_mg', result.daily_average_testosterone_mg),
    csvRow('e2_estimate', 'NOT_AVAILABLE'),
    csvRow('aromatization_rate', result.aromatization_rate),
    csvRow('e2_band', result.e2_band),
    csvRow('ai_effect', result.ai_effect),
    csvRow('body_fat_effect', result.body_fat_effect),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('individual_prediction', result.individual_prediction),
    csvRow('recommendation', result.recommendation),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('formula_id', result.formula_id),
    csvRow('claims_suppressed', result.claims_suppressed),
    csvRow('unit', 'mg/week'),
  ];
  return rows.join('\n') + '\n';
}
