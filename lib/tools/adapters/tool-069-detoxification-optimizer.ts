/**
 * Tool #069 — Detoxification Optimizer
 * Layer 3: canonical ToolOutput envelope (thin wrapper over the guarded pipeline).
 */
import type { ToolOutput } from '../contracts';
import type {
  DetoxificationDescriptiveResult,
  DetoxificationInput,
} from '@/lib/tools/schemas/tool-069-detoxification-optimizer';
import {
  calculateDetoxificationOutput,
  type DetoxificationBuildOptions,
} from '@/lib/tools/r6/tool-069-detoxification-optimizer-pipeline';

export type DetoxificationOutputOptions = DetoxificationBuildOptions;

export function buildDetoxificationOutput(
  rawInput: DetoxificationInput,
  options: DetoxificationOutputOptions,
): ToolOutput<DetoxificationDescriptiveResult> {
  const run = calculateDetoxificationOutput(rawInput, options);
  if (!run.ok) {
    throw run.error instanceof Error ? run.error : new Error('detoxification output failed validation');
  }
  return run.output;
}
