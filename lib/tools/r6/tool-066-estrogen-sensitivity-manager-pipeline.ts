/**
 * Tool #066 guarded path:
 * strict input -> descriptive symptom-domain engine -> strict result ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No sensitivity pattern, score, E2 interpretation, band, recommendation,
 * confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordEstrogenSymptoms } from '@/lib/tools/engines/tool-066-estrogen-sensitivity-manager';
import {
  EstrogenSensitivityDescriptiveResultSchema,
  EstrogenSensitivityInputSchema,
  EstrogenSensitivityOutputSchema,
  EstrogenSensitivityResultSchema,
  type EstrogenSensitivityDescriptiveResult,
  type EstrogenSensitivityInput,
  type EstrogenSensitivityResult,
} from '@/lib/tools/schemas/tool-066-estrogen-sensitivity-manager';

export const SENSITIVITY_RESULT_UNIT = 'domains';

export interface SensitivityBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveSensitivityResult(engineResult: EstrogenSensitivityResult): EstrogenSensitivityDescriptiveResult {
  return {
    ...engineResult,
    sensitivity_pattern: 'NOT_AVAILABLE',
    pattern_reason: 'NO_APPROVED_SENSITIVITY_MODEL',
    sensitivity_score: null,
    score_reason: 'NO_APPROVED_SENSITIVITY_SCORE',
    e2_interpretation: 'NOT_AVAILABLE',
    e2_reason: 'NO_APPROVED_E2_INTERPRETATION',
    e2_band: 'NOT_AVAILABLE',
    band_reason: 'NO_APPROVED_E2_BAND',
    estrogen_status: 'NOT_AVAILABLE',
    status_reason: 'NO_APPROVED_ESTROGEN_STATUS',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    individual_prediction: 'NOT_AVAILABLE',
    prediction_reason: 'NO_APPROVED_INDIVIDUAL_MODEL',
    recommendation: 'NOT_AVAILABLE',
    recommendation_reason: 'NO_APPROVED_RECOMMENDATION',
    reference_range: null,
    confidence: null,
    dataQuality: 'not_assessed',
    claims_suppressed: 17,
  };
}

export function buildSensitivityOutputFromResult(
  engineResult: EstrogenSensitivityResult,
  options: SensitivityBuildOptions,
): ToolOutput<EstrogenSensitivityDescriptiveResult> {
  const tool = requireTool('tool-066-estrogen-sensitivity-manager');
  const result = toDescriptiveSensitivityResult(engineResult);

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
      unit: SENSITIVITY_RESULT_UNIT,
      originalUnit: SENSITIVITY_RESULT_UNIT,
      measurementMethod:
        'User-entered symptom domains and optional E2 context; descriptive domain count only, not a clinical measurement, sensitivity classification, score or interpretation.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'E2_CONTEXT',
        labelAr: 'سياق E2 المُدخل',
        labelEn: 'Entered E2 context',
        value: result.e2_level_pg_ml === null ? 'NOT_RECORDED' : String(result.e2_level_pg_ml),
        severity: 'info',
      },
      {
        code: 'WATER_RETENTION',
        labelAr: 'درجة احتباس الماء',
        labelEn: 'Water-retention score',
        value: String(result.water_retention_score),
        severity: 'info',
      },
      {
        code: 'NIPPLE_SENSITIVITY',
        labelAr: 'حساسية الحلمة',
        labelEn: 'Nipple sensitivity',
        value: result.nipple_sensitivity ? 'yes' : 'no',
        severity: 'info',
      },
      {
        code: 'MOOD_LABILITY',
        labelAr: 'درجة تقلب المزاج',
        labelEn: 'Mood-lability score',
        value: String(result.mood_lability_score),
        severity: 'info',
      },
      {
        code: 'LIBIDO_IMPACT',
        labelAr: 'تأثر الرغبة الجنسية',
        labelEn: 'Libido impact',
        value: result.libido_impact,
        severity: 'info',
      },
      {
        code: 'DOMAINS_REPORTED',
        labelAr: 'المجالات المُبلّغ عنها',
        labelEn: 'Symptom domains reported',
        value: String(result.symptom_domains_reported),
        severity: 'info',
      },
      {
        code: 'SENSITIVITY_PATTERN',
        labelAr: 'نمط حساسية الإستروجين',
        labelEn: 'Estrogen-sensitivity pattern',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'E2_INTERPRETATION',
        labelAr: 'تفسير E2',
        labelEn: 'E2 interpretation',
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

export function calculateSensitivityOutput(
  input: EstrogenSensitivityInput,
  options: SensitivityBuildOptions,
): ToolOutput<EstrogenSensitivityDescriptiveResult> {
  return buildSensitivityOutputFromResult(recordEstrogenSymptoms(input), options);
}

export function runEstrogenSensitivity(
  rawInput: unknown,
  options: SensitivityBuildOptions,
):
  | { ok: true; output: ToolOutput<EstrogenSensitivityDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = EstrogenSensitivityInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = recordEstrogenSymptoms(parsed.data);
  const engineParsed = EstrogenSensitivityResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveSensitivityResult(engineParsed.data);
  const descriptiveParsed = EstrogenSensitivityDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildSensitivityOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  const outputParsed = EstrogenSensitivityOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runEstrogenSensitivityManager = runEstrogenSensitivity;

export type { EstrogenSensitivityInput, EstrogenSensitivityResult, EstrogenSensitivityDescriptiveResult };
