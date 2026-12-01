/**
 * Tool #060 guarded path:
 * strict input -> pure ratio engine -> strict result ->
 * descriptive result -> canonical ToolOutput envelope.
 *
 * No conversion estimate, band, drug effect, dose, confidence or storage.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateDhtRatio } from '@/lib/tools/engines/tool-060-5-alpha-conversion-calculator';
import {
  DhtRatioDescriptiveResultSchema,
  DhtRatioInputSchema,
  DhtRatioResultSchema,
  type DhtRatioDescriptiveResult,
  type DhtRatioInput,
  type DhtRatioResult,
} from '@/lib/tools/schemas/tool-060-5-alpha-conversion-calculator';

export const DHT_RATIO_RESULT_UNIT = '%';

export interface DhtRatioBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveResult(engineResult: DhtRatioResult): DhtRatioDescriptiveResult {
  return {
    ...engineResult,
    conversion_fraction: 'NOT_AVAILABLE',
    conversion_reason: 'NO_VALIDATED_IN_VIVO_CONVERSION_MODEL',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_assessment_reason: 'PENDING_D_C4_D_CLIN',
    reference_range: null,
  };
}

export function buildDhtRatioOutputFromResult(
  engineResult: DhtRatioResult,
  options: DhtRatioBuildOptions,
): ToolOutput<DhtRatioDescriptiveResult> {
  const tool = requireTool('tool-060-5-alpha-conversion-calculator');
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
      unit: DHT_RATIO_RESULT_UNIT,
      originalUnit: 'ng/dL',
      measurementMethod:
        'Arithmetic percentage ratio of two measured concentrations; not a conversion, enzyme-activity or clinical measurement.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'DHT_TESTOSTERONE_RATIO',
        labelAr: 'نسبة DHT إلى التستوستيرون المقاسة',
        labelEn: 'Measured DHT-to-testosterone ratio',
        value: String(result.dht_testosterone_ratio_pct) + '%',
        severity: 'info',
      },
      {
        code: 'CONVERSION_FRACTION',
        labelAr: 'جزء التحويل داخل الجسم',
        labelEn: 'In-vivo conversion fraction',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
      {
        code: 'ASSAY_COMPARABILITY',
        labelAr: 'قابلية مقارنة طريقة القياس',
        labelEn: 'Assay comparability',
        value: result.comparability_status,
        severity: result.comparability_status === 'ESTABLISHED' ? 'info' : 'monitor',
      },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export function calculateDhtRatioOutput(
  input: DhtRatioInput,
  options: DhtRatioBuildOptions,
): ToolOutput<DhtRatioDescriptiveResult> {
  return buildDhtRatioOutputFromResult(calculateDhtRatio(input), options);
}

export function runDhtRatio(
  rawInput: unknown,
  options: DhtRatioBuildOptions,
):
  | { ok: true; output: ToolOutput<DhtRatioDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = DhtRatioInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = calculateDhtRatio(parsed.data);
  const engineParsed = DhtRatioResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = DhtRatioDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildDhtRatioOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  return { ok: true, output };
}

export type { DhtRatioInput, DhtRatioResult, DhtRatioDescriptiveResult };
