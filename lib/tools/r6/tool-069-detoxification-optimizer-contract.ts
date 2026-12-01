/**
 * Tool #069 — Detoxification Optimizer
 * UI/contract layer for a descriptive self-report record.
 *
 * There is no approved hepatic-support score, detox-burden model, tier,
 * recommendation, warning, reference range or confidence rule.
 */
import {
  DETOX_ALCOHOL_MAX,
  DETOX_CRUCIFEROUS_MAX,
  DETOX_FIBER_MAX_G,
  DETOX_FIBER_MIN_G,
  DETOX_WATER_MAX_L,
  DETOX_WATER_MIN_L,
  DetoxificationInputSchema,
  type DetoxificationInput,
  type DetoxificationResult,
} from '../schemas/tool-069-detoxification-optimizer';

export const TOOL_069_MIN_WATER = DETOX_WATER_MIN_L;
export const TOOL_069_MAX_WATER = DETOX_WATER_MAX_L;
export const TOOL_069_MIN_FIBER = DETOX_FIBER_MIN_G;
export const TOOL_069_MAX_FIBER = DETOX_FIBER_MAX_G;
export const TOOL_069_MAX_CRUCIFEROUS = DETOX_CRUCIFEROUS_MAX;
export const TOOL_069_MAX_ALCOHOL = DETOX_ALCOHOL_MAX;
export const TOOL_069_CSV_FILENAME = 'tool-069-detoxification-observations.csv';

export type Tool069TriState = 'yes' | 'no' | 'unanswered';

export interface Tool069Draft {
  waterLiters: string;
  fiberGrams: string;
  cruciferousServings: string;
  alcoholDrinks: string;
  nacSupport: Tool069TriState;
  oralCompounds: Tool069TriState;
}

export const TOOL_069_EMPTY_DRAFT: Tool069Draft = {
  waterLiters: '',
  fiberGrams: '',
  cruciferousServings: '',
  alcoholDrinks: '',
  nacSupport: 'unanswered',
  oralCompounds: 'unanswered',
};

export const TOOL_069_BOOLEAN_FIELDS = [
  { fieldId: 'nacSupport', key: 'takes_nac_or_glutathione_support', labelKey: 'field_nac', helpKey: 'help_nac' },
  { fieldId: 'oralCompounds', key: 'oral_compounds_present', labelKey: 'field_oral', helpKey: 'help_oral' },
] as const;

export const TOOL_069_NUMBER_FIELDS = [
  { fieldId: 'waterLiters', key: 'daily_water_liters', labelKey: 'field_water', helpKey: 'help_water', unit: 'L', unitKey: 'unit_liters', min: TOOL_069_MIN_WATER, max: TOOL_069_MAX_WATER, step: 0.1, integer: false },
  { fieldId: 'fiberGrams', key: 'daily_fiber_grams', labelKey: 'field_fiber', helpKey: 'help_fiber', unit: 'g', unitKey: 'unit_grams', min: TOOL_069_MIN_FIBER, max: TOOL_069_MAX_FIBER, step: 1, integer: false },
  { fieldId: 'cruciferousServings', key: 'cruciferous_servings_week', labelKey: 'field_cruciferous', helpKey: 'help_cruciferous', unit: 'servings/week', unitKey: 'unit_servings', min: 0, max: TOOL_069_MAX_CRUCIFEROUS, step: 1, integer: true },
  { fieldId: 'alcoholDrinks', key: 'alcohol_drinks_week', labelKey: 'field_alcohol', helpKey: 'help_alcohol', unit: 'drinks/week', unitKey: 'unit_drinks', min: 0, max: TOOL_069_MAX_ALCOHOL, step: 1, integer: true },
] as const;

export const TOOL_069_FIELD_CONTRACT = [...TOOL_069_BOOLEAN_FIELDS, ...TOOL_069_NUMBER_FIELDS] as const;

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool069Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool069Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_069_CLAIMS: readonly Tool069Claim[] = [
  claim('C-069-01', 'A 20-point baseline plus hydration, fiber, cruciferous and NAC points measures hepatic detoxification capacity.'),
  claim('C-069-02', 'A score of 90 out of 100 means optimal hepatic support.'),
  claim('C-069-03', 'A score below 45 means suboptimal hepatic support.'),
  claim('C-069-04', 'A score from 45 to 74 means moderate hepatic support.'),
  claim('C-069-05', 'Drinking 3 liters of water daily improves liver detoxification.'),
  claim('C-069-06', 'Eating 30 grams of fiber daily improves phase 3 excretion.'),
  claim('C-069-07', 'Five cruciferous servings weekly improve phase 2 glucuronidation.'),
  claim('C-069-08', 'NAC, glutathione or TUDCA supplements improve hepatic detoxification.'),
  claim('C-069-09', 'More than seven drinks weekly compounds hepatic burden.'),
  claim('C-069-10', 'Any alcohol with C17-aa oral compounds mandates zero alcohol.'),
  claim('C-069-11', 'C17-aa oral compounds require active liver enzyme monitoring.'),
  claim('C-069-12', 'A detox score can guide mitigation priorities.'),
  claim('C-069-13', 'A confidence of 0.8 or 0.7 can be attached to the score.'),
  claim('C-069-14', 'A 0-to-100 score is a valid reference range for hepatic support.'),
  claim('C-069-15', 'Auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values.'),
];

/* ── Sources and capability ─────────────────────────────────────────────── */

export interface Tool069Source {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_069_SOURCES: readonly Tool069Source[] = [
  {
    id: 'self-report-lifestyle-observation-record',
    title: 'Self-reported hepatic-support lifestyle observation inventory',
    publisher: 'Tool contract — no clinical authority',
    year: null,
    url: null,
    scope:
      'Defines four numeric lifestyle entries and two yes/no entries. It is not a validated hepatic function instrument, detoxification model, examination, reference range or clinical decision rule.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_069_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.068-gynecomastia-tracker',
    targetSlug: 'tool-068-gynecomastia-tracker',
    category: 'medical-monitoring',
    labelKey: 'cross_068',
    reasonKey: 'cross_068_reason',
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
];

export const TOOL_069_CAPABILITY = {
  can: 'Record four self-reported numeric lifestyle entries and two yes/no entries exactly as entered.',
  cannot:
    'Compute a hepatic support score or detox burden; assign a tier; issue a recommendation, warning, diagnosis, reference range, confidence, prediction or clinical decision; decide whether a supplement, alcohol or oral compound is safe; save, sync, transfer to AI or write a dashboard snapshot.',
  sources:
    'One E1 record definition with no clinical authority. No approved hepatic function, detoxification, supplement or population source pack exists.',
  why: 'The legacy 20-point baseline, hydration/fiber/cruciferous/NAC weights, 0-to-100 range, 45/75 tiers, alcohol penalties and zero-alcohol mandate were implementation constants with no approved source. Self-reported lifestyle entries cannot substitute for liver function testing or clinical assessment.',
  cost: 'Local 069 observation record only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when a required entry is unanswered, a numeric entry is blank or invalid, or the strict schema fails.',
  restore: 'Clear the page and re-enter observations; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_069_CAPABILITY_ASSESSMENT = [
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
  | { status: 'invalid'; value: null; issue: Tool069IssueCode };

export type Tool069IssueCode =
  | 'invalid_number'
  | 'invalid_integer'
  | 'too_many_decimals'
  | 'out_of_range'
  | 'schema_mismatch';

export type Tool069Issue = { field: keyof Tool069Draft; code: Tool069IssueCode };
export type Tool069ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool069UiState = Tool069ContractState | 'FULL' | 'DEGRADED';

export interface Tool069Evaluation {
  state: Tool069ContractState;
  issues: Tool069Issue[];
  completeCount: number;
  input: DetoxificationInput | null;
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
    const code: Tool069IssueCode = /^[0-9]+.[0-9]+$/.test(normalized) ? 'invalid_integer' : 'invalid_number';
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
  if (!/^[0-9]+(?:.[0-9]+)?$/.test(normalized)) {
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

export function evaluateDetoxificationDraft(draft: Tool069Draft): Tool069Evaluation {
  const issues: Tool069Issue[] = [];
  const water = parseDecimalText(draft.waterLiters, TOOL_069_MIN_WATER, TOOL_069_MAX_WATER);
  const fiber = parseDecimalText(draft.fiberGrams, TOOL_069_MIN_FIBER, TOOL_069_MAX_FIBER);
  const cruciferous = parseIntegerText(draft.cruciferousServings, 0, TOOL_069_MAX_CRUCIFEROUS);
  const alcohol = parseIntegerText(draft.alcoholDrinks, 0, TOOL_069_MAX_ALCOHOL);

  if (water.status === 'invalid') issues.push({ field: 'waterLiters', code: water.issue });
  if (fiber.status === 'invalid') issues.push({ field: 'fiberGrams', code: fiber.issue });
  if (cruciferous.status === 'invalid') issues.push({ field: 'cruciferousServings', code: cruciferous.issue });
  if (alcohol.status === 'invalid') issues.push({ field: 'alcoholDrinks', code: alcohol.issue });
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  const answered = TOOL_069_BOOLEAN_FIELDS.filter((field) => draft[field.fieldId] !== 'unanswered').length;
  const numericValid = [water, fiber, cruciferous, alcohol].filter((item) => item.status === 'valid').length;
  const numericEmpty = [water, fiber, cruciferous, alcohol].filter((item) => item.status === 'empty').length;
  const completeCount = answered + numericValid;

  if (answered === 0 && numericEmpty === 4) {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }

  if (answered < TOOL_069_BOOLEAN_FIELDS.length || numericEmpty > 0) {
    return { state: 'PARTIAL', issues: [], completeCount, input: null };
  }

  const parsed = DetoxificationInputSchema.safeParse({
    daily_water_liters: water.status === 'valid' ? water.value : null,
    daily_fiber_grams: fiber.status === 'valid' ? fiber.value : null,
    cruciferous_servings_week: cruciferous.status === 'valid' ? cruciferous.value : null,
    alcohol_drinks_week: alcohol.status === 'valid' ? alcohol.value : null,
    takes_nac_or_glutathione_support: draft.nacSupport === 'yes',
    oral_compounds_present: draft.oralCompounds === 'yes',
  });
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'waterLiters', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return { state: 'READY', issues: [], completeCount, input: parsed.data };
}

export function toTool069UiState(state: Tool069ContractState, hasOutput: boolean): Tool069UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string => csvCell(key) + ',' + csvCell(String(value));
const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildDetoxificationCsv(
  input: DetoxificationInput,
  result: DetoxificationResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.069-detoxification-optimizer'),
    csvRow('calculated_at', calculatedAt),
    csvRow('daily_water_liters', input.daily_water_liters),
    csvRow('daily_fiber_grams', input.daily_fiber_grams),
    csvRow('cruciferous_servings_week', input.cruciferous_servings_week),
    csvRow('alcohol_drinks_week', input.alcohol_drinks_week),
    csvRow('takes_nac_or_glutathione_support', yesNo(input.takes_nac_or_glutathione_support)),
    csvRow('oral_compounds_present', yesNo(input.oral_compounds_present)),
    csvRow('record_id', result.record_id),
    csvRow('hepatic_support_score', result.hepatic_support_score),
    csvRow('support_tier', result.support_tier),
    csvRow('detox_burden', result.detox_burden),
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
