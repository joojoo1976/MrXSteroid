import { afterEach, describe, expect, it } from 'vitest';
import { getToolResultContext, publishToolResult, type ToolResultFinding } from './tool-result-store';

const finding = (code: string): ToolResultFinding => ({
  code,
  labelAr: 'قيمة',
  labelEn: 'Value',
  value: '1',
  severity: 'info',
});

describe('tool-result-store', () => {
  afterEach(() => {
    publishToolResult('tool-test', []);
    publishToolResult('tool-test-2', []);
  });

  it('keeps the latest published result per tool and clears it on empty publish', () => {
    publishToolResult('tool-test', [finding('A')], 'engine line');
    expect(getToolResultContext('tool-test').findings.map((f) => f.code)).toEqual(['A']);
    expect(getToolResultContext('tool-test').provenanceLine).toBe('engine line');

    publishToolResult('tool-test', [finding('B')]);
    expect(getToolResultContext('tool-test').findings.map((f) => f.code)).toEqual(['B']);

    publishToolResult('tool-test', []);
    expect(getToolResultContext('tool-test')).toEqual({ findings: [] });
  });

  it('keeps tools isolated from each other', () => {
    publishToolResult('tool-test', [finding('A')]);
    publishToolResult('tool-test-2', [finding('B')]);
    expect(getToolResultContext('tool-test').findings[0].code).toBe('A');
    expect(getToolResultContext('tool-test-2').findings[0].code).toBe('B');
  });

  it('caps attached findings at the API contract limit', () => {
    publishToolResult('tool-test', Array.from({ length: 20 }, (_, index) => finding('C' + index)));
    expect(getToolResultContext('tool-test').findings).toHaveLength(16);
  });

  it('returns an empty context for a tool that never published a result', () => {
    expect(getToolResultContext('tool-never-published')).toEqual({ findings: [] });
  });

  it('drops malformed, hostile, and overlong findings instead of accepting them', () => {
    const hostile = [
      { ...finding('GOOD'), value: 'SUPPRESSED claim text' },
      { ...finding('GOOD'), value: 'https://example.test/secret' },
      { ...finding('BAD CODE'), value: '1' },
      { ...finding('GOOD'), severity: 'critical' },
      { ...finding('GOOD'), labelAr: 'x'.repeat(97) },
    ] as unknown as ToolResultFinding[];
    publishToolResult('tool-test', hostile, 'https://example.test/provenance');
    expect(getToolResultContext('tool-test')).toEqual({ findings: [] });
  });

  it('keeps only the valid findings from a partially malformed batch', () => {
    const mixed = [
      finding('A'),
      { code: 'not valid', labelAr: 'x', labelEn: 'x', value: '1', severity: 'info' },
      { ...finding('B'), value: 'CLAIM-SECRET' },
      finding('C'),
    ] as unknown as ToolResultFinding[];
    expect(publishToolResult('tool-test', mixed, 'engine line')).toBe(true);
    expect(getToolResultContext('tool-test').findings.map((f) => f.code)).toEqual(['A', 'C']);
    expect(getToolResultContext('tool-test').provenanceLine).toBe('engine line');
  });

  it('rejects a non-array or invalid tool slug without mutating another tool', () => {
    publishToolResult('tool-test', [finding('A')]);
    expect(publishToolResult('tool-test', null as unknown as ToolResultFinding[])).toBe(false);
    expect(publishToolResult('BAD SLUG', [finding('B')])).toBe(false);
    expect(getToolResultContext('tool-test').findings.map((f) => f.code)).toEqual(['A']);
  });
});