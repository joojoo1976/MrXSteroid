/**
 * server/ai/evidence-context.ts — turns a tool's Universal Evidence Pack into a
 * compact, authoritative ledger for the AI explainer.
 *
 * The model receives only claim ids, claim text, source ids, source titles and
 * publishers. It never receives a URL it could hallucinate around, and
 * suppressed contract claims are excluded entirely. A pack without claim-level
 * citations is marked as such, so the model cannot turn category references into
 * per-claim proof.
 */
import type {
  EvidenceClaim,
  UniversalEvidencePack,
} from '@/lib/tools/evidence/universal-evidence';
import {
  auditEvidencePack,
  type EvidenceIntegrityReport,
} from '@/lib/tools/evidence/evidence-integrity';
import type { AiEvidenceSummary } from './contracts';

export interface AiEvidenceLedger {
  summary: AiEvidenceSummary;
  claims: readonly EvidenceClaim[];
  sources: UniversalEvidencePack['sources'];
  integrity: EvidenceIntegrityReport;
  textEn: string;
  textAr: string;
}

function sourceLine(pack: UniversalEvidencePack, id: string, ar: boolean): string {
  const source = pack.sources.find((candidate) => candidate.id === id);
  if (!source) return ar ? `[${id}] مصدر غير مسجّل` : `[${id}] unregistered source`;
  return ar
    ? `[${source.id}] ${source.titleAr} — ${source.publisherAr} (${source.year})، الفئة ${source.tier}`
    : `[${source.id}] ${source.titleEn} — ${source.publisherEn} (${source.year}), tier ${source.tier}`;
}

function claimLine(claim: EvidenceClaim, ar: boolean): string {
  const text = ar ? claim.claimAr : claim.claimEn;
  const sources = claim.sourceIds.join(', ') || (ar ? 'بلا مصدر' : 'no source');
  return ar
    ? `- [${claim.id}] ${text} (الثقة: ${claim.confidence}؛ المصادر: ${sources})`
    : `- [${claim.id}] ${text} (confidence: ${claim.confidence}; sources: ${sources})`;
}

function usableEvidenceLevel(
  level: UniversalEvidencePack['verification']['evidenceLevel'],
  hasUsableClaimLevel: boolean,
): UniversalEvidencePack['verification']['evidenceLevel'] {
  if (hasUsableClaimLevel) return level;
  // A pack cannot present claim-level evidence when every claim was suppressed.
  // Cap the reported level only when it would otherwise claim claim-level proof;
  // never raise a lower level (E0/E1/E2) to E2.
  return level === 'E3' || level === 'E4' || level === 'E5' ? 'E2' : level;
}

export function buildAiEvidenceLedger(pack: UniversalEvidencePack): AiEvidenceLedger {
  const integrity = auditEvidencePack(pack);
  // Only a pack that certifies every active claim may contribute claim text to
  // the provider. If any claim is suppressed, unlinked, or tied to an invalid
  // source, the whole claim-level ledger is withheld; sources remain labelled
  // category references, not per-claim proof.
  const claims = integrity.claimLevelCitations
    ? pack.claims.filter((claim) => claim.suppressed !== true)
    : [];
  const claimLevelCitations = integrity.claimLevelCitations && claims.length > 0;
  const summary: AiEvidenceSummary = {
    level: usableEvidenceLevel(pack.verification.evidenceLevel, claimLevelCitations),
    claimLevelCitations,
    claimCount: claims.length,
    sourceCount: pack.sources.length,
  };

  const headerEn = [
    'Authoritative evidence ledger for this tool.',
    `Evidence level: ${summary.level}. Claim-level citations: ${summary.claimLevelCitations ? 'yes' : 'no'}.`,
    `Registered claims: ${summary.claimCount}. Registered sources: ${summary.sourceCount}.`,
    integrity.issues.some((item) => item.severity === 'error')
      ? `Integrity audit: ${integrity.issues.filter((item) => item.severity === 'error').length} error(s) (${integrity.issues.filter((item) => item.severity === 'error').map((item) => item.code).join(', ')}). Do not treat an affected claim as validated.`
      : 'Integrity audit: no claim/source errors.',
    summary.claimLevelCitations
      ? 'Use only these claim ids and source ids. Do not add a claim or source outside this ledger.'
      : 'No claim-level evidence is registered. State that claim-level validation is not available; the sources below are category references, not per-claim proof. Do not make a scientific or safety claim beyond the tool purpose.',
  ].join(' ');

  const headerAr = [
    'سجل الأدلة المرجعي لهذه الأداة.',
    `مستوى الإثبات: ${summary.level}. إسناد كل ادعاء بمصدر: ${summary.claimLevelCitations ? 'نعم' : 'لا'}.`,
    `الادعاءات المسجّلة: ${summary.claimCount}. المصادر المسجّلة: ${summary.sourceCount}.`,
    integrity.issues.some((item) => item.severity === 'error')
      ? `تدقيق السلامة: ${integrity.issues.filter((item) => item.severity === 'error').length} خطأ (${integrity.issues.filter((item) => item.severity === 'error').map((item) => item.code).join('، ')}). لا تعتبر الادعاء المتأثر متحققًا.`
      : 'تدقيق السلامة: لا أخطاء في الادعاءات أو المصادر.',
    summary.claimLevelCitations
      ? 'استخدم معرّفات الادعاءات والمصادر هذه فقط. لا تُضف ادعاءً أو مصدرًا خارج هذا السجل.'
      : 'لا توجد أدلة على مستوى الادعاء. صرّح بأن التحقق على مستوى الادعاء غير متاح؛ المصادر أدناه مراجع فئة وليست إسنادًا لكل ادعاء. لا تقدّم ادعاءً علميًا أو أمانًا يتجاوز غرض الأداة.',
  ].join(' ');

  const bodyEn = [
    headerEn,
    summary.claimCount > 0 ? 'Approved claims:' : 'Approved claims: none.',
    ...claims.map((claim) => claimLine(claim, false)),
    'Source register:',
    ...pack.sources.map((source) => sourceLine(pack, source.id, false)),
  ].join('\n');

  const bodyAr = [
    headerAr,
    summary.claimCount > 0 ? 'الادعاءات المعتمدة:' : 'الادعاءات المعتمدة: لا يوجد.',
    ...claims.map((claim) => claimLine(claim, true)),
    'سجل المصادر:',
    ...pack.sources.map((source) => sourceLine(pack, source.id, true)),
  ].join('\n');

  return { summary, claims, sources: pack.sources, integrity, textEn: bodyEn, textAr: bodyAr };
}
