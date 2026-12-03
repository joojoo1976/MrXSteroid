/**
 * Tool #074 — Blood Pressure Tracker
 * UI/contract layer for one adult reading.
 */
import {
  BP_DIASTOLIC_MAX,
  BP_DIASTOLIC_MIN,
  BP_SYSTOLIC_MAX,
  BP_SYSTOLIC_MIN,
  BloodPressureInputSchema,
  type BloodPressureInput,
} from '../schemas/tool-074-blood-pressure-tracker';

export const TOOL_074_MIN_SYSTOLIC = BP_SYSTOLIC_MIN;
export const TOOL_074_MAX_SYSTOLIC = BP_SYSTOLIC_MAX;
export const TOOL_074_MIN_DIASTOLIC = BP_DIASTOLIC_MIN;
export const TOOL_074_MAX_DIASTOLIC = BP_DIASTOLIC_MAX;
export const TOOL_074_CSV_FILENAME = 'tool-074-blood-pressure-reading.csv';

export interface Tool074Draft {
  systolic: string;
  diastolic: string;
}

export const TOOL_074_EMPTY_DRAFT: Tool074Draft = {
  systolic: '',
  diastolic: '',
};

export const TOOL_074_NUMBER_FIELDS = [
  { fieldId: 'systolic', key: 'systolic_mmhg', labelKey: 'field_systolic', helpKey: 'help_systolic', unit: 'mmHg', min: TOOL_074_MIN_SYSTOLIC, max: TOOL_074_MAX_SYSTOLIC },
  { fieldId: 'diastolic', key: 'diastolic_mmhg', labelKey: 'field_diastolic', helpKey: 'help_diastolic', unit: 'mmHg', min: TOOL_074_MIN_DIASTOLIC, max: TOOL_074_MAX_DIASTOLIC },
] as const;

export const TOOL_074_FIELD_CONTRACT = TOOL_074_NUMBER_FIELDS;

export const TOOL_074_CROSS_TOOL_LINKS = [
  { targetSlug: 'tool-075-arterial-health-manager', labelKey: 'cross_075_label', reasonKey: 'cross_075_reason' },
  { targetSlug: 'tool-076-blood-viscosity-calculator', labelKey: 'cross_076_label', reasonKey: 'cross_076_reason' },
  { targetSlug: 'tool-073-immune-system-optimizer', labelKey: 'cross_073_label', reasonKey: 'cross_073_reason' },
] as const;

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool074Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool074Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_074_CLAIMS: readonly Tool074Claim[] = [
  claim('C-074-01', 'One reading is sufficient to diagnose hypertension or hypotension.'),
  claim('C-074-02', 'The AHA/ACC category is a clinical diagnosis of this person.'),
  claim('C-074-03', 'A reading above 180/120 is by itself an emergency determination.'),
  claim('C-074-04', 'The calculated MAP is a treatment target or a measure of organ perfusion in this person.'),
  claim('C-074-05', 'The calculated pulse pressure diagnoses arterial stiffness or cardiovascular disease.'),
  claim('C-074-06', 'A single home reading can be used to start, stop or change blood-pressure medication.'),
  claim('C-074-07', 'A home reading is interchangeable with a validated clinical or ambulatory measurement.'),
  claim('C-074-08', 'The category predicts this person’s future cardiovascular events.'),
];

/* ── Parsing and state ──────────────────────────────────────────────────── */

const ARABIC_DIGITS: Record<string, string> = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
  '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
};

export type Tool074UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool074Issue = 'invalid_number' | 'out_of_range' | 'systolic_not_above_diastolic';

export interface Tool074Evaluation {
  state: Tool074UiState;
  input: BloodPressureInput | null;
  issue: Tool074Issue | null;
  issueField: 'systolic' | 'diastolic' | null;
  completeCount: number;
}

export function parseBloodPressureText(raw: string): number | null {
  const text = raw.trim().replace(/[٠-٩۰-۹]/g, (digit) => ARABIC_DIGITS[digit] ?? digit);
  if (!/^\d{1,3}$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function evaluateBloodPressureDraft(draft: Tool074Draft): Tool074Evaluation {
  const hasSystolic = draft.systolic.trim().length > 0;
  const hasDiastolic = draft.diastolic.trim().length > 0;
  const completeCount = Number(hasSystolic) + Number(hasDiastolic);
  if (completeCount === 0) return { state: 'EMPTY', input: null, issue: null, issueField: null, completeCount };
  if (completeCount === 1) return { state: 'PARTIAL', input: null, issue: null, issueField: null, completeCount };

  const systolic = parseBloodPressureText(draft.systolic);
  const diastolic = parseBloodPressureText(draft.diastolic);
  if (systolic === null || diastolic === null) {
    return { state: 'INVALID', input: null, issue: 'invalid_number', issueField: systolic === null ? 'systolic' : 'diastolic', completeCount };
  }
  if (
    systolic < TOOL_074_MIN_SYSTOLIC || systolic > TOOL_074_MAX_SYSTOLIC ||
    diastolic < TOOL_074_MIN_DIASTOLIC || diastolic > TOOL_074_MAX_DIASTOLIC
  ) {
    return { state: 'INVALID', input: null, issue: 'out_of_range', issueField: systolic < TOOL_074_MIN_SYSTOLIC || systolic > TOOL_074_MAX_SYSTOLIC ? 'systolic' : 'diastolic', completeCount };
  }
  if (systolic <= diastolic) {
    return { state: 'INVALID', input: null, issue: 'systolic_not_above_diastolic', issueField: 'systolic', completeCount };
  }

  const parsed = BloodPressureInputSchema.safeParse({ systolic_mmhg: systolic, diastolic_mmhg: diastolic });
  if (!parsed.success) return { state: 'INVALID', input: null, issue: 'out_of_range', issueField: 'systolic', completeCount };
  return { state: 'FULL', input: parsed.data, issue: null, issueField: null, completeCount };
}

export function toTool074UiState(state: Tool074UiState): Tool074UiState {
  return state;
}

/* ── CSV ────────────────────────────────────────────────────────────────── */

export interface Tool074CsvResult {
  calculated_at: string;
  category: string;
  mean_arterial_pressure: number;
  pulse_pressure: number;
  follow_up_needed: boolean;
  claims_suppressed: number;
}

const csvRow = (key: string, value: string | number | boolean): string => {
  const raw = String(value);
  const safe = /[",\n]/.test(raw) ? '"' + raw.replace(/"/g, '""') + '"' : raw;
  return key + ',' + safe;
};

export function buildBloodPressureCsv(
  input: BloodPressureInput,
  result: Tool074CsvResult,
): string {
  const rows = [
    'field,value',
    csvRow('tool_id', 'mrx.tool.074-blood-pressure-tracker'),
    csvRow('systolic_mmhg', input.systolic_mmhg),
    csvRow('diastolic_mmhg', input.diastolic_mmhg),
    csvRow('category', result.category),
    csvRow('mean_arterial_pressure_mmhg', result.mean_arterial_pressure),
    csvRow('pulse_pressure_mmhg', result.pulse_pressure),
    csvRow('follow_up_needed', result.follow_up_needed ? 'yes' : 'no'),
    csvRow('diagnosis', 'NOT_AVAILABLE'),
    csvRow('clinical_assessment', 'NOT_AVAILABLE'),
    csvRow('emergency_determination', 'NOT_AVAILABLE'),
    csvRow('reference_range', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('claims_suppressed', result.claims_suppressed),
    csvRow('calculated_at', result.calculated_at),
  ];
  return rows.join(String.fromCharCode(10)) + String.fromCharCode(10);
}