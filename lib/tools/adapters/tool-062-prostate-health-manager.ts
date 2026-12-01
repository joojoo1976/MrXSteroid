/**
 * Tool #062 — Prostate Health Manager
 * Layer 3 compatibility adapter. The guarded pipeline is the only builder;
 * this module never assigns clinical confidence or a reference range.
 */
import type { ToolOutput } from '../contracts';
import {
  buildProstateHealthOutputFromResult,
  calculateProstateHealthOutput,
  toDescriptiveResult,
  type ProstateHealthBuildOptions,
} from '../r6/tool-062-prostate-health-manager-pipeline';
import type {
  ProstateHealthDescriptiveResult,
  ProstateHealthInput,
} from '../schemas/tool-062-prostate-health-manager';

export type ProstateHealthOutputOptions = ProstateHealthBuildOptions;

/** @deprecated Use the guarded pipeline result. Kept for import compatibility. */
export function buildProstateHealthProvenance(options: ProstateHealthOutputOptions) {
  return {
    source: 'manual' as const,
    recordedAt: options.recordedAt,
    timezone: options.timezone ?? 'UTC',
    unit: 'ng/mL' as const,
    originalUnit: 'ng/mL' as const,
    measurementMethod:
      'User-entered PSA values; descriptive arithmetic only, not a clinical measurement or interpretation.',
    confidence: null,
    dataQuality: 'not_assessed' as const,
  };
}

export function buildProstateHealthOutput(
  input: ProstateHealthInput,
  options: ProstateHealthOutputOptions,
): ToolOutput<ProstateHealthDescriptiveResult> {
  return calculateProstateHealthOutput(input, options);
}

export {
  buildProstateHealthOutputFromResult,
  toDescriptiveResult,
};
