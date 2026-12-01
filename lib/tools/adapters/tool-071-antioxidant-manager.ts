/**
 * Tool #071 — Antioxidant Manager
 * Layer 3: canonical ToolOutput envelope (thin wrapper over the guarded pipeline).
 */
import type { ToolOutput } from '../contracts';
import type {
  AntioxidantDescriptiveResult,
  AntioxidantInput,
} from '@/lib/tools/schemas/tool-071-antioxidant-manager';
import {
  calculateAntioxidantOutput,
  type AntioxidantBuildOptions,
} from '@/lib/tools/r6/tool-071-antioxidant-manager-pipeline';

export type AntioxidantOutputOptions = AntioxidantBuildOptions;

export function buildAntioxidantOutput(
  rawInput: AntioxidantInput,
  options: AntioxidantOutputOptions,
): ToolOutput<AntioxidantDescriptiveResult> {
  const run = calculateAntioxidantOutput(rawInput, options);
  if (!run.ok) {
    throw run.error instanceof Error ? run.error : new Error('antioxidant output failed validation');
  }
  return run.output;
}
