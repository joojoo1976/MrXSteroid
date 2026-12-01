/**
 * Tool #062 — R6.1 contract: field contract, draft evaluation, suppressed
 * claims, arithmetic-only source note, capability statement and CSV export.
 *
 * No age, ceiling, band, velocity, risk, screening, referral, diagnosis,
 * reference range, confidence, persistence or AI transfer.
 */
import {
  ProstateHealthInputSchema,
  type ProstateHealthDescriptiveResult,
  type ProstateHealthInput,
} from '@/lib/tools/schemas/tool-062-prostate-health-manager';

export const TOOL_062_DEBOUNCE_MS = 0;
export const TOOL_062_MIN_PSA = 0;
export const TOOL_062_MAX_PSA = 1000;
export const TOOL_062_CSV_FILENAME = 'tool-062-prostate-health-manager.csv';

export type Tool062FieldId = 'currentPsa' | 'previousPsa';

export interface Tool062Draft {
  currentPsa: string;
  previousPsa: string;
}

export const TOOL_062_EMPTY_DRAFT: Tool062Draft = {
  currentPsa: '',
  previousPsa: '',
};

export type Tool062ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool062UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool062IssueCode =
  | 'invalid_number'
  | 'out_of_range'
  | 'too_many_decimals'
  | 'schema_mismatch';

export interface Tool062Issue {
  field: Tool062FieldId;
  code: Tool062IssueCode;
}

export interface Tool062Evaluation {
  state: Tool062ContractState;
  issues: Tool062Issue[];
  completeCount: number;
  input: ProstateHealthInput | null;
}

export interface Tool062FieldContract {
  fieldId: Tool062FieldId;
  key: keyof ProstateHealthInput;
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

export const TOOL_062_FIELD_CONTRACT: readonly Tool062FieldContract[] = [
  {
    fieldId: 'currentPsa',
    key: 'current_psa_ng_ml',
    labelKey: 'field_current_psa',
    helpKey: 'help_current_psa',
    type: 'decimal',
    unit: 'ng/mL',
    unitKey: 'unit_psa',
    min: TOOL_062_MIN_PSA,
    max: TOOL_062_MAX_PSA,
    step: 0.001,
    required: true,
  },
  {
    fieldId: 'previousPsa',
    key: 'previous_psa_ng_ml',
    labelKey: 'field_previous_psa',
    helpKey: 'help_previous_psa',
    type: 'decimal',
    unit: 'ng/mL',
    unitKey: 'unit_psa',
    min: TOOL_062_MIN_PSA,
    max: TOOL_062_MAX_PSA,
    step: 0.001,
    required: false,
  },
];

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool062Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool062Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_062_CLAIMS: readonly Tool062Claim[] = [
  claim('C-062-01', 'A PSA value above an age-specific ceiling defines a prostate-health category.'),
  claim('C-062-02', 'PSA can be labelled normal, abnormal, low, high or notably elevated by this tool.'),
  claim('C-062-03', 'A PSA rise above 0.75 ng/mL per year requires urology referral.'),
  claim('C-062-04', 'A difference between two PSA values diagnoses or excludes prostate cancer.'),
  claim('C-062-05', 'A single PSA value can exclude prostate cancer.'),
  claim('C-062-06', 'This tool can recommend biopsy, imaging, a biomarker or a specialist referral.'),
  claim('C-062-07', 'This tool can set an individual prostate-screening interval.'),
  claim('C-062-08', 'Prostate volume, benign prostatic hyperplasia or prostatitis can be inferred from PSA.'),
  claim('C-062-09', 'Two PSA values are comparable without assay, laboratory, interval or clinical context.'),
  claim('C-062-10', 'A risk probability or confidence score can be calculated from entered PSA.'),
  claim('C-062-11', 'A change in PSA proves treatment success, cancer progression or biological change.'),
  claim('C-062-12', 'A 0–4 ng/mL or age-specific reference range applies to every PSA result.'),
];

/* ── Arithmetic source only, no clinical pack ───────────────────────────── */

export interface Tool062FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_062_FORMULA_SOURCES: readonly Tool062FormulaSource[] = [
  {
    id: 'descriptive-psa-difference',
    title: 'Arithmetic difference and percentage difference between two entered numbers',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope:
      'Describes the entered PSA values only. It does not define normal or abnormal, a diagnosis, a risk, a velocity, a screening interval or a reference range.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_062_SOURCES: readonly Tool062FormulaSource[] = [];

export const TOOL_062_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.061-hair-loss-tracker',
    targetSlug: 'tool-061-hair-loss-tracker',
    category: 'medical-monitoring',
    labelKey: 'cross_061',
    reasonKey: 'cross_061_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.063-testicular-suppression-calculator',
    targetSlug: 'tool-063-testicular-suppression-calculator',
    category: 'hormonal-health',
    labelKey: 'cross_063',
    reasonKey: 'cross_063_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_062_CAPABILITY = {
  can: 'Display two user-entered PSA values in ng/mL and compute their arithmetic difference, percentage difference when the previous value is greater than zero, and the direction of that difference.',
  cannot:
    'Diagnose or exclude prostate cancer; define normal or abnormal PSA; apply an age-specific ceiling or band; calculate PSA velocity or a referral trigger; recommend screening, biopsy, imaging, a biomarker, a drug or a specialist; infer prostate volume, benign prostatic hyperplasia or prostatitis; assume assay comparability; provide a risk probability, confidence score, reference range, history or AI transfer.',
  sources:
    'Only the arithmetic definitions are sourced (E1). No approved clinical or population source pack exists.',
  why: 'PSA changes with assay, laboratory, prostate volume, inflammation, ejaculation, cycling and medication, and current guidance does not support a single age-specific threshold or velocity rule for individual classification.',
  cost: 'Local 062 computation only: no health-value network request, no storage, no provider cost. Global site-shell traffic is outside this claim.',
  stop: 'Stop when a PSA entry is non-numeric, negative, above 1000 ng/mL, has more than 3 decimals, or fails the strict schema.',
  restore: 'Clear the page and re-enter values; nothing is saved or restored.',
  evidence: 'E3',
} as const;

export const TOOL_062_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'Descriptive arithmetic only; no clinical model.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'EMPTY/PARTIAL/INVALID/READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual-reentry links; no transfer.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every output is an entered value or a stated arithmetic operation.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Parsing and evaluation ─────────────────────────────────────────────── */

export type PsaTextParse =
  | { status: 'empty'; value: null; issue: null }
  | { status: 'valid'; value: number; issue: null }
  | { status: 'invalid'; value: null; issue: Tool062IssueCode };

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

function normalizeDigits(text: string): string {
  return text
    .trim()
    .replace(/[٠-٩]/g, (digit) => {
      const index = ARABIC_DIGITS.indexOf(digit);
      return index >= 0 ? String(index) : digit;
    })
    .replace(/\u066B/g, '.');
}

export function parsePsaText(text: string): PsaTextParse {
  const normalized = normalizeDigits(text);
  if (normalized === '') return { status: 'empty', value: null, issue: null };

  if (/^[0-9]+\.[0-9]{4,}$/.test(normalized)) {
    return { status: 'invalid', value: null, issue: 'too_many_decimals' };
  }
  if (!/^[0-9]+(?:\.[0-9]{1,3})?$/.test(normalized)) {
    return { status: 'invalid', value: null, issue: 'invalid_number' };
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return { status: 'invalid', value: null, issue: 'invalid_number' };
  }
  if (value < TOOL_062_MIN_PSA || value > TOOL_062_MAX_PSA) {
    return { status: 'invalid', value: null, issue: 'out_of_range' };
  }
  return { status: 'valid', value, issue: null };
}

export function evaluateProstateHealthDraft(draft: Tool062Draft): Tool062Evaluation {
  const current = parsePsaText(draft.currentPsa);
  const previous = parsePsaText(draft.previousPsa);
  const issues: Tool062Issue[] = [];

  if (current.status === 'invalid') {
    issues.push({ field: 'currentPsa', code: current.issue });
  }
  if (previous.status === 'invalid') {
    issues.push({ field: 'previousPsa', code: previous.issue });
  }
  if (issues.length > 0) {
    return { state: 'INVALID', issues, completeCount: 0, input: null };
  }

  if (current.status === 'empty' && previous.status === 'empty') {
    return { state: 'EMPTY', issues: [], completeCount: 0, input: null };
  }
  if (current.status === 'empty') {
    return {
      state: 'PARTIAL',
      issues: [],
      completeCount: previous.status === 'valid' ? 1 : 0,
      input: null,
    };
  }

  const candidate = {
    current_psa_ng_ml: current.value,
    previous_psa_ng_ml: previous.status === 'valid' ? previous.value : null,
  };
  const parsed = ProstateHealthInputSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'currentPsa', code: 'schema_mismatch' }],
      completeCount: 0,
      input: null,
    };
  }

  return {
    state: 'READY',
    issues: [],
    completeCount: 1 + (previous.status === 'valid' ? 1 : 0),
    input: parsed.data,
  };
}

export function toTool062UiState(state: Tool062ContractState, hasOutput: boolean): Tool062UiState {
  if (state === 'READY') return hasOutput ? 'FULL' : 'DEGRADED';
  return state;
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildProstateHealthCsv(
  input: ProstateHealthInput,
  result: ProstateHealthDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.062-prostate-health-manager'),
    csvRow('calculated_at', calculatedAt),
    csvRow('current_psa_ng_ml', input.current_psa_ng_ml),
    csvRow('previous_psa_ng_ml', input.previous_psa_ng_ml ?? 'NOT_PROVIDED'),
    csvRow('psa_difference', result.psa_difference ?? 'NOT_AVAILABLE'),
    csvRow('psa_percent_change', result.psa_percent_change ?? 'NOT_AVAILABLE'),
    csvRow('direction', result.direction),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('risk_interpretation', result.risk_interpretation),
    csvRow('screening_recommendation', result.screening_recommendation),
    csvRow('velocity_interpretation', result.velocity_interpretation),
    csvRow('measurement_comparability', result.measurement_comparability),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('formula_id', result.formula_id),
  ];
  return rows.join('\n') + '\n';
}
