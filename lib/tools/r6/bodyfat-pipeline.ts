/**
 * lib/tools/r6/bodyfat-pipeline.ts
 * R6 canonical envelope pipeline for the bodyfat tool (US Navy method).
 *
 * Input Contract (Zod) -> Runtime Validation -> pure engine (authoritative,
 * unmodified) called once -> strict result validation -> canonical ToolOutput
 * envelope -> structural guard.
 *
 * The engine remains authoritative; this module never recalculates body fat,
 * FFMI, or categories. It validates structure and cross-checks that the
 * envelope describes exactly what the engine produced.
 *
 * PURE MODULE — timestamps, locale and unit system are injected by the
 * caller. No database, Supabase, network, or wall-clock access.
 */
import { z } from 'zod';
import { createToolSchema } from '@/lib/shared/schema-contract';
import { buildToolOutput } from '@/lib/tools/registry';
import { isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { BodyFatInputSchema, type BodyFatInput } from '@/lib/tools/schemas/bodyfat';
import { calculateBodyFat, type BodyFatOutput } from '@/lib/tools/engines/bodyfat';

export const BODYFAT_SLUG = 'bodyfat';

/** Provenance unit for the headline result (body-fat percentage). */
export const BODYFAT_RESULT_UNIT = '%';

// Input contract + runtime validation boundary (Zod).
export const bodyfatInputSchema = createToolSchema(BodyFatInputSchema);

export type BodyfatEngineResult = BodyFatOutput;

const findingNumber = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  useGrouping: false,
});

/**
 * Structural result contract. The engine returns rounded numbers; the schema
 * checks their domains and internal coherence without recalculating.
 */
export const BodyFatR6ResultSchema = z.object({
  bodyFatPercentage: z.number().finite().min(0).max(50),
  ffmi: z.number().finite().min(0).max(60),
  normalizedFFMI: z.number().finite().min(0).max(60),
  leanBodyMassKg: z.number().finite().min(0).max(300),
  fatMassKg: z.number().finite().min(0).max(300),
  category: z.enum(['essential', 'athletic', 'fitness', 'average', 'obese']),
}).strict().superRefine((result, context) => {
  if (result.bodyFatPercentage > 0 && result.fatMassKg === 0) {
    context.addIssue({
      code: 'custom',
      message: 'BODYFAT_FAT_MASS_ZERO_WITH_POSITIVE_PERCENTAGE',
      path: ['fatMassKg'],
    });
  }
  if (result.bodyFatPercentage === 0 && result.fatMassKg > 0) {
    context.addIssue({
      code: 'custom',
      message: 'BODYFAT_ZERO_PERCENTAGE_WITH_FAT_MASS',
      path: ['bodyFatPercentage'],
    });
  }
});

export interface BodyfatBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

function formatFindingNumber(value: number): string {
  return findingNumber.format(value);
}

/** Finding severity follows the engine's own category bands. */
function severityForCategory(category: BodyFatOutput['category']): 'important' | 'monitor' | 'info' {
  switch (category) {
    case 'essential':
      // Essential fat or below is a health risk, not a target zone.
      return 'important';
    case 'athletic':
      return 'monitor';
    case 'fitness':
    case 'average':
      return 'info';
    case 'obese':
      return 'important';
  }
}

/**
 * Cross-check that the envelope's input and result describe the same
 * computation. Both masses are engine-rounded to 0.1 kg, so their sum sits
 * within 0.1 kg of the entered weight; FFMI is lean mass over height^2.
 */
function assertInputAndResultAgree(input: BodyFatInput, result: BodyfatEngineResult): void {
  const massSlack = 0.15;
  if (Math.abs(result.leanBodyMassKg + result.fatMassKg - input.weightKg) > massSlack) {
    throw new Error('Tool bodyfat input and engine result disagree; refusing to build an envelope from mismatched data.');
  }
  const hM = input.heightCm / 100;
  const expectedFfmi = result.leanBodyMassKg / (hM * hM);
  if (Math.abs(expectedFfmi - result.ffmi) > 0.15) {
    throw new Error('Tool bodyfat input and engine result disagree; refusing to build an envelope from mismatched data.');
  }
}

function buildKeyFindings(result: BodyfatEngineResult): Array<{
  code: string;
  labelAr: string;
  labelEn: string;
  value: string | number;
  severity: 'important' | 'monitor' | 'info';
}> {
  // NOTE: createToolOutput sorts findings by severity (important -> monitor
  // -> info, stable). For fitness/average results every finding is 'info', so
  // code order equals insertion order; for essential/obese the two
  // category-severity findings sort ahead of the info findings.
  const severity = severityForCategory(result.category);
  return [
    {
      code: 'RESULT_STATUS',
      labelAr: 'حالة النتيجة',
      labelEn: 'Result status',
      value: 'CALCULATED',
      severity: 'info' as const,
    },
    {
      code: 'BODY_FAT_PERCENTAGE',
      labelAr: 'نسبة الدهون',
      labelEn: 'Body-fat percentage',
      value: `${formatFindingNumber(result.bodyFatPercentage)}%`,
      severity,
    },
    {
      code: 'FFMI',
      labelAr: 'مؤشر كتلة العضلات (FFMI)',
      labelEn: 'Fat-free mass index (FFMI)',
      value: formatFindingNumber(result.ffmi),
      severity: 'info' as const,
    },
    {
      code: 'NORMALIZED_FFMI',
      labelAr: 'FFMI المعياري',
      labelEn: 'Normalized FFMI',
      value: formatFindingNumber(result.normalizedFFMI),
      severity: 'info' as const,
    },
    {
      code: 'LEAN_BODY_MASS',
      labelAr: 'الكتلة الخالية من الدهون',
      labelEn: 'Lean body mass',
      value: `${formatFindingNumber(result.leanBodyMassKg)} kg`,
      severity: 'info' as const,
    },
    {
      code: 'FAT_MASS',
      labelAr: 'كتلة الدهون',
      labelEn: 'Fat mass',
      value: `${formatFindingNumber(result.fatMassKg)} kg`,
      severity: 'info' as const,
    },
    {
      code: 'CATEGORY',
      labelAr: 'الفئة',
      labelEn: 'Category',
      value: result.category,
      severity,
    },
  ];
}

/**
 * Wrap an already-computed engine result in the canonical envelope.
 * The result object is preserved by reference; no value is recalculated.
 */
export function r6BuildBodyfatOutput(
  input: BodyFatInput,
  engineResult: BodyfatEngineResult,
  options: BodyfatBuildOptions,
): ToolOutput<BodyfatEngineResult> {
  const parsedInput = BodyFatInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error('Tool bodyfat input failed validation; an envelope cannot be built.');
  }
  const parsedResult = BodyFatR6ResultSchema.safeParse(engineResult);
  if (!parsedResult.success) {
    throw new Error('Tool bodyfat engine result failed validation; an envelope cannot be built.');
  }
  assertInputAndResultAgree(parsedInput.data, engineResult);

  return buildToolOutput(BODYFAT_SLUG, {
    calculatedAt: options.calculatedAt,
    locale: options.locale,
    unitSystem: options.unitSystem,
    snapshotType: options.snapshotType,
    result: engineResult,
    provenance: {
      source: 'manual',
      recordedAt: options.recordedAt,
      timezone: options.timezone ?? 'UTC',
      unit: BODYFAT_RESULT_UNIT,
      measurementMethod: 'US Navy circumference method (log10 of waist, neck, hip and height) computed in one pass by the pure engine; tape measurements are user-supplied and are not independently verified',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: buildKeyFindings(engineResult),
  });
}

export type BodyfatRunResult =
  | { ok: true; output: ToolOutput<BodyfatEngineResult> }
  | { ok: false; error: unknown };

/** Full pipeline: validate -> compute once -> validate result -> envelope -> guard. */
export function r6RunBodyfat(
  rawInput: unknown,
  options: BodyfatBuildOptions,
): BodyfatRunResult {
  const parsedInput = bodyfatInputSchema.tryParse(rawInput);
  if (!parsedInput.ok) {
    return { ok: false, error: parsedInput.error };
  }

  try {
    const engineResult = calculateBodyFat(parsedInput.data);
    const resultParsed = BodyFatR6ResultSchema.safeParse(engineResult);
    if (!resultParsed.success) {
      return { ok: false, error: resultParsed.error };
    }
    const output = r6BuildBodyfatOutput(parsedInput.data, resultParsed.data, options);
    if (!isToolOutput(output)) {
      return { ok: false, error: new Error('Tool bodyfat output failed the canonical envelope guard.') };
    }
    return { ok: true, output };
  } catch (error) {
    return { ok: false, error };
  }
}
