/**
 * Tool #076 — Blood Viscosity Calculator
 * UI contract: strict draft, explicit EMPTY/PARTIAL/INVALID/FULL/DEGRADED
 * states, local CSV only. No storage, network, dashboard or AI.
 */
import {
  BV_ANDROGEN_EXPOSURES,
  BV_HCT_MAX,
  BV_HCT_MIN,
  BV_HYDRATION_STATUSES,
  BV_MEASURED_VISCOSITY_MAX,
  BV_MEASURED_VISCOSITY_MIN,
  BV_SHEAR_RATE_MAX,
  BV_SHEAR_RATE_MIN,
  BV_SPECIMENS,
  BV_TEMPERATURE_MAX,
  BV_TEMPERATURE_MIN,
  BV_TOTAL_PROTEIN_MAX,
  BV_TOTAL_PROTEIN_MIN,
  BV_UNITS,
  BloodViscosityInputSchema,
  type BloodViscosityAndrogen,
  type BloodViscosityHydration,
  type BloodViscosityInput,
  type BloodViscosityResult,
  type BloodViscositySpecimen,
  type BloodViscosityUnit,
} from '../schemas/tool-076-blood-viscosity-calculator';

export const TOOL_076_CSV_FILENAME = 'tool-076-blood-rheology-record.csv';
export const TOOL_076_TOTAL_FIELDS = 12;

export interface Tool076Draft {
  hematocrit: string;
  totalProtein: string;
  hydration: '' | BloodViscosityHydration;
  androgen: '' | BloodViscosityAndrogen;
  measuredValue: string;
  measuredUnit: '' | BloodViscosityUnit;
  specimen: '' | BloodViscositySpecimen;
  shear: string;
  method: string;
  temperature: string;
  measuredOn: string;
  source: string;
}

export const TOOL_076_EMPTY_DRAFT: Tool076Draft = {
  hematocrit: '',
  totalProtein: '',
  hydration: '',
  androgen: '',
  measuredValue: '',
  measuredUnit: '',
  specimen: '',
  shear: '',
  method: '',
  temperature: '',
  measuredOn: '',
  source: '',
};

export type Tool076Field = keyof Tool076Draft;
export type Tool076IssueCode =
  | 'invalid_number'
  | 'out_of_range'
  | 'incomplete_measurement'
  | 'invalid_date'
  | 'schema_mismatch';

export interface Tool076Issue {
  field: Tool076Field;
  code: Tool076IssueCode;
}

export interface Tool076Evaluation {
  state: 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';
  input: BloodViscosityInput | null;
  issues: Tool076Issue[];
  completeCount: number;
  totalCount: number;
}

export const TOOL_076_NUMBER_FIELDS = [
  { field: 'hematocrit', labelKey: 'field_hematocrit', helpKey: 'help_hematocrit', unitKey: 'unit_percent', min: BV_HCT_MIN, max: BV_HCT_MAX, maxLength: 5 },
  { field: 'totalProtein', labelKey: 'field_total_protein', helpKey: 'help_total_protein', unitKey: 'unit_g_dl', min: BV_TOTAL_PROTEIN_MIN, max: BV_TOTAL_PROTEIN_MAX, maxLength: 5, optional: true },
  { field: 'measuredValue', labelKey: 'field_measured_value', helpKey: 'help_measured_value', unitKey: 'unit_viscosity', min: BV_MEASURED_VISCOSITY_MIN, max: BV_MEASURED_VISCOSITY_MAX, maxLength: 6, optional: true },
  { field: 'shear', labelKey: 'field_shear', helpKey: 'help_shear', unitKey: 'unit_shear', min: BV_SHEAR_RATE_MIN, max: BV_SHEAR_RATE_MAX, maxLength: 7, optional: true },
  { field: 'temperature', labelKey: 'field_temperature', helpKey: 'help_temperature', unitKey: 'unit_celsius', min: BV_TEMPERATURE_MIN, max: BV_TEMPERATURE_MAX, maxLength: 4, optional: true },
] as const;

export const TOOL_076_FIELD_CONTRACT = TOOL_076_NUMBER_FIELDS;

const FIELD_BY_ZOD: Record<string, Tool076Field> = {
  hematocrit_pct: 'hematocrit',
  total_protein_g_dl: 'totalProtein',
  hydration_status: 'hydration',
  androgen_exposure: 'androgen',
  measured_viscosity: 'measuredValue',
  'measured_viscosity.value': 'measuredValue',
  'measured_viscosity.unit': 'measuredUnit',
  'measured_viscosity.specimen': 'specimen',
  'measured_viscosity.shear_rate_s': 'shear',
  'measured_viscosity.method': 'method',
  'measured_viscosity.temperature_c': 'temperature',
  'measured_viscosity.measured_on': 'measuredOn',
  'measured_viscosity.source': 'source',
};

const ARABIC_DIGITS = /[٠-٩]/g;
const EASTERN_DIGITS = /[۰-۹]/g;

function normalizeDigits(value: string): string {
  return value
    .replace(ARABIC_DIGITS, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(EASTERN_DIGITS, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٫,]/g, '.');
}

export function parseTool076Number(raw: string): number | null {
  const normalized = normalizeDigits(raw.trim());
  if (normalized === '') return null;
  if (!/^\d{1,7}(?:\.\d{1,3})?$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}

function fieldForPath(path: PropertyKey[]): Tool076Field {
  const joined = path.map(String).join('.');
  return FIELD_BY_ZOD[joined] ?? FIELD_BY_ZOD[String(path[0])] ?? 'measuredValue';
}

function parseNumberField(
  raw: string,
  field: Tool076Field,
  min: number,
  max: number,
  optional: boolean,
  issues: Tool076Issue[],
): number | undefined {
  if (raw.trim() === '') {
    if (optional) return undefined;
    issues.push({ field, code: 'invalid_number' });
    return undefined;
  }
  const value = parseTool076Number(raw);
  if (value === null || Number.isNaN(value) || !Number.isFinite(value)) {
    issues.push({ field, code: 'invalid_number' });
    return undefined;
  }
  if (value < min || value > max) {
    issues.push({ field, code: 'out_of_range' });
    return undefined;
  }
  return value;
}

function firstMissingMeasurementField(draft: Tool076Draft): Tool076Field {
  if (draft.measuredValue.trim() === '') return 'measuredValue';
  if (draft.measuredUnit === '') return 'measuredUnit';
  return 'specimen';
}

export function evaluateBloodRheologyDraft(draft: Tool076Draft): Tool076Evaluation {
  const values = Object.values(draft).map((value) => value.trim());
  const completeCount = values.filter((value) => value !== '').length;
  const totalCount = TOOL_076_TOTAL_FIELDS;

  if (completeCount === 0) {
    return { state: 'EMPTY', input: null, issues: [], completeCount, totalCount };
  }

  const issues: Tool076Issue[] = [];
  const hematocrit = parseNumberField(draft.hematocrit, 'hematocrit', BV_HCT_MIN, BV_HCT_MAX, true, issues);
  const totalProtein = parseNumberField(draft.totalProtein, 'totalProtein', BV_TOTAL_PROTEIN_MIN, BV_TOTAL_PROTEIN_MAX, true, issues);
  const measuredValue = parseNumberField(draft.measuredValue, 'measuredValue', BV_MEASURED_VISCOSITY_MIN, BV_MEASURED_VISCOSITY_MAX, true, issues);
  const shear = parseNumberField(draft.shear, 'shear', BV_SHEAR_RATE_MIN, BV_SHEAR_RATE_MAX, true, issues);
  const temperature = parseNumberField(draft.temperature, 'temperature', BV_TEMPERATURE_MIN, BV_TEMPERATURE_MAX, true, issues);

  if (draft.method.trim().length > 120) issues.push({ field: 'method', code: 'schema_mismatch' });
  if (draft.source.trim().length > 120) issues.push({ field: 'source', code: 'schema_mismatch' });

  if (draft.measuredOn.trim() !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(draft.measuredOn.trim())) {
    issues.push({ field: 'measuredOn', code: 'invalid_date' });
  }

  const measurementAny = [
    draft.measuredValue,
    draft.measuredUnit,
    draft.specimen,
    draft.shear,
    draft.method,
    draft.temperature,
    draft.measuredOn,
    draft.source,
  ].some((value) => value.trim() !== '');
  const measurementMinimal = draft.measuredValue.trim() !== ''
    && draft.measuredUnit !== ''
    && draft.specimen !== '';

  if (measurementAny && !measurementMinimal) {
    issues.push({ field: firstMissingMeasurementField(draft), code: 'incomplete_measurement' });
  }

  if (issues.length > 0) {
    return { state: 'INVALID', input: null, issues, completeCount, totalCount };
  }

  if (hematocrit === undefined) {
    return { state: 'PARTIAL', input: null, issues: [], completeCount, totalCount };
  }

  const candidate: BloodViscosityInput = {
    hematocrit_pct: hematocrit,
    ...(totalProtein !== undefined ? { total_protein_g_dl: totalProtein } : {}),
    ...(draft.hydration !== '' ? { hydration_status: draft.hydration } : {}),
    ...(draft.androgen !== '' ? { androgen_exposure: draft.androgen } : {}),
    ...(measurementMinimal
      ? {
          measured_viscosity: {
            value: measuredValue as number,
            unit: draft.measuredUnit as BloodViscosityUnit,
            specimen: draft.specimen as BloodViscositySpecimen,
            ...(shear !== undefined ? { shear_rate_s: shear } : {}),
            ...(draft.method.trim() !== '' ? { method: draft.method.trim() } : {}),
            ...(temperature !== undefined ? { temperature_c: temperature } : {}),
            ...(draft.measuredOn.trim() !== '' ? { measured_on: draft.measuredOn.trim() } : {}),
            ...(draft.source.trim() !== '' ? { source: draft.source.trim() } : {}),
          },
        }
      : {}),
  };

  const parsed = BloodViscosityInputSchema.safeParse(candidate);
  if (!parsed.success) {
    const schemaIssues = parsed.error.issues.map((issue) => ({
      field: fieldForPath(issue.path),
      code: issue.code === 'too_small' || issue.code === 'too_big' ? 'out_of_range' as const : 'schema_mismatch' as const,
    }));
    return { state: 'INVALID', input: null, issues: schemaIssues, completeCount, totalCount };
  }

  const measured = parsed.data.measured_viscosity;
  const requiresShear = measured?.specimen === 'whole_blood';
  const incompleteContext = Boolean(
    measured
      && (!measured.method
        || measured.temperature_c === undefined
        || !measured.measured_on
        || !measured.source
        || (requiresShear && measured.shear_rate_s === undefined)),
  );

  return {
    state: incompleteContext ? 'DEGRADED' : 'FULL',
    input: parsed.data,
    issues: [],
    completeCount,
    totalCount,
  };
}

export interface Tool076Claim {
  id: string;
  claim: string;
  source: null;
  publisher: null;
  reviewedOn: null;
  evidenceLevel: 'E0';
  status: 'PENDING_SPECIALIST_APPROVAL';
  suppressed: true;
}

const claim = (id: string, text: string): Tool076Claim => ({
  id,
  claim: text,
  source: null,
  publisher: null,
  reviewedOn: null,
  evidenceLevel: 'E0',
  status: 'PENDING_SPECIALIST_APPROVAL',
  suppressed: true,
});

export const TOOL_076_CLAIMS: readonly Tool076Claim[] = [
  claim('C-076-01', 'Blood viscosity can be estimated in cP from hematocrit alone.'),
  claim('C-076-02', 'The equation 1.45 × exp(0.0225 × HCT) is a validated whole-blood viscosity model.'),
  claim('C-076-03', 'Total protein above 7.5 g/dL raises whole-blood viscosity by 0.4 cP per g/dL.'),
  claim('C-076-04', 'Self-reported dehydration raises whole-blood viscosity by 0.5 cP.'),
  claim('C-076-05', 'A relative 0–100 viscosity score represents an individual risk level.'),
  claim('C-076-06', 'Normal, borderline, significantly elevated and critical viscosity bands are clinically valid.'),
  claim('C-076-07', 'A fixed 3.5–4.5 cP reference range applies to all whole-blood measurements.'),
  claim('C-076-08', 'Androgen use with HCT ≥ 50 causes a thrombotic strain that can be inferred by this tool.'),
  claim('C-076-09', 'The tool can identify hyperviscosity syndrome or a thrombotic emergency.'),
  claim('C-076-10', 'A confidence value of 0.8 or 0.7 is a calibrated measure of this record’s accuracy.'),
];

export const TOOL_076_CROSS_TOOL_LINKS = [
  { targetSlug: 'tool-075-arterial-health-manager', labelKey: 'cross_075_label', reasonKey: 'cross_075_reason' },
  { targetSlug: 'tool-077-nitric-oxide-optimizer', labelKey: 'cross_077_label', reasonKey: 'cross_077_reason' },
  { targetSlug: 'tool-078-endothelial-health-manager', labelKey: 'cross_078_label', reasonKey: 'cross_078_reason' },
] as const;

export const TOOL_076_INPUT_OPTIONS = {
  hydration: BV_HYDRATION_STATUSES,
  androgen: BV_ANDROGEN_EXPOSURES,
  specimens: BV_SPECIMENS,
  units: BV_UNITS,
} as const;

function csvCell(value: string | number | null): string {
  const text = value === null ? '' : String(value);
  return '"' + text.replaceAll('"', '""') + '"';
}

export function buildBloodViscosityCsv(
  input: BloodViscosityInput,
  result: BloodViscosityResult,
  calculatedAt: string,
): string {
  const measured = result.measured_viscosity;
  const rows: Array<[string, string | number | null]> = [
    ['tool_id', 'mrx.tool.076-blood-viscosity-calculator'],
    ['record_id', result.record_id],
    ['calculated_at', calculatedAt],
    ['hematocrit_pct', input.hematocrit_pct],
    ['total_protein_g_dl', input.total_protein_g_dl ?? null],
    ['hydration_status', result.hydration_status],
    ['androgen_exposure', result.androgen_exposure],
    ['measured_viscosity_value', measured?.value ?? null],
    ['measured_viscosity_unit', measured?.unit ?? null],
    ['specimen', measured?.specimen ?? null],
    ['shear_rate_s', measured?.shear_rate_s ?? null],
    ['method', measured?.method ?? null],
    ['temperature_c', measured?.temperature_c ?? null],
    ['measured_on', measured?.measured_on ?? null],
    ['measurement_source', measured?.source ?? null],
    ['measurement_provenance', measured?.provenance_status ?? 'NO_MEASUREMENT'],
    ['estimated_viscosity_cp', 'NOT_AVAILABLE'],
    ['relative_viscosity_score', 'NOT_AVAILABLE'],
    ['viscosity_band', 'NOT_AVAILABLE'],
    ['thrombotic_risk', 'NOT_AVAILABLE'],
    ['clinical_assessment', result.clinical_assessment],
    ['reference_range', 'NOT_AVAILABLE'],
    ['confidence', 'NOT_AVAILABLE'],
    ['data_quality', result.dataQuality],
    ['claims_suppressed', result.claims_suppressed],
  ];
  return [['field', 'value'].map(csvCell).join(','), ...rows.map((row) => row.map(csvCell).join(','))].join('\n') + '\n';
}
