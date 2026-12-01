/**
 * Tool #061 guarded path:
 * strict input -> descriptive arithmetic engine -> strict result ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No diagnosis, band, prediction, DHT, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateHairLossTracker } from '@/lib/tools/engines/tool-061-hair-loss-tracker';
import {
  HairLossDescriptiveResultSchema,
  HairLossTrackerInputSchema,
  HairLossTrackerResultSchema,
  type HairLossDescriptiveResult,
  type HairLossTrackerInput,
  type HairLossTrackerResult,
} from '@/lib/tools/schemas/tool-061-hair-loss-tracker';

export const HAIR_LOSS_RESULT_UNIT = 'counts/week';

export interface HairLossBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveResult(engineResult: HairLossTrackerResult): HairLossDescriptiveResult {
  return {
    ...engineResult,
    trend_interpretation: 'NOT_AVAILABLE',
    trend_reason: 'NO_VALIDATED_HAIR_LOSS_MODEL',
    stage_interpretation: 'NOT_AVAILABLE',
    stage_reason: 'NO_APPROVED_NORWOOD_BANDING',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_DIAGNOSIS_OR_CAUSE',
    dht_analysis: 'NOT_AVAILABLE',
    dht_reason: 'NO_DHT_INPUT_OR_ASSAY',
    reference_range: null,
    claims_suppressed: 10,
  };
}

export function buildHairLossOutputFromResult(
  engineResult: HairLossTrackerResult,
  options: HairLossBuildOptions,
): ToolOutput<HairLossDescriptiveResult> {
  const tool = requireTool('tool-061-hair-loss-tracker');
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
      source: 'manual',
      recordedAt: options.recordedAt,
      timezone: options.timezone ?? 'UTC',
      unit: HAIR_LOSS_RESULT_UNIT,
      originalUnit: HAIR_LOSS_RESULT_UNIT,
      measurementMethod:
        'Self-reported weekly shed counts; descriptive arithmetic only, not a clinical or hair-density measurement.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'AVERAGE_WEEKLY_SHED',
        labelAr: 'متوسط التساقط الأسبوعي المُبلّغ عنه',
        labelEn: 'Reported average weekly shed count',
        value: String(result.average_weekly_shed),
        severity: 'info',
      },
      {
        code: 'ENTRY_COUNT',
        labelAr: 'عدد الأسابيع المُدخلة',
        labelEn: 'Entered week count',
        value: result.entry_count,
        severity: 'info',
      },
      {
        code: 'REPORTED_DIRECTION',
        labelAr: 'اتجاه الأرقام المُبلّغ عنها',
        labelEn: 'Reported numeric direction',
        value: result.reported_direction,
        severity: 'info',
      },
      {
        code: 'TREND_INTERPRETATION',
        labelAr: 'تفسير الاتجاه',
        labelEn: 'Trend interpretation',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'STAGE_INTERPRETATION',
        labelAr: 'تفسير المرحلة',
        labelEn: 'Stage interpretation',
        value: 'NOT_AVAILABLE',
        severity: 'important',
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

export function calculateHairLossOutput(
  input: HairLossTrackerInput,
  options: HairLossBuildOptions,
): ToolOutput<HairLossDescriptiveResult> {
  return buildHairLossOutputFromResult(calculateHairLossTracker(input), options);
}

export function runHairLossTracker(
  rawInput: unknown,
  options: HairLossBuildOptions,
):
  | { ok: true; output: ToolOutput<HairLossDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = HairLossTrackerInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = calculateHairLossTracker(parsed.data);
  const engineParsed = HairLossTrackerResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = HairLossDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildHairLossOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  return { ok: true, output };
}

export type { HairLossTrackerInput, HairLossTrackerResult, HairLossDescriptiveResult };
