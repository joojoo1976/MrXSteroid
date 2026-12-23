/**
 * lib/tools/r6/tool-236-restaurant-macro-navigator-pipeline.ts
 * R6 canonical envelope pipeline for tool-236 (restaurant macro navigator).
 *
 * Input Contract (Zod) -> Runtime Validation -> V7 engine (authoritative,
 * unmodified) -> strict result validation -> canonical ToolOutput envelope
 * -> structural guard.
 *
 * The engine remains authoritative; this module never recalculates, rounds,
 * or reinterprets its result. It only validates structure and cross-checks
 * that the envelope describes exactly what the engine produced.
 *
 * PURE MODULE — timestamps, locale and unit system are injected by the
 * caller. No database, Supabase, network, or wall-clock access.
 */
import { z } from 'zod';
import { createToolSchema } from '@/lib/shared/schema-contract';
import { buildToolOutput } from '@/lib/tools/registry';
import { isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import {
  RestaurantMacroInputV7Schema,
  type RestaurantMacroInputV7,
} from '@/lib/tools/schemas/tool-236-restaurant-macro-navigator.v7';
import { calculateRestaurantLabelTotals } from '@/lib/tools/engines/tool-236-restaurant-macro.v7';

export const TOOL_236_SLUG = 'tool-236-restaurant-macro-navigator';

/** Primary provenance unit: the headline result is the calorie total. */
export const TOOL_236_RESULT_UNIT = 'kcal';

// Input contract + runtime validation boundary (Zod).
export const restaurantMacroInputSchema = createToolSchema(RestaurantMacroInputV7Schema);

export type Tool236EngineResult = ReturnType<typeof calculateRestaurantLabelTotals>;

const boundedResultText = (max: number) => z.string().trim().min(1).max(max);

const calculatedTotalsSchema = z.object({
  calories: z.number().finite().min(0).max(250_000),
  proteinGrams: z.number().finite().min(0).max(50_000),
  carbohydrateGrams: z.number().finite().min(0).max(50_000),
  fatGrams: z.number().finite().min(0).max(25_000),
}).strict();

/**
 * Structural result contract. It validates values and internal coherence
 * (totals vs per-item totals); it does not recalculate the engine result.
 */
export const RestaurantMacroR6ResultSchema = z.object({
  status: z.literal('CALCULATED'),
  resultType: z.literal('CALCULATED'),
  inputClassification: z.literal('USER_PROVIDED'),
  items: z.array(z.object({
    itemName: boundedResultText(100),
    restaurantName: z.string().trim().max(100).nullable(),
    servings: z.number().finite().min(0.01).max(50),
    sourceReference: boundedResultText(500),
    userProvidedPerServing: z.object({
      calories: z.number().finite().min(0).max(5000),
      proteinGrams: z.number().finite().min(0).max(1000),
      carbohydrateGrams: z.number().finite().min(0).max(1000),
      fatGrams: z.number().finite().min(0).max(500),
    }).strict(),
    calculatedTotals: calculatedTotalsSchema,
    labelCaloriesMinusMacroEnergyPerServing: z.number().finite().min(-5000).max(5000),
  }).strict()).min(1).max(12),
  totals: z.object({
    calories: z.number().finite().min(0).max(3_000_000),
    proteinGrams: z.number().finite().min(0).max(600_000),
    carbohydrateGrams: z.number().finite().min(0).max(600_000),
    fatGrams: z.number().finite().min(0).max(300_000),
  }).strict(),
  limitations: z.array(boundedResultText(300)).length(3),
}).strict().superRefine((result, context) => {
  const sum = (selector: (item: Tool236EngineResult['items'][number]) => number): number =>
    result.items.reduce((total, item) => total + selector(item), 0);
  const pairs: Array<[
    field: 'calories' | 'proteinGrams' | 'carbohydrateGrams' | 'fatGrams',
    itemSum: number,
    declaredTotal: number,
  ]> = [
    ['calories', sum((item) => item.calculatedTotals.calories), result.totals.calories],
    ['proteinGrams', sum((item) => item.calculatedTotals.proteinGrams), result.totals.proteinGrams],
    ['carbohydrateGrams', sum((item) => item.calculatedTotals.carbohydrateGrams), result.totals.carbohydrateGrams],
    ['fatGrams', sum((item) => item.calculatedTotals.fatGrams), result.totals.fatGrams],
  ];
  for (const [field, itemSum, declaredTotal] of pairs) {
    // Per-item values are rounded to 2 decimals before summing; a tiny
    // floating-point slack is expected. Anything larger is engine drift.
    if (Math.abs(itemSum - declaredTotal) > 0.02) {
      context.addIssue({
        code: 'custom',
        message: `TOOL_236_TOTALS_MISMATCH_${field.toUpperCase()}`,
        path: ['totals', field],
      });
    }
  }
});

export interface Tool236BuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

const findingNumber = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2,
  useGrouping: false,
});

function formatFindingNumber(value: number): string {
  return findingNumber.format(value);
}

function assertInputAndResultAgree(input: RestaurantMacroInputV7, result: Tool236EngineResult): void {
  const agreed = input.items.length === result.items.length
    && input.items.every((item, index) => {
      const resultItem = result.items[index];
      if (!resultItem) return false;
      return item.itemName === resultItem.itemName
        && (item.restaurantName || null) === resultItem.restaurantName
        && item.servings === resultItem.servings
        && item.sourceReference === resultItem.sourceReference
        && item.caloriesPerServing === resultItem.userProvidedPerServing.calories
        && item.proteinGramsPerServing === resultItem.userProvidedPerServing.proteinGrams
        && item.carbohydrateGramsPerServing === resultItem.userProvidedPerServing.carbohydrateGrams
        && item.fatGramsPerServing === resultItem.userProvidedPerServing.fatGrams;
    });
  if (!agreed) {
    throw new Error('Tool 236 input and engine result disagree; refusing to build an envelope from mismatched data.');
  }
}

function buildKeyFindings(result: Tool236EngineResult) {
  return [
    {
      code: 'RESULT_STATUS',
      labelAr: 'حالة النتيجة',
      labelEn: 'Result status',
      value: result.status,
      severity: 'info' as const,
    },
    {
      code: 'ITEM_COUNT',
      labelAr: 'عدد العناصر المُدخلة',
      labelEn: 'Entered item count',
      value: result.items.length,
      severity: 'info' as const,
    },
    {
      code: 'TOTAL_CALORIES',
      labelAr: 'إجمالي السعرات (حسب الملصق)',
      labelEn: 'Label calorie total',
      value: `${formatFindingNumber(result.totals.calories)} kcal`,
      severity: 'info' as const,
    },
    {
      code: 'TOTAL_PROTEIN',
      labelAr: 'إجمالي البروتين',
      labelEn: 'Protein total',
      value: `${formatFindingNumber(result.totals.proteinGrams)} g`,
      severity: 'info' as const,
    },
    {
      code: 'TOTAL_CARBOHYDRATE',
      labelAr: 'إجمالي الكربوهيدرات',
      labelEn: 'Carbohydrate total',
      value: `${formatFindingNumber(result.totals.carbohydrateGrams)} g`,
      severity: 'info' as const,
    },
    {
      code: 'TOTAL_FAT',
      labelAr: 'إجمالي الدهون',
      labelEn: 'Fat total',
      value: `${formatFindingNumber(result.totals.fatGrams)} g`,
      severity: 'info' as const,
    },
    {
      code: 'INPUT_CLASSIFICATION',
      labelAr: 'تصنيف المدخلات',
      labelEn: 'Input classification',
      value: result.inputClassification,
      severity: 'info' as const,
    },
  ];
}

/**
 * Wrap an already-computed V7 result in the canonical envelope.
 * The result object is preserved by reference; no value is recalculated.
 */
export function r6BuildTool236Output(
  input: RestaurantMacroInputV7,
  engineResult: Tool236EngineResult,
  options: Tool236BuildOptions,
): ToolOutput<Tool236EngineResult> {
  const parsedInput = RestaurantMacroInputV7Schema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error('Tool 236 input failed validation; an envelope cannot be built.');
  }
  const parsedResult = RestaurantMacroR6ResultSchema.safeParse(engineResult);
  if (!parsedResult.success) {
    throw new Error('Tool 236 engine result failed validation; an envelope cannot be built.');
  }
  assertInputAndResultAgree(parsedInput.data, engineResult);

  return buildToolOutput(TOOL_236_SLUG, {
    calculatedAt: options.calculatedAt,
    locale: options.locale,
    unitSystem: options.unitSystem,
    snapshotType: options.snapshotType,
    result: engineResult,
    provenance: {
      source: 'manual',
      recordedAt: options.recordedAt,
      timezone: options.timezone ?? 'UTC',
      unit: TOOL_236_RESULT_UNIT,
      measurementMethod: 'User-transcribed restaurant label values (per serving) multiplied once by the entered number of servings and summed across items; label data and source references are not independently verified',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: buildKeyFindings(engineResult),
  });
}

export type Tool236RunResult =
  | { ok: true; output: ToolOutput<Tool236EngineResult> }
  | { ok: false; error: unknown };

/** Full pipeline: validate -> compute once -> validate result -> envelope -> guard. */
export function r6RunTool236(
  rawInput: unknown,
  options: Tool236BuildOptions,
): Tool236RunResult {
  const parsedInput = restaurantMacroInputSchema.tryParse(rawInput);
  if (!parsedInput.ok) {
    return { ok: false, error: parsedInput.error };
  }

  try {
    const engineResult = calculateRestaurantLabelTotals(parsedInput.data);
    const resultParsed = RestaurantMacroR6ResultSchema.safeParse(engineResult);
    if (!resultParsed.success) {
      return { ok: false, error: resultParsed.error };
    }
    const output = r6BuildTool236Output(parsedInput.data, resultParsed.data, options);
    if (!isToolOutput(output)) {
      return { ok: false, error: new Error('Tool 236 output failed the canonical envelope guard.') };
    }
    return { ok: true, output };
  } catch (error) {
    return { ok: false, error };
  }
}
