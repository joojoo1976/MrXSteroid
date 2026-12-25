/**
 * Tool 142 — canonical envelope pipeline.
 *
 * Input contract -> V6 arithmetic engine -> result validation ->
 * canonical ToolOutput envelope. The engine remains authoritative; this
 * module never recalculates, rounds, or reinterprets its result.
 *
 * PURE MODULE — timestamps, locale and unit system are injected by the
 * caller. No database, Supabase, network, or wall-clock access.
 */
import { z } from 'zod';
import { buildToolOutput } from '@/lib/tools/registry';
import { isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import {
  ASSAY_MASS_UNITS,
  UserAssayMassInputSchema,
  calculateUserAssayMassV6,
  type UserAssayMassInput,
  type UserAssayMassResult,
} from '@/lib/tools/engines/tool-142-compound-purity-active-yield-estimator.v6';

export const TOOL_142_SLUG = 'tool-142-compound-purity-active-yield-estimator';

const boundedResultText = (max: number) => z.string().trim().min(1).max(max);

/** Structural result contract. It validates values; it does not recalculate them. */
export const r6AssayMassResultSchema = z.object({
  resultType: z.literal('CALCULATED'),
  unit: z.enum(ASSAY_MASS_UNITS),
  centralMass: z.number().finite().nonnegative().max(1_000_000_000),
  lowerArithmeticBound: z.number().finite().nonnegative().max(1_000_000_000),
  upperArithmeticBound: z.number().finite().nonnegative().max(1_000_000_000),
  formula: z.literal('sample mass × user-entered assay fraction'),
  assayPercent: z.number().finite().min(0).max(100),
  statedUncertaintyPercentPoints: z.number().finite().min(0).max(100),
  uncertaintyDescription: boundedResultText(240),
  sourceReference: boundedResultText(500),
  methodDescription: boundedResultText(240),
  reportDate: z.string().date(),
  limitation: z.literal('USER_PROVIDED_ASSAY_NOT_VERIFIED'),
}).strict().superRefine((result, context) => {
  if (!(result.lowerArithmeticBound <= result.centralMass && result.centralMass <= result.upperArithmeticBound)) {
    context.addIssue({ code: 'custom', message: 'ASSAY_BOUNDS_DO_NOT_CONTAIN_CENTRAL', path: ['centralMass'] });
  }
  if (result.assayPercent - result.statedUncertaintyPercentPoints < 0) {
    context.addIssue({ code: 'custom', message: 'ASSAY_INTERVAL_BELOW_ZERO', path: ['statedUncertaintyPercentPoints'] });
  }
  if (result.assayPercent + result.statedUncertaintyPercentPoints > 100) {
    context.addIssue({ code: 'custom', message: 'ASSAY_INTERVAL_ABOVE_100', path: ['statedUncertaintyPercentPoints'] });
  }
});

export interface R6AssayMassBuildOptions {
  calculatedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
}

const findingNumber = new Intl.NumberFormat('en-US', {
  maximumSignificantDigits: 8,
  useGrouping: false,
});

function formatFindingNumber(value: number): string {
  return findingNumber.format(value);
}

function assertInputAndResultAgree(input: UserAssayMassInput, result: UserAssayMassResult): void {
  const agreed = input.massUnit === result.unit
    && input.assayPercent === result.assayPercent
    && input.statedUncertaintyPercentPoints === result.statedUncertaintyPercentPoints
    && input.uncertaintyDescription === result.uncertaintyDescription
    && input.sourceReference === result.sourceReference
    && input.methodDescription === result.methodDescription
    && input.reportDate === result.reportDate;
  if (!agreed) {
    throw new Error('Tool 142 input and engine result disagree; refusing to build an envelope from mismatched data.');
  }
}

function buildKeyFindings(result: UserAssayMassResult) {
  const unit = result.unit;
  return [
    {
      code: 'RESULT_STATUS',
      labelAr: 'حالة النتيجة',
      labelEn: 'Result status',
      value: result.resultType,
      severity: 'info' as const,
    },
    {
      code: 'CENTRAL_MASS',
      labelAr: 'الكتلة المركزية الحسابية',
      labelEn: 'Calculated central mass',
      value: `${formatFindingNumber(result.centralMass)} ${unit}`,
      severity: 'info' as const,
    },
    {
      code: 'ARITHMETIC_BOUNDS',
      labelAr: 'الحدان الحسابيان',
      labelEn: 'Arithmetic bounds',
      value: `${formatFindingNumber(result.lowerArithmeticBound)}–${formatFindingNumber(result.upperArithmeticBound)} ${unit}`,
      severity: 'info' as const,
    },
    {
      code: 'ASSAY_BASIS',
      labelAr: 'أساس نسبة الاختبار',
      labelEn: 'Assay basis',
      value: `${formatFindingNumber(result.assayPercent)}% ± ${formatFindingNumber(result.statedUncertaintyPercentPoints)} percentage points`,
      severity: 'info' as const,
    },
  ];
}

/**
 * Wrap an already-computed V6 result in the canonical envelope.
 * The result object is preserved by reference; no value is recalculated.
 */
export function r6BuildAssayMassOutput(
  input: UserAssayMassInput,
  engineResult: UserAssayMassResult,
  options: R6AssayMassBuildOptions,
): ToolOutput<UserAssayMassResult> {
  const parsedInput = UserAssayMassInputSchema.safeParse(input);
  if (!parsedInput.success) {
    throw new Error('Tool 142 input failed validation; an envelope cannot be built.');
  }
  const parsedResult = r6AssayMassResultSchema.safeParse(engineResult);
  if (!parsedResult.success) {
    throw new Error('Tool 142 engine result failed validation; an envelope cannot be built.');
  }
  assertInputAndResultAgree(parsedInput.data, engineResult);

  return buildToolOutput(TOOL_142_SLUG, {
    calculatedAt: options.calculatedAt,
    locale: options.locale,
    unitSystem: options.unitSystem,
    snapshotType: options.snapshotType,
    result: engineResult,
    provenance: {
      source: 'manual',
      recordedAt: `${engineResult.reportDate}T00:00:00.000Z`,
      timezone: 'UTC',
      unit: engineResult.unit,
      measurementMethod: 'Arithmetic application of the user-transcribed assay percentage and stated uncertainty to the entered sample mass; no independent assay verification',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: buildKeyFindings(engineResult),
  });
}

export type R6AssayMassRunResult =
  | { ok: true; output: ToolOutput<UserAssayMassResult> }
  | { ok: false; error: unknown };

/** Full pipeline: validate -> compute once -> validate result -> envelope -> guard. */
export function r6RunAssayMass(
  rawInput: unknown,
  options: R6AssayMassBuildOptions,
): R6AssayMassRunResult {
  const parsedInput = UserAssayMassInputSchema.safeParse(rawInput);
  if (!parsedInput.success) {
    return { ok: false, error: parsedInput.error };
  }

  try {
    const engineResult = calculateUserAssayMassV6(parsedInput.data);
    const parsedResult = r6AssayMassResultSchema.safeParse(engineResult);
    if (!parsedResult.success) {
      return { ok: false, error: parsedResult.error };
    }
    const output = r6BuildAssayMassOutput(parsedInput.data, engineResult, options);
    if (!isToolOutput(output)) {
      return { ok: false, error: new Error('Tool 142 output failed the canonical envelope guard.') };
    }
    return { ok: true, output };
  } catch (error) {
    return { ok: false, error };
  }
}
