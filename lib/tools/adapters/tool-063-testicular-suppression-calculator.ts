/**
 * Tool #063 — Testicular Suppression Calculator
 * Layer 3 compatibility adapter. The guarded pipeline is the only builder;
 * this module never assigns clinical confidence, suppression depth, recovery
 * months, a tier interpretation or a reference range.
 */
import type { ToolOutput } from '../contracts';
import {
  buildSuppressionOutputFromResult,
  calculateSuppressionOutput,
  toDescriptiveResult,
  type SuppressionBuildOptions,
} from '../r6/tool-063-testicular-suppression-calculator-pipeline';
import type {
  SuppressionDescriptiveResult,
  SuppressionInput,
} from '../schemas/tool-063-testicular-suppression-calculator';

export type SuppressionOutputOptions = SuppressionBuildOptions;

/** @deprecated Use the guarded pipeline result. Kept for import compatibility. */
export function buildSuppressionProvenance(options: SuppressionOutputOptions) {
  return {
    source: 'manual' as const,
    recordedAt: options.recordedAt,
    timezone: options.timezone ?? 'UTC',
    unit: 'weeks' as const,
    originalUnit: 'weeks' as const,
    measurementMethod:
      'User-entered cycle duration; descriptive duration arithmetic only, not a clinical measurement or interpretation.',
    confidence: null,
    dataQuality: 'not_assessed' as const,
  };
}

export function buildSuppressionOutput(
  input: SuppressionInput,
  options: SuppressionOutputOptions,
): ToolOutput<SuppressionDescriptiveResult> {
  return calculateSuppressionOutput(input, options);
}

export { buildSuppressionOutputFromResult, toDescriptiveResult };
