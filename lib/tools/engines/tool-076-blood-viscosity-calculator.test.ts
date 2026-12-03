import { describe, expect, it } from 'vitest';
import { describeBloodRheology } from './tool-076-blood-viscosity-calculator';
import { BloodViscosityResultSchema } from '../schemas/tool-076-blood-viscosity-calculator';

const fullMeasurement = {
  value: 4.8,
  unit: 'cP' as const,
  specimen: 'whole_blood' as const,
  shear_rate_s: 100,
  method: 'Rotational viscometer',
  temperature_c: 37,
  measured_on: '2026-12-01',
  source: 'Hospital laboratory',
};

describe('Tool #076 descriptive engine', () => {
  it('echoes observations exactly and adds no estimate, score, band or risk', () => {
    const result = describeBloodRheology({
      hematocrit_pct: 52,
      total_protein_g_dl: 7.8,
      hydration_status: 'dehydrated',
      androgen_exposure: 'yes',
      measured_viscosity: fullMeasurement,
    });
    expect(result.hematocrit_pct).toBe(52);
    expect(result.total_protein_g_dl).toBe(7.8);
    expect(result.hydration_status).toBe('dehydrated');
    expect(result.androgen_exposure).toBe('yes');
    expect(result.measured_viscosity).toMatchObject({
      value: 4.8,
      unit: 'cP',
      specimen: 'whole_blood',
      provenance_status: 'COMPLETE',
      comparison_status: 'NOT_AVAILABLE',
    });
    expect(result.hematocrit_interpretation).toBe('NOT_AVAILABLE');
    expect(result.protein_interpretation).toBe('NOT_AVAILABLE');
    expect(result.clinical_assessment).toBe('NOT_AVAILABLE');
    expect(result.reference_range).toBeNull();
    expect(result.confidence).toBeNull();
    expect(result.dataQuality).toBe('not_assessed');
    expect(result).not.toHaveProperty('estimated_viscosity_cp');
    expect(result).not.toHaveProperty('relative_viscosity_score');
    expect(result).not.toHaveProperty('viscosity_band');
    expect(BloodViscosityResultSchema.safeParse(result).success).toBe(true);
  });

  it('marks incomplete context PARTIAL while preserving the measured value verbatim', () => {
    const result = describeBloodRheology({
      hematocrit_pct: 44,
      measured_viscosity: { value: 15, unit: 'mPa_s', specimen: 'plasma' },
    });
    expect(result.measured_viscosity).toMatchObject({
      value: 15,
      unit: 'mPa_s',
      specimen: 'plasma',
      method: null,
      temperature_c: null,
      measured_on: null,
      source: null,
      provenance_status: 'PARTIAL',
      comparison_status: 'NOT_AVAILABLE',
      comparison_reason: 'INCOMPLETE_MEASUREMENT_CONTEXT',
    });
  });

  it('requires shear context for whole-blood provenance COMPLETE', () => {
    const { shear_rate_s: _omitted, ...withoutShear } = fullMeasurement;
    const result = describeBloodRheology({ hematocrit_pct: 44, measured_viscosity: withoutShear });
    expect(result.measured_viscosity?.provenance_status).toBe('PARTIAL');
    expect(result.measured_viscosity?.comparison_status).toBe('NOT_AVAILABLE');
  });

  it('keeps measured viscosity display-only even when the value looks ordinary', () => {
    const result = describeBloodRheology({ hematocrit_pct: 40, measured_viscosity: fullMeasurement });
    expect(result.measured_viscosity?.comparison_status).toBe('NOT_AVAILABLE');
    expect(result.measured_viscosity?.comparison_reason).toBe('NO_METHOD_MATCHED_REFERENCE_INTERVAL');
    expect(result.suppressed_outputs.map((item) => item.field)).toEqual([
      'estimated_viscosity_cp',
      'relative_viscosity_score',
      'viscosity_band',
      'thrombotic_risk',
      'hyperviscosity_probability',
      'clinical_severity',
    ]);
    expect(result.suppressed_outputs.every((item) => item.status === 'NOT_AVAILABLE')).toBe(true);
  });

  it('is deterministic for identical input', () => {
    expect(describeBloodRheology({ hematocrit_pct: 47 })).toEqual(describeBloodRheology({ hematocrit_pct: 47 }));
  });
});
