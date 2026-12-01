/**
 * Tool #058 — Androgenic Balance Calculator (R6.1 engine)
 *
 * Two unit-consistent ratio facts:
 *   DHT/T %  = dht_ng_dl / testosterone_ng_dl * 100
 *   E2/T  %  = (estradiol_pg_ml * 0.1) / testosterone_ng_dl * 100
 *
 * The engine deliberately emits NO clinical band, no reference range, no
 * confidence and no recommendation. Bands that existed before R6.1 are
 * recorded in the contract as historical and are not applied.
 *
 * PURE MODULE — no Date, random, storage, network or UI.
 */

export const ANDROGENIC_BALANCE_FORMULA_ID = 'dht-e2-ratio-percent-v2' as const;
export const ANDROGENIC_BALANCE_CONSTANTS_ID = 'ANDROGENIC_BALANCE_CONSTANTS_V1' as const;

export const ANDROGENIC_BALANCE_CONSTANTS = {
  /** 1 pg/mL = 0.1 ng/dL. */
  PG_ML_TO_NG_DL: 0.1,
  PERCENT: 100,
} as const;

export const ANDROGENIC_BALANCE_DOMAIN = {
  dht_ng_dl: { min: 5, max: 500 },
  testosterone_ng_dl: { min: 50, max: 3000 },
  estradiol_pg_ml: { min: 2, max: 500 },
} as const;

export interface AndrogenicBalanceInput {
  dht_ng_dl: number;
  testosterone_ng_dl: number;
  estradiol_pg_ml: number;
}

export interface AndrogenicBalanceResult {
  dht_ng_dl: number;
  testosterone_ng_dl: number;
  estradiol_pg_ml: number;
  dht_t_ratio_pct: number;
  e2_t_ratio_pct: number;
  dht_t_ratio_pct_display: number;
  e2_t_ratio_pct_display: number;
  unit: '%';
  formula_id: typeof ANDROGENIC_BALANCE_FORMULA_ID;
  constants_id: typeof ANDROGENIC_BALANCE_CONSTANTS_ID;
  limitations: string[];
}

export class AndrogenicBalanceDomainError extends Error {
  readonly code: 'ANDROGENIC_BALANCE_INPUT_OUT_OF_DOMAIN';
  readonly field: keyof AndrogenicBalanceInput;

  constructor(field: keyof AndrogenicBalanceInput) {
    super(`ANDROGENIC_BALANCE_INPUT_OUT_OF_DOMAIN:${field}`);
    this.name = 'AndrogenicBalanceDomainError';
    this.code = 'ANDROGENIC_BALANCE_INPUT_OUT_OF_DOMAIN';
    this.field = field;
  }
}

function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function assertInDomain(input: AndrogenicBalanceInput): void {
  for (const field of Object.keys(ANDROGENIC_BALANCE_DOMAIN) as (keyof AndrogenicBalanceInput)[]) {
    const value = input[field];
    const { min, max } = ANDROGENIC_BALANCE_DOMAIN[field];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
      throw new AndrogenicBalanceDomainError(field);
    }
  }
}

export function calculateAndrogenicBalance(input: AndrogenicBalanceInput): AndrogenicBalanceResult {
  assertInDomain(input);

  const dhtT = (input.dht_ng_dl / input.testosterone_ng_dl) * ANDROGENIC_BALANCE_CONSTANTS.PERCENT;
  const e2T =
    ((input.estradiol_pg_ml * ANDROGENIC_BALANCE_CONSTANTS.PG_ML_TO_NG_DL) / input.testosterone_ng_dl) *
    ANDROGENIC_BALANCE_CONSTANTS.PERCENT;

  return {
    dht_ng_dl: input.dht_ng_dl,
    testosterone_ng_dl: input.testosterone_ng_dl,
    estradiol_pg_ml: input.estradiol_pg_ml,
    dht_t_ratio_pct: roundTo(dhtT, 8),
    e2_t_ratio_pct: roundTo(e2T, 8),
    dht_t_ratio_pct_display: roundTo(dhtT, 1),
    e2_t_ratio_pct_display: roundTo(e2T, 2),
    unit: '%',
    formula_id: ANDROGENIC_BALANCE_FORMULA_ID,
    constants_id: ANDROGENIC_BALANCE_CONSTANTS_ID,
    limitations: [
      'RATIO_FACTS_ONLY',
      'NO_APPROVED_CLINICAL_RANGE',
      'NOT_A_DIAGNOSIS',
    ],
  };
}

/** @deprecated use calculateAndrogenicBalance — kept for the pre-R6.1 call site. */
export function assessAndrogenicBalance(input: AndrogenicBalanceInput): AndrogenicBalanceResult {
  return calculateAndrogenicBalance(input);
}