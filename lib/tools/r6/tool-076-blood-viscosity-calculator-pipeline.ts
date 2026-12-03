/**
 * Tool #076 guarded path:
 * strict input -> validated observation -> deterministic descriptive engine ->
 * strict result -> canonical ToolOutput -> full output guard.
 *
 * No estimated cP, score, band, confidence, reference range, thrombotic risk,
 * diagnosis, persistence, network request or AI context.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { describeBloodRheology } from '@/lib/tools/engines/tool-076-blood-viscosity-calculator';
import {
  BV_RECORD_ID,
  BloodViscosityCanonicalOutputSchema,
  BloodViscosityInputSchema,
  BloodViscosityObservationSchema,
  BloodViscosityResultSchema,
  type BloodViscosityObservation,
  type BloodViscosityResult,
} from '@/lib/tools/schemas/tool-076-blood-viscosity-calculator';

export const BV_RESULT_UNIT = 'mixed';

export interface BloodViscosityBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toBloodViscosityResult(observation: BloodViscosityObservation): BloodViscosityResult {
  return describeBloodRheology(observation);
}

function contextValue(value: string | null): string {
  return value === null ? 'NOT_PROVIDED' : value;
}

export function buildBloodViscosityOutputFromResult(
  observation: BloodViscosityObservation,
  options: BloodViscosityBuildOptions,
): ToolOutput<BloodViscosityResult> {
  const tool = requireTool('tool-076-blood-viscosity-calculator');
  const result = toBloodViscosityResult(observation);
  const measured = result.measured_viscosity;
  const measuredText = measured
    ? measured.value + ' ' + measured.unit + ' (' + measured.specimen + ')'
    : 'NOT_PROVIDED';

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
      unit: BV_RESULT_UNIT,
      originalUnit: 'percent + g/dL + user-reported viscosity',
      measurementMethod:
        'One user-entered hematocrit value, optional total protein, optional self-reported hydration and androgen context, and an optional directly measured viscosity with specimen and measurement context. The record echoes observations only. It does not estimate viscosity, score risk, assign a band, interpret a clinical result or recommend care.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'HEMATOCRIT', labelAr: 'الهيماتوكريت المُدخل', labelEn: 'Entered hematocrit', value: result.hematocrit_pct, severity: 'info' },
      { code: 'TOTAL_PROTEIN', labelAr: 'البروتين الكلي المُدخل', labelEn: 'Entered total protein', value: result.total_protein_g_dl === null ? 'NOT_PROVIDED' : result.total_protein_g_dl, severity: 'info' },
      { code: 'HYDRATION_CONTEXT', labelAr: 'سياق الترطيب (تقرير ذاتي)', labelEn: 'Hydration context (self-report)', value: contextValue(result.hydration_status), severity: 'info' },
      { code: 'ANDROGEN_CONTEXT', labelAr: 'التعرض للأندروجين (تقرير ذاتي)', labelEn: 'Androgen exposure (self-report)', value: contextValue(result.androgen_exposure), severity: 'info' },
      { code: 'MEASURED_VISCOSITY', labelAr: 'لزوجة مقاسة مباشرة', labelEn: 'Directly measured viscosity', value: measuredText, severity: 'info' },
      { code: 'MEASUREMENT_PROVENANCE', labelAr: 'اكتمال سياق القياس', labelEn: 'Measurement context completeness', value: measured ? measured.provenance_status : 'NO_MEASUREMENT', severity: 'info' },
      { code: 'VISCOSITY_ESTIMATE', labelAr: 'تقدير اللزوجة', labelEn: 'Viscosity estimate', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'THROMBOTIC_RISK', labelAr: 'خطر التخثر', labelEn: 'Thrombotic risk', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_ASSESSMENT', labelAr: 'التقييم السريري', labelEn: 'Clinical assessment', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type BloodViscosityRun =
  | { ok: true; output: ToolOutput<BloodViscosityResult> }
  | { ok: false; error: unknown };

export function calculateBloodViscosityOutput(
  rawInput: unknown,
  options: BloodViscosityBuildOptions,
): BloodViscosityRun {
  const inputParsed = BloodViscosityInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  const observationParsed = BloodViscosityObservationSchema.safeParse({
    ...inputParsed.data,
    record_id: BV_RECORD_ID,
  });
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  let result: BloodViscosityResult;
  try {
    result = toBloodViscosityResult(observationParsed.data);
  } catch (error) {
    return { ok: false, error };
  }

  const resultParsed = BloodViscosityResultSchema.safeParse(result);
  if (!resultParsed.success) return { ok: false, error: resultParsed.error };

  let output: ToolOutput<BloodViscosityResult>;
  try {
    output = buildBloodViscosityOutputFromResult(observationParsed.data, options);
  } catch (error) {
    return { ok: false, error };
  }
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = BloodViscosityCanonicalOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output: output as ToolOutput<BloodViscosityResult> };
}

export const runBloodViscosityCalculator = calculateBloodViscosityOutput;
