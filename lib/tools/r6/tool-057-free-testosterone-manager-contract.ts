/**
 * Tool #057 — Free Testosterone Manager — R6.1 dynamic input contract.
 *
 * PURE MODULE. No React, no DOM, no storage, no network, no Date. It owns:
 *   - the three-field contract (bounds, units, help, no slider)
 *   - the draft state machine (EMPTY / PARTIAL / INVALID / READY)
 *   - the claim inventory of every unapproved historical clinical claim
 *   - the formula bibliography (no approved source pack exists)
 *   - the manual cross-tool handoff with freshness/stale rules
 *   - the seven-part capability contract and seven dimensions
 *   - the RFC 4180 CSV export
 */
import {
  FREE_T_FORMULA_ID,
  FREE_T_LIMITS,
  FreeTestosteroneInputSchema,
  type FreeTestosteroneDescriptiveResult,
  type FreeTestosteroneInput,
} from '@/lib/tools/schemas/tool-057-free-testosterone-manager';

export const TOOL_057_DEBOUNCE_MS = 120;

export type Tool057FieldId = 'totalTestNgDl' | 'shbgNmolL' | 'albuminGDl';

export interface Tool057Draft {
  totalTestNgDl: string;
  shbgNmolL: string;
  albuminGDl: string;
}

export const TOOL_057_EMPTY_DRAFT: Tool057Draft = {
  totalTestNgDl: '',
  shbgNmolL: '',
  albuminGDl: '',
};

export type Tool057ContractState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'READY';
export type Tool057UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool057IssueCode =
  | 'required'
  | 'invalid_number'
  | 'out_of_range'
  | 'schema_mismatch';

export interface Tool057Issue {
  field: Tool057FieldId;
  code: Tool057IssueCode;
}

export interface Tool057Evaluation {
  state: Tool057ContractState;
  issues: Tool057Issue[];
  completeCount: number;
  input: FreeTestosteroneInput | null;
}

export interface Tool057FieldContract {
  fieldId: Tool057FieldId;
  key: keyof FreeTestosteroneInput;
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
  dependsOn: readonly Tool057FieldId[];
  alwaysVisible: true;
  visibilityReason: string;
}

export const TOOL_057_FIELD_CONTRACT: readonly Tool057FieldContract[] = [
  {
    fieldId: 'totalTestNgDl',
    key: 'total_test_ng_dl',
    labelKey: 'total_test_ng_dl',
    helpKey: 'help_total_test_ng_dl',
    type: 'decimal',
    unit: 'ng/dL',
    min: FREE_T_LIMITS.totalTestNgDlMin,
    max: FREE_T_LIMITS.totalTestNgDlMax,
    step: 1,
    required: true,
    example: '500',
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'A laboratory total-testosterone value is entered exactly; a slider cannot represent the measured precision.',
  },
  {
    fieldId: 'shbgNmolL',
    key: 'shbg_nmol_l',
    labelKey: 'shbg_nmol_l',
    helpKey: 'help_shbg_nmol_l',
    type: 'decimal',
    unit: 'nmol/L',
    min: FREE_T_LIMITS.shbgNmolLMin,
    max: FREE_T_LIMITS.shbgNmolLMax,
    step: 0.1,
    required: true,
    example: '30',
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'SHBG is entered in the assay unit; the field is always visible and never inferred.',
  },
  {
    fieldId: 'albuminGDl',
    key: 'albumin_g_dl',
    labelKey: 'albumin_g_dl',
    helpKey: 'help_albumin_g_dl',
    type: 'decimal',
    unit: 'g/dL',
    min: FREE_T_LIMITS.albuminGDlMin,
    max: FREE_T_LIMITS.albuminGDlMax,
    step: 0.1,
    required: true,
    example: '4.2',
    slider: false,
    sliderReasonKey: 'slider_reason_precision',
    dependsOn: [],
    alwaysVisible: true,
    visibilityReason: 'Albumin is entered in g/dL and converted once to g/L; no population default is substituted.',
  },
];

/* ── Claim inventory: every historical clinical claim, all unapproved ───── */

export type Tool057ClaimStatus = 'PENDING_SPECIALIST_APPROVAL';

export interface Tool057Claim {
  id: string;
  claim: string;
  threshold: string;
  source: string | null;
  publisher: string | null;
  reviewedOn: string | null;
  evidenceLevel: 'E0' | 'E1';
  status: Tool057ClaimStatus;
  suppressed: true;
}

/** Historical constants kept for audit only — never used by the engine or the UI. */
export const TOOL_057_HISTORICAL_BANDS = {
  lowFreeFractionPct: 1.5,
  highFreeFractionPct: 2.5,
  lowShbgNmolL: 20,
  highShbgNmolL: 55,
  referenceRangePgMl: { low: 15, high: 50 },
} as const;

const claim = (
  id: string,
  text: string,
  threshold: string,
): Tool057Claim => ({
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

export const TOOL_057_CLAIMS: readonly Tool057Claim[] = [
  claim(
    'CLAIM-BAND-LOW',
    'A free/total testosterone fraction below 1.5 % means a low free fraction.',
    '< 1.5 %',
  ),
  claim(
    'CLAIM-BAND-NORMAL',
    'A free/total testosterone fraction between 1.5 % and 2.5 % is normal.',
    '1.5 %..2.5 %',
  ),
  claim(
    'CLAIM-BAND-HIGH',
    'A free/total testosterone fraction above 2.5 % means a high free fraction.',
    '> 2.5 %',
  ),
  claim(
    'CLAIM-SHBG-LOW',
    'SHBG below 20 nmol/L always means a high free fraction.',
    'SHBG < 20 nmol/L',
  ),
  claim(
    'CLAIM-SHBG-HIGH',
    'SHBG above 55 nmol/L always means a low free fraction.',
    'SHBG > 55 nmol/L',
  ),
  claim(
    'CLAIM-REFERENCE-RANGE',
    'Free testosterone 15-50 pg/mL is a valid reference range for every adult.',
    '15-50 pg/mL',
  ),
  claim(
    'CLAIM-DEFICIENCY',
    'A calculated free testosterone value can diagnose androgen deficiency.',
    'any value',
  ),
  claim(
    'CLAIM-ACTION',
    'A calculated free testosterone value is safe to act on without clinician review.',
    'any value',
  ),
];

/* ── Formula bibliography (no approved source pack) ─────────────────────── */

export interface Tool057FormulaSource {
  id: string;
  title: string;
  publisher: string;
  year: number;
  volume: string;
  pages: string;
  url: string | null;
  verification: 'BIBLIOGRAPHIC_REFERENCE_NOT_INDEPENDENTLY_VERIFIED';
  status: 'PENDING_D_C4';
}

export const TOOL_057_FORMULA_SOURCES: readonly Tool057FormulaSource[] = [
  {
    id: 'SRC-VERMEULEN-1999',
    title:
      'A critical evaluation of simple methods for the estimation of free testosterone in serum',
    publisher: 'Journal of Clinical Endocrinology & Metabolism',
    year: 1999,
    volume: '84(10)',
    pages: '3666-3672',
    url: null,
    verification: 'BIBLIOGRAPHIC_REFERENCE_NOT_INDEPENDENTLY_VERIFIED',
    status: 'PENDING_D_C4',
  },
  {
    id: 'SRC-HO-2006',
    title:
      'Calculated free testosterone in men: comparison of four equations and diagnostic accuracy in the assessment of androgen deficiency',
    publisher: 'Annals of Clinical Biochemistry',
    year: 2006,
    volume: '43(Pt 6)',
    pages: '455-463',
    url: null,
    verification: 'BIBLIOGRAPHIC_REFERENCE_NOT_INDEPENDENTLY_VERIFIED',
    status: 'PENDING_D_C4',
  },
];

/** No approved clinical source pack exists (D-C4 open). */
export const TOOL_057_SOURCES: readonly Tool057FormulaSource[] = [];

/* ── Cross-tool contract (manual re-entry only) ─────────────────────────── */

export interface Tool057CrossToolLink {
  sourceToolId: string;
  targetToolId: string;
  targetTitleKey: string;
  mappedFields: { targetField: string; note: string }[];
  freshnessRule: string;
  staleAction: string;
  transfer: 'manual-reentry';
}

export const TOOL_057_CROSS_TOOL_LINKS: readonly Tool057CrossToolLink[] = [
  {
    sourceToolId: 'mrx.tool.057-free-testosterone-manager',
    targetToolId: 'tool-058-androgenic-balance-calculator',
    targetTitleKey: 'box8_target_058',
    mappedFields: [
      {
        targetField: 'testosterone_ng_dl',
        note: 'the total testosterone value is re-entered by hand; the free-T estimate is not transferred',
      },
    ],
    freshnessRule: 'valid only when the same total-testosterone measurement is used in both tools',
    staleAction: 're-enter the values; nothing is copied automatically',
    transfer: 'manual-reentry',
  },
  {
    sourceToolId: 'mrx.tool.057-free-testosterone-manager',
    targetToolId: 'tool-015-shbg-modulator',
    targetTitleKey: 'box8_target_015',
    mappedFields: [
      {
        targetField: 'shbg_nmol_l',
        note: 'SHBG is re-entered by hand; no result and no interpretation is transferred',
      },
    ],
    freshnessRule: 'valid only when the same SHBG measurement is used in both tools',
    staleAction: 're-enter the value; nothing is copied automatically',
    transfer: 'manual-reentry',
  },
];

/* ── Capability contract (seven parts) ──────────────────────────────────── */

export const TOOL_057_CAPABILITY = {
  can: 'Compute a free-testosterone estimate from the total testosterone, SHBG and albumin you enter, using one published equilibrium-binding equation with every constant and conversion shown.',
  cannot:
    'Diagnose androgen deficiency, provide or imply a reference range, classify the value as low/normal/high, recommend treatment or a dose, interpret symptoms, use an AI model, store or transmit data.',
  sources:
    'Two bibliographic references for the equation are listed but were not independently verified in this cycle; no approved clinical source pack exists (D-C4).',
  why: 'The equation is deterministic and auditable; clinical meaning requires an approved reference range and specialist sign-off.',
  cost: 'Local computation only: no network call, no storage, no provider cost.',
  stop: 'Stop when a value is missing, non-numeric, non-finite or outside the declared bounds; no estimate is produced.',
  restore: 'Clear the session and re-enter the three values; nothing is persisted.',
  evidence: 'E3',
} as const;

export type Tool057CapabilityStatus = 'SUPPORTED' | 'MANUAL_ONLY' | 'NOT_AVAILABLE';

export interface Tool057CapabilityDimension {
  dimension: 'math' | 'dynamic' | 'cross_tool' | 'adaptive' | 'explainable' | 'ml' | 'community';
  status: Tool057CapabilityStatus;
  note: string;
}

export const TOOL_057_CAPABILITY_ASSESSMENT: readonly Tool057CapabilityDimension[] = [
  {
    dimension: 'math',
    status: 'SUPPORTED',
    note: 'One deterministic equilibrium-binding equation in a pure engine, with constants and conversions named.',
  },
  {
    dimension: 'dynamic',
    status: 'SUPPORTED',
    note: 'Draft-gated EMPTY / PARTIAL / INVALID / READY, mapped to FULL or DEGRADED.',
  },
  {
    dimension: 'cross_tool',
    status: 'MANUAL_ONLY',
    note: 'Two manual-re-entry links with freshness and stale rules; nothing is transferred.',
  },
  {
    dimension: 'adaptive',
    status: 'NOT_AVAILABLE',
    note: 'No personalisation or learning model; no history is stored (W18).',
  },
  {
    dimension: 'explainable',
    status: 'SUPPORTED',
    note: 'The equation, each constant, each conversion, the entered values and the missing clinical reference are stated.',
  },
  {
    dimension: 'ml',
    status: 'NOT_AVAILABLE',
    note: 'No model, inference, provider call or confidence score.',
  },
  {
    dimension: 'community',
    status: 'NOT_AVAILABLE',
    note: 'No cohort, comparison or shared community data.',
  },
];

/* ── Draft evaluation ───────────────────────────────────────────────────── */

const DECIMAL_PATTERN = /^-?\d+(?:\.\d+)?$/;

const parseDecimal = (text: string): number | null => {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  if (!DECIMAL_PATTERN.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
};

export function evaluateFreeTestosteroneDraft(draft: Tool057Draft): Tool057Evaluation {
  const issues: Tool057Issue[] = [];
  const values: Partial<FreeTestosteroneInput> = {};
  let completeCount = 0;

  for (const spec of TOOL_057_FIELD_CONTRACT) {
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
  if (completeCount < TOOL_057_FIELD_CONTRACT.length) {
    return { state: 'PARTIAL', issues, completeCount, input: null };
  }

  const parsed = FreeTestosteroneInputSchema.safeParse(values);
  if (!parsed.success) {
    return {
      state: 'INVALID',
      issues: [{ field: 'totalTestNgDl', code: 'schema_mismatch' }],
      completeCount,
      input: null,
    };
  }
  return { state: 'READY', issues, completeCount, input: parsed.data };
}

/* ── CSV export (descriptive fields only) ───────────────────────────────── */

const csvCell = (value: string): string =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

const csvRow = (key: string, value: string | number): string =>
  `${csvCell(key)},${csvCell(String(value))}`;

export function buildFreeTestosteroneCsv(
  input: FreeTestosteroneInput,
  result: FreeTestosteroneDescriptiveResult,
  calculatedAt: string,
): string {
  const rows = [
    csvRow('tool_id', 'mrx.tool.057-free-testosterone-manager'),
    csvRow('calculated_at', calculatedAt),
    csvRow('total_test_ng_dl', input.total_test_ng_dl),
    csvRow('shbg_nmol_l', input.shbg_nmol_l),
    csvRow('albumin_g_dl', input.albumin_g_dl),
    csvRow('total_test_nmol_l', result.total_test_nmol_l),
    csvRow('albumin_g_l', result.albumin_g_l),
    csvRow('free_t_pg_ml', result.free_t_pg_ml_display),
    csvRow('free_t_pct', result.free_t_pct_display),
    csvRow('formula_id', result.formula_id),
    csvRow('constants_id', result.constants_id),
    csvRow('clinical_assessment', result.clinical_assessment),
    csvRow('reference_range', 'NOT_AVAILABLE'),
  ];
  return rows.join('\r\n') + '\r\n';
}

export const TOOL_057_CSV_FILENAME = 'tool-057-free-testosterone-manager.csv';

export const TOOL_057_FORMULA_LABEL = FREE_T_FORMULA_ID;
