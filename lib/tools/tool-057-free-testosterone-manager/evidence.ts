/**
 * Tool #057 — Free Testosterone Manager: claim-level evidence pack.
 *
 * This tool computes a free-testosterone estimate using equilibrium-binding
 * equations (Vermeulen). It suppresses all band-based interpretations (Low/Normal/High)
 * and diagnostic claims.
 */
import {
  UNIVERSAL_EVIDENCE_VERSION,
  UNIVERSAL_REVIEWED_AT,
  buildUniversalEvidencePack,
  type EvidenceClaim,
  type TrustedSource,
} from '@/lib/tools/evidence/universal-evidence';

const REVIEWED = '2026-12-13';
const VERSION = 'tool-057-evidence-2026-12-13';

export const TOOL_057_EVIDENCE_SOURCES: readonly TrustedSource[] = [
  {
    id: 'vermeulen-1999',
    titleEn: 'A critical evaluation of simple methods for the estimation of free testosterone in serum',
    titleAr: 'تقييم نقدي للطرق البسيطة لتقدير التستوستيرون الحر في المصل',
    publisherEn: 'Journal of Clinical Endocrinology & Metabolism',
    publisherAr: 'مجلة الغدد الصماء والتمثيل الغذائي السريري',
    url: 'https://academic.oup.com/jcem/article/84/10/3666/2864459',
    year: '1999',
    kind: 'peer_review',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'The mathematical foundation for the equilibrium-binding equation used to estimate free testosterone.',
    scopeAr: 'الأساس الرياضي لمعادلة الارتباط المتوازن المستخدمة لتقدير التستوستيرون الحر.',
  },
  {
    id: 'ho-2006',
    titleEn: 'Calculated free testosterone in men: comparison of four equations and diagnostic accuracy in the assessment of androgen deficiency',
    titleAr: 'التستوستيرون الحر المحسوب لدى الرجال: مقارنة بين أربع معادلات والدقة التشخيصية في تقييم نقص الأندروجين',
    publisherEn: 'Annals of Clinical Biochemistry',
    publisherAr: 'حوليات الكيمياء الحيوية السريرية',
    url: 'https://journals.sagepub.com/doi/10.1258/000456306778904678',
    year: '2006',
    kind: 'peer_review',
    tier: 'B',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Evaluation of the diagnostic accuracy of calculated free testosterone equations.',
    scopeAr: 'تقييم الدقة التشخيصية لمعادلات التستوستيرون الحر المحسوبة.',
  },
  {
    id: 'endocrine-society-testosterone',
    titleEn: 'Testosterone Therapy in Men With Hypogonadism: An Endocrine Society Clinical Practice Guideline',
    titleAr: 'علاج التستوستيرون لدى الرجال المصابين بقصور الغدد التناسلية: إرشادات الممارسة السريرية لجمعية الغدد الصماء',
    publisherEn: 'Endocrine Society',
    publisherAr: 'جمعية الغدد الصماء',
    url: 'https://academic.oup.com/jcem/article/103/5/1715/4939378',
    year: '2018',
    kind: 'guideline',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Clinical context for when free testosterone calculation is preferred over total testosterone alone.',
    scopeAr: 'السياق السريري للحالات التي يُفضل فيها حساب التستوستيرون الحر على التستوستيرون الكلي وحده.',
  },
];

const CLAIMS: readonly EvidenceClaim[] = [
  {
    id: 'tool057-vermeulen-formula',
    domain: 'pharmacokinetics',
    claimEn: 'The tool uses the Vermeulen equilibrium-binding equation to estimate free testosterone from total testosterone, SHBG, and albumin.',
    claimAr: 'تستخدم الأداة معادلة فيرميولين للارتباط المتوازن لتقدير التستوستيرون الحر من التستوستيرون الكلي، وSHBG، والألبومين.',
    valueEn: 'Vermeulen (1999) equation',
    valueAr: 'معادلة فيرميولين (1999)',
    sourceIds: ['vermeulen-1999'],
    confidence: 'High',
    uncertaintyEn: 'Calculated free testosterone (cFT) is an estimate and may differ from direct equilibrium dialysis results.',
    uncertaintyAr: 'التستوستيرون الحر المحسوب (cFT) هو تقدير وقد يختلف عن نتائج الدياليز المتوازن المباشر.',
  },
  {
    id: 'tool057-descriptive-only',
    domain: 'governance',
    claimEn: 'The tool provides a mathematical estimate only and does not classify the result as low, normal, or high.',
    claimAr: 'توفر الأداة تقديرًا رياضيًا فقط ولا تصنف النتيجة على أنها منخفضة أو طبيعية أو مرتفعة.',
    valueEn: 'descriptive calculation; no reference range',
    valueAr: 'حساب وصفي؛ لا يوجد نطاق مرجعي',
    sourceIds: ['endocrine-society-testosterone'],
    confidence: 'High',
    uncertaintyEn: 'Reference ranges for free testosterone are not standardized and vary by laboratory and methodology.',
    uncertaintyAr: 'النطاقات المرجعية للتستوستيرون الحر غير موحدة وتختلف حسب المختبر والمنهجية.',
  },
  {
    id: 'tool057-no-diagnosis',
    domain: 'governance',
    claimEn: 'Calculated free testosterone is a clinical indicator but is not sufficient for a diagnosis of hypogonadism without specialist review.',
    claimAr: 'التستوستيرون الحر المحسوب هو مؤشر سريري ولكنه ليس كافيًا لتشخيص قصور الغدد التناسلية دون مراجعة المختص.',
    valueEn: 'no diagnosis provided',
    valueAr: 'لا يتم تقديم تشخيص',
    sourceIds: ['endocrine-society-testosterone', 'ho-2006'],
    confidence: 'High',
    uncertaintyEn: 'Diagnosis requires clinical symptoms and repeat testing as per international guidelines.',
    uncertaintyAr: 'يتطلب التشخيص أعراضًا سريرية وإعادة الفحص وفقًا للإرشادات الدولية.',
  },
  // Suppressed claims
  {
    id: 'CLAIM-BAND-LOW',
    domain: 'governance',
    claimEn: 'A free/total testosterone fraction below 1.5 % means a low free fraction.',
    claimAr: 'نسبة التستوستيرون الحر إلى الكلي الأقل من 1.5 % تعني جزءًا حرًا منخفضًا.',
    valueEn: '< 1.5 %',
    valueAr: '< 1.5 %',
    sourceIds: [],
    confidence: 'None',
    uncertaintyEn: 'This threshold is suppressed and pending specialist approval.',
    uncertaintyAr: 'هذا الحد محجوب وفي انتظار موافقة المختص.',
    suppressed: true,
    status: 'PENDING_SPECIALIST_APPROVAL',
  },
  {
    id: 'CLAIM-REFERENCE-RANGE',
    domain: 'governance',
    claimEn: 'Free testosterone 15-50 pg/mL is a valid reference range for every adult.',
    claimAr: 'التستوستيرون الحر 15-50 بيكوغرام/مل هو نطاق مرجعي صالح لكل بالغ.',
    valueEn: '15-50 pg/mL',
    valueAr: '15-50 بيكوغرام/مل',
    sourceIds: [],
    confidence: 'None',
    uncertaintyEn: 'Global reference ranges for free testosterone are currently unavailable and pending D-C4 approval.',
    uncertaintyAr: 'النطاقات المرجعية العالمية للتستوستيرون الحر غير متاحة حاليًا وفي انتظار موافقة D-C4.',
    suppressed: true,
    status: 'PENDING_SPECIALIST_APPROVAL',
  },
];

export const TOOL_057_EVIDENCE = buildUniversalEvidencePack({
  toolId: 'tool-057-free-testosterone-manager',
  toolTitleEn: 'Free Testosterone Manager',
  toolTitleAr: 'مدير التستوستيرون الحر',
  categorySlug: 'hormonal-balance',
  version: VERSION,
  reviewedAt: REVIEWED,
  scopeEn:
    'Mathematical estimation of free testosterone using equilibrium-binding equations. It does not provide reference ranges or diagnostic status.',
  scopeAr:
    'تقدير رياضي للتستوستيرون الحر باستخدام معادلات الارتباط المتوازن. لا يوفر نطاقات مرجعية أو حالة تشخيصية.',
  verification: {
    evidenceLevel: 'E3',
    reproducibleCommand: 'npx vitest run lib/tools/tool-057-free-testosterone-manager/evidence.test.ts',
    lastRunAt: REVIEWED,
    browserVerified: false,
    browserNoteEn: 'Manual production-mode browser smoke test has not been recorded.',
    browserNoteAr: 'لم يتم تسجيل فحص دخان المتصفح في وضع الإنتاج اليدوي.',
  },
  methodology: [
    { en: 'The engine implements the Vermeulen equation using standard association constants (Ka) for SHBG and Albumin.', ar: 'ينفذ المحرك معادلة فيرميولين باستخدام ثوابت الارتباط القياسية (Ka) لـ SHBG والألبومين.' },
    { en: 'All population-based reference ranges and band classifications are suppressed.', ar: 'يتم حجب جميع النطاقات المرجعية القائمة على السكان وتصنيفات النطاقات.' },
  ],
  assumptions: [
    { en: 'The user provides laboratory-measured values for total testosterone, SHBG, and albumin.', ar: 'يقدم المستخدم قيمًا مقاسة مختبريًا للتستوستيرون الكلي، وSHBG، والألبومين.' },
    { en: 'Albumin concentration is stable and within physiological limits.', ar: 'تركيز الألبومين مستقر وضمن الحدود الفسيولوجية.' },
  ],
  limitations: [
    { en: 'cFT is an estimate; the golden standard remains equilibrium dialysis, which is often clinically unavailable.', ar: 'cFT هو تقدير؛ ويبقى المعيار الذهبي هو الدياليز المتوازن، والذي غالبًا ما يكون غير متاح سريريًا.' },
    { en: 'Calculations may be less accurate in conditions that significantly alter albumin binding capacity.', ar: 'قد تكون الحسابات أقل دقة في الحالات التي تغير بشكل كبير قدرة ارتباط الألبومين.' },
  ],
  safety: [
    { en: 'Androgen deficiency diagnosis and treatment require a qualified physician.', ar: 'يتطلب تشخيص وعلاج نقص الأندروجين طبيبًا مؤهلاً.' },
  ],
  faq: [
    {
      questionEn: 'Why does my calculated result differ from the lab report?',
      questionAr: 'لماذا تختلف نتيجتي المحسوبة عن تقرير المختبر؟',
      answerEn: 'Labs use various methodologies (Direct Immunoassay, Equilibrium Dialysis, or different equations). This tool uses the standard Vermeulen equation for transparency and reproducibility.',
      answerAr: 'تستخدم المختبرات منهجيات مختلفة (المقايسة المناعية المباشرة، أو الدياليز المتوازن، أو معادلات مختلفة). تستخدم هذه الأداة معادلة فيرميولين القياسية للشفافية وقابلية التكرار.',
    },
  ],
  claims: CLAIMS,
  sources: TOOL_057_EVIDENCE_SOURCES,
  claimLevelCitations: true,
});

export const TOOL_057_EVIDENCE_GROUPS = (
  ['pharmacokinetics', 'governance', 'training'] as const
).map((domain) => ({
  domain,
  titleEn:
    domain === 'pharmacokinetics'
      ? 'Mathematical principles'
      : domain === 'governance'
        ? 'Governance and safety'
        : 'Interpretation and bands',
  titleAr:
    domain === 'pharmacokinetics'
      ? 'المبادئ الرياضية'
      : domain === 'governance'
        ? 'الحوكمة والسلامة'
        : 'التفسير والنطاقات',
  claims: CLAIMS.filter((claim) => claim.domain === domain),
}));

export const TOOL_057_EVIDENCE_VERSION = VERSION;
export const TOOL_057_EVIDENCE_REVIEWED_AT = REVIEWED;
export { UNIVERSAL_EVIDENCE_VERSION };
