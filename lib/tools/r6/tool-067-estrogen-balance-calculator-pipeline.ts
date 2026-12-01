/**
 * Tool #067 guarded path:
 * strict input -> descriptive two-measurement engine -> strict result ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No balance classification, optimal ratio, warning, recommendation,
 * confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordEstrogenBalanceMeasurements } from '@/lib/tools/engines/tool-067-estrogen-balance-calculator';
import {
  EstrogenBalanceDescriptiveResultSchema,
  EstrogenBalanceInputSchema,
  EstrogenBalanceOutputSchema,
  EstrogenBalanceResultSchema,
  type EstrogenBalanceDescriptiveResult,
  type EstrogenBalanceInput,
  type EstrogenBalanceResult,
} from '@/lib/tools/schemas/tool-067-estrogen-balance-calculator';

export const ESTROGEN_BALANCE_RESULT_UNIT = 'dimensionless';

export interface BalanceBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveBalanceResult(engineResult: EstrogenBalanceResult): EstrogenBalanceDescriptiveResult {
  return {
    ...engineResult,
    quotient_unit: 'dimensionless',
    balance_classification: 'NOT_AVAILABLE',
    balance_reason: 'NO_APPROVED_BALANCE_MODEL',
    optimal_ratio: null,
    optimal_ratio_reason: 'NO_APPROVED_PHYSIOLOGICAL_RATIO',
    estrogen_status: 'NOT_AVAILABLE',
    estrogen_reason: 'NO_APPROVED_ESTROGEN_STATUS',
    androgen_status: 'NOT_AVAILABLE',
    androgen_reason: 'NO_APPROVED_ANDROGEN_STATUS',
    clinical_warnings: 'NOT_AVAILABLE',
    warnings_reason: 'NO_APPROVED_WARNING_RULES',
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

export function buildBalanceOutputFromResult(
  engineResult: EstrogenBalanceResult,
  options: BalanceBuildOptions,
): ToolOutput<EstrogenBalanceDescriptiveResult> {
  const tool = requireTool('tool-067-estrogen-balance-calculator');
  const result = toDescriptiveBalanceResult(engineResult);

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
      unit: ESTROGEN_BALANCE_RESULT_UNIT,
      originalUnit: 'ng/dL + pg/mL',
      measurementMethod:
        'Two user-entered laboratory values; exact T ng/dL to pg/mL conversion and a same-unit mass-concentration quotient. Not a clinical measurement, physiological ratio, balance classification or interpretation.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'TOTAL_TESTOSTERONE',
        labelAr: 'التستوستيرون الكلي المُدخل',
        labelEn: 'Entered total testosterone',
        value: result.total_testosterone_ng_dl,
        severity: 'info',
      },
      {
        code: 'ESTRADIOL',
        labelAr: 'الإستراديول E2 المُدخل',
        labelEn: 'Entered estradiol',
        value: result.estradiol_pg_ml,
        severity: 'info',
      },
      {
        code: 'TESTOSTERONE_PG_ML',
        labelAr: 'التستوستيرون بعد التحويل',
        labelEn: 'Testosterone converted to pg/mL',
        value: result.total_testosterone_pg_ml,
        severity: 'info',
      },
      {
        code: 'SAME_UNIT_QUOTIENT',
        labelAr: 'حاصل القسمة بعد توحيد الوحدة',
        labelEn: 'Same-unit mass-concentration quotient',
        value: result.same_unit_mass_concentration_quotient,
        severity: 'info',
      },
      {
        code: 'BALANCE_CLASSIFICATION',
        labelAr: 'تصنيف التوازن',
        labelEn: 'Balance classification',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'OPTIMAL_RATIO',
        labelAr: 'النسبة المثالية',
        labelEn: 'Optimal ratio',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'CLINICAL_WARNINGS',
        labelAr: 'التحذيرات السريرية',
        labelEn: 'Clinical warnings',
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
      {
        code: 'REFERENCE_RANGE',
        labelAr: 'النطاق المرجعي',
        labelEn: 'Reference range',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export function calculateBalanceOutput(
  input: EstrogenBalanceInput,
  options: BalanceBuildOptions,
): ToolOutput<EstrogenBalanceDescriptiveResult> {
  return buildBalanceOutputFromResult(recordEstrogenBalanceMeasurements(input), options);
}

export function runEstrogenBalance(
  rawInput: unknown,
  options: BalanceBuildOptions,
):
  | { ok: true; output: ToolOutput<EstrogenBalanceDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = EstrogenBalanceInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = recordEstrogenBalanceMeasurements(parsed.data);
  const engineParsed = EstrogenBalanceResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveBalanceResult(engineParsed.data);
  const descriptiveParsed = EstrogenBalanceDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildBalanceOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  const outputParsed = EstrogenBalanceOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runEstrogenBalanceCalculator = runEstrogenBalance;

export type { EstrogenBalanceInput, EstrogenBalanceResult, EstrogenBalanceDescriptiveResult };
