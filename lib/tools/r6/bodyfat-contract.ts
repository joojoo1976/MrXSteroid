/**
 * lib/tools/r6/bodyfat-contract.ts
 * R6 UI-state + delivery contract for the bodyfat tool.
 *
 * Mirrors the tool-014/tool-236 contract shape: draft evaluation
 * (EMPTY / PARTIAL / INVALID / FULL), declared evidence sources,
 * cross-tool links, and CSV export of the canonical result.
 * PURE — no I/O, no wall clock.
 *
 * NOTE: BODYFAT_SOURCES stays intentionally empty. No claim-inventory or
 * evidence-registry entries are created here; those live behind owner gates
 * and are out of scope for this additive contract module.
 */
import type { ToolOutput } from '@/lib/tools/contracts';
import type { BodyfatEngineResult } from './bodyfat-pipeline';

export type BodyfatUiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';

export type BodyfatReadiness = 'READY' | 'NOT_AVAILABLE';

/** Raw draft as typed by the operator before validation; every field optional. */
export interface BodyfatDraft {
  sex?: 'male' | 'female';
  heightCm?: number;
  weightKg?: number;
  neckCm?: number;
  waistCm?: number;
  hipCm?: number;
  unitSystem?: 'metric' | 'imperial';
}

export interface BodyfatDraftEvaluation {
  fieldStates: Record<string, 'missing' | 'invalid' | 'valid'>;
  state: BodyfatUiState;
  readiness: BodyfatReadiness;
  reasonAr: string;
  reasonEn: string;
  invalidFields: string[];
}

function hasValue(value: number | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

const MEASUREMENT_FIELDS: Array<[name: string, min: number, max: number, pick: (draft: BodyfatDraft) => number | undefined]> = [
  ['heightCm', 100, 250, (draft) => draft.heightCm],
  ['weightKg', 30, 300, (draft) => draft.weightKg],
  ['neckCm', 20, 60, (draft) => draft.neckCm],
  ['waistCm', 40, 200, (draft) => draft.waistCm],
  ['hipCm', 50, 200, (draft) => draft.hipCm],
];

/**
 * Classify a draft. EMPTY = nothing entered; PARTIAL = fields missing
 * (including the female hip rule from the input schema); INVALID = fields
 * present that break hard schema bounds; FULL = every required field present
 * and within schema bounds.
 */
export function evaluateBodyfatDraft(draft: BodyfatDraft): BodyfatDraftEvaluation {
  const fieldStates: Record<string, 'missing' | 'invalid' | 'valid'> = {};
  const invalidFields: string[] = [];

  const anyValueEntered = draft.sex !== undefined
    || hasValue(draft.heightCm)
    || hasValue(draft.weightKg)
    || hasValue(draft.neckCm)
    || hasValue(draft.waistCm)
    || hasValue(draft.hipCm)
    || draft.unitSystem !== undefined;

  if (!anyValueEntered) {
    return {
      fieldStates: {
        sex: 'missing',
        heightCm: 'missing',
        weightKg: 'missing',
        neckCm: 'missing',
        waistCm: 'missing',
      },
      state: 'EMPTY',
      readiness: 'NOT_AVAILABLE',
      reasonAr: 'لم تُدخل أي قياسات بعد.',
      reasonEn: 'No measurements have been entered yet.',
      invalidFields: ['sex', 'heightCm', 'weightKg', 'neckCm', 'waistCm'],
    };
  }

  if (draft.sex === undefined) {
    fieldStates.sex = 'missing';
    invalidFields.push('sex');
  } else {
    fieldStates.sex = 'valid';
  }

  let anyInvalid = false;

  for (const [name, min, max, pick] of MEASUREMENT_FIELDS) {
    const value = pick(draft);
    // hipCm mirrors the input schema's refine: required for females only.
    const required = name !== 'hipCm' || draft.sex === 'female';
    if (!hasValue(value)) {
      fieldStates[name] = 'missing';
      if (required) {
        invalidFields.push(name);
      }
      continue;
    }
    if (value < min || value > max) {
      fieldStates[name] = 'invalid';
      invalidFields.push(name);
      anyInvalid = true;
      continue;
    }
    fieldStates[name] = 'valid';
  }

  if (anyInvalid) {
    return {
      fieldStates,
      state: 'INVALID',
      readiness: 'NOT_AVAILABLE',
      reasonAr: 'تحتوي بعض القياسات على قيم خارج النطاق المسموح ويجب تصحيحها قبل الحساب.',
      reasonEn: 'Some measurements are outside the allowed ranges and must be corrected before calculation.',
      invalidFields,
    };
  }
  if (invalidFields.length > 0) {
    return {
      fieldStates,
      state: 'PARTIAL',
      readiness: 'NOT_AVAILABLE',
      reasonAr: draft.sex === 'female'
        ? 'أدخل جميع القياسات بما في ذلك محيط الورك المطلوب للإناث قبل الحساب.'
        : 'أدخل جميع القياسات (الطول، الوزن، الرقبة، الخصر) قبل الحساب.',
      reasonEn: draft.sex === 'female'
        ? 'Enter all measurements including the hip circumference required for females before calculation.'
        : 'Enter all measurements (height, weight, neck, waist) before calculation.',
      invalidFields,
    };
  }
  return {
    fieldStates,
    state: 'FULL',
    readiness: 'READY',
    reasonAr: 'جميع القياسات مكتملة وضمن النطاقات المسموحة؛ جاهز للحساب.',
    reasonEn: 'All measurements are complete and within allowed ranges; ready to calculate.',
    invalidFields: [],
  };
}

export interface BodyfatSourceRef {
  id: string;
  titleAr: string;
  titleEn: string;
  evidenceLevel: 'E1' | 'E2' | 'E3';
}

/** Intentionally empty: no evidence-registry entries are created by this module. */
export const BODYFAT_SOURCES: BodyfatSourceRef[] = [];

export interface BodyfatCrossToolLink {
  targetSlug: string;
  transfer: 'manual-reentry';
  labelAr: string;
  labelEn: string;
}

/**
 * Cross-tool links that only ever transfer by manual re-entry — bodyfat
 * never writes into another tool's state.
 */
export const BODYFAT_CROSS_TOOL_LINKS: BodyfatCrossToolLink[] = [
  {
    targetSlug: 'tool-016-half-life-calculator',
    transfer: 'manual-reentry',
    labelAr: 'انقل نسبة الدهون والكتلة الخالية من الدهون يدويًا إلى حاسبة العمر النصفي عند التخطيط للدورة',
    labelEn: 'Manually re-enter body fat and lean mass into the half-life calculator when planning a cycle',
  },
  {
    targetSlug: 'tool-018-hpta-recovery',
    transfer: 'manual-reentry',
    labelAr: 'انقل الفئة (رياضي/لياقة) يدويًا إلى أداة استشفاء HPTA عند التخطيط للتعافي',
    labelEn: 'Manually re-enter the category into the HPTA recovery tool when planning recovery',
  },
  {
    targetSlug: 'tool-020-genetic-potential',
    transfer: 'manual-reentry',
    labelAr: 'انقل FFMI يدويًا إلى أداة الكامن الجيني لتقدير السقف العضلي',
    labelEn: 'Manually re-enter FFMI into the genetic potential tool to estimate the muscular ceiling',
  },
];

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV export of a canonical bodyfat envelope: one metric/value row each. */
export function buildBodyfatCsv(output: ToolOutput<BodyfatEngineResult>): string {
  const header = ['metric', 'value'].join(',');
  const rows = [
    ['bodyFatPercentage', output.result.bodyFatPercentage],
    ['ffmi', output.result.ffmi],
    ['normalizedFFMI', output.result.normalizedFFMI],
    ['leanBodyMassKg', output.result.leanBodyMassKg],
    ['fatMassKg', output.result.fatMassKg],
    ['category', output.result.category],
  ].map(([metric, value]) => [csvCell(String(metric)), csvCell(value as string | number)].join(','));
  return [header, ...rows].join('\n');
}
