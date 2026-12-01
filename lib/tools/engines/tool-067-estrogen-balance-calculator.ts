/**
 * Tool #067 — Estrogen Balance Calculator
 * Descriptive arithmetic engine.
 *
 * It converts total testosterone from ng/dL to pg/mL (1 ng/dL = 10 pg/mL) and
 * divides by the entered E2 pg/mL value. The quotient is dimensionless because
 * both concentrations are in pg/mL. It is not a molar ratio, a physiological
 * target, a balance classification, a warning or a recommendation.
 */
import {
  T_TO_E2_CONSTANTS_ID,
  T_TO_E2_FORMULA_ID,
  type EstrogenBalanceInput,
  type EstrogenBalanceResult,
} from '@/lib/tools/schemas/tool-067-estrogen-balance-calculator';

export type { EstrogenBalanceInput, EstrogenBalanceResult };

export function recordEstrogenBalanceMeasurements(input: EstrogenBalanceInput): EstrogenBalanceResult {
  if (!Number.isFinite(input.total_testosterone_ng_dl) || !Number.isFinite(input.estradiol_pg_ml) || input.estradiol_pg_ml <= 0) {
    throw new Error('tool-067 requires finite measurements and a positive estradiol value');
  }

  const total_testosterone_pg_ml = input.total_testosterone_ng_dl * 10;
  const same_unit_mass_concentration_quotient =
    Math.round((total_testosterone_pg_ml / input.estradiol_pg_ml) * 100) / 100;

  return {
    total_testosterone_ng_dl: input.total_testosterone_ng_dl,
    estradiol_pg_ml: input.estradiol_pg_ml,
    total_testosterone_pg_ml,
    same_unit_mass_concentration_quotient,
    formula_id: T_TO_E2_FORMULA_ID,
    constants_id: T_TO_E2_CONSTANTS_ID,
  };
}

export const calculateEstrogenBalance = recordEstrogenBalanceMeasurements;
export const manageEstrogenBalance = recordEstrogenBalanceMeasurements;
