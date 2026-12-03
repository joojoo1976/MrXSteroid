/**
 * Tool #074 — Blood Pressure Tracker
 * Deterministic engine for one adult reading.
 *
 * Category boundaries: AHA/ACC 2025 adult blood-pressure categories.
 * MAP = DBP + (SBP - DBP) / 3; pulse pressure = SBP - DBP.
 * These are arithmetic summaries, not diagnoses or decision rules.
 */
import {
  BloodPressureInputSchema,
  BP_RECORD_ID,
  type BloodPressureCategory,
  type BloodPressureInput,
  type BloodPressureObservation,
} from '../schemas/tool-074-blood-pressure-tracker';

export const BP_SOURCE = {
  id: 'AHA-ACC-2025-ADULT-BP',
  labelEn: 'American Heart Association / American College of Cardiology 2025 adult blood-pressure categories',
  labelAr: 'فئات ضغط الدم للبالغين — جمعية القلب الأمريكية والكلية الأمريكية لأمراض القلب 2025',
  url: 'https://www.heart.org/en/health-topics/high-blood-pressure',
} as const;

export function categorizeBloodPressure(
  systolic_mmhg: number,
  diastolic_mmhg: number,
): BloodPressureCategory {
  if (systolic_mmhg > 180 || diastolic_mmhg > 120) return 'severe-range';
  if (systolic_mmhg >= 140 || diastolic_mmhg >= 90) return 'stage-2-hypertension';
  if (systolic_mmhg >= 130 || diastolic_mmhg >= 80) return 'stage-1-hypertension';
  if (systolic_mmhg >= 120 && diastolic_mmhg < 80) return 'elevated';
  return 'normal';
}

export function recordBloodPressureReading(input: BloodPressureInput): BloodPressureObservation {
  const parsed = BloodPressureInputSchema.parse(input);
  return {
    systolic_mmhg: parsed.systolic_mmhg,
    diastolic_mmhg: parsed.diastolic_mmhg,
    record_id: BP_RECORD_ID,
  };
}

export function trackBloodPressure(input: BloodPressureInput) {
  const observation = recordBloodPressureReading(input);
  const { systolic_mmhg, diastolic_mmhg } = observation;
  const category = categorizeBloodPressure(systolic_mmhg, diastolic_mmhg);
  const pulse_pressure = systolic_mmhg - diastolic_mmhg;
  const mean_arterial_pressure =
    Math.round((diastolic_mmhg + (systolic_mmhg - diastolic_mmhg) / 3) * 10) / 10;

  return {
    category,
    mean_arterial_pressure,
    pulse_pressure,
    follow_up_needed: category === 'severe-range',
  };
}
