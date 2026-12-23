/**
 * lib/tools/r6/tool-236-restaurant-macro-navigator-contract.ts
 * R6 UI-state + delivery contract for tool-236 (restaurant macro navigator).
 *
 * Mirrors the tool-014 contract shape: draft evaluation (EMPTY / PARTIAL /
 * INVALID / FULL), declared evidence sources, cross-tool links, and CSV
 * export of the canonical result. PURE — no I/O, no wall clock.
 *
 * NOTE: TOOL_236_SOURCES is intentionally empty. No claim-inventory or
 * evidence-registry entries are created here; those live behind owner gates
 * and are out of scope for this additive contract module.
 */
import type { ToolOutput } from '@/lib/tools/contracts';
import type { Tool236EngineResult } from '@/lib/tools/r6/tool-236-restaurant-macro-navigator-pipeline';

export type Tool236UiState = 'EMPTY' | 'PARTIAL' | 'INVALID' | 'FULL' | 'DEGRADED';

export type Tool236Readiness = 'READY' | 'NOT_AVAILABLE';

/** One raw draft item as typed by the operator before validation. */
export interface Tool236DraftItem {
  itemName?: string;
  restaurantName?: string;
  servings?: number;
  caloriesPerServing?: number;
  proteinGramsPerServing?: number;
  carbohydrateGramsPerServing?: number;
  fatGramsPerServing?: number;
  sourceReference?: string;
}

export interface Tool236Draft {
  items: Tool236DraftItem[];
}

export interface Tool236DraftEvaluation {
  state: Tool236UiState;
  readiness: Tool236Readiness;
  reasonAr: string;
  reasonEn: string;
  invalidFields: string[];
}

function hasValue(value: number | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Classify a draft. EMPTY = nothing entered; PARTIAL = fields missing;
 * INVALID = fields present that break hard schema bounds; FULL = every
 * field of every item present and within schema bounds.
 */
export function evaluateTool236Draft(draft: Tool236Draft): Tool236DraftEvaluation {
  const items = draft.items ?? [];
  if (items.length === 0) {
    return {
      state: 'EMPTY',
      readiness: 'NOT_AVAILABLE',
      reasonAr: 'لم تُدخل أي عناصر من قائمة المطعم بعد.',
      reasonEn: 'No restaurant menu items have been entered yet.',
      invalidFields: [],
    };
  }

  const invalidFields: string[] = [];
  const missingFields: string[] = [];

  items.forEach((item, index) => {
    const label = `items[${index}]`;
    const name = typeof item.itemName === 'string' ? item.itemName.trim() : '';
    if (name.length === 0) {
      missingFields.push(`${label}.itemName`);
    } else if (name.length > 100) {
      invalidFields.push(`${label}.itemName`);
    }
    if (item.restaurantName !== undefined && (typeof item.restaurantName !== 'string' || item.restaurantName.trim().length > 100)) {
      invalidFields.push(`${label}.restaurantName`);
    }
    if (!hasValue(item.servings)) {
      missingFields.push(`${label}.servings`);
    } else if (item.servings < 0.01 || item.servings > 50) {
      invalidFields.push(`${label}.servings`);
    }
    for (const [field, min, max] of [
      ['caloriesPerServing', 0, 5000],
      ['proteinGramsPerServing', 0, 1000],
      ['carbohydrateGramsPerServing', 0, 1000],
      ['fatGramsPerServing', 0, 500],
    ] as const) {
      const value = item[field];
      if (!hasValue(value)) {
        missingFields.push(`${label}.${field}`);
      } else if (value < min || value > max) {
        invalidFields.push(`${label}.${field}`);
      }
    }
    const source = typeof item.sourceReference === 'string' ? item.sourceReference.trim() : '';
    if (source.length === 0) {
      missingFields.push(`${label}.sourceReference`);
    } else if (source.length > 500) {
      invalidFields.push(`${label}.sourceReference`);
    }
  });

  if (invalidFields.length > 0) {
    return {
      state: 'INVALID',
      readiness: 'NOT_AVAILABLE',
      reasonAr: 'تحتوي بعض الحقول على قيم خارج النطاق المسموح ويجب تصحيحها قبل الحساب.',
      reasonEn: 'Some fields contain values outside the allowed ranges and must be corrected before calculation.',
      invalidFields,
    };
  }
  if (missingFields.length > 0) {
    return {
      state: 'PARTIAL',
      readiness: 'NOT_AVAILABLE',
      reasonAr: 'أكمل جميع حقول كل عنصر (الاسم، الكمية، القيم لكل حصة، ومصدر البيانات) قبل الحساب.',
      reasonEn: 'Complete every field of each item (name, servings, per-serving values, and data source) before calculation.',
      invalidFields: missingFields,
    };
  }
  return {
    state: 'FULL',
    readiness: 'READY',
    reasonAr: 'جميع الحقول مكتملة وضمن النطاقات المسموحة؛ جاهز للحساب.',
    reasonEn: 'All fields are complete and within allowed ranges; ready to calculate.',
    invalidFields: [],
  };
}

export interface Tool236SourceRef {
  id: string;
  titleAr: string;
  titleEn: string;
  evidenceLevel: 'E1' | 'E2' | 'E3';
}

/** Intentionally empty: no evidence-registry entries are created by this module. */
export const TOOL_236_SOURCES: Tool236SourceRef[] = [];

export interface Tool236CrossToolLink {
  targetSlug: string;
  transfer: 'manual-reentry';
  labelAr: string;
  labelEn: string;
}

/**
 * Cross-tool links that only ever transfer by manual re-entry — tool-236
 * never writes into another tool's state.
 */
export const TOOL_236_CROSS_TOOL_LINKS: Tool236CrossToolLink[] = [
  {
    targetSlug: 'tool-016-half-life-calculator',
    transfer: 'manual-reentry',
    labelAr: 'انقل الإجماليات يدويًا إلى حاسبة العمر النصفي عند التخطيط للتوقيت',
    labelEn: 'Manually re-enter totals into the half-life calculator when planning timing',
  },
  {
    targetSlug: 'tool-022-half-life-stacker',
    transfer: 'manual-reentry',
    labelAr: 'انقل سعرات كل عنصر يدويًا إلى حاسبة التراكم عند مقارنة عدة وجبات',
    labelEn: 'Manually re-enter per-item calories into the stacker when comparing several meals',
  },
];

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** CSV export of a canonical tool-236 envelope (per-item rows + totals row). */
export function buildTool236Csv(output: ToolOutput<Tool236EngineResult>): string {
  const header = [
    'item_name',
    'restaurant_name',
    'servings',
    'calories_per_serving',
    'protein_g_per_serving',
    'carb_g_per_serving',
    'fat_g_per_serving',
    'calories_total',
    'protein_g_total',
    'carb_g_total',
    'fat_g_total',
    'source_reference',
  ].join(',');
  const rows = output.result.items.map((item) => [
    item.itemName,
    item.restaurantName ?? '',
    item.servings,
    item.userProvidedPerServing.calories,
    item.userProvidedPerServing.proteinGrams,
    item.userProvidedPerServing.carbohydrateGrams,
    item.userProvidedPerServing.fatGrams,
    item.calculatedTotals.calories,
    item.calculatedTotals.proteinGrams,
    item.calculatedTotals.carbohydrateGrams,
    item.calculatedTotals.fatGrams,
    item.sourceReference,
  ].map(csvCell).join(','));
  const totalsRow = [
    'TOTALS',
    '',
    '',
    '',
    '',
    '',
    '',
    output.result.totals.calories,
    output.result.totals.proteinGrams,
    output.result.totals.carbohydrateGrams,
    output.result.totals.fatGrams,
    '',
  ].map(csvCell).join(',');
  return [header, ...rows, totalsRow].join('\n');
}
