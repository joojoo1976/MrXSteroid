/**
 * lib/tools/r6/tool-056-mini-pct-calculator-pipeline.ts
 *
 * R6.1 guarded path for Tool 056.
 *
 *   strict input contract -> deterministic calendar engine ->
 *   strict full-result validation -> descriptive result contract ->
 *   canonical ToolOutput envelope.
 *
 * The engine never chooses a washout, a PCT start, a PCT duration or a band.
 * The descriptive result contains dates and day counts only, plus an explicit
 * clinical_assessment NOT_AVAILABLE marker.
 *
 * PURE MODULE — timestamps/timezone injected by the caller. No storage/network.
 */
import { createToolSchema } from '@/lib/shared/schema-contract';
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { calculateMiniPctTimeline } from '@/lib/tools/engines/tool-056-mini-pct-calculator';
import {
  MiniPctDescriptiveResultSchema,
  MiniPctInputSchema,
  MiniPctResultSchema,
  type MiniPctDescriptiveResult,
  type MiniPctInput,
  type MiniPctResult,
} from '@/lib/tools/schemas/tool-056-mini-pct-calculator';

export const miniPctInputSchema = createToolSchema(MiniPctInputSchema);

export const MINI_PCT_RESULT_UNIT = 'days';

export interface MiniPctBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
  source?: 'manual';
}

export function toDescriptiveResult(engineResult: MiniPctResult): MiniPctDescriptiveResult {
  return {
    last_dose_date: engineResult.last_dose_date,
    stated_interval_days: engineResult.stated_interval_days,
    stated_duration_days: engineResult.stated_duration_days,
    interval_end_date: engineResult.interval_end_date,
    duration_end_date: engineResult.duration_end_date,
    total_days: engineResult.total_days,
    unit: 'days',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_assessment_reason: 'PENDING_D_C4_D_CLIN',
  };
}

export function buildMiniPctOutput(
  engineResult: MiniPctResult,
  options: MiniPctBuildOptions,
): ToolOutput<MiniPctDescriptiveResult> {
  const tool = requireTool('tool-056-mini-pct-calculator');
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
      unit: MINI_PCT_RESULT_UNIT,
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      {
        code: 'INTERVAL_END_DATE',
        labelAr: 'تاريخ نهاية الفترة المذكورة',
        labelEn: 'Stated interval end date',
        value: engineResult.interval_end_date,
        severity: 'info',
      },
      {
        code: 'DURATION_END_DATE',
        labelAr: 'تاريخ نهاية المدة المذكورة',
        labelEn: 'Stated duration end date',
        value: engineResult.duration_end_date,
        severity: 'info',
      },
      {
        code: 'TOTAL_DAYS',
        labelAr: 'إجمالي الأيام',
        labelEn: 'Total days',
        value: engineResult.total_days,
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

export function calculateMiniPctOutput(
  input: MiniPctInput,
  options: MiniPctBuildOptions,
): ToolOutput<MiniPctDescriptiveResult> {
  return buildMiniPctOutput(calculateMiniPctTimeline(input), options);
}

export function runMiniPct(
  rawInput: unknown,
  options: MiniPctBuildOptions,
):
  | { ok: true; output: ToolOutput<MiniPctDescriptiveResult> }
  | { ok: false; error: unknown } {
  const parsed = miniPctInputSchema.tryParse(rawInput);
  if (!parsed.ok) return { ok: false, error: parsed.error };

  const engineResult = calculateMiniPctTimeline(parsed.data);
  const engineParsed = MiniPctResultSchema.safeParse(engineResult);
  if (!engineParsed.success) return { ok: false, error: engineParsed.error };

  const descriptive = toDescriptiveResult(engineParsed.data);
  const descriptiveParsed = MiniPctDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildMiniPctOutput(engineParsed.data, options);
  if (!isToolOutput(output)) {
    return { ok: false, error: new Error('produced envelope failed contract guard') };
  }
  return { ok: true, output };
}

export type { MiniPctInput, MiniPctDescriptiveResult, MiniPctResult };
