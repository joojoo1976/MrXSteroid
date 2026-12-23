/**
 * Tool #056 — Mini PCT Calculator: claim-level evidence pack.
 *
 * This tool is purely descriptive: last_dose_date + interval + duration.
 * It suppresses all historical washout and duration protocols (Pending Approval).
 */
import {
  UNIVERSAL_EVIDENCE_VERSION,
  UNIVERSAL_REVIEWED_AT,
  buildUniversalEvidencePack,
  type EvidenceClaim,
  type TrustedSource,
} from '@/lib/tools/evidence/universal-evidence';

const REVIEWED = '2026-12-13';
const VERSION = 'tool-056-evidence-2026-12-13';

export const TOOL_056_EVIDENCE_SOURCES: readonly TrustedSource[] = [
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
    scopeEn: 'Clinical monitoring of testosterone levels and HPTA suppression/recovery principles.',
    scopeAr: 'المراقبة السريرية لمستويات التستوستيرون ومبادئ تثبيط/استعادة محور HPTA.',
  },
  {
    id: 'nist-time-standard',
    titleEn: 'NIST Time and Frequency Division — UTC Standard',
    titleAr: 'قسم الوقت والتردد في NIST — معيار UTC',
    publisherEn: 'National Institute of Standards and Technology',
    publisherAr: 'المعهد الوطني للمعايير والتقنية',
    url: 'https://www.nist.gov/pml/time-and-frequency-division',
    year: '2024',
    kind: 'reference',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Scientific definition of Coordinated Universal Time (UTC) used for calendar arithmetic.',
    scopeAr: 'التعريف العلمي للتوقيت العالمي المنسق (UTC) المستخدم في الحسابات التقويمية.',
  },
  {
    id: 'fda-clomiphene-label',
    titleEn: 'Clomid (clomiphene citrate) — FDA label',
    titleAr: 'كلوميد (سترات الكلوميفين) — ملصق FDA',
    publisherEn: 'US Food and Drug Administration',
    publisherAr: 'إدارة الغذاء والدواء الأمريكية',
    url: 'https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=016131',
    year: '2023',
    kind: 'regulator',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Pharmacokinetics and half-life of clomiphene, used to understand the necessity of washout windows.',
    scopeAr: 'الحركية الدوائية والعمر النصفي للكلوميفين، المستخدم لفهم ضرورة فترات التطهير (washout).',
  },
];

const CLAIMS: readonly EvidenceClaim[] = [
  {
    id: 'tool056-arithmetic-logic',
    domain: 'contract',
    claimEn: 'The tool adds the user-stated interval and duration days to the last-dose date using UTC calendar arithmetic.',
    claimAr: 'تضيف الأداة أيام الفاصل الزمني والمدة التي حددها المستخدم إلى تاريخ آخر جرعة باستخدام الحساب التقويمي بنظام UTC.',
    valueEn: 'interval_end = last_dose + interval; duration_end = interval_end + duration',
    valueAr: 'نهاية الفاصل = آخر جرعة + الفاصل؛ نهاية المدة = نهاية الفاصل + المدة',
    sourceIds: ['nist-time-standard'],
    confidence: 'High',
    uncertaintyEn: 'The calculation is exact for the entered integers but does not account for leap seconds or timezone transitions (it uses fixed UTC days).',
    uncertaintyAr: 'الحساب دقيق للأرقام الصحيحة المدخلة ولكنه لا يراعي الثواني الكبيسة أو انتقالات المناطق الزمنية (يستخدم أيام UTC ثابتة).',
  },
  {
    id: 'tool056-no-recommendation',
    domain: 'governance',
    claimEn: 'The tool does not recommend a PCT start date, dose, or protocol; it only plots the timeline for the values entered by the user or clinician.',
    claimAr: 'لا توصي الأداة بتاريخ بدء PCT أو جرعة أو بروتوكول؛ بل ترسم فقط الجدول الزمني للقيم التي أدخلها المستخدم أو المختص.',
    valueEn: 'descriptive only; no clinical recommendation',
    valueAr: 'وصفي فقط؛ لا توجد توصية سريرية',
    sourceIds: ['endocrine-society-testosterone'],
    confidence: 'High',
    uncertaintyEn: 'The user is responsible for ensuring the interval and duration are clinically appropriate for their specific case.',
    uncertaintyAr: 'يتحمل المستخدم مسؤولية التأكد من أن الفاصل الزمني والمدة مناسبان سريريًا لحالته الخاصة.',
  },
  {
    id: 'tool056-washout-principle',
    domain: 'pharmacokinetics',
    claimEn: 'Exogenous compounds require a washout period based on their elimination half-lives before PCT start to allow HPTA recovery.',
    claimAr: 'تتطلب المركبات الخارجية فترة تطهير (washout) بناءً على عمر النصف للتخلص منها قبل بدء PCT للسماح باستعادة محور HPTA.',
    valueEn: 'washout requirement depends on half-life (t1/2)',
    valueAr: 'متطلب التطهير يعتمد على عمر النصف (t1/2)',
    sourceIds: ['fda-clomiphene-label', 'endocrine-society-testosterone'],
    confidence: 'Moderate',
    uncertaintyEn: 'Specific washout windows vary by compound, ester, dose, and individual metabolism.',
    uncertaintyAr: 'تختلف نوافذ التطهير المحددة حسب المركب والإستر والجرعة والتمثيل الغذائي الفردي.',
  },
  // Suppressed claims from the contract inventory
  {
    id: 'CLAIM-WASHOUT-19NOR',
    domain: 'pharmacokinetics',
    claimEn: 'A 19-nor compound needs a 21-day washout before PCT.',
    claimAr: 'يحتاج مركب 19-nor إلى تطهير لمدة 21 يومًا قبل PCT.',
    valueEn: '21 days',
    valueAr: '21 يومًا',
    sourceIds: [],
    confidence: 'None',
    uncertaintyEn: 'This historical value is suppressed and pending specialist approval.',
    uncertaintyAr: 'هذه القيمة التاريخية محجوبة وفي انتظار موافقة المختص.',
    suppressed: true,
    status: 'PENDING_SPECIALIST_APPROVAL',
  },
  {
    id: 'CLAIM-WASHOUT-AROMATIZING',
    domain: 'pharmacokinetics',
    claimEn: 'An aromatizing injectable needs a 14-day washout before PCT.',
    claimAr: 'يحتاج الحقن العطري إلى تطهير لمدة 14 يومًا قبل PCT.',
    valueEn: '14 days',
    valueAr: '14 يومًا',
    sourceIds: [],
    confidence: 'None',
    uncertaintyEn: 'This historical value is suppressed and pending specialist approval.',
    uncertaintyAr: 'هذه القيمة التاريخية محجوبة وفي انتظار موافقة المختص.',
    suppressed: true,
    status: 'PENDING_SPECIALIST_APPROVAL',
  },
];

export const TOOL_056_EVIDENCE = buildUniversalEvidencePack({
  toolId: 'tool-056-mini-pct-calculator',
  toolTitleEn: 'Mini PCT Calculator',
  toolTitleAr: 'حاسبة PCT المصغرة',
  categorySlug: 'cycle-management',
  version: VERSION,
  reviewedAt: REVIEWED,
  scopeEn:
    'Descriptive calendar arithmetic for clinician-stated PCT intervals and durations. It does not recommend protocols or diagnose recovery status.',
  scopeAr:
    'حساب تقويمي وصفي للفترات والمدد الخاصة بـ PCT التي يحددها المختص. لا يوصي ببروتوكولات ولا يشخص حالة الاستشفاء.',
  verification: {
    evidenceLevel: 'E3',
    reproducibleCommand: 'npx vitest run lib/tools/r6/tool-056-mini-pct-calculator-pipeline.test.ts',
    lastRunAt: REVIEWED,
    browserVerified: false,
    browserNoteEn: 'Manual production-mode browser smoke has not been recorded yet. Evidence remains E3.',
    browserNoteAr: 'لم يُسجَّل بعد فحص متصفح محلي على بناء إنتاجي. يبقى الدليل E3.',
  },
  methodology: [
    { en: 'The engine uses UTC milliseconds to add integer day counts to the anchor date.', ar: 'يستخدم المحرك المللي ثانية بنظام UTC لإضافة عدد الأيام الصحيحة إلى التاريخ المرجعي.' },
    { en: 'All historical start recommendations and washout windows are suppressed as PENDING_APPROVAL.', ar: 'جميع توصيات البدء التاريخية ونوافذ التطهير محجوبة لكونها في انتظار الموافقة.' },
  ],
  assumptions: [
    { en: 'The user provides interval and duration values obtained from a qualified clinician.', ar: 'يقدّم المستخدم قيم الفاصل الزمني والمدة التي حصل عليها من مختص مؤهل.' },
  ],
  limitations: [
    { en: 'Calendar arithmetic does not account for physiological variability in compound clearance.', ar: 'الحساب التقويمي لا يراعي التباين الفسيولوجي في تخلص الجسم من المركبات.' },
    { en: 'Leap seconds and local timezone transitions are not factored into the UTC day addition.', ar: 'الثواني الكبيسة وانتقالات المناطق الزمنية المحلية لا تدخل في حساب إضافة أيام UTC.' },
  ],
  safety: [
    { en: 'Post-Cycle Therapy (PCT) is a therapeutic intervention that requires medical supervision.', ar: 'علاج ما بعد الدورة (PCT) هو تدخل علاجي يتطلب إشرافًا طبيًا.' },
  ],
  faq: [
    {
      questionEn: 'Why doesn’t the tool choose my washout days?',
      questionAr: 'لماذا لا تختار الأداة أيام التطهير الخاصة بي؟',
      answerEn: 'Washout windows depend on compound, dose, and individual health. For safety, this tool only plots the specific values you or your clinician provide.',
      answerAr: 'تعتمد نوافذ التطهير على المركب والجرعة والصحة الفردية. وللسلامة، ترسم هذه الأداة فقط القيم المحددة التي تقدمها أنت أو مختصك.',
    },
  ],
  claims: CLAIMS,
  sources: TOOL_056_EVIDENCE_SOURCES,
  claimLevelCitations: true,
});

export const TOOL_056_EVIDENCE_GROUPS = (
  ['contract', 'pharmacokinetics', 'governance'] as const
).map((domain) => ({
  domain,
  titleEn:
    domain === 'contract'
      ? 'Arithmetic and logic'
      : domain === 'pharmacokinetics'
        ? 'Pharmacokinetic principles'
        : 'Governance and supervision',
  titleAr:
    domain === 'contract'
      ? 'الحساب والمنطق'
      : domain === 'pharmacokinetics'
        ? 'مبادئ الحركية الدوائية'
        : 'الحوكمة والإشراف',
  claims: CLAIMS.filter((claim) => claim.domain === domain),
}));

export const TOOL_056_EVIDENCE_VERSION = VERSION;
export const TOOL_056_EVIDENCE_REVIEWED_AT = REVIEWED;
export { UNIVERSAL_EVIDENCE_VERSION };
