import { describe, it, expect } from 'vitest';
import {
  optimizeImmuneSystem,
  recordImmuneObservations,
} from './tool-073-immune-system-optimizer';
import { IMMUNE_RECORD_ID } from '@/lib/tools/schemas/tool-073-immune-system-optimizer';

const full = {
  vitamin_d_ng_ml: 45,
  sleep_hours_average: 7.5,
  training_strain_level: 'hard' as const,
  recurrent_upper_respiratory_infections: false,
  takes_zinc_vitamin_c: true,
};

describe('Tool #073 — descriptive observation engine', () => {
  it('echoes every entered observation exactly, with the record id', () => {
    const observation = recordImmuneObservations(full);
    expect(observation).toEqual({ ...full, record_id: IMMUNE_RECORD_ID });
  });

  it('preserves an untested vitamin D as null and never substitutes a neutral score value', () => {
    const { vitamin_d_ng_ml: _omitted, ...withoutVitaminD } = full;
    const observation = recordImmuneObservations(withoutVitaminD);
    expect(observation.vitamin_d_ng_ml).toBeNull();
    expect(observation.vitamin_d_ng_ml).not.toBe(45);
    expect(observation.vitamin_d_ng_ml).not.toBe(0);
  });

  it('does not compute a score, band, vitamin D context, priority, warning or assessment', () => {
    const observation = recordImmuneObservations(full) as unknown as Record<string, unknown>;
    for (const retired of [
      'immune_resilience_score',
      'resilience_band',
      'vitamin_d_context',
      'targeted_priorities',
      'warnings',
      'clinical_assessment',
      'confidence',
    ]) {
      expect(observation).not.toHaveProperty(retired);
    }
  });

  it('records untested and tested vitamin D identically apart from the value itself', () => {
    const untested = recordImmuneObservations({ ...full, vitamin_d_ng_ml: undefined });
    const tested = recordImmuneObservations({ ...full, vitamin_d_ng_ml: 18 });
    expect(untested.vitamin_d_ng_ml).toBeNull();
    expect(tested.vitamin_d_ng_ml).toBe(18);
    expect(Object.keys(untested).sort()).toEqual(Object.keys(tested).sort());
  });

  it('keeps the exact entries even when the legacy weights would have scored them differently', () => {
    const low = {
      vitamin_d_ng_ml: 18,
      sleep_hours_average: 5,
      training_strain_level: 'extreme-overreaching' as const,
      recurrent_upper_respiratory_infections: true,
      takes_zinc_vitamin_c: false,
    };
    expect(recordImmuneObservations(low)).toMatchObject(low);
    expect(recordImmuneObservations({ ...low, vitamin_d_ng_ml: 60 })).toMatchObject({ ...low, vitamin_d_ng_ml: 60 });
  });

  it('does not mutate the caller input', () => {
    const input = { ...full };
    const snapshot = JSON.stringify(input);
    recordImmuneObservations(input);
    expect(JSON.stringify(input)).toBe(snapshot);
  });

  it('exposes the backward-compatible symbol without changing behaviour', () => {
    expect(optimizeImmuneSystem(full)).toEqual(recordImmuneObservations(full));
  });
});
