import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { UniversalEvidencePanel } from './UniversalEvidencePanel';
import { buildUniversalEvidencePack } from '@/lib/tools/evidence/universal-evidence';
import { TOOL_036_EVIDENCE } from '@/lib/tools/tool-036-v4/evidence';

afterEach(() => cleanup());

describe('UniversalEvidencePanel', () => {
  it('renders the complete Tool 036 source and claim register', () => {
    render(
      <UniversalEvidencePanel
        locale="ar"
        toolId="tool-036-v4"
        toolTitleEn="Injection Schedule & Site Rotation — V4"
        toolTitleAr="جدول الحقن وتدوير المواقع — V4"
        categorySlug="injection-formulation"
        pack={TOOL_036_EVIDENCE}
      />,
    );

    const section = screen.getByTestId('universal-evidence');
    expect(section).toHaveAttribute('dir', 'rtl');
    expect(section).toHaveAttribute('data-evidence-level', 'E3');
    expect(screen.getByRole('heading', { name: 'معلومات كاملة ومصادر موثوقة' })).toBeInTheDocument();
    expect(screen.getAllByTestId('evidence-claim')).toHaveLength(40);
    expect(screen.getAllByTestId('evidence-source')).toHaveLength(40);
    expect(screen.getByText(/الادعاءات والمصادر \(40 ادعاء · 40 مصدر\)/)).toBeInTheDocument();
    expect(screen.getByText(/سجل المصادر الكامل \(40\)/)).toBeInTheDocument();
    expect(screen.getByText(/السلامة والأعلام الحمراء/)).toBeInTheDocument();
    expect(screen.getByText(/سياسة المعلومات للزائر/)).toBeInTheDocument();
  });

  it('opens a working external link with safe rel attributes and never invents one', () => {
    render(
      <UniversalEvidencePanel
        locale="en"
        toolId="tool-036-v4"
        toolTitleEn="Injection Schedule & Site Rotation — V4"
        toolTitleAr="جدول الحقن وتدوير المواقع — V4"
        pack={TOOL_036_EVIDENCE}
      />,
    );

    const links = screen.getAllByRole('link', { name: /Open original source/i });
    expect(links.length).toBe(37);
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link.getAttribute('href')).toMatch(/^https:\/\//);
    }
    expect(screen.getAllByText('No published original link')).toHaveLength(3);
  }, 30000);

  it('renders a generic pack with E2 and states that claim-level support is pending', () => {
    const pack = buildUniversalEvidencePack({
      toolId: 'tool-999-example',
      toolTitleEn: 'Example tool',
      toolTitleAr: 'أداة مثال',
      categorySlug: 'nutrition',
    });
    render(
      <UniversalEvidencePanel
        locale="en"
        toolId="tool-999-example"
        toolTitleEn="Example tool"
        toolTitleAr="أداة مثال"
        categorySlug="nutrition"
        pack={pack}
      />,
    );

    expect(screen.getByTestId('universal-evidence')).toHaveAttribute('data-evidence-level', 'E2');
    expect(screen.getByText(/No claim-level health claims are registered for this tool yet/i)).toBeInTheDocument();
    expect(screen.getByText(/0\/0 claims sourced/i)).toBeInTheDocument();
    expect(screen.queryAllByTestId('evidence-claim')).toHaveLength(0);
    expect(screen.getAllByTestId('evidence-source').length).toBeGreaterThan(0);
  });

  it('labels a claim whose source is missing as NOT_VERIFIED', () => {
    const pack = buildUniversalEvidencePack({
      toolId: 'tool-bad-source',
      toolTitleEn: 'Bad source',
      toolTitleAr: 'مصدر مفقود',
      categorySlug: 'nutrition',
      claims: [
        {
          id: 'claim-missing',
          domain: 'governance',
          claimEn: 'This claim has no source.',
          claimAr: 'هذا الادعاء بلا مصدر.',
          valueEn: '—',
          valueAr: '—',
          sourceIds: ['does-not-exist'],
          confidence: 'None',
          uncertaintyEn: 'Unresolved.',
          uncertaintyAr: 'غير محسوم.',
        },
      ],
    });
    render(
      <UniversalEvidencePanel
        locale="en"
        toolId="tool-bad-source"
        toolTitleEn="Bad source"
        toolTitleAr="مصدر مفقود"
        categorySlug="nutrition"
        pack={pack}
      />,
    );
    expect(screen.getByText('NOT_VERIFIED')).toBeInTheDocument();
    expect(screen.getByText(/1 claim\(s\) have no matching source/i)).toBeInTheDocument();
  });
});
