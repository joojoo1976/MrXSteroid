/**
 * Tool #060 — R6.1 contract: field contract, suppressed claims, formula
 * sources, capability statement, draft evaluation and CSV export.
 * No conversion model, drug effect, band, dose or clinical recommendation.
 */
import {
  DhtRatioInputSchema,
  type AssayComparability,
  type DhtRatioDescriptiveResult,
  type DhtRatioInput,
} from '@/lib/tools/schemas/tool-060-5-alpha-conversion-calculator';

export const TOOL_060_DEBOUNCE_MS = 120;

export type Tool060FieldId = 'testosterone' | 'dht' | 'assayComparability';

export interface Tool060Draft {
  testosterone: string;
  dht: string;
  assayComparability: string;
}

export const TOOL_060_EMPTY_DRAFT: Tool060Draft = {
  testosterone: '',
  dht: '',
  assayComparability: '',
};

export type Tool060ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool060UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool060IssueCode = 'required' | 'invalid_number' | 'out_of_range' | 'invalid_option' | 'schema_mismatch';

export interface Tool060Issue {
  field: Tool060FieldId;
  code: Tool060IssueCode;
}

export interface Tool060Evaluation {
  state: Tool060ContractState;
  issues: Tool060Issue[];
  completeCount: number;
  input: DhtRatioInput | null;
}

export interface Tool060AssayOption {
  value: AssayComparability;
  labelKey: string;
}

export const TOOL_060_ASSAY_OPTIONS: readonly Tool060AssayOption[] = [
  { value: 'same_lab_same_assay', labelKey: 'assay_same' },
  { value: 'different_or_unknown', labelKey: 'assay_unknown' },
];

export interface Tool060FieldContract {
  fieldId: Tool060FieldId;
  key: keyof DhtRatioInput;
  labelKey: string;
  helpKey: string;
  type: 'decimal' | 'select';
  unit: string | null;
  unitKey: string | null;
  min: number | null;
  max: number | null;
  step: number | null;
  required: true;
  options?: readonly Tool060AssayOption[];
}

export const TOOL_060_FIELD_CONTRACT: readonly Tool060FieldContract[] = [
  {
    fieldId: 'testosterone',
    key: 'testosterone_ng_dl',
    labelKey: 'field_testosterone',
    helpKey: 'help_testosterone',
    type: 'decimal',
    unit: 'ng/dL',
    unitKey: 'unit_ng_dl',
    min: 1,
    max: 5000,
    step: 0.1,
    required: true,
  },
  {
    fieldId: 'dht',
    key: 'dht_ng_dl',
    labelKey: 'field_dht',
    helpKey: 'help_dht',
    type: 'decimal',
    unit: 'ng/dL',
    unitKey: 'unit_ng_dl',
    min: 1,
    max: 1000,
    step: 0.1,
    required: true,
  },
  {
    fieldId: 'assayComparability',
    key: 'assay_comparability',
    labelKey: 'field_assay',
    helpKey: 'help_assay',
    type: 'select',
    unit: null,
    unitKey: null,
    min: null,
    max: null,
    step: null,
    required: true,
    options: TOOL_060_ASSAY_OPTIONS,
  },
];

/* ── Suppressed conversion claims: recorded, never evaluated ───────────── */

export interface Tool060Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool060Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_060_CLAIMS: readonly Tool060Claim[] = [
  claim('C-060-01', 'Serum total testosterone alone determines in-vivo 5-alpha-reductase conversion.'),
  claim('C-060-02', 'A DHT-to-testosterone ratio measures 5-alpha-reductase enzyme activity.'),
  claim('C-060-03', 'A fixed ten-percent conversion factor applies to all people.'),
  claim('C-060-04', 'Finasteride or dutasteride suppression percentages can be predicted from these inputs.'),
  claim('C-060-05', 'DHT values below 30 or above 85 ng/dL define suppressed or elevated clinical states.'),
  claim('C-060-06', 'The ratio predicts hair loss, prostate disease or any clinical outcome.'),
  claim('C-060-07', 'The ratio can guide a 5-alpha-reductase inhibitor dose, cycle or protocol.'),
  claim('C-060-08', 'In-vivo conversion can be calculated without a measured DHT value.'),
  claim('C-060-09', 'Different assays or laboratories do not affect DHT-testosterone comparability.'),
];

/* ── Formula sources: one arithmetic identity, no clinical pack ────────── */

export interface Tool060FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1';
  verified: boolean;
}

export const TOOL_060_FORMULA_SOURCES: readonly Tool060FormulaSource[] = [
  {
    id: 'ratio-arithmetic',
    title: 'Percentage ratio: (measured DHT ÷ measured total testosterone) × 100',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope:
      'Describes the relative size of two measured concentrations in the same unit; it does not measure enzyme activity, tissue conversion or clinical status.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_060_SOURCES: readonly Tool060FormulaSource[] = [];

export const TOOL_060_CROSS_TOOL_LINKS = [
  {
    targetToolId: 'mrx.tool.058-androgenic-balance-calculator',
    targetSlug: 'tool-058-androgenic-balance-calculator',
    category: 'hormonal-health',
    labelKey: 'cross_058',
    reasonKey: 'cross_058_reason',
    transfer: 'manual-reentry' as const,
  },
  {
    targetToolId: 'mrx.tool.065-aromatase-conversion-calculator',
    targetSlug: 'tool-065-aromatase-conversion-calculator',
    category: 'pharmacokinetics',
    labelKey: 'cross_065',
    reasonKey: 'cross_065_reason',
    transfer: 'manual-reentry' as const,
  },
];

export const TOOL_060_CAPABILITY = {
  can: 'Display measured total testosterone and DHT and compute their arithmetic percentage ratio when both are entered in ng/dL.',
  cannot:
    'Calculate in-vivo 5-alpha conversion, enzyme activity, tissue conversion, predicted DHT, inhibitor effect, clinical status or reference range; recommend or model doses, cycles or protocols; diagnose; use AI; store or transmit data.',
  sources:
    'Only the percentage ratio is sourced (E1 arithmetic). No approved conversion or clinical source pack exists (D-C4 / D-CLIN).',
  why: 'A serum ratio is not a validated in-vivo conversion model and cannot establish enzyme activity.',
  cost: 'Local computation only: no network call, no storage, no provider cost.',
  stop: 'Stop when either measured value is missing, non-numeric, non-finite or outside the declared input guards, or the assay declaration is missing.',
  restore: 'Clear the page and re-enter both measured values and the assay declaration; nothing is persisted.',
  evidence: 'E3',
} as const;

export const TOOL_060_CAPABILITY_ASSESSMENT = [
  { dimension: 'math', status: 'SUPPORTED', note: 'One arithmetic ratio; no conversion model.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'Draft-gated EMPTY / PARTIAL / INVALID / READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual re-entry links; nothing is transferred.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Every value and the arithmetic operation are stated.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
] as const;

/* ── Draft evaluation ──────────────────────────────────────────────────── */

const DECIMAL_PATTERN = /^\d+(?:\.\d+)?$/;

const parseDecimal = (text: string): number | null => {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  if (!DECIMAL_PATTERN.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
};

export function evaluateDhtRatioDraft(draft: Tool060Draft): Tool060Evaluation {
  const issues: Tool060Issue[] = [];
  const values: Partial<DhtRatioInput> = {};
  let completeCount = 0;

  for (const spec of TOOL_060_FIELD_CONTRACT) {
    const text = draft[spec.fieldId].trim();
    if (text === '') continue;

    if (spec.type === 'select') {
      const option = spec.options?.find((candidate) => candidate.value === text);
      if (!option) {
        issues.push({ field: spec.fieldId, code: 'invalid_option' });
        continue;
      }
      values.assay_comparability = option.value;
      completeCount += 1;
      continue;
    }

    const value = parseDecimal(text);
    if (value === null) {
      issues.push({ field: spec.fieldId, code: 'invalid_number' });
      continue;
    }
    if (spec.min !== null && spec.max !== null && (value < spec.min || value > spec.max)) {
      issues.push({ field: spec.fieldId, code: 'out_of_range' });
      continue;
    }
    if (spec.fieldId === 'testosterone') values.testosterone_ng_dl = value;
    if (spec.fieldId === 'dht') values.dht_ng_dl = value;
    completeCount += 1;
  }

  if (issues.length > 0) return { state: 'INVALID', issues, completeCount, input: null };
  if (completeCount === 0) return { state: 'EMPTY', issues, completeCount, input: null };
  if (completeCount < TOOL_060_FIELD_CONTRACT.length) {
    return { state: 'PARTIAL', issues, completeCount, input: null };
  }

  const parsed = DhtRatioInputSchema.safeParse(values);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'testosterone', code: 'schema_mismatch' }],
      completeCount,
      input: null,
    };
  }
  return { state: 'READY', issues, completeCount, input: parsed.data };
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? '"' + value.replace(/"/g, '""') + '"' : value;

const csvRow = (key: string, value: string | number): string =>
  csvCell(key) + ',' + csvCell(String(value));

export function buildDhtRatioCsv(
  input: DhtRatioInput,
  result: DhtRatioDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.060-5-alpha-conversion-calculator'),
    csvRow('calculated_at', calculatedAt),
    csvRow('testosterone_ng_dl', input.testosterone_ng_dl),
    csvRow('dht_ng_dl', input.dht_ng_dl),
    csvRow('assay_comparability', input.assay_comparability),
    csvRow('dht_testosterone_ratio_pct', result.dht_testosterone_ratio_pct),
    csvRow('ratio_definition', result.ratio_definition),
    csvRow('comparability_status', result.comparability_status),
    csvRow('conversion_fraction', result.conversion_fraction),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('reference_range', 'NOT_AVAILABLE'),
  ];
  return rows.join('\r\n') + '\r\n';
}

export const TOOL_060_CSV_FILENAME = 'tool-060-5-alpha-conversion-calculator.csv';
