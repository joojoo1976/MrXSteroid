import { describe, expect, it } from 'vitest';
import type { KeyFinding } from '@/lib/tools/contracts';
import { requireTool } from '@/lib/tools/registry';
import {
  calculateUserAssayMassV6,
  UserAssayMassInputSchema,
} from '@/lib/tools/engines/tool-142-compound-purity-active-yield-estimator.v6';
import { auditEngineOutput } from './engine-output-audit';
import {
  r6AssayMassResultSchema,
  r6BuildAssayMassOutput,
  r6RunAssayMass,
  TOOL_142_SLUG,
  type R6AssayMassBuildOptions,
} from './tool-142-assay-mass-pipeline';

const CALCULATED_AT = '2026-12-05T12:00:00.000Z';
const options: R6AssayMassBuildOptions = {
  calculatedAt: CALCULATED_AT,
  locale: 'en',
  unitSystem: 'metric',
  snapshotType: 'draft',
};

const validInput = {
  sampleMass: 100,
  massUnit: 'g' as const,
  assayPercent: 92,
  statedUncertaintyPercentPoints: 1.5,
  uncertaintyDescription: 'Expanded uncertainty as stated on the report; coverage is not interpreted here',
  sourceReference: 'Lab report LAB-2026-17, page 2',
  methodDescription: 'User-transcribed chromatographic assay result',
  reportDate: '2026-08-11',
};

function build(overrides: Partial<typeof validInput> = {}) {
  const input = UserAssayMassInputSchema.parse({ ...validInput, ...overrides });
  const engineResult = calculateUserAssayMassV6(input);
  return {
    input,
    engineResult,
    output: r6BuildAssayMassOutput(input, engineResult, options),
  };
}

function findings(output: ReturnType<typeof build>['output'], replacements: KeyFinding[]) {
  return { ...output, keyFindings: replacements };
}

describe('Tool 142 canonical envelope pipeline', () => {
  it('wraps the authoritative engine result without recalculating or replacing it', () => {
    const { engineResult, output } = build();
    const tool = requireTool(TOOL_142_SLUG);

    expect(output.toolSlug).toBe(TOOL_142_SLUG);
    expect(output.toolId).toBe(tool.toolId);
    expect(output.accessTier).toBe(tool.accessTier);
    expect(output.result).toBe(engineResult);
    expect(output.result.centralMass).toBe(92);
    expect(output.result.lowerArithmeticBound).toBe(90.5);
    expect(output.result.upperArithmeticBound).toBe(93.5);
    expect(output.provenance).toMatchObject({
      source: 'manual',
      recordedAt: '2026-08-11T00:00:00.000Z',
      timezone: 'UTC',
      unit: 'g',
      confidence: null,
      dataQuality: 'not_assessed',
    });
    expect(output.provenance.measurementMethod).toContain('no independent assay verification');
    expect(output.keyFindings.map((finding) => finding.code)).toEqual([
      'RESULT_STATUS',
      'CENTRAL_MASS',
      'ARITHMETIC_BOUNDS',
      'ASSAY_BASIS',
    ]);
    expect(output.keyFindings.find((finding) => finding.code === 'CENTRAL_MASS')?.value).toBe('92 g');
    expect(output.seoLinks.prevTool.slug).toBeTruthy();
    expect(output.seoLinks.nextTool.slug).toBeTruthy();
  });

  it('runs the full path and leaves a consistent, auditable envelope', () => {
    const run = r6RunAssayMass(validInput, options);
    expect(run.ok).toBe(true);
    if (!run.ok) return;

    const audit = auditEngineOutput(run.output, { now: CALCULATED_AT });
    expect(audit.state).toBe('CONSISTENT');
    expect(audit.issues).toEqual([]);
    expect(audit.method.declared).toBe(true);
    expect(audit.summary.findingCount).toBe(4);
    expect(audit.boundary.en).toContain('Knowledge boundary');
  });

  it('fails safely before building an envelope from invalid input', () => {
    const run = r6RunAssayMass({ ...validInput, sourceReference: '   ' }, options);
    expect(run.ok).toBe(false);
    if (!run.ok) {
      expect(run.error).toBeTruthy();
    }
  });

  it('rejects a malformed engine result instead of wrapping it', () => {
    const { input, engineResult } = build();
    const malformed = { ...engineResult, centralMass: 200 };
    expect(r6AssayMassResultSchema.safeParse(malformed).success).toBe(false);
    expect(() => r6BuildAssayMassOutput(input, malformed, options)).toThrow(/result failed validation/);
  });

  it('rejects mismatched input and engine result metadata', () => {
    const { input, engineResult } = build();
    expect(() => r6BuildAssayMassOutput({ ...input, assayPercent: 91 }, engineResult, options))
      .toThrow(/disagree/);
  });

  it('reports identical duplicate findings as a warning without changing the result', () => {
    const { output } = build();
    const first = output.keyFindings[0];
    const audit = auditEngineOutput(findings(output, [first, { ...first }]), { now: CALCULATED_AT });

    expect(audit.state).toBe('WARNINGS');
    expect(audit.issues.map((issue) => issue.code)).toContain('DUPLICATE_FINDING_CODE');
    expect(audit.issues.every((issue) => issue.severity === 'warning')).toBe(true);
  });

  it('reports conflicting duplicates as a contradiction without changing the result', () => {
    const { output } = build();
    const first = output.keyFindings[0];
    const audit = auditEngineOutput(findings(output, [first, { ...first, value: 'CHANGED' }]), { now: CALCULATED_AT });

    expect(audit.state).toBe('CONTRADICTORY');
    expect(audit.issues.map((issue) => issue.code)).toContain('CONFLICTING_FINDING_CODE');
    expect(output.result.centralMass).toBe(92);
  });

  it.each([
    ['empty label', (output: ReturnType<typeof build>['output']) => ({
      ...output,
      keyFindings: [{ ...output.keyFindings[0], labelEn: '' }, ...output.keyFindings.slice(1)],
    }), 'EMPTY_FINDING_LABEL'],
    ['empty value', (output: ReturnType<typeof build>['output']) => ({
      ...output,
      keyFindings: [{ ...output.keyFindings[0], value: '' }, ...output.keyFindings.slice(1)],
    }), 'EMPTY_FINDING_VALUE'],
    ['unknown severity', (output: ReturnType<typeof build>['output']) => ({
      ...output,
      keyFindings: [{ ...output.keyFindings[0], severity: 'critical' as KeyFinding['severity'] }, ...output.keyFindings.slice(1)],
    }), 'INVALID_FINDING_SEVERITY'],
    ['missing provenance unit', (output: ReturnType<typeof build>['output']) => ({
      ...output,
      provenance: { ...output.provenance, unit: '' },
    }), 'PROVENANCE_UNIT_MISSING'],
    ['invalid calculation timestamp', (output: ReturnType<typeof build>['output']) => ({
      ...output,
      calculatedAt: 'not-a-timestamp',
    }), 'INVALID_CALCULATION_TIME'],
    ['reversed reference range', (output: ReturnType<typeof build>['output']) => ({
      ...output,
      provenance: { ...output.provenance, referenceRange: { low: 100, high: 0, unit: 'g' } },
    }), 'REFERENCE_RANGE_REVERSED'],
  ])('surfaces %s as a structural issue', (_label, mutate, code) => {
    const { output } = build();
    const audit = auditEngineOutput(mutate(output), { now: CALCULATED_AT });

    expect(audit.state === 'CONSISTENT').toBe(false);
    expect(audit.issues.map((issue) => issue.code)).toContain(code);
  });

  it('flags a stale envelope only when a caller injects a later clock', () => {
    const { output } = build();
    const later = new Date(Date.parse(CALCULATED_AT) + 31 * 24 * 60 * 60 * 1000).toISOString();

    expect(auditEngineOutput(output, { now: CALCULATED_AT }).issues).toEqual([]);
    expect(auditEngineOutput(output, { now: later }).issues.map((issue) => issue.code)).toContain('STALE_RESULT');
  });

  it('does not mutate the engine result or the envelope while auditing', () => {
    const { output } = build();
    const snapshot = structuredClone(output);
    const audit = auditEngineOutput(output, { now: CALCULATED_AT });

    expect(audit.state).toBe('CONSISTENT');
    expect(output).toEqual(snapshot);
    expect(output.result).toEqual(snapshot.result);
  });
});
