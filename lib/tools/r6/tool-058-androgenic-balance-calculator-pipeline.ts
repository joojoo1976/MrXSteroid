/**
 * lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline.ts
 *
 * R6.1 guarded path for Tool 058:
 *   strict input -> pure ratio engine -> strict result -> descriptive result ->
 *   canonical ToolOutput envelope.
 *
 * No clinical classification, no reference range, no confidence, no storage.
 */
import { createToolSchema } from '@/lib/shared/schema-contract';
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateAndrogenicBalance } from '@/lib/tools/engines/tool-058-androgenic-balance-calculator';
import {
  AndrogenicBalanceDescriptiveResultSchema,
  AndrogenicBalanceInputSchema,
  AndrogenicBalanceResultSchema,
  type AndrogenicBalanceDescriptiveResult,
  type AndrogenicBalanceInput,
  type AndrogenicBalanceResult,
} from '@/lib/tools/schemas/tool-058-androgenic-balance-calculator';

export const androgenicBalanceInputSchema = createToolSchema(AndrogenicBalanceInputSchema);

export const ANDROGENIC_BALANCE_RESULT_UNIT = '%';

export interface AndrogenicBalanceBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
  source?: 'manual';
}

export function toDescriptiveResult(
  engineResult: AndrogenicBalanceResult,
): AndrogenicBalanceDescriptiveResult {
  return {
    ...engineResult,
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_assessment_reason: 'PENDING_D_C4_D_CLIN',
    status_classification: 'NOT_AVAILABLE',
    reference_range: null,
  };
}

export function buildAndrogenicBalanceOutputFromResult(
  engineResult: AndrogenicBalanceResult,
  options: AndrogenicBalanceBuildOptions,
): ToolOutput<AndrogenicBalanceDescriptiveResult> {
  const tool = requireTool('tool-058-androgenic-balance-calculator');
  const result = toDescriptiveResult(engineResult);

  return createToolOutput({
    toolId: tool.toolId,
    toolSlug: tool.slug,
    calculatedAt: options.calculatedAt,
    locale: options.locale,
    unitSystem: options.unitSystem,
    accessTier: tool.accessTier,
    snapshotType: options.snapshotType,
    result,
    provenance: {
      source: options.source ?? 'manual',
      recordedAt: options.recordedAt,
      timezone: options.timezone ?? 'UTC',
      unit: ANDROGENIC_BALANCE_RESULT_UNIT,
      measurementMethod:
        'Calculated mass-ratio percentages (DHT/T, E2/T) from entered laboratory values; not a clinical assessment.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'DHT_T_RATIO',
        labelAr: 'نسبة DHT/T',
        labelEn: 'DHT/T ratio',
        value: `${result.dht_t_ratio_pct_display}%`,
        severity: 'info',
      },
      {
        code: 'E2_T_RATIO',
        labelAr: 'نسبة E2/T',
        labelEn: 'E2/T ratio',
        value: `${result.e2_t_ratio_pct_display}%`,
        severity: 'info',
      },
      {
        code: 'CLINICAL_ASSESSMENT',
        labelAr: 'التقييم السريري',
        labelEn: 'Clinical assessment',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export function calculateAndrogenicBalanceOutput(
  input: AndrogenicBalanceInput,
  options: AndrogenicBalanceBuildOptions,
): ToolOutput<AndrogenicBalanceDescriptiveResult> {
  return buildAndrogenicBalanceOutputFromResult(calculateAndrogenicBalance(input), options);
}

export function runAndrogenicBalance(
  rawInput: unknown,
  options: AndrogenicBalanceBuildOptions,
):
  | { ok: true; output: ToolOutput<AndrogenicBalanceDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = androgenicBalanceInputSchema.tryParse(rawInput);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const engineResult = calculateAndrogenicBalance(parsed.data);
  const engineParsed = AndrogenicBalanceResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = AndrogenicBalanceDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildAndrogenicBalanceOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  return { ok: true, output };
}

export type {
  AndrogenicBalanceInput,
  AndrogenicBalanceResult,
  AndrogenicBalanceDescriptiveResult,
};