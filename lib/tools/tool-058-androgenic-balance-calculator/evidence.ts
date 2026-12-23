/**
 * Tool #058 — Androgenic Balance Calculator: claim-level evidence pack.
 *
 * This tool computes DHT/T and E2/T ratios. It suppresses all band-based
 * interpretations (Dominance/Balanced/Low) and clinical screening claims.
 */
import {
  UNIVERSAL_EVIDENCE_VERSION,
  UNIVERSAL_REVIEWED_AT,
  buildUniversalEvidencePack,
  type EvidenceClaim,
  type TrustedSource,
} from '@/lib/tools/evidence/universal-evidence';

const REVIEWED = '2026-12-13';
const VERSION = 'tool-058-evidence-2026-12-13';

export const TOOL_058_EVIDENCE_SOURCES: readonly TrustedSource[] = [
  {
    id: 'nist-si-prefixes',
    titleEn: 'NIST Guide to the SI — Units and Prefixes',
    titleAr: 'دليل NIST لنظام SI — الوحدات والبادئات',
    publisherEn: 'National Institute of Standards and Technology',
    publisherAr: 'المعهد الوطني للمعايير والتقنية',
    url: 'https://www.nist.gov/pml/weights-and-measures/metric-si/si-units',
    year: '2024',
    kind: 'reference',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Definition of mass concentration units (pg/mL, ng/dL) used for unit conversion.',
    scopeAr: 'تعريف وحدات تركيز الكتلة (pg/mL، ng/dL) المستخدمة لتحويل الوحدات.',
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
    scopeEn: 'Context for monitoring DHT and Estradiol during testosterone therapy.',
    scopeAr: 'سياق مراقبة DHT والإستراديول أثناء علاج التستوستيرون.',
  },
];

const CLAIMS: readonly EvidenceClaim[] = [
  {
    id: 'tool058-ratio-arithmetic',
    domain: 'pharmacokinetics',
    claimEn: 'The tool computes percentage ratios using same-unit mass concentrations (ng/dL).',
    claimAr: 'تحسب الأداة النسب المئوية باستخدام تراكيز الكتلة من نفس الوحدة (ng/dL).',
    valueEn: 'ratio % = (numerator / denominator) * 100',
    valueAr: 'النسبة % = (البسط / المقام) * 100',
    sourceIds: ['nist-si-prefixes'],
    confidence: 'High',
    uncertaintyEn: 'The arithmetic is exact for the provided inputs; no clinical interpretation is implied.',
    uncertaintyAr: 'الحساب دقيق للمدخلات المقدمة؛ ولا يتضمن أي تفسير سريري.',
  },
  {
    id: 'tool058-e2-conversion',
    domain: 'pharmacokinetics',
    claimEn: 'Estradiol is converted from pg/mL to ng/dL using the 0.1 factor (1 pg/mL = 0.1 ng/dL).',
    claimAr: 'يتم تحويل الإستراديول من pg/mL إلى ng/dL باستخدام المعامل 0.1 (1 pg/mL = 0.1 ng/dL).',
    valueEn: '1 pg/mL = 0.1 ng/dL',
    valueAr: '1 pg/mL = 0.1 ng/dL',
    sourceIds: ['nist-si-prefixes'],
    confidence: 'High',
    uncertaintyEn: 'Unit conversion is a standard SI prefix operation.',
    uncertaintyAr: 'تحويل الوحدات هو عملية بادئة قياسية في نظام SI.',
  },
  {
    id: 'tool058-descriptive-only',
    domain: 'governance',
    claimEn: 'The tool provides descriptive ratios only and does not classify the result as balanced or imbalanced.',
    claimAr: 'توفر الأداة نسبًا وصفية فقط ولا تصنف النتيجة على أنها متوازنة أو غير متوازنة.',
    valueEn: 'descriptive ratios; no clinical classification',
    valueAr: 'نسب وصفية؛ لا يوجد تصنيف سريري',
    sourceIds: ['endocrine-society-testosterone'],
    confidence: 'High',
    uncertaintyEn: 'Hormonal balance is complex and depends on receptors, symptoms, and individual physiology beyond simple ratios.',
    uncertaintyAr: 'التوازن الهرموني معقد ويعتمد على المستقبلات والأعراض والفسيولوجيا الفردية بما يتجاوز النسب البسيطة.',
  },
  // Suppressed claims
  {
    id: 'C-058-01',
    domain: 'site-reactions',
    claimEn: 'A DHT/T ratio between 10% and 25% represents a balanced androgenic profile.',
    claimAr: 'تمثل نسبة DHT/T بين 10% و25% ملفًا أندروجينيًا متوازنًا.',
    valueEn: '10–25%',
    valueAr: '10–25%',
    sourceIds: [],
    confidence: 'None',
    uncertaintyEn: 'This threshold is suppressed and pending specialist approval.',
    uncertaintyAr: 'هذا الحد محجوب وفي انتظار موافقة المختص.',
    suppressed: true,
    status: 'PENDING_SPECIALIST_APPROVAL',
  },
  {
    id: 'C-058-04',
    domain: 'site-reactions',
    claimEn: 'An E2/T ratio between 0.2% and 0.6% represents balanced estrogenic context.',
    claimAr: 'تمثل نسبة E2/T بين 0.2% و0.6% سياقًا إستروجينيًا متوازنًا.',
    valueEn: '0.2–0.6%',
    valueAr: '0.2–0.6%',
    sourceIds: [],
    confidence: 'None',
    uncertaintyEn: 'This historical value is suppressed and pending specialist approval.',
    uncertaintyAr: 'هذه القيمة التاريخية محجوبة وفي انتظار موافقة المختص.',
    suppressed: true,
    status: 'PENDING_SPECIALIST_APPROVAL',
  },
];

export const TOOL_058_EVIDENCE = buildUniversalEvidencePack({
  toolId: 'tool-058-androgenic-balance-calculator',
  toolTitleEn: 'Androgenic Balance Calculator',
  toolTitleAr: 'حاسبة التوازن الأندروجيني',
  categorySlug: 'hormonal-balance',
  version: VERSION,
  reviewedAt: REVIEWED,
  scopeEn:
    'Arithmetic computation of DHT/Testosterone and Estradiol/Testosterone ratios from laboratory measurements. It does not classify balance or predict symptoms.',
  scopeAr:
    'حساب رياضي لنسب DHT/التستوستيرون والإستراديول/التستوستيرون من القياسات المختبرية. لا يصنف التوازن ولا يتنبأ بالأعراض.',
  verification: {
    evidenceLevel: 'E3',
    reproducibleCommand: 'npx vitest run lib/tools/tool-058-androgenic-balance-calculator/evidence.test.ts',
    lastRunAt: REVIEWED,
    browserVerified: false,
    browserNoteEn: 'Manual browser smoke test pending.',
    browserNoteAr: 'في انتظار فحص المتصفح اليدوي.',
  },
  methodology: [
    { en: 'The engine adds a 0.1 multiplier to convert pg/mL (Estradiol) to ng/dL for a same-unit denominator.', ar: 'يضيف المحرك مضاعفًا قدره 0.1 لتحويل pg/mL (الإستراديول) إلى ng/dL للحصول على مقام من نفس الوحدة.' },
    { en: 'Ratios are calculated as percentage fractions of total testosterone.', ar: 'يتم حساب النسب كأجزاء مئوية من التستوستيرون الكلي.' },
  ],
  assumptions: [
    { en: 'Total Testosterone and DHT are provided in ng/dL; Estradiol is provided in pg/mL.', ar: 'يتم توفير التستوستيرون الكلي وDHT بوحدة ng/dL؛ ويتم توفير الإستراديول بوحدة pg/mL.' },
  ],
  limitations: [
    { en: 'Ratios do not account for individual receptor sensitivity or free-hormone concentrations.', ar: 'النسب لا تأخذ في الاعتبار حساسية المستقبلات الفردية أو تراكيز الهرمونات الحرة.' },
  ],
  safety: [
    { en: 'Hormonal interpretations should be conducted by a qualified endocrinologist.', ar: 'يجب أن يتم تفسير الهرمونات من قبل طبيب غدد صماء مؤهل.' },
  ],
  faq: [
    {
      questionEn: 'Why are there no "optimal" ranges shown?',
      questionAr: 'لماذا لا تظهر أي نطاقات "مثالية"؟',
      answerEn: 'Optimal ratios vary significantly based on clinical context, symptoms, and the specific laboratory assays used. This tool provides facts, not opinions.',
      answerAr: 'تختلف النسب المثالية بشكل كبير بناءً على السياق السريري والأعراض والفحوصات المختبرية المحددة المستخدمة. توفر هذه الأداة حقائق، وليس آراء.',
    },
  ],
  claims: CLAIMS,
  sources: TOOL_058_EVIDENCE_SOURCES,
  claimLevelCitations: true,
});

export const TOOL_058_EVIDENCE_GROUPS = (
  ['pharmacokinetics', 'governance', 'site-reactions'] as const
).map((domain) => ({
  domain,
  titleEn:
    domain === 'pharmacokinetics'
      ? 'Arithmetic and conversions'
      : domain === 'governance'
        ? 'Governance and safety'
        : 'Interpretation and bands',
  titleAr:
    domain === 'pharmacokinetics'
      ? 'الحساب والتحويلات'
      : domain === 'governance'
        ? 'الحوكمة والسلامة'
        : 'التفسير والنطاقات',
  claims: CLAIMS.filter((claim) => claim.domain === domain),
}));

export const TOOL_058_EVIDENCE_VERSION = VERSION;
export const TOOL_058_EVIDENCE_REVIEWED_AT = REVIEWED;
export { UNIVERSAL_EVIDENCE_VERSION };
