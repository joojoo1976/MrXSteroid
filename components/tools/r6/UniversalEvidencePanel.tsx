/**
 * Universal evidence surface, rendered by every SmartTools route.
 *
 * Deliberately verbose: the visitor can expand the full methodology, every
 * assumption, every known limitation, the safety boundary, the complete claim
 * list, and every source — including low-tier and conflicting ones.
 * A missing tool-specific citation is stated, never papered over.
 */
import {
  buildUniversalEvidencePack,
  claimSources,
  evidenceLevelDefinition,
  sourceCompleteness,
  tierDefinition,
  type EvidenceClaim,
  type EvidenceDomain,
  type TrustedSource,
  type UniversalEvidencePack,
} from '@/lib/tools/evidence/universal-evidence';
import { isContextQaEnabled } from '@/lib/tools/evidence/result-intelligence';
import { ToolQa } from './ToolQa';

interface UniversalEvidencePanelProps {
  locale: 'ar' | 'en';
  toolId: string;
  toolTitleEn: string;
  toolTitleAr: string;
  categorySlug?: string | null;
  pack?: UniversalEvidencePack;
}

const DOMAIN_ORDER: readonly EvidenceDomain[] = [
  'pharmacokinetics',
  'injection-safety',
  'rotation',
  'site-reactions',
  'technique',
  'monitoring',
  'nutrition',
  'training',
  'governance',
  'contract',
];

const DOMAIN_TITLE: Readonly<Record<EvidenceDomain, { en: string; ar: string }>> = {
  pharmacokinetics: { en: 'Pharmacokinetics and half-lives', ar: 'الحركية الدوائية وأنصاف الأعمار' },
  'injection-safety': { en: 'Injection volume and safety', ar: 'حجم الحقن والسلامة' },
  rotation: { en: 'Site rotation and local tolerance', ar: 'تدوير المواقع والتحمل الموضعي' },
  'site-reactions': { en: 'Local reactions and site care', ar: 'التفاعلات الموضعية والعناية بالموقع' },
  technique: { en: 'Technique and equipment', ar: 'التقنية والمعدات' },
  monitoring: { en: 'Monitoring and interpretation', ar: 'المراقبة والتفسير' },
  nutrition: { en: 'Nutrition evidence', ar: 'أدلة التغذية' },
  training: { en: 'Training evidence', ar: 'أدلة التدريب' },
  governance: { en: 'Governance and reporting', ar: 'الحوكمة والإبلاغ' },
  contract: { en: 'Contract claim inventory (suppressed)', ar: 'سجل ادعاءات العقد (موقوف)' },
};

const KIND_LABEL: Readonly<Record<TrustedSource['kind'], { en: string; ar: string }>> = {
  regulator: { en: 'Regulator', ar: 'جهة تنظيمية' },
  guideline: { en: 'Guideline', ar: 'دليل إرشادي' },
  systematic_review: { en: 'Systematic review', ar: 'مراجعة منهجية' },
  peer_review: { en: 'Peer-reviewed', ar: 'محكّم' },
  academic: { en: 'Academic', ar: 'أكاديمي' },
  reference: { en: 'Reference', ar: 'مرجع' },
  secondary: { en: 'Secondary', ar: 'ثانوي' },
  expert: { en: 'Expert / non-clinical', ar: 'خبرة / غير سريري' },
};

const CONFIDENCE_CLASS: Readonly<Record<EvidenceClaim['confidence'], string>> = {
  High: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
  Moderate: 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300',
  'Low-Moderate': 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
  Low: 'border-orange-300 bg-orange-50 text-orange-900 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-300',
  None: 'border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
};

const TIER_CLASS: Readonly<Record<TrustedSource['tier'], string>> = {
  A: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
  B: 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300',
  C: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
};

function safeAnchorId(toolId: string): string {
  return 'evidence-' + toolId.replace(/[^a-zA-Z0-9_-]/g, '-');
}

function sourceHref(source: TrustedSource): string | null {
  return /^https:\/\//.test(source.url) ? source.url : null;
}

export function UniversalEvidencePanel({
  locale,
  toolId,
  toolTitleEn,
  toolTitleAr,
  categorySlug,
  pack,
}: UniversalEvidencePanelProps) {
  const isAr = locale === 'ar';
  const evidence = pack ?? buildUniversalEvidencePack({ toolId, toolTitleEn, toolTitleAr, categorySlug });
  const level = evidenceLevelDefinition(evidence.verification.evidenceLevel);
  const stats = sourceCompleteness(evidence);
 const suppressedClaims = evidence.claims.filter((claim) => claim.suppressed === true).length;
 const unresolvedClaims = evidence.claims.filter(
 (claim) => claim.suppressed !== true && claimSources(claim, evidence.sources).length === 0,
 ).length;
  const headingId = safeAnchorId(toolId) + '-heading';
  const toolTitle = isAr ? evidence.toolTitleAr : evidence.toolTitleEn;
  const groups = DOMAIN_ORDER
    .map((domain) => ({
      domain,
      titleEn: DOMAIN_TITLE[domain].en,
      titleAr: DOMAIN_TITLE[domain].ar,
      claims: evidence.claims.filter((claim) => claim.domain === domain),
    }))
    .filter((group) => group.claims.length > 0);
  const unmatchedClaims = evidence.claims.filter((claim) => !DOMAIN_ORDER.includes(claim.domain));
  if (unmatchedClaims.length > 0) {
    groups.push({
      domain: unmatchedClaims[0]!.domain,
      titleEn: 'Other claims',
      titleAr: 'ادعاءات أخرى',
      claims: unmatchedClaims,
    });
  }

  return (
    <section
      id={safeAnchorId(toolId)}
      data-testid="universal-evidence"
      data-tool-id={toolId}
      data-evidence-level={evidence.verification.evidenceLevel}
      aria-labelledby={headingId}
      dir={isAr ? 'rtl' : 'ltr'}
      className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
    >
      <header className="border-b border-zinc-200 bg-zinc-50 px-4 py-5 dark:border-zinc-800 dark:bg-zinc-900/60 sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            {isAr ? 'طبقة الأدلة العالمية · R6.1' : 'Universal evidence layer · R6.1'}
          </span>
          <span className="rounded-full border border-zinc-300 bg-white px-2.5 py-1 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
            {level.level} · {isAr ? level.labelAr : level.labelEn}
          </span>
          <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
            {isAr ? 'بلا حجب لمعلومات السلامة' : 'No safety information withheld'}
          </span>
        </div>
        <h2 id={headingId} className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">
          {isAr ? 'معلومات كاملة ومصادر موثوقة' : 'Complete information and trusted sources'}
        </h2>
        <p className="mt-2 max-w-4xl text-sm leading-7 text-zinc-700 dark:text-zinc-300">
          {isAr
            ? 'لهذه الأداة (' + toolTitle + ') نعرض النطاق والمنهجية والافتراضات والقيود والسلامة وكل ادعاء وكل مصدر. لا نُخفي مصدرًا منخفض الدرجة ولا نتيجة غير مريحة، ونقول صراحةً عندما لا يوجد إسناد على مستوى الادعاء.'
            : 'For this tool (' + toolTitle + ') we expose the scope, method, assumptions, limitations, safety boundary, every claim, and every source. Low-tier or inconvenient evidence is not hidden, and missing claim-level support is stated explicitly.'}
        </p>
      </header>

      <div className="space-y-5 px-4 py-5 sm:px-6">
        <div className="grid gap-3 md:grid-cols-3">
          <article className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              {isAr ? 'مستوى التحقق' : 'Verification level'}
            </h3>
            <p className="mt-1 text-sm font-semibold">{level.level} — {isAr ? level.labelAr : level.labelEn}</p>
            <p className="mt-1 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
              {isAr ? level.requirementAr : level.requirementEn}
            </p>
            <p className="mt-2 break-words text-xs text-zinc-600 dark:text-zinc-400">
              <span className="font-semibold">{isAr ? 'الأمر القابل لإعادة التشغيل:' : 'Reproducible command:'}</span>{' '}
              <code className="rounded bg-zinc-100 px-1 py-0.5 dark:bg-zinc-900">{evidence.verification.reproducibleCommand}</code>
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              <span className="font-semibold">{isAr ? 'آخر تشغيل:' : 'Last run:'}</span> {evidence.verification.lastRunAt}
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              <span className="font-semibold">{isAr ? 'تحقق المتصفح:' : 'Browser verification:'}</span>{' '}
              {evidence.verification.browserVerified ? (isAr ? 'مسجّل' : 'Recorded') : (isAr ? 'غير مسجّل بعد' : 'Not recorded yet')}
            </p>
            <p className="mt-1 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
              {isAr ? evidence.verification.browserNoteAr : evidence.verification.browserNoteEn}
            </p>
          </article>

          <article className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              {isAr ? 'تغطية الإسناد' : 'Citation coverage'}
            </h3>
            <p className="mt-1 text-sm font-semibold">
              {stats.claimsWithSources}/{stats.claims} {isAr ? 'ادعاء مسند' : 'claims sourced'}
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {isAr ? 'المصادر:' : 'Sources:'} {stats.sources} · A {stats.tierA} · B {stats.tierB} · C {stats.tierC}
            </p>
            {stats.claims === 0 ? (
              <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs leading-6 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                {isAr
                  ? 'لا توجد ادعاءات صحية مسجّلة لهذه الأداة في حزمة الأدلة بعد. المصادر أدناه مرجعية للفئة، وليست إسنادًا لكل عبارة في الواجهة.'
                  : 'No claim-level health claims are registered for this tool yet. The sources below are category references, not a citation for every sentence in the interface.'}
              </p>
            ) : null}
            {unresolvedClaims > 0 ? (
 <p className="mt-2 rounded-lg border border-rose-300 bg-rose-50 p-2 text-xs leading-6 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
 {isAr
 ? 'تحذير: ' + unresolvedClaims + ' ادعاء بلا مصدر مطابق. يظهر كـ NOT_VERIFIED ولا يُعامَل كدليل.'
 : 'Warning: ' + unresolvedClaims + ' claim(s) have no matching source. They are shown as NOT_VERIFIED, not as evidence.'}
 </p>
 ) : null}
 {suppressedClaims > 0 ? (
 <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 p-2 text-xs leading-6 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
 {isAr
 ? suppressedClaims + ' ادعاءً موقوفًا من عقد الأداة معروض للشفافية فقط، ولا يُستخدم في المحرك ولا يُعد دليلًا.'
 : suppressedClaims + ' suppressed contract claim(s) are listed for transparency only. They are not used by the engine and are not evidence.'}
 </p>
 ) : null}
            <p className="mt-2 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
              {isAr
                ? 'درجة المصدر لا تعني أن كل جملة فيه صحيحة؛ تعني نوع المصدر وطبقته.'
                : 'A source tier describes the source type; it does not make every sentence in it correct.'}
            </p>
          </article>

          <article className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <h3 className="text-xs font-bold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              {isAr ? 'النطاق والنسخة' : 'Scope and version'}
            </h3>
            <p className="mt-1 break-all text-sm font-semibold">{evidence.toolId}</p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {isAr ? 'النسخة:' : 'Version:'} {evidence.version}
            </p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {isAr ? 'آخر مراجعة:' : 'Reviewed:'} {evidence.reviewedAt}
            </p>
            <p className="mt-2 text-xs leading-6 text-zinc-700 dark:text-zinc-300">
              {isAr ? evidence.scopeAr : evidence.scopeEn}
            </p>
          </article>
        </div>

        <details open className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            {isAr ? 'المنهجية الكاملة — خطوة بخطوة' : 'Full methodology — step by step'}
          </summary>
          <ol className="mt-3 space-y-2 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            {evidence.methodology.map((step, index) => (
              <li key={'method-' + index} className="flex gap-2">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold dark:bg-zinc-900">
                  {index + 1}
                </span>
                <span>{isAr ? step.ar : step.en}</span>
              </li>
            ))}
          </ol>
        </details>

        <details className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            {isAr ? 'الافتراضات — ما تفترضه الأداة قبل أن تحسب' : 'Assumptions — what the tool takes as given'}
          </summary>
          <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            {evidence.assumptions.map((item, index) => (
              <li key={'assumption-' + index}>{isAr ? item.ar : item.en}</li>
            ))}
          </ul>
        </details>

        <details open className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            {isAr ? 'القيود وعدم اليقين — ما لا تستطيع الأداة فعله' : 'Limitations and uncertainty — what the tool cannot do'}
          </summary>
          <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            {evidence.limitations.map((item, index) => (
              <li key={'limitation-' + index}>{isAr ? item.ar : item.en}</li>
            ))}
          </ul>
        </details>

        <details open className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 dark:border-rose-900 dark:bg-rose-950/20">
          <summary className="cursor-pointer text-sm font-bold text-rose-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 dark:text-rose-200">
            {isAr ? 'السلامة والأعلام الحمراء — اقرأها قبل استخدام النتيجة' : 'Safety and red flags — read before using the result'}
          </summary>
          <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-7 text-rose-900 dark:text-rose-200">
            {evidence.safety.map((item, index) => (
              <li key={'safety-' + index}>{isAr ? item.ar : item.en}</li>
            ))}
          </ul>
        </details>

        <details className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            {isAr ? 'الادعاءات والمصادر (' + stats.claims + ' ادعاء · ' + stats.sources + ' مصدر)' : 'Claims and sources (' + stats.claims + ' claims · ' + stats.sources + ' sources)'}
          </summary>
          {evidence.claims.length === 0 ? (
            <p className="mt-3 rounded-lg border border-zinc-200 p-3 text-sm leading-7 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              {isAr
                ? 'لا توجد ادعاءات صحية مسجّلة لهذه الأداة. هذا ليس ادعاءً بالاكتمال؛ إنه غياب حزمة إسناد على مستوى الادعاء. راجع المصادر العامة للفئة أدناه.'
                : 'No claim-level health claims are registered for this tool. This is not a claim of completeness; it is the absence of a claim-level pack. See the category references below.'}
            </p>
          ) : (
            <div className="mt-3 space-y-4">
              {groups.map((group) => (
                <section key={group.domain + '-' + group.titleEn} aria-label={isAr ? group.titleAr : group.titleEn}>
                  <h3 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                    {isAr ? group.titleAr : group.titleEn}{' '}
                    <span className="font-normal text-zinc-500 dark:text-zinc-400">({group.claims.length})</span>
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {group.claims.map((claim) => (
                      <li key={claim.id} data-testid="evidence-claim" data-claim-id={claim.id} data-suppressed={claim.suppressed ? 'true' : 'false'} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                          <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">{claim.id}</span>
                          <span className={CONFIDENCE_CLASS[claim.confidence] + ' rounded-full border px-2 py-0.5'}>
                            {isAr ? 'الثقة:' : 'Confidence:'} {claim.confidence}
                          </span>
                          {claim.suppressed ? (
 <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">SUPPRESSED</span>
 ) : claimSources(claim, evidence.sources).length === 0 ? (
                            <span className="rounded-full border border-rose-300 bg-rose-50 px-2 py-0.5 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">NOT_VERIFIED</span>
                          ) : null}
                        </div>
                        <p className="mt-2 text-sm font-medium leading-7">{isAr ? claim.claimAr : claim.claimEn}</p>
                        <p className="mt-1 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
                          <span className="font-semibold">{isAr ? 'القيمة:' : 'Value:'}</span>{' '}
                          <span dir="ltr" className="inline-block">{isAr ? claim.valueAr : claim.valueEn}</span>
                        </p>
                        <p className="mt-1 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
                          <span className="font-semibold">{isAr ? 'عدم اليقين:' : 'Uncertainty:'}</span>{' '}
                          {isAr ? claim.uncertaintyAr : claim.uncertaintyEn}
                        </p>
 {claim.suppressed ? (
 <p className="mt-1 text-xs leading-6 text-amber-800 dark:text-amber-300">
 {isAr
 ? 'هذا الادعاء مسجّل في عقد الأداة لكنه موقوف، ولا يُستخدم في المحرك ولا في الواجهة، ولا يُعد دليلًا.'
 : 'This claim is recorded in the tool contract but suppressed. It is not used by the engine or the UI, and it is not evidence.'}
 </p>
 ) : null}
                        <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                          {claimSources(claim, evidence.sources).map((source) => {
                            const href = sourceHref(source);
                            return (
                              <li key={claim.id + '-' + source.id}>
                                {href ? (
                                  <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded border border-zinc-300 px-2 py-1 text-zinc-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-zinc-700 dark:text-zinc-300">
                                    <span className="font-mono">{source.id}</span>
                                    <span aria-hidden="true">↗</span>
                                  </a>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded border border-zinc-300 px-2 py-1 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                                    <span className="font-mono">{source.id}</span>
                                    <span>{isAr ? 'لا رابط أصلي' : 'no original link'}</span>
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </details>

        <details className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            {isAr ? 'سجل المصادر الكامل (' + stats.sources + ')' : 'Full source register (' + stats.sources + ')'}
          </summary>
          <ul className="mt-3 space-y-2">
            {evidence.sources.map((source) => {
              const href = sourceHref(source);
              const tier = tierDefinition(source.tier);
              return (
                <li key={source.id} data-testid="evidence-source" data-source-id={source.id} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">{source.id}</span>
                    <span className={TIER_CLASS[source.tier] + ' rounded-full border px-2 py-0.5 font-semibold'}>
                      {tier.tier} · {isAr ? tier.labelAr : tier.labelEn}
                    </span>
                    <span className="rounded-full border border-zinc-300 px-2 py-0.5 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                      {isAr ? KIND_LABEL[source.kind].ar : KIND_LABEL[source.kind].en}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400">{source.year || '—'}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold leading-6" lang="en" dir="ltr">{source.titleEn}</p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{source.publisherEn}</p>
                  <p className="mt-1 text-xs leading-6 text-zinc-600 dark:text-zinc-400">
                    {isAr ? source.scopeAr : source.scopeEn}
                  </p>
                  {source.quoteEn ? (
                    <blockquote className="mt-2 border-s-2 border-zinc-300 ps-3 text-xs italic leading-6 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400" lang="en" dir="ltr">
                      “{source.quoteEn}”
                    </blockquote>
                  ) : null}
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={(isAr ? 'فتح المصدر الأصلي' : 'Open original source') + ': ' + source.titleEn} className="font-semibold text-amber-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:text-amber-400">
                        {isAr ? 'فتح المصدر الأصلي' : 'Open original source'} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <span className="text-zinc-500 dark:text-zinc-400">{isAr ? 'لا يوجد رابط أصلي منشور' : 'No published original link'}</span>
                    )}
                    <span className="text-zinc-500 dark:text-zinc-400">
                      {isAr ? 'تاريخ الوصول:' : 'Accessed:'} {source.accessedAt}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </details>

        <details className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
          <summary className="cursor-pointer text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400">
            {isAr ? 'الأسئلة الشائعة — إجابات كاملة' : 'FAQ — complete answers'}
          </summary>
          <dl className="mt-3 space-y-4">
            {evidence.faq.map((item, index) => (
              <div key={'faq-' + index}>
                <dt className="text-sm font-semibold">{isAr ? item.questionAr : item.questionEn}</dt>
                <dd className="mt-1 text-sm leading-7 text-zinc-700 dark:text-zinc-300">{isAr ? item.answerAr : item.answerEn}</dd>
              </div>
            ))}
          </dl>
        </details>

        {isContextQaEnabled(toolId) ? <ToolQa toolSlug={toolId} locale={locale} /> : null}

        <details className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
          <summary className="cursor-pointer text-sm font-bold text-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 dark:text-emerald-200">
            {isAr ? 'سياسة المعلومات للزائر — بلا حدود صناعية' : 'Visitor information policy — no artificial cap'}
          </summary>
          <ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-7 text-emerald-950 dark:text-emerald-100">
            <li>{isAr ? 'كل قيمة محسوبة تُعرض بوحدتها وبأصلها؛ لا درجة مخفية ولا ملخص يحل محل التفاصيل.' : 'Every computed value is shown with its unit and provenance; no hidden score and no summary replacing the detail.'}</li>
            <li>{isAr ? 'الحقل الغائب أو غير المنطبق يظهر بسبب صريح؛ لا يُملأ بتخمين ولا يُحذف بصمت.' : 'A missing or non-applicable field carries an explicit reason; it is not filled with a guess or silently deleted.'}</li>
            <li>{isAr ? 'كل ادعاء صحي يحمل معرّفًا ومصدرًا وثقة وعدم يقين، أو يُوسم NOT_VERIFIED.' : 'Every health claim carries an identifier, source, confidence, and uncertainty, or is marked NOT_VERIFIED.'}</li>
            <li>{isAr ? 'تُعرض المصادر المنخفضة الدرجة والمتعارضة أيضًا؛ لا نُخفي ما يضعف الاستنتاج.' : 'Low-tier and conflicting sources are shown too; nothing that weakens the conclusion is hidden.'}</li>
            <li>{isAr ? 'معلومات السلامة لا تُحجب خلف تسجيل دخول أو دفع أو طبقة AI.' : 'Safety information is not withheld behind login, payment, or an AI layer.'}</li>
            <li>{isAr ? 'نحتفظ بلغة المصدر الأصلية؛ الترجمة لا تُستبدل بالنص الإنجليزي الدقيق.' : 'The source language is preserved; a translation never replaces the exact English text.'}</li>
            <li>{isAr ? 'التصحيحات مرحّب بها: أرسل معرّف المصدر والادعاء وما لاحظته، دون بيانات طبية شخصية.' : 'Corrections are welcome: send the source ID, the claim, and what you observed, without personal medical data.'}</li>
            <li>{isAr ? 'الذكاء الاصطناعي، إن ظهر، شرح؛ لا يغيّر المحرك ولا يضيف مصدرًا ولا يمنح تشخيصًا.' : 'AI, if present, is explanatory; it does not change the engine, add a source, or provide a diagnosis.'}</li>
          </ul>
        </details>
      </div>
    </section>
  );
}

export default UniversalEvidencePanel;
