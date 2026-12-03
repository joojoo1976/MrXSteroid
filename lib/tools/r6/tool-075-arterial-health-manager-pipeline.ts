/**
 * Tool #075 guarded path:
 * strict input -> observation -> deterministic arithmetic -> strict result ->
 * canonical ToolOutput envelope.
 *
 * No arterial risk score, stiffness band, lipid cut-off, diagnosis, emergency
 * determination, treatment recommendation, persistence, network request or AI.
 */
import { createToolOutput, isToolOutput, type ToolOutput } from '@/lib/tools/contracts';
import { buildSeoLinks, requireTool } from '@/lib/tools/registry';
import { manageArterialHealth } from '@/lib/tools/engines/tool-075-arterial-health-manager';
import {
  AH_CLAIMS_SUPPRESSED,
  AH_RECORD_ID,
  ArterialHealthInputSchema,
  ArterialHealthObservationSchema,
  ArterialHealthOutputSchema,
  ArterialHealthResultSchema,
  type ArterialHealthInput,
  type ArterialHealthObservation,
  type ArterialHealthResult,
} from '@/lib/tools/schemas/tool-075-arterial-health-manager';

export const AH_RESULT_UNIT = 'mixed';

export interface ArterialHealthBuildOptions {
  calculatedAt: string;
  recordedAt: string;
  locale: 'ar' | 'en';
  unitSystem: 'metric' | 'imperial';
  snapshotType: 'draft' | 'submitted_snapshot' | 'dashboard_projection';
  timezone?: string;
}

export function toArterialHealthResult(observation: ArterialHealthObservation): ArterialHealthResult {
  const derived = manageArterialHealth(observation);
  return {
    age: observation.age ?? null,
    systolic_mmhg: observation.systolic_mmhg,
    diastolic_mmhg: observation.diastolic_mmhg,
    total_cholesterol_mg_dl: observation.total_cholesterol_mg_dl ?? null,
    hdl_mg_dl: observation.hdl_mg_dl ?? null,
    triglycerides_mg_dl: observation.triglycerides_mg_dl ?? null,
    smoker: observation.smoker ?? null,
    record_id: observation.record_id,
    category: derived.category,
    mean_arterial_pressure: derived.mean_arterial_pressure,
    pulse_pressure: derived.pulse_pressure,
    tc_to_hdl_ratio: derived.tc_to_hdl_ratio,
    tg_to_hdl_ratio: derived.tg_to_hdl_ratio,
    follow_up_needed: derived.follow_up_needed,
    arterial_risk_score: 'NOT_AVAILABLE',
    arterial_risk_reason: 'NO_VALIDATED_OUTCOME_MODEL',
    stiffness_risk_band: 'NOT_AVAILABLE',
    stiffness_reason: 'NO_DIRECT_STIFFNESS_MEASUREMENT',
    lipid_interpretation: 'NOT_AVAILABLE',
    lipid_reason: 'NO_CONSENSUS_RATIO_CUTOFF',
    diagnosis: 'NOT_AVAILABLE',
    diagnosis_reason: 'NO_APPROVED_DIAGNOSTIC_MODEL',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_APPROVED_CLINICAL_MODEL',
    emergency_determination: 'NOT_AVAILABLE',
    emergency_reason: 'SYMPTOM_AND_RECHECK_REQUIRED',
    reference_range: null,
    confidence: null,
    dataQuality: 'not_assessed',
    claims_suppressed: AH_CLAIMS_SUPPRESSED,
  };
}

export function buildArterialHealthOutputFromResult(
  observation: ArterialHealthObservation,
  options: ArterialHealthBuildOptions,
): ToolOutput<ArterialHealthResult> {
  const tool = requireTool('tool-075-arterial-health-manager');
  const result = toArterialHealthResult(observation);
  const severity = result.category === 'severe-range' || result.category === 'stage-2-hypertension'
    ? 'important'
    : result.category === 'stage-1-hypertension'
      ? 'monitor'
      : 'info';
  const ratioText = (value: number | null): string => (value === null ? 'NOT_AVAILABLE' : String(value));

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
      unit: AH_RESULT_UNIT,
      originalUnit: 'mmHg + mg/dL',
      measurementMethod:
        'One user-entered systolic/diastolic pair, optional age, smoking status and optional lipid panel. Pulse pressure, mean arterial pressure and the two lipid ratios are arithmetic only. The category is a single AHA/ACC 2025 adult reference label. Arterial stiffness, arterial risk, dyslipidemia, diagnosis, emergency status and treatment are not measured or determined.',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: [
      { code: 'SYSTOLIC', labelAr: 'ضغط الدم الانقباضي المُدخل', labelEn: 'Entered systolic pressure', value: observation.systolic_mmhg, severity: 'info' },
      { code: 'DIASTOLIC', labelAr: 'ضغط الدم الانبساطي المُدخل', labelEn: 'Entered diastolic pressure', value: observation.diastolic_mmhg, severity: 'info' },
      { code: 'BP_CATEGORY', labelAr: 'فئة ضغط الدم للبالغين (AHA/ACC 2025)', labelEn: 'Adult blood-pressure category (AHA/ACC 2025)', value: result.category, severity },
      { code: 'PULSE_PRESSURE', labelAr: 'ضغط النبض (PP)', labelEn: 'Pulse pressure (PP)', value: result.pulse_pressure + ' mmHg', severity: 'info' },
      { code: 'MAP', labelAr: 'متوسط الضغط الشرياني (MAP)', labelEn: 'Mean arterial pressure (MAP)', value: result.mean_arterial_pressure + ' mmHg', severity: 'info' },
      { code: 'TC_HDL', labelAr: 'نسبة الكوليسترول الكلي إلى HDL', labelEn: 'Total cholesterol to HDL ratio', value: ratioText(result.tc_to_hdl_ratio), severity: 'info' },
      { code: 'TG_HDL', labelAr: 'نسبة الدهون الثلاثية إلى HDL', labelEn: 'Triglycerides to HDL ratio', value: ratioText(result.tg_to_hdl_ratio), severity: 'info' },
      { code: 'AGE_CONTEXT', labelAr: 'العمر (سياق غير مُقيَّم)', labelEn: 'Age (unscored context)', value: result.age === null ? 'NOT_PROVIDED' : result.age + ' years', severity: 'info' },
      { code: 'SMOKING_CONTEXT', labelAr: 'التدخين (سياق غير مُقيَّم)', labelEn: 'Smoking (unscored context)', value: result.smoker === null ? 'NOT_PROVIDED' : result.smoker ? 'yes' : 'no', severity: 'info' },
      { code: 'ARTERIAL_RISK', labelAr: 'درجة خطر الشرايين', labelEn: 'Arterial risk score', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'STIFFNESS_BAND', labelAr: 'فئة تصلب الشرايين', labelEn: 'Arterial stiffness band', value: 'NOT_AVAILABLE', severity: 'info' },
      { code: 'DIAGNOSIS', labelAr: 'التشخيص', labelEn: 'Diagnosis', value: 'NOT_AVAILABLE', severity: 'info' },
    ],
    seoLinks: buildSeoLinks(tool),
  });
}

export type ArterialHealthRun =
  | { ok: true; output: ToolOutput<ArterialHealthResult> }
  | { ok: false; error: unknown };

export function calculateArterialHealthOutput(
  rawInput: ArterialHealthInput,
  options: ArterialHealthBuildOptions,
): ArterialHealthRun {
  const inputParsed = ArterialHealthInputSchema.safeParse(rawInput);
  if (!inputParsed.success) return { ok: false, error: inputParsed.error };

  const observationParsed = ArterialHealthObservationSchema.safeParse({
    ...inputParsed.data,
    record_id: AH_RECORD_ID,
  });
  if (!observationParsed.success) return { ok: false, error: observationParsed.error };

  const result = toArterialHealthResult(observationParsed.data);
  const resultParsed = ArterialHealthResultSchema.safeParse(result);
  if (!resultParsed.success) return { ok: false, error: resultParsed.error };

  let output: ToolOutput<ArterialHealthResult>;
  try {
    output = buildArterialHealthOutputFromResult(observationParsed.data, options);
  } catch (error) {
    return { ok: false, error };
  }
  if (!isToolOutput(output)) return { ok: false, error: new Error('produced envelope failed contract guard') };

  const outputParsed = ArterialHealthOutputSchema.safeParse(output);
  if (!outputParsed.success) return { ok: false, error: outputParsed.error };

  return { ok: true, output };
}

export const runArterialHealthCalculator = calculateArterialHealthOutput;
