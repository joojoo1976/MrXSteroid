/**
 * Tool #061 — Layer 3 adapter.
 * Delegates to the guarded descriptive pipeline; no band, confidence or storage.
 */
import type { ToolOutput } from '../contracts';
import {
  runHairLossTracker,
  type HairLossBuildOptions,
} from '@/lib/tools/r6/tool-061-hair-loss-tracker-pipeline';
import type {
  HairLossDescriptiveResult,
  HairLossTrackerInput,
} from '@/lib/tools/schemas/tool-061-hair-loss-tracker';

export type HairLossOutputOptions = HairLossBuildOptions;

export function buildHairLossOutput(
  input: HairLossTrackerInput,
  options: HairLossOutputOptions,
): ToolOutput<HairLossDescriptiveResult> {
  const run = runHairLossTracker(input, options);
  if (!run.ok) throw new Error('Tool 061 input failed the guarded pipeline');
  return run.output;
}

export { runHairLossTracker };
export type { HairLossDescriptiveResult, HairLossTrackerInput };
