import { describe, it, expect } from 'vitest';
import { recordGynecomastiaObservations, trackGynecomastia } from './tool-068-gynecomastia-tracker';

const input = {
  has_tenderness_or_itching: true,
  has_palpable_lump: true,
  lump_size_cm: 1,
  duration_weeks: 4,
  has_visible_enlargement: false,
  reports_galactorrhea: false,
  reports_known_prolactin_disorder: true,
};

describe('Tool #068 — Gynecomastia Tracker descriptive engine', () => {
  it('echoes every observation verbatim without a stage or fibrosis grade', () => {
    const res = recordGynecomastiaObservations(input);
    expect(res).toEqual({ ...input, record_id: 'gynecomastia-observation-record-v1' });
    expect(res).not.toHaveProperty('progression_stage');
    expect(res).not.toHaveProperty('fibrosis_risk');
    expect(res).not.toHaveProperty('escalation_needed');
    expect(res).not.toHaveProperty('warnings');
  });

  it('accepts a missing lump size rather than inventing one', () => {
    const res = recordGynecomastiaObservations({ ...input, lump_size_cm: null });
    expect(res.lump_size_cm).toBeNull();
  });

  it('preserves a no-lump record with no size', () => {
    const res = recordGynecomastiaObservations({ ...input, has_palpable_lump: false, lump_size_cm: null });
    expect(res.has_palpable_lump).toBe(false);
    expect(res.lump_size_cm).toBeNull();
  });

  it('handles duration boundaries deterministically', () => {
    expect(recordGynecomastiaObservations({ ...input, duration_weeks: 0 }).duration_weeks).toBe(0);
    expect(recordGynecomastiaObservations({ ...input, duration_weeks: 520 }).duration_weeks).toBe(520);
  });

  it('rejects a size when no palpable lump is reported', () => {
    expect(() => recordGynecomastiaObservations({ ...input, has_palpable_lump: false })).toThrow();
  });

  it('rejects missing observations and fractional weeks', () => {
    expect(() => recordGynecomastiaObservations({ ...input, duration_weeks: 2.5 })).toThrow();
    expect(() => recordGynecomastiaObservations({ has_palpable_lump: true } as never)).toThrow();
  });

  it('keeps the legacy alias wired to the same pure function', () => {
    expect(trackGynecomastia(input)).toEqual(recordGynecomastiaObservations(input));
  });

  it('rejects negative, non-finite and extra fields', () => {
    expect(() => recordGynecomastiaObservations({ ...input, duration_weeks: -1 })).toThrow();
    expect(() => recordGynecomastiaObservations({ ...input, duration_weeks: Number.NaN })).toThrow();
    expect(() => recordGynecomastiaObservations({ ...input, prolactin_involved: true } as never)).toThrow();
  });
});
