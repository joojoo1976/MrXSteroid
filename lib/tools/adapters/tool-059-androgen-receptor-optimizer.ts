/**
 * Tool #059 — compatibility adapter.
 *
 * The canonical guarded path lives in the R6 pipeline; this wrapper keeps the
 * historic adapter entry point for shared consumers and never bypasses the
 * input/result schemas. No fabricated confidence or reference range.
 */
import {
  buildReceptorContextOutputFromResult,
  type ReceptorContextBuildOptions,
  type ReceptorContextDescriptiveResult,
} from '@/lib/tools/r6/tool-059-androgen-receptor-optimizer-pipeline';
import { describeReceptorContext, type ReceptorContextInput } from '@/lib/tools/engines/tool-059-androgen-receptor-optimizer';
import type { Locale, SnapshotType, ToolOutput, UnitSystem } from '@/lib/tools/contracts';

export interface ReceptorResponsivenessOutputOptions {
  locale: Locale;
  unitSystem: UnitSystem;
  snapshotType: SnapshotType;
  calculatedAt: string;
  recordedAt: string;
  timezone?: string;
  provenanceSource?: unknown;
}

export function buildReceptorResponsivenessOutput(
  rawInput: ReceptorContextInput,
  options: ReceptorResponsivenessOutputOptions,
): ToolOutput<ReceptorContextDescriptiveResult> {
  const buildOptions: ReceptorContextBuildOptions = {
    calculatedAt: options.calculatedAt,
    recordedAt: options.recordedAt,
    locale: options.locale,
    unitSystem: options.unitSystem,
    snapshotType: options.snapshotType,
    timezone: options.timezone,
  };
  return buildReceptorContextOutputFromResult(describeReceptorContext(rawInput), buildOptions);
}
