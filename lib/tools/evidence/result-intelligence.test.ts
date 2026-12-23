import { describe, expect, it } from 'vitest';
import {
  analyzeToolResult,
  isContextQaEnabled,
  resolveToolContextProfile,
  resultIntelligencePrompt,
  type ContextFinding,
} from './result-intelligence';

const NOW = '2026-12-04T12:00:00.000Z';
const BP: ContextFinding[] = [
  { code: 'BP_CATEGORY', labelAr: 'فئة ضغط الدم', labelEn: 'Blood pressure category', value: 'Normal (normal)', severity: 'info' },
  { code: 'MAP', labelAr: 'متوسط الضغط الشرياني', labelEn: 'Mean arterial pressure', value: '93 mmHg', severity: 'info' },
  { code: 'PULSE_PRESSURE', labelAr: 'ضغط النبض', labelEn: 'Pulse pressure', value: '40 mmHg', severity: 'info' },
  { code: 'FOLLOW_UP', labelAr: 'إعادة القياس', labelEn: 'Recheck', value: 'No', severity: 'info' },
];

function bp(patch: Partial<ContextFinding> = {}, code = 'MAP'): ContextFinding[] {
  return BP.map((finding) => (finding.code === code ? { ...finding, ...patch } : finding));
}

describe('R6.1 result intelligence', () => {
  it('enables Q&A only through explicit profiles and their route aliases', () => {
    expect(isContextQaEnabled('tool-074-blood-pressure-tracker')).toBe(true);
    expect(isContextQaEnabled('tool-036')).toBe(true);
    expect(isContextQaEnabled('tool-036-injection-schedule')).toBe(true);
    expect(isContextQaEnabled('tool-071-antioxidant-manager')).toBe(false);
    expect(resolveToolContextProfile('tool-036')?.slug).toBe('tool-036-v4');
  });

  it('accepts a consistent BP context without inventing an interpretation change', () => {
    const result = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: BP,
      provenanceLine: 'engine: deterministic · 2026-12-04T11:55:00.000Z',
    }, { now: NOW, evidence: { level: 'E3', claimLevelCitations: true } });
    expect(result.state).toBe('COMPLETE');
    expect(result.contradictions).toEqual([]);
    expect(result.observations).toHaveLength(4);
    expect(result.observations[0].value).toBe('Normal (normal)');
    expect(result.recommendationStatus).toBe('NOT_AVAILABLE');
    expect(result.knowledgeBoundary.claimLevelCitations).toBe(true);
    expect(result.capabilities).toHaveLength(10);
    expect(result.capabilities.find((item) => item.id === 'evidence-based-recommendations')?.status).toBe('NOT_AVAILABLE');
    expect(result.capabilities.filter((item) => item.status === 'AVAILABLE')).toHaveLength(8);
  });

  it('detects a follow-up flag that contradicts the declared severe category', () => {
    const result = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: bp({ value: 'No', severity: 'important' }, 'FOLLOW_UP').map((finding) =>
        finding.code === 'BP_CATEGORY' ? { ...finding, value: 'Severe (severe-range)', severity: 'important' } : finding),
    });
    expect(result.state).toBe('CONTRADICTORY');
    expect(result.contradictions.map((item) => item.code)).toContain('BP_FOLLOW_UP_MISMATCH');
  });

  it('detects severity drift and a MAP that is not above pulse pressure', () => {
    const result = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: bp({ value: '40 mmHg' }, 'MAP').map((finding) =>
        finding.code === 'BP_CATEGORY' ? { ...finding, severity: 'important' } : finding),
    });
    expect(result.state).toBe('CONTRADICTORY');
    expect(result.contradictions.map((item) => item.code)).toEqual(expect.arrayContaining(['BP_SEVERITY_MISMATCH', 'BP_MAP_NOT_ABOVE_PP']));
  });

  it('marks duplicate finding codes as contradictory and missing required fields as partial', () => {
    const duplicate = analyzeToolResult('tool-074-blood-pressure-tracker', { findings: [...BP, BP[1]] });
    expect(duplicate.contradictions.map((item) => item.code)).toContain('DUPLICATE_FINDING_CODE');

    const partial = analyzeToolResult('tool-074-blood-pressure-tracker', { findings: [BP[0]] });
    expect(partial.state).toBe('PARTIAL');
    expect(partial.warnings.map((item) => item.code)).toContain('MISSING_REQUIRED_FINDING');
  });

  it('warns on unknown codes, unsafe values and stale/future timestamps', () => {
    const unknown = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: [...BP, { code: 'EXTRA', labelAr: 'إضافي', labelEn: 'Extra', value: 'x', severity: 'info' }],
    });
    expect(unknown.warnings.map((item) => item.code)).toContain('UNSUPPORTED_FINDING_CODE');

    const unsafe = analyzeToolResult('tool-074-blood-pressure-tracker', { findings: bp({ value: 'https://evil.example' }) });
    expect(unsafe.contradictions.map((item) => item.code)).toContain('UNSAFE_FINDING_TEXT');

    const stale = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: BP,
      provenanceLine: 'computed at 2026-12-04T10:00:00.000Z',
    }, { now: NOW });
    expect(stale.warnings.map((item) => item.code)).toContain('STALE_CONTEXT');

    const future = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: BP,
      provenanceLine: 'computed at 2026-12-04T13:00:00.000Z',
    }, { now: NOW });
    expect(future.warnings.map((item) => item.code)).toContain('FUTURE_CONTEXT');
  });

  it('reads Arabic follow-up values without mistaking them for a contradiction', () => {
    const consistent = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: bp({ value: 'نعم', severity: 'important' }, 'FOLLOW_UP').map((finding) =>
        finding.code === 'BP_CATEGORY' ? { ...finding, value: 'شديد (severe-range)', severity: 'important' } : finding),
    });
    expect(consistent.state).toBe('COMPLETE');
    expect(consistent.contradictions).toEqual([]);

    const mismatch = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: bp({ value: 'لا', severity: 'info' }, 'FOLLOW_UP').map((finding) =>
        finding.code === 'BP_CATEGORY' ? { ...finding, value: 'شديد (severe-range)', severity: 'important' } : finding),
    });
    expect(mismatch.contradictions.map((item) => item.code)).toContain('BP_FOLLOW_UP_MISMATCH');
  });

  it('checks Tool 036 totals and rotation gaps without deriving a schedule', () => {
    const valid = analyzeToolResult('tool-036-v4', {
      findings: [
        { code: 'WEEKLY_DOSE_TOTAL', labelAr: 'الإجمالي', labelEn: 'Total', value: '250 mg', severity: 'info' },
        { code: 'ROTATION_GAP_0', labelAr: 'فجوة 0', labelEn: 'Gap 0', value: '3 days', severity: 'info' },
      ],
    });
    expect(valid.state).toBe('COMPLETE');

    const invalid = analyzeToolResult('tool-036-v4', {
      findings: [
        { code: 'WEEKLY_DOSE_TOTAL', labelAr: 'الإجمالي', labelEn: 'Total', value: '0 mg', severity: 'info' },
        { code: 'ROTATION_GAP_1', labelAr: 'فجوة 1', labelEn: 'Gap 1', value: '-2 days', severity: 'info' },
      ],
    });
    expect(invalid.state).toBe('CONTRADICTORY');
    expect(invalid.contradictions.map((item) => item.code)).toEqual(expect.arrayContaining(['T036_TOTAL_NON_POSITIVE', 'T036_GAP_NEGATIVE']));
  });

  it('stays unsupported for tools without an explicit capability profile', () => {
    const result = analyzeToolResult('tool-071-antioxidant-manager', {
      findings: [{ code: 'X', labelAr: 'س', labelEn: 'X', value: '1', severity: 'info' }],
    });
    expect(result.contextSupported).toBe(false);
    expect(result.profile).toBeNull();
    expect(result.state).toBe('PARTIAL');
    expect(result.recommendationStatus).toBe('NOT_AVAILABLE');
    expect(result.capabilities.every((item) => item.status === 'NOT_AVAILABLE')).toBe(true);
  });

  it('builds a bounded bilingual prompt block that names contradictions without fixing them', () => {
    const result = analyzeToolResult('tool-074-blood-pressure-tracker', {
      findings: bp({ value: 'No', severity: 'important' }, 'FOLLOW_UP').map((finding) =>
        finding.code === 'BP_CATEGORY' ? { ...finding, value: 'Severe (severe-range)', severity: 'important' } : finding),
    });
    const prompt = resultIntelligencePrompt(result, 'en');
    expect(prompt).toContain('CONTRADICTORY');
    expect(prompt).toContain('BP_FOLLOW_UP_MISMATCH');
    expect(prompt).toContain('Do not convert any contradiction or warning');
    expect(prompt).toContain('no recommendation is derived');
    expect(prompt).toContain('Methodology:');
    expect(resultIntelligencePrompt(result, 'ar')).toContain('لا تحوّل أي تعارض');
  });
});