/**
 * Tool #062 guarded path:
 * strict input -> descriptive arithmetic engine -> strict result ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No age, ceiling, band, velocity, risk, referral, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateProstatePsa } from '@/lib/tools/engines/tool-062-prostate-health-manager';
import {
  ProstateHealthDescriptiveResultSchema,
  ProstateHealthInputSchema,
  ProstateHealthOutputSchema,
  ProstateHealthResultSchema,
  type ProstateHealthDescriptiveResult,
  type ProstateHealthInput,
  type ProstateHealthResult,
} from '@/lib/tools/schemas/tool-062-prostate-health-manager';

export const PROSTATE_HEALTH_RESULT_UNIT = 'ng/mL';

export interface ProstateHealthBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveResult(
  engineResult: ProstateHealthResult,
): ProstateHealthDescriptiveResult {
  return {
    ...engineResult,
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    risk_interpretation: 'NOT_AVAILABLE',
    risk_reason: 'NO_VALIDATED_RISK_MODEL',
    screening_recommendation: 'NOT_AVAILABLE',
    screening_reason: 'NO_APPROVED_PERSONAL_SCREENING_RULE',
    velocity_interpretation: 'NOT_AVAILABLE',
    velocity_reason: 'NO_VERIFIED_INTERVAL_OR_ASSAY',
    measurement_comparability: 'NOT_ASSESSED',
    comparability_reason: 'ASSAY_AND_CLINICAL_CONTEXT_UNKNOWN',
    reference_range: null,
    claims_suppressed: 12,
  };
}

export function buildProstateHealthOutputFromResult(
  engineResult: ProstateHealthResult,
  options: ProstateHealthBuildOptions,
): ToolOutput<ProstateHealthDescriptiveResult> {
  const tool = requireTool('tool-062-prostate-health-manager');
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
      unit: PROSTATE_HEALTH_RESULT_UNIT,
      originalUnit: PROSTATE_HEALTH_RESULT_UNIT,
      measurementMethod:
        'User-entered PSA values; descriptive arithmetic only, not a clinical measurement or interpretation.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'CURRENT_PSA',
        labelAr: 'قيمة PSA الحالية المُدخلة',
        labelEn: 'Entered current PSA',
        value: String(result.current_psa_ng_ml),
        severity: 'info',
      },
      {
        code: 'PREVIOUS_PSA',
        labelAr: 'قيمة PSA السابقة المُدخلة',
        labelEn: 'Entered previous PSA',
        value: result.previous_psa_ng_ml === null ? 'NOT_PROVIDED' : String(result.previous_psa_ng_ml),
        severity: 'info',
      },
      {
        code: 'PSA_DIFFERENCE',
        labelAr: 'الفرق الحسابي بين القيمتين',
        labelEn: 'Arithmetic PSA difference',
        value: result.psa_difference === null ? 'NOT_AVAILABLE' : String(result.psa_difference),
        severity: 'info',
      },
      {
        code: 'PSA_DIRECTION',
        labelAr: 'اتجاه الفرق الحسابي',
        labelEn: 'Arithmetic difference direction',
        value: result.direction,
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
        code: 'RISK_INTERPRETATION',
        labelAr: 'تفسير الخطر',
        labelEn: 'Risk interpretation',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export function calculateProstateHealthOutput(
  input: ProstateHealthInput,
  options: ProstateHealthBuildOptions,
): ToolOutput<ProstateHealthDescriptiveResult> {
  return buildProstateHealthOutputFromResult(calculateProstatePsa(input), options);
}

export function runProstateHealthManager(
  rawInput: unknown,
  options: ProstateHealthBuildOptions,
):
  | { ok: true; output: ToolOutput<ProstateHealthDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = ProstateHealthInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = calculateProstatePsa(parsed.data);
  const engineParsed = ProstateHealthResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = ProstateHealthDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildProstateHealthOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  const outputParsed = ProstateHealthOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export type { ProstateHealthInput, ProstateHealthResult, ProstateHealthDescriptiveResult };
