/**
 * Tool #065 — Aromatase Conversion Calculator
 * Layer 3 compatibility wrapper. The guarded pipeline is authoritative; the
 * adapter adds no E2, confidence, reference range, storage or AI context.
 */
import {
  calculateExposureOutput,
  type ExposureBuildOptions,
} from '@/lib/tools/r6/tool-065-aromatase-conversion-calculator-pipeline';
import type {
  TestosteroneExposureDescriptiveResult,
  TestosteroneExposureInput,
} from '@/lib/tools/schemas/tool-065-aromatase-conversion-calculator';

export type AromatizationOutputOptions = ExposureBuildOptions;

export function buildAromatizationOutput(
  rawInput: TestosteroneExposureInput,
  options: AromatizationOutputOptions,
): ReturnType<typeof calculateExposureOutput> {
  return calculateExposureOutput(rawInput, options);
}

export type { TestosteroneExposureDescriptiveResult as AromatizationDescriptiveResult };
