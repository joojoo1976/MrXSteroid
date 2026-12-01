/**
 * Tool #070 — Oxidative Stress Calculator
 * Layer 3: canonical ToolOutput envelope (thin wrapper over the guarded pipeline).
 */
import type { ToolOutput } from '../contracts';
import type {
  OxidativeStressDescriptiveResult,
  OxidativeStressInput,
} from '@/lib/tools/schemas/tool-070-oxidative-stress-calculator';
import {
  calculateOxidativeStressOutput,
  type OxidativeStressBuildOptions,
} from '@/lib/tools/r6/tool-070-oxidative-stress-calculator-pipeline';

export type OxidativeStressOutputOptions = OxidativeStressBuildOptions;

export function buildOxidativeStressOutput(
  rawInput: OxidativeStressInput,
  options: OxidativeStressOutputOptions,
): ToolOutput<OxidativeStressDescriptiveResult> {
  const run = calculateOxidativeStressOutput(rawInput, options);
  if (!run.ok) {
    throw run.error instanceof Error ? run.error : new Error('oxidative stress output failed validation');
  }
  return run.output;
}
