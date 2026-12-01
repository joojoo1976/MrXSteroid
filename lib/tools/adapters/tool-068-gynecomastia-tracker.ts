/**
 * Tool #068 — Gynecomastia Tracker
 * Layer 3: canonical ToolOutput envelope (thin wrapper over the guarded pipeline).
 */
import type { ToolOutput } from '../contracts';
import type {
  GynecomastiaDescriptiveResult,
  GynecomastiaInput,
} from '@/lib/tools/schemas/tool-068-gynecomastia-tracker';
import {
  calculateGynecomastiaOutput,
  type GynecomastiaBuildOptions,
} from '@/lib/tools/r6/tool-068-gynecomastia-tracker-pipeline';

export type GynecomastiaOutputOptions = GynecomastiaBuildOptions;

export function buildGynecomastiaOutput(
  rawInput: GynecomastiaInput,
  options: GynecomastiaOutputOptions,
): ToolOutput<GynecomastiaDescriptiveResult> {
  const run = calculateGynecomastiaOutput(rawInput, options);
  if (!run.ok) {
    throw run.error instanceof Error ? run.error : new Error('gynecomastia output failed validation');
  }
  return run.output;
}
