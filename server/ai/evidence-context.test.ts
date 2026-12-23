import { describe, expect, it } from 'vitest';
import { getToolEvidencePack } from '@/lib/tools/evidence/tool-evidence-registry';
import { buildUniversalEvidencePack } from '@/lib/tools/evidence/universal-evidence';
import { getCategoryOfSlug } from '@/lib/tools/categories';
import { getPublishedCatalogTools } from '@/lib/tools/smartToolsCatalog4';
import { buildAiEvidenceLedger } from './evidence-context';

const context056 = {
  toolId: 'tool-059-androgen-receptor-optimizer',
  toolTitleEn: 'Androgen Receptor Optimizer',
  toolTitleAr: 'محسن مستقبلات الأندروجين',
  categorySlug: 'hormonal-health',
};

const context074 = {
  toolId: 'tool-074-blood-pressure-tracker',
  toolTitleEn: 'Blood Pressure Tracker',
  toolTitleAr: 'متتبع ضغط الدم',
  categorySlug: 'medical-monitoring',
};

describe('AI evidence ledger', () => {
  it('keeps the complete Tool 074 claim pack and the 2025 guideline', () => {
    const pack = getToolEvidencePack(context074.toolId, context074);
    if (!pack) throw new Error('missing pack');
    const ledger = buildAiEvidenceLedger(pack);
    expect(ledger.summary).toEqual({ level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 });
    expect(ledger.textEn).toContain('2025 AHA/ACC');
    expect(ledger.textEn).toContain('Claim-level citations: yes');
    expect(ledger.textEn).not.toContain('SUPPRESSED');
    expect(ledger.textEn).not.toContain('http');
  });

  it('does not claim E3 when every claim in a claim-level pack was suppressed', () => {
    const pack = getToolEvidencePack(context056.toolId, context056);
    if (!pack) throw new Error('missing inventory pack');
    const allSuppressed = {
      ...pack,
      claimLevelCitations: true,
      verification: { ...pack.verification, evidenceLevel: 'E3' as const },
      claims: pack.claims.map((claim) => ({ ...claim, suppressed: true })),
    };
    const ledger = buildAiEvidenceLedger(allSuppressed);
    expect(ledger.summary).toEqual({
      level: 'E2',
      claimLevelCitations: false,
      claimCount: 0,
      sourceCount: pack.sources.length,
    });
    expect(ledger.claims).toHaveLength(0);
    expect(ledger.textEn).toContain('Claim-level citations: no');
    expect(ledger.textEn).not.toContain('E3');
  });

  it('blocks claim-level status and names the integrity error when a source link is unresolved', () => {
    const pack = buildUniversalEvidencePack({
      toolId: 'tool-fixture-unresolved',
      toolTitleEn: 'Fixture',
      toolTitleAr: 'اختبار',
      sources: [{
        id: 's1',
        titleEn: 'Guideline',
        titleAr: 'دليل',
        publisherEn: 'Publisher',
        publisherAr: 'الناشر',
        url: 'https://example.org/guideline',
        year: '2025',
        kind: 'guideline',
        tier: 'A',
        accessedAt: '2026-12-01',
        scopeEn: 'Scope',
        scopeAr: 'النطاق',
      }],
      claims: [
        {
          id: 'c-good', domain: 'monitoring', claimEn: 'Linked claim.', claimAr: 'ادعاء مسند.',
          valueEn: '1', valueAr: '1', sourceIds: ['s1'], confidence: 'High',
          uncertaintyEn: 'None.', uncertaintyAr: 'لا يوجد.',
        },
        {
          id: 'c-ghost', domain: 'monitoring', claimEn: 'Unlinked claim.', claimAr: 'ادعاء غير مسند.',
          valueEn: '2', valueAr: '2', sourceIds: ['ghost'], confidence: 'High',
          uncertaintyEn: 'None.', uncertaintyAr: 'لا يوجد.',
        },
      ],
      claimLevelCitations: true,
      verification: { evidenceLevel: 'E3' },
    });
    const ledger = buildAiEvidenceLedger(pack);
    expect(ledger.summary.claimLevelCitations).toBe(false);
    expect(ledger.summary.level).toBe('E2');
    expect(ledger.summary.claimCount).toBe(0);
    expect(ledger.claims).toHaveLength(0);
    expect(ledger.textEn).toContain('CLAIM_SOURCE_NOT_REGISTERED');
    expect(ledger.textEn).toContain('Do not treat an affected claim as validated');
    expect(ledger.textEn).not.toContain('Linked claim.');
    expect(ledger.textEn).not.toContain('Unlinked claim.');
    expect(ledger.textEn).not.toContain('http');
  });

  it('withholds all claim text when a registered source is not HTTPS', () => {
    const pack = buildUniversalEvidencePack({
      toolId: 'tool-fixture-insecure-source',
      toolTitleEn: 'Fixture',
      toolTitleAr: 'اختبار',
      sources: [{
        id: 's1',
        titleEn: 'Guideline',
        titleAr: 'دليل',
        publisherEn: 'Publisher',
        publisherAr: 'الناشر',
        url: 'http://example.org/guideline',
        year: '2025',
        kind: 'guideline',
        tier: 'A',
        accessedAt: '2026-12-01',
        scopeEn: 'Scope',
        scopeAr: 'النطاق',
      }],
      claims: [{
        id: 'c1', domain: 'monitoring', claimEn: 'A supported-looking claim.', claimAr: 'ادعاء يبدو مسندًا.',
        valueEn: '1', valueAr: '1', sourceIds: ['s1'], confidence: 'High',
        uncertaintyEn: 'None.', uncertaintyAr: 'لا يوجد.',
      }],
      claimLevelCitations: true,
      verification: { evidenceLevel: 'E3' },
    });
    const ledger = buildAiEvidenceLedger(pack);
    expect(ledger.summary).toEqual({
      level: 'E2',
      claimLevelCitations: false,
      claimCount: 0,
      sourceCount: 1,
    });
    expect(ledger.claims).toHaveLength(0);
    expect(ledger.textEn).toContain('SOURCE_NOT_HTTPS');
    expect(ledger.textEn).not.toContain('A supported-looking claim.');
    expect(ledger.textEn).not.toContain('http');
  });

  it('never attributes claim-level evidence to the 266 tools without a pack', () => {
    const tools = getPublishedCatalogTools();
    expect(tools).toHaveLength(268);
    let claimLevel = 0;
    let suppressedInventory = 0;
    let genericOnly = 0;

    for (const tool of tools) {
      const context = {
        toolId: tool.slug,
        toolTitleEn: tool.titleEn,
        toolTitleAr: tool.titleAr,
        categorySlug: getCategoryOfSlug(tool.slug) ?? '',
      };
      const pack = getToolEvidencePack(tool.slug, context) ?? buildUniversalEvidencePack(context);
      const ledger = buildAiEvidenceLedger(pack);
      expect(ledger.textEn).not.toContain('http');
      expect(ledger.textEn).not.toContain('SUPPRESSED');

      if (ledger.summary.claimLevelCitations) {
        claimLevel++;
        expect(ledger.summary.level).toBe('E3');
        expect(ledger.claims.length).toBeGreaterThan(0);
        continue;
      }

      expect(ledger.summary.level).toBe('E2');
      expect(ledger.claims).toHaveLength(0);
      expect(ledger.textEn).toContain('Claim-level citations: no');
      expect(ledger.textEn).not.toContain('CLAIM-');
      if (pack.claims.length > 0) suppressedInventory++;
      else genericOnly++;
    }

    expect({ claimLevel, suppressedInventory, genericOnly }).toEqual({
      claimLevel: 5,
      suppressedInventory: 17,
      genericOnly: 246,
    });
  });

  it('drops suppressed inventory rows and states that no claim-level evidence exists', () => {
    const pack = getToolEvidencePack(context056.toolId, context056);
    if (!pack) throw new Error('missing inventory pack');
    expect(pack.claims.length).toBeGreaterThan(0);
    const ledger = buildAiEvidenceLedger(pack);
    expect(ledger.claims).toHaveLength(0);
    expect(ledger.summary.claimLevelCitations).toBe(false);
    expect(ledger.summary.claimCount).toBe(0);
    expect(ledger.textEn).toContain('Claim-level citations: no');
    expect(ledger.textEn).toContain('not per-claim proof');
    expect(ledger.textEn).not.toContain('SUPPRESSED');
    expect(ledger.textEn).not.toContain('http');
  });
});
