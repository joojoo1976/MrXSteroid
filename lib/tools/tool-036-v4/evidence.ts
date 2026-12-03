/**
 * Tool 036 V4 — full visitor-facing evidence pack.
 *
 * Source rows are generated verbatim from
 * docs/evidence/tool-036-evidence-table.md (40 rows, A01–E18), so the UI
 * cannot silently drop a citation or paraphrase a value upward. Arabic
 * translations are provided for the claims that drive an on-screen rule;
 * every other row keeps its exact English claim and links to the source.
 */
import evidenceRows from './evidence-table.json';
import {
  buildUniversalEvidencePack,
  type EvidenceClaim,
  type EvidenceConfidence,
  type EvidenceDomain,
  type EvidenceSourceKind,
  type TrustedSource,
} from '@/lib/tools/evidence/universal-evidence';

interface RawEvidenceRow {
  id: string;
  claimEn: string;
  valueEn: string;
  sourceTitleEn: string;
  url: string;
  year: string;
  sourceType: string;
  confidence: string;
  quoteEn: string;
  lastChecked: string;
  uncertaintyEn: string;
}

const ROWS = evidenceRows as RawEvidenceRow[];

const KIND_BY_TYPE: Readonly<Record<string, EvidenceSourceKind>> = {
  Label: 'regulator',
  Guideline: 'guideline',
  'Peer-review': 'peer_review',
  'Review (meta)': 'systematic_review',
  Review: 'systematic_review',
  Academic: 'academic',
  Reference: 'reference',
  Secondary: 'secondary',
  Expert: 'expert',
  'Non-clinical': 'expert',
};

const CONFIDENCE_BY_LABEL: Readonly<Record<string, EvidenceConfidence>> = {
  High: 'High',
  Moderate: 'Moderate',
  'Low-Moderate': 'Low-Moderate',
  Low: 'Low',
  None: 'None',
};

const DOMAIN_BY_PREFIX: Readonly<Record<string, EvidenceDomain>> = {
  A: 'pharmacokinetics',
  B: 'injection-safety',
  C: 'rotation',
  D: 'site-reactions',
  E: 'technique',
};

const AR_CLAIM: Readonly<Record<string, string>> = {
  A01: 'نصف عمر بروبيونات التستوستيرون بعد الحقن العضلي نحو 20 ساعة (≈0.8 يوم) وفق مصدر ثانوي.',
  A03: 'نصف عمر إينانثات التستوستيرون بعد الحقن العضلي نحو 4.5 يوم، وقيمة MRT نحو 8.5 يوم.',
  A04: 'نصف عمر سيبونات التستوستيرون بعد الحقن العضلي نحو 8 أيام وفق ملصق FDA.',
  A05: 'نصف عمر أونديكانوات التستوستيرون يتراوح نحو 18–24 يومًا وفق دراسة، ويختلف بتركيبة الزيت.',
  A07: 'نصف عمر ديكانوات الناندرولون نحو 6 أيام، مع نطاق مذكور 6–12 يومًا.',
  A08: 'لا يوجد ملصق سريري معتمد لمركّب ترينبولون؛ الأدلة غير السريرية محدودة.',
  A09: 'بولديونون منتج بيطري؛ لا يوجد اعتماد بشري ولا ملصق سريري.',
  B01: 'الحد الأقصى الشائع للحجم العضلي للبالغين نحو 5 مل، وهو نطاق ممارسة لا حد شخصي.',
  B02: 'سعة موقع الدالية نحو 1 مل.',
  B03: 'حجم اللقاح المعتاد لكل موقع في الدالية نحو 1 مل أو أقل.',
  B04: 'الحدود الموضعية للحجم: الدالية نحو 1 مل، والأليوية والفخذ أكبر.',
  B05: 'الحجم يتدرّج مع العمر: طفل صغير ≤0.5 مل، وطفل مدرسي ≤1 مل، وبالغ أكبر.',
  C01: 'الدالية الجانبية (ventrogluteal) مفضّلة عمومًا على الأليوية الخلفية للسلامة، لكن الأدلة مختلطة.',
  C02: 'كلا الموقعين الأليويين قد يكون آمنًا مع التقنية الصحيحة.',
  C03: 'الحقن في الأليوية الخلفية يحمل خطر إصابة العصب الوركي.',
  C04: 'يجب استخدام تقنية الحقن العضلي القائمة على الأدلة لتقليل الضرر.',
  D01: 'تدوير مواقع الحقن يقلّل تلف الأنسجة الموضعية؛ يُدوّر عند كل حقنة.',
  D02: 'إعادة استخدام الموقع مبكرًا قد تسبب تضخم الشحم الموضعي.',
  D03: 'تباعد نقاط الحقن بمسافة 1 سم على الأقل إرشاد ثانوي منخفض الثقة.',
  D04: 'فاصل 7 أيام كحد أدنى و14 يومًا كأفضل ممارسة هو اجتهاد خبير، لا قاعدة سريرية مسندة.',
  E17: 'عند إجراء الشفط، المدة المذكورة 5–10 ثوانٍ، وهي إرشاد قديم منخفض الثقة.',
  E18: 'طريقة G لتحديد موقع الدالية قد تكون أدق من طريقة V وفق دراسة صغيرة.',
};

const AR_UNCERTAINTY: Readonly<Record<string, string>> = {
  A01: 'مصدر ثانوي؛ الدراسات الأولية قديمة (الأربعينيات–الخمسينيات)، والنطاق نحو 19–20 ساعة.',
  A03: 'القيمة 4.5 يوم شائعة في مصادر ثانوية؛ المرجع الأولي كتب أندولوجيا. تُعامل كتقدير.',
  A04: 'متوسط سكاني، والتباين الفردي مرتفع؛ الملصق يقول «تقريبًا».',
  A05: 'تختلف القيمة بحسب الحامل/الزيت (شاي أم خروع)؛ النطاق واسع، لذا تُعرض كنطاق.',
  A07: 'المصدر لم يُظهر نصف عمر صريحًا؛ تتفاوت النطاقات الثانوية. لا تُعرض كرقم واحد قاطع.',
  A08: 'لا يوجد ملصق بشري؛ القيمة مجتمعية/ثانوية فقط ويجب وسمها منخفضة الثقة وغير سريرية.',
  A09: 'منتج بيطري؛ لا يوجد اعتماد بشري ولا ملصق سريري.',
  D04: 'لم يوجد مصدر مباشر في هذه المراجعة. يُعرض كاجتهاد خبير منخفض الثقة، لا كقاعدة.',
};

function domainFor(id: string): EvidenceDomain {
  return DOMAIN_BY_PREFIX[id.slice(0, 1)] ?? 'governance';
}

function tierFor(kind: EvidenceSourceKind): 'A' | 'B' | 'C' {
  if (kind === 'regulator' || kind === 'guideline' || kind === 'systematic_review') return 'A';
  if (kind === 'peer_review' || kind === 'academic' || kind === 'reference') return 'B';
  return 'C';
}

function publisherFor(row: RawEvidenceRow): string {
  if (/^CDC\b/.test(row.sourceTitleEn)) return 'US Centers for Disease Control and Prevention';
  if (/^FDA\b/.test(row.sourceTitleEn)) return 'US Food and Drug Administration';
  if (/^WHO\b/.test(row.sourceTitleEn)) return 'World Health Organization';
  if (/^DrugBank\b/.test(row.sourceTitleEn)) return 'DrugBank';
  if (/^PubMed\b/.test(row.sourceTitleEn)) return 'US National Library of Medicine';
  if (/^StatPearls\b/.test(row.sourceTitleEn)) return 'NCBI Bookshelf';
  if (/Wikipedia/.test(row.sourceTitleEn)) return 'Wikipedia';
  const tail = row.sourceTitleEn.split('—').pop()?.trim();
  return tail && tail.length > 0 ? tail : row.sourceTitleEn;
}

const toolSources: readonly TrustedSource[] = ROWS.map((row) => {
  const kind = KIND_BY_TYPE[row.sourceType] ?? 'secondary';
  return {
    id: 'tool036-' + row.id,
    titleEn: row.sourceTitleEn,
    titleAr: 'المصدر الأصلي ' + row.id + ' — ' + row.sourceType,
    publisherEn: publisherFor(row),
    publisherAr: 'المصدر الأصلي',
    url: row.url,
    year: row.year,
    kind,
    tier: tierFor(kind),
    accessedAt: row.lastChecked,
    scopeEn: row.claimEn,
    scopeAr: AR_CLAIM[row.id] ?? 'ادعاء المصدر الأصلي ' + row.id + '؛ النص الإنجليزي هو المرجع.',
    quoteEn: row.quoteEn,
  };
});

const toolClaims: readonly EvidenceClaim[] = ROWS.map((row) => ({
  id: row.id,
  domain: domainFor(row.id),
  claimEn: row.claimEn,
  claimAr: AR_CLAIM[row.id] ?? 'ادعاء المصدر ' + row.id + '؛ النص الإنجليزي هو المرجع.',
  valueEn: row.valueEn,
  valueAr: row.valueEn === 'n/a' ? 'غير متاح' : row.valueEn,
  sourceIds: ['tool036-' + row.id],
  confidence: CONFIDENCE_BY_LABEL[row.confidence] ?? 'None',
  uncertaintyEn: row.uncertaintyEn,
  uncertaintyAr: AR_UNCERTAINTY[row.id] ?? 'عدم اليقين كما ورد في المصدر ' + row.id + '؛ النص الإنجليزي هو المرجع.',
}));

const AR_GROUP: Readonly<Record<EvidenceDomain, { en: string; ar: string }>> = {
  pharmacokinetics: { en: 'Pharmacokinetics and half-lives', ar: 'الحركية الدوائية وأنصاف الأعمار' },
  'injection-safety': { en: 'Injection volume and safety', ar: 'حجم الحقن والسلامة' },
  rotation: { en: 'Site selection and rotation', ar: 'اختيار الموقع وتدوير الحقن' },
  'site-reactions': { en: 'Local reactions and site care', ar: 'التفاعلات الموضعية والعناية بالموقع' },
  technique: { en: 'Technique and equipment', ar: 'التقنية والمعدات' },
  monitoring: { en: 'Monitoring and interpretation', ar: 'المراقبة والتفسير' },
  nutrition: { en: 'Nutrition evidence', ar: 'أدلة التغذية' },
  training: { en: 'Training evidence', ar: 'أدلة التدريب' },
  governance: { en: 'Governance and reporting', ar: 'الحوكمة والإبلاغ' },
  contract: { en: 'Contract claim inventory (suppressed)', ar: 'سجل ادعاءات العقد (موقوف)' },
};

export const TOOL_036_EVIDENCE = buildUniversalEvidencePack({
  toolId: 'tool-036-v4',
  toolTitleEn: 'Injection Schedule & Site Rotation — V4',
  toolTitleAr: 'جدول الحقن وتدوير المواقع — V4',
  categorySlug: 'injection-formulation',
  version: 'tool-036-v4-evidence-2026-12-01',
  reviewedAt: '2026-12-01',
  scopeEn:
    'Educational scheduling and site-rotation preview for the declared inputs. It does not diagnose, prescribe, or replace clinician review. Every numeric or safety claim is traced to the row below.',
  scopeAr:
    'معاينة تعليمية لجدولة الحقن وتدوير المواقع ضمن المدخلات المعلنة. لا تشخّص ولا تصف دواءً ولا تغني عن مراجعة المختص. كل ادعاء رقمي أو سلامة مسند إلى صف في السجل أدناه.',
  verification: {
    evidenceLevel: 'E3',
    reproducibleCommand: 'npx vitest run lib/tools/tool-036-v4/evidence.test.ts',
    lastRunAt: '2026-12-03',
    browserVerified: true,
    browserNoteEn:
      'A browser smoke was recorded on 2026-12-03 against a local production build (next start) at /labs/tool-036-v4: 40 claim nodes, 40 source nodes, 37 https links, 3 no-link labels, the E3 badge, and RTL. This is not a staging or production deployment, so the evidence level remains E3, not E4.',
    browserNoteAr:
      'سُجّل فحص متصفح في 2026-12-03 على بناء إنتاجي محلي (next start) على /labs/tool-036-v4: 40 عقدة ادعاء و40 عقدة مصدر و37 رابط https و3 وسوم بلا رابط، وشارة E3، واتجاه RTL. هذا ليس نشرًا على Staging أو الإنتاج، لذا يبقى مستوى الدليل E3 لا E4.',
  },
  methodology: [
    { en: 'Each cited value is copied from its row, not recomputed or rounded upward.', ar: 'كل قيمة مسندة تُنسخ من صفها، لا تُعاد صياغتها ولا تُقرّب لأعلى.' },
    { en: 'A claim without a resolvable source is labelled NOT_VERIFIED and never used as a safety rule.', ar: 'كل ادعاء بلا مصدر قابل للحل يُوسم NOT_VERIFIED ولا يُستخدم قاعدة سلامة.' },
    { en: 'The deterministic engine consumes only the declared inputs; the evidence layer cannot change a result.', ar: 'المحرك الحتمي يستهلك المدخلات المعلنة فقط؛ طبقة الأدلة لا تغيّر نتيجة.' },
    { en: 'Confidence and uncertainty are shown next to each claim, including low and non-clinical sources.', ar: 'تُعرض الثقة وعدم اليقين بجوار كل ادعاء، بما في ذلك المصادر المنخفضة وغير السريرية.' },
    { en: 'Non-clinical esters are marked explicitly; the tool never presents them as label-backed.', ar: 'الإسترات غير السريرية تُوسم صراحةً؛ ولا تعرضها الأداة كمسندة بملصق.' },
    { en: 'Safety language is visible without login or payment; only the local tool data is private.', ar: 'لغة السلامة ظاهرة دون تسجيل أو دفع؛ بيانات الأداة المحلية وحدها خاصة.' },
  ],
  assumptions: [
    { en: 'The visitor is an adult using the preview for education, not as a prescription.', ar: 'الزائر بالغ يستخدم المعاينة للتعليم، لا كوصفة.' },
    { en: 'Entered values are honest and in the declared units.', ar: 'القيم المُدخلة صادقة وبالوحدات المعلنة.' },
    { en: 'The tool does not know diagnoses, medicines, allergies, or laboratory results.', ar: 'الأداة لا تعرف التشخيصات أو الأدوية أو الحساسية أو نتائج التحاليل.' },
    { en: 'Half-lives are population estimates; individual kinetics vary.', ar: 'أنصاف الأعمار تقديرات سكانية؛ والحركية الفردية تتباين.' },
    { en: 'A missing record means unknown, not “safe” or “zero”.', ar: 'غياب السجل يعني مجهولًا، لا «آمن» ولا «صفر».' },
  ],
  limitations: [
    { en: 'No direct human label exists for trenbolone or boldenone; their values are non-clinical and low confidence.', ar: 'لا يوجد ملصق بشري مباشر للترينبولون أو البولديونون؛ قيمهما غير سريرية ومنخفضة الثقة.' },
    { en: 'The 7-day / 14-day reuse window is an expert heuristic, not a sourced clinical threshold.', ar: 'فاصل 7/14 يومًا اجتهاد خبير، وليس حدًا سريريًا مسندًا.' },
    { en: 'Ventrogluteal preference is mixed in the cited literature, not unanimous.', ar: 'تفضيل الدالية الجانبية مختلط في الأدبيات المسندة، وليس إجماعًا.' },
    { en: 'Volume limits are population-level practice bands, not personalised anatomy.', ar: 'حدود الحجم نطاقات ممارسة سكانية، وليست تشريحًا شخصيًا.' },
    { en: 'This preview is not the live production surface and has no recorded browser run.', ar: 'هذه المعاينة ليست سطح الإنتاج الحي ولا تملك تشغيل متصفح مسجّلًا.' },
  ],
  safety: [
    { en: 'This is educational information, not medical advice or a prescription.', ar: 'هذه معلومات تعليمية وليست نصيحة طبية أو وصفة.' },
    { en: 'This tool does not tell you how to inject. It schedules declared entries only.', ar: 'هذه الأداة لا تخبرك كيف تحقن. إنها تجدول المدخلات المعلنة فقط.' },
    { en: 'Stop and seek urgent care for breathing difficulty, facial/throat swelling, chest pain, fainting, severe bleeding, or spreading redness/fever.', ar: 'توقف واطلب رعاية عاجلة عند صعوبة التنفس أو تورم الوجه/الحلق أو ألم الصدر أو الإغماء أو نزيف شديد أو احمرار منتشر/حمى.' },
    { en: 'Do not inject into a site that is painful, swollen, hot, bruised, infected, or has a lump.', ar: 'لا تحقن في موقع مؤلم أو متورم أو ساخن أو مكدم أو مصاب بعدوى أو به كتلة.' },
    { en: 'Pregnancy, breastfeeding, liver/kidney/cardiac disease, and multiple medicines require clinician review before any hormone use.', ar: 'الحمل والرضاعة وأمراض الكبد/الكلى/القلب وتعدد الأدوية تتطلب مراجعة مختص قبل أي استخدام هرموني.' },
    { en: 'Use sterile, single-use equipment; never reuse or share needles, syringes, or vials.', ar: 'استخدم معدات معقّمة تُستخدم مرة واحدة؛ لا تعد استخدام الإبر أو المحاقن أو القوارير ولا تشاركها.' },
    { en: 'Dispose of sharps in a puncture-resistant container under local rules; never in household recycling.', ar: 'تخلّص من الأدوات الحادة في حاوية مقاومة للثقب وفق القواعد المحلية؛ لا في إعادة التدوير المنزلية.' },
  ],
  faq: [
    { questionEn: 'Why does the tool say “no recorded data” instead of “ready”?', questionAr: 'لماذا تقول الأداة «لا توجد بيانات مسجّلة» بدل «جاهز»؟', answerEn: 'Because absence of a log is not evidence that a site is unused or safe. The tool only reports what was recorded.', answerAr: 'لأن غياب السجل ليس دليلًا على أن الموقع غير مستخدم أو آمن. تعرض الأداة ما سُجّل فقط.' },
    { questionEn: 'Why is the same-site interval a preference, not a safety rule?', questionAr: 'لماذا فاصل الموقع نفسه تفضيل وليس قاعدة سلامة؟', answerEn: 'The project has no validated clinical threshold for this schedule. Calling it a safety rule would overstate the evidence.', answerAr: 'لا يوجد في المشروع حد سريري متحقق لهذا الجدول. وصفه كقاعدة سلامة يبالغ في الدليل.' },
    { questionEn: 'Why does a red volume zone not mean the tool refuses?', questionAr: 'لماذا لا يعني النطاق الأحمر أن الأداة ترفض؟', answerEn: 'It flags that the entered volume exceeds a commonly cited practice band. The decision and clinical review remain outside the tool.', answerAr: 'يشير إلى أن الحجم المُدخل يتجاوز نطاق ممارسة شائعًا. القرار والمراجعة السريرية خارج الأداة.' },
    { questionEn: 'Where is my data stored?', questionAr: 'أين تُخزَّن بياناتي؟', answerEn: 'In this browser’s localStorage under the tool key, only after acknowledgment. Use “delete all my data” to erase it.', answerAr: 'في localStorage بهذا المتصفح تحت مفتاح الأداة، بعد الإقرار فقط. استخدم «حذف كل بياناتي» لمحوها.' },
    { questionEn: 'Does export upload my plan?', questionAr: 'هل يرفع التصدير خطتي؟', answerEn: 'No. The JSON envelope and FHIR bundle are generated in the browser; FHIR is export-only and cannot be imported back here.', answerAr: 'لا. ظرف JSON وحزمة FHIR يُنشآن في المتصفح؛ FHIR للتصدير فقط ولا يمكن استيراده هنا.' },
    { questionEn: 'Can AI change the schedule?', questionAr: 'هل يمكن للذكاء الاصطناعي تغيير الجدول؟', answerEn: 'No. The deterministic proposal and the explicit preferences produce the schedule; explanatory text cannot override them.', answerAr: 'لا. الخطة الحتمية والتفضيلات المعلنة تنتجان الجدول؛ النص الشارح لا يتجاوزها.' },
  ],
  claims: toolClaims,
  sources: toolSources,
  claimLevelCitations: true,
});

export const TOOL_036_EVIDENCE_GROUPS = (
  ['pharmacokinetics', 'injection-safety', 'rotation', 'site-reactions', 'technique'] as const
).map((domain) => ({
  domain,
  titleEn: AR_GROUP[domain].en,
  titleAr: AR_GROUP[domain].ar,
  claims: toolClaims.filter((claim) => claim.domain === domain),
}));
