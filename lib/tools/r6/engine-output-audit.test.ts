import { describe, expect, it } from 'vitest';
import type { KeyFinding, ToolOutput } from '../contracts';
import {
  ENGINE_OUTPUT_FUTURE_TOLERANCE_MS,
  ENGINE_OUTPUT_STALE_AFTER_MS,
  auditEngineOutput,
} from './engine-output-audit';

const NOW = '2026-12-05T12:00:00.000Z';

const finding = (overrides: Partial<KeyFinding> = {}): KeyFinding => ({
  code: 'RESULT',
  labelAr: 'النتيجة',
  labelEn: 'Result',
  value: '10 mg',
  severity: 'info',
  ...overrides,
});

function output(overrides: Partial<ToolOutput<{ value: number }>> = {}): ToolOutput<{ value: number }> {
  return {
    toolId: 'tool-999',
    toolSlug: 'tool-999-test',
    calculatedAt: '2026-12-05T11:00:00.000Z',
    locale: 'en',
    unitSystem: 'metric',
    accessTier: 'free',
    snapshotType: 'draft',
    result: { value: 10 },
    provenance: {
      source: 'manual',
      recordedAt: '2026-12-05T10:59:00.000Z',
      timezone: 'UTC',
      unit: 'mg',
      measurementMethod: 'Deterministic test method',
      confidence: null,
      dataQuality: 'not_assessed',
      referenceRange: { low: 5, high: 15, unit: 'mg' },
    },
    keyFindings: [finding()],
    seoLinks: {
      prevTool: { titleAr: 'السابق', titleEn: 'Previous', slug: 'tool-998-test' },
      nextTool: { titleAr: 'التالي', titleEn: 'Next', slug: 'tool-1000-test' },
    },
    ...overrides,
  };
}

const withFindings = (findings: KeyFinding[]) => output({ keyFindings: findings });

describe('auditEngineOutput', () => {
  it('returns a consistent audit and a deterministic bilingual summary', () => {
    const audit = auditEngineOutput(withFindings([
      finding({ code: 'A', severity: 'important', value: '1' }),
      finding({ code: 'B', severity: 'monitor', value: '2' }),
      finding({ code: 'C', severity: 'info', value: '3' }),
    ]), { now: NOW });

    expect(audit.state).toBe('CONSISTENT');
    expect(audit.issues).toEqual([]);
    expect(audit.summary.findingCount).toBe(3);
    expect(audit.summary.counts).toEqual({ important: 1, monitor: 1, info: 1 });
    expect(audit.summary.highestSeverity).toBe('important');
    expect(audit.summary.textEn).toContain('Key findings recorded: 3');
    expect(audit.summary.textAr).toContain('عدد النتائج المفتاحية المسجلة: 3');
    expect(audit.method).toEqual({ declared: true, text: 'Deterministic test method' });
    expect(audit.boundary.en).toContain('Knowledge boundary');
    expect(audit.boundary.ar).toContain('حدود المعرفة');
  });

  it('flags a repeated code with identical value and labels as a warning, not a contradiction', () => {
    const audit = auditEngineOutput(withFindings([
      finding({ code: 'A', value: '10' }),
      finding({ code: 'A', value: '10' }),
    ]), { now: NOW });

    expect(audit.state).toBe('WARNINGS');
    expect(audit.issues.map((item) => item.code)).toContain('DUPLICATE_FINDING_CODE');
    expect(audit.issues.every((item) => item.severity === 'warning')).toBe(true);
    expect(audit.summary.findingCount).toBe(2);
  });

  it('treats a repeated code with a different value as a structural contradiction', () => {
    const audit = auditEngineOutput(withFindings([
      finding({ code: 'A', value: '10' }),
      finding({ code: 'A', value: '11' }),
    ]), { now: NOW });

    expect(audit.state).toBe('CONTRADICTORY');
    expect(audit.issues).toEqual(expect.arrayContaining([
      expect.objectContaining({ code: 'CONFLICTING_FINDING_CODE', severity: 'contradiction' }),
    ]));
  });

  it('does not collapse codes that differ only by a label change into the same result', () => {
    const audit = auditEngineOutput(withFindings([
      finding({ code: 'A', labelEn: 'Result A', labelAr: 'النتيجة أ', value: '10' }),
      finding({ code: 'A', labelEn: 'Result B', labelAr: 'النتيجة ب', value: '10' }),
    ]), { now: NOW });

    expect(audit.state).toBe('CONTRADICTORY');
    expect(audit.issues.map((item) => item.code)).toContain('CONFLICTING_FINDING_CODE');
  });

  it('reports empty labels, empty values and unknown severities without hiding the findings', () => {
    const audit = auditEngineOutput(withFindings([
      finding({ code: 'A', labelAr: '', labelEn: 'Result', value: '' }),
      finding({ code: 'B', severity: 'critical' as KeyFinding['severity'] }),
    ]), { now: NOW });

    expect(audit.state).toBe('WARNINGS');
    expect(audit.issues.map((item) => item.code)).toEqual(expect.arrayContaining([
      'EMPTY_FINDING_LABEL',
      'EMPTY_FINDING_VALUE',
      'INVALID_FINDING_SEVERITY',
    ]));
    expect(audit.summary.findingCount).toBe(2);
    expect(audit.summary.unclassifiedCount).toBe(1);
    expect(audit.summary.counts.info).toBe(1);
  });

  it('rejects unparseable calculation and record timestamps', () => {
    const audit = auditEngineOutput(output({ calculatedAt: 'not-a-date' }), { now: NOW });

    expect(audit.state).toBe('CONTRADICTORY');
    expect(audit.issues.map((item) => item.code)).toContain('INVALID_CALCULATION_TIME');
  });

  it('warns when inputs were recorded after the calculation', () => {
    const audit = auditEngineOutput(output({
      calculatedAt: '2026-12-05T11:00:00.000Z',
      provenance: { ...output().provenance, recordedAt: '2026-12-05T11:05:00.000Z' },
    }), { now: NOW });

    expect(audit.state).toBe('WARNINGS');
    expect(audit.issues.map((item) => item.code)).toContain('RECORDED_AFTER_CALCULATION');
  });

  it('warns on future and stale calculations only when a clock is injected', () => {
    const future = auditEngineOutput(output({ calculatedAt: new Date(Date.parse(NOW) + ENGINE_OUTPUT_FUTURE_TOLERANCE_MS + 1000).toISOString() }), { now: NOW });
    expect(future.issues.map((item) => item.code)).toContain('FUTURE_CALCULATION_TIME');

    const stale = auditEngineOutput(output({ calculatedAt: new Date(Date.parse(NOW) - ENGINE_OUTPUT_STALE_AFTER_MS - 1000).toISOString() }), { now: NOW });
    expect(stale.issues.map((item) => item.code)).toContain('STALE_RESULT');

    const withoutClock = auditEngineOutput(output({ calculatedAt: '2020-01-01T00:00:00.000Z' }));
    expect(withoutClock.issues.map((item) => item.code)).not.toContain('STALE_RESULT');
  });

  it('rejects reversed reference ranges and flags a missing range unit', () => {
    const audit = auditEngineOutput(output({
      provenance: { ...output().provenance, referenceRange: { low: 20, high: 10, unit: '' } },
    }), { now: NOW });

    expect(audit.state).toBe('CONTRADICTORY');
    expect(audit.issues.map((item) => item.code)).toEqual(expect.arrayContaining([
      'REFERENCE_RANGE_REVERSED',
      'REFERENCE_RANGE_UNIT_MISSING',
    ]));
  });

  it('treats a missing provenance unit as a contradiction', () => {
    const audit = auditEngineOutput(output({
      provenance: { ...output().provenance, unit: '   ' },
    }), { now: NOW });

    expect(audit.state).toBe('CONTRADICTORY');
    expect(audit.issues.map((item) => item.code)).toContain('PROVENANCE_UNIT_MISSING');
  });

  it('states limitations when no method and no findings are declared', () => {
    const audit = auditEngineOutput(output({
      keyFindings: [],
      provenance: { ...output().provenance, measurementMethod: undefined },
    }), { now: NOW });

    expect(audit.summary.findingCount).toBe(0);
    expect(audit.method).toEqual({ declared: false, text: null });
    expect(audit.limitations.map((item) => item.en)).toEqual(expect.arrayContaining([
      expect.stringContaining('did not declare a measurement or processing method'),
      expect.stringContaining('No key findings were declared'),
    ]));
    expect(audit.state).toBe('CONSISTENT');
  });

  it('does not let a non-array finding collection pass silently', () => {
    const audit = auditEngineOutput(output({ keyFindings: undefined as unknown as KeyFinding[] }), { now: NOW });

    expect(audit.state).toBe('CONTRADICTORY');
    expect(audit.issues.map((item) => item.code)).toContain('INVALID_FINDINGS_COLLECTION');
  });
});
