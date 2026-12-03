/**
 * Tool #074 — Blood Pressure Tracker
 * Compatibility adapter: the guarded pipeline is the only construction path.
 */
import type { ToolOutput } from '../contracts';
import type { BloodPressureInput, BloodPressureResult } from '../schemas/tool-074-blood-pressure-tracker';
import {
  calculateBloodPressureOutput,
  type BloodPressureBuildOptions,
} from '../r6/tool-074-blood-pressure-tracker-pipeline';

export type BloodPressureOutputOptions = BloodPressureBuildOptions;

export function buildBloodPressureOutput(
  rawInput: BloodPressureInput,
  options: BloodPressureOutputOptions,
): ToolOutput<BloodPressureResult> {
  const run = calculateBloodPressureOutput(rawInput, options);
  if (!run.ok) throw run.error;
  return run.output;
}
