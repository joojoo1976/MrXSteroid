/**
 * Tool #073 guarded path:
 * strict input -> descriptive observation engine -> strict observation ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No immunity score, resilience band, vitamin D interpretation, priority,
 * warning, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordImmuneObservations } from '@/lib/tools/engines/tool-073-immune-system-optimizer';
import {
  IMMUNE_CLAIMS_SUPPRESSED,
  ImmuneSystemDescriptiveResultSchema,
  ImmuneSystemInputSchema,
  ImmuneSystemObservationSchema,
  ImmuneSystemOutputSchema,
  type ImmuneSystemDescriptiveResult,
  type ImmuneSystemInput,
  type ImmuneSystemObservation,
} from '@/lib/tools/schemas/tool-073-immune-system-optimizer';

export const IMMUNE_RESULT_UNIT = 'observation';

export interface ImmuneSystemBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveImmuneResult(
  observation: ImmuneSystemObservation,
): ImmuneSystemDescriptiveResult {
  return {
    ...observation,
    immune_resilience_score: 'NOT_AVAILABLE',
    score_reason: 'NO_APPROVED_IMMUNITY_MODEL',
    resilience_band: 'NOT_AVAILABLE',
    band_reason: 'NO_APPROVED_RESILIENCE_BAND_MODEL',
    vitamin_d_context: 'NOT_AVAILABLE',
    vitamin_d_context_reason: 'NO_APPROVED_VITAMIN_D_MODEL',
    targeted_priorities: 'NOT_AVAILABLE',
    priorities_reason: 'NO_APPROVED_PRIORITY_RULE',
    warnings: 'NOT_AVAILABLE',
    warnings_reason: 'NO_APPROVED_WARNING_RULE',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    reference_range: null,
    confidence: null,
    dataQuality: 'not_assessed',
    claims_suppressed: IMMUNE_CLAIMS_SUPPRESSED,
  };
}

const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildImmuneSystemOutputFromResult(
  observation: ImmuneSystemObservation,
  options: ImmuneSystemBuildOptions,
): ToolOutput<ImmuneSystemDescriptiveResult> {
  const tool = requireTool('tool-073-immune-system-optimizer');
  const result = toDescriptiveImmuneResult(observation);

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
      unit: IMMUNE_RESULT_UNIT,
      originalUnit: 'ng/mL + hours/night + level + yes/no',
      measurementMethod:
        'One optional user-reported serum 25(OH)D value, one self-reported average sleep duration, one self-selected training-load category and two yes/no reports (recurrent upper respiratory infections in the preceding six months and regular zinc/vitamin C intake). Not a validated immunity instrument, examination, reference range, score or clinical assessment.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'VITAMIN_D', labelAr: 'قيمة 25(OH)D المُدخلة', labelEn: 'Entered 25(OH)D value', value: observation.vitamin_d_ng_ml === null ? 'NOT_PROVIDED' : observation.vitamin_d_ng_ml, severity: 'info' },
      { code: 'SLEEP_HOURS', labelAr: 'متوسط ساعات النوم المُبلَّغ عنه', labelEn: 'Reported average sleep hours', value: observation.sleep_hours_average, severity: 'info' },
      { code: 'TRAINING_STRAIN', labelAr: 'فئة إجهاد التدريب المختارة', labelEn: 'Selected training strain level', value: observation.training_strain_level, severity: 'info' },
      { code: 'RECURRENT_INFECTIONS', labelAr: 'تكرار عدوى الجهاز التنفسي المُبلَّغ عنه', labelEn: 'Reported recurrent respiratory infections', value: yesNo(observation.recurrent_upper_respiratory_infections), severity: 'info' },
      { code: 'ZINC_VITAMIN_C', labelAr: 'تناول الزنك أو فيتامين C المُبلَّغ عنه', labelEn: 'Reported zinc or vitamin C intake', value: yesNo(observation.takes_zinc_vitamin_c), severity: 'info' },
      { code: 'IMMUNE_RESILIENCE_SCORE', labelAr: 'درجة المرونة المناعية', labelEn: 'Immune resilience score', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'RESILIENCE_BAND', labelAr: 'فئة المرونة المناعية', labelEn: 'Resilience band', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'VITAMIN_D_CONTEXT', labelAr: 'سياق 25(OH)D', labelEn: '25(OH)D context', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'TARGETED_PRIORITIES', labelAr: 'الأولويات المستهدفة', labelEn: 'Targeted priorities', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'WARNINGS', labelAr: 'التنبيهات', labelEn: 'Warnings', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_ASSESSMENT', labelAr: 'التقييم السريري', labelEn: 'Clinical assessment', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type ImmuneSystemRun =
  | { ok: true; output: ToolOutput<ImmuneSystemDescriptiveResult> }
  | { ok: false; error: unknown };

export function calculateImmuneSystemOutput(
  rawInput: ImmuneSystemInput,
  options: ImmuneSystemBuildOptions,
): ImmuneSystemRun {
  const inputParsed = ImmuneSystemInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  let observation: ImmuneSystemObservation;
  try {
    observation = recordImmuneObservations(inputParsed.data);
  } catch (error) {
    return { ok: false, error };
  }

  const observationParsed = ImmuneSystemObservationSchema.safeParse(observation);
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  const descriptive = toDescriptiveImmuneResult(observationParsed.data);
  const descriptiveParsed = ImmuneSystemDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  let output: ToolOutput<ImmuneSystemDescriptiveResult>;
  try {
    output = buildImmuneSystemOutputFromResult(observationParsed.data, options);
  } catch (error) {
    return { ok: false, error };
  }
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = ImmuneSystemOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runImmuneSystemCalculator = calculateImmuneSystemOutput;
