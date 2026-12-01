/**
 * Tool #071 — Antioxidant Manager
 * UI/contract layer for a descriptive self-report record.
 *
 * There is no approved antioxidant-defense score, tier, recommendation,
 * warning, reference-range or confidence rule.
 */
import {
  ANTIOXIDANT_FRUIT_VEG_MAX,
  ANTIOXIDANT_FRUIT_VEG_MIN,
  AntioxidantInputSchema,
  type AntioxidantInput,
  type AntioxidantResult,
} from '../schemas/tool-071-antioxidant-manager';

export const TOOL_071_MIN_FRUIT_VEG = ANTIOXIDANT_FRUIT_VEG_MIN;
export const TOOL_071_MAX_FRUIT_VEG = ANTIOXIDANT_FRUIT_VEG_MAX;
export const TOOL_071_CSV_FILENAME = 'tool-071-antioxidant-intake-observations.csv';

export type Tool071TriState = 'yes' | 'no' | 'unanswered';

export interface Tool071Draft {
  fruitVegServings: string;
  coq10: Tool071TriState;
  vitaminCE: Tool071TriState;
  zincSelenium: Tool071TriState;
  highOxidativeLifestyle: Tool071TriState;
}

export const TOOL_071_EMPTY_DRAFT: Tool071Draft = {
  fruitVegServings: '',
  coq10: 'unanswered',
  vitaminCE: 'unanswered',
  zincSelenium: 'unanswered',
  highOxidativeLifestyle: 'unanswered',
};

export const TOOL_071_BOOLEAN_FIELDS = [
  { fieldId: 'coq10', key: 'takes_coq10', labelKey: 'field_coq10', helpKey: 'help_coq10' },
  { fieldId: 'vitaminCE', key: 'takes_vitamin_c_e', labelKey: 'field_vitamin_ce', helpKey: 'help_vitamin_ce' },
  { fieldId: 'zincSelenium', key: 'takes_zinc_selenium', labelKey: 'field_zinc_selenium', helpKey: 'help_zinc_selenium' },
  { fieldId: 'highOxidativeLifestyle', key: 'high_oxidative_lifestyle', labelKey: 'field_high_oxidative', helpKey: 'help_high_oxidative' },
] as const;

export const TOOL_071_NUMBER_FIELDS = [
  { fieldId: 'fruitVegServings', key: 'daily_fruit_veg_servings', labelKey: 'field_fruit_veg', helpKey: 'help_fruit_veg', unit: 'servings/day', unitKey: 'unit_servings_day', min: TOOL_071_MIN_FRUIT_VEG, max: TOOL_071_MAX_FRUIT_VEG, step: 0.5, integer: false },
] as const;

export const TOOL_071_FIELD_CONTRACT = [...TOOL_071_NUMBER_FIELDS, ...TOOL_071_BOOLEAN_FIELDS] as const;

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool071Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool071Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_071_CLAIMS: readonly Tool071Claim[] = [
  claim('C-071-01', 'A 15-point baseline plus fruit/vegetable, CoQ10, vitamin C/E and zinc/selenium points measures antioxidant defense.'),
  claim('C-071-02', 'A score below 40 means depleted defense, 40 to 74 adequate defense and 75 or more robust defense.'),
  claim('C-071-03', 'Seven or more daily fruit and vegetable servings add 40 defense points.'),
  claim('C-071-04', 'Four to six daily servings add 25 defense points.'),
  claim('C-071-05', 'CoQ10 supplementation adds 15 points and supports mitochondrial antioxidant defense.'),
  claim('C-071-06', 'Vitamin C and E supplementation add 15 points and protect aqueous and lipid compartments.'),
  claim('C-071-07', 'Zinc and selenium supplementation add 15 points and raise SOD and glutathione peroxidase activity.'),
  claim('C-071-08', 'A high-oxidative lifestyle with fewer than four servings subtracts 15 points.'),
  claim('C-071-09', 'A minimum of five colourful plant servings is the correct recommendation.'),
  claim('C-071-10', 'CoQ10 or ubiquinol should be considered when oxidative lifestyle is high.'),
  claim('C-071-11', 'The score can guide antioxidant supplement priorities.'),
  claim('C-071-12', 'A confidence of 0.8 or 0.7 can be attached to the score.'),
  claim('C-071-13', 'A 0-to-100 score is a valid reference range for antioxidant defense.'),
  claim('C-071-14', 'A low score proves depleted antioxidant status or predicts clinical risk.'),
  claim('C-071-15', 'Auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values.'),
];

/* ── Sources and capability ─────────────────────────────────────────────── */

export interface Tool071Source {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_071_SOURCES: readonly Tool071Source[] = [
  {
    id: 'self-report-antioxidant-intake-observation-record',
    title: 'Self-reported antioxidant intake observation inventory',
    publisher: 'Tool contract — no clinical authority',
    year: null,
    url: null,
    scope:
      'Defines one numeric servings entry and four yes/no entries. It is not a nutrient biomarker, validated antioxidant-defense model, examination, reference range or clinical decision rule.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_071_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.070-oxidative-stress-calculator',
    targetSlug: 'tool-070-oxidative-stress-calculator',
    category: 'medical-monitoring',
    labelKey: 'cross_070',
    reasonKey: 'cross_070_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.072-systemic-inflammation-calculator',
    targetSlug: 'tool-072-systemic-inflammation-calculator',
    category: 'medical-monitoring',
    labelKey: 'cross_072',
    reasonKey: 'cross_072_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_071_CAPABILITY = {
  can: 'Record one self-reported daily fruit and vegetable servings entry and four yes/no antioxidant-intake entries exactly as entered.',
  cannot:
    'Compute an antioxidant-defense score or tier; assess nutrient status; issue a recommendation, warning, diagnosis, reference range, confidence, prediction or clinical decision; decide whether a supplement, dose or diet pattern is safe or effective; save, sync, transfer to AI or write a dashboard snapshot.',
  sources:
    'One E1 record definition with no clinical authority. No approved antioxidant-defense, nutrient biomarker, supplement or population source pack exists.',
  why: 'The legacy 15-point baseline, fruit/vegetable 5/25/40-point bands, CoQ10 15-point credit, vitamin C/E 15-point credit, zinc/selenium 15-point credit, 15-point high-oxidative-lifestyle penalty, 40/75 tiers and five-servings/CoQ10 recommendations were implementation constants with no approved source. Self-reported intake cannot substitute for nutrient biomarker testing or clinical assessment.',
  cost: 'Local 071 observation record only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when a required entry is unanswered, the servings entry is blank or invalid, or the strict schema fails.',
  restore: 'Clear the page and re-enter observations; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_071_CAPABILITY_ASSESSMENT = [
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
  | { status: 'invalid'; value: null; issue: Tool071IssueCode };

export type Tool071IssueCode =
  | 'invalid_number'
  | 'invalid_integer'
  | 'too_many_decimals'
  | 'out_of_range'
  | 'schema_mismatch';

export type Tool071Issue = { field: keyof Tool071Draft; code: Tool071IssueCode };
export type Tool071ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool071UiState = Tool071ContractState | 'FULL' | 'DEGRADED';

export interface Tool071Evaluation {
  state: Tool071ContractState;
  issues: Tool071Issue[];
  completeCount: number;
  input: AntioxidantInput | null;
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
    const code: Tool071IssueCode = /^[0-9]+\.[0-9]+$/.test(normalized) ? 'invalid_integer' : 'invalid_number';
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

export function evaluateAntioxidantDraft(draft: Tool071Draft): Tool071Evaluation {
  const issues: Tool071Issue[] = [];
  const fruitVeg = parseDecimalText(draft.fruitVegServings, TOOL_071_MIN_FRUIT_VEG, TOOL_071_MAX_FRUIT_VEG);

  if (fruitVeg.status === 'invalid') issues.push({ field: 'fruitVegServings', code: fruitVeg.issue });
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  const answered = TOOL_071_BOOLEAN_FIELDS.filter((field) => draft[field.fieldId] !== 'unanswered').length;
  const numericValid = fruitVeg.status === 'valid' ? 1 : 0;
  const numericEmpty = fruitVeg.status === 'empty' ? 1 : 0;
  const completeCount = answered + numericValid;

  if (answered === 0 && numericEmpty === 1) {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }

  if (answered < TOOL_071_BOOLEAN_FIELDS.length || numericEmpty > 0) {
    return { state: 'PARTIAL', issues: [], completeCount, input: null };
  }

  const parsed = AntioxidantInputSchema.safeParse({
    daily_fruit_veg_servings: fruitVeg.status === 'valid' ? fruitVeg.value : null,
    takes_coq10: draft.coq10 === 'yes',
    takes_vitamin_c_e: draft.vitaminCE === 'yes',
    takes_zinc_selenium: draft.zincSelenium === 'yes',
    high_oxidative_lifestyle: draft.highOxidativeLifestyle === 'yes',
  });
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'fruitVegServings', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return { state: 'READY', issues: [], completeCount, input: parsed.data };
}

export function toTool071UiState(state: Tool071ContractState, hasOutput: boolean): Tool071UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string => csvCell(key) + ',' + csvCell(String(value));
const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildAntioxidantCsv(
  input: AntioxidantInput,
  result: AntioxidantResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.071-antioxidant-manager'),
    csvRow('calculated_at', calculatedAt),
    csvRow('daily_fruit_veg_servings', input.daily_fruit_veg_servings),
    csvRow('takes_coq10', yesNo(input.takes_coq10)),
    csvRow('takes_vitamin_c_e', yesNo(input.takes_vitamin_c_e)),
    csvRow('takes_zinc_selenium', yesNo(input.takes_zinc_selenium)),
    csvRow('high_oxidative_lifestyle', yesNo(input.high_oxidative_lifestyle)),
    csvRow('record_id', result.record_id),
    csvRow('antioxidant_defense_score', result.antioxidant_defense_score),
    csvRow('defense_tier', result.defense_tier),
    csvRow('key_recommendations', result.key_recommendations),
    csvRow('warnings', result.warnings),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('claims_suppressed', result.claims_suppressed),
  ];
  return rows.join('\n') + '\n';
}
