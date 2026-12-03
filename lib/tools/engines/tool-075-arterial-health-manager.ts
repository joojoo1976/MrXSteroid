/**
 * Tool #075 — Arterial Health Manager
 * Deterministic, source-scoped arithmetic only:
 * pulse pressure, mean arterial pressure, TC/HDL, TG/HDL and the AHA/ACC 2025
 * adult reference category. No arterial risk score or stiffness measurement.
 */
import type {
  ArterialHealthCategory,
  ArterialHealthInput,
} from '../schemas/tool-075-arterial-health-manager';

export interface ArterialHealthComputation {
  category: ArterialHealthCategory;
  mean_arterial_pressure: number;
  pulse_pressure: number;
  tc_to_hdl_ratio: number | null;
  tg_to_hdl_ratio: number | null;
  follow_up_needed: boolean;
}

export function classifyBloodPressure(systolic: number, diastolic: number): ArterialHealthCategory {
  if (systolic > 180 || diastolic > 120) return 'severe-range';
  if (systolic >= 140 || diastolic >= 90) return 'stage-2-hypertension';
  if (systolic >= 130 || diastolic >= 80) return 'stage-1-hypertension';
  if (systolic >= 120 && diastolic < 80) return 'elevated';
  return 'normal';
}

const oneDecimal = (value: number): number => Math.round(value * 10) / 10;

export function manageArterialHealth(input: ArterialHealthInput): ArterialHealthComputation {
  const pulse_pressure = input.systolic_mmhg - input.diastolic_mmhg;
  const mean_arterial_pressure = oneDecimal(
    input.diastolic_mmhg + (input.systolic_mmhg - input.diastolic_mmhg) / 3,
  );

  const tc_to_hdl_ratio =
    typeof input.total_cholesterol_mg_dl === 'number' && typeof input.hdl_mg_dl === 'number'
      ? oneDecimal(input.total_cholesterol_mg_dl / input.hdl_mg_dl)
      : null;

  const tg_to_hdl_ratio =
    typeof input.triglycerides_mg_dl === 'number' && typeof input.hdl_mg_dl === 'number'
      ? oneDecimal(input.triglycerides_mg_dl / input.hdl_mg_dl)
      : null;

  const category = classifyBloodPressure(input.systolic_mmhg, input.diastolic_mmhg);

  return {
    category,
    mean_arterial_pressure,
    pulse_pressure,
    tc_to_hdl_ratio,
    tg_to_hdl_ratio,
    follow_up_needed: category === 'severe-range',
  };
}
