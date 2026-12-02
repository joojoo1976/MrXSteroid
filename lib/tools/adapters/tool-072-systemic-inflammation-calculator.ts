/**
 * Tool #072 — Systemic Inflammation Calculator
 * Layer 3: canonical ToolOutput envelope (thin wrapper over the guarded pipeline).
 */
import type { ToolOutput } from '../contracts';
import type {
  SystemicInflammationDescriptiveResult,
  SystemicInflammationInput,
} from '@/lib/tools/schemas/tool-072-systemic-inflammation-calculator';
import {
  calculateSystemicInflammationOutput,
  type SystemicInflammationBuildOptions,
} from '@/lib/tools/r6/tool-072-systemic-inflammation-calculator-pipeline';

export type SystemicInflammationOutputOptions = SystemicInflammationBuildOptions;

export function buildSystemicInflammationOutput(
  rawInput: SystemicInflammationInput,
  options: SystemicInflammationOutputOptions,
): ToolOutput<SystemicInflammationDescriptiveResult> {
  const run = calculateSystemicInflammationOutput(rawInput, options);
  if (!run.ok) {
    throw run.error instanceof Error ? run.error : new Error('systemic inflammation output failed validation');
  }
  return run.output;
}
