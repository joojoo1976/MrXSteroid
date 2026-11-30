/**
 * Tool #062 — engine tests for descriptive PSA arithmetic.
 * The former age-ceiling/band/0.75-velocity expectations were retired; see
 * tool-062-legacy-model-retirement-2026-11-29.md. These tests do not assert
 * a clinical threshold or classification.
 */
import { describe, expect, it } from 'vitest';
import { calculateProstatePsa } from './tool-062-prostate-health-manager';

describe('tool-062 descriptive PSA arithmetic', () => {
  it('has no difference or percentage when no previous value exists', () => {
    const result = calculateProstatePsa({ current_psa_ng_ml: 3.4, previous_psa_ng_ml: null });
    expect(result.current_psa_ng_ml).toBe(3.4);
    expect(result.previous_psa_ng_ml).toBeNull();
    expect(result.psa_difference).toBeNull();
    expect(result.psa_percent_change).toBeNull();
    expect(result.percent_change_reason).toBe('NO_PREVIOUS_VALUE');
    expect(result.direction).toBe('not_comparable');
    expect(result.formula_id).toBe('descriptive-psa-difference-v1');
    expect(result.constants_id).toBe('none');
  });

  it('computes a positive difference, percentage and direction', () => {
    const result = calculateProstatePsa({ current_psa_ng_ml: 3.4, previous_psa_ng_ml: 2.8 });
    expect(result.psa_difference).toBe(0.6);
    expect(result.psa_percent_change).toBe(21.4);
    expect(result.percent_change_reason).toBeNull();
    expect(result.direction).toBe('increased');
  });

  it('computes a negative difference and a decrease', () => {
    const result = calculateProstatePsa({ current_psa_ng_ml: 2, previous_psa_ng_ml: 3 });
    expect(result.psa_difference).toBe(-1);
    expect(result.psa_percent_change).toBe(-33.3);
    expect(result.direction).toBe('decreased');
  });

  it('treats equal values as unchanged with zero percentage', () => {
    const result = calculateProstatePsa({ current_psa_ng_ml: 2.5, previous_psa_ng_ml: 2.5 });
    expect(result.psa_difference).toBe(0);
    expect(result.psa_percent_change).toBe(0);
    expect(result.direction).toBe('unchanged');
  });

  it('does not divide by zero; it states PREVIOUS_ZERO', () => {
    const result = calculateProstatePsa({ current_psa_ng_ml: 1.2, previous_psa_ng_ml: 0 });
    expect(result.psa_difference).toBe(1.2);
    expect(result.psa_percent_change).toBeNull();
    expect(result.percent_change_reason).toBe('PREVIOUS_ZERO');
    expect(result.direction).toBe('increased');
  });

  it('rounds differences to 3 decimals and percentages to 1 decimal', () => {
    const result = calculateProstatePsa({ current_psa_ng_ml: 3.333, previous_psa_ng_ml: 3.111 });
    expect(result.psa_difference).toBe(0.222);
    expect(result.psa_percent_change).toBe(7.1);
  });

  it('never returns a clinical ceiling, band, velocity, risk, range or confidence', () => {
    const result = calculateProstatePsa({ current_psa_ng_ml: 4.2, previous_psa_ng_ml: 2.1 });
    const keys = Object.keys(result);
    for (const forbidden of [
      'age',
      'psa_ceiling',
      'band',
      'psa_delta_1y',
      'velocity',
      'risk',
      'reference_range',
      'confidence',
      'warnings',
    ]) {
      expect(keys).not.toContain(forbidden);
    }
  });
});
