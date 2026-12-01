/**
 * Tool #067 — Estrogen Balance Calculator
 * Layer 3 compatibility wrapper. The guarded pipeline is authoritative; the
 * adapter adds no ratio target, band, warning, storage or AI.
 */
import {
  calculateBalanceOutput,
  type BalanceBuildOptions,
} from '@/lib/tools/r6/tool-067-estrogen-balance-calculator-pipeline';
import type {
  EstrogenBalanceDescriptiveResult,
  EstrogenBalanceInput,
} from '@/lib/tools/schemas/tool-067-estrogen-balance-calculator';

export type EstrogenBalanceOutputOptions = BalanceBuildOptions;

export function buildEstrogenBalanceOutput(
  rawInput: EstrogenBalanceInput,
  options: EstrogenBalanceOutputOptions,
): ReturnType<typeof calculateBalanceOutput> {
  return calculateBalanceOutput(rawInput, options);
}

export type { EstrogenBalanceDescriptiveResult };
