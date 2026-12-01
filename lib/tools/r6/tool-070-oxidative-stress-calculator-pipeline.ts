/**
 * Tool #070 guarded path:
 * strict input -> descriptive observation engine -> strict observation ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No oxidative-stress score, burden tier, redox assessment, recommendation,
 * warning, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordOxidativeStressObservations } from '@/lib/tools/engines/tool-070-oxidative-stress-calculator';
import {
  OxidativeStressDescriptiveResultSchema,
  OxidativeStressInputSchema,
  OxidativeStressObservationSchema,
  OxidativeStressOutputSchema,
  type OxidativeStressDescriptiveResult,
  type OxidativeStressInput,
  type OxidativeStressObservation,
} from '@/lib/tools/schemas/tool-070-oxidative-stress-calculator';

export const OXIDATIVE_STRESS_RESULT_UNIT = 'observation';

export interface OxidativeStressBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveOxidativeStressResult(observation: OxidativeStressObservation): OxidativeStressDescriptiveResult {
  return {
    ...observation,
    oxidative_burden_score: 'NOT_AVAILABLE',
    oxidative_score_reason: 'NO_APPROVED_OXIDATIVE_STRESS_MODEL',
    burden_tier: 'NOT_AVAILABLE',
    burden_tier_reason: 'NO_APPROVED_BURDEN_TIER_MODEL',
    redox_balance_assessment: 'NOT_AVAILABLE',
    redox_reason: 'NO_APPROVED_REDOX_MODEL',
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

export function buildOxidativeStressOutputFromResult(
  observation: OxidativeStressObservation,
  options: OxidativeStressBuildOptions,
): ToolOutput<OxidativeStressDescriptiveResult> {
  const tool = requireTool('tool-070-oxidative-stress-calculator');
  const result = toDescriptiveOxidativeStressResult(observation);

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
      unit: OXIDATIVE_STRESS_RESULT_UNIT,
      originalUnit: 'hours + mg/week + servings/day + yes/no',
      measurementMethod:
        'Four user-reported numeric entries (sleep, hard training, androgen dose and antioxidant-rich servings) and two yes/no entries. Not a redox biomarker, laboratory test, physical examination, validated oxidative-stress instrument, score or clinical assessment.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'SLEEP_HOURS', labelAr: 'ساعات النوم المُدخلة', labelEn: 'Entered sleep hours', value: observation.sleep_hours_night, severity: 'info' },
      { code: 'HARD_TRAINING_HOURS', labelAr: 'ساعات التدريب الشاق الأسبوعية', labelEn: 'Entered hard training hours per week', value: observation.hard_training_hours_week, severity: 'info' },
      { code: 'ANDROGEN_DOSE', labelAr: 'جرعة الأندروجين الأسبوعية المُدخلة', labelEn: 'Entered weekly androgen dose', value: observation.androgen_dose_mg_week, severity: 'info' },
      { code: 'ANTIOXIDANT_SERVINGS', labelAr: 'حصص الأغذية الغنية بمضادات الأكسدة اليومية', labelEn: 'Entered antioxidant-rich servings per day', value: observation.antioxidant_rich_servings_day, severity: 'info' },
      { code: 'SMOKER_OR_VAPER', labelAr: 'التدخين أو التدخين الإلكتروني', labelEn: 'Smoking or vaping reported', value: yesNo(observation.smoker_or_vaper), severity: 'info' },
      { code: 'HIGH_SUGAR_DIET', labelAr: 'نظام عالي السكر أو فائق المعالجة', labelEn: 'High-sugar or ultraprocessed diet reported', value: yesNo(observation.high_sugar_ultraprocessed_diet), severity: 'info' },
      { code: 'OXIDATIVE_BURDEN_SCORE', labelAr: 'درجة العبء التأكسدي', labelEn: 'Oxidative burden score', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'BURDEN_TIER', labelAr: 'فئة العبء', labelEn: 'Burden tier', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'REDOX_BALANCE', labelAr: 'تقييم توازن الأكسدة والاختزال', labelEn: 'Redox balance assessment', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_ASSESSMENT', labelAr: 'التقييم السريري', labelEn: 'Clinical assessment', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'RECOMMENDATIONS', labelAr: 'التوصيات', labelEn: 'Recommendations', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_WARNINGS', labelAr: 'التنبيهات السريرية', labelEn: 'Clinical warnings', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type OxidativeStressRun =
  | { ok: true; output: ToolOutput<OxidativeStressDescriptiveResult> }
  | { ok: false; error: unknown };

export function calculateOxidativeStressOutput(
  rawInput: OxidativeStressInput,
  options: OxidativeStressBuildOptions,
): OxidativeStressRun {
  const inputParsed = OxidativeStressInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  let observation: OxidativeStressObservation;
  try {
    observation = recordOxidativeStressObservations(inputParsed.data);
  } catch (error) {
    return { ok: false, error };
  }

  const observationParsed = OxidativeStressObservationSchema.safeParse(observation);
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  const descriptive = toDescriptiveOxidativeStressResult(observationParsed.data);
  const descriptiveParsed = OxidativeStressDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildOxidativeStressOutputFromResult(observationParsed.data, options);
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = OxidativeStressOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runOxidativeStressCalculator = calculateOxidativeStressOutput;
export const runOxidativeStress = calculateOxidativeStressOutput;

export type { OxidativeStressInput, OxidativeStressObservation, OxidativeStressDescriptiveResult };
