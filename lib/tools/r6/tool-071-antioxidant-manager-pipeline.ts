/**
 * Tool #071 guarded path:
 * strict input -> descriptive observation engine -> strict observation ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No antioxidant-defense score, tier, recommendation, warning, confidence,
 * storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordAntioxidantIntakeObservations } from '@/lib/tools/engines/tool-071-antioxidant-manager';
import {
  AntioxidantDescriptiveResultSchema,
  AntioxidantInputSchema,
  AntioxidantObservationSchema,
  AntioxidantOutputSchema,
  type AntioxidantDescriptiveResult,
  type AntioxidantInput,
  type AntioxidantObservation,
} from '@/lib/tools/schemas/tool-071-antioxidant-manager';

export const ANTIOXIDANT_RESULT_UNIT = 'observation';

export interface AntioxidantBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveAntioxidantResult(observation: AntioxidantObservation): AntioxidantDescriptiveResult {
  return {
    ...observation,
    antioxidant_defense_score: 'NOT_AVAILABLE',
    antioxidant_score_reason: 'NO_APPROVED_ANTIOXIDANT_MODEL',
    defense_tier: 'NOT_AVAILABLE',
    defense_tier_reason: 'NO_APPROVED_DEFENSE_TIER_MODEL',
    key_recommendations: 'NOT_AVAILABLE',
    recommendations_reason: 'NO_APPROVED_RECOMMENDATION',
    warnings: 'NOT_AVAILABLE',
    warnings_reason: 'NO_APPROVED_WARNING_RULE',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    reference_range: null,
    confidence: null,
    dataQuality: 'not_assessed',
    claims_suppressed: 15,
  };
}

const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildAntioxidantOutputFromResult(
  observation: AntioxidantObservation,
  options: AntioxidantBuildOptions,
): ToolOutput<AntioxidantDescriptiveResult> {
  const tool = requireTool('tool-071-antioxidant-manager');
  const result = toDescriptiveAntioxidantResult(observation);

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
      unit: ANTIOXIDANT_RESULT_UNIT,
      originalUnit: 'servings/day + yes/no',
      measurementMethod:
        'One user-reported numeric entry (daily fruit and vegetable servings) and four yes/no entries (CoQ10, vitamin C/E, zinc/selenium and high-oxidative-lifestyle report). Not a nutrient biomarker, laboratory test, physical examination, validated antioxidant-defense instrument, score or clinical assessment.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'FRUIT_VEG_SERVINGS', labelAr: 'حصص الفواكه والخضار اليومية المُدخلة', labelEn: 'Entered daily fruit and vegetable servings', value: observation.daily_fruit_veg_servings, severity: 'info' },
      { code: 'COQ10', labelAr: 'تناول CoQ10 المُبلَّغ عنه', labelEn: 'Reported CoQ10 use', value: yesNo(observation.takes_coq10), severity: 'info' },
      { code: 'VITAMIN_C_E', labelAr: 'تناول فيتامين C وE المُبلَّغ عنه', labelEn: 'Reported vitamin C/E use', value: yesNo(observation.takes_vitamin_c_e), severity: 'info' },
      { code: 'ZINC_SELENIUM', labelAr: 'تناول الزنك والسيلينيوم المُبلَّغ عنه', labelEn: 'Reported zinc/selenium use', value: yesNo(observation.takes_zinc_selenium), severity: 'info' },
      { code: 'HIGH_OXIDATIVE_LIFESTYLE', labelAr: 'نمط حياة مرتفع الإجهاد التأكسدي المُبلَّغ عنه', labelEn: 'Reported high-oxidative-lifestyle flag', value: yesNo(observation.high_oxidative_lifestyle), severity: 'info' },
      { code: 'ANTIOXIDANT_DEFENSE_SCORE', labelAr: 'درجة الدفاع بمضادات الأكسدة', labelEn: 'Antioxidant defense score', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'DEFENSE_TIER', labelAr: 'فئة الدفاع', labelEn: 'Defense tier', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'KEY_RECOMMENDATIONS', labelAr: 'التوصيات الرئيسية', labelEn: 'Key recommendations', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'WARNINGS', labelAr: 'التنبيهات', labelEn: 'Warnings', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_ASSESSMENT', labelAr: 'التقييم السريري', labelEn: 'Clinical assessment', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type AntioxidantRun =
  | { ok: true; output: ToolOutput<AntioxidantDescriptiveResult> }
  | { ok: false; error: unknown };

export function calculateAntioxidantOutput(
  rawInput: AntioxidantInput,
  options: AntioxidantBuildOptions,
): AntioxidantRun {
  const inputParsed = AntioxidantInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  let observation: AntioxidantObservation;
  try {
    observation = recordAntioxidantIntakeObservations(inputParsed.data);
  } catch (error) {
    return { ok: false, error };
  }

  const observationParsed = AntioxidantObservationSchema.safeParse(observation);
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  const descriptive = toDescriptiveAntioxidantResult(observationParsed.data);
  const descriptiveParsed = AntioxidantDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildAntioxidantOutputFromResult(observationParsed.data, options);
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = AntioxidantOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runAntioxidantManager = calculateAntioxidantOutput;
