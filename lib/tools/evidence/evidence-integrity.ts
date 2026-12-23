/**
 * R6.1 — deterministic evidence-integrity audit.
 *
 * The audit is deliberately conservative and data-only:
 *  - every active claim must resolve to a registered source id;
 *  - suppressed claims stay source-less and never become evidence;
 *  - metadata conflicts and duplicate ids/URLs are surfaced, not hidden;
 *  - an evidence level is never raised here, and an unsupported E3/E4/E5 is
 *    capped at E2 exactly as the AI ledger does;
 *  - recommendations remain NOT_AVAILABLE until an owner-approved corpus
 *    exists (no recommendation is inferred from a high evidence level).
 *
 * It does not fetch URLs, review clinical content, or invent a source for a
 * tool without a claim-level pack.
 */
import type {
  EvidenceClaim,
  EvidenceLevel,
  TrustedSource,
  UniversalEvidencePack,
} from './universal-evidence';

export type IntegritySeverity = 'error' | 'warning' | 'info';

export interface EvidenceIntegrityIssue {
  code: string;
  severity: IntegritySeverity;
  messageEn: string;
  messageAr: string;
  claimIds: readonly string[];
  sourceIds: readonly string[];
}

export interface EvidenceIntegrityReport {
  toolId: string;
  hasPack: boolean;
  claimCount: number;
  usableClaimCount: number;
  suppressedClaimCount: number;
  sourceCount: number;
  claimLevelCitations: boolean;
  declaredLevel: EvidenceLevel | null;
  effectiveLevel: EvidenceLevel | null;
  levelCapApplied: boolean;
  levelUpgraded: false;
  recommendationsPermitted: false;
  recommendationReasonEn: string;
  recommendationReasonAr: string;
  issues: readonly EvidenceIntegrityIssue[];
}

export interface CatalogEvidenceAudit {
  totalTools: number;
  toolsWithPack: number;
  claimLevelPacks: number;
  suppressedInventoryPacks: number;
  categoryOnlyTools: number;
  levelUpgradedCount: 0;
  recommendationsPermittedCount: 0;
  issues: readonly EvidenceIntegrityIssue[];
  reports: readonly EvidenceIntegrityReport[];
}

const LEVEL_RANK: Readonly<Record<EvidenceLevel, number>> = { E0: 0, E1: 1, E2: 2, E3: 3, E4: 4, E5: 5 };
const FRESHNESS_YEARS = 10;
const REVIEW_OVERDUE_DAYS = 365;
const DAY_MS = 24 * 60 * 60 * 1000;

function issue(
  code: string,
  severity: IntegritySeverity,
  messageEn: string,
  messageAr: string,
  claimIds: readonly string[] = [],
  sourceIds: readonly string[] = [],
): EvidenceIntegrityIssue {
  return { code, severity, messageEn, messageAr, claimIds, sourceIds };
}

function capLevel(declared: EvidenceLevel, hasUsableClaim: boolean): EvidenceLevel {
  if (hasUsableClaim) return declared;
  return LEVEL_RANK[declared] >= LEVEL_RANK.E3 ? 'E2' : declared;
}

function normalized(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function validHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.length > 0 && !url.username && !url.password;
  } catch {
    return false;
  }
}

const SOURCE_METADATA_FIELDS = [
  'url',
  'titleEn',
  'titleAr',
  'publisherEn',
  'publisherAr',
  'year',
  'kind',
  'tier',
  'scopeEn',
  'scopeAr',
] as const;

export function resolveClaimSources(
  claim: EvidenceClaim,
  sources: readonly TrustedSource[],
): { linked: TrustedSource[]; missing: string[] } {
  const byId = new Map(sources.map((source) => [source.id, source]));
  const linked: TrustedSource[] = [];
  const missing: string[] = [];
  for (const id of claim.sourceIds) {
    const source = byId.get(id);
    if (source) linked.push(source);
    else missing.push(id);
  }
  return { linked, missing };
}

export function auditEvidencePack(
  pack: UniversalEvidencePack,
  options: { now?: string } = {},
): EvidenceIntegrityReport {
  const issues: EvidenceIntegrityIssue[] = [];
  const now = options.now ? new Date(options.now) : new Date();
  const nowYear = now.getUTCFullYear();
  const activeClaims = pack.claims.filter((claim) => claim.suppressed !== true);
  const suppressedClaims = pack.claims.filter((claim) => claim.suppressed === true);

  const sourceById = new Map<string, TrustedSource>();
  for (const source of pack.sources) {
    const previous = sourceById.get(source.id);
    if (previous) {
      const metadataConflict = SOURCE_METADATA_FIELDS.some((field) => previous[field] !== source[field]);
      issues.push(issue(
        metadataConflict ? 'SOURCE_METADATA_CONFLICT' : 'DUPLICATE_SOURCE_ID',
        metadataConflict ? 'error' : 'warning',
        metadataConflict ? 'Two sources share an id but disagree on title or URL.' : 'A source id is repeated.',
        metadataConflict ? 'مصدران يحملان المعرّف نفسه لكن يختلفان في العنوان أو الرابط.' : 'معرّف المصدر مكرر.',
        [],
        [source.id],
      ));
    }
    sourceById.set(source.id, source);
  }

  for (const source of pack.sources) {
    if (!source.url) {
      issues.push(issue(
        'SOURCE_WITHOUT_URL',
        'warning',
        'A registered source has no public URL; the claim is link-less and must be labelled as such.',
        'مصدر مسجّل بلا رابط عام؛ الادعاء بلا رابط ويجب وسمه بذلك.',
        [],
        [source.id],
      ));
    } else if (!/^https:\/\//.test(source.url)) {
      issues.push(issue(
        'SOURCE_NOT_HTTPS',
        'error',
        'A source URL is not HTTPS.',
        'رابط المصدر لا يستخدم HTTPS.',
        [],
        [source.id],
      ));
    } else if (!validHttpsUrl(source.url)) {
      issues.push(issue(
        'SOURCE_URL_INVALID',
        'error',
        'A source URL is malformed or carries credentials.',
        'رابط المصدر غير صالح أو يحتوي على بيانات اعتماد.',
        [],
        [source.id],
      ));
    }

    const year = Number(source.year);
    if (!source.year.trim()) {
      issues.push(issue(
        'SOURCE_YEAR_MISSING',
        'warning',
        'A source has no publication year; it must not be presented as a dated citation.',
        'المصدر بلا سنة نشر؛ لا يجوز عرضه كإسناد مؤرّخ.',
        [],
        [source.id],
      ));
    } else if (!/^\d{4}$/.test(source.year) || !Number.isFinite(year)) {
      issues.push(issue(
        'SOURCE_YEAR_INVALID',
        'error',
        'A source year is malformed.',
        'سنة المصدر غير صالحة.',
        [],
        [source.id],
      ));
    } else {
      if (year > nowYear) {
        issues.push(issue(
          'SOURCE_YEAR_IN_FUTURE',
          'error',
          'A source year is in the future relative to the audit date.',
          'سنة المصدر في المستقبل مقارنة بتاريخ التدقيق.',
          [],
          [source.id],
        ));
      } else if (nowYear - year > FRESHNESS_YEARS) {
        issues.push(issue(
          'SOURCE_AGE_REVIEW',
          'warning',
          'A source is older than ten years; confirm it is still the current edition rather than assuming it is invalid.',
          'المصدر أقدم من عشر سنوات؛ تحقق من أنه الإصدار الحالي بدل افتراض بطلانه.',
          [],
          [source.id],
        ));
      }
    }

    const accessed = Date.parse(source.accessedAt);
    if (!Number.isFinite(accessed)) {
      issues.push(issue(
        'SOURCE_ACCESS_DATE_INVALID',
        'warning',
        'A source access date is missing or unreadable.',
        'تاريخ الوصول إلى المصدر غائب أو غير قابل للقراءة.',
        [],
        [source.id],
      ));
    } else if (accessed > now.getTime() + DAY_MS) {
      issues.push(issue(
        'SOURCE_ACCESS_DATE_FUTURE',
        'warning',
        'A source access date is in the future.',
        'تاريخ الوصول إلى المصدر في المستقبل.',
        [],
        [source.id],
      ));
    }
  }

  const claimById = new Map<string, EvidenceClaim>();
  for (const claim of pack.claims) {
    const previous = claimById.get(claim.id);
    if (previous) {
      const conflict = normalized(previous.claimEn) !== normalized(claim.claimEn)
        || normalized(previous.claimAr) !== normalized(claim.claimAr)
        || previous.valueEn !== claim.valueEn
        || previous.valueAr !== claim.valueAr;
      issues.push(issue(
        conflict ? 'CONFLICTING_DUPLICATE_CLAIM' : 'DUPLICATE_CLAIM_ID',
        conflict ? 'error' : 'warning',
        conflict ? 'Two claims share an id but state different content or values.' : 'A claim id is repeated.',
        conflict ? 'ادعاءان يحملان المعرّف نفسه لكن يختلفان في النص أو القيمة.' : 'معرّف الادعاء مكرر.',
        [claim.id],
        [],
      ));
    }
    claimById.set(claim.id, claim);
  }

  const statementMap = new Map<string, EvidenceClaim>();
  for (const claim of activeClaims) {
    const key = normalized(claim.claimEn);
    const previous = statementMap.get(key);
    if (previous) {
      const conflict = previous.valueEn !== claim.valueEn || previous.valueAr !== claim.valueAr;
      issues.push(issue(
        conflict ? 'CLAIM_VALUE_CONFLICT' : 'DUPLICATE_CLAIM_TEXT',
        conflict ? 'error' : 'warning',
        conflict ? 'Two claims state the same proposition with different values.' : 'Two claims repeat the same proposition under different ids.',
        conflict ? 'ادعاءان يعبّران عن العبارة نفسها بقيمتين مختلفتين.' : 'ادعاءان يكرران العبارة نفسها بمعرّفين مختلفين.',
        [previous.id, claim.id],
        [],
      ));
    } else {
      statementMap.set(key, claim);
    }
  }

  for (const claim of activeClaims) {
    const { linked, missing } = resolveClaimSources(claim, pack.sources);
    if (claim.sourceIds.length === 0) {
      issues.push(issue(
        'CLAIM_MISSING_SOURCE',
        'error',
        'An active claim has no source id.',
        'ادعاء نشط بلا معرّف مصدر.',
        [claim.id],
        [],
      ));
    }
    if (missing.length > 0) {
      issues.push(issue(
        'CLAIM_SOURCE_NOT_REGISTERED',
        'error',
        'An active claim cites a source id that is not in the pack source register.',
        'ادعاء نشط يستشهد بمعرّف مصدر غير موجود في سجل المصادر.',
        [claim.id],
        missing,
      ));
    }
    if (claim.confidence === 'High' && linked.length > 0 && linked.every((source) => source.tier === 'C')) {
      issues.push(issue(
        'HIGH_CONFIDENCE_TIER_C_ONLY',
        'warning',
        'A high-confidence claim rests only on tier-C sources.',
        'ادعاء بثقة عالية يستند فقط إلى مصادر الفئة C.',
        [claim.id],
        linked.map((source) => source.id),
      ));
    }
  }

  for (const claim of suppressedClaims) {
    if (claim.sourceIds.length > 0) {
      issues.push(issue(
        'SUPPRESSED_CLAIM_HAS_SOURCE',
        'warning',
        'A suppressed claim carries a source id; it must still be excluded from evidence and AI context.',
        'ادعاء موقوف يحمل معرّف مصدر؛ يجب استبعاده من الأدلة وسياق الذكاء الاصطناعي.',
        [claim.id],
        claim.sourceIds,
      ));
    }
  }

  const reviewed = Date.parse(pack.reviewedAt);
  if (!Number.isFinite(reviewed)) {
    issues.push(issue(
      'PACK_REVIEW_DATE_INVALID',
      'warning',
      'The pack review date is missing or unreadable.',
      'تاريخ مراجعة الحزمة غائب أو غير قابل للقراءة.',
    ));
  } else if (now.getTime() - reviewed > REVIEW_OVERDUE_DAYS * DAY_MS) {
    issues.push(issue(
      'PACK_REVIEW_OVERDUE',
      'warning',
      'The pack was last reviewed more than a year ago.',
      'مرّ أكثر من عام على آخر مراجعة للحزمة.',
    ));
  }

  // A pack-level claim citation is only valid when every active claim is
  // individually usable: it cites at least one registered source and none of
  // its linked sources (or the claim id itself) carries an integrity error.
  // A single bad claim or insecure/malformed source invalidates the pack-level
  // marker instead of silently passing the remaining claims to the AI ledger.
  const errorSourceIds = new Set(
    issues.filter((item) => item.severity === 'error').flatMap((item) => item.sourceIds),
  );
  const errorClaimIds = new Set(
    issues.filter((item) => item.severity === 'error').flatMap((item) => item.claimIds),
  );
  const eligibleClaimIds = new Set(
    activeClaims.filter((claim) => {
      if (errorClaimIds.has(claim.id)) return false;
      const { linked, missing } = resolveClaimSources(claim, pack.sources);
      return claim.sourceIds.length > 0
        && missing.length === 0
        && linked.every((source) => !errorSourceIds.has(source.id));
    }).map((claim) => claim.id),
  );
  const claimLevelCitations = pack.claimLevelCitations
    && activeClaims.length > 0
    && activeClaims.every((claim) => eligibleClaimIds.has(claim.id));
  if (pack.claimLevelCitations && !claimLevelCitations) {
    issues.push(issue(
      'CLAIM_LEVEL_MARKER_UNSUPPORTED',
      'error',
      'The pack claims claim-level citations but at least one active claim is not fully linked.',
      'الحزمة تدّعي إسنادًا على مستوى الادعاء لكن ادعاءً نشطًا واحدًا على الأقل غير مسند بالكامل.',
      activeClaims.filter((claim) => claim.sourceIds.length === 0 || resolveClaimSources(claim, pack.sources).missing.length > 0).map((claim) => claim.id),
    ));
  }

  const declaredLevel = pack.verification.evidenceLevel;
  const effectiveLevel = capLevel(declaredLevel, claimLevelCitations);
  return {
    toolId: pack.toolId,
    hasPack: true,
    claimCount: activeClaims.length,
    usableClaimCount: claimLevelCitations ? activeClaims.length : 0,
    suppressedClaimCount: suppressedClaims.length,
    sourceCount: pack.sources.length,
    claimLevelCitations,
    declaredLevel,
    effectiveLevel,
    levelCapApplied: effectiveLevel !== declaredLevel,
    levelUpgraded: false,
    recommendationsPermitted: false,
    recommendationReasonEn: 'No owner-approved recommendation corpus is linked to registered claims; evidence level alone never authorises a recommendation.',
    recommendationReasonAr: 'لا توجد مجموعة توصيات معتمدة من المالك ومرتبطة بادعاءات مسجّلة؛ مستوى الدليل وحده لا يجيز توصية.',
    issues,
  };
}

export function emptyEvidenceIntegrityReport(toolId: string): EvidenceIntegrityReport {
  return {
    toolId,
    hasPack: false,
    claimCount: 0,
    usableClaimCount: 0,
    suppressedClaimCount: 0,
    sourceCount: 0,
    claimLevelCitations: false,
    declaredLevel: null,
    effectiveLevel: null,
    levelCapApplied: false,
    levelUpgraded: false,
    recommendationsPermitted: false,
    recommendationReasonEn: 'No claim-level pack exists; the tool remains category-level and no recommendation is generated.',
    recommendationReasonAr: 'لا توجد حزمة على مستوى الادعاء؛ تبقى الأداة على مستوى الفئة ولا تُولّد توصية.',
    issues: [issue(
      'NO_CLAIM_LEVEL_PACK',
      'info',
      'No approved claim-level pack exists for this tool. The audit does not fabricate one.',
      'لا توجد حزمة معتمدة على مستوى الادعاء لهذه الأداة. لا يختلق التدقيق حزمة.',
    )],
  };
}

export function auditEvidenceCatalog(
  entries: readonly { toolId: string; pack?: UniversalEvidencePack }[],
  options: { now?: string } = {},
): CatalogEvidenceAudit {
  const reports = entries.map((entry) =>
    entry.pack ? auditEvidencePack(entry.pack, options) : emptyEvidenceIntegrityReport(entry.toolId),
  );
  const claimLevelPacks = reports.filter((report) => report.claimLevelCitations).length;
  const suppressedInventoryPacks = reports.filter(
    (report) => report.hasPack && !report.claimLevelCitations && report.suppressedClaimCount > 0,
  ).length;
  return {
    totalTools: entries.length,
    toolsWithPack: reports.filter((report) => report.hasPack).length,
    claimLevelPacks,
    suppressedInventoryPacks,
    categoryOnlyTools: reports.filter((report) => !report.claimLevelCitations).length,
    levelUpgradedCount: 0,
    recommendationsPermittedCount: 0,
    issues: reports.flatMap((report) => report.issues),
    reports,
  };
}