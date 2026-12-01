/**
 * Tool #066 — Estrogen Sensitivity Manager
 * Layer 3 compatibility wrapper. The guarded pipeline is authoritative; the
 * adapter adds no pattern, sensitivity score, reference range, storage or AI.
 */
import {
  calculateSensitivityOutput,
  type SensitivityBuildOptions,
} from '@/lib/tools/r6/tool-066-estrogen-sensitivity-manager-pipeline';
import type {
  EstrogenSensitivityDescriptiveResult,
  EstrogenSensitivityInput,
} from '@/lib/tools/schemas/tool-066-estrogen-sensitivity-manager';

export type EstrogenSensitivityOutputOptions = SensitivityBuildOptions;

export function buildEstrogenSensitivityOutput(
  rawInput: EstrogenSensitivityInput,
  options: EstrogenSensitivityOutputOptions,
): ReturnType<typeof calculateSensitivityOutput> {
  return calculateSensitivityOutput(rawInput, options);
}

export type { EstrogenSensitivityDescriptiveResult };
