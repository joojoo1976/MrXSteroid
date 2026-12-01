/**
 * Tool #064 — Sperm Production Optimizer
 * Layer 3 compatibility wrapper. The guarded pipeline is authoritative; the
 * adapter adds no score, confidence, reference range, storage or AI context.
 */
import {
  calculateSpermOutput,
  type SpermTimelineBuildOptions,
} from '@/lib/tools/r6/tool-064-sperm-production-optimizer-pipeline';
import type {
  SpermTimelineDescriptiveResult,
  SpermTimelineInput,
} from '@/lib/tools/schemas/tool-064-sperm-production-optimizer';

export type SpermProductionOutputOptions = SpermTimelineBuildOptions;

export function buildSpermProductionOutput(
  rawInput: SpermTimelineInput,
  options: SpermProductionOutputOptions,
): ReturnType<typeof calculateSpermOutput> {
  return calculateSpermOutput(rawInput, options);
}

export type { SpermTimelineDescriptiveResult as SpermProductionDescriptiveResult };
