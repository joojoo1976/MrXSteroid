/**
 * Tool #069 guarded path:
 * strict input -> descriptive observation engine -> strict observation ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No hepatic score, tier, detox burden, recommendation, warning,
 * confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordDetoxificationObservations } from '@/lib/tools/engines/tool-069-detoxification-optimizer';
import {
  DetoxificationDescriptiveResultSchema,
  DetoxificationInputSchema,
  DetoxificationObservationSchema,
  DetoxificationOutputSchema,
  type DetoxificationDescriptiveResult,
  type DetoxificationInput,
  type DetoxificationObservation,
} from '@/lib/tools/schemas/tool-069-detoxification-optimizer';

export const DETOXIFICATION_RESULT_UNIT = 'observation';

export interface DetoxificationBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveDetoxificationResult(observation: DetoxificationObservation): DetoxificationDescriptiveResult {
  return {
    ...observation,
    hepatic_support_score: 'NOT_AVAILABLE',
    hepatic_score_reason: 'NO_APPROVED_HEPATIC_SUPPORT_MODEL',
    support_tier: 'NOT_AVAILABLE',
    support_tier_reason: 'NO_APPROVED_SUPPORT_TIER_MODEL',
    detox_burden: 'NOT_AVAILABLE',
    detox_burden_reason: 'NO_APPROVED_DETOX_BURDEN_MODEL',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    recommendations: 'NOT_AVAILABLE',
    recommendations_reason: 'NO_APPROVED_RECOMMENDATION',
    clinical_warnings: 'NOT_AVAILABLE',
    warnings_reason: 'NO_APPROVED_WARNING_RULE',
    reference_range: null,
    confidence: null,
    dataQuality: 'not_assessed',
    claims_suppressed: 15,
  };
}

const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildDetoxificationOutputFromResult(
  observation: DetoxificationObservation,
  options: DetoxificationBuildOptions,
): ToolOutput<DetoxificationDescriptiveResult> {
  const tool = requireTool('tool-069-detoxification-optimizer');
  const result = toDescriptiveDetoxificationResult(observation);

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
      unit: DETOXIFICATION_RESULT_UNIT,
      originalUnit: 'liters + grams + servings + drinks + yes/no',
      measurementMethod:
        'Four user-reported numeric lifestyle entries and two yes/no entries. Not a liver function test, physical examination, validated detoxification instrument, score or clinical assessment.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'DAILY_WATER', labelAr: 'الماء اليومي المُدخل', labelEn: 'Entered daily water', value: observation.daily_water_liters, severity: 'info' },
      { code: 'DAILY_FIBER', labelAr: 'الألياف اليومية المُدخلة', labelEn: 'Entered daily fiber', value: observation.daily_fiber_grams, severity: 'info' },
      { code: 'CRUCIFEROUS_SERVINGS', labelAr: 'حصص الخضار الصليبية الأسبوعية', labelEn: 'Entered cruciferous servings per week', value: observation.cruciferous_servings_week, severity: 'info' },
      { code: 'ALCOHOL_DRINKS', labelAr: 'المشروبات الكحولية الأسبوعية', labelEn: 'Entered alcohol drinks per week', value: observation.alcohol_drinks_week, severity: 'info' },
      { code: 'NAC_SUPPORT', labelAr: 'دعم NAC أو الجلوتاثيون', labelEn: 'NAC or glutathione support reported', value: yesNo(observation.takes_nac_or_glutathione_support), severity: 'info' },
      { code: 'ORAL_COMPOUNDS', labelAr: 'مركبات فموية', labelEn: 'Oral compounds reported', value: yesNo(observation.oral_compounds_present), severity: 'info' },
      { code: 'HEPATIC_SUPPORT_SCORE', labelAr: 'درجة الدعم الكبدي', labelEn: 'Hepatic support score', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'SUPPORT_TIER', labelAr: 'فئة الدعم', labelEn: 'Support tier', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'DETOX_BURDEN', labelAr: 'عبء إزالة السموم', labelEn: 'Detox burden', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_ASSESSMENT', labelAr: 'التقييم السريري', labelEn: 'Clinical assessment', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'RECOMMENDATIONS', labelAr: 'التوصيات', labelEn: 'Recommendations', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_WARNINGS', labelAr: 'التنبيهات السريرية', labelEn: 'Clinical warnings', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type DetoxificationRun =
  | { ok: true; output: ToolOutput<DetoxificationDescriptiveResult> }
  | { ok: false; error: unknown };

export function calculateDetoxificationOutput(
  rawInput: DetoxificationInput,
  options: DetoxificationBuildOptions,
): DetoxificationRun {
  const inputParsed = DetoxificationInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  let observation: DetoxificationObservation;
  try {
    observation = recordDetoxificationObservations(inputParsed.data);
  } catch (error) {
    return { ok: false, error };
  }

  const observationParsed = DetoxificationObservationSchema.safeParse(observation);
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  const descriptive = toDescriptiveDetoxificationResult(observationParsed.data);
  const descriptiveParsed = DetoxificationDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildDetoxificationOutputFromResult(observationParsed.data, options);
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = DetoxificationOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runDetoxificationOptimizer = calculateDetoxificationOutput;
export const runDetoxification = calculateDetoxificationOutput;

export type { DetoxificationInput, DetoxificationObservation, DetoxificationDescriptiveResult };
