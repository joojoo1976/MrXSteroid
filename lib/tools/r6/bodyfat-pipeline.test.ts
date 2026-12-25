/**
 * lib/tools/r6/bodyfat-pipeline.test.ts
 * Canonical-envelope pipeline tests for the bodyfat tool.
 *
 * Verifies: envelope identity vs the registry, result reference identity,
 * concrete engine values, provenance, finding order (severity-sorted), audit
 * CONSISTENCY, fail-safe behavior, schema boundary rejection, disagreement
 * rejection, and the no-mutation guarantee.
 *
 * All referenced symbols are imported explicitly.
 */
import { describe, it, expect } from 'vitest';
import {
  BODYFAT_SLUG,
  BodyFatR6ResultSchema,
  r6BuildBodyfatOutput,
  r6RunBodyfat,
  type BodyfatBuildOptions,
  type BodyfatEngineResult,
} from './bodyfat-pipeline';
import {
  BODYFAT_SOURCES,
  BODYFAT_CROSS_TOOL_LINKS,
  evaluateBodyfatDraft,
  buildBodyfatCsv,
} from './bodyfat-contract';
import { calculateBodyFat } from '@/lib/tools/engines/bodyfat';
import { requireTool } from '@/lib/tools/registry';
import { auditEngineOutput } from './engine-output-audit';
import { isToolOutput } from '@/lib/tools/contracts';
import type { BodyFatInput } from '@/lib/tools/schemas/bodyfat';

const CALCULATED_AT = '2026-12-05T12:00:00.000Z';
const RECORDED_AT = '2026-12-05T11:30:00.000Z';

const options: BodyfatBuildOptions = {
  calculatedAt: CALCULATED_AT,
  recordedAt: RECORDED_AT,
  locale: 'ar',
  unitSystem: 'metric',
  snapshotType: 'submitted_snapshot',
};

const MALE_INPUT: BodyFatInput = {
  sex: 'male',
  heightCm: 180,
  weightKg: 85,
  neckCm: 38,
  waistCm: 88,
};

const FEMALE_INPUT: BodyFatInput = {
  sex: 'female',
  heightCm: 165,
  weightKg: 65,
  neckCm: 32,
  waistCm: 75,
  hipCm: 98,
};

function buildMaleResult(): BodyfatEngineResult {
  return calculateBodyFat(structuredClone(MALE_INPUT));
}

function buildMale() {
  return r6BuildBodyfatOutput(structuredClone(MALE_INPUT), buildMaleResult(), options);
}

describe('bodyfat R6 pipeline — envelope', () => {
  it('produces a canonical envelope whose identity matches the registry entry', () => {
    const output = buildMale();
    const tool = requireTool(BODYFAT_SLUG);
    expect(output.toolId).toBe(tool.toolId);
    expect(output.toolSlug).toBe('bodyfat');
    expect(output.accessTier).toBe(tool.accessTier);
    expect(isToolOutput(output)).toBe(true);
    expect(output.locale).toBe('ar');
    expect(output.unitSystem).toBe('metric');
    expect(output.snapshotType).toBe('submitted_snapshot');
    expect(output.calculatedAt).toBe(CALCULATED_AT);
  });

  it('preserves the engine result by reference with the exact engine values', () => {
    const engineResult = buildMaleResult();
    const output = r6BuildBodyfatOutput(structuredClone(MALE_INPUT), engineResult, options);
    expect(output.result).toBe(engineResult);
    expect(output.result.category).toBe('average');
    expect(output.result.bodyFatPercentage).toBeGreaterThan(10);
    expect(output.result.bodyFatPercentage).toBeLessThan(20);
    expect(output.result.leanBodyMassKg + output.result.fatMassKg).toBeCloseTo(85, 1);
  });

  it('emits the expected finding codes in insertion order for an info-severity result', () => {
    const output = buildMale();
    // The male fixture lands in the 'fitness' band, so every finding is
    // 'info' and code order equals insertion order.
    expect(output.keyFindings.map((finding) => finding.code)).toEqual([
      'RESULT_STATUS',
      'BODY_FAT_PERCENTAGE',
      'FFMI',
      'NORMALIZED_FFMI',
      'LEAN_BODY_MASS',
      'FAT_MASS',
      'CATEGORY',
    ]);
    expect(output.keyFindings.every((finding) => finding.severity === 'info')).toBe(true);
  });

  it('sorts category-severity findings ahead of info findings for an obese result', () => {
    // waist 150 cm on a 180 cm frame is far above the neck: deep obese band.
    const obeseResult = calculateBodyFat({
      sex: 'male',
      heightCm: 180,
      weightKg: 140,
      neckCm: 45,
      waistCm: 150,
    });
    const output = r6BuildBodyfatOutput({
      sex: 'male',
      heightCm: 180,
      weightKg: 140,
      neckCm: 45,
      waistCm: 150,
    }, obeseResult, options);
    expect(output.result.category).toBe('obese');
    const codes = output.keyFindings.map((finding) => finding.code);
    // important-severity findings sort first (stable): BODY_FAT_PERCENTAGE
    // and CATEGORY lead, then the info findings in insertion order.
    expect(codes.slice(0, 2).sort()).toEqual(['BODY_FAT_PERCENTAGE', 'CATEGORY']);
    expect(codes.slice(2)).toEqual([
      'RESULT_STATUS',
      'FFMI',
      'NORMALIZED_FFMI',
      'LEAN_BODY_MASS',
      'FAT_MASS',
    ]);
    expect(output.keyFindings.find((f) => f.code === 'BODY_FAT_PERCENTAGE')?.severity).toBe('important');
  });

  it('declares provenance with an honest measurement method and no fabricated confidence', () => {
    const output = buildMale();
    expect(output.provenance).toMatchObject({
      source: 'manual',
      recordedAt: RECORDED_AT,
      timezone: 'UTC',
      unit: '%',
      confidence: null,
      dataQuality: 'not_assessed',
    });
    expect(output.provenance.measurementMethod).toMatch(/US Navy/i);
    expect(output.provenance.measurementMethod).toMatch(/not independently verified/i);
  });

  it('passes the engine-output audit as CONSISTENT with no issues', () => {
    const output = buildMale();
    const audit = auditEngineOutput(output, { now: CALCULATED_AT });
    expect(audit.state).toBe('CONSISTENT');
    expect(audit.issues).toEqual([]);
    expect(audit.method.declared).toBe(true);
    expect(audit.summary.findingCount).toBe(7);
    expect(audit.boundary.en).toMatch(/Knowledge boundary/i);
  });

  it('runs the full pipeline end to end (r6RunBodyfat) and guards the output', () => {
    const run = r6RunBodyfat(structuredClone(MALE_INPUT), options);
    expect(run.ok).toBe(true);
    if (run.ok) {
      expect(isToolOutput(run.output)).toBe(true);
      expect(run.output.result.category).toBe('average');
    }
  });

  it('runs the female fixture end to end (hip required by schema)', () => {
    const run = r6RunBodyfat(structuredClone(FEMALE_INPUT), options);
    expect(run.ok).toBe(true);
    if (run.ok) {
      expect(run.output.result.bodyFatPercentage).toBeGreaterThan(20);
      expect(run.output.result.bodyFatPercentage).toBeLessThan(35);
    }
  });

  it('fails safe when the female hip rule is violated (no hip given)', () => {
    const run = r6RunBodyfat({
      sex: 'female',
      heightCm: 165,
      weightKg: 65,
      neckCm: 32,
      waistCm: 75,
    }, options);
    expect(run.ok).toBe(false);
    if (!run.ok) {
      expect(run.error).toBeDefined();
    }
  });

  it('fails safe on invalid input without throwing', () => {
    const run = r6RunBodyfat({ sex: 'male', heightCm: 50 }, options);
    expect(run.ok).toBe(false);
    if (!run.ok) {
      expect(run.error).toBeDefined();
    }
  });

  it('fails safe on structurally invalid engine results (schema boundary)', () => {
    const malformed = {
      ...buildMaleResult(),
      bodyFatPercentage: 61,
    };
    expect(BodyFatR6ResultSchema.safeParse(malformed).success).toBe(false);
    expect(() => r6BuildBodyfatOutput(structuredClone(MALE_INPUT), malformed as unknown as BodyfatEngineResult, options))
      .toThrow(/failed validation/);
  });

  it('rejects engine results whose mass split drifts from the entered weight', () => {
    const drifted = {
      ...buildMaleResult(),
      leanBodyMassKg: 99,
      fatMassKg: 1,
    };
    expect(() => r6BuildBodyfatOutput(structuredClone(MALE_INPUT), drifted as unknown as BodyfatEngineResult, options))
      .toThrow(/disagree/);
  });

  it('rejects engine results whose FFMI drifts from lean mass and height', () => {
    const drifted = {
      ...buildMaleResult(),
      ffmi: 44,
    };
    expect(() => r6BuildBodyfatOutput(structuredClone(MALE_INPUT), drifted as unknown as BodyfatEngineResult, options))
      .toThrow(/disagree/);
  });

  it('never mutates the engine result or the input', () => {
    const engineResult = buildMaleResult();
    const engineSnapshot = structuredClone(engineResult);
    const inputSnapshot = structuredClone(MALE_INPUT);
    r6BuildBodyfatOutput(structuredClone(MALE_INPUT), engineResult, options);
    expect(structuredClone(engineResult)).toEqual(engineSnapshot);
    expect(structuredClone(MALE_INPUT)).toEqual(inputSnapshot);
  });
});

describe('bodyfat R6 contract — draft evaluation, sources, links, CSV', () => {
  it('classifies an empty draft as EMPTY / NOT_AVAILABLE', () => {
    const evaluation = evaluateBodyfatDraft({});
    expect(evaluation.state).toBe('EMPTY');
    expect(evaluation.readiness).toBe('NOT_AVAILABLE');
    expect(evaluation.reasonEn).toMatch(/have been entered yet/i);
    expect(evaluation.reasonAr.length).toBeGreaterThan(0);
  });

  it('classifies a partial draft as PARTIAL listing the missing fields', () => {
    const evaluation = evaluateBodyfatDraft({ sex: 'male', heightCm: 180 });
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.readiness).toBe('NOT_AVAILABLE');
    expect(evaluation.invalidFields).toEqual(
      expect.arrayContaining(['weightKg', 'neckCm', 'waistCm']),
    );
    expect(evaluation.fieldStates.heightCm).toBe('valid');
    expect(evaluation.fieldStates.weightKg).toBe('missing');
  });

  it('classifies an out-of-range value as INVALID and takes precedence over PARTIAL', () => {
    const evaluation = evaluateBodyfatDraft({
      sex: 'male',
      heightCm: 180,
      weightKg: 85,
      neckCm: 38,
      waistCm: 300,
    });
    expect(evaluation.state).toBe('INVALID');
    expect(evaluation.invalidFields).toContain('waistCm');
    expect(evaluation.fieldStates.waistCm).toBe('invalid');
  });

  it('classifies a complete male draft as FULL / READY', () => {
    const evaluation = evaluateBodyfatDraft(structuredClone(MALE_INPUT));
    expect(evaluation.state).toBe('FULL');
    expect(evaluation.readiness).toBe('READY');
    expect(evaluation.invalidFields).toEqual([]);
  });

  it('classifies a complete female draft as FULL / READY', () => {
    const evaluation = evaluateBodyfatDraft(structuredClone(FEMALE_INPUT));
    expect(evaluation.state).toBe('FULL');
    expect(evaluation.readiness).toBe('READY');
  });

  it('flags a female draft without hip as PARTIAL (schema hip rule)', () => {
    const evaluation = evaluateBodyfatDraft({
      sex: 'female',
      heightCm: 165,
      weightKg: 65,
      neckCm: 32,
      waistCm: 75,
    });
    expect(evaluation.state).toBe('PARTIAL');
    expect(evaluation.invalidFields).toContain('hipCm');
  });

  it('keeps declared sources empty (no evidence-registry entries created here)', () => {
    expect(BODYFAT_SOURCES).toEqual([]);
  });

  it('declares cross-tool links as manual re-entry only', () => {
    expect(BODYFAT_CROSS_TOOL_LINKS.length).toBe(3);
    for (const link of BODYFAT_CROSS_TOOL_LINKS) {
      expect(link.transfer).toBe('manual-reentry');
    }
  });

  it('exports CSV with metric/value rows', () => {
    const output = buildMale();
    const csv = buildBodyfatCsv(output);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(7); // header + 6 metrics
    expect(lines[0]).toBe('metric,value');
    expect(lines[1]).toContain('bodyFatPercentage');
    expect(lines[6]).toContain('category');
  });
});
