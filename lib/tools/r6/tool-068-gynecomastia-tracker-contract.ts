/**
 * Tool #068 — R6.1 contract: field contract, draft evaluation, suppressed
 * claims, source note, capability statement and CSV export.
 *
 * No staging, fibrosis grade, warning, escalation, reference range, confidence,
 * recommendation, persistence or AI transfer.
 */
import {
  GYN_DURATION_MAX_WEEKS,
  GYN_DURATION_MIN_WEEKS,
  GYN_LUMP_MAX_CM,
  GYN_LUMP_MIN_CM,
  GynecomastiaInputSchema,
  type GynecomastiaInput,
  type GynecomastiaResult,
} from '@/lib/tools/schemas/tool-068-gynecomastia-tracker';

export const TOOL_068_DEBOUNCE_MS = 0;
export const TOOL_068_MIN_DURATION = GYN_DURATION_MIN_WEEKS;
export const TOOL_068_MAX_DURATION = GYN_DURATION_MAX_WEEKS;
export const TOOL_068_MIN_LUMP = GYN_LUMP_MIN_CM;
export const TOOL_068_MAX_LUMP = GYN_LUMP_MAX_CM;
export const TOOL_068_CSV_FILENAME = 'tool-068-gynecomastia-tracker.csv';

export type Tool068FieldId = 'tenderness' | 'lump' | 'lumpSize' | 'duration' | 'visible' | 'galactorrhea' | 'prolactin';
export type Tool068ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool068UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool068IssueCode =
  | 'invalid_number'
  | 'invalid_integer'
  | 'too_many_decimals'
  | 'out_of_range'
  | 'lump_size_without_lump'
  | 'schema_mismatch';
export type Tool068TriState = 'unanswered' | 'yes' | 'no';

export interface Tool068Draft {
  tenderness: Tool068TriState;
  lump: Tool068TriState;
  lumpSize: string;
  duration: string;
  visible: Tool068TriState;
  galactorrhea: Tool068TriState;
  prolactin: Tool068TriState;
}

export const TOOL_068_EMPTY_DRAFT: Tool068Draft = {
  tenderness: 'unanswered',
  lump: 'unanswered',
  lumpSize: '',
  duration: '',
  visible: 'unanswered',
  galactorrhea: 'unanswered',
  prolactin: 'unanswered',
};

export interface Tool068Issue {
  field: Tool068FieldId;
  code: Tool068IssueCode;
}

export interface Tool068Evaluation {
  state: Tool068ContractState;
  issues: Tool068Issue[];
  completeCount: number;
  input: GynecomastiaInput | null;
}

export interface Tool068BooleanField {
  fieldId: Tool068FieldId;
  key: keyof GynecomastiaInput;
  labelKey: string;
  helpKey: string;
  required: true;
}

export interface Tool068NumberField {
  fieldId: Tool068FieldId;
  key: keyof GynecomastiaInput;
  labelKey: string;
  helpKey: string;
  unit: string;
  unitKey: string;
  min: number;
  max: number;
  step: number;
  integer: boolean;
  required: boolean;
}

export const TOOL_068_BOOLEAN_FIELDS: readonly Tool068BooleanField[] = [
  { fieldId: 'tenderness', key: 'has_tenderness_or_itching', labelKey: 'field_tenderness', helpKey: 'help_tenderness', required: true },
  { fieldId: 'lump', key: 'has_palpable_lump', labelKey: 'field_lump', helpKey: 'help_lump', required: true },
  { fieldId: 'visible', key: 'has_visible_enlargement', labelKey: 'field_visible', helpKey: 'help_visible', required: true },
  { fieldId: 'galactorrhea', key: 'reports_galactorrhea', labelKey: 'field_galactorrhea', helpKey: 'help_galactorrhea', required: true },
  { fieldId: 'prolactin', key: 'reports_known_prolactin_disorder', labelKey: 'field_prolactin', helpKey: 'help_prolactin', required: true },
];

export const TOOL_068_NUMBER_FIELDS: readonly Tool068NumberField[] = [
  { fieldId: 'lumpSize', key: 'lump_size_cm', labelKey: 'field_lump_size', helpKey: 'help_lump_size', unit: 'cm', unitKey: 'unit_cm', min: TOOL_068_MIN_LUMP, max: TOOL_068_MAX_LUMP, step: 0.1, integer: false, required: false },
  { fieldId: 'duration', key: 'duration_weeks', labelKey: 'field_duration', helpKey: 'help_duration', unit: 'weeks', unitKey: 'unit_weeks', min: TOOL_068_MIN_DURATION, max: TOOL_068_MAX_DURATION, step: 1, integer: true, required: true },
];

export const TOOL_068_FIELD_CONTRACT = [...TOOL_068_BOOLEAN_FIELDS, ...TOOL_068_NUMBER_FIELDS] as const;

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool068Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool068Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_068_CLAIMS: readonly Tool068Claim[] = [
  claim('C-068-01', 'A palpable subareolar lump smaller than 2 cm with fewer than 12 weeks of symptoms is early budding gynecomastia.'),
  claim('C-068-02', 'A lump of 2 cm or more, or 12 weeks of symptoms, is progressive glandular gynecomastia.'),
  claim('C-068-03', 'A symptom duration of 24 weeks or more establishes fibrotic tissue.'),
  claim('C-068-04', 'A duration of 8 to 24 weeks means moderate fibrosis risk.'),
  claim('C-068-05', 'Fibrotic breast tissue rarely resolves pharmacologically after 24 weeks.'),
  claim('C-068-06', 'A self-reported stage determines whether clinical escalation is needed.'),
  claim('C-068-07', 'Reported prolactin context requires prolactin and estradiol evaluation.'),
  claim('C-068-08', 'Self-reported tenderness, lump, size and duration can stage gynecomastia without an examination.'),
  claim('C-068-09', 'Lump size and duration can determine fibrosis status.'),
  claim('C-068-10', 'Tenderness or itching without a palpable lump is subclinical gynecomastia.'),
  claim('C-068-11', 'Visible enlargement proves glandular breast tissue.'),
  claim('C-068-12', 'Galactorrhea proves prolactin involvement.'),
  claim('C-068-13', 'Use of a 19-nor compound proves prolactin involvement.'),
  claim('C-068-14', 'A tissue stage predicts the need for surgery or medical treatment.'),
  claim('C-068-15', 'A confidence of 0.8 or 0.7 can be attached to the stage or fibrosis risk.'),
  claim('C-068-16', 'A 0 to 3 stage reference range applies to every user and examination.'),
  claim('C-068-17', 'History, auto-saved drafts, a Bio-Dashboard snapshot, AI analysis or cloud transfer may be used for these health values.'),
];

/* ── Sources and capability ─────────────────────────────────────────────── */

export interface Tool068Source {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_068_SOURCES: readonly Tool068Source[] = [
  {
    id: 'self-report-observation-record',
    title: 'Self-reported gynecomastia observation inventory',
    publisher: 'Tool contract — no clinical authority',
    year: null,
    url: null,
    scope:
      'Defines five yes/no observations, an optional lump size and a duration. It is not a validated instrument, physical examination, staging system, fibrosis measure or clinical decision rule.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_068_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.067-estrogen-balance-calculator',
    targetSlug: 'tool-067-estrogen-balance-calculator',
    category: 'hormonal-health',
    labelKey: 'cross_067',
    reasonKey: 'cross_067_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.069-detoxification-optimizer',
    targetSlug: 'tool-069-detoxification-optimizer',
    category: 'medical-monitoring',
    labelKey: 'cross_069',
    reasonKey: 'cross_069_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_068_CAPABILITY = {
  can: 'Record five self-reported observations, an optional lump size in centimetres and a symptom duration in weeks exactly as entered.',
  cannot:
    'Stage gynecomastia; grade fibrosis; issue a warning, escalation, diagnosis, reference range, confidence score, prediction or recommendation; decide whether surgery or medicine is needed; save, sync, transfer to AI or write a dashboard snapshot.',
  sources:
    'One E1 record definition with no clinical authority. No approved gynecomastia staging, fibrosis, examination or population source pack exists.',
  why: 'The legacy 2 cm, 12-week, 8-week and 24-week cut-offs, the three tissue stages, the fibrosis labels and the escalation flag were implementation constants with no approved source. Self-reported observations cannot substitute for an examination.',
  cost: 'Local 068 observation record only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when a required observation is unanswered, duration is blank or invalid, lump size is invalid or provided without a reported lump, or the strict schema fails.',
  restore: 'Clear the page and re-enter observations; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_068_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'No arithmetic or score; only exact echo of entered observations.' },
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
  | { status: 'invalid'; value: null; issue: Tool068IssueCode };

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
    const code = /^[0-9]+\.[0-9]+$/.test(normalized) ? 'invalid_integer' : 'invalid_number';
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

export function evaluateGynecomastiaDraft(draft: Tool068Draft): Tool068Evaluation {
  const issues: Tool068Issue[] = [];
  const duration = parseIntegerText(draft.duration, TOOL_068_MIN_DURATION, TOOL_068_MAX_DURATION);
  const lumpSize = parseDecimalText(draft.lumpSize, TOOL_068_MIN_LUMP, TOOL_068_MAX_LUMP);

  if (duration.status === 'invalid') issues.push({ field: 'duration', code: duration.issue });
  if (lumpSize.status === 'invalid') issues.push({ field: 'lumpSize', code: lumpSize.issue });
  if (lumpSize.status === 'valid' && draft.lump === 'no') {
    issues.push({ field: 'lumpSize', code: 'lump_size_without_lump' });
  }
  if (issues.length > 0) return { state: 'INVALID', issues, completeCount: 0, input: null };

  const answered = TOOL_068_BOOLEAN_FIELDS.filter((field) => draft[field.fieldId] !== 'unanswered').length;
  const completeCount = answered + (duration.status === 'valid' ? 1 : 0) + (lumpSize.status === 'valid' ? 1 : 0);

  if (answered === 0 && duration.status === 'empty' && lumpSize.status === 'empty') {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }

  if (answered < TOOL_068_BOOLEAN_FIELDS.length || duration.status === 'empty') {
    return { state: 'PARTIAL', issues: [], completeCount, input: null };
  }

  const parsed = GynecomastiaInputSchema.safeParse({
    has_tenderness_or_itching: draft.tenderness === 'yes',
    has_palpable_lump: draft.lump === 'yes',
    lump_size_cm: lumpSize.status === 'valid' ? lumpSize.value : null,
    duration_weeks: duration.value,
    has_visible_enlargement: draft.visible === 'yes',
    reports_galactorrhea: draft.galactorrhea === 'yes',
    reports_known_prolactin_disorder: draft.prolactin === 'yes',
  });
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'lumpSize', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return { state: 'READY', issues: [], completeCount, input: parsed.data };
}

export function toTool068UiState(state: Tool068ContractState, hasOutput: boolean): Tool068UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildGynecomastiaCsv(
  input: GynecomastiaInput,
  result: GynecomastiaResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.068-gynecomastia-tracker'),
    csvRow('calculated_at', calculatedAt),
    csvRow('has_tenderness_or_itching', yesNo(input.has_tenderness_or_itching)),
    csvRow('has_palpable_lump', yesNo(input.has_palpable_lump)),
    csvRow('lump_size_cm', input.lump_size_cm === null ? 'NOT_PROVIDED' : input.lump_size_cm),
    csvRow('duration_weeks', input.duration_weeks),
    csvRow('has_visible_enlargement', yesNo(input.has_visible_enlargement)),
    csvRow('reports_galactorrhea', yesNo(input.reports_galactorrhea)),
    csvRow('reports_known_prolactin_disorder', yesNo(input.reports_known_prolactin_disorder)),
    csvRow('record_id', result.record_id),
    csvRow('tissue_stage', result.tissue_stage),
    csvRow('fibrosis_status', result.fibrosis_status),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('escalation', result.escalation),
    csvRow('clinical_warnings', result.clinical_warnings),
    csvRow('individual_prediction', result.individual_prediction),
    csvRow('recommendation', result.recommendation),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('claims_suppressed', result.claims_suppressed),
  ];
  return rows.join('\n') + '\n';
}
