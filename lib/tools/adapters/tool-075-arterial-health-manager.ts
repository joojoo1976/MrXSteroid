/**
 * Tool #075 — Arterial Health Manager
 * Compatibility adapter: the guarded pipeline is the only construction path.
 */
import type { ToolOutput } from '../contracts';
import type { ArterialHealthInput, ArterialHealthResult } from '../schemas/tool-075-arterial-health-manager';
import {
  calculateArterialHealthOutput,
  type ArterialHealthBuildOptions,
} from '../r6/tool-075-arterial-health-manager-pipeline';

export type ArterialHealthOutputOptions = ArterialHealthBuildOptions;

export function buildArterialHealthOutput(
  rawInput: ArterialHealthInput,
  options: ArterialHealthOutputOptions,
): ToolOutput<ArterialHealthResult> {
  const run = calculateArterialHealthOutput(rawInput, options);
  if (!run.ok) throw run.error;
  return run.output;
}
