/**
 * Tool #059 guarded path:
 * strict input -> pure descriptive engine -> strict result ->
 * descriptive result -> canonical ToolOutput envelope.
 *
 * No receptor score, band, recommendation, dose, confidence or storage.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { describeReceptorContext } from '@/lib/tools/engines/tool-059-androgen-receptor-optimizer';
import {
  ReceptorContextDescriptiveResultSchema,
  ReceptorContextInputSchema,
  ReceptorContextResultSchema,
  type ReceptorContextDescriptiveResult,
  type ReceptorContextInput,
  type ReceptorContextResult,
} from '@/lib/tools/schemas/tool-059-androgen-receptor-optimizer';

export const RECEPTOR_CONTEXT_RESULT_UNIT = 'h/week';

export interface ReceptorContextBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveResult(engineResult: ReceptorContextResult): ReceptorContextDescriptiveResult {
  return {
    ...engineResult,
    receptor_activity: 'NOT_AVAILABLE',
    receptor_activity_reason: 'UNMEASURABLE_RECEPTOR_SENSITIVITY',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_assessment_reason: 'PENDING_D_C4_D_CLIN',
    reference_range: null,
  };
}

export function buildReceptorContextOutputFromResult(
  engineResult: ReceptorContextResult,
  options: ReceptorContextBuildOptions,
): ToolOutput<ReceptorContextDescriptiveResult> {
  const tool = requireTool('tool-059-androgen-receptor-optimizer');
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
      unit: RECEPTOR_CONTEXT_RESULT_UNIT,
      measurementMethod:
        'Descriptive arithmetic over self-reported context values; not a receptor or clinical measurement.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'SLEEP_DEBT',
        labelAr: 'ساعات النوم الأسبوعية تحت المرجع',
        labelEn: 'Weekly sleep hours below reference',
        value: String(result.sleep_debt_hours_per_week),
        severity: 'info',
      },
      {
        code: 'RECEPTOR_ACTIVITY',
        labelAr: 'نشاط المستقبلات',
        labelEn: 'Receptor activity',
        value: 'NOT_AVAILABLE',
        severity: 'important',
      },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export function calculateReceptorContextOutput(
  input: ReceptorContextInput,
  options: ReceptorContextBuildOptions,
): ToolOutput<ReceptorContextDescriptiveResult> {
  return buildReceptorContextOutputFromResult(describeReceptorContext(input), options);
}

export function runReceptorContext(
  rawInput: unknown,
  options: ReceptorContextBuildOptions,
):
  | { ok: true; output: ToolOutput<ReceptorContextDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = ReceptorContextInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false, error: parsed.error };

  const engineResult = describeReceptorContext(parsed.data);
  const engineParsed = ReceptorContextResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = ReceptorContextDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildReceptorContextOutputFromResult(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  return { ok: true, output };
}

export type { ReceptorContextInput, ReceptorContextResult, ReceptorContextDescriptiveResult };
