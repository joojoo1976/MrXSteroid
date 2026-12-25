import { describe, expect, it } from 'vitest';
import { AiExplainRequestSchema } from './contracts';

const finding = (index: number) => ({
  code: 'F' + index,
  labelAr: 'قيمة',
  labelEn: 'Value',
  value: String(index),
  severity: 'info',
});

describe('AiExplainRequestSchema', () => {
  it('strips non-contract fields at every level before the runtime sees them', () => {
    const parsed = AiExplainRequestSchema.parse({
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en',
      question: 'Explain the attached result.',
      patientName: 'PRIVATE-PATIENT',
      context: {
        provenanceLine: 'engine: deterministic',
        rawInputs: { weightKg: 99, secret: 'PRIVATE-RAW-INPUT' },
        findings: [{ ...finding(0), secret: 'PRIVATE-FINDING' }],
      },
    });
    expect(parsed).toEqual({
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en',
      question: 'Explain the attached result.',
      context: {
        provenanceLine: 'engine: deterministic',
        findings: [finding(0)],
      },
    });
    expect(JSON.stringify(parsed)).not.toContain('PRIVATE');
  });

  it('enforces the 16-finding cap at the HTTP boundary', () => {
    const base = {
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en' as const,
      context: { findings: Array.from({ length: 16 }, (_, index) => finding(index)) },
    };
    expect(AiExplainRequestSchema.safeParse(base).success).toBe(true);
    const over = { ...base, context: { findings: [...base.context.findings, finding(16)] } };
    expect(AiExplainRequestSchema.safeParse(over).success).toBe(false);
  });

  it('rejects suppressed markers and links in findings or provenance', () => {
    const base = {
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en' as const,
      context: { findings: [finding(0)] },
    };
    for (const unsafe of ['https://evil.example', 'SUPPRESSED claim', 'PENDING_SPECIALIST_APPROVAL', 'CLAIM-ABC-1']) {
      expect(AiExplainRequestSchema.safeParse({
        ...base,
        context: { findings: [{ ...finding(0), value: unsafe }] },
      }).success).toBe(false);
      expect(AiExplainRequestSchema.safeParse({
        ...base,
        context: { ...base.context, provenanceLine: unsafe },
      }).success).toBe(false);
    }
  });

  it('rejects overlong values and an unsupported locale', () => {
    expect(AiExplainRequestSchema.safeParse({ toolSlug: 't', locale: 'fr' }).success).toBe(false);
    expect(AiExplainRequestSchema.safeParse({
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en',
      context: { findings: [{ ...finding(0), value: 'x'.repeat(141) }] },
    }).success).toBe(false);
  });
});
