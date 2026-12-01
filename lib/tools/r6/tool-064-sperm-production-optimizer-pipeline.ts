/**
 * Tool #064 guarded path:
 * strict input -> descriptive duration engine -> strict result ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No recovery score, fertility model, spermatogenesis stage, HCG/age/sleep/
 * training effect, recommendation, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateSpermTimeline } from '@/lib/tools/engines/tool-064-sperm-production-optimizer';
import {
  SpermTimelineDescriptiveResultSchema,
  SpermTimelineInputSchema,
  SpermTimelineOutputSchema,
  SpermTimelineResultSchema,
  type SpermTimelineDescriptiveResult,
  type SpermTimelineInput,
  type SpermTimelineResult,
} from '@/lib/tools/schemas/tool-064-sperm-production-optimizer';

export const SPERM_TIMELINE_RESULT_UNIT = 'months';

export interface SpermTimelineBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveResult(engineResult: SpermTimelineResult): SpermTimelineDescriptiveResult {
  return {
    ...engineResult,
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_SPERM_PRODUCTION_MODEL',
    recovery_score: null,
    recovery_reason: 'NO_APPROVED_RECOVERY_MODEL',
    fertility_status: 'NOT_AVAILABLE',
    fertility_reason: 'NO_APPROVED_FERTILITY_MODEL',
    spermatogenesis_stage: 'NOT_AVAILABLE',
    stage_reason: 'NO_APPROVED_SPERMATOGENESIS_MODEL',
    hcg_effect: 'NOT_AVAILABLE',
    hcg_reason: 'NO_APPROVED_HCG_MODEL',
    age_effect: 'NOT_AVAILABLE',
    age_reason: 'NO_APPROVED_AGE_MODEL',
    sleep_effect: 'NOT_AVAILABLE',
    sleep_reason: 'NO_APPROVED_SLEEP_MODEL',
    training_effect: 'NOT_AVAILABLE',
    training_reason: 'NO_APPROVED_TRAINING_MODEL',
    individual_prediction: 'NOT_AVAILABLE',
    prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL',
    recommendation: 'NOT_AVAILABLE',
    recommendation_reason: 'NO_APPROVED_RECOMMENDATION',
    reference_range: null,
    claims_suppressed: 16,
  };
}

export function buildSpermTimelineOutputFromResult(
  engineResult: SpermTimelineResult,
  options: SpermTimelineBuildOptions,
): ToolOutput<SpermTimelineDescriptiveResult> {
  const tool = requireTool('tool-064-sperm-production-optimizer');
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
      unit: SPERM_TIMELINE_RESULT_UNIT,
      originalUnit: SPERM_TIMELINE_RESULT_UNIT,
      measurementMethod:
        'User-entered months since the last cycle; descriptive duration arithmetic only, not a clinical measurement or interpretation.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'MONTHS_ENTERED',
        labelAr: 'الأشهر المُدخلة منذ آخر دورة',
        labelEn: 'Entered months since last cycle',
        value: String(result.months_since_last_cycle),
        severity: 'info',
      },
      {
        code: 'CYCLE_WEEKS',
        labelAr: 'التحويل الحسابي إلى أسابيع',
        labelEn: 'Arithmetic week conversion',
        value: String(result.cycle_weeks),
        severity: 'info',
      },
      {
        code: 'COMPLETED_BLOCKS',
        labelAr: 'كتل الاثني عشر أسبوعاً المكتملة',
        labelEn: 'Completed twelve-week blocks',
        value: String(result.completed_12_week_blocks),
        severity: 'info',
      },
      {
        code: 'SLEEP_CONTEXT',
        labelAr: 'سياق النوم المُبلّغ عنه ذاتياً',
        labelEn: 'Self-reported sleep context',
        value: result.sleep_context_status,
        severity: 'info',
      },
      {
        code: 'CLINICAL_ASSESSMENT',
        labelAr: 'التقييم السريري',
        labelEn: 'Clinical assessment',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'RECOVERY_SCORE',
        labelAr: 'درجة التعافي',
        labelEn: 'Recovery score',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'FERTILITY_STATUS',
        labelAr: 'حالة الخصوبة',
        labelEn: 'Fertility status',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'SPERMATOGENESIS_STAGE',
        labelAr: 'مرحلة إنتاج الحيوانات المنوية',
        labelEn: 'Spermatogenesis stage',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'RECOMMENDATION',
        labelAr: 'التوصية',
        labelEn: 'Recommendation',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export function calculateSpermOutput(
  input: SpermTimelineInput,
  options: SpermTimelineBuildOptions,
): ToolOutput<SpermTimelineDescriptiveResult> {
  return buildSpermTimelineOutputFromResult(calculateSpermTimeline(input), options);
}

export function runSpermOptimizer(
  rawInput: unknown,
  options: SpermTimelineBuildOptions,
):
  | { ok: true; output: ToolOutput<SpermTimelineDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = SpermTimelineInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = calculateSpermTimeline(parsed.data);
  const engineParsed = SpermTimelineResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = SpermTimelineDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildSpermTimelineOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  const outputParsed = SpermTimelineOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const buildSpermProductionOutput = buildSpermTimelineOutputFromResult;
export type { SpermTimelineInput, SpermTimelineResult, SpermTimelineDescriptiveResult };
