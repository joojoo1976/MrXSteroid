import { describe, it, expect } from 'vitest';
import { calculateEstrogenBalance, manageEstrogenBalance, recordEstrogenBalanceMeasurements } from './tool-067-estrogen-balance-calculator';

describe('Tool #067 — Estrogen Balance Calculator descriptive engine', () => {
  it('converts T ng/dL to pg/mL and computes the same-unit quotient, not the legacy 20', () => {
    const res = calculateEstrogenBalance({ total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 });
    expect(res.total_testosterone_pg_ml).toBe(6000);
    expect(res.same_unit_mass_concentration_quotient).toBe(200);
    expect(res).not.toHaveProperty('t_to_e2_ratio');
    expect(res).not.toHaveProperty('balance_band');
    expect(res).not.toHaveProperty('warnings');
    expect(res.formula_id).toBe('same-unit-mass-concentration-quotient-v1');
    expect(res.constants_id).toBe('ng_per_dl_to_pg_per_ml_x10');
  });

  it('uses the same exact conversion for a second independent case', () => {
    const res = calculateEstrogenBalance({ total_testosterone_ng_dl: 500, estradiol_pg_ml: 50 });
    expect(res.total_testosterone_pg_ml).toBe(5000);
    expect(res.same_unit_mass_concentration_quotient).toBe(100);
  });

  it('rounds the same-unit quotient to two decimals without clinical interpretation', () => {
    const res = calculateEstrogenBalance({ total_testosterone_ng_dl: 123, estradiol_pg_ml: 7 });
    expect(res.total_testosterone_pg_ml).toBe(1230);
    expect(res.same_unit_mass_concentration_quotient).toBe(175.71);
  });

  it('handles both entry-range boundaries deterministically', () => {
    const low = calculateEstrogenBalance({ total_testosterone_ng_dl: 100, estradiol_pg_ml: 5 });
    const high = calculateEstrogenBalance({ total_testosterone_ng_dl: 3000, estradiol_pg_ml: 250 });
    expect(low.total_testosterone_pg_ml).toBe(1000);
    expect(low.same_unit_mass_concentration_quotient).toBe(200);
    expect(high.total_testosterone_pg_ml).toBe(30000);
    expect(high.same_unit_mass_concentration_quotient).toBe(120);
  });

  it('echoes entered values verbatim', () => {
    const input = { total_testosterone_ng_dl: 487.25, estradiol_pg_ml: 22.75 };
    const res = recordEstrogenBalanceMeasurements(input);
    expect(res.total_testosterone_ng_dl).toBe(487.25);
    expect(res.estradiol_pg_ml).toBe(22.75);
    expect(res.total_testosterone_pg_ml).toBe(4872.5);
    expect(res.same_unit_mass_concentration_quotient).toBe(214.18);
  });

  it('keeps the legacy alias wired to the same pure function', () => {
    expect(manageEstrogenBalance({ total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 })).toEqual(
      calculateEstrogenBalance({ total_testosterone_ng_dl: 600, estradiol_pg_ml: 30 }),
    );
  });

  it('guards division by zero at the schema layer rather than inventing a result', () => {
    expect(() => calculateEstrogenBalance({ total_testosterone_ng_dl: 600, estradiol_pg_ml: 0 })).toThrow();
  });
});
