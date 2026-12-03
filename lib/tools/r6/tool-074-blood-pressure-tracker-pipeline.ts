/**
 * Tool #074 guarded path:
 * strict input -> deterministic engine -> strict observation -> descriptive
 * N/A extension -> canonical ToolOutput envelope.
 *
 * No diagnosis, emergency determination, risk score, target, trend,
 * persistence, network request or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { recordBloodPressureReading, trackBloodPressure } from '@/lib/tools/engines/tool-074-blood-pressure-tracker';
import {
  BP_CLAIMS_SUPPRESSED,
  BloodPressureInputSchema,
  BloodPressureObservationSchema,
  BloodPressureOutputSchema,
  BloodPressureResultSchema,
  type BloodPressureInput,
  type BloodPressureObservation,
  type BloodPressureResult,
} from '@/lib/tools/schemas/tool-074-blood-pressure-tracker';

export const BP_RESULT_UNIT = 'mmHg';

export interface BloodPressureBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toBloodPressureResult(
  observation: BloodPressureObservation,
): BloodPressureResult {
  const derived = trackBloodPressure({
    systolic_mmhg: observation.systolic_mmhg,
    diastolic_mmhg: observation.diastolic_mmhg,
  });
  return {
    ...observation,
    category: derived.category,
    mean_arterial_pressure: derived.mean_arterial_pressure,
    pulse_pressure: derived.pulse_pressure,
    follow_up_needed: derived.follow_up_needed,
    diagnosis: 'NOT_AVAILABLE',
    diagnosis_reason: 'NO_APPROVED_DIAGNOSTIC_MODEL',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    emergency_determination: 'NOT_AVAILABLE',
    emergency_reason: 'SYMPTOM_AND_RECHECK_REQUIRED',
    reference_range: null,
    confidence: null,
    dataQuality: 'not_assessed',
    claims_suppressed: BP_CLAIMS_SUPPRESSED,
  };
}

export function buildBloodPressureOutputFromResult(
  observation: BloodPressureObservation,
  options: BloodPressureBuildOptions,
): ToolOutput<BloodPressureResult> {
  const tool = requireTool('tool-074-blood-pressure-tracker');
  const result = toBloodPressureResult(observation);
  const severity = result.category === 'severe-range' || result.category === 'stage-2-hypertension'
    ? 'important'
    : result.category === 'stage-1-hypertension'
      ? 'monitor'
      : 'info';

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
      unit: BP_RESULT_UNIT,
      originalUnit: 'mmHg',
      measurementMethod:
        'One user-entered systolic and diastolic reading in mmHg, classified once against the AHA/ACC 2025 adult category boundaries. MAP and pulse pressure are arithmetic summaries. No repeated readings, rest period, device validation, symptom check, examination, diagnosis, emergency rule or clinical assessment is performed.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'SYSTOLIC', labelAr: 'ضغط الدم الانقباضي المُدخل', labelEn: 'Entered systolic pressure', value: observation.systolic_mmhg, severity: 'info' },
      { code: 'DIASTOLIC', labelAr: 'ضغط الدم الانبساطي المُدخل', labelEn: 'Entered diastolic pressure', value: observation.diastolic_mmhg, severity: 'info' },
      { code: 'BP_CATEGORY', labelAr: 'فئة ضغط الدم للبالغين (AHA/ACC 2025)', labelEn: 'Adult blood-pressure category (AHA/ACC 2025)', value: result.category, severity },
      { code: 'MAP', labelAr: 'متوسط الضغط الشرياني (MAP)', labelEn: 'Mean arterial pressure (MAP)', value: result.mean_arterial_pressure + ' mmHg', severity: 'info' },
      { code: 'PULSE_PRESSURE', labelAr: 'ضغط النبض (PP)', labelEn: 'Pulse pressure (PP)', value: result.pulse_pressure + ' mmHg', severity: 'info' },
      { code: 'FOLLOW_UP', labelAr: 'إعادة القياس عند النطاق الشديد', labelEn: 'Severe-range recheck', value: result.follow_up_needed ? 'RECHECK_AFTER_AT_LEAST_1_MINUTE' : 'NOT_APPLICABLE', severity: result.follow_up_needed ? 'important' : 'info' },
      { code: 'DIAGNOSIS', labelAr: 'التشخيص', labelEn: 'Diagnosis', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'CLINICAL_ASSESSMENT', labelAr: 'التقييم السريري', labelEn: 'Clinical assessment', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'EMERGENCY_DETERMINATION', labelAr: 'تحديد وجود طارئ', labelEn: 'Emergency determination', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type BloodPressureRun =
  | { ok: true; output: ToolOutput<BloodPressureResult> }
  | { ok: false; error: unknown };

export function calculateBloodPressureOutput(
  rawInput: BloodPressureInput,
  options: BloodPressureBuildOptions,
): BloodPressureRun {
  const inputParsed = BloodPressureInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  let observation: BloodPressureObservation;
  try {
    observation = recordBloodPressureReading(inputParsed.data);
  } catch (error) {
    return { ok: false, error };
  }

  const observationParsed = BloodPressureObservationSchema.safeParse(observation);
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  const result = toBloodPressureResult(observationParsed.data);
  const resultParsed = BloodPressureResultSchema.safeParse(result);
  if (!resultParsed.success) return { ok: false, error: resultParsed.error };

  let output: ToolOutput<BloodPressureResult>;
  try {
    output = buildBloodPressureOutputFromResult(observationParsed.data, options);
  } catch (error) {
    return { ok: false, error };
  }
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = BloodPressureOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runBloodPressureCalculator = calculateBloodPressureOutput;