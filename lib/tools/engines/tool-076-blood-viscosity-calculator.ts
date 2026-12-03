/**
 * Tool #076 — Blood Viscosity Calculator
 * Deterministic descriptive engine.
 *
 * It echoes a rheology observation and records whether a directly measured
 * viscosity has enough context to be described. It never estimates viscosity,
 * scores risk, assigns a band or interprets a clinical value.
 */
import {
  BV_CLAIMS_SUPPRESSED,
  BV_RECORD_ID,
  BV_SUPPRESSED_FIELDS,
  type BloodViscosityInput,
  type BloodViscosityResult,
  type MeasuredViscosityResult,
} from '../schemas/tool-076-blood-viscosity-calculator';

function describeMeasuredViscosity(input: BloodViscosityInput): MeasuredViscosityResult | null {
  const measured = input.measured_viscosity;
  if (!measured) return null;

  const requiresShear = measured.specimen === 'whole_blood';
  const hasRequiredContext = Boolean(
    measured.method
      && measured.temperature_c !== undefined
      && measured.measured_on
      && measured.source
      && (!requiresShear || measured.shear_rate_s !== undefined),
  );

  return {
    value: measured.value,
    unit: measured.unit,
    specimen: measured.specimen,
    shear_rate_s: measured.shear_rate_s ?? null,
    method: measured.method ?? null,
    temperature_c: measured.temperature_c ?? null,
    measured_on: measured.measured_on ?? null,
    source: measured.source ?? null,
    provenance_status: hasRequiredContext ? 'COMPLETE' : 'PARTIAL',
    comparison_status: 'NOT_AVAILABLE',
    comparison_reason: hasRequiredContext
      ? 'NO_METHOD_MATCHED_REFERENCE_INTERVAL'
      : 'INCOMPLETE_MEASUREMENT_CONTEXT',
  };
}

export function describeBloodRheology(input: BloodViscosityInput): BloodViscosityResult {
  return {
    record_id: BV_RECORD_ID,
    hematocrit_pct: input.hematocrit_pct,
    total_protein_g_dl: input.total_protein_g_dl ?? null,
    hydration_status: input.hydration_status ?? null,
    androgen_exposure: input.androgen_exposure ?? null,
    measured_viscosity: describeMeasuredViscosity(input),
    hematocrit_interpretation: 'NOT_AVAILABLE',
    hematocrit_reason: 'NO_APPROVED_REFERENCE_INTERVAL',
    protein_interpretation: 'NOT_AVAILABLE',
    protein_reason: 'NO_VALIDATED_PROTEIN_VISCOSITY_MODEL',
    hydration_interpretation: 'NOT_AVAILABLE',
    hydration_reason: 'SELF_REPORT_IS_NOT_A_MEASUREMENT',
    androgen_interpretation: 'NOT_AVAILABLE',
    androgen_reason: 'SELF_REPORT_IS_NOT_A_THROMBOTIC_RISK_MODEL',
    clinical_assessment: 'NOT_AVAILABLE',
    clinical_reason: 'NO_VALIDATED_VISCOSITY_MODEL',
    reference_range: null,
    confidence: null,
    dataQuality: 'not_assessed',
    claims_suppressed: BV_CLAIMS_SUPPRESSED,
    suppressed_outputs: BV_SUPPRESSED_FIELDS.map((field) => ({
      field,
      status: 'NOT_AVAILABLE' as const,
      reason: 'NO_VALIDATED_VISCOSITY_MODEL' as const,
    })),
  };
}

/** Compatibility name used by contract tests; no legacy calculator remains. */
export const calculateBloodViscosity = describeBloodRheology;
