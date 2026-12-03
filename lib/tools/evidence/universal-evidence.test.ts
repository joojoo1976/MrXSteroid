import { describe, expect, it } from 'vitest';
import {
  EVIDENCE_LEVELS,
  EVIDENCE_TIERS,
  TRUSTED_SOURCES,
  buildUniversalEvidencePack,
  claimSources,
  evidenceLevelDefinition,
  isHttpsSource,
  sourceCompleteness,
  sourcesForCategory,
  tierDefinition,
  uniqueSources,
} from './universal-evidence';

const ASCII_ID = /^[a-z0-9-]+$/;

describe('universal evidence layer', () => {
  it('defines the full E0-E5 ladder with acceptance only from E3', () => {
    expect(EVIDENCE_LEVELS.map((level) => level.level)).toEqual(['E0', 'E1', 'E2', 'E3', 'E4', 'E5']);
    expect(EVIDENCE_LEVELS.filter((level) => level.sufficientForAcceptance).map((level) => level.level)).toEqual(['E3', 'E4', 'E5']);
    expect(evidenceLevelDefinition('E3').sufficientForAcceptance).toBe(true);
    expect(evidenceLevelDefinition('E2').sufficientForAcceptance).toBe(false);
  });

  it('defines three source tiers and resolves a definition for each', () => {
    expect(EVIDENCE_TIERS.map((tier) => tier.tier)).toEqual(['A', 'B', 'C']);
    expect(tierDefinition('A').tier).toBe('A');
    expect(tierDefinition('C').tier).toBe('C');
  });

  it('keeps every source id unique and every url https or empty', () => {
    const ids = TRUSTED_SOURCES.map((source) => source.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const source of TRUSTED_SOURCES) {
      expect(source.id).toMatch(ASCII_ID);
      expect(source.titleEn.length).toBeGreaterThan(0);
      expect(source.publisherEn.length).toBeGreaterThan(0);
      expect(source.url === '' || /^https:\/\//.test(source.url)).toBe(true);
      if (source.url) expect(isHttpsSource(source)).toBe(true);
      expect(['A', 'B', 'C']).toContain(source.tier);
      expect(source.accessedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('resolves category references without duplicating source ids', () => {
    for (const category of ['nutrition', 'injection-formulation', 'pharmacokinetics', 'unknown-category']) {
      const sources = sourcesForCategory(category);
      expect(sources.length).toBeGreaterThan(0);
      expect(uniqueSources(sources).length).toBe(sources.length);
    }
    expect(sourcesForCategory('injection-formulation').map((source) => source.id)).toContain('cdc-injection-safety');
  });

  it('builds an honest generic pack: E2, no claims, no claim-level claim', () => {
    const pack = buildUniversalEvidencePack({
      toolId: 'tool-999-example',
      toolTitleEn: 'Example',
      toolTitleAr: 'مثال',
      categorySlug: 'nutrition',
    });
    expect(pack.verification.evidenceLevel).toBe('E2');
    expect(pack.verification.browserVerified).toBe(false);
    expect(pack.claimLevelCitations).toBe(false);
    expect(pack.claims).toHaveLength(0);
    expect(pack.sources.length).toBeGreaterThan(0);
    expect(pack.methodology.length).toBeGreaterThan(0);
    expect(pack.assumptions.length).toBeGreaterThan(0);
    expect(pack.limitations.length).toBeGreaterThan(0);
    expect(pack.safety.length).toBeGreaterThan(0);
    expect(pack.faq.length).toBeGreaterThan(0);
  });

  it('counts claims that resolve to a listed source and never hides unresolved claims', () => {
    const pack = buildUniversalEvidencePack({
      toolId: 'tool-test',
      toolTitleEn: 'Test',
      toolTitleAr: 'اختبار',
      claims: [
        {
          id: 'c1',
          domain: 'governance',
          claimEn: 'A sourced claim.',
          claimAr: 'ادعاء مسند.',
          valueEn: '1',
          valueAr: '1',
          sourceIds: ['who-injection-safety'],
          confidence: 'High',
          uncertaintyEn: 'None beyond the source.',
          uncertaintyAr: 'لا شيء بعد المصدر.',
        },
        {
          id: 'c2',
          domain: 'governance',
          claimEn: 'An unsourced claim.',
          claimAr: 'ادعاء بلا مصدر.',
          valueEn: '2',
          valueAr: '2',
          sourceIds: ['missing-source'],
          confidence: 'Low',
          uncertaintyEn: 'No source.',
          uncertaintyAr: 'لا مصدر.',
        },
      ],
    });
    expect(sourceCompleteness(pack)).toMatchObject({
      sources: 4,
      claims: 2,
      claimsWithSources: 1,
      claimsWithoutSources: 1,
    });
    expect(claimSources(pack.claims[0]!, pack.sources)).toHaveLength(1);
    expect(claimSources(pack.claims[1]!, pack.sources)).toHaveLength(0);
  });
});
