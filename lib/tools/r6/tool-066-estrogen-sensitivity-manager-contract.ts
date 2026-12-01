/**
 * Tool #066 — R6.1 contract: field contract, draft evaluation, suppressed
 * claims, arithmetic source note, capability statement and CSV export.
 *
 * No sensitivity pattern, sensitivity score, E2 interpretation, band,
 * estrogen status, clinical assessment, individual prediction, reference
 * range, confidence, persistence or AI transfer.
 */
import {
  E2_CONTEXT_MAX_PG_ML,
  E2_CONTEXT_MIN_PG_ML,
  EstrogenSensitivityInputSchema,
  type EstrogenSensitivityDescriptiveResult,
  type EstrogenSensitivityInput,
} from '@/lib/tools/schemas/tool-066-estrogen-sensitivity-manager';

export const TOOL_066_DEBOUNCE_MS = 0;
export const TOOL_066_MIN_E2 = E2_CONTEXT_MIN_PG_ML;
export const TOOL_066_MAX_E2 = E2_CONTEXT_MAX_PG_ML;
export const TOOL_066_CSV_FILENAME = 'tool-066-estrogen-sensitivity-manager.csv';

export type Tool066FieldId = 'e2Context' | 'waterRetention' | 'nippleSensitivity' | 'moodLability' | 'libidoImpact';
export type Tool066RequiredFieldId = 'waterRetention' | 'nippleSensitivity' | 'moodLability' | 'libidoImpact';

export interface Tool066Draft {
  e2Context: string;
  waterRetention: string;
  nippleSensitivity: string;
  moodLability: string;
  libidoImpact: string;
}

export const TOOL_066_EMPTY_DRAFT: Tool066Draft = {
  e2Context: '',
  waterRetention: '',
  nippleSensitivity: '',
  moodLability: '',
  libidoImpact: '',
};

export type Tool066ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool066UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool066IssueCode = 'invalid_number' | 'too_many_decimals' | 'out_of_range' | 'invalid_option' | 'schema_mismatch';

export interface Tool066Issue {
  field: Tool066FieldId;
  code: Tool066IssueCode;
}

export interface Tool066Evaluation {
  state: Tool066ContractState;
  issues: Tool066Issue[];
  completeCount: number;
  input: EstrogenSensitivityInput | null;
}

export interface Tool066FieldContract {
  fieldId: Tool066FieldId;
  key: keyof EstrogenSensitivityInput;
  labelKey: string;
  helpKey: string;
  type: 'decimal' | 'select';
  unit: string;
  unitKey: string;
  min: number;
  max: number;
  step: number;
  required: boolean;
  options?: readonly { value: string; labelKey: string }[];
}

export const TOOL_066_FIELD_CONTRACT: readonly Tool066FieldContract[] = [
  {
    fieldId: 'e2Context',
    key: 'e2_level_pg_ml',
    labelKey: 'field_e2',
    helpKey: 'help_e2',
    type: 'decimal',
    unit: 'pg/mL',
    unitKey: 'unit_pg_ml',
    min: TOOL_066_MIN_E2,
    max: TOOL_066_MAX_E2,
    step: 0.1,
    required: false,
  },
  {
    fieldId: 'waterRetention',
    key: 'water_retention_score',
    labelKey: 'field_water',
    helpKey: 'help_water',
    type: 'select',
    unit: 'score 0–3',
    unitKey: 'unit_score_0_3',
    min: 0,
    max: 3,
    step: 1,
    required: true,
    options: [
      { value: '0', labelKey: 'option_none_0' },
      { value: '1', labelKey: 'option_mild_1' },
      { value: '2', labelKey: 'option_moderate_2' },
      { value: '3', labelKey: 'option_severe_3' },
    ],
  },
  {
    fieldId: 'nippleSensitivity',
    key: 'nipple_sensitivity',
    labelKey: 'field_nipple',
    helpKey: 'help_nipple',
    type: 'select',
    unit: 'yes/no',
    unitKey: 'unit_yes_no',
    min: 0,
    max: 1,
    step: 1,
    required: true,
    options: [
      { value: 'no', labelKey: 'option_no' },
      { value: 'yes', labelKey: 'option_yes' },
    ],
  },
  {
    fieldId: 'moodLability',
    key: 'mood_lability_score',
    labelKey: 'field_mood',
    helpKey: 'help_mood',
    type: 'select',
    unit: 'score 0–3',
    unitKey: 'unit_score_0_3',
    min: 0,
    max: 3,
    step: 1,
    required: true,
    options: [
      { value: '0', labelKey: 'option_none_0' },
      { value: '1', labelKey: 'option_mild_1' },
      { value: '2', labelKey: 'option_moderate_2' },
      { value: '3', labelKey: 'option_severe_3' },
    ],
  },
  {
    fieldId: 'libidoImpact',
    key: 'libido_impact',
    labelKey: 'field_libido',
    helpKey: 'help_libido',
    type: 'select',
    unit: 'none/reduced/crashed',
    unitKey: 'unit_libido',
    min: 0,
    max: 2,
    step: 1,
    required: true,
    options: [
      { value: 'none', labelKey: 'option_no_change' },
      { value: 'reduced', labelKey: 'option_reduced' },
      { value: 'crashed', labelKey: 'option_crashed' },
    ],
  },
];

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool066Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool066Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_066_CLAIMS: readonly Tool066Claim[] = [
  claim('C-066-01', 'Estradiol from 20 to 80 pg/mL is a normal band for every user.'),
  claim('C-066-02', 'Estradiol above 80 pg/mL proves an elevated-estrogen state.'),
  claim('C-066-03', 'Estradiol below 20 pg/mL proves a low-estrogen state.'),
  claim('C-066-04', 'Water-retention score maps to a specific estradiol value.'),
  claim('C-066-05', 'Nipple sensitivity proves high estradiol or gynecomastia.'),
  claim('C-066-06', 'Mood lability maps to an estradiol band.'),
  claim('C-066-07', 'Crashed libido proves low estradiol.'),
  claim('C-066-08', 'A weighted 0–20 total symptom score is a validated sensitivity score.'),
  claim('C-066-09', 'Low, normal and high estrogen-sensitivity classifications are established.'),
  claim('C-066-10', 'A sensitivity score can be calculated from symptom severity.'),
  claim('C-066-11', 'The tool can predict an individual estradiol response or symptom course.'),
  claim('C-066-12', 'The tool can recommend an aromatase inhibitor, dose or titration.'),
  claim('C-066-13', 'Body-fat percentage has a known coefficient on estrogen sensitivity.'),
  claim('C-066-14', 'A confidence score of 0.8 or 0.7 can be attached to the pattern.'),
  claim('C-066-15', 'A single reference range applies to every user and every assay.'),
  claim('C-066-16', 'Symptoms alone establish an estrogen diagnosis or urgency level.'),
  claim('C-066-17', 'History, auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for this health input.'),
];

/* ── Arithmetic source only, no clinical pack ───────────────────────────── */

export interface Tool066FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_066_FORMULA_SOURCES: readonly Tool066FormulaSource[] = [
  {
    id: 'descriptive-symptom-domain-count',
    title: 'Reported symptom domains = (water-retention score > 0) + (nipple sensitivity = yes) + (mood-lability score > 0) + (libido impact ≠ none)',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope:
      'Counts how many of four user-reported domains were reported. It does not weight severity, create a sensitivity pattern or score, interpret E2, assign a band, predict an individual response, recommend treatment or supply a reference range or confidence score.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_066_SOURCES: readonly Tool066FormulaSource[] = [];

export const TOOL_066_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.065-aromatase-conversion-calculator',
    targetSlug: 'tool-065-aromatase-conversion-calculator',
    category: 'pharmacokinetics',
    labelKey: 'cross_065',
    reasonKey: 'cross_065_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.067-estrogen-balance-calculator',
    targetSlug: 'tool-067-estrogen-balance-calculator',
    category: 'hormonal-health',
    labelKey: 'cross_067',
    reasonKey: 'cross_067_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_066_CAPABILITY = {
  can: 'Record four user-reported symptom domains, optionally record an E2 value as context, and count how many domains have any symptom reported.',
  cannot:
    'Classify estrogen sensitivity; calculate a sensitivity score or weighted total; interpret E2 or assign a band; diagnose gynecomastia; recommend an aromatase inhibitor, dose, protocol or start date; predict an individual response or symptom course; provide a reference range, confidence score, risk, urgency, history, auto-save, dashboard snapshot, AI analysis or cloud transfer.',
  sources: 'Only the domain-count arithmetic definition is sourced (E1). No approved estrogen-sensitivity or E2 source pack exists.',
  why: 'The legacy sensitivity pattern, 0–20 total score, 0–20 reference range, warning thresholds, confidence 0.8 and inhibitor logic were fabricated and audited as unapproved. Symptoms and a single E2 value cannot establish sensitivity.',
  cost: 'Local 066 counting only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when a required symptom field is blank, a value is outside its allowed option, the optional E2 field is non-numeric or out of range, or the strict schema fails.',
  restore: 'Clear the page and re-enter values; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_066_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'Domain count only; no weighting or clinical model.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every output is an entered value or a stated count.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type DecimalTextParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: Tool066IssueCode };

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

const WATER_VALUES = new Set(['0', '1', '2', '3']);
const NIPPLE_VALUES = new Set(['no', 'yes']);
const LIBIDO_VALUES = new Set(['none', 'reduced', 'crashed']);

const requiredFilled = (draft: Tool066Draft): number =>
  (draft.waterRetention !== '' ? 1 : 0) +
  (draft.nippleSensitivity !== '' ? 1 : 0) +
  (draft.moodLability !== '' ? 1 : 0) +
  (draft.libidoImpact !== '' ? 1 : 0);

export function evaluateSensitivityDraft(draft: Tool066Draft): Tool066Evaluation {
  const issues: Tool066Issue[] = [];
  const e2 = parseDecimalText(draft.e2Context, TOOL_066_MIN_E2, TOOL_066_MAX_E2);
  if (e2.status === 'invalid') issues.push({ field: 'e2Context', code: e2.issue });

  if (draft.waterRetention !== '' && !WATER_VALUES.has(draft.waterRetention)) {
    issues.push({ field: 'waterRetention', code: 'invalid_option' });
  }
  if (draft.nippleSensitivity !== '' && !NIPPLE_VALUES.has(draft.nippleSensitivity)) {
    issues.push({ field: 'nippleSensitivity', code: 'invalid_option' });
  }
  if (draft.moodLability !== '' && !WATER_VALUES.has(draft.moodLability)) {
    issues.push({ field: 'moodLability', code: 'invalid_option' });
  }
  if (draft.libidoImpact !== '' && !LIBIDO_VALUES.has(draft.libidoImpact)) {
    issues.push({ field: 'libidoImpact', code: 'invalid_option' });
  }

  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  const requiredCount = requiredFilled(draft);
  if (e2.status === 'empty' && requiredCount === 0) {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }
  if (requiredCount < 4) {
    return { state: 'PARTIAL', issues: [], completeCount: requiredCount + (e2.status === 'valid' ? 1 : 0), input: null };
  }

  const candidate = {
    e2_level_pg_ml: e2.status === 'valid' ? e2.value : null,
    water_retention_score: Number(draft.waterRetention),
    nipple_sensitivity: draft.nippleSensitivity === 'yes',
    mood_lability_score: Number(draft.moodLability),
    libido_impact: draft.libidoImpact as 'none' | 'reduced' | 'crashed',
  };
  const parsed = EstrogenSensitivityInputSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'waterRetention', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return { state: 'READY', issues: [], completeCount: 5, input: parsed.data };
}

export function toTool066UiState(state: Tool066ContractState, hasOutput: boolean): Tool066UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildSensitivityCsv(
  input: EstrogenSensitivityInput,
  result: EstrogenSensitivityDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.066-estrogen-sensitivity-manager'),
    csvRow('calculated_at', calculatedAt),
    csvRow('e2_context_pg_ml', input.e2_level_pg_ml === null ? 'NOT_RECORDED' : input.e2_level_pg_ml),
    csvRow('e2_interpretation', result.e2_interpretation),
    csvRow('water_retention_score', input.water_retention_score),
    csvRow('nipple_sensitivity', input.nipple_sensitivity ? 'yes' : 'no'),
    csvRow('mood_lability_score', input.mood_lability_score),
    csvRow('libido_impact', input.libido_impact),
    csvRow('symptom_domains_reported', result.symptom_domains_reported),
    csvRow('sensitivity_pattern', result.sensitivity_pattern),
    csvRow('sensitivity_score', 'NOT_AVAILABLE'),
    csvRow('e2_band', result.e2_band),
    csvRow('estrogen_status', result.estrogen_status),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('individual_prediction', result.individual_prediction),
    csvRow('recommendation', result.recommendation),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('formula_id', result.formula_id),
    csvRow('claims_suppressed', result.claims_suppressed),
  ];
  return rows.join('\n') + '\n';
}
