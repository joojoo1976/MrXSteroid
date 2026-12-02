/**
 * Tool #073 — Immune System Optimizer
 * Layer 3: canonical ToolOutput envelope (thin wrapper over the guarded pipeline).
 */
import type { ToolOutput } from '../contracts';
import type {
  ImmuneSystemDescriptiveResult,
  ImmuneSystemInput,
} from '@/lib/tools/schemas/tool-073-immune-system-optimizer';
import {
  calculateImmuneSystemOutput,
  type ImmuneSystemBuildOptions,
} from '@/lib/tools/r6/tool-073-immune-system-optimizer-pipeline';

export type ImmuneSystemOutputOptions = ImmuneSystemBuildOptions;

export function buildImmuneSystemOutput(
  rawInput: ImmuneSystemInput,
  options: ImmuneSystemOutputOptions,
): ToolOutput<ImmuneSystemDescriptiveResult> {
  const run = calculateImmuneSystemOutput(rawInput, options);
  if (!run.ok) {
    throw run.error instanceof Error ? run.error : new Error('immune system output failed validation');
  }
  return run.output;
}

export const buildImmuneSystemRecord = buildImmuneSystemOutput;
