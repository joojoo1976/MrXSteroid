import { describe, it, expect } from 'vitest';
import {
  calculateSystemicInflammation,
  recordSystemicInflammationObservations,
} from './tool-072-systemic-inflammation-calculator';
import { SYSTEMIC_INFLAMMATION_RECORD_ID } from '@/lib/tools/schemas/tool-072-systemic-inflammation-calculator';

const full = {
  hs_crp_mg_l: 0.8,
  waist_circumference_cm: 85,
  sleep_hours_per_night: 7.5,
  smoker_or_heavy_alcohol: false,
  chronic_joint_pain: false,
};

describe('Tool #072 — descriptive observation engine', () => {
  it('echoes every entered observation exactly, with the record id', () => {
    const observation = recordSystemicInflammationObservations(full);
    expect(observation).toEqual({ ...full, record_id: SYSTEMIC_INFLAMMATION_RECORD_ID });
  });

  it('preserves an untested hs-CRP as null and never substitutes 0.8 or zero', () => {
    const { hs_crp_mg_l: _omitted, ...withoutCrp } = full;
    const observation = recordSystemicInflammationObservations(withoutCrp);
    expect(observation.hs_crp_mg_l).toBeNull();
    expect(observation.hs_crp_mg_l).not.toBe(0.8);
    expect(observation.hs_crp_mg_l).not.toBe(0);
  });

  it('does not compute a score, band, CRP context, warning or recommendation', () => {
    const observation = recordSystemicInflammationObservations(full) as unknown as Record<string, unknown>;
    for (const retired of [
      'inflammation_risk_score',
      'risk_band',
      'crp_context',
      'warnings',
      'key_recommendations',
      'clinical_assessment',
    ]) {
      expect(observation).not.toHaveProperty(retired);
    }
  });

  it('keeps the exact entries even when the legacy formula would have scored them differently', () => {
    const high = {
      hs_crp_mg_l: 4.5,
      waist_circumference_cm: 106,
      sleep_hours_per_night: 5,
      smoker_or_heavy_alcohol: true,
      chronic_joint_pain: true,
    };
    expect(recordSystemicInflammationObservations(high)).toMatchObject(high);
    expect(recordSystemicInflammationObservations({ ...high, hs_crp_mg_l: 0.5 })).toMatchObject({ ...high, hs_crp_mg_l: 0.5 });
  });

  it('does not mutate the caller input', () => {
    const input = { ...full };
    const snapshot = JSON.stringify(input);
    recordSystemicInflammationObservations(input);
    expect(JSON.stringify(input)).toBe(snapshot);
  });

  it('exposes the backward-compatible symbol without changing behaviour', () => {
    expect(calculateSystemicInflammation(full)).toEqual(recordSystemicInflammationObservations(full));
  });
});
