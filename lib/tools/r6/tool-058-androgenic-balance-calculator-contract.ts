/**
 * lib/tools/r6/tool-058-androgenic-balance-calculator-contract.ts
 *
 * R6.1 canonical contract for Tool 058. It owns the field contract, the
 * historical (retired) bands, the suppressed claim inventory, the capability
 * statement, draft evaluation and CSV export. No clinical band is applied.
 */
import { AndrogenicBalanceInputSchema, type AndrogenicBalanceDescriptiveResult, type AndrogenicBalanceInput } from '@/lib/tools/schemas/tool-058-androgenic-balance-calculator';

export const TOOL_058_DEBOUNCE_MS = 120;

export type Tool058FieldId = 'dhtNgDl' | 'testosteroneNgDl' | 'estradiolPgMl';

export interface Tool058Draft {
  dhtNgDl: string;
  testosteroneNgDl: string;
  estradiolPgMl: string;
}

export const TOOL_058_EMPTY_DRAFT: Tool058Draft = {
  dhtNgDl: '',
  testosteroneNgDl: '',
  estradiolPgMl: '',
};

export type Tool058ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool058UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool058IssueCode = 'required' | 'invalid_number' | 'out_of_range' | 'schema_mismatch';

export interface Tool058Issue {
  field: Tool058FieldId;
  code: Tool058IssueCode;
}

export interface Tool058Evaluation {
  state: Tool058ContractState;
  issues: Tool058Issue[];
  completeCount: number;
  input: AndrogenicBalanceInput | null;
}

export interface Tool058FieldContract {
  fieldId: Tool058FieldId;
  key: keyof AndrogenicBalanceInput;
  labelKey: string;
  helpKey: string;
  type: 'decimal';
  unit: string;
  min: number;
  max: number;
  step: number;
  required: true;
  example: string;
  slider: false;
  sliderReasonKey: string;
  dependsOn: readonly Tool058FieldId[];
  alwaysVisible: true;
  visibilityReason: string;
}

export const TOOL_058_FIELD_CONTRACT: readonly Tool058FieldContract[] = [
  {
    fieldId: 'dhtNgDl',
    key: 'dht_ng_dl',
    labelKey: 'field_dht',
    helpKey: 'help_dht',
    type: 'decimal',
    unit: 'ng/dL',
    min: 5,
    max: 500,
    step: 1,
    required: true,
    example: '60',
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'A measured DHT value is entered exactly; no default and no slider.',
  },
  {
    fieldId: 'testosteroneNgDl',
    key: 'testosterone_ng_dl',
    labelKey: 'field_testosterone',
    helpKey: 'help_testosterone',
    type: 'decimal',
    unit: 'ng/dL',
    min: 50,
    max: 3000,
    step: 1,
    required: true,
    example: '800',
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'The denominator of both ratios is never inferred or defaulted.',
  },
  {
    fieldId: 'estradiolPgMl',
    key: 'estradiol_pg_ml',
    labelKey: 'field_estradiol',
    helpKey: 'help_estradiol',
    type: 'decimal',
    unit: 'pg/mL',
    min: 2,
    max: 500,
    step: 0.1,
    required: true,
    example: '35',
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'Estradiol is entered in the assay unit and converted once (0.1 ng/dL per pg/mL).',
  },
];

/* ── Historical bands: recorded, never applied ─────────────────────────── */

export const TOOL_058_HISTORICAL_BANDS = {
  dhtTLowPct: 10,
  dhtTHighPct: 25,
  e2TLowPct: 0.2,
  e2THighPct: 0.6,
  status: 'RETIRED_PENDING_D_CLIN',
} as const;

export type Tool058ClaimStatus = 'PENDING_SPECIALIST_APPROVAL';

export interface Tool058Claim {
  id: string;
  claim: string;
  threshold: string;
  source: string | null;
  publisher: string | null;
  reviewedOn: string | null;
  evidenceLevel: 'E0';
  status: Tool058ClaimStatus;
  suppressed: true;
}

const claim = (id: string, text: string, threshold: string): Tool058Claim => ({
  id,
  claim: text,
  threshold,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_058_CLAIMS: readonly Tool058Claim[] = [
  claim('C-058-01', 'A DHT/T ratio between 10% and 25% represents a balanced androgenic profile.', '10–25%'),
  claim('C-058-02', 'A DHT/T ratio above 25% indicates androgenic dominance.', '>25%'),
  claim('C-058-03', 'A DHT/T ratio below 10% indicates low androgenic activity.', '<10%'),
  claim('C-058-04', 'An E2/T ratio between 0.2% and 0.6% represents balanced estrogenic context.', '0.2–0.6%'),
  claim('C-058-05', 'An E2/T ratio above 0.6% indicates estrogenic dominance.', '>0.6%'),
  claim('C-058-06', 'An E2/T ratio below 0.2% indicates low estradiol context.', '<0.2%'),
  claim('C-058-07', 'These ratios screen for hormonal imbalance or predict side effects.', 'any value'),
];

/* ── Formula sources (no approved clinical pack) ───────────────────────── */

export interface Tool058FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  scope: string;
  evidenceLevel: 'E1' | 'E2';
  verified: boolean;
}

export const TOOL_058_FORMULA_SOURCES: readonly Tool058FormulaSource[] = [
  {
    id: 'ratio-arithmetic',
    title: 'Mass-ratio percentage definition (same-unit numerator and denominator)',
    publisher: 'Arithmetic definition — no clinical authority',
    year: null,
    url: null,
    scope: 'Defines only how a percentage ratio is formed; says nothing about health or treatment.',
    evidenceLevel: 'E1',
    verified: true,
  },
  {
    id: 'si-mass-concentration',
    title: 'SI conversion: 1 pg/mL = 0.1 ng/dL',
    publisher: 'SI prefix arithmetic',
    year: null,
    url: null,
    scope: 'Unit conversion only; not a clinical reference.',
    evidenceLevel: 'E1',
    verified: true,
  },
];

export const TOOL_058_SOURCES: readonly Tool058FormulaSource[] = [];

/* ── Cross-tool hand-off (manual re-entry only) ────────────────────────── */

export interface Tool058CrossToolLink {
  targetToolId: string;
  targetSlug: string;
  labelKey: string;
  reasonKey: string;
  transfer: 'manual-reentry';
}

export const TOOL_058_CROSS_TOOL_LINKS: readonly Tool058CrossToolLink[] = [
  {
    targetToolId: 'mrx.tool.057-free-testosterone-manager',
    targetSlug: 'tool-057-free-testosterone-manager',
    labelKey: 'cross_057',
    reasonKey: 'cross_057_reason',
    transfer: 'manual-reentry',
  },
  {
    targetToolId: 'mrx.tool.059-androgen-receptor-optimizer',
    targetSlug: 'tool-059-androgen-receptor-optimizer',
    labelKey: 'cross_059',
    reasonKey: 'cross_059_reason',
    transfer: 'manual-reentry',
  },
];

/* ── Capability contract (seven parts) ─────────────────────────────────── */

export const TOOL_058_CAPABILITY = {
  can: 'Compute two transparent percentage ratios (DHT/T and E2/T) from the three laboratory values you enter, showing every unit conversion.',
  cannot:
    'Classify the result as low, balanced or high; provide a reference range; diagnose, predict side effects, recommend treatment or a dose, use an AI model, store or transmit data.',
  sources:
    'Only arithmetic and SI conversion are sourced; no approved clinical source pack exists (D-C4), so no band is applied.',
  why: 'A ratio is a fact about the entered numbers; its clinical meaning requires an approved range, population and assay method.',
  cost: 'Local computation only: no network call, no storage, no provider cost.',
  stop: 'Stop when a value is missing, non-numeric, non-finite or outside the declared bounds; no ratio is produced.',
  restore: 'Clear the session and re-enter the three values; nothing is persisted.',
  evidence: 'E3',
} as const;

export type Tool058CapabilityStatus = 'SUPPORTED' | 'MANUAL_ONLY' | 'NOT_AVAILABLE';

export interface Tool058CapabilityDimension {
  dimension: 'math' | 'dynamic' | 'cross_tool' | 'adaptive' | 'explainable' | 'ml' | 'community';
  status: Tool058CapabilityStatus;
  note: string;
}

export const TOOL_058_CAPABILITY_ASSESSMENT: readonly Tool058CapabilityDimension[] = [
  { dimension: 'math', status: 'SUPPORTED', note: 'Two deterministic ratios in a pure engine, with the pg/mL to ng/dL factor explicit.' },
  { dimension: 'dynamic', status: 'SUPPORTED', note: 'Draft-gated EMPTY / PARTIAL / INVALID / READY mapped to FULL or DEGRADED.' },
  { dimension: 'cross_tool', status: 'MANUAL_ONLY', note: 'Two manual-re-entry links; nothing is transferred.' },
  { dimension: 'adaptive', status: 'NOT_AVAILABLE', note: 'No personalisation and no history (W18).' },
  { dimension: 'explainable', status: 'SUPPORTED', note: 'Each ratio, conversion, entered value and the missing clinical reference are stated.' },
  { dimension: 'ml', status: 'NOT_AVAILABLE', note: 'No model, provider call or confidence score.' },
  { dimension: 'community', status: 'NOT_AVAILABLE', note: 'No cohort or shared comparison data.' },
];

/* ── Draft evaluation ──────────────────────────────────────────────────── */

const DECIMAL_PATTERN = /^-?\d+(?:\.\d+)?$/;

const parseDecimal = (text: string): number | null => {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  if (!DECIMAL_PATTERN.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
};

export function evaluateAndrogenicBalanceDraft(draft: Tool058Draft): Tool058Evaluation {
  const issues: Tool058Issue[] = [];
  const values: Partial<AndrogenicBalanceInput> = {};
  let completeCount = 0;

  for (const spec of TOOL_058_FIELD_CONTRACT) {
    const text = draft[spec.fieldId].trim();
    if (text === '') continue;
    const value = parseDecimal(text);
    if (value === null) {
      issues.push({ field: spec.fieldId, code: 'invalid_number' });
      continue;
    }
    if (value < spec.min || value > spec.max) {
      issues.push({ field: spec.fieldId, code: 'out_of_range' });
      continue;
    }
    completeCount += 1;
    values[spec.key] = value;
  }

  if (issues.length > 0) return { state: 'INVALID', issues, completeCount, input: null };
  if (completeCount === 0) return { state: 'EMPTY', issues, completeCount, input: null };
  if (completeCount < TOOL_058_FIELD_CONTRACT.length) {
    return { state: 'PARTIAL', issues, completeCount, input: null };
  }

  const parsed = AndrogenicBalanceInputSchema.safeParse(values);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'dhtNgDl', code: 'schema_mismatch' }],
      completeCount,
      input: null,
    };
  }
  return { state: 'READY', issues, completeCount, input: parsed.data };
}

/* ── CSV export ────────────────────────────────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

const csvRow = (key: string, value: string | number): string =>
  `${csvCell(key)},${csvCell(String(value))}`;

export function buildAndrogenicBalanceCsv(
  input: AndrogenicBalanceInput,
  result: AndrogenicBalanceDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.058-androgenic-balance-calculator'),
    csvRow('calculated_at', calculatedAt),
    csvRow('dht_ng_dl', input.dht_ng_dl),
    csvRow('testosterone_ng_dl', input.testosterone_ng_dl),
    csvRow('estradiol_pg_ml', input.estradiol_pg_ml),
    csvRow('dht_t_ratio_pct', result.dht_t_ratio_pct_display),
    csvRow('e2_t_ratio_pct', result.e2_t_ratio_pct_display),
    csvRow('formula_id', result.formula_id),
    csvRow('constants_id', result.constants_id),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('reference_range', 'NOT_AVAILABLE'),
  ];
  return rows.join('\r\n') + '\r\n';
}

export const TOOL_058_CSV_FILENAME = 'tool-058-androgenic-balance-calculator.csv';