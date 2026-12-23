import { describe, expect, it } from 'vitest';
import { getPublishedCatalogTools } from '@/lib/tools/smartToolsCatalog4';
import { getToolEvidencePack } from './tool-evidence-registry';
import {
  auditEvidenceCatalog,
  auditEvidencePack,
  emptyEvidenceIntegrityReport,
  resolveClaimSources,
} from './evidence-integrity';
import {
  buildUniversalEvidencePack,
  type EvidenceClaim,
  type TrustedSource,
} from './universal-evidence';

const NOW = '2026-12-04T12:00:00.000Z';

function source(patch: Partial<TrustedSource> = {}): TrustedSource {
  return {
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
    ...patch,
  };
}

function claim(patch: Partial<EvidenceClaim> = {}): EvidenceClaim {
  return {
    id: 'c1',
    domain: 'monitoring',
    claimEn: 'The tool restates one input.',
    claimAr: 'تعيد الأداة عرض مدخل واحد.',
    valueEn: '1',
    valueAr: '1',
    sourceIds: ['s1'],
    confidence: 'High',
    uncertaintyEn: 'One input only.',
    uncertaintyAr: 'مدخل واحد فقط.',
    ...patch,
  };
}

function pack(input: {
  claims?: readonly EvidenceClaim[];
  sources?: readonly TrustedSource[];
  level?: 'E2' | 'E3' | 'E4' | 'E5';
  marker?: boolean;
  reviewedAt?: string;
  toolId?: string;
} = {}) {
  return buildUniversalEvidencePack({
    toolId: input.toolId ?? 'tool-fixture',
    toolTitleEn: 'Fixture',
    toolTitleAr: 'اختبار',
    sources: input.sources ?? [source()],
    claims: input.claims ?? [claim()],
    claimLevelCitations: input.marker ?? true,
    reviewedAt: input.reviewedAt ?? '2026-12-01',
    verification: { evidenceLevel: input.level ?? 'E3' },
  });
}

function codes(report: ReturnType<typeof auditEvidencePack>): string[] {
  return report.issues.map((item) => item.code);
}

describe('R6.1 evidence integrity', () => {
  it('accepts a fully linked claim pack without upgrading or authorising recommendations', () => {
    const report = auditEvidencePack(pack(), { now: NOW });
    expect(report.claimCount).toBe(1);
    expect(report.sourceCount).toBe(1);
    expect(report.claimLevelCitations).toBe(true);
    expect(report.effectiveLevel).toBe('E3');
    expect(report.levelUpgraded).toBe(false);
    expect(report.recommendationsPermitted).toBe(false);
    expect(report.issues.filter((item) => item.severity === 'error')).toEqual([]);
  });

  it('caps unsupported E3 to E2 and never upgrades a lower declared level', () => {
    const unsupported = auditEvidencePack(pack({ claims: [claim({ sourceIds: [] })] }), { now: NOW });
    expect(unsupported.claimLevelCitations).toBe(false);
    expect(unsupported.effectiveLevel).toBe('E2');
    expect(unsupported.levelCapApplied).toBe(true);
    expect(unsupported.levelUpgraded).toBe(false);
    expect(codes(unsupported)).toEqual(expect.arrayContaining(['CLAIM_MISSING_SOURCE', 'CLAIM_LEVEL_MARKER_UNSUPPORTED']));

    const lower = auditEvidencePack(pack({ level: 'E2' }), { now: NOW });
    expect(lower.effectiveLevel).toBe('E2');
    expect(lower.levelUpgraded).toBe(false);
  });

  it('detects unregistered claim-to-source links and keeps suppression out of evidence', () => {
    const missing = auditEvidencePack(pack({ claims: [claim({ sourceIds: ['ghost'] })] }), { now: NOW });
    expect(codes(missing)).toContain('CLAIM_SOURCE_NOT_REGISTERED');
    expect(missing.claimLevelCitations).toBe(false);
    expect(missing.usableClaimCount).toBe(0);

    const suppressed = auditEvidencePack(pack({
      claims: [claim({ id: 'suppressed-1', sourceIds: [], suppressed: true, status: 'SUPPRESSED' })],
    }), { now: NOW });
    expect(suppressed.claimCount).toBe(0);
    expect(suppressed.suppressedClaimCount).toBe(1);
    expect(suppressed.claimLevelCitations).toBe(false);
    expect(suppressed.effectiveLevel).toBe('E2');

    const resolution = resolveClaimSources(claim({ sourceIds: ['s1', 'ghost'] }), [source()]);
    expect(resolution.linked.map((item) => item.id)).toEqual(['s1']);
    expect(resolution.missing).toEqual(['ghost']);
  });

  it('withholds the claim-level marker when a linked source fails integrity', () => {
    const insecure = auditEvidencePack(pack({
      sources: [source({ url: 'http://example.org/guideline' })],
    }), { now: NOW });
    expect(codes(insecure)).toEqual(expect.arrayContaining([
      'SOURCE_NOT_HTTPS',
      'CLAIM_LEVEL_MARKER_UNSUPPORTED',
    ]));
    expect(insecure.claimLevelCitations).toBe(false);
    expect(insecure.usableClaimCount).toBe(0);
    expect(insecure.effectiveLevel).toBe('E2');
    expect(insecure.levelUpgraded).toBe(false);
  });

  it('surfaces source and claim conflicts instead of choosing a winner', () => {
    const sourceConflict = auditEvidencePack(pack({
      sources: [source(), source({ titleEn: 'Different title' })],
    }), { now: NOW });
    expect(codes(sourceConflict)).toContain('SOURCE_METADATA_CONFLICT');

    const publisherConflict = auditEvidencePack(pack({
      sources: [source(), source({ publisherEn: 'Different publisher' })],
    }), { now: NOW });
    expect(codes(publisherConflict)).toContain('SOURCE_METADATA_CONFLICT');

    const sourceYearConflict = auditEvidencePack(pack({
      sources: [source(), source({ year: '2024' })],
    }), { now: NOW });
    expect(codes(sourceYearConflict)).toContain('SOURCE_METADATA_CONFLICT');

    const claimConflict = auditEvidencePack(pack({
      claims: [claim(), claim({ claimEn: 'Different proposition' })],
    }), { now: NOW });
    expect(codes(claimConflict)).toContain('CONFLICTING_DUPLICATE_CLAIM');

    const valueConflict = auditEvidencePack(pack({
      claims: [claim({ id: 'c1' }), claim({ id: 'c2', valueEn: '2' })],
    }), { now: NOW });
    expect(codes(valueConflict)).toContain('CLAIM_VALUE_CONFLICT');

    const arabicValueConflict = auditEvidencePack(pack({
      claims: [claim({ id: 'c1' }), claim({ id: 'c2', valueAr: '2' })],
    }), { now: NOW });
    expect(codes(arabicValueConflict)).toContain('CLAIM_VALUE_CONFLICT');
  });

  it('rejects malformed HTTPS URLs, including embedded credentials', () => {
    for (const url of ['https://', 'https://user:secret@example.org/a']) {
      const report = auditEvidencePack(pack({ sources: [source({ url })] }), { now: NOW });
      expect(codes(report)).toContain('SOURCE_URL_INVALID');
      expect(report.claimLevelCitations).toBe(false);
      expect(report.effectiveLevel).toBe('E2');
    }
  });

  it('checks source dates, HTTPS, review age and missing years', () => {
    const dated = auditEvidencePack(pack({
      sources: [
        source({ id: 'old', year: '2010' }),
        source({ id: 'future', year: '2030' }),
        source({ id: 'insecure', url: 'http://example.org/a' }),
        source({ id: 'undated', year: '' }),
      ],
      claims: [claim({ sourceIds: ['old', 'future', 'insecure', 'undated'] })],
      reviewedAt: '2024-01-01',
    }), { now: NOW });
    expect(codes(dated)).toEqual(expect.arrayContaining([
      'SOURCE_AGE_REVIEW',
      'SOURCE_YEAR_IN_FUTURE',
      'SOURCE_NOT_HTTPS',
      'SOURCE_YEAR_MISSING',
      'PACK_REVIEW_OVERDUE',
    ]));
  });

  it('audits all 268 catalog tools without fabricating a pack or upgrading a level', () => {
    const tools = getPublishedCatalogTools();
    expect(tools).toHaveLength(268);
    const audit = auditEvidenceCatalog(
      tools.map((tool) => ({ toolId: tool.slug, pack: getToolEvidencePack(tool.slug) })),
      { now: NOW },
    );
    expect(audit.totalTools).toBe(268);
    expect(audit.claimLevelPacks).toBe(5);
    expect(audit.categoryOnlyTools).toBe(263);
    expect(audit.levelUpgradedCount).toBe(0);
    expect(audit.recommendationsPermittedCount).toBe(0);
    for (const report of audit.reports) {
      expect(report.levelUpgraded).toBe(false);
      expect(report.recommendationsPermitted).toBe(false);
    }
    const claimLevel = audit.reports.filter((report) => report.claimLevelCitations);
    expect(claimLevel.map((report) => report.toolId).sort()).toEqual([
      'tool-036-v4',
      'tool-056-mini-pct-calculator',
      'tool-057-free-testosterone-manager',
      'tool-058-androgenic-balance-calculator',
      'tool-074-blood-pressure-tracker',
    ]);
    expect(claimLevel.every((report) => report.effectiveLevel === 'E3')).toBe(true);
    expect(claimLevel.every((report) => !report.issues.some((item) => item.severity === 'error'))).toBe(true);
  });

  it('represents a tool without a pack as category-only, not as a fabricated claim', () => {
    const report = emptyEvidenceIntegrityReport('tool-999');
    expect(report.hasPack).toBe(false);
    expect(report.declaredLevel).toBeNull();
    expect(report.effectiveLevel).toBeNull();
    expect(report.claimLevelCitations).toBe(false);
    expect(report.issues.map((item) => item.code)).toEqual(['NO_CLAIM_LEVEL_PACK']);
  });
});