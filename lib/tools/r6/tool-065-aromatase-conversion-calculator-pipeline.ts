/**
 * Tool #065 guarded path:
 * strict input -> descriptive exposure engine -> strict result ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No E2 estimate, aromatization rate, band, inhibitor/body-fat effect,
 * recommendation, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateTestosteroneExposure } from '@/lib/tools/engines/tool-065-aromatase-conversion-calculator';
import {
  TestosteroneExposureDescriptiveResultSchema,
  TestosteroneExposureInputSchema,
  TestosteroneExposureOutputSchema,
  TestosteroneExposureResultSchema,
  type TestosteroneExposureDescriptiveResult,
  type TestosteroneExposureInput,
  type TestosteroneExposureResult,
} from '@/lib/tools/schemas/tool-065-aromatase-conversion-calculator';

export const EXPOSURE_RESULT_UNIT = 'mg/week';

export interface ExposureBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveExposureResult(engineResult: TestosteroneExposureResult): TestosteroneExposureDescriptiveResult {
  return {
    ...engineResult,
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_AROMATIZATION_MODEL',
    e2_estimate: null,
    e2_reason: 'NO_APPROVED_E2_MODEL',
    aromatization_rate: 'NOT_AVAILABLE',
    rate_reason: 'NO_APPROVED_AROMATIZATION_MODEL',
    e2_band: 'NOT_AVAILABLE',
    band_reason: 'NO_APPROVED_E2_BAND',
    ai_effect: 'NOT_AVAILABLE',
    ai_reason: 'NO_APPROVED_AI_MODEL',
    body_fat_effect: 'NOT_AVAILABLE',
    body_fat_reason: 'NO_APPROVED_BODY_FAT_MODEL',
    individual_prediction: 'NOT_AVAILABLE',
    prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL',
    recommendation: 'NOT_AVAILABLE',
    recommendation_reason: 'NO_APPROVED_RECOMMENDATION',
    reference_range: null,
    claims_suppressed: 16,
  };
}

export function buildExposureOutputFromResult(
  engineResult: TestosteroneExposureResult,
  options: ExposureBuildOptions,
): ToolOutput<TestosteroneExposureDescriptiveResult> {
  const tool = requireTool('tool-065-aromatase-conversion-calculator');
  const result = toDescriptiveExposureResult(engineResult);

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
      unit: EXPOSURE_RESULT_UNIT,
      originalUnit: EXPOSURE_RESULT_UNIT,
      measurementMethod:
        'User-entered testosterone dose and administrations per week; descriptive exposure arithmetic only, not a clinical measurement, E2 estimate or interpretation.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'DOSE_ENTERED',
        labelAr: 'الجرعة المُدخلة لكل إعطاء',
        labelEn: 'Entered dose per administration',
        value: String(result.testosterone_mg_per_dose),
        severity: 'info',
      },
      {
        code: 'FREQUENCY_ENTERED',
        labelAr: 'عدد مرات الإعطاء أسبوعياً',
        labelEn: 'Entered administrations per week',
        value: String(result.doses_per_week),
        severity: 'info',
      },
      {
        code: 'WEEKLY_EXPOSURE',
        labelAr: 'التعرض الأسبوعي الحسابي',
        labelEn: 'Arithmetic weekly exposure',
        value: String(result.weekly_testosterone_mg),
        severity: 'info',
      },
      {
        code: 'DAILY_AVERAGE',
        labelAr: 'متوسط التعرض اليومي',
        labelEn: 'Average daily exposure',
        value: String(result.daily_average_testosterone_mg),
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
        code: 'E2_ESTIMATE',
        labelAr: 'تقدير الإستراديول E2',
        labelEn: 'E2 estimate',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'AROMATIZATION_RATE',
        labelAr: 'معدل الأروماتة',
        labelEn: 'Aromatization rate',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'E2_BAND',
        labelAr: 'نطاق الإستراديول',
        labelEn: 'E2 band',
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

export function calculateExposureOutput(
  input: TestosteroneExposureInput,
  options: ExposureBuildOptions,
): ToolOutput<TestosteroneExposureDescriptiveResult> {
  return buildExposureOutputFromResult(calculateTestosteroneExposure(input), options);
}

export function runAromataseCalculator(
  rawInput: unknown,
  options: ExposureBuildOptions,
):
  | { ok: true; output: ToolOutput<TestosteroneExposureDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = TestosteroneExposureInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = calculateTestosteroneExposure(parsed.data);
  const engineParsed = TestosteroneExposureResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveExposureResult(engineParsed.data);
  const descriptiveParsed = TestosteroneExposureDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildExposureOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  const outputParsed = TestosteroneExposureOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export type { TestosteroneExposureInput, TestosteroneExposureResult, TestosteroneExposureDescriptiveResult };
