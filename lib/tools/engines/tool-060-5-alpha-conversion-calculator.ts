/**
 * Tool #060 — 5-Alpha Conversion Calculator.
 *
 * Safe scope: compute the arithmetic ratio of two MEASURED concentrations,
 * DHT / total testosterone × 100. A serum ratio is not an in-vivo conversion
 * fraction, enzyme activity or tissue measurement. No dose, drug effect,
 * band, reference range, prediction or confidence is produced.
 * Pure engine: no I/O, no Date, no randomness.
 */

export type AssayComparability = 'same_lab_same_assay' | 'different_or_unknown';

export interface DhtRatioInput {
  testosterone_ng_dl: number;
  dht_ng_dl: number;
  assay_comparability: AssayComparability;
}

export interface DhtRatioResult {
  testosterone_ng_dl: number;
  dht_ng_dl: number;
  assay_comparability: AssayComparability;
  dht_testosterone_ratio_pct: number;
  comparability_status: 'ESTABLISHED' | 'NOT_ESTABLISHED';
  ratio_definition: 'measured-dht-over-testosterone-v1';
  formula_id: 'ratio-arithmetic-v1';
  constants_id: 'percent-scale-100';
  claims_suppressed: 9;
}

export const PERCENT_SCALE = 100;

const round2 = (value: number): number => Math.round(value * 100) / 100;

/**
 * Arithmetic identity only. It says nothing about 5-alpha-reductase activity,
 * tissue conversion, receptor response or clinical status.
 */
export function calculateDhtRatio(input: DhtRatioInput): DhtRatioResult {
  const rawRatio = (input.dht_ng_dl / input.testosterone_ng_dl) * PERCENT_SCALE;

  return {
    testosterone_ng_dl: input.testosterone_ng_dl,
    dht_ng_dl: input.dht_ng_dl,
    assay_comparability: input.assay_comparability,
    dht_testosterone_ratio_pct: round2(rawRatio),
    comparability_status:
      input.assay_comparability === 'same_lab_same_assay' ? 'ESTABLISHED' : 'NOT_ESTABLISHED',
    ratio_definition: 'measured-dht-over-testosterone-v1',
    formula_id: 'ratio-arithmetic-v1',
    constants_id: 'percent-scale-100',
    claims_suppressed: 9,
  };
}
