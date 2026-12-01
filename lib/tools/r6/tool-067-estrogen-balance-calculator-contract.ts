/**
 * Tool #067 — R6.1 contract: field contract, draft evaluation, suppressed
 * claims, mathematical source note, capability statement and CSV export.
 *
 * No optimal ratio, balance band, estrogen/androgen status, clinical warning,
 * reference range, confidence, recommendation, persistence or AI transfer.
 */
import {
  E2_MAX_PG_ML,
  E2_MIN_PG_ML,
  EstrogenBalanceInputSchema,
  T_MAX_NG_DL,
  T_MIN_NG_DL,
  type EstrogenBalanceDescriptiveResult,
  type EstrogenBalanceInput,
} from '@/lib/tools/schemas/tool-067-estrogen-balance-calculator';

export const TOOL_067_DEBOUNCE_MS = 0;
export const TOOL_067_MIN_T = T_MIN_NG_DL;
export const TOOL_067_MAX_T = T_MAX_NG_DL;
export const TOOL_067_MIN_E2 = E2_MIN_PG_ML;
export const TOOL_067_MAX_E2 = E2_MAX_PG_ML;
export const TOOL_067_CSV_FILENAME = 'tool-067-estrogen-balance-calculator.csv';

export type Tool067FieldId = 'totalTestosterone' | 'estradiol';
export type Tool067ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool067UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool067IssueCode = 'invalid_number' | 'too_many_decimals' | 'out_of_range' | 'schema_mismatch';

export interface Tool067Draft {
  totalTestosterone: string;
  estradiol: string;
}

export const TOOL_067_EMPTY_DRAFT: Tool067Draft = {
  totalTestosterone: '',
  estradiol: '',
};

export interface Tool067Issue {
  field: Tool067FieldId;
  code: Tool067IssueCode;
}

export interface Tool067Evaluation {
  state: Tool067ContractState;
  issues: Tool067Issue[];
  completeCount: number;
  input: EstrogenBalanceInput | null;
}

export interface Tool067FieldContract {
  fieldId: Tool067FieldId;
  key: keyof EstrogenBalanceInput;
  labelKey: string;
  helpKey: string;
  unit: string;
  unitKey: string;
  min: number;
  max: number;
  step: number;
  required: true;
}

export const TOOL_067_FIELD_CONTRACT: readonly Tool067FieldContract[] = [
  {
    fieldId: 'totalTestosterone',
    key: 'total_testosterone_ng_dl',
    labelKey: 'field_total_t',
    helpKey: 'help_total_t',
    unit: 'ng/dL',
    unitKey: 'unit_ng_dl',
    min: TOOL_067_MIN_T,
    max: TOOL_067_MAX_T,
    step: 0.1,
    required: true,
  },
  {
    fieldId: 'estradiol',
    key: 'estradiol_pg_ml',
    labelKey: 'field_e2',
    helpKey: 'help_e2',
    unit: 'pg/mL',
    unitKey: 'unit_pg_ml',
    min: TOOL_067_MIN_E2,
    max: TOOL_067_MAX_E2,
    step: 0.1,
    required: true,
  },
];

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool067Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool067Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_067_CLAIMS: readonly Tool067Claim[] = [
  claim('C-067-01', 'A total-testosterone to estradiol ratio of 14:1 to 30:1 is an optimal physiological target for every user.'),
  claim('C-067-02', 'Dividing total testosterone in ng/dL by estradiol in pg/mL produces a physiological ratio rather than a unit-convention quotient.'),
  claim('C-067-03', 'A quotient below 14 proves estrogen dominance.'),
  claim('C-067-04', 'A quotient from 14 through 30 means balanced-optimal estrogen balance.'),
  claim('C-067-05', 'A quotient above 30 proves androgen dominance or crushed estradiol.'),
  claim('C-067-06', 'Estradiol below 15 pg/mL proves low estradiol with joint or cardiovascular risk.'),
  claim('C-067-07', 'Estradiol above 60 pg/mL proves elevated estradiol requiring monitoring.'),
  claim('C-067-08', 'One quotient classifies a person as estrogen-balanced, estrogen-dominant or androgen-dominant.'),
  claim('C-067-09', 'One estradiol value proves estrogen deficiency or estrogen excess.'),
  claim('C-067-10', 'Total testosterone is the appropriate denominator for every population, assay and clinical context.'),
  claim('C-067-11', 'A 14:1 to 30:1 reference range applies to every user, assay, age and clinical context.'),
  claim('C-067-12', 'A confidence of 0.85 or 0.75 can be attached to the quotient.'),
  claim('C-067-13', 'Clinical warnings can be issued from two laboratory values without an approved warning rule.'),
  claim('C-067-14', 'The tool can predict an individual hormonal response or symptom course from the quotient.'),
  claim('C-067-15', 'The tool can recommend an aromatase inhibitor, testosterone dose, titration or treatment start date.'),
  claim('C-067-16', 'Estrogen balance can be determined without an approved model, population and assay definition.'),
  claim('C-067-17', 'History, auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values.'),
];

/* ── Arithmetic and one context-only review; no clinical pack ────────────── */

export interface Tool067Source {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_067_FORMULA_SOURCES: readonly Tool067Source[] = [
  {
    id: 'ng-per-dl-to-pg-per-ml',
    title: 'Total testosterone (pg/mL) = total testosterone (ng/dL) × 10',
    publisher: 'Exact SI conversion — no clinical authority',
    year: null,
    url: null,
    scope:
      '1 ng = 1,000 pg and 1 dL = 100 mL, so 1 ng/dL = 10 pg/mL. The conversion is arithmetic only and does not establish a reference range.',
    evidenceLevel: 'E1',
    verified: true,
  },
  {
    id: 'same-unit-mass-concentration-quotient',
    title: 'Same-unit mass-concentration quotient = total testosterone (pg/mL) ÷ estradiol (pg/mL)',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope:
      'Both concentrations are converted to the same unit before division, so the quotient is dimensionless. It is a mass-concentration quotient, not a molar ratio, physiological target, classification, warning or treatment rule.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_067_SOURCES: readonly Tool067Source[] = [
  {
    id: 'swislocki-eisenberg-2025-te2-review',
    title: 'A Review on Testosterone: Estradiol Ratio—Does It Matter, How Do You Measure It, and Can You Optimize It?',
    publisher: 'World Journal of Men\'s Health 2025;43(3):453–464; doi:10.5534/wjmh.240029',
    year: 2025,
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12257316/',
    scope:
      'Peer-reviewed narrative review. It reports an apparently beneficial T:E2 range of 10–30 calculated as T ng/dL divided by E2 pg/mL, but states that the optimal value has not been determined and cites assay, timing and normative-data limitations. It does not establish 14:1–30:1, a universal target, a classification, a warning rule, a reference range or a treatment rule.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_067_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.066-estrogen-sensitivity-manager',
    targetSlug: 'tool-066-estrogen-sensitivity-manager',
    category: 'hormonal-health',
    labelKey: 'cross_066',
    reasonKey: 'cross_066_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.068-gynecomastia-tracker',
    targetSlug: 'tool-068-gynecomastia-tracker',
    category: 'medical-monitoring',
    labelKey: 'cross_068',
    reasonKey: 'cross_068_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_067_CAPABILITY = {
  can: 'Record total testosterone and estradiol exactly as entered, convert total testosterone from ng/dL to pg/mL, and compute a same-unit descriptive mass-concentration quotient.',
  cannot:
    'Classify estrogen balance; produce an optimal ratio, balance band, dominance label, low-E2 or androgen status, clinical warning, diagnosis, reference range, confidence score, prediction or recommendation; recommend an aromatase inhibitor, testosterone dose or titration; save, sync, transfer to AI or write a dashboard snapshot.',
  sources:
    'Two E1 arithmetic definitions and one E1 context-only peer-reviewed review. No approved estrogen-balance model, population, assay-specific source pack or specialist approval exists.',
  why: 'The legacy 14:1–30:1 optimal range, <15 and >60 warnings and three balance bands were implementation constants with no approved source. The legacy 20 at 600 ng/dL and 30 pg/mL is a mixed-unit convention, not a physiological ratio; the same-unit quotient is 200.',
  cost: 'Local 067 arithmetic only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when either required measurement is blank, non-numeric, has more than two decimals, lies outside the stated entry range, or the strict schema fails.',
  restore: 'Clear the page and re-enter values; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_067_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'Exact unit conversion and same-unit quotient only; no clinical coefficient.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every number is an entered value, an exact conversion or a stated quotient.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type DecimalTextParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: Tool067IssueCode };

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

export function evaluateBalanceDraft(draft: Tool067Draft): Tool067Evaluation {
  const issues: Tool067Issue[] = [];
  const t = parseDecimalText(draft.totalTestosterone, TOOL_067_MIN_T, TOOL_067_MAX_T);
  const e2 = parseDecimalText(draft.estradiol, TOOL_067_MIN_E2, TOOL_067_MAX_E2);

  if (t.status === 'invalid') issues.push({ field: 'totalTestosterone', code: t.issue });
  if (e2.status === 'invalid') issues.push({ field: 'estradiol', code: e2.issue });
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  if (t.status === 'empty' && e2.status === 'empty') {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }

  const completeCount = (t.status === 'valid' ? 1 : 0) + (e2.status === 'valid' ? 1 : 0);
  if (t.status === 'empty' || e2.status === 'empty') {
    return { state: 'PARTIAL', issues: [], completeCount, input: null };
  }

  const parsed = EstrogenBalanceInputSchema.safeParse({
    total_testosterone_ng_dl: t.value,
    estradiol_pg_ml: e2.value,
  });
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'totalTestosterone', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return { state: 'READY', issues: [], completeCount: 2, input: parsed.data };
}

export function toTool067UiState(state: Tool067ContractState, hasOutput: boolean): Tool067UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildBalanceCsv(
  input: EstrogenBalanceInput,
  result: EstrogenBalanceDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.067-estrogen-balance-calculator'),
    csvRow('calculated_at', calculatedAt),
    csvRow('total_testosterone_ng_dl', input.total_testosterone_ng_dl),
    csvRow('estradiol_pg_ml', input.estradiol_pg_ml),
    csvRow('total_testosterone_pg_ml', result.total_testosterone_pg_ml),
    csvRow('same_unit_mass_concentration_quotient', result.same_unit_mass_concentration_quotient),
    csvRow('quotient_unit', result.quotient_unit),
    csvRow('formula_id', result.formula_id),
    csvRow('balance_classification', result.balance_classification),
    csvRow('optimal_ratio', 'NOT_AVAILABLE'),
    csvRow('estrogen_status', result.estrogen_status),
    csvRow('androgen_status', result.androgen_status),
    csvRow('clinical_warnings', result.clinical_warnings),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('individual_prediction', result.individual_prediction),
    csvRow('recommendation', result.recommendation),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('claims_suppressed', result.claims_suppressed),
  ];
  return rows.join('\n') + '\n';
}
