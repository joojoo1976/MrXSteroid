/**
 * Tool #068 guarded path:
 * strict input -> descriptive observation engine -> strict observation ->
 * descriptive N/A extension -> canonical ToolOutput envelope.
 *
 * No staging, fibrosis grade, warning, escalation, confidence, storage or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordGynecomastiaObservations } from '@/lib/tools/engines/tool-068-gynecomastia-tracker';
import {
  GynecomastiaDescriptiveResultSchema,
  GynecomastiaInputSchema,
  GynecomastiaObservationSchema,
  GynecomastiaOutputSchema,
  type GynecomastiaDescriptiveResult,
  type GynecomastiaInput,
  type GynecomastiaObservation,
} from '@/lib/tools/schemas/tool-068-gynecomastia-tracker';

export const GYNECOMASTIA_RESULT_UNIT = 'observation';

export interface GynecomastiaBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toDescriptiveGynecomastiaResult(observation: GynecomastiaObservation): GynecomastiaDescriptiveResult {
  return {
    ...observation,
    tissue_stage: 'NOT_AVAILABLE',
    tissue_stage_reason: 'NO_APPROVED_STAGING_MODEL',
    fibrosis_status: 'NOT_AVAILABLE',
    fibrosis_reason: 'NO_APPROVED_FIBROSIS_MODEL',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    escalation: 'NOT_AVAILABLE',
    escalation_reason: 'NO_APPROVED_ESCALATION_RULE',
    clinical_warnings: 'NOT_AVAILABLE',
    warnings_reason: 'NO_APPROVED_WARNING_RULE',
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

const yesNo = (value: boolean): string => (value ? 'yes' : 'no');

export function buildGynecomastiaOutputFromResult(
  observation: GynecomastiaObservation,
  options: GynecomastiaBuildOptions,
): ToolOutput<GynecomastiaDescriptiveResult> {
  const tool = requireTool('tool-068-gynecomastia-tracker');
  const result = toDescriptiveGynecomastiaResult(observation);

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
      unit: GYNECOMASTIA_RESULT_UNIT,
      originalUnit: 'yes/no + weeks + cm',
      measurementMethod:
        'Five user-reported yes/no observations, an optional self-measured lump size and a self-reported duration. Not a physical examination, validated instrument, stage or fibrosis measurement.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'TENDERNESS_OR_ITCHING', labelAr: 'إحساس بالحساسية أو الحكة', labelEn: 'Tenderness or itching reported', value: yesNo(observation.has_tenderness_or_itching), severity: 'info' },
      { code: 'PALPABLE_LUMP', labelAr: 'كتلة ملموسة', labelEn: 'Palpable lump reported', value: yesNo(observation.has_palpable_lump), severity: 'info' },
      { code: 'LUMP_SIZE', labelAr: 'حجم الكتلة المُدخل', labelEn: 'Entered lump size', value: observation.lump_size_cm === null ? 'NOT_PROVIDED' : observation.lump_size_cm, severity: 'info' },
      { code: 'DURATION', labelAr: 'المدة المُدخلة', labelEn: 'Entered duration', value: observation.duration_weeks, severity: 'info' },
      { code: 'VISIBLE_ENLARGEMENT', labelAr: 'تضخم مرئي', labelEn: 'Visible enlargement reported', value: yesNo(observation.has_visible_enlargement), severity: 'info' },
      { code: 'GALACTORRHEA', labelAr: 'إفراز حليبي', labelEn: 'Milky discharge reported', value: yesNo(observation.reports_galactorrhea), severity: 'info' },
      { code: 'PROLACTIN_DISORDER', labelAr: 'اضطراب برولاكتين معروف', labelEn: 'Known prolactin disorder reported', value: yesNo(observation.reports_known_prolactin_disorder), severity: 'info' },
      { code: 'TISSUE_STAGE', labelAr: 'مرحلة النسيج', labelEn: 'Tissue stage', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'FIBROSIS_STATUS', labelAr: 'حالة التليف', labelEn: 'Fibrosis status', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_ASSESSMENT', labelAr: 'التقييم السريري', labelEn: 'Clinical assessment', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_WARNINGS', labelAr: 'التنبيهات السريرية', labelEn: 'Clinical warnings', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'REFERENCE_RANGE', labelAr: 'المجال المرجعي', labelEn: 'Reference range', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type GynecomastiaRun =
  | { ok: true; output: ToolOutput<GynecomastiaDescriptiveResult> }
  | { ok: false; error: unknown };

export function calculateGynecomastiaOutput(
  rawInput: GynecomastiaInput,
  options: GynecomastiaBuildOptions,
): GynecomastiaRun {
  const inputParsed = GynecomastiaInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  let observation: GynecomastiaObservation;
  try {
    observation = recordGynecomastiaObservations(inputParsed.data);
  } catch (error) {
    return { ok: false, error };
  }

  const observationParsed = GynecomastiaObservationSchema.safeParse(observation);
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  const descriptive = toDescriptiveGynecomastiaResult(observationParsed.data);
  const descriptiveParsed = GynecomastiaDescriptiveResultSchema.safeParse(descriptive);
  if (!descriptiveParsed.success) return { ok: false, error: descriptiveParsed.error };

  const output = buildGynecomastiaOutputFromResult(observationParsed.data, options);
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = GynecomastiaOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runGynecomastiaTracker = calculateGynecomastiaOutput;
export const runGynecomastia = calculateGynecomastiaOutput;

export type { GynecomastiaInput, GynecomastiaObservation, GynecomastiaDescriptiveResult };
