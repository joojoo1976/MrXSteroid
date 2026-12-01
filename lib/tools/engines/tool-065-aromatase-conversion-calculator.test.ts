import { describe, it, expect } from 'vitest';
import {
  calculateTestosteroneExposure,
  estimateAromatization,
  EXPOSURE_FORMULA_ID,
} from './tool-065-aromatase-conversion-calculator';

describe('tool-065 descriptive exposure engine', () => {
  it('multiplies 200 mg by 3 administrations to 600 mg/week', () => {
    const r = calculateTestosteroneExposure({ testosterone_mg_per_dose: 200, doses_per_week: 3 });
    expect(r.weekly_testosterone_mg).toBe(600);
    expect(r.daily_average_testosterone_mg).toBe(85.7);
  });

  it('handles a 3.5-per-week frequency', () => {
    const r = calculateTestosteroneExposure({ testosterone_mg_per_dose: 100, doses_per_week: 3.5 });
    expect(r.weekly_testosterone_mg).toBe(350);
    expect(r.daily_average_testosterone_mg).toBe(50);
  });

  it('keeps the minimum dose and half-administration finite', () => {
    const r = calculateTestosteroneExposure({ testosterone_mg_per_dose: 1, doses_per_week: 0.5 });
    expect(r.weekly_testosterone_mg).toBe(0.5);
    expect(r.daily_average_testosterone_mg).toBe(0.1);
  });

  it('handles the upper bounds without a clinical interpretation', () => {
    const r = calculateTestosteroneExposure({ testosterone_mg_per_dose: 500, doses_per_week: 14 });
    expect(r.weekly_testosterone_mg).toBe(7000);
    expect(r.daily_average_testosterone_mg).toBe(1000);
  });

  it('rounds weekly exposure to one decimal before dividing', () => {
    const r = calculateTestosteroneExposure({ testosterone_mg_per_dose: 37.5, doses_per_week: 2.5 });
    expect(r.weekly_testosterone_mg).toBe(93.8);
    expect(r.daily_average_testosterone_mg).toBe(13.4);
  });

  it('contains no E2, band, inhibitor or body-fat output', () => {
    const r = calculateTestosteroneExposure({ testosterone_mg_per_dose: 200, doses_per_week: 3 });
    expect(r).not.toHaveProperty('e2_estimate_pg_ml');
    expect(r).not.toHaveProperty('band');
    expect(r).not.toHaveProperty('warnings');
    expect(r).not.toHaveProperty('aromatization_rate');
    expect(r.formula_id).toBe(EXPOSURE_FORMULA_ID);
    expect(r.constants_id).toBe('none');
  });

  it('keeps the legacy alias on the same descriptive arithmetic', () => {
    const r = estimateAromatization({ testosterone_mg_per_dose: 100, doses_per_week: 2 });
    expect(r.weekly_testosterone_mg).toBe(200);
    expect(r.daily_average_testosterone_mg).toBe(28.6);
  });
});
