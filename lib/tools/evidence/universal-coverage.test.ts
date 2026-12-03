import { describe, expect, it } from 'vitest';
import { getPublishedCatalogTools } from '@/lib/tools/smartToolsCatalog4';
import { getCategoryOfSlug } from '@/lib/tools/categories';
import {
  buildUniversalEvidencePack,
  claimSources,
  sourceCompleteness,
} from './universal-evidence';
import { getToolEvidencePack } from './tool-evidence-registry';

describe('universal evidence coverage across the published catalog', () => {
  const catalog = getPublishedCatalogTools();

  it('publishes a non-empty catalog', () => {
    expect(catalog.length).toBeGreaterThan(0);
  });

  it('gives every published route a pack with safety, assumptions, and at least one source', () => {
    for (const entry of catalog) {
      const context = {
        toolId: entry.slug,
        toolTitleEn: entry.titleEn,
        toolTitleAr: entry.titleAr,
        categorySlug: getCategoryOfSlug(entry.slug),
      };
      const pack = getToolEvidencePack(entry.slug, context) ?? buildUniversalEvidencePack(context);
      expect(pack.toolId.length).toBeGreaterThan(0);
      expect(pack.sources.length).toBeGreaterThan(0);
      expect(pack.safety.length).toBeGreaterThan(0);
      expect(pack.assumptions.length).toBeGreaterThan(0);
      expect(pack.limitations.length).toBeGreaterThan(0);
      expect(pack.faq.length).toBeGreaterThan(0);
      expect(['E2', 'E3']).toContain(pack.verification.evidenceLevel);
    }
  });

  it('never labels a pack with claim-level citations while a claim is unsourced', () => {
    for (const entry of catalog) {
      const context = {
        toolId: entry.slug,
        toolTitleEn: entry.titleEn,
        toolTitleAr: entry.titleAr,
        categorySlug: getCategoryOfSlug(entry.slug),
      };
      const pack = getToolEvidencePack(entry.slug, context);
      if (!pack?.claimLevelCitations) continue;
      for (const claim of pack.claims) {
        expect(claim.suppressed).not.toBe(true);
        expect(claimSources(claim, pack.sources).length).toBeGreaterThan(0);
      }
      expect(sourceCompleteness(pack).claimsWithoutSources).toBe(0);
    }
  });

  it('keeps claim-level and E3 coverage a minority until more packs are written', () => {
    const direct = catalog.filter((entry) => {
      const pack = getToolEvidencePack(entry.slug, {
        toolId: entry.slug,
        toolTitleEn: entry.titleEn,
        toolTitleAr: entry.titleAr,
        categorySlug: getCategoryOfSlug(entry.slug),
      });
      return pack?.claimLevelCitations === true;
    });
    const e3 = direct.filter((entry) => {
      const pack = getToolEvidencePack(entry.slug);
      return pack?.verification.evidenceLevel === 'E3';
    });
    expect(direct.length).toBe(2);
    expect(e3.length).toBe(2);
    expect(direct.length).toBeLessThan(catalog.length);
  });
});
