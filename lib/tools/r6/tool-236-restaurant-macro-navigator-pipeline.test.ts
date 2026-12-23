/**
 * lib/tools/r6/tool-236-restaurant-macro-navigator-pipeline.test.ts
 * Canonical-envelope pipeline tests for tool-236.
 *
 * Verifies: envelope identity vs the registry, result reference identity,
 * concrete engine values, provenance, finding-code order, audit CONSISTENCY,
 * fail-safe behavior on invalid input, schema boundary rejection, engine
 * mutation rejection, and the no-mutation guarantee.
 *
 * All referenced symbols are imported explicitly (a vacuous-import test is a
 * known anti-pattern in this suite).
 */
import { describe, it, expect } from 'vitest';
import {
  TOOL_236_SLUG,
  RestaurantMacroR6ResultSchema,
  r6BuildTool236Output,
  r6RunTool236,
  type Tool236BuildOptions,
  type Tool236EngineResult,
} from './tool-236-restaurant-macro-navigator-pipeline';
import {
  TOOL_236_SOURCES,
  TOOL_236_CROSS_TOOL_LINKS,
  evaluateTool236Draft,
  buildTool236Csv,
} from './tool-236-restaurant-macro-navigator-contract';
import { calculateRestaurantLabelTotals } from '@/lib/tools/engines/tool-236-restaurant-macro.v7';
import { requireTool } from '@/lib/tools/registry';
import { auditEngineOutput } from './engine-output-audit';
import { isToolOutput } from '@/lib/tools/contracts';

const CALCULATED_AT = '2026-12-05T12:00:00.000Z';
const RECORDED_AT = '2026-12-05T11:30:00.000Z';

const options: Tool236BuildOptions = {
  calculatedAt: CALCULATED_AT,
  recordedAt: RECORDED_AT,
  locale: 'ar',
  unitSystem: 'metric',
  snapshotType: 'submitted_snapshot',
};

const INPUT = {
  items: [
    {
      itemName: 'Menu item',
      servings: 2,
      caloriesPerServing: 500,
      proteinGramsPerServing: 25,
      carbohydrateGramsPerServing: 40,
      fatGramsPerServing: 15,
      sourceReference: 'Restaurant nutrition page, checked by user',
    },
  ],
};

function buildInput(): typeof INPUT {
  return structuredClone(INPUT);
}

function buildEngineResult(): Tool236EngineResult {
  return calculateRestaurantLabelTotals(buildInput());
}

function build() {
  return r6BuildTool236Output(buildInput(), buildEngineResult(), options);
}

describe('tool-236 R6 pipeline — envelope', () => {
  it('produces a canonical envelope whose identity matches the registry entry', () => {
    const output = build();
    const tool = requireTool(TOOL_236_SLUG);
    expect(output.toolId).toBe(tool.toolId);
    expect(output.toolSlug).toBe(TOOL_236_SLUG);
    expect(output.accessTier).toBe(tool.accessTier);
    expect(isToolOutput(output)).toBe(true);
    expect(output.locale).toBe('ar');
    expect(output.unitSystem).toBe('metric');
    expect(output.snapshotType).toBe('submitted_snapshot');
    expect(output.calculatedAt).toBe(CALCULATED_AT);
  });

  it('preserves the engine result by reference with the regression fixture values', () => {
    const engineResult = buildEngineResult();
    const output = r6BuildTool236Output(buildInput(), engineResult, options);
    expect(output.result).toBe(engineResult);
    expect(output.result.status).toBe('CALCULATED');
    expect(output.result.resultType).toBe('CALCULATED');
    expect(output.result.inputClassification).toBe('USER_PROVIDED');
    expect(output.result.items).toHaveLength(1);
    expect(output.result.totals).toEqual({
      calories: 1000,
      proteinGrams: 50,
      carbohydrateGrams: 80,
      fatGrams: 30,
    });
    const item = output.result.items[0];
    expect(item.calculatedTotals).toEqual({
      calories: 1000,
      proteinGrams: 50,
      carbohydrateGrams: 80,
      fatGrams: 30,
    });
    expect(item.labelCaloriesMinusMacroEnergyPerServing).toBe(105);
  });

  it('emits the expected finding codes in insertion order (all info severity)', () => {
    const output = build();
    expect(output.keyFindings.map((finding) => finding.code)).toEqual([
      'RESULT_STATUS',
      'ITEM_COUNT',
      'TOTAL_CALORIES',
      'TOTAL_PROTEIN',
      'TOTAL_CARBOHYDRATE',
      'TOTAL_FAT',
      'INPUT_CLASSIFICATION',
    ]);
    expect(output.keyFindings.every((finding) => finding.severity === 'info')).toBe(true);
    expect(output.keyFindings.find((finding) => finding.code === 'TOTAL_CALORIES')?.value).toBe('1000 kcal');
  });

  it('declares provenance with an honest measurement method and no fabricated confidence', () => {
    const output = build();
    expect(output.provenance).toMatchObject({
      source: 'manual',
      recordedAt: RECORDED_AT,
      timezone: 'UTC',
      unit: 'kcal',
      confidence: null,
      dataQuality: 'not_assessed',
    });
    expect(output.provenance.measurementMethod).toMatch(/user-transcribed/i);
    expect(output.provenance.measurementMethod).toMatch(/not independently verified/i);
  });

  it('passes the engine-output audit as CONSISTENT with no issues', () => {
    const output = build();
    const audit = auditEngineOutput(output, { now: CALCULATED_AT });
    expect(audit.state).toBe('CONSISTENT');
    expect(audit.issues).toEqual([]);
    expect(audit.method.declared).toBe(true);
    expect(audit.summary.findingCount).toBe(7);
    expect(audit.boundary.en).toMatch(/Knowledge boundary/i);
  });

  it('runs the full pipeline end to end (r6RunTool236) and guards the output', () => {
    const run = r6RunTool236(buildInput(), options);
    expect(run.ok).toBe(true);
    if (run.ok) {
      expect(isToolOutput(run.output)).toBe(true);
      expect(run.output.result.totals.calories).toBe(1000);
    }
  });

  it('fails safe on invalid input without throwing', () => {
    const run = r6RunTool236({ items: [] }, options);
    expect(run.ok).toBe(false);
    if (!run.ok) {
      expect(run.error).toBeDefined();
    }
  });

  it('fails safe on structurally invalid engine results (schema boundary)', () => {
    const malformed = {
      ...buildEngineResult(),
      totals: { calories: 1, proteinGrams: 1, carbohydrateGrams: 1, fatGrams: 1 },
    };
    expect(RestaurantMacroR6ResultSchema.safeParse(malformed).success).toBe(false);
    expect(() => r6BuildTool236Output(buildInput(), malformed as unknown as Tool236EngineResult, options))
      .toThrow(/failed validation/);
  });

  it('rejects engine results whose totals drift from the per-item sums', () => {
    const drifted = {
      ...buildEngineResult(),
      totals: { calories: 1234, proteinGrams: 50, carbohydrateGrams: 80, fatGrams: 30 },
    };
    const parsed = RestaurantMacroR6ResultSchema.safeParse(drifted);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const messages = parsed.error.issues.map((issue) => issue.message);
      expect(messages).toContain('TOOL_236_TOTALS_MISMATCH_CALORIES');
    }
  });

  it('refuses to build when input and result disagree', () => {
    const mismatched = {
      ...buildEngineResult(),
      items: [
        { ...buildEngineResult().items[0], servings: 7 },
      ],
    };
    expect(() => r6BuildTool236Output(buildInput(), mismatched as unknown as Tool236EngineResult, options))
      .toThrow(/disagree/);
  });

  it('never mutates the engine result or the input', () => {
    const engineResult = buildEngineResult();
    const engineSnapshot = structuredClone(engineResult);
    const inputSnapshot = buildInput();
    r6BuildTool236Output(buildInput(), engineResult, options);
    expect(structuredClone(engineResult)).toEqual(engineSnapshot);
    expect(buildInput()).toEqual(inputSnapshot);
  });

  it('accepts a multi-item order and sums across items', () => {
    const multi = {
      items: [
        {
          itemName: 'Grilled chicken',
          servings: 1,
          caloriesPerServing: 500,
          proteinGramsPerServing: 25,
          carbohydrateGramsPerServing: 40,
          fatGramsPerServing: 15,
          sourceReference: 'Restaurant nutrition page',
        },
        {
          itemName: 'Rice bowl',
          servings: 2,
          caloriesPerServing: 250,
          proteinGramsPerServing: 12.5,
          carbohydrateGramsPerServing: 20,
          fatGramsPerServing: 7.5,
          sourceReference: 'Restaurant nutrition page',
        },
      ],
    };
    const run = r6RunTool236(multi, options);
    expect(run.ok).toBe(true);
    if (run.ok) {
      expect(run.output.result.totals).toEqual({
        calories: 1000,
        proteinGrams: 50,
        carbohydrateGrams: 80,
        fatGrams: 30,
      });
      expect(run.output.keyFindings.find((f) => f.code === 'ITEM_COUNT')?.value).toBe(2);
    }
  });
});

describe('tool-236 R6 contract — draft evaluation, sources, links, CSV', () => {
  it('classifies an empty draft as EMPTY / NOT_AVAILABLE', () => {
    const evaluation = evaluateTool236Draft({ items: [] });
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.readiness).toBe('NOT_AVAILABLE');
    expect(evaluation.reasonEn).toMatch(/have been entered yet/i);
    expect(evaluation.reasonAr.length).toBeGreaterThan(0);
  });

  it('classifies an incomplete item as PARTIAL with the missing fields listed', () => {
    const evaluation = evaluateTool236Draft({
      items: [{ itemName: 'Menu item' }],
    });
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.readiness).toBe('NOT_AVAILABLE');
    expect(evaluation.invalidFields).toContain('items[0].servings');
    expect(evaluation.invalidFields).toContain('items[0].sourceReference');
  });

  it('classifies an out-of-range value as INVALID and takes precedence over PARTIAL', () => {
    const evaluation = evaluateTool236Draft({
      items: [{
        itemName: 'Menu item',
        servings: 99,
        caloriesPerServing: 500,
        proteinGramsPerServing: 25,
        carbohydrateGramsPerServing: 40,
        fatGramsPerServing: 15,
        sourceReference: 'Restaurant nutrition page',
      }],
    });
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.invalidFields).toContain('items[0].servings');
  });

  it('classifies a complete draft as FULL / READY', () => {
    const evaluation = evaluateTool236Draft(buildInput());
    expect(evaluation.state).toBe('FULL');
    expect(evaluation.readiness).toBe('READY');
    expect(evaluation.invalidFields).toEqual([]);
  });

  it('keeps declared sources empty (no evidence-registry entries created here)', () => {
    expect(TOOL_236_SOURCES).toEqual([]);
  });

  it('declares cross-tool links as manual re-entry only', () => {
    expect(TOOL_236_CROSS_TOOL_LINKS.length).toBeGreaterThan(0);
    for (const link of TOOL_236_CROSS_TOOL_LINKS) {
      expect(link.transfer).toBe('manual-reentry');
    }
  });

  it('exports CSV with per-item rows and a totals row', () => {
    const output = build();
    const csv = buildTool236Csv(output);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(3); // header + 1 item + totals
    expect(lines[0]).toContain('item_name');
    expect(lines[1]).toContain('Menu item');
    expect(lines[2]).toContain('TOTALS');
    expect(lines[2]).toContain('1000');
  });
});
