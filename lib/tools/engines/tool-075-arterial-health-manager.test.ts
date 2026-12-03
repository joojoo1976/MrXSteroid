import { describe, expect, it } from 'vitest';
import { classifyBloodPressure, manageArterialHealth } from './tool-075-arterial-health-manager';

const base = { systolic_mmhg: 115, diastolic_mmhg: 75 };

describe('Tool #075 — Arterial Health Manager arithmetic', () => {
  it('calculates pulse pressure, MAP and a normal category without a score', () => {
    const result = manageArterialHealth(base);
    expect(result.pulse_pressure).toBe(40);
    expect(result.mean_arterial_pressure).toBe(88.3);
    expect(result.category).toBe('normal');
    expect(result.tc_to_hdl_ratio).toBeNull();
    expect(result.tg_to_hdl_ratio).toBeNull();
    expect(result.follow_up_needed).toBe(false);
    expect(Object.keys(result)).not.toContain('arterial_risk_score');
    expect(Object.keys(result)).not.toContain('stiffness_risk_band');
  });

  it('implements the AHA/ACC 2025 ordinary adult category boundaries once', () => {
    expect(classifyBloodPressure(119, 79)).toBe('normal');
    expect(classifyBloodPressure(120, 79)).toBe('elevated');
    expect(classifyBloodPressure(129, 79)).toBe('elevated');
    expect(classifyBloodPressure(130, 79)).toBe('stage-1-hypertension');
    expect(classifyBloodPressure(129, 80)).toBe('stage-1-hypertension');
    expect(classifyBloodPressure(139, 89)).toBe('stage-1-hypertension');
    expect(classifyBloodPressure(140, 89)).toBe('stage-2-hypertension');
    expect(classifyBloodPressure(139, 90)).toBe('stage-2-hypertension');
  });

  it('treats exactly 180/120 as stage 2 and any value above as severe', () => {
    expect(classifyBloodPressure(180, 120)).toBe('stage-2-hypertension');
    expect(classifyBloodPressure(180, 119)).toBe('stage-2-hypertension');
    expect(classifyBloodPressure(181, 120)).toBe('severe-range');
    expect(classifyBloodPressure(180, 121)).toBe('severe-range');
  });

  it('calculates both lipid ratios to one decimal when the pair is present', () => {
    const result = manageArterialHealth({
      ...base,
      total_cholesterol_mg_dl: 260,
      hdl_mg_dl: 35,
      triglycerides_mg_dl: 210,
    });
    expect(result.tc_to_hdl_ratio).toBe(7.4);
    expect(result.tg_to_hdl_ratio).toBe(6);
  });

  it('keeps age and smoking as unscored context', () => {
    const young = manageArterialHealth({ ...base, age: 28, smoker: false });
    const older = manageArterialHealth({ ...base, age: 80, smoker: true });
    expect(older).toEqual(young);
  });

  it('marks severe-range follow-up without deciding an emergency', () => {
    const result = manageArterialHealth({ systolic_mmhg: 190, diastolic_mmhg: 130 });
    expect(result.category).toBe('severe-range');
    expect(result.follow_up_needed).toBe(true);
    expect(result.pulse_pressure).toBe(60);
    expect(result.mean_arterial_pressure).toBe(150);
  });
});
