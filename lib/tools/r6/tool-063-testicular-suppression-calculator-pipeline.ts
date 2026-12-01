/**
 * Tool #063 guarded path:
 * strict input -> descriptive duration engine -> strict result ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No suppression percentage, recovery model, tier interpretation, age rule,
 * PCT recommendation, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateSuppressionTimeline } from '@/lib/tools/engines/tool-063-testicular-suppression-calculator';
import {
  SuppressionDescriptiveResultSchema,
  SuppressionInputSchema,
  SuppressionOutputSchema,
  SuppressionResultSchema,
  type SuppressionDescriptiveResult,
  type SuppressionInput,
  type SuppressionResult,
} from '@/lib/tools/schemas/tool-063-testicular-suppression-calculator';

export const SUPPRESSION_RESULT_UNIT = 'weeks';

export interface SuppressionBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveResult(
  engineResult: SuppressionResult,
): SuppressionDescriptiveResult {
  return {
    ...engineResult,
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_SUPPRESSION_MODEL',
    suppression_depth_pct: null,
    suppression_depth_reason: 'NO_APPROVED_SUPPRESSION_MODEL',
    recovery_months: null,
    recovery_reason: 'NO_APPROVED_RECOVERY_MODEL',
    tier_interpretation: 'NOT_AVAILABLE',
    tier_reason: 'SELF_REPORTED_LABEL_NOT_CLINICALLY_VALIDATED',
    individual_prediction: 'NOT_AVAILABLE',
    prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL',
    pct_recommendation: 'NOT_AVAILABLE',
    pct_reason: 'NO_APPROVED_PCT_PROTOCOL',
    reference_range: null,
    claims_suppressed: 14,
  };
}

export function buildSuppressionOutputFromResult(
  engineResult: SuppressionResult,
  options: SuppressionBuildOptions,
): ToolOutput<SuppressionDescriptiveResult> {
  const tool = requireTool('tool-063-testicular-suppression-calculator');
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
      unit: SUPPRESSION_RESULT_UNIT,
      originalUnit: SUPPRESSION_RESULT_UNIT,
      measurementMethod:
        'User-entered cycle duration; descriptive duration arithmetic only, not a clinical measurement or interpretation.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'WEEKS_ENTERED',
        labelAr: 'مدة الدورة المُدخلة بالأسابيع',
        labelEn: 'Entered cycle weeks',
        value: String(result.weeks_on_cycle),
        severity: 'info',
      },
      {
        code: 'CYCLE_MONTHS',
        labelAr: 'التحويل الحسابي إلى أشهر',
        labelEn: 'Arithmetic month conversion',
        value: String(result.cycle_months),
        severity: 'info',
      },
      {
        code: 'COMPLETED_BLOCKS',
        labelAr: 'كتل الثمانية أسابيع المكتملة',
        labelEn: 'Completed eight-week blocks',
        value: String(result.completed_8_week_blocks),
        severity: 'info',
      },
      {
        code: 'LABEL_STATUS',
        labelAr: 'حالة التصنيف المُبلّغ عنه ذاتياً',
        labelEn: 'Self-reported label status',
        value: result.label_status,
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
        code: 'SUPPRESSION_DEPTH',
        labelAr: 'عمق القمع',
        labelEn: 'Suppression depth',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'RECOVERY_ESTIMATE',
        labelAr: 'تقدير التعافي',
        labelEn: 'Recovery estimate',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'PCT_RECOMMENDATION',
        labelAr: 'توصية PCT',
        labelEn: 'PCT recommendation',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export function calculateSuppressionOutput(
  input: SuppressionInput,
  options: SuppressionBuildOptions,
): ToolOutput<SuppressionDescriptiveResult> {
  return buildSuppressionOutputFromResult(calculateSuppressionTimeline(input), options);
}

export function runSuppressionCalculator(
  rawInput: unknown,
  options: SuppressionBuildOptions,
):
  | { ok: true; output: ToolOutput<SuppressionDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = SuppressionInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = calculateSuppressionTimeline(parsed.data);
  const engineParsed = SuppressionResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = SuppressionDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildSuppressionOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  const outputParsed = SuppressionOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export type { SuppressionInput, SuppressionResult, SuppressionDescriptiveResult };
