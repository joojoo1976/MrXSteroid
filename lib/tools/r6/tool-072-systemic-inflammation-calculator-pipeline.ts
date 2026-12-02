/**
 * Tool #072 guarded path:
 * strict input -> descriptive observation engine -> strict observation ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No inflammation score, risk band, hs-CRP interpretation, recommendation,
 * warning, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordSystemicInflammationObservations } from '@/lib/tools/engines/tool-072-systemic-inflammation-calculator';
import {
  SYSTEMIC_INFLAMMATION_CLAIMS_SUPPRESSED,
  SystemicInflammationDescriptiveResultSchema,
  SystemicInflammationInputSchema,
  SystemicInflammationObservationSchema,
  SystemicInflammationOutputSchema,
  type SystemicInflammationDescriptiveResult,
  type SystemicInflammationInput,
  type SystemicInflammationObservation,
} from '@/lib/tools/schemas/tool-072-systemic-inflammation-calculator';

export const SYSTEMIC_INFLAMMATION_RESULT_UNIT = 'observation';

export interface SystemicInflammationBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveSystemicInflammationResult(
  observation: SystemicInflammationObservation,
): SystemicInflammationDescriptiveResult {
  return {
    ...observation,
    inflammation_risk_score: 'NOT_AVAILABLE',
    inflammation_score_reason: 'NO_APPROVED_INFLAMMATION_MODEL',
    risk_band: 'NOT_AVAILABLE',
    risk_band_reason: 'NO_APPROVED_RISK_BAND_MODEL',
    crp_context: 'NOT_AVAILABLE',
    crp_context_reason: 'NO_APPROVED_CRP_CONTEXT_MODEL',
    key_recommendations: 'NOT_AVAILABLE',
    recommendations_reason: 'NO_APPROVED_RECOMMENDATION',
    warnings: 'NOT_AVAILABLE',
    warnings_reason: 'NO_APPROVED_WARNING_RULE',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    reference_range: null,
    confidence: null,
    dataQuality: 'not_assessed',
    claims_suppressed: SYSTEMIC_INFLAMMATION_CLAIMS_SUPPRESSED,
  };
}

const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildSystemicInflammationOutputFromResult(
  observation: SystemicInflammationObservation,
  options: SystemicInflammationBuildOptions,
): ToolOutput<SystemicInflammationDescriptiveResult> {
  const tool = requireTool('tool-072-systemic-inflammation-calculator');
  const result = toDescriptiveSystemicInflammationResult(observation);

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
      unit: SYSTEMIC_INFLAMMATION_RESULT_UNIT,
      originalUnit: 'mg/L + cm + hours/night + yes/no',
      measurementMethod:
        'One optional user-reported hs-CRP laboratory value, one self-reported waist circumference, one self-reported usual sleep duration and two yes/no reports (smoking/heavy alcohol and chronic joint pain). Not a validated inflammation instrument, examination, reference range, score or clinical assessment.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'HS_CRP', labelAr: 'قيمة hs-CRP المُدخلة', labelEn: 'Entered hs-CRP value', value: observation.hs_crp_mg_l === null ? 'NOT_PROVIDED' : observation.hs_crp_mg_l, severity: 'info' },
      { code: 'WAIST_CIRCUMFERENCE', labelAr: 'محيط الخصر المُبلَّغ عنه', labelEn: 'Reported waist circumference', value: observation.waist_circumference_cm, severity: 'info' },
      { code: 'SLEEP_HOURS', labelAr: 'ساعات النوم المُبلَّغ عنها', labelEn: 'Reported sleep hours', value: observation.sleep_hours_per_night, severity: 'info' },
      { code: 'SMOKER_OR_HEAVY_ALCOHOL', labelAr: 'التدخين أو الكحول الثقيل المُبلَّغ عنه', labelEn: 'Reported smoking or heavy alcohol', value: yesNo(observation.smoker_or_heavy_alcohol), severity: 'info' },
      { code: 'CHRONIC_JOINT_PAIN', labelAr: 'ألم المفاصل المزمن المُبلَّغ عنه', labelEn: 'Reported chronic joint pain', value: yesNo(observation.chronic_joint_pain), severity: 'info' },
      { code: 'INFLAMMATION_RISK_SCORE', labelAr: 'درجة خطر الالتهاب', labelEn: 'Inflammation risk score', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'RISK_BAND', labelAr: 'فئة الخطر', labelEn: 'Risk band', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CRP_CONTEXT', labelAr: 'سياق hs-CRP', labelEn: 'hs-CRP context', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'WARNINGS', labelAr: 'التنبيهات', labelEn: 'Warnings', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_ASSESSMENT', labelAr: 'التقييم السريري', labelEn: 'Clinical assessment', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type SystemicInflammationRun =
  | { ok: true; output: ToolOutput<SystemicInflammationDescriptiveResult> }
  | { ok: false; error: unknown };

export function calculateSystemicInflammationOutput(
  rawInput: SystemicInflammationInput,
  options: SystemicInflammationBuildOptions,
): SystemicInflammationRun {
  const inputParsed = SystemicInflammationInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  let observation: SystemicInflammationObservation;
  try {
    observation = recordSystemicInflammationObservations(inputParsed.data);
  } catch (error) {
    return { ok: false, error };
  }

  const observationParsed = SystemicInflammationObservationSchema.safeParse(observation);
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  const descriptive = toDescriptiveSystemicInflammationResult(observationParsed.data);
  const descriptiveParsed = SystemicInflammationDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  let output: ToolOutput<SystemicInflammationDescriptiveResult>;
  try {
    output = buildSystemicInflammationOutputFromResult(observationParsed.data, options);
  } catch (error) {
    return { ok: false, error };
  }
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = SystemicInflammationOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runSystemicInflammationCalculator = calculateSystemicInflammationOutput;
