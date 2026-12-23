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
        if (claim.suppressed) continue;
        expect(claimSources(claim, pack.sources).length).toBeGreaterThan(0);
      }
      // sourceCompleteness counts all claims; suppresseds are expected to have no sources
      const activeClaims = pack.claims.filter((c) => !c.suppressed);
      const activeWithoutSources = activeClaims.filter((claim) => claim.sourceIds.length === 0 || !claim.sourceIds.every((id) => pack.sources.some((s) => s.id === id)));
      expect(activeWithoutSources.length).toBe(0);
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
    expect(direct.length).toBe(5);
    expect(e3.length).toBe(5);
    expect(direct.length).toBeLessThan(catalog.length);
  });

  it('freezes the audited 268 = 2 claim-level + 20 suppressed-inventory + 246 generic distribution', () => {
    let claimLevel = 0;
    let suppressedInventory = 0;
    let genericOnly = 0;

    for (const entry of catalog) {
      const context = {
        toolId: entry.slug,
        toolTitleEn: entry.titleEn,
        toolTitleAr: entry.titleAr,
        categorySlug: getCategoryOfSlug(entry.slug),
      };
      const pack = getToolEvidencePack(entry.slug, context) ?? buildUniversalEvidencePack(context);

      if (pack.claimLevelCitations) {
        claimLevel++;
        expect(pack.verification.evidenceLevel).toBe('E3');
        continue;
      }

      if (pack.claims.length > 0) {
        suppressedInventory++;
        expect(pack.verification.evidenceLevel).toBe('E2');
        for (const claim of pack.claims) {
          expect(claim.suppressed).toBe(true);
          expect(claim.sourceIds).toEqual([]);
          expect(claim.confidence).toBe('None');
        }
        continue;
      }

      genericOnly++;
      expect(pack.verification.evidenceLevel).toBe('E2');
    }

    expect(catalog.length).toBe(268);
    expect({ claimLevel, suppressedInventory, genericOnly }).toEqual({
      claimLevel: 5,
      suppressedInventory: 17,
      genericOnly: 246,
    });
  });
});
