/**
 * Tool #073 — Immune System Optimizer
 * UI/contract layer for a descriptive laboratory and self-report record.
 *
 * There is no approved immunity score, resilience tier, vitamin D context,
 * priority, warning, reference-range or confidence rule.
 */
import {
  IMMUNE_SLEEP_MAX,
  IMMUNE_SLEEP_MIN,
  IMMUNE_VITAMIN_D_MAX,
  IMMUNE_VITAMIN_D_MIN,
  ImmuneSystemInputSchema,
  type ImmuneSystemInput,
  type ImmuneSystemResult,
  type ImmuneTrainingStrainLevel,
} from '../schemas/tool-073-immune-system-optimizer';

export const TOOL_073_MIN_VITAMIN_D = IMMUNE_VITAMIN_D_MIN;
export const TOOL_073_MAX_VITAMIN_D = IMMUNE_VITAMIN_D_MAX;
export const TOOL_073_MIN_SLEEP = IMMUNE_SLEEP_MIN;
export const TOOL_073_MAX_SLEEP = IMMUNE_SLEEP_MAX;
export const TOOL_073_CSV_FILENAME = 'tool-073-immune-observations.csv';

export type Tool073TriState = 'yes' | 'no' | 'unanswered';
export type Tool073StrainChoice = ImmuneTrainingStrainLevel | 'unanswered';

export interface Tool073Draft {
  vitaminD: string;
  sleepHours: string;
  strain: Tool073StrainChoice;
  recurrentInfections: Tool073TriState;
  zincVitaminC: Tool073TriState;
}

export const TOOL_073_EMPTY_DRAFT: Tool073Draft = {
  vitaminD: '',
  sleepHours: '',
  strain: 'unanswered',
  recurrentInfections: 'unanswered',
  zincVitaminC: 'unanswered',
};

export const TOOL_073_STRAIN_OPTIONS = [
  { value: 'light-moderate', labelKey: 'strain_light', helpKey: 'strain_light_help' },
  { value: 'hard', labelKey: 'strain_hard', helpKey: 'strain_hard_help' },
  { value: 'extreme-overreaching', labelKey: 'strain_extreme', helpKey: 'strain_extreme_help' },
] as const;

export const TOOL_073_NUMBER_FIELDS = [
  { fieldId: 'vitaminD', key: 'vitamin_d_ng_ml', labelKey: 'field_vitamin_d', helpKey: 'help_vitamin_d', unit: 'ng/mL', unitKey: 'unit_ng_ml', min: TOOL_073_MIN_VITAMIN_D, max: TOOL_073_MAX_VITAMIN_D, optional: true },
  { fieldId: 'sleepHours', key: 'sleep_hours_average', labelKey: 'field_sleep', helpKey: 'help_sleep', unit: 'hours/night', unitKey: 'unit_hours', min: TOOL_073_MIN_SLEEP, max: TOOL_073_MAX_SLEEP, optional: false },
] as const;

export const TOOL_073_BOOLEAN_FIELDS = [
  { fieldId: 'recurrentInfections', key: 'recurrent_upper_respiratory_infections', labelKey: 'field_infections', helpKey: 'help_infections' },
  { fieldId: 'zincVitaminC', key: 'takes_zinc_vitamin_c', labelKey: 'field_zinc', helpKey: 'help_zinc' },
] as const;

export const TOOL_073_FIELD_CONTRACT = [
  ...TOOL_073_NUMBER_FIELDS,
  ...TOOL_073_BOOLEAN_FIELDS,
  { fieldId: 'strain', key: 'training_strain_level', labelKey: 'field_strain', helpKey: 'help_strain' },
] as const;

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool073Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool073Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_073_CLAIMS: readonly Tool073Claim[] = [
  claim('C-073-01', 'A 20-point baseline plus weighted sleep, vitamin D, training strain, supplement and infection-history points gives a 0–100 immune resilience score.'),
  claim('C-073-02', 'A score below 45 means compromised immunity, 45 to 74 means moderate resilience and 75 or more means robust resilience.'),
  claim('C-073-03', 'A serum 25(OH)D of 40 to 70 ng/mL is optimal and adds 30 immune points.'),
  claim('C-073-04', 'A serum 25(OH)D below 30 ng/mL impairs innate T-cell activation.'),
  claim('C-073-05', 'When vitamin D is untested, +15 can stand in and the score still describes immune resilience.'),
  claim('C-073-06', 'Sleeping 7.5 hours or more adds 25 immune points and sleeping under 6.5 hours adds only 5.'),
  claim('C-073-07', 'Chronic sleep deprivation blunts natural killer cell function in this person.'),
  claim('C-073-08', 'Extreme overreaching training creates a transient immunosuppressive window.'),
  claim('C-073-09', 'A deload can prevent an immune crash.'),
  claim('C-073-10', 'Taking zinc and vitamin C adds 15 points of immune capacity.'),
  claim('C-073-11', 'Self-reported recurrent colds signal underlying immunological stress.'),
  claim('C-073-12', 'The score can guide supplementation, training or immune enhancement priorities.'),
  claim('C-073-13', 'An immune resilience reference range of 0 to 100 is meaningful for an individual.'),
  claim('C-073-14', 'A confidence of 0.8 describes how reliable the immunity result is.'),
  claim('C-073-15', 'The score predicts infection risk or immune competence for this person.'),
  claim('C-073-16', 'Sleep, training strain and supplement intake are direct measurements of immune function.'),
];

export const TOOL_073_CLAIMS_SUPPRESSED = TOOL_073_CLAIMS.length;

/* ── Record definition and capability ───────────────────────────────────── */

export interface Tool073Source {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_073_SOURCES: readonly Tool073Source[] = [
  {
    id: 'self-report-immune-observation-record',
    title: 'Self-reported immune observation inventory',
    publisher: 'Tool contract — no clinical authority',
    year: null,
    url: null,
    scope:
      'Defines one optional laboratory entry, one numeric self-report, one self-selected training category and two yes/no reports. It is not a validated immunity model, laboratory reference range, tier classification, examination or clinical decision rule.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_073_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.072-systemic-inflammation-calculator',
    targetSlug: 'tool-072-systemic-inflammation-calculator',
    category: 'medical-monitoring',
    labelKey: 'cross_072',
    reasonKey: 'cross_072_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.071-antioxidant-manager',
    targetSlug: 'tool-071-antioxidant-manager',
    category: 'medical-monitoring',
    labelKey: 'cross_071',
    reasonKey: 'cross_071_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.074-blood-pressure-tracker',
    targetSlug: 'tool-074-blood-pressure-tracker',
    category: 'medical-monitoring',
    labelKey: 'cross_074',
    reasonKey: 'cross_074_reason',
    transfer: 'manual-reentry' as const,
  },
] as const;

export const TOOL_073_CAPABILITY = {
  can: 'Record an optional serum 25(OH)D value, average sleep hours, a self-selected training strain level, a recurrent-infection report and a supplement-intake report exactly as entered.',
  cannot:
    'Compute an immune resilience score or tier; interpret vitamin D; judge immune competence, infection risk, sleep debt, overreaching or supplementation benefit; issue a priority, warning, diagnosis, reference range, confidence, prediction or clinical decision; decide whether any value is safe; save, sync, transfer to AI or write a dashboard snapshot.',
  sources:
    'One E1 record definition with no clinical authority. No approved immunity, vitamin D, sleep, training or population source pack exists.',
  why: 'The legacy 20-point baseline, vitamin D 30/18/5/+15 weights, sleep 25/15/5 weights, training 15/10/-10 weights, zinc and vitamin C 15 points, infection -15 points, 45/75 tiers, optimal vitamin D window, cytokine warnings and 0.8 confidence were implementation constants with no approved source. The untested vitamin D branch awarded +15, which converts an unknown measurement into a favourable score contribution. Sleep, training strain and supplement intake are habits, not measurements of immune function.',
  cost: 'Local 073 observation record only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop:
    'Stop when a required entry is blank or invalid, or the strict schema fails.',
  restore:
    'Clear the page and re-enter observations; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_073_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'NOT_AVAILABLE', note: 'No score, equation or arithmetic; only exact echo of entered observations.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Three manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every displayed value is an entered observation or NOT_AVAILABLE.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type Tool073IssueCode =
  | 'invalid_number'
  | 'too_many_decimals'
  | 'out_of_range'
  | 'schema_mismatch';

export type Tool073Issue = { field: keyof Tool073Draft; code: Tool073IssueCode };
export type Tool073ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool073UiState = Tool073ContractState | 'FULL' | 'DEGRADED';

export interface Tool073Evaluation {
  state: Tool073ContractState;
  issues: Tool073Issue[];
  completeCount: number;
  input: ImmuneSystemInput | null;
}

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

export type TextParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: Tool073IssueCode };

export function parseDecimalText(text: string, min: number, max: number, maxDecimals = 1): TextParse {
  const normalized = normalizeDigits(text);
  if (normalized === '') return { status: 'empty', value: null, issue: null };
  if (!/^[0-9]+(?:\.[0-9]+)?$/.test(normalized)) {
    return { status: 'invalid', value: null, issue: 'invalid_number' };
  }
  if (normalized.includes('.') && normalized.split('.')[1].length > maxDecimals) {
    return { status: 'invalid', value: null, issue: 'too_many_decimals' };
  }
  const value = Number(normalized);
  if (!Number.isFinite(value)) return { status: 'invalid', value: null, issue: 'invalid_number' };
  if (value < min || value > max) return { status: 'invalid', value: null, issue: 'out_of_range' };
  return { status: 'valid', value, issue: null };
}

export function evaluateImmuneDraft(draft: Tool073Draft): Tool073Evaluation {
  const issues: Tool073Issue[] = [];
  const vitaminD = parseDecimalText(draft.vitaminD, TOOL_073_MIN_VITAMIN_D, TOOL_073_MAX_VITAMIN_D);
  const sleep = parseDecimalText(draft.sleepHours, TOOL_073_MIN_SLEEP, TOOL_073_MAX_SLEEP);
  if (vitaminD.status === 'invalid') issues.push({ field: 'vitaminD', code: vitaminD.issue });
  if (sleep.status === 'invalid') issues.push({ field: 'sleepHours', code: sleep.issue });
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  const answered = TOOL_073_BOOLEAN_FIELDS.filter((field) => draft[field.fieldId] !== 'unanswered').length;
  const strainAnswered = draft.strain !== 'unanswered' ? 1 : 0;
  const numericValid = (vitaminD.status === 'valid' ? 1 : 0) + (sleep.status === 'valid' ? 1 : 0);
  const completeCount = answered + strainAnswered + numericValid;
  const hasProgress = completeCount > 0;

  if (!hasProgress) {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }

  if (sleep.status !== 'valid' || strainAnswered === 0 || answered < TOOL_073_BOOLEAN_FIELDS.length) {
    return { state: 'PARTIAL', issues: [], completeCount, input: null };
  }

  const parsed = ImmuneSystemInputSchema.safeParse({
    ...(vitaminD.status === 'valid' ? { vitamin_d_ng_ml: vitaminD.value } : {}),
    sleep_hours_average: sleep.value,
    training_strain_level: draft.strain,
    recurrent_upper_respiratory_infections: draft.recurrentInfections === 'yes',
    takes_zinc_vitamin_c: draft.zincVitaminC === 'yes',
  });
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'sleepHours', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return { state: 'READY', issues: [], completeCount, input: parsed.data };
}

export function toTool073UiState(state: Tool073ContractState, hasOutput: boolean): Tool073UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

function csvCell(value: string): string {
  const needsQuote = value.includes('"') || value.includes(',') || value.includes(String.fromCharCode(10)) || value.includes(String.fromCharCode(13));
  return needsQuote ? '"' + value.split('"').join('""') + '"' : value;
}

const csvRow = (key: string, value: string | number): string => csvCell(key) + ',' + csvCell(String(value));
const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildImmuneCsv(input: ImmuneSystemInput, result: ImmuneSystemResult, calculatedAt: string): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.073-immune-system-optimizer'),
    csvRow('calculated_at', calculatedAt),
    csvRow('vitamin_d_ng_ml', typeof input.vitamin_d_ng_ml === 'number' ? input.vitamin_d_ng_ml : 'NOT_PROVIDED'),
    csvRow('sleep_hours_average', input.sleep_hours_average),
    csvRow('training_strain_level', input.training_strain_level),
    csvRow('recurrent_upper_respiratory_infections', yesNo(input.recurrent_upper_respiratory_infections)),
    csvRow('takes_zinc_vitamin_c', yesNo(input.takes_zinc_vitamin_c)),
    csvRow('record_id', result.record_id),
    csvRow('immune_resilience_score', result.immune_resilience_score),
    csvRow('resilience_band', result.resilience_band),
    csvRow('vitamin_d_context', result.vitamin_d_context),
    csvRow('targeted_priorities', result.targeted_priorities),
    csvRow('warnings', result.warnings),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('claims_suppressed', result.claims_suppressed),
  ];
  return rows.join(String.fromCharCode(10)) + String.fromCharCode(10);
}
