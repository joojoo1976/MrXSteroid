/**
 * Tool #070 — Oxidative Stress Calculator
 * UI/contract layer for a descriptive self-report record.
 *
 * There is no approved oxidative-stress score, burden-tier, redox-balance,
 * recommendation, warning, reference-range or confidence rule.
 */
import {
  OXIDATIVE_ANDROGEN_MAX_MG,
  OXIDATIVE_ANTIOXIDANT_MAX_SERVINGS,
  OXIDATIVE_SLEEP_MAX_H,
  OXIDATIVE_SLEEP_MIN_H,
  OXIDATIVE_TRAINING_MAX_H,
  OXIDATIVE_TRAINING_MIN_H,
  OxidativeStressInputSchema,
  type OxidativeStressInput,
  type OxidativeStressResult,
} from '../schemas/tool-070-oxidative-stress-calculator';

export const TOOL_070_MIN_SLEEP = OXIDATIVE_SLEEP_MIN_H;
export const TOOL_070_MAX_SLEEP = OXIDATIVE_SLEEP_MAX_H;
export const TOOL_070_MIN_TRAINING = OXIDATIVE_TRAINING_MIN_H;
export const TOOL_070_MAX_TRAINING = OXIDATIVE_TRAINING_MAX_H;
export const TOOL_070_MAX_ANDROGEN = OXIDATIVE_ANDROGEN_MAX_MG;
export const TOOL_070_MAX_ANTIOXIDANT = OXIDATIVE_ANTIOXIDANT_MAX_SERVINGS;
export const TOOL_070_CSV_FILENAME = 'tool-070-oxidative-stress-observations.csv';

export type Tool070TriState = 'yes' | 'no' | 'unanswered';

export interface Tool070Draft {
  sleepHours: string;
  trainingHours: string;
  androgenDose: string;
  antioxidantServings: string;
  smoker: Tool070TriState;
  highSugarDiet: Tool070TriState;
}

export const TOOL_070_EMPTY_DRAFT: Tool070Draft = {
  sleepHours: '',
  trainingHours: '',
  androgenDose: '',
  antioxidantServings: '',
  smoker: 'unanswered',
  highSugarDiet: 'unanswered',
};

export const TOOL_070_BOOLEAN_FIELDS = [
  { fieldId: 'smoker', key: 'smoker_or_vaper', labelKey: 'field_smoker', helpKey: 'help_smoker' },
  { fieldId: 'highSugarDiet', key: 'high_sugar_ultraprocessed_diet', labelKey: 'field_diet', helpKey: 'help_diet' },
] as const;

export const TOOL_070_NUMBER_FIELDS = [
  { fieldId: 'sleepHours', key: 'sleep_hours_night', labelKey: 'field_sleep', helpKey: 'help_sleep', unit: 'h/night', unitKey: 'unit_hours', min: TOOL_070_MIN_SLEEP, max: TOOL_070_MAX_SLEEP, step: 0.5, integer: false },
  { fieldId: 'trainingHours', key: 'hard_training_hours_week', labelKey: 'field_training', helpKey: 'help_training', unit: 'h/week', unitKey: 'unit_hours_week', min: TOOL_070_MIN_TRAINING, max: TOOL_070_MAX_TRAINING, step: 0.5, integer: false },
  { fieldId: 'androgenDose', key: 'androgen_dose_mg_week', labelKey: 'field_androgen', helpKey: 'help_androgen', unit: 'mg/week', unitKey: 'unit_mg_week', min: 0, max: TOOL_070_MAX_ANDROGEN, step: 10, integer: false },
  { fieldId: 'antioxidantServings', key: 'antioxidant_rich_servings_day', labelKey: 'field_antioxidant', helpKey: 'help_antioxidant', unit: 'servings/day', unitKey: 'unit_servings_day', min: 0, max: TOOL_070_MAX_ANTIOXIDANT, step: 0.5, integer: false },
] as const;

export const TOOL_070_FIELD_CONTRACT = [...TOOL_070_NUMBER_FIELDS, ...TOOL_070_BOOLEAN_FIELDS] as const;

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool070Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool070Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_070_CLAIMS: readonly Tool070Claim[] = [
  claim('C-070-01', 'A 10-point baseline plus sleep, training, smoking, diet, androgen and antioxidant points measures oxidative stress burden.'),
  claim('C-070-02', 'A score of 0 to 30 means low oxidative stress and 61 or more means high oxidative stress.'),
  claim('C-070-03', 'Seven or more hours of sleep lower oxidative stress.'),
  claim('C-070-04', 'More than twelve hours of hard training weekly raise oxidative stress.'),
  claim('C-070-05', 'Smoking or vaping is the primary oxidative driver and adds 25 points.'),
  claim('C-070-06', 'A high-sugar ultraprocessed diet adds 15 points to oxidative burden.'),
  claim('C-070-07', 'An androgen dose of 750 mg weekly or more adds 20 points, and 300 mg or more adds 10.'),
  claim('C-070-08', 'Adequate antioxidant support subtracts 15 points from oxidative burden.'),
  claim('C-070-09', 'Polyphenol-rich whole foods improve redox balance.'),
  claim('C-070-10', 'The score can guide mitigation priorities.'),
  claim('C-070-11', 'A confidence of 0.8 or 0.7 can be attached to the score.'),
  claim('C-070-12', 'A 0-to-100 score is a valid reference range for oxidative stress.'),
  claim('C-070-13', 'A high score means endothelial risk.'),
  claim('C-070-14', 'Supplement doses can be recommended from the score.'),
  claim('C-070-15', 'Auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values.'),
];

/* ── Sources and capability ─────────────────────────────────────────────── */

export interface Tool070Source {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_070_SOURCES: readonly Tool070Source[] = [
  {
    id: 'self-report-redox-lifestyle-observation-record',
    title: 'Self-reported oxidative-stress lifestyle observation inventory',
    publisher: 'Tool contract — no clinical authority',
    year: null,
    url: null,
    scope:
      'Defines four numeric lifestyle entries and two yes/no entries. It is not a validated redox biomarker, oxidative-stress model, examination, reference range or clinical decision rule.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_070_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.069-detoxification-optimizer',
    targetSlug: 'tool-069-detoxification-optimizer',
    category: 'medical-monitoring',
    labelKey: 'cross_069',
    reasonKey: 'cross_069_reason',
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
];

export const TOOL_070_CAPABILITY = {
  can: 'Record four self-reported numeric lifestyle entries and two yes/no entries exactly as entered.',
  cannot:
    'Compute an oxidative-stress score or burden tier; assess redox balance; issue a recommendation, warning, diagnosis, reference range, confidence, prediction or clinical decision; decide whether a supplement, androgen dose, smoking or diet pattern is safe; save, sync, transfer to AI or write a dashboard snapshot.',
  sources:
    'One E1 record definition with no clinical authority. No approved oxidative-stress, redox biomarker, supplement or population source pack exists.',
  why: 'The legacy 10-point baseline, sleep/training/smoking/diet/androgen/antioxidant weights, 0-to-100 range, 30/60 tiers, 25-point smoking penalty, 15-point antioxidant credit and endothelial-risk warning were implementation constants with no approved source. Self-reported lifestyle entries cannot substitute for redox biomarker testing or clinical assessment.',
  cost: 'Local 070 observation record only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when a required entry is unanswered, a numeric entry is blank or invalid, or the strict schema fails.',
  restore: 'Clear the page and re-enter observations; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_070_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'NOT_AVAILABLE', note: 'No score, equation or arithmetic; only exact echo of entered observations.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every displayed value is an entered observation or NOT_AVAILABLE.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type TextParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: Tool070IssueCode };

export type Tool070IssueCode =
  | 'invalid_number'
  | 'invalid_integer'
  | 'too_many_decimals'
  | 'out_of_range'
  | 'schema_mismatch';

export type Tool070Issue = { field: keyof Tool070Draft; code: Tool070IssueCode };
export type Tool070ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool070UiState = Tool070ContractState | 'FULL' | 'DEGRADED';

export interface Tool070Evaluation {
  state: Tool070ContractState;
  issues: Tool070Issue[];
  completeCount: number;
  input: OxidativeStressInput | null;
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

export function parseIntegerText(text: string, min: number, max: number): TextParse {
  const normalized = normalizeDigits(text);
  if (normalized === '') return { status: 'empty', value: null, issue: null };
  if (!/^[0-9]+$/.test(normalized)) {
    const code: Tool070IssueCode = /^[0-9]+\.[0-9]+$/.test(normalized) ? 'invalid_integer' : 'invalid_number';
    return { status: 'invalid', value: null, issue: code };
  }
  const value = Number(normalized);
  if (!Number.isFinite(value)) return { status: 'invalid', value: null, issue: 'invalid_number' };
  if (value < min || value > max) return { status: 'invalid', value: null, issue: 'out_of_range' };
  return { status: 'valid', value, issue: null };
}

export function parseDecimalText(text: string, min: number, max: number): TextParse {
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

export function evaluateOxidativeStressDraft(draft: Tool070Draft): Tool070Evaluation {
  const issues: Tool070Issue[] = [];
  const sleep = parseDecimalText(draft.sleepHours, TOOL_070_MIN_SLEEP, TOOL_070_MAX_SLEEP);
  const training = parseDecimalText(draft.trainingHours, TOOL_070_MIN_TRAINING, TOOL_070_MAX_TRAINING);
  const androgen = parseDecimalText(draft.androgenDose, 0, TOOL_070_MAX_ANDROGEN);
  const antioxidant = parseDecimalText(draft.antioxidantServings, 0, TOOL_070_MAX_ANTIOXIDANT);

  if (sleep.status === 'invalid') issues.push({ field: 'sleepHours', code: sleep.issue });
  if (training.status === 'invalid') issues.push({ field: 'trainingHours', code: training.issue });
  if (androgen.status === 'invalid') issues.push({ field: 'androgenDose', code: androgen.issue });
  if (antioxidant.status === 'invalid') issues.push({ field: 'antioxidantServings', code: antioxidant.issue });
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  const answered = TOOL_070_BOOLEAN_FIELDS.filter((field) => draft[field.fieldId] !== 'unanswered').length;
  const numericValid = [sleep, training, androgen, antioxidant].filter((item) => item.status === 'valid').length;
  const numericEmpty = [sleep, training, androgen, antioxidant].filter((item) => item.status === 'empty').length;
  const completeCount = answered + numericValid;

  if (answered === 0 && numericEmpty === 4) {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }

  if (answered < TOOL_070_BOOLEAN_FIELDS.length || numericEmpty > 0) {
    return { state: 'PARTIAL', issues: [], completeCount, input: null };
  }

  const parsed = OxidativeStressInputSchema.safeParse({
    sleep_hours_night: sleep.status === 'valid' ? sleep.value : null,
    hard_training_hours_week: training.status === 'valid' ? training.value : null,
    androgen_dose_mg_week: androgen.status === 'valid' ? androgen.value : null,
    antioxidant_rich_servings_day: antioxidant.status === 'valid' ? antioxidant.value : null,
    smoker_or_vaper: draft.smoker === 'yes',
    high_sugar_ultraprocessed_diet: draft.highSugarDiet === 'yes',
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

export function toTool070UiState(state: Tool070ContractState, hasOutput: boolean): Tool070UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string => csvCell(key) + ',' + csvCell(String(value));
const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildOxidativeStressCsv(
  input: OxidativeStressInput,
  result: OxidativeStressResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.070-oxidative-stress-calculator'),
    csvRow('calculated_at', calculatedAt),
    csvRow('sleep_hours_night', input.sleep_hours_night),
    csvRow('hard_training_hours_week', input.hard_training_hours_week),
    csvRow('androgen_dose_mg_week', input.androgen_dose_mg_week),
    csvRow('antioxidant_rich_servings_day', input.antioxidant_rich_servings_day),
    csvRow('smoker_or_vaper', yesNo(input.smoker_or_vaper)),
    csvRow('high_sugar_ultraprocessed_diet', yesNo(input.high_sugar_ultraprocessed_diet)),
    csvRow('record_id', result.record_id),
    csvRow('oxidative_burden_score', result.oxidative_burden_score),
    csvRow('burden_tier', result.burden_tier),
    csvRow('redox_balance_assessment', result.redox_balance_assessment),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('recommendations', result.recommendations),
    csvRow('clinical_warnings', result.clinical_warnings),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('claims_suppressed', result.claims_suppressed),
  ];
  return rows.join('\n') + '\n';
}
