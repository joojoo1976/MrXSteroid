/**
 * Tool #057 — Free Testosterone Manager (R6.1 pure engine)
 *
 * One published equilibrium-binding equation, implemented once, with every
 * constant and unit conversion named:
 *
 *   N  = 0.5217·A + 1                      (albumin binding capacity, nmol/L)
 *   FT = (T − N − S + sqrt((N + S − T)^2 + 4·N·T)) / (2·N)
 *
 * where T = total testosterone (nmol/L), S = SHBG (nmol/L), A = albumin (g/L).
 * The algebraically identical numerically-stable form
 *
 *   FT = 2·T / ((N + S − T) + sqrt((N + S − T)^2 + 4·N·T))
 *
 * is used to avoid cancellation when T is small. No low/normal/high
 * classification, no reference range, no diagnosis and no default value is produced. PURE: no I/O, no Date, no
 * randomness, no React.
 */
import {
  FREE_T_CONSTANTS_ID,
  FREE_T_FORMULA_ID,
  FREE_T_UNITS,
  type FreeTestosteroneInput,
  type FreeTestosteroneResult,
} from '@/lib/tools/schemas/tool-057-free-testosterone-manager';

export const FREE_T_CONSTANTS = {
  /** Testosterone molar mass (g/mol) — the single source of both conversions. */
  TESTOSTERONE_MOLAR_MASS_G_PER_MOL: 288.42,
  /** 1 nmol/L × 288.42 g/mol = 288.42 pg/mL. */
  NMOL_L_TO_PG_ML: 288.42,
  /** 1 ng/dL = 10 ng/L ÷ 288.42 g/mol = 0.0346717 nmol/L. */
  NG_DL_TO_NMOL_L: 10 / 288.42,
  /** Albumin binding coefficient (L/g) from the published equation. */
  ALBUMIN_BINDING_COEFFICIENT_L_PER_G: 0.5217,
  /** Free-fraction offset that the historical engine omitted. */
  ALBUMIN_BINDING_OFFSET: 1,
  ALBUMIN_G_DL_TO_G_L: 10,
} as const;

export const FREE_T_DOMAIN = {
  totalTestNgDl: [10, 3000],
  shbgNmolL: [5, 200],
  albuminGDl: [3, 6],
} as const;

export class FreeTestosteroneDomainError extends RangeError {
  readonly field: 'total_test_ng_dl' | 'shbg_nmol_l' | 'albumin_g_dl';

  constructor(field: FreeTestosteroneDomainError['field']) {
    super(`FREE_T_INPUT_OUT_OF_DOMAIN:${field}`);
    this.name = 'FreeTestosteroneDomainError';
    this.field = field;
  }
}

function assertInDomain(input: FreeTestosteroneInput): void {
  const checks = [
    ['total_test_ng_dl', input.total_test_ng_dl, FREE_T_DOMAIN.totalTestNgDl],
    ['shbg_nmol_l', input.shbg_nmol_l, FREE_T_DOMAIN.shbgNmolL],
    ['albumin_g_dl', input.albumin_g_dl, FREE_T_DOMAIN.albuminGDl],
  ] as const;
  for (const [field, value, [min, max]] of checks) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
      throw new FreeTestosteroneDomainError(field);
    }
  }
}

export function roundTo(value: number, decimals: 0 | 1 | 2 | 3): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Numerically-stable closed form. The naive numerator form is algebraically
 * identical and is asserted in the engine tests over a grid of inputs.
 */
export function freeTestosteroneClosedForm(
  totalNmolL: number,
  shbgNmolL: number,
  albuminGL: number,
): { bindingCapacity: number; freeNmolL: number } {
  const bindingCapacity =
    FREE_T_CONSTANTS.ALBUMIN_BINDING_COEFFICIENT_L_PER_G * albuminGL +
    FREE_T_CONSTANTS.ALBUMIN_BINDING_OFFSET;
  const x = bindingCapacity + shbgNmolL - totalNmolL;
  const discriminant = x * x + 4 * bindingCapacity * totalNmolL;
  const freeNmolL = (2 * totalNmolL) / (x + Math.sqrt(discriminant));
  return { bindingCapacity, freeNmolL };
}

export function calculateFreeTestosterone(
  input: FreeTestosteroneInput,
): FreeTestosteroneResult {
  assertInDomain(input);

  const totalNmolL = input.total_test_ng_dl * FREE_T_CONSTANTS.NG_DL_TO_NMOL_L;
  const albuminGL = input.albumin_g_dl * FREE_T_CONSTANTS.ALBUMIN_G_DL_TO_G_L;
  const { bindingCapacity, freeNmolL } = freeTestosteroneClosedForm(
    totalNmolL,
    input.shbg_nmol_l,
    albuminGL,
  );

  if (!Number.isFinite(freeNmolL) || freeNmolL <= 0) {
    throw new FreeTestosteroneDomainError('total_test_ng_dl');
  }

  const freePgMl = freeNmolL * FREE_T_CONSTANTS.NMOL_L_TO_PG_ML;
  const freePct = (freeNmolL / totalNmolL) * 100;

  return {
    total_test_ng_dl: input.total_test_ng_dl,
    shbg_nmol_l: input.shbg_nmol_l,
    albumin_g_dl: input.albumin_g_dl,
    total_test_nmol_l: totalNmolL,
    albumin_g_l: albuminGL,
    albumin_binding_capacity_nmol_l: bindingCapacity,
    free_t_nmol_l: freeNmolL,
    free_t_pg_ml: freePgMl,
    free_t_pct: freePct,
    free_t_pg_ml_display: roundTo(freePgMl, 1),
    free_t_pct_display: roundTo(freePct, 2),
    formula_id: FREE_T_FORMULA_ID,
    constants_id: FREE_T_CONSTANTS_ID,
  };
}

export const FREE_T_RESULT_UNIT = FREE_T_UNITS.freeT;
