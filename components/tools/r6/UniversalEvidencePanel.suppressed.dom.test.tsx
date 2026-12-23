import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { UniversalEvidencePanel } from './UniversalEvidencePanel';
import { TOOL_074_EVIDENCE } from '@/lib/tools/tool-074-blood-pressure-tracker/evidence';
import { CONTRACT_CLAIMS_BY_NUMBER, buildContractInventoryPack } from './suppressed-fixture';

afterEach(() => cleanup());

describe('UniversalEvidencePanel — claim-level and suppressed claims', () => {
  it('renders the Tool 074 claim-level pack in Arabic with working source links', () => {
    render(
      <UniversalEvidencePanel
        locale="ar"
        toolId="tool-074-blood-pressure-tracker"
        toolTitleEn="Blood Pressure Tracker"
        toolTitleAr="متتبع ضغط الدم"
        categorySlug="medical-monitoring"
        pack={TOOL_074_EVIDENCE}
      />,
    );

    const section = screen.getByTestId('universal-evidence');
    expect(section).toHaveAttribute('dir', 'rtl');
    expect(section).toHaveAttribute('data-evidence-level', 'E3');
    expect(screen.getAllByTestId('evidence-claim')).toHaveLength(6);
    expect(screen.getAllByTestId('evidence-source')).toHaveLength(5);
    expect(screen.getByTestId('tool-qa')).toBeTruthy();
    expect(screen.queryAllByText('SUPPRESSED')).toHaveLength(0);
    const links = screen.getAllByRole('link').filter((link) => link.getAttribute('href')?.startsWith('https://'));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('labels every suppressed contract claim and never presents it as evidence', () => {
    const pack = buildContractInventoryPack();
    render(
      <UniversalEvidencePanel
        locale="en"
        toolId="tool-056-mini-pct-calculator"
        toolTitleEn="Mini PCT Calculator"
        toolTitleAr="حاسبة PCT المصغرة"
        categorySlug="cycle-management"
        pack={pack}
      />,
    );

    const section = screen.getByTestId('universal-evidence');
    expect(section).toHaveAttribute('dir', 'ltr');
    expect(section).toHaveAttribute('data-evidence-level', 'E2');
    const claims = screen.getAllByTestId('evidence-claim');
    expect(claims).toHaveLength(CONTRACT_CLAIMS_BY_NUMBER['056']!.length);
    for (const claim of claims) expect(claim).toHaveAttribute('data-suppressed', 'true');
    expect(screen.getAllByText('SUPPRESSED')).toHaveLength(claims.length);
    expect(screen.queryAllByText('NOT_VERIFIED')).toHaveLength(0);
    expect(screen.queryByTestId('tool-qa')).toBeNull();
    expect(
      screen.getAllByText(/recorded in the tool contract but suppressed/i).length,
    ).toBe(claims.length);
  });

  it('keeps Q&A closed on owner-blocked tools 075 and 076', () => {
    for (const toolId of ['tool-075-genius12', 'tool-076-genius12']) {
      const view = render(
        <UniversalEvidencePanel
          locale="en"
          toolId={toolId}
          toolTitleEn="Blocked tool"
          toolTitleAr="أداة محجوبة"
          categorySlug="medical-monitoring"
        />,
      );
      expect(view.queryByTestId('tool-qa')).toBeNull();
      view.unmount();
    }
  });
});
