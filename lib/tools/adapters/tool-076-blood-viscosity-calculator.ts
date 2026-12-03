/**
 * Tool #076 — Blood Viscosity Calculator
 * Compatibility adapter: the guarded pipeline is the only construction path.
 */
import type {
  BloodViscosityBuildOptions,
  BloodViscosityRun,
} from '../r6/tool-076-blood-viscosity-calculator-pipeline';
import {
  calculateBloodViscosityOutput,
  runBloodViscosityCalculator,
} from '../r6/tool-076-blood-viscosity-calculator-pipeline';

export type BloodViscosityOutputOptions = BloodViscosityBuildOptions;

export function runBloodViscosityOutput(
  rawInput: unknown,
  options: BloodViscosityOutputOptions,
): BloodViscosityRun {
  return calculateBloodViscosityOutput(rawInput, options);
}

export const runBloodViscosityAdapter = runBloodViscosityOutput;
export { runBloodViscosityCalculator };
