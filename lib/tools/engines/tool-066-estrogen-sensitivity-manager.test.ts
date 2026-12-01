import { describe, expect, it } from 'vitest';
import { recordEstrogenSymptoms, manageEstrogenSensitivity } from './tool-066-estrogen-sensitivity-manager';

const base = {
  e2_level_pg_ml: 30,
  water_retention_score: 0 as const,
  nipple_sensitivity: false,
  mood_lability_score: 0 as const,
  libido_impact: 'none' as const,
};

describe('tool-066 descriptive symptom engine', () => {
  it('returns zero domains when all four items are negative/none', () => {
    const result = recordEstrogenSymptoms(base);
    expect(result.symptom_domains_reported).toBe(0);
    expect(result.formula_id).toBe('descriptive-symptom-domain-count-v1');
    expect(result.constants_id).toBe('none');
  });

  it('counts each reported domain once, regardless of severity', () => {
    expect(recordEstrogenSymptoms({ ...base, water_retention_score: 3 }).symptom_domains_reported).toBe(1);
    expect(recordEstrogenSymptoms({ ...base, nipple_sensitivity: true }).symptom_domains_reported).toBe(1);
    expect(recordEstrogenSymptoms({ ...base, mood_lability_score: 3 }).symptom_domains_reported).toBe(1);
    expect(recordEstrogenSymptoms({ ...base, libido_impact: 'crashed' }).symptom_domains_reported).toBe(1);
  });

  it('counts all four domains without weighting severity', () => {
    const result = recordEstrogenSymptoms({
      ...base,
      water_retention_score: 3,
      nipple_sensitivity: true,
      mood_lability_score: 3,
      libido_impact: 'crashed',
    });
    expect(result.symptom_domains_reported).toBe(4);
    expect(result.water_retention_score).toBe(3);
    expect(result.mood_lability_score).toBe(3);
  });

  it('preserves optional E2 context verbatim and never interprets it', () => {
    expect(recordEstrogenSymptoms({ ...base, e2_level_pg_ml: 42.5 }).e2_level_pg_ml).toBe(42.5);
    expect(recordEstrogenSymptoms({ ...base, e2_level_pg_ml: null }).e2_level_pg_ml).toBeNull();
  });

  it('does not emit a pattern, score, band or recommendation', () => {
    const result = recordEstrogenSymptoms({ ...base, mood_lability_score: 2 });
    expect(result).not.toHaveProperty('sensitivity_pattern');
    expect(result).not.toHaveProperty('sensitivity_score');
    expect(result).not.toHaveProperty('e2_band');
    expect(result).not.toHaveProperty('recommendation');
  });

  it('keeps the compatibility alias on the same descriptive result', () => {
    expect(manageEstrogenSensitivity).toBe(recordEstrogenSymptoms);
    expect(manageEstrogenSensitivity({ ...base, nipple_sensitivity: true }).symptom_domains_reported).toBe(1);
  });
});
