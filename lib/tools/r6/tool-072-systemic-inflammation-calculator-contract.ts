/**
 * Tool #072 — Systemic Inflammation Calculator
 * UI/contract layer for a descriptive measurement and self-report record.
 *
 * There is no approved systemic-inflammation score, risk band, hs-CRP
 * interpretation, recommendation, warning, reference-range or confidence rule.
 */
import {
  SYSTEMIC_INFLAMMATION_CRP_MAX,
  SYSTEMIC_INFLAMMATION_CRP_MIN,
  SYSTEMIC_INFLAMMATION_SLEEP_MAX,
  SYSTEMIC_INFLAMMATION_SLEEP_MIN,
  SYSTEMIC_INFLAMMATION_WAIST_MAX,
  SYSTEMIC_INFLAMMATION_WAIST_MIN,
  SystemicInflammationInputSchema,
  type SystemicInflammationInput,
  type SystemicInflammationResult,
} from '../schemas/tool-072-systemic-inflammation-calculator';

export const TOOL_072_MIN_CRP = SYSTEMIC_INFLAMMATION_CRP_MIN;
export const TOOL_072_MAX_CRP = SYSTEMIC_INFLAMMATION_CRP_MAX;
export const TOOL_072_MIN_WAIST = SYSTEMIC_INFLAMMATION_WAIST_MIN;
export const TOOL_072_MAX_WAIST = SYSTEMIC_INFLAMMATION_WAIST_MAX;
export const TOOL_072_MIN_SLEEP = SYSTEMIC_INFLAMMATION_SLEEP_MIN;
export const TOOL_072_MAX_SLEEP = SYSTEMIC_INFLAMMATION_SLEEP_MAX;
export const TOOL_072_CSV_FILENAME = 'tool-072-systemic-inflammation-observations.csv';

export type Tool072TriState = 'yes' | 'no' | 'unanswered';

export interface Tool072Draft {
  hsCrp: string;
  waistCm: string;
  sleepHours: string;
  smokerAlcohol: Tool072TriState;
  jointPain: Tool072TriState;
}

export const TOOL_072_EMPTY_DRAFT: Tool072Draft = {
  hsCrp: '',
  waistCm: '',
  sleepHours: '',
  smokerAlcohol: 'unanswered',
  jointPain: 'unanswered',
};

export const TOOL_072_BOOLEAN_FIELDS = [
  { fieldId: 'smokerAlcohol', key: 'smoker_or_heavy_alcohol', labelKey: 'field_smoker_alcohol', helpKey: 'help_smoker_alcohol' },
  { fieldId: 'jointPain', key: 'chronic_joint_pain', labelKey: 'field_joint_pain', helpKey: 'help_joint_pain' },
] as const;

export const TOOL_072_NUMBER_FIELDS = [
  { fieldId: 'waistCm', key: 'waist_circumference_cm', labelKey: 'field_waist', helpKey: 'help_waist', unit: 'cm', unitKey: 'unit_cm', min: TOOL_072_MIN_WAIST, max: TOOL_072_MAX_WAIST, step: 0.1, integer: false, optional: false },
  { fieldId: 'sleepHours', key: 'sleep_hours_per_night', labelKey: 'field_sleep', helpKey: 'help_sleep', unit: 'hours/night', unitKey: 'unit_hours', min: TOOL_072_MIN_SLEEP, max: TOOL_072_MAX_SLEEP, step: 0.1, integer: false, optional: false },
  { fieldId: 'hsCrp', key: 'hs_crp_mg_l', labelKey: 'field_crp', helpKey: 'help_crp', unit: 'mg/L', unitKey: 'unit_mg_l', min: TOOL_072_MIN_CRP, max: TOOL_072_MAX_CRP, step: 0.1, integer: false, optional: true },
] as const;

export const TOOL_072_FIELD_CONTRACT = [...TOOL_072_NUMBER_FIELDS, ...TOOL_072_BOOLEAN_FIELDS] as const;

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool072Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool072Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_072_CLAIMS: readonly Tool072Claim[] = [
  claim('C-072-01', 'A 10-point baseline plus weighted waist, sleep, lifestyle and joint-pain points measures systemic inflammation.'),
  claim('C-072-02', 'A score of 30 or less means low inflammatory burden, 31 to 65 moderate burden and more than 65 high burden.'),
  claim('C-072-03', 'An hs-CRP below 1.0 mg/L is an optimal result and can be labelled optimal.'),
  claim('C-072-04', 'An hs-CRP from 1.0 to 3.0 mg/L adds 25 points and means moderate cardiovascular risk.'),
  claim('C-072-05', 'An hs-CRP above 3.0 mg/L adds 45 points and means a high systemic inflammatory state.'),
  claim('C-072-06', 'A waist of 102 cm or more adds 25 points and is a significant visceral inflammatory cytokine source.'),
  claim('C-072-07', 'A waist from 94 to 101.9 cm adds 15 points and indicates elevated inflammatory visceral fat.'),
  claim('C-072-08', 'Sleep below 6 hours per night adds 15 points and measures inflammatory sleep debt.'),
  claim('C-072-09', 'Smoking or heavy alcohol adds 20 points and fuels systemic cytokines.'),
  claim('C-072-10', 'Chronic joint pain adds 10 points and measures systemic inflammatory burden.'),
  claim('C-072-11', 'The score can guide anti-inflammatory treatment, supplement or lifestyle priorities.'),
  claim('C-072-12', 'Tool warnings identify a high systemic inflammatory state or a dangerous hs-CRP result.'),
  claim('C-072-13', 'When hs-CRP is untested, the baseline score can stand in for a low or normal inflammatory result.'),
  claim('C-072-14', 'The score predicts cardiovascular or systemic inflammatory risk for an individual.'),
  claim('C-072-15', 'Waist circumference, sleep duration and joint pain are direct measurements of systemic inflammation.'),
];

export const TOOL_072_CLAIMS_SUPPRESSED = TOOL_072_CLAIMS.length;

/* ── Record definition and capability ───────────────────────────────────── */

export interface Tool072Source {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_072_SOURCES: readonly Tool072Source[] = [
  {
    id: 'self-report-systemic-inflammation-observation-record',
    title: 'Self-reported systemic-inflammation observation inventory',
    publisher: 'Tool contract — no clinical authority',
    year: null,
    url: null,
    scope:
      'Defines one optional laboratory entry, two numeric self-measurements and two yes/no reports. It is not a validated inflammation model, laboratory reference range, risk classification, examination or clinical decision rule.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_072_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.071-antioxidant-manager',
    targetSlug: 'tool-071-antioxidant-manager',
    category: 'medical-monitoring',
    labelKey: 'cross_071',
    reasonKey: 'cross_071_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.073-immune-system-optimizer',
    targetSlug: 'tool-073-immune-system-optimizer',
    category: 'medical-monitoring',
    labelKey: 'cross_073',
    reasonKey: 'cross_073_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.070-oxidative-stress-calculator',
    targetSlug: 'tool-070-oxidative-stress-calculator',
    category: 'medical-monitoring',
    labelKey: 'cross_070',
    reasonKey: 'cross_070_reason',
    transfer: 'manual-reentry' as const,
  },
] as const;

export const TOOL_072_CAPABILITY = {
  can: 'Record an optional hs-CRP value, waist circumference, usual sleep duration, a smoking/heavy-alcohol report and a chronic-joint-pain report exactly as entered.',
  cannot:
    'Compute an inflammation score or risk band; interpret hs-CRP; assess systemic inflammation, cardiovascular risk or visceral fat; issue a recommendation, warning, diagnosis, reference range, confidence, prediction or clinical decision; decide whether any value is safe; save, sync, transfer to AI or write a dashboard snapshot.',
  sources:
    'One E1 record definition with no clinical authority. No approved hs-CRP, waist, sleep, symptom, inflammation or population source pack exists.',
  why: 'The legacy 10-point baseline, hs-CRP 25/45-point weights, waist 15/25-point weights, sleep 15-point penalty, smoker/alcohol 20-point penalty, joint-pain 10-point penalty, 30/65 bands, optimal/moderate/high CRP context and cytokine-source warnings were implementation constants with no approved source. hs-CRP is a laboratory acute-phase reactant, but no assay, population, unit or decision threshold has been approved here; waist, sleep and joint pain are not direct measurements of systemic inflammation.',
  cost: 'Local 072 observation record only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when a required entry is blank or invalid, or the strict schema fails.',
  restore: 'Clear the page and re-enter observations; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_072_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'NOT_AVAILABLE', note: 'No score, equation or arithmetic; only exact echo of entered observations.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Three manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every displayed value is an entered observation or NOT_AVAILABLE.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type TextParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: Tool072IssueCode };

export type Tool072IssueCode =
  | 'invalid_number'
  | 'too_many_decimals'
  | 'out_of_range'
  | 'schema_mismatch';

export type Tool072Issue = { field: keyof Tool072Draft; code: Tool072IssueCode };
export type Tool072ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool072UiState = Tool072ContractState | 'FULL' | 'DEGRADED';

export interface Tool072Evaluation {
  state: Tool072ContractState;
  issues: Tool072Issue[];
  completeCount: number;
  input: SystemicInflammationInput | null;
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

export function parseDecimalText(text: string, min: number, max: number, maxDecimals = 1): TextParse {
  const normalized = normalizeDigits(text);
  if (normalized === '') return { status: 'empty', value: null, issue: null };
  if (!/^[0-9]+(?:.[0-9]+)?$/.test(normalized)) {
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

export function evaluateSystemicInflammationDraft(draft: Tool072Draft): Tool072Evaluation {
  const issues: Tool072Issue[] = [];
  const waist = parseDecimalText(draft.waistCm, TOOL_072_MIN_WAIST, TOOL_072_MAX_WAIST);
  const sleep = parseDecimalText(draft.sleepHours, TOOL_072_MIN_SLEEP, TOOL_072_MAX_SLEEP);
  const crp = parseDecimalText(draft.hsCrp, TOOL_072_MIN_CRP, TOOL_072_MAX_CRP);

  if (waist.status === 'invalid') issues.push({ field: 'waistCm', code: waist.issue });
  if (sleep.status === 'invalid') issues.push({ field: 'sleepHours', code: sleep.issue });
  if (crp.status === 'invalid') issues.push({ field: 'hsCrp', code: crp.issue });
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  const answered = TOOL_072_BOOLEAN_FIELDS.filter((field) => draft[field.fieldId] !== 'unanswered').length;
  const numericValid =
    (waist.status === 'valid' ? 1 : 0) + (sleep.status === 'valid' ? 1 : 0) + (crp.status === 'valid' ? 1 : 0);
  const completeCount = answered + numericValid;
  const hasProgress =
    answered > 0 || waist.status === 'valid' || sleep.status === 'valid' || crp.status === 'valid';

  if (!hasProgress) {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }

  if (waist.status !== 'valid' || sleep.status !== 'valid' || answered < TOOL_072_BOOLEAN_FIELDS.length) {
    return { state: 'PARTIAL', issues: [], completeCount, input: null };
  }

  const parsed = SystemicInflammationInputSchema.safeParse({
    ...(crp.status === 'valid' ? { hs_crp_mg_l: crp.value } : {}),
    waist_circumference_cm: waist.value,
    sleep_hours_per_night: sleep.value,
    smoker_or_heavy_alcohol: draft.smokerAlcohol === 'yes',
    chronic_joint_pain: draft.jointPain === 'yes',
  });
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'waistCm', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return { state: 'READY', issues: [], completeCount, input: parsed.data };
}

export function toTool072UiState(state: Tool072ContractState, hasOutput: boolean): Tool072UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  value.includes('"') || value.includes(',') || value.includes(String.fromCharCode(10)) || value.includes(String.fromCharCode(13))
    ? '"' + value.replace(/"/g, '""') + '"'
    : value;

const csvRow = (key: string, value: string | number): string => csvCell(key) + ',' + csvCell(String(value));
const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildSystemicInflammationCsv(
  input: SystemicInflammationInput,
  result: SystemicInflammationResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.072-systemic-inflammation-calculator'),
    csvRow('calculated_at', calculatedAt),
    csvRow('hs_crp_mg_l', typeof input.hs_crp_mg_l === 'number' ? input.hs_crp_mg_l : 'NOT_PROVIDED'),
    csvRow('waist_circumference_cm', input.waist_circumference_cm),
    csvRow('sleep_hours_per_night', input.sleep_hours_per_night),
    csvRow('smoker_or_heavy_alcohol', yesNo(input.smoker_or_heavy_alcohol)),
    csvRow('chronic_joint_pain', yesNo(input.chronic_joint_pain)),
    csvRow('record_id', result.record_id),
    csvRow('inflammation_risk_score', result.inflammation_risk_score),
    csvRow('risk_band', result.risk_band),
    csvRow('crp_context', result.crp_context),
    csvRow('key_recommendations', result.key_recommendations),
    csvRow('warnings', result.warnings),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('claims_suppressed', result.claims_suppressed),
  ];
  return rows.join(String.fromCharCode(10)) + String.fromCharCode(10);
}
