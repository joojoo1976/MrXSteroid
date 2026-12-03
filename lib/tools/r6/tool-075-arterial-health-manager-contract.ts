/**
 * Tool #075 — Arterial Health Manager
 * UI/contract layer. Strict draft, explicit states and local CSV only.
 */
import {
  AH_AGE_MAX,
  AH_AGE_MIN,
  AH_DIASTOLIC_MAX,
  AH_DIASTOLIC_MIN,
  AH_HDL_MAX,
  AH_HDL_MIN,
  AH_SYSTOLIC_MAX,
  AH_SYSTOLIC_MIN,
  AH_TOTAL_CHOLESTEROL_MAX,
  AH_TOTAL_CHOLESTEROL_MIN,
  AH_TRIGLYCERIDES_MAX,
  AH_TRIGLYCERIDES_MIN,
  ArterialHealthInputSchema,
  type ArterialHealthInput,
} from '../schemas/tool-075-arterial-health-manager';

export const TOOL_075_CSV_FILENAME = 'tool-075-arterial-health-record.csv';

export interface Tool075Draft {
  age: string;
  systolic: string;
  diastolic: string;
  totalCholesterol: string;
  hdl: string;
  triglycerides: string;
  smoker: '' | 'yes' | 'no';
}

export const TOOL_075_EMPTY_DRAFT: Tool075Draft = {
  age: '',
  systolic: '',
  diastolic: '',
  totalCholesterol: '',
  hdl: '',
  triglycerides: '',
  smoker: '',
};

export type Tool075NumericKey = Exclude<keyof Tool075Draft, 'smoker'>;
export type Tool075Field = Tool075NumericKey | 'smoker';

export const TOOL_075_NUMBER_FIELDS = [
  { fieldId: 'systolic', key: 'systolic_mmhg', labelKey: 'field_systolic', helpKey: 'help_systolic', unit: 'mmHg', min: AH_SYSTOLIC_MIN, max: AH_SYSTOLIC_MAX, maxLength: 3 },
  { fieldId: 'diastolic', key: 'diastolic_mmhg', labelKey: 'field_diastolic', helpKey: 'help_diastolic', unit: 'mmHg', min: AH_DIASTOLIC_MIN, max: AH_DIASTOLIC_MAX, maxLength: 3 },
  { fieldId: 'age', key: 'age', labelKey: 'field_age', helpKey: 'help_age', unit: 'years', min: AH_AGE_MIN, max: AH_AGE_MAX, maxLength: 2 },
  { fieldId: 'totalCholesterol', key: 'total_cholesterol_mg_dl', labelKey: 'field_total_cholesterol', helpKey: 'help_total_cholesterol', unit: 'mg/dL', min: AH_TOTAL_CHOLESTEROL_MIN, max: AH_TOTAL_CHOLESTEROL_MAX, maxLength: 3, optional: true },
  { fieldId: 'hdl', key: 'hdl_mg_dl', labelKey: 'field_hdl', helpKey: 'help_hdl', unit: 'mg/dL', min: AH_HDL_MIN, max: AH_HDL_MAX, maxLength: 3, optional: true },
  { fieldId: 'triglycerides', key: 'triglycerides_mg_dl', labelKey: 'field_triglycerides', helpKey: 'help_triglycerides', unit: 'mg/dL', min: AH_TRIGLYCERIDES_MIN, max: AH_TRIGLYCERIDES_MAX, maxLength: 4, optional: true },
] as const;

export const TOOL_075_FIELD_CONTRACT = TOOL_075_NUMBER_FIELDS;

export const TOOL_075_CROSS_TOOL_LINKS = [
  { targetSlug: 'tool-074-blood-pressure-tracker', labelKey: 'cross_074_label', reasonKey: 'cross_074_reason' },
  { targetSlug: 'tool-076-blood-viscosity-calculator', labelKey: 'cross_076_label', reasonKey: 'cross_076_reason' },
  { targetSlug: 'tool-078-endothelial-health-manager', labelKey: 'cross_078_label', reasonKey: 'cross_078_reason' },
] as const;

/* ── Suppressed claims: recorded, never evaluated ───────────────────────── */

export interface Tool075Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool075Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_075_CLAIMS: readonly Tool075Claim[] = [
  claim('C-075-01', 'One reading diagnoses arterial stiffness, hypertension or vascular disease.'),
  claim('C-075-02', 'Pulse pressure is a direct measurement of arterial stiffness in this person.'),
  claim('C-075-03', 'The TC/HDL or TG/HDL ratio diagnoses dyslipidemia, insulin resistance or cardiovascular disease.'),
  claim('C-075-04', 'Universal ratio cut-offs (2.0/3.5 or 3.8/5.0) apply to every population.'),
  claim('C-075-05', 'Age and smoking can be converted into fixed points in a validated arterial risk score.'),
  claim('C-075-06', 'A 0–100 arterial score predicts this person’s future cardiovascular events.'),
  claim('C-075-07', 'The legacy low/moderate/elevated stiffness band is a clinical classification.'),
  claim('C-075-08', 'A single record can be used to start, stop or change medication.'),
  claim('C-075-09', 'These calculations replace a lipid panel, measured stiffness test or clinical assessment.'),
  claim('C-075-10', 'The tool determines whether this person is having a cardiac emergency.'),
];

/* ── Parsing and state ──────────────────────────────────────────────────── */

const ARABIC_DIGITS: Record<string, string> = {
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
  '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
  '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
  '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
};

export type Tool075UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
export type Tool075Issue = 'invalid_number' | 'out_of_range' | 'systolic_not_above_diastolic';

export interface Tool075Evaluation {
  state: Tool075UiState;
  input: ArterialHealthInput | null;
  issue: Tool075Issue | null;
  issueField: Tool075Field | null;
  completeCount: number;
}

export function parseArterialNumber(raw: string): number | null {
  const text = raw.trim().replace(/[٠-٩۰-۹]/g, (digit) => ARABIC_DIGITS[digit] ?? digit);
  if (!/^\d{1,4}$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

const hasValue = (draft: Tool075Draft, field: Tool075NumericKey): boolean => draft[field].trim().length > 0;

export function evaluateArterialDraft(draft: Tool075Draft): Tool075Evaluation {
  const completeCount = TOOL_075_NUMBER_FIELDS.reduce(
    (count, field) => count + Number(hasValue(draft, field.fieldId)),
    0,
  ) + Number(draft.smoker !== '');

  const hasSystolic = hasValue(draft, 'systolic');
  const hasDiastolic = hasValue(draft, 'diastolic');
  const anyNumeric = TOOL_075_NUMBER_FIELDS.some((field) => hasValue(draft, field.fieldId));

  if (!anyNumeric && draft.smoker === '') {
    return { state: 'EMPTY', input: null, issue: null, issueField: null, completeCount };
  }

  const parsed: Partial<Record<Tool075NumericKey, number>> = {};
  for (const field of TOOL_075_NUMBER_FIELDS) {
    if (!hasValue(draft, field.fieldId)) continue;
    const value = parseArterialNumber(draft[field.fieldId]);
    if (value === null || (field.fieldId === 'age' && !Number.isInteger(value))) {
      return { state: 'INVALID', input: null, issue: 'invalid_number', issueField: field.fieldId, completeCount };
    }
    if (value < field.min || value > field.max) {
      return { state: 'INVALID', input: null, issue: 'out_of_range', issueField: field.fieldId, completeCount };
    }
    parsed[field.fieldId] = value;
  }

  if (hasSystolic !== hasDiastolic) {
    return { state: 'PARTIAL', input: null, issue: null, issueField: null, completeCount };
  }

  if (!hasSystolic || !hasDiastolic) {
    return { state: 'PARTIAL', input: null, issue: null, issueField: null, completeCount };
  }

  if ((parsed.systolic as number) <= (parsed.diastolic as number)) {
    return {
      state: 'INVALID',
      input: null,
      issue: 'systolic_not_above_diastolic',
      issueField: 'systolic',
      completeCount,
    };
  }

  const candidate: ArterialHealthInput = {
    systolic_mmhg: parsed.systolic as number,
    diastolic_mmhg: parsed.diastolic as number,
  };
  if (parsed.age !== undefined) candidate.age = parsed.age;
  if (parsed.totalCholesterol !== undefined) candidate.total_cholesterol_mg_dl = parsed.totalCholesterol;
  if (parsed.hdl !== undefined) candidate.hdl_mg_dl = parsed.hdl;
  if (parsed.triglycerides !== undefined) candidate.triglycerides_mg_dl = parsed.triglycerides;
  if (draft.smoker !== '') candidate.smoker = draft.smoker === 'yes';

  const checked = ArterialHealthInputSchema.safeParse(candidate);
  if (!checked.success) {
    const issuePath = checked.error.issues[0]?.path[0];
    const issueField = typeof issuePath === 'string' && issuePath in draft ? issuePath as Tool075Field : 'systolic';
    const issue = checked.error.issues[0]?.message.includes('greater than') ? 'systolic_not_above_diastolic' : 'out_of_range';
    return { state: 'INVALID', input: null, issue, issueField, completeCount };
  }

  return { state: 'FULL', input: checked.data, issue: null, issueField: null, completeCount };
}

export function toTool075UiState(state: Tool075UiState): Tool075UiState {
  return state;
}

/* ── CSV ────────────────────────────────────────────────────────────────── */

export interface Tool075CsvResult {
  calculated_at: string;
  category: string;
  mean_arterial_pressure: number;
  pulse_pressure: number;
  tc_to_hdl_ratio: number | null;
  tg_to_hdl_ratio: number | null;
  follow_up_needed: boolean;
  claims_suppressed: number;
}

const csvRow = (key: string, value: string | number | boolean | null): string => {
  const raw = value === null ? 'NOT_AVAILABLE' : String(value);
  const safe = /[",\n]/.test(raw) ? '"' + raw.replace(/"/g, '""') + '"' : raw;
  return key + ',' + safe;
};

export function buildArterialHealthCsv(input: ArterialHealthInput, result: Tool075CsvResult): string {
  const rows = [
    'field,value',
    csvRow('tool_id', 'mrx.tool.075-arterial-health-manager'),
    csvRow('record_id', 'arterial-health-reading-v1'),
    csvRow('age_years', input.age ?? null),
    csvRow('systolic_mmhg', input.systolic_mmhg),
    csvRow('diastolic_mmhg', input.diastolic_mmhg),
    csvRow('total_cholesterol_mg_dl', input.total_cholesterol_mg_dl ?? null),
    csvRow('hdl_mg_dl', input.hdl_mg_dl ?? null),
    csvRow('triglycerides_mg_dl', input.triglycerides_mg_dl ?? null),
    csvRow('smoker', input.smoker === undefined ? null : input.smoker ? 'yes' : 'no'),
    csvRow('category', result.category),
    csvRow('pulse_pressure_mmhg', result.pulse_pressure),
    csvRow('mean_arterial_pressure_mmhg', result.mean_arterial_pressure),
    csvRow('tc_to_hdl_ratio', result.tc_to_hdl_ratio),
    csvRow('tg_to_hdl_ratio', result.tg_to_hdl_ratio),
    csvRow('arterial_risk_score', 'NOT_AVAILABLE'),
    csvRow('stiffness_risk_band', 'NOT_AVAILABLE'),
    csvRow('lipid_interpretation', 'NOT_AVAILABLE'),
    csvRow('diagnosis', 'NOT_AVAILABLE'),
    csvRow('clinical_assessment', 'NOT_AVAILABLE'),
    csvRow('emergency_determination', 'NOT_AVAILABLE'),
    csvRow('confidence', 'NOT_ASSESSED'),
    csvRow('data_quality', 'not_assessed'),
    csvRow('claims_suppressed', result.claims_suppressed),
    csvRow('calculated_at', result.calculated_at),
  ];
  return rows.join(String.fromCharCode(10)) + String.fromCharCode(10);
}
