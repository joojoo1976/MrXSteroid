import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { KeyFinding, ToolOutput } from '@/lib/tools/contracts';
import type { UserAssayMassResult } from '@/lib/tools/engines/tool-142-compound-purity-active-yield-estimator.v6';
import { r6RunAssayMass } from '@/lib/tools/r6/tool-142-assay-mass-pipeline';
import Tool142AssayMassResult from './Tool142AssayMassResult';

afterEach(() => cleanup());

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

const run = r6RunAssayMass(validInput, {
  calculatedAt: '2026-12-05T12:00:00.000Z',
  locale: 'en',
  unitSystem: 'metric',
  snapshotType: 'draft',
});
if (!run.ok) throw run.error;
const baseOutput: ToolOutput<UserAssayMassResult> = run.output;

function withFindings(findings: KeyFinding[]): ToolOutput<UserAssayMassResult> {
  return { ...baseOutput, keyFindings: findings };
}

describe('Tool 142 result and audit panel', () => {
  it('renders the arithmetic result and the audit from the same envelope', () => {
    const snapshot = structuredClone(baseOutput);
    render(<Tool142AssayMassResult output={baseOutput} locale="en" displayUnit="g" />);

    expect(screen.getByRole('heading', { name: /Arithmetic result only/ })).toBeInTheDocument();
    expect(screen.getByText(/Calculated central mass/).parentElement).toHaveTextContent('92 g');
    expect(screen.getByText(/Arithmetic bounds/)).toHaveTextContent('90.5–93.5 g');
    expect(screen.getByRole('heading', { name: 'Deterministic result audit' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Structurally consistent');
    expect(screen.getByText(/Key findings recorded: 4/)).toBeInTheDocument();
    expect(document.querySelector('[data-r6-engine-audit="CONSISTENT"]')?.closest('[data-r6-tool-output]')).not.toBeNull();
    expect(screen.queryByRole('list', { name: 'Audit issues' })).not.toBeInTheDocument();
    expect(baseOutput).toEqual(snapshot);
    expect(baseOutput.result).toEqual(snapshot.result);
  });

  it('renders a duplicate warning without changing the arithmetic result', () => {
    const first = baseOutput.keyFindings[0];
    render(<Tool142AssayMassResult output={withFindings([first, { ...first }])} locale="en" displayUnit="g" />);

    expect(screen.getByRole('status')).toHaveTextContent('Structural warnings');
    expect(screen.getByText(/Warning:/)).toBeInTheDocument();
    expect(screen.getByText(/repeated with the same value/)).toBeInTheDocument();
    expect(screen.getByText(/Calculated central mass/).parentElement).toHaveTextContent('92 g');
    expect(screen.queryByText(/Contradiction:/)).not.toBeInTheDocument();
  });

  it('renders a conflicting duplicate as a contradiction without changing the arithmetic result', () => {
    const first = baseOutput.keyFindings[0];
    render(<Tool142AssayMassResult output={withFindings([first, { ...first, value: 'CHANGED' }])} locale="en" displayUnit="g" />);

    expect(screen.getByRole('status')).toHaveTextContent('Structural contradiction');
    expect(screen.getByText(/Contradiction:/)).toBeInTheDocument();
    expect(screen.getByText(/carries conflicting values/)).toBeInTheDocument();
    expect(screen.getByText(/Calculated central mass/).parentElement).toHaveTextContent('92 g');
  });

  it('keeps the envelope unit while presenting a converted display unit', () => {
    const { container } = render(<Tool142AssayMassResult output={baseOutput} locale="en" displayUnit="oz" />);

    const panel = container.querySelector('[data-r6-tool-output]');
    expect(panel).toHaveAttribute('data-r6-envelope-unit', 'g');
    expect(panel).toHaveAttribute('data-r6-display-unit', 'oz');
    expect(screen.getByText(/display only/)).toHaveTextContent('original result unit remains g');
    expect(baseOutput.result.unit).toBe('g');
    expect(baseOutput.result.centralMass).toBe(92);
  });

  it('renders Arabic audit text and the knowledge boundary with RTL-safe direction labels', () => {
    const { container } = render(
      <div dir="rtl">
        <Tool142AssayMassResult output={baseOutput} locale="ar" displayUnit="g" />
      </div>,
    );

    expect(screen.getByRole('heading', { name: /نتيجة حسابية فقط/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'تدقيق النتيجة الحتمية' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('متسق بنيويًا');
    expect(screen.getByText(/عدد النتائج المفتاحية المسجلة: 4/)).toBeInTheDocument();
    expect(screen.getByText(/حدود المعرفة:/)).toBeInTheDocument();
    expect(container.querySelector('[dir="rtl"]')).not.toBeNull();
  });

  it('renders English LTR when the English locale is used', () => {
    const { container } = render(<Tool142AssayMassResult output={baseOutput} locale="en" displayUnit="g" />);

    expect(container.querySelector('[dir="rtl"]')).toBeNull();
    expect(screen.getByText(/Knowledge boundary:/)).toBeInTheDocument();
    expect(screen.getByText(/does not establish purity/)).toBeInTheDocument();
  });
});
