/**
 * lib/tools/r6/tool-057-free-testosterone-manager-pipeline.ts
 *
 * R6.1 guarded path for Tool 057:
 *
 *   strict input contract -> pure equilibrium-binding engine ->
 *   strict full-result validation -> descriptive result contract ->
 *   canonical ToolOutput envelope.
 *
 * The engine never chooses a classification, a reference range, a confidence or a
 * recommendation. The descriptive result carries an explicit
 * clinical_assessment NOT_AVAILABLE marker and a null reference range.
 *
 * PURE MODULE — timestamps/timezone injected by the caller. No storage/network.
 */
import { createToolSchema } from '@/lib/shared/schema-contract';
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateFreeTestosterone } from '@/lib/tools/engines/tool-057-free-testosterone-manager';
import {
  FreeTestosteroneDescriptiveResultSchema,
  FreeTestosteroneInputSchema,
  FreeTestosteroneResultSchema,
  type FreeTestosteroneDescriptiveResult,
  type FreeTestosteroneInput,
  type FreeTestosteroneResult,
} from '@/lib/tools/schemas/tool-057-free-testosterone-manager';

export const freeTestosteroneInputSchema = createToolSchema(FreeTestosteroneInputSchema);

export const FREE_T_RESULT_UNIT = 'pg/mL';

export interface FreeTestosteroneBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
  source?: 'manual';
}

export function toDescriptiveResult(
  engineResult: FreeTestosteroneResult,
): FreeTestosteroneDescriptiveResult {
  return {
    total_test_ng_dl: engineResult.total_test_ng_dl,
    shbg_nmol_l: engineResult.shbg_nmol_l,
    albumin_g_dl: engineResult.albumin_g_dl,
    total_test_nmol_l: engineResult.total_test_nmol_l,
    albumin_g_l: engineResult.albumin_g_l,
    albumin_binding_capacity_nmol_l: engineResult.albumin_binding_capacity_nmol_l,
    free_t_nmol_l: engineResult.free_t_nmol_l,
    free_t_pg_ml: engineResult.free_t_pg_ml,
    free_t_pct: engineResult.free_t_pct,
    free_t_pg_ml_display: engineResult.free_t_pg_ml_display,
    free_t_pct_display: engineResult.free_t_pct_display,
    formula_id: engineResult.formula_id,
    constants_id: engineResult.constants_id,
    unit: FREE_T_RESULT_UNIT,
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_assessment_reason: 'PENDING_D_C4_D_CLIN',
    status_classification: 'NOT_AVAILABLE',
    reference_range: null,
  };
}

export function buildFreeTestosteroneOutput(
  engineResult: FreeTestosteroneResult,
  options: FreeTestosteroneBuildOptions,
): ToolOutput<FreeTestosteroneDescriptiveResult> {
  const tool = requireTool('tool-057-free-testosterone-manager');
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
      source: options.source ?? 'manual',
      recordedAt: options.recordedAt,
      timezone: options.timezone ?? 'UTC',
      unit: FREE_T_RESULT_UNIT,
      measurementMethod:
        'Calculated equilibrium-binding estimate (Vermeulen/Ho equation); not a laboratory measurement.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'FREE_T',
        labelAr: 'التستوستيرون الحر (تقدير محسوب)',
        labelEn: 'Free testosterone (calculated estimate)',
        value: `${result.free_t_pg_ml_display} pg/mL`,
        severity: 'info',
      },
      {
        code: 'FREE_PCT',
        labelAr: 'نسبة التستوستيرون الحر من الكلي',
        labelEn: 'Free / total testosterone share',
        value: `${result.free_t_pct_display}%`,
        severity: 'info',
      },
      {
        code: 'FORMULA',
        labelAr: 'المعادلة المستخدمة',
        labelEn: 'Formula used',
        value: 'vermeulen-albumin-binding',
        severity: 'info',
      },
      {
        code: 'CLINICAL_ASSESSMENT',
        labelAr: 'التقييم السريري',
        labelEn: 'Clinical assessment',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export function calculateFreeTestosteroneOutput(
  input: FreeTestosteroneInput,
  options: FreeTestosteroneBuildOptions,
): ToolOutput<FreeTestosteroneDescriptiveResult> {
  return buildFreeTestosteroneOutput(calculateFreeTestosterone(input), options);
}

export function runFreeTestosterone(
  rawInput: unknown,
  options: FreeTestosteroneBuildOptions,
):
  | { ok: true; output: ToolOutput<FreeTestosteroneDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = freeTestosteroneInputSchema.tryParse(rawInput);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const engineResult = calculateFreeTestosterone(parsed.data);
  const engineParsed = FreeTestosteroneResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = FreeTestosteroneDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildFreeTestosteroneOutput(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  return { ok: true, output };
}

export type {
  FreeTestosteroneInput,
  FreeTestosteroneResult,
  FreeTestosteroneDescriptiveResult,
};
