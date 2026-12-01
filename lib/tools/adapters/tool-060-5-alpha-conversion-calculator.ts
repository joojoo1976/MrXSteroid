/**
 * Tool #060 — Layer 3 adapter. Kept as a compatibility entry point; the
 * guarded R6.1 pipeline owns validation and envelope creation.
 */
import type { ToolOutput } from '../contracts';
import {
  runDhtRatio,
  type DhtRatioBuildOptions,
  type DhtRatioDescriptiveResult,
  type DhtRatioInput,
} from '../r6/tool-060-5-alpha-conversion-calculator-pipeline';

export type DhtConversionInput = DhtRatioInput;
export type DhtConversionResult = DhtRatioDescriptiveResult;
export type DhtConversionOutputOptions = DhtRatioBuildOptions;

/**
 * Legacy name retained for existing imports. It no longer estimates DHT or
 * suppresses conversion; it runs the guarded measured-ratio pipeline.
 */
export function buildDhtConversionOutput(
  rawInput: DhtConversionInput,
  options: DhtConversionOutputOptions,
): ToolOutput<DhtConversionResult> {
  const run = runDhtRatio(rawInput, options);
  if (!run.ok) {
    throw new Error('Tool 060 input failed the guarded ratio pipeline.');
  }
  return run.output;
}
