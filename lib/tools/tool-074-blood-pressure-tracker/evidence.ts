/**
 * Tool #074 — Blood Pressure Tracker: claim-level evidence pack.
 *
 * One adult reading, AHA/ACC category bands, MAP, and pulse pressure.
 * The pack is educational: it never turns a reading into a diagnosis.
 */
import {
  UNIVERSAL_EVIDENCE_VERSION,
  UNIVERSAL_REVIEWED_AT,
  buildUniversalEvidencePack,
  type EvidenceClaim,
  type TrustedSource,
} from '@/lib/tools/evidence/universal-evidence';

const REVIEWED = '2026-12-03';
const VERSION = 'tool-074-evidence-2026-12-03';

export const TOOL_074_EVIDENCE_SOURCES: readonly TrustedSource[] = [
  {
    id: 'aha-acc-2025-bp',
    titleEn: '2025 AHA/ACC guideline for the prevention, detection, evaluation and management of high blood pressure in adults',
    titleAr: 'دليل AHA/ACC لعام 2025 للوقاية من ضغط الدم المرتفع وتحديده وتقييمه وتدبيره عند البالغين',
    publisherEn: 'American Heart Association / American College of Cardiology',
    publisherAr: 'جمعية القلب الأمريكية / الكلية الأمريكية لأمراض القلب',
    url: 'https://www.ahajournals.org/doi/10.1161/HYP.0000000000000249',
    year: '2025',
    kind: 'guideline',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Current adult blood-pressure categories (Table 4) and the repeated-measurement basis of diagnosis.',
    scopeAr: 'فئات ضغط الدم الحالية عند البالغين (الجدول 4) وأساس التشخيص القائم على القياس المتكرر.',
  },
  {
    id: 'aha-acc-2017-bp',
    titleEn: '2017 ACC/AHA guideline for high blood pressure in adults',
    titleAr: 'دليل ACC/AHA لعام 2017 لضغط الدم المرتفع عند البالغين',
    publisherEn: 'American College of Cardiology / American Heart Association',
    publisherAr: 'الكلية الأمريكية لأمراض القلب / جمعية القلب الأمريكية',
    url: 'https://www.ahajournals.org/doi/10.1161/HYP.0000000000000065',
    year: '2018',
    kind: 'guideline',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Adult blood-pressure categories and measurement definitions used by the engine.',
    scopeAr: 'فئات ضغط الدم عند البالغين وتعريفات القياس المستخدمة في المحرك.',
  },
  {
    id: 'cdc-high-blood-pressure',
    titleEn: 'High blood pressure — about',
    titleAr: 'ضغط الدم المرتفع — نظرة عامة',
    publisherEn: 'US Centers for Disease Control and Prevention',
    publisherAr: 'مراكز السيطرة على الأمراض والوقاية منها الأمريكية',
    url: 'https://www.cdc.gov/high-blood-pressure/about/index.html',
    year: '2025',
    kind: 'guideline',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Population-level blood-pressure categories, measurement, and follow-up education.',
    scopeAr: 'تعليم فئات ضغط الدم والقياس والمتابعة على مستوى السكان.',
  },
  {
    id: 'nice-hypertension',
    titleEn: 'Hypertension in adults: diagnosis and management (NG136)',
    titleAr: 'ارتفاع ضغط الدم عند البالغين: التشخيص والتدبير (NG136)',
    publisherEn: 'National Institute for Health and Care Excellence',
    publisherAr: 'المعهد الوطني للصحة والتميز في الرعاية',
    url: 'https://www.nice.org.uk/guidance/ng136',
    year: '2023',
    kind: 'guideline',
    tier: 'A',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Clinical measurement, confirmation, and management principles for adult hypertension.',
    scopeAr: 'مبادئ القياس السريري والتأكيد والتدبير لارتفاع ضغط الدم عند البالغين.',
  },
  {
    id: 'statpearls-mean-arterial-pressure',
    titleEn: 'Physiology, Mean Arterial Pressure',
    titleAr: 'الفسيولوجيا: الضغط الشرياني المتوسط',
    publisherEn: 'NCBI Bookshelf / StatPearls',
    publisherAr: 'NCBI Bookshelf / StatPearls',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK538232/',
    year: '2023',
    kind: 'peer_review',
    tier: 'B',
    accessedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn: 'Definition and arithmetic approximation of mean arterial pressure.',
    scopeAr: 'تعريف الضغط الشرياني المتوسط وتقريبه الحسابي.',
  },
];

const CLAIMS: readonly EvidenceClaim[] = [
  {
    id: 'tool074-category-bands',
    domain: 'monitoring',
    claimEn:
      'The engine assigns one adult reading to an AHA/ACC band: normal <120/<80, elevated 120–129/<80, stage 1 130–139 or 80–89, stage 2 ≥140 or ≥90, severe >180 or >120 mmHg.',
    claimAr:
      'يصنّف المحرك قراءة واحدة لبالغ إلى فئة AHA/ACC: طبيعي <120/<80، مرتفع 120–129/<80، المرحلة 1 عند 130–139 أو 80–89، المرحلة 2 عند ≥140 أو ≥90، والنطاق الشديد عند >180 أو >120 ملم زئبق.',
    valueEn: 'normal <120/<80; elevated 120–129/<80; stage 1 130–139 or 80–89; stage 2 ≥140 or ≥90; severe >180 or >120',
    valueAr: 'طبيعي <120/<80؛ مرتفع 120–129/<80؛ المرحلة 1 130–139 أو 80–89؛ المرحلة 2 ≥140 أو ≥90؛ شديد >180 أو >120',
    sourceIds: ['aha-acc-2025-bp', 'aha-acc-2017-bp', 'cdc-high-blood-pressure'],
    confidence: 'High',
    uncertaintyEn:
      'Band labels are population categories for one reading. They are not a diagnosis and do not account for repeated measurements, device accuracy, or individual risk.',
    uncertaintyAr:
      'تسميات الفئات تصنيفات سكانية لقراءة واحدة. ليست تشخيصًا ولا تراعي القياسات المتكررة أو دقة الجهاز أو الخطر الفردي.',
  },
  {
    id: 'tool074-either-criterion',
    domain: 'monitoring',
    claimEn:
      'The higher of the systolic or diastolic value determines the band when the two criteria disagree.',
    claimAr:
      'القيمة الأعلى من الانقباضي أو الانبساطي هي التي تحدد الفئة عند تعارض المعيارين.',
    valueEn: 'max(systolic band, diastolic band)',
    valueAr: 'الأعلى بين فئة الانقباضي وفئة الانبساطي',
    sourceIds: ['aha-acc-2025-bp', 'aha-acc-2017-bp'],
    confidence: 'High',
    uncertaintyEn:
      'This is the category rule, not a treatment threshold. Clinical decisions require repeated validated readings and clinician review.',
    uncertaintyAr:
      'هذه قاعدة التصنيف وليست حدًا للعلاج. القرارات السريرية تتطلب قياسات متكررة متحققًا منها ومراجعة مختص.',
  },
  {
    id: 'tool074-map-formula',
    domain: 'monitoring',
    claimEn:
      'Mean arterial pressure is approximated as DBP + (SBP − DBP) / 3 and rounded to one decimal place.',
    claimAr:
      'يُقدَّر الضغط الشرياني المتوسط بـ DBP + (SBP − DBP) / 3 ويُقرَّب إلى منزلة عشرية واحدة.',
    valueEn: 'DBP + (SBP − DBP) / 3, rounded to 0.1 mmHg',
    valueAr: 'DBP + (SBP − DBP) / 3، مقرَّبًا إلى 0.1 ملم زئبق',
    sourceIds: ['statpearls-mean-arterial-pressure'],
    confidence: 'Moderate',
    uncertaintyEn:
      'This is an arithmetic approximation, not a measured perfusion pressure. The tool does not use it as a treatment target.',
    uncertaintyAr:
      'هذا تقريب حسابي وليس ضغط تروية مقيسًا. ولا تستخدمه الأداة هدفًا للعلاج.',
  },
  {
    id: 'tool074-pulse-pressure',
    domain: 'monitoring',
    claimEn:
      'Pulse pressure is reported as the arithmetic difference SBP − DBP; the tool adds no diagnostic interpretation.',
    claimAr:
      'ضغط النبض يُعرض كفرق حسابي SBP − DBP؛ ولا تضيف الأداة تفسيرًا تشخيصيًا.',
    valueEn: 'SBP − DBP',
    valueAr: 'SBP − DBP',
    sourceIds: ['nice-hypertension'],
    confidence: 'High',
    uncertaintyEn:
      'The subtraction is exact for the entered numbers. No outcome threshold, arterial-stiffness diagnosis, or cardiovascular-risk claim is made from it.',
    uncertaintyAr:
      'الطرح دقيق للأرقام المُدخلة. ولا يُستنتج منه حد نتائج أو تشخيص تصلب شرايين أو خطر قلبي وعائي.',
  },
  {
    id: 'tool074-severe-flag',
    domain: 'injection-safety',
    claimEn:
      'A reading above 180 mmHg systolic or above 120 mmHg diastolic is flagged for urgent follow-up.',
    claimAr:
      'القراءة التي تتجاوز 180 ملم زئبق انقباضيًا أو 120 ملم زئبق انبساطيًا تُوسم لطلب متابعة عاجلة.',
    valueEn: 'SBP > 180 or DBP > 120 → follow-up flag',
    valueAr: 'SBP > 180 أو DBP > 120 ← وسم متابعة',
    sourceIds: ['aha-acc-2017-bp', 'cdc-high-blood-pressure'],
    confidence: 'Moderate',
    uncertaintyEn:
      'The flag is not an emergency determination and cannot distinguish a measurement artefact from a true severe reading. Symptoms govern emergency action.',
    uncertaintyAr:
      'الوسم ليس قرار طوارئ ولا يميّز خطأ القياس من قراءة شديدة حقيقية. الأعراض هي التي تحكم التصرف الطارئ.',
  },
  {
    id: 'tool074-not-diagnosis',
    domain: 'governance',
    claimEn:
      'A single reading and its arithmetic summaries are insufficient to diagnose hypertension; the tool does not diagnose, treat, or prescribe.',
    claimAr:
      'قراءة واحدة وملخصاتها الحسابية لا تكفي لتشخيص ارتفاع ضغط الدم؛ والأداة لا تشخّص ولا تعالج ولا تصف دواءً.',
    valueEn: 'educational only; confirmation and management require clinician review',
    valueAr: 'تعليمي فقط؛ التأكيد والتدبير يتطلبان مراجعة مختص',
    sourceIds: ['aha-acc-2025-bp', 'nice-hypertension', 'cdc-high-blood-pressure'],
    confidence: 'High',
    uncertaintyEn:
      'The tool cannot see symptoms, medicines, pregnancy, kidney disease, or prior readings, so it cannot rule in or rule out any condition.',
    uncertaintyAr:
      'لا تستطيع الأداة رؤية الأعراض أو الأدوية أو الحمل أو مرض الكلى أو القراءات السابقة؛ فلا تستطيع نفي أو إثبات أي حالة.',
  },
];

export const TOOL_074_EVIDENCE = buildUniversalEvidencePack({
  toolId: 'tool-074-blood-pressure-tracker',
  toolTitleEn: 'Blood Pressure Tracker',
  toolTitleAr: 'متتبع ضغط الدم',
  categorySlug: 'medical-monitoring',
  version: VERSION,
  reviewedAt: REVIEWED,
  scopeEn:
    'Educational categorisation of one adult blood-pressure reading with MAP and pulse pressure. It does not diagnose, treat, or replace repeated validated measurement and clinician review.',
  scopeAr:
    'تصنيف تعليمي لقراءة ضغط دم واحدة لبالغ مع الضغط الشرياني المتوسط وضغط النبض. لا يشخّص ولا يعالج ولا يغني عن القياس المتكرر المتحقق منه ومراجعة المختص.',
  verification: {
    evidenceLevel: 'E3',
    reproducibleCommand: 'npx vitest run lib/tools/tool-074-blood-pressure-tracker/evidence.test.ts',
    lastRunAt: REVIEWED,
    browserVerified: false,
    browserNoteEn:
      'A local production-mode browser smoke has not been recorded yet for this pack. Evidence remains E3, not E4.',
    browserNoteAr:
      'لم يُسجَّل بعد فحص متصفح محلي على بناء إنتاجي لهذه الحزمة. يبقى الدليل E3 لا E4.',
  },
  methodology: [
    { en: 'Every band boundary in the engine is transcribed into a claim and checked against the cited guideline row.', ar: 'كل حد في فئات المحرك يُنسخ إلى ادعاء ويُفحص مقابل صف الدليل المسند.' },
  ],
  assumptions: [
    { en: 'The visitor enters one adult reading in mmHg from a device they trust.', ar: 'يُدخل الزائر قراءة واحدة لبالغ بوحدة ملم زئبق من جهاز يثق به.' },
  ],
  limitations: [
    { en: 'The 2025 AHA/ACC guideline is the primary citation for the adult band boundaries and the repeated-measurement basis of diagnosis. The 2017 guideline is retained only for the >180/>120 urgent-follow-up boundary, which the 2025 category table does not define as a separate severe band.', ar: 'دليل AHA/ACC 2025 هو الإسناد الأساسي لحدود فئات البالغين وأساس التشخيص القائم على القياس المتكرر. ويُحتفظ بدليل 2017 فقط لحد المتابعة العاجلة >180/>120، لأن جدول فئات 2025 لا يعرّف نطاقًا شديدًا منفصلًا.' },
    { en: 'One reading is not enough to confirm hypertension; repeat validated measurements are required.', ar: 'قراءة واحدة لا تكفي لتأكيد ارتفاع ضغط الدم؛ يلزم تكرار القياسات المتحقق منها.' },
    { en: 'The pack does not cover paediatric, pregnancy, or emergency-blood-pressure protocols.', ar: 'لا تغطي الحزمة بروتوكولات الأطفال أو الحمل أو ضغط الدم الطارئ.' },
  ],
  safety: [
    { en: 'This is educational information, not medical advice or a prescription.', ar: 'هذه معلومات تعليمية وليست نصيحة طبية أو وصفة.' },
    { en: 'Call emergency services for chest pain, breathlessness, fainting, weakness, confusion, or a very high reading with symptoms.', ar: 'اتصل بخدمات الطوارئ عند ألم الصدر أو ضيق النفس أو الإغماء أو الضعف أو التشوش أو قراءة مرتفعة جدًا مع أعراض.' },
  ],
  faq: [
    {
      questionEn: 'Does a red band mean I have hypertension?',
      questionAr: 'هل يعني النطاق الأحمر أنني مصاب بارتفاع ضغط الدم؟',
      answerEn: 'No. It means one reading falls in that population band. Diagnosis needs repeated validated measurements and clinician review.',
      answerAr: 'لا. يعني أن قراءة واحدة تقع في تلك الفئة السكانية. التشخيص يحتاج قياسات متكررة متحققًا منها ومراجعة مختص.',
    },
    {
      questionEn: 'Which guideline does the 2025 label refer to?',
      questionAr: 'إلى أي دليل يشير وسم 2025؟',
      answerEn: 'It refers to the 2025 AHA/ACC adult high-blood-pressure guideline. That guideline supplies the category table and the repeated-measurement basis for diagnosis. The separate >180/>120 urgent-follow-up flag still cites the 2017 guideline and CDC.',
      answerAr: 'يشير إلى دليل AHA/ACC 2025 لضغط الدم المرتفع عند البالغين. يوفّر ذلك الدليل جدول الفئات وأساس القياس المتكرر للتشخيص. أما وسم المتابعة العاجلة >180/>120 فيظل مسندًا إلى دليل 2017 وCDC.',
    },
  ],
  claims: CLAIMS,
  sources: TOOL_074_EVIDENCE_SOURCES,
  claimLevelCitations: true,
});

export const TOOL_074_EVIDENCE_GROUPS = (
  ['monitoring', 'injection-safety', 'governance'] as const
).map((domain) => ({
  domain,
  titleEn:
    domain === 'monitoring'
      ? 'Monitoring and interpretation'
      : domain === 'injection-safety'
        ? 'Urgent follow-up boundary'
        : 'Governance and reporting',
  titleAr:
    domain === 'monitoring'
      ? 'المراقبة والتفسير'
      : domain === 'injection-safety'
        ? 'حد المتابعة العاجلة'
        : 'الحوكمة والإبلاغ',
  claims: CLAIMS.filter((claim) => claim.domain === domain),
}));

export const TOOL_074_EVIDENCE_VERSION = VERSION;
export const TOOL_074_EVIDENCE_REVIEWED_AT = REVIEWED;
export { UNIVERSAL_EVIDENCE_VERSION };
