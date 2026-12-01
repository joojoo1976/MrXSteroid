/**
 * Tool #058 — Androgenic Balance Calculator
 * Layer 3 adapter: pure re-export of the guarded R6.1 pipeline plus the
 * legacy (raw-input) entry point used by the shared 056–060 batch test.
 */
import {
  runAndrogenicBalance,
  type AndrogenicBalanceBuildOptions,
} from '@/lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline';
import type { AndrogenicBalanceDescriptiveResult } from '@/lib/tools/schemas/tool-058-androgenic-balance-calculator';
import type { ToolOutput } from '@/lib/tools/contracts';

export {
  androgenicBalanceInputSchema,
  toDescriptiveResult,
  buildAndrogenicBalanceOutputFromResult,
  calculateAndrogenicBalanceOutput,
  runAndrogenicBalance,
  ANDROGENIC_BALANCE_RESULT_UNIT,
} from '@/lib/tools/r6/tool-058-androgenic-balance-calculator-pipeline';

export type { AndrogenicBalanceBuildOptions };

export function buildAndrogenicBalanceOutput(
  rawInput: unknown,
  options: AndrogenicBalanceBuildOptions,
): ToolOutput<AndrogenicBalanceDescriptiveResult> {
  const run = runAndrogenicBalance(rawInput, options);
  if (!run.ok) {
    throw new Error('ANDROGENIC_BALANCE_INPUT_REJECTED');
  }
  return run.output;
}