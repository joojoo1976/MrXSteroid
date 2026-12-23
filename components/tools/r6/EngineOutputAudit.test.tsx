import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { KeyFinding, ToolOutput } from '@/lib/tools/contracts';
import EngineOutputAudit from './EngineOutputAudit';

afterEach(() => cleanup());

const finding = (overrides: Partial<KeyFinding> = {}): KeyFinding => ({
  code: 'RESULT',
  labelAr: 'النتيجة',
  labelEn: 'Result',
  value: '10 mg',
  severity: 'info',
  ...overrides,
});

function output(findings: KeyFinding[] = [finding()]): ToolOutput<{ value: number }> {
  const now = new Date().toISOString();
  return {
    toolId: 'tool-999',
    toolSlug: 'tool-999-test',
    calculatedAt: now,
    locale: 'en',
    unitSystem: 'metric',
    accessTier: 'free',
    snapshotType: 'draft',
    result: { value: 10 },
    provenance: {
      source: 'manual',
      recordedAt: now,
      timezone: 'UTC',
      unit: 'mg',
      measurementMethod: 'Deterministic test method',
      confidence: null,
      dataQuality: 'not_assessed',
    },
    keyFindings: findings,
    seoLinks: {
      prevTool: { titleAr: 'السابق', titleEn: 'Previous', slug: 'tool-998-test' },
      nextTool: { titleAr: 'التالي', titleEn: 'Next', slug: 'tool-1000-test' },
    },
  };
}

describe('EngineOutputAudit', () => {
  it('renders a consistent deterministic summary with an explicit knowledge boundary', () => {
    render(<EngineOutputAudit output={output()} locale="en" />);

    expect(screen.getByRole('heading', { name: 'Deterministic result audit' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Structurally consistent');
    expect(screen.getByText(/Key findings recorded: 1/)).toBeInTheDocument();
    expect(screen.getByText(/Knowledge boundary:/)).toBeInTheDocument();
    expect(screen.getByText(/calls no AI model/)).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Audit issues' })).not.toBeInTheDocument();
  });

  it('renders structural warnings without escalating them to contradictions', () => {
    render(<EngineOutputAudit output={output([finding({ value: '10' }), finding({ value: '10' })])} locale="en" />);

    expect(screen.getByRole('status')).toHaveTextContent('Structural warnings');
    expect(screen.getByRole('list', { name: 'Audit issues' })).toBeInTheDocument();
    expect(screen.getByText(/Warning:/)).toBeInTheDocument();
    expect(screen.getByText(/repeated with the same value/)).toBeInTheDocument();
    expect(screen.queryByText(/Contradiction:/)).not.toBeInTheDocument();
  });

  it('renders a conflicting repeated code as a contradiction', () => {
    const { container } = render(<EngineOutputAudit output={output([finding({ value: '10' }), finding({ value: '11' })])} locale="en" />);

    expect(screen.getByRole('status')).toHaveTextContent('Structural contradiction');
    expect(screen.getByText(/Contradiction:/)).toBeInTheDocument();
    expect(screen.getByText(/carries conflicting values/)).toBeInTheDocument();
    expect(container.querySelector('[data-r6-engine-audit="CONTRADICTORY"]')).not.toBeNull();
  });

  it('uses the Arabic UI and Arabic audit text when the output locale is Arabic', () => {
    const { container } = render(<EngineOutputAudit output={output()} locale="ar" />);

    expect(screen.getByRole('heading', { name: 'تدقيق النتيجة الحتمية' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('متسق بنيويًا');
    expect(screen.getByText(/عدد النتائج المفتاحية المسجلة: 1/)).toBeInTheDocument();
    expect(screen.getByText(/حدود المعرفة:/)).toBeInTheDocument();
    expect(container.querySelector('section')).toHaveAttribute('aria-label', 'تدقيق النتيجة الحتمية');
  });

  it('declares when no method or findings are available instead of implying completeness', () => {
    const data = output([]);
    data.provenance.measurementMethod = undefined;
    render(<EngineOutputAudit output={data} locale="en" />);

    expect(screen.getByText('No key findings were declared. The tool-specific result payload remains the only structured record.')).toBeInTheDocument();
    expect(screen.getByText(/did not declare a measurement or processing method/)).toBeInTheDocument();
    expect(screen.getByText('No key findings were declared; the result payload remains the only structured record.')).toBeInTheDocument();
  });
});
