/**
 * MRX R6.1 — universal evidence layer.
 *
 * Every SmartTools route renders the same visitor-facing evidence surface:
 * verification level, full methodology, assumptions, limitations, safety
 * boundaries, FAQ, and an unbounded source register. Tool-specific packs may
 * add claim-level citations; when they do not, the layer says so explicitly
 * instead of inventing a source for a claim.
 *
 * Pure data + pure helpers. No network, no storage, no AI provider.
 */
export type EvidenceLevel = 'E0' | 'E1' | 'E2' | 'E3' | 'E4' | 'E5';
export type EvidenceConfidence = 'High' | 'Moderate' | 'Low-Moderate' | 'Low' | 'None';
export type EvidenceTier = 'A' | 'B' | 'C';
export type EvidenceSourceKind =
  | 'regulator'
  | 'guideline'
  | 'systematic_review'
  | 'peer_review'
  | 'academic'
  | 'reference'
  | 'secondary'
  | 'expert';

export interface EvidenceLevelDefinition {
  level: EvidenceLevel;
  labelEn: string;
  labelAr: string;
  requirementEn: string;
  requirementAr: string;
  sufficientForAcceptance: boolean;
}

export const EVIDENCE_LEVELS: readonly EvidenceLevelDefinition[] = [
  { level: 'E0', labelEn: 'No evidence', labelAr: 'لا دليل', requirementEn: 'Nothing has been checked yet.', requirementAr: 'لم يُفحص أي شيء بعد.', sufficientForAcceptance: false },
  { level: 'E1', labelEn: 'Claim only', labelAr: 'ادعاء فقط', requirementEn: 'A statement says it is complete; no artefact is attached.', requirementAr: 'عبارة تقول إن العمل مكتمل؛ بلا ملف أو دليل مرفق.', sufficientForAcceptance: false },
  { level: 'E2', labelEn: 'File present', labelAr: 'ملف موجود', requirementEn: 'An artefact exists. This proves presence, not correct behaviour.', requirementAr: 'الملف موجود. هذا يثبت الوجود فقط، لا صحة السلوك.', sufficientForAcceptance: false },
  { level: 'E3', labelEn: 'Reproducible test', labelAr: 'اختبار قابل لإعادة التشغيل', requirementEn: 'A named test passes from a clean clone and can be re-run.', requirementAr: 'اختبار مسمّى ينجح من نسخة نظيفة ويمكن إعادته.', sufficientForAcceptance: true },
  { level: 'E4', labelEn: 'Live run', labelAr: 'تشغيل حي', requirementEn: 'Green build plus a recorded staging or production run.', requirementAr: 'بناء أخضر مع سجل تشغيل على Staging أو الإنتاج.', sufficientForAcceptance: true },
  { level: 'E5', labelEn: 'Independent audit', labelAr: 'تدقيق مستقل', requirementEn: 'Independent audit, audit log, and a drill or game day.', requirementAr: 'تدقيق مستقل وسجل تدقيق وتمرين أو Game Day.', sufficientForAcceptance: true },
];

export const EVIDENCE_TIERS: readonly { tier: EvidenceTier; labelEn: string; labelAr: string; meaningEn: string; meaningAr: string }[] = [
  { tier: 'A', labelEn: 'Tier A — regulator or guideline', labelAr: 'الفئة A — جهة تنظيمية أو دليل', meaningEn: 'Marketing-authorisation label, regulator, national guideline, or a systematic review with consistent findings.', meaningAr: 'ملصق دوائي معتمد أو جهة تنظيمية أو دليل وطني أو مراجعة منهجية بنتائج متسقة.' },
  { tier: 'B', labelEn: 'Tier B — peer-reviewed or academic', labelAr: 'الفئة B — محكّم أو أكاديمي', meaningEn: 'Peer-reviewed study, academic reference, or a review whose findings vary by context.', meaningAr: 'دراسة محكّمة أو مرجع أكاديمي أو مراجعة تتباين نتائجها حسب السياق.' },
  { tier: 'C', labelEn: 'Tier C — secondary or expert', labelAr: 'الفئة C — ثانوي أو خبرة', meaningEn: 'Secondary compilation, encyclopedia, vendor material, or expert opinion. Never the sole basis for a safety claim.', meaningAr: 'تجميع ثانوي أو موسوعة أو مادة جهة مصنّعة أو رأي خبير. لا تكون أساسًا وحيدًا لادعاء سلامة.' },
];

export interface TrustedSource {
  id: string;
  titleEn: string;
  titleAr: string;
  publisherEn: string;
  publisherAr: string;
  url: string;
  year: string;
  kind: EvidenceSourceKind;
  tier: EvidenceTier;
  accessedAt: string;
  scopeEn: string;
  scopeAr: string;
  /** Exact quotation from the source, kept verbatim in its original language. */
  quoteEn?: string;
  quoteAr?: string;
}

export interface EvidenceClaim {
  id: string;
  domain: EvidenceDomain;
  claimEn: string;
  claimAr: string;
  valueEn: string;
  valueAr: string;
  sourceIds: readonly string[];
  confidence: EvidenceConfidence;
  uncertaintyEn: string;
  uncertaintyAr: string;
  /** Recorded but never evaluated or used by the engine or the UI. */
  suppressed?: boolean;
  /** Contract status for a suppressed claim. */
  status?: string;
}

export type EvidenceDomain =
  | 'pharmacokinetics'
  | 'injection-safety'
  | 'rotation'
  | 'site-reactions'
  | 'technique'
  | 'nutrition'
  | 'training'
  | 'monitoring'
  | 'governance'
  | 'contract';

export interface EvidenceGroup {
  domain: EvidenceDomain;
  titleEn: string;
  titleAr: string;
  claims: readonly EvidenceClaim[];
}

export interface EvidenceVerification {
  evidenceLevel: EvidenceLevel;
  reproducibleCommand: string;
  lastRunAt: string;
  browserVerified: boolean;
  browserNoteEn: string;
  browserNoteAr: string;
}

export interface UniversalEvidencePack {
  toolId: string;
  toolTitleEn: string;
  toolTitleAr: string;
  version: string;
  reviewedAt: string;
  scopeEn: string;
  scopeAr: string;
  verification: EvidenceVerification;
  methodology: readonly { en: string; ar: string }[];
  assumptions: readonly { en: string; ar: string }[];
  limitations: readonly { en: string; ar: string }[];
  safety: readonly { en: string; ar: string }[];
  faq: readonly { questionEn: string; questionAr: string; answerEn: string; answerAr: string }[];
  claims: readonly EvidenceClaim[];
  sources: readonly TrustedSource[];
  /** Explicit honesty marker: true only when every claim resolves to a listed source. */
  claimLevelCitations: boolean;
}

export const UNIVERSAL_EVIDENCE_VERSION = 'MRX-EVIDENCE-2026-12-R1';
export const UNIVERSAL_REVIEWED_AT = '2026-12-03';

const SOURCES: readonly TrustedSource[] = [
  { id: 'who-injection-safety', titleEn: 'Injection safety — fact sheet', titleAr: 'سلامة الحقن — صحيفة حقائق', publisherEn: 'World Health Organization', publisherAr: 'منظمة الصحة العالمية', url: 'https://www.who.int/news-room/fact-sheets/detail/injection-safety', year: '2023', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Safe injection practice, unnecessary injections, and sharps handling at population level.', scopeAr: 'ممارسة الحقن الآمنة والحقن غير الضروري والتعامل مع الأدوات الحادة على مستوى السكان.' },
  { id: 'who-healthy-diet', titleEn: 'Healthy diet — fact sheet', titleAr: 'النظام الغذائي الصحي — صحيفة حقائق', publisherEn: 'World Health Organization', publisherAr: 'منظمة الصحة العالمية', url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet', year: '2024', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Population-level dietary principles; not an individual prescription.', scopeAr: 'مبادئ غذائية على مستوى السكان؛ وليست وصفة فردية.' },
  { id: 'cdc-injection-safety', titleEn: 'Preventing unsafe injection practices', titleAr: 'الوقاية من ممارسات الحقن غير الآمنة', publisherEn: 'US Centers for Disease Control and Prevention', publisherAr: 'مراكز السيطرة على الأمراض والوقاية منها الأمريكية', url: 'https://www.cdc.gov/injection-safety/hcp/clinical-safety/index.html', year: '2024', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Clinical injection safety: single-use equipment, aseptic technique, and contamination prevention.', scopeAr: 'سلامة الحقن السريري: معدات تُستخدم مرة واحدة، وتقنية معقّمة، ومنع التلوث.' },
  { id: 'cdc-vaccine-admin', titleEn: 'Vaccine administration — best practices', titleAr: 'إعطاء اللقاحات — أفضل الممارسات', publisherEn: 'US Centers for Disease Control and Prevention', publisherAr: 'مراكز السيطرة على الأمراض والوقاية منها الأمريكية', url: 'https://www.cdc.gov/vaccines/hcp/imz-best-practices/vaccine-administration.html', year: '2025', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Needle length, gauge, site selection, and technique in vaccine administration.', scopeAr: 'طول الإبرة والمقياس واختيار الموقع والتقنية في إعطاء اللقاحات.' },
  { id: 'fda-sharps', titleEn: 'Best way to get rid of sharps', titleAr: 'الطريقة الأفضل للتخلص من الأدوات الحادة', publisherEn: 'US Food and Drug Administration', publisherAr: 'إدارة الغذاء والدواء الأمريكية', url: 'https://www.fda.gov/medical-devices/safely-using-sharps-needles-and-syringes-home-work-and-travel/best-way-get-rid-sharps', year: '2024', kind: 'regulator', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Home sharps disposal and container guidance.', scopeAr: 'إرشادات التخلص من الأدوات الحادة في المنزل وحاوية النفايات.' },
  { id: 'fda-drug-labels', titleEn: 'Drugs@FDA — approved product labels', titleAr: 'Drugs@FDA — ملصقات المنتجات المعتمدة', publisherEn: 'US Food and Drug Administration', publisherAr: 'إدارة الغذاء والدواء الأمريكية', url: 'https://www.accessdata.fda.gov/scripts/cder/daf/', year: '2025', kind: 'regulator', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Primary label source for approved indications, dosing, and pharmacokinetics.', scopeAr: 'المصدر الأساسي للملصقات: الاستطبابات المعتمدة والجرعات والحركية الدوائية.' },
  { id: 'nih-ods', titleEn: 'Office of Dietary Supplements — fact sheets', titleAr: 'مكتب المكمّلات الغذائية — صحائف الحقائق', publisherEn: 'US National Institutes of Health', publisherAr: 'المعاهد الوطنية الأمريكية للصحة', url: 'https://ods.od.nih.gov/', year: '2025', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Evidence-based nutrient and supplement reference material.', scopeAr: 'مواد مرجعية قائمة على الأدلة للمغذيات والمكمّلات.' },
  { id: 'pubmed', titleEn: 'PubMed — biomedical literature database', titleAr: 'PubMed — قاعدة الأدبيات الطبية الحيوية', publisherEn: 'US National Library of Medicine', publisherAr: 'المكتبة الوطنية الأمريكية للطب', url: 'https://pubmed.ncbi.nlm.nih.gov/', year: '2025', kind: 'reference', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Index of peer-reviewed studies; a search result is not by itself a validated claim.', scopeAr: 'فهرس دراسات محكّمة؛ نتيجة البحث ليست بذاتها ادعاءً متحققًا.' },
  { id: 'cochrane', titleEn: 'Cochrane Library — systematic reviews', titleAr: 'مكتبة كوكرين — المراجعات المنهجية', publisherEn: 'Cochrane', publisherAr: 'كوكرين', url: 'https://www.cochranelibrary.com/', year: '2025', kind: 'systematic_review', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'High-tier systematic reviews where a review exists for the exact question.', scopeAr: 'مراجعات منهجية عالية المستوى حيث توجد مراجعة للسؤال المحدد.' },
  { id: 'nice', titleEn: 'NICE guidance', titleAr: 'إرشادات NICE', publisherEn: 'National Institute for Health and Care Excellence', publisherAr: 'المعهد الوطني للصحة والتميز في الرعاية', url: 'https://www.nice.org.uk/guidance', year: '2025', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'UK national guidance; scope must match the exact clinical question.', scopeAr: 'إرشادات وطنية بريطانية؛ يجب أن يطابق النطاق السؤال السريري المحدد.' },
  { id: 'acsm', titleEn: 'American College of Sports Medicine', titleAr: 'الكلية الأمريكية للطب الرياضي', publisherEn: 'ACSM', publisherAr: 'ACSM', url: 'https://www.acsm.org/', year: '2025', kind: 'guideline', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Exercise and training guidance; not individual programming.', scopeAr: 'إرشادات التمرين والتدريب؛ وليست برنامجًا فرديًا.' },
  { id: 'aha', titleEn: 'American Heart Association', titleAr: 'جمعية القلب الأمريكية', publisherEn: 'American Heart Association', publisherAr: 'جمعية القلب الأمريكية', url: 'https://www.heart.org/', year: '2025', kind: 'guideline', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Cardiovascular health education and population guidance.', scopeAr: 'تعليم صحة القلب وإرشادات على مستوى السكان.' },
  { id: 'endocrine-society', titleEn: 'Endocrine Society clinical practice guidelines', titleAr: 'إرشادات الممارسة السريرية لجمعية الغدد الصماء', publisherEn: 'Endocrine Society', publisherAr: 'جمعية الغدد الصماء', url: 'https://www.endocrine.org/clinical-practice-guidelines', year: '2025', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Endocrine clinical guidance; requires clinician interpretation.', scopeAr: 'إرشادات سريرية للغدد الصماء؛ تتطلب تفسيرًا من مختص.' },
  { id: 'usda-fdc', titleEn: 'FoodData Central', titleAr: 'FoodData Central — قاعدة بيانات الأغذية', publisherEn: 'US Department of Agriculture', publisherAr: 'وزارة الزراعة الأمريكية', url: 'https://fdc.nal.usda.gov/', year: '2025', kind: 'reference', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Food composition data; values vary by preparation and cultivar.', scopeAr: 'بيانات تركيب الأغذية؛ تختلف القيم حسب التحضير والصنف.' },
  { id: 'nist-si', titleEn: 'NIST — SI unit conversion', titleAr: 'NIST — تحويل وحدات النظام الدولي', publisherEn: 'US National Institute of Standards and Technology', publisherAr: 'المعهد الوطني الأمريكي للمعايير والتقنية', url: 'https://www.nist.gov/pml/owm/metric-si/unit-conversion', year: '2025', kind: 'reference', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Legal and scientific unit definitions for conversion.', scopeAr: 'تعريفات الوحدات القانونية والعلمية للتحويل.' },
  { id: 'statpearls-im', titleEn: 'StatPearls — Intramuscular Injection', titleAr: 'StatPearls — الحقن العضلي', publisherEn: 'NCBI Bookshelf', publisherAr: 'NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK556121/', year: '2023', kind: 'peer_review', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Clinical summary of IM site selection, technique, and complications.', scopeAr: 'ملخص سريري لاختيار موقع الحقن العضلي والتقنية والمضاعفات.' },
  { id: 'rch-im', titleEn: 'Royal Children’s Hospital — injection sites', titleAr: 'مستشفى الأطفال الملكي — مواقع الحقن', publisherEn: 'Royal Children’s Hospital Melbourne', publisherAr: 'مستشفى الأطفال الملكي ملبورن', url: 'https://www.rch.org.au/diabetes/type-1-diabetes-toolkit/Insulin_injection_sites_and_insulin_storage/', year: '2024', kind: 'guideline', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Pediatric injection-site and lipohypertrophy guidance.', scopeAr: 'إرشادات مواقع الحقن وتضخم الشحم لدى الأطفال.' },
  { id: 'merck-vaccine', titleEn: 'Merck Manual — vaccine administration', titleAr: 'دليل ميرك — إعطاء اللقاحات', publisherEn: 'Merck Manuals', publisherAr: 'دليل ميرك', url: 'https://www.merckmanuals.com/professional/infectious-diseases/immunization/vaccine-administration', year: '2024', kind: 'reference', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Professional reference on vaccine route and site technique.', scopeAr: 'مرجع مهني عن طريق إعطاء اللقاح وتقنية الموقع.' },
  { id: 'drugbank', titleEn: 'DrugBank', titleAr: 'DrugBank', publisherEn: 'DrugBank', publisherAr: 'DrugBank', url: 'https://go.drugbank.com/', year: '2025', kind: 'reference', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Drug monograph index; secondary to the approved label.', scopeAr: 'فهرس أدوية؛ ثانوي بالنسبة للملصق المعتمد.' },
  { id: 'nlm-bookshelf', titleEn: 'NCBI Bookshelf', titleAr: 'NCBI Bookshelf', publisherEn: 'US National Library of Medicine', publisherAr: 'المكتبة الوطنية الأمريكية للطب', url: 'https://www.ncbi.nlm.nih.gov/books/', year: '2025', kind: 'reference', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Biomedical books and reviews; check the edition and date.', scopeAr: 'كتب ومراجعات طبية حيوية؛ تحقق من الإصدار والتاريخ.' },
 { id: 'aha-acc-2025-bp', titleEn: '2025 AHA/ACC guideline for the prevention, detection, evaluation and management of high blood pressure in adults', titleAr: 'دليل AHA/ACC لعام 2025 للوقاية من ضغط الدم المرتفع وتحديده وتقييمه وتدبيره عند البالغين', publisherEn: 'American Heart Association / American College of Cardiology', publisherAr: 'جمعية القلب الأمريكية / الكلية الأمريكية لأمراض القلب', url: 'https://www.ahajournals.org/doi/10.1161/HYP.0000000000000249', year: '2025', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Current adult blood-pressure categories and the repeated-measurement basis of diagnosis.', scopeAr: 'فئات ضغط الدم الحالية عند البالغين وأساس التشخيص القائم على القياس المتكرر.' },
{ id: 'aha-acc-2017-bp', titleEn: '2017 ACC/AHA guideline for high blood pressure in adults', titleAr: 'دليل ACC/AHA لعام 2017 لضغط الدم المرتفع عند البالغين', publisherEn: 'American College of Cardiology / American Heart Association', publisherAr: 'الكلية الأمريكية لأمراض القلب / جمعية القلب الأمريكية', url: 'https://www.ahajournals.org/doi/10.1161/HYP.0000000000000065', year: '2018', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Adult blood-pressure categories and measurement definitions used by the engine.', scopeAr: 'فئات ضغط الدم عند البالغين وتعريفات القياس المستخدمة في المحرك.' },
 { id: 'cdc-high-blood-pressure', titleEn: 'High blood pressure — about', titleAr: 'ضغط الدم المرتفع — نظرة عامة', publisherEn: 'US Centers for Disease Control and Prevention', publisherAr: 'مراكز السيطرة على الأمراض والوقاية منها الأمريكية', url: 'https://www.cdc.gov/high-blood-pressure/about/index.html', year: '2025', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Population-level blood-pressure categories, measurement, and follow-up education.', scopeAr: 'تعليم فئات ضغط الدم والقياس والمتابعة على مستوى السكان.' },
 { id: 'nice-hypertension', titleEn: 'Hypertension in adults: diagnosis and management (NG136)', titleAr: 'ارتفاع ضغط الدم عند البالغين: التشخيص والتدبير (NG136)', publisherEn: 'National Institute for Health and Care Excellence', publisherAr: 'المعهد الوطني للصحة والتميز في الرعاية', url: 'https://www.nice.org.uk/guidance/ng136', year: '2023', kind: 'guideline', tier: 'A', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Clinical measurement, confirmation, and management principles for adult hypertension.', scopeAr: 'مبادئ القياس السريري والتأكيد والتدبير لارتفاع ضغط الدم عند البالغين.' },
 { id: 'statpearls-mean-arterial-pressure', titleEn: 'Physiology, Mean Arterial Pressure', titleAr: 'الفسيولوجيا: الضغط الشرياني المتوسط', publisherEn: 'NCBI Bookshelf / StatPearls', publisherAr: 'NCBI Bookshelf / StatPearls', url: 'https://www.ncbi.nlm.nih.gov/books/NBK538232/', year: '2023', kind: 'peer_review', tier: 'B', accessedAt: UNIVERSAL_REVIEWED_AT, scopeEn: 'Definition and arithmetic approximation of mean arterial pressure.', scopeAr: 'تعريف الضغط الشرياني المتوسط وتقريبه الحسابي.' },
];

export const TRUSTED_SOURCES: readonly TrustedSource[] = SOURCES;
export const SOURCE_BY_ID: Readonly<Record<string, TrustedSource>> = Object.fromEntries(
  SOURCES.map((source) => [source.id, source]),
);

const CATEGORY_SOURCES: Readonly<Record<string, readonly string[]>> = {
  nutrition: ['who-healthy-diet', 'usda-fdc', 'nih-ods'],
  'ai-nutrition-vision': ['who-healthy-diet', 'usda-fdc', 'nih-ods'],
  'body-composition': ['who-healthy-diet', 'acsm', 'nih-ods'],
  pharmacokinetics: ['fda-drug-labels', 'drugbank', 'pubmed', 'cochrane'],
  'hormonal-health': ['endocrine-society', 'fda-drug-labels', 'pubmed', 'nice'],
  'medical-monitoring': ['nice', 'pubmed', 'cochrane', 'fda-drug-labels'],
  'injection-formulation': ['who-injection-safety', 'cdc-injection-safety', 'fda-sharps', 'cdc-vaccine-admin', 'statpearls-im'],
  'homebrew-chemistry': ['who-injection-safety', 'cdc-injection-safety', 'fda-sharps', 'pubmed'],
  'cycle-management': ['endocrine-society', 'fda-drug-labels', 'pubmed', 'cochrane'],
  'training-recovery': ['acsm', 'pubmed', 'cochrane'],
  'contest-prep': ['acsm', 'nice', 'pubmed'],
  'reproductive-wellbeing': ['endocrine-society', 'fda-drug-labels', 'pubmed', 'nice'],
  'platform-ai': ['who-injection-safety', 'nice', 'pubmed'],
  'ai-behavior': ['who-injection-safety', 'nice', 'fda-drug-labels'],
  'measurement-conversion': ['nist-si', 'usda-fdc', 'nih-ods'],
  governance: ['who-injection-safety', 'nice', 'pubmed', 'cochrane'],
};

export function sourcesForCategory(categorySlug: string | null | undefined): TrustedSource[] {
  const ids = CATEGORY_SOURCES[categorySlug ?? ''] ?? CATEGORY_SOURCES.governance ?? [];
  return ids.map((id) => SOURCE_BY_ID[id]).filter((source): source is TrustedSource => Boolean(source));
}

const UNIVERSAL_METHODOLOGY = [
  { en: 'Validate every input at the boundary before any calculation.', ar: 'التحقق من كل إدخال عند الحدود قبل أي حساب.' },
  { en: 'Normalise units and timezone before the deterministic engine runs.', ar: 'توحيد الوحدات والمنطقة الزمنية قبل تشغيل المحرك الحتمي.' },
  { en: 'Run the pure engine; no network, database, or model call changes the numeric result.', ar: 'تشغيل المحرك النقي؛ لا شبكة ولا قاعدة بيانات ولا استدعاء نموذج يغيّر النتيجة الرقمية.' },
  { en: 'Show the result together with its assumptions, warnings, and uncertainty.', ar: 'عرض النتيجة مع افتراضاتها وتحذيراتها وعدم يقينها.' },
  { en: 'Resolve every health-related statement to a source identifier or mark it as NOT_AVAILABLE.', ar: 'إسناد كل عبارة صحية إلى معرّف مصدر أو وسمها NOT_AVAILABLE.' },
  { en: 'Never infer safety or readiness from missing data; silence is not evidence.', ar: 'لا استنتاج للسلامة أو الجاهزية من غياب البيانات؛ الصمت ليس دليلًا.' },
  { en: 'Keep the result and the full source register available to the visitor, not only a summary.', ar: 'إتاحة النتيجة وسجل المصادر الكامل للزائر، لا ملخصًا فقط.' },
  { en: 'Separate design, implementation, and owner acceptance; none substitutes for another.', ar: 'فصل التصميم والتنفيذ وقبول المالك؛ لا يغني أحدها عن الآخر.' },
] as const;

const UNIVERSAL_ASSUMPTIONS = [
  { en: 'The visitor is an adult and enters values honestly in the declared units.', ar: 'الزائر بالغ ويُدخل القيم بصدق وبالوحدات المعلنة.' },
  { en: 'The tool is educational and does not have the visitor’s diagnoses, medicines, allergies, or laboratory context.', ar: 'الأداة تعليمية ولا تملك تشخيصات الزائر أو أدويته أو حساسيته أو سياق تحاليله.' },
  { en: 'Reference ranges and guidance are population-level; individual variation is expected.', ar: 'المجالات المرجعية والإرشادات على مستوى السكان؛ التباين الفردي متوقع.' },
  { en: 'A missing value is unknown, not normal and not zero.', ar: 'القيمة الغائبة مجهولة، وليست طبيعية وليست صفرًا.' },
  { en: 'Source access dates are recorded; a source may be revised after the access date.', ar: 'تواريخ الوصول إلى المصادر مسجّلة؛ قد يُحدّث المصدر بعد تاريخ الوصول.' },
  { en: 'No output is a diagnosis, prescription, or instruction to start, stop, or change treatment.', ar: 'لا يُعد أي ناتج تشخيصًا أو وصفة أو تعليمًا ببدء أو إيقاف أو تغيير علاج.' },
] as const;

const UNIVERSAL_LIMITATIONS = [
  { en: 'Deterministic calculations can be precise without being clinically validated for every population.', ar: 'الحسابات الحتمية قد تكون دقيقة دون أن تكون مُتحقّقة سريريًا لكل فئة سكانية.' },
  { en: 'Category-level sources support the tool’s domain; they do not automatically validate every sentence until a claim-level pack is attached.', ar: 'مصادر الفئة تدعم مجال الأداة؛ ولا تتحقق تلقائيًا من كل عبارة حتى تُرفق حزمة إسناد على مستوى الادعاء.' },
  { en: 'Composite or formula-based outputs carry model error that is not a measured confidence percentage.', ar: 'المخرجات المركّبة أو القائمة على معادلات تحمل خطأ نموذجًا، وليس نسبة ثقة مقيسة.' },
  { en: 'Browser verification is separate from unit-test success; a green test is not a live run.', ar: 'التحقق في المتصفح منفصل عن نجاح اختبارات الوحدة؛ الاختبار الأخضر ليس تشغيلًا حيًا.' },
  { en: 'Localisation can lag the English source; the exact English title and link are always shown.', ar: 'قد تتأخر الترجمة عن المصدر الإنجليزي؛ يُعرض العنوان الإنجليزي الدقيق والرابط دائمًا.' },
  { en: 'AI, when present, is explanatory only. It cannot create a formula, a diagnosis, or a source.', ar: 'الذكاء الاصطناعي، حين يوجد، شرح فقط. لا يخلق معادلة أو تشخيصًا أو مصدرًا.' },
] as const;

const UNIVERSAL_SAFETY = [
  { en: 'This is educational information, not medical advice or a prescription.', ar: 'هذه معلومات تعليمية وليست نصيحة طبية أو وصفة.' },
  { en: 'Do not start, stop, or change a medicine, dose, or injection schedule based on this tool alone.', ar: 'لا تبدأ أو توقف أو تغيّر دواءً أو جرعة أو جدول حقن بناءً على هذه الأداة وحدها.' },
  { en: 'Seek urgent care for chest pain, breathing difficulty, facial or throat swelling, fainting, severe bleeding, or signs of infection.', ar: 'اطلب رعاية عاجلة لألم الصدر أو صعوبة التنفس أو تورم الوجه أو الحلق أو الإغماء أو نزيف شديد أو علامات عدوى.' },
  { en: 'Use sterile, single-use equipment and never share needles, syringes, or vials.', ar: 'استخدم معدات معقّمة تُستخدم مرة واحدة، ولا تشارك الإبر أو المحاقن أو القوارير.' },
  { en: 'Dispose of sharps in a puncture-resistant container according to local rules.', ar: 'تخلّص من الأدوات الحادة في حاوية مقاومة للثقب وفق القواعد المحلية.' },
  { en: 'Pregnancy, breastfeeding, liver or kidney disease, cardiac disease, and polypharmacy require clinician review.', ar: 'الحمل والرضاعة وأمراض الكبد أو الكلى والقلب وتعدد الأدوية تتطلب مراجعة مختص.' },
] as const;

const UNIVERSAL_FAQ = [
  { questionEn: 'Why is a field marked NOT_AVAILABLE?', questionAr: 'لماذا يظهر حقل بعلامة NOT_AVAILABLE؟', answerEn: 'The tool does not have a verified value or source for that field. It is not silently filled with a guess.', answerAr: 'لا تملك الأداة قيمة أو مصدرًا متحققًا لذلك الحقل، ولا تُملأ بتخمين صامت.' },
  { questionEn: 'Why do some numbers change when units change?', questionAr: 'لماذا تتغير بعض الأرقام عند تغيير الوحدات؟', answerEn: 'Values are normalised before calculation. Rounding is displayed, but the engine works on the normalised value.', answerAr: 'تُوحّد القيم قبل الحساب. يُعرض التقريب، لكن المحرك يعمل على القيمة الموحّدة.' },
  { questionEn: 'Is my data sent to a server?', questionAr: 'هل تُرسل بياناتي إلى خادم؟', answerEn: 'Unless the tool explicitly states otherwise, calculations run locally and tool data stays in this browser. Check the tool’s privacy section.', answerAr: 'ما لم تذكر الأداة خلاف ذلك صراحةً، تجري الحسابات محليًا وتبقى بيانات الأداة في هذا المتصفح. راجع قسم الخصوصية في الأداة.' },
  { questionEn: 'Can the AI give a diagnosis or prescribe?', questionAr: 'هل يستطيع الذكاء الاصطناعي تشخيصًا أو وصف دواء؟', answerEn: 'No. The deterministic engine and cited sources are authoritative; AI copy is explanatory and bounded.', answerAr: 'لا. المحرك الحتمي والمصادر المسندة هما المرجع؛ نص الذكاء الاصطناعي شرح محدود.' },
  { questionEn: 'How are sources selected?', questionAr: 'كيف تُختار المصادر؟', answerEn: 'Regulator labels and national guidelines first, then peer-reviewed literature, then secondary sources only with an explicit lower tier.', answerAr: 'ملصقات الجهات التنظيمية والأدلة الوطنية أولًا، ثم الأدبيات المحكّمة، ثم المصادر الثانوية بدرجة أدنى صريحة.' },
  { questionEn: 'How do I report a wrong number or a broken source link?', questionAr: 'كيف أبلّغ عن رقم خاطئ أو رابط مصدر معطّل؟', answerEn: 'Use the site’s contact or issue channel and include the tool name, the source ID, and what you observed. Do not include personal medical data.', answerAr: 'استخدم قناة التواصل أو البلاغات في الموقع واذكر اسم الأداة ومعرّف المصدر وما لاحظته. لا تُدرج بيانات طبية شخصية.' },
] as const;

export interface BuildEvidencePackInput {
  toolId: string;
  toolTitleEn: string;
  toolTitleAr: string;
  categorySlug?: string | null;
  version?: string;
  reviewedAt?: string;
  verification?: Partial<EvidenceVerification>;
  methodology?: readonly { en: string; ar: string }[];
  assumptions?: readonly { en: string; ar: string }[];
  limitations?: readonly { en: string; ar: string }[];
  safety?: readonly { en: string; ar: string }[];
  faq?: UniversalEvidencePack['faq'];
  claims?: readonly EvidenceClaim[];
  sources?: readonly TrustedSource[];
  scopeEn?: string;
  scopeAr?: string;
  claimLevelCitations?: boolean;
}

export function buildUniversalEvidencePack(input: BuildEvidencePackInput): UniversalEvidencePack {
  const categorySources = sourcesForCategory(input.categorySlug);
  const sources = input.sources ?? categorySources;
  return {
    toolId: input.toolId,
    toolTitleEn: input.toolTitleEn,
    toolTitleAr: input.toolTitleAr,
    version: input.version ?? UNIVERSAL_EVIDENCE_VERSION,
    reviewedAt: input.reviewedAt ?? UNIVERSAL_REVIEWED_AT,
    scopeEn: input.scopeEn ?? 'Educational decision support for the declared inputs. It does not diagnose or prescribe.',
    scopeAr: input.scopeAr ?? 'دعم تعليمي للقرار ضمن المدخلات المعلنة. لا يشخّص ولا يصف دواءً.',
    verification: {
      evidenceLevel: input.verification?.evidenceLevel ?? 'E2',
      reproducibleCommand: input.verification?.reproducibleCommand ?? 'npm run test:unit',
      lastRunAt: input.verification?.lastRunAt ?? input.reviewedAt ?? UNIVERSAL_REVIEWED_AT,
      browserVerified: input.verification?.browserVerified ?? false,
      browserNoteEn: input.verification?.browserNoteEn ?? 'Browser verification has not been recorded for this tool in this release.',
      browserNoteAr: input.verification?.browserNoteAr ?? 'لم يُسجّل تحقق المتصفح لهذه الأداة في هذا الإصدار.',
    },
    methodology: input.methodology ?? UNIVERSAL_METHODOLOGY,
    assumptions: input.assumptions ?? UNIVERSAL_ASSUMPTIONS,
    limitations: input.limitations ?? UNIVERSAL_LIMITATIONS,
    safety: input.safety ?? UNIVERSAL_SAFETY,
    faq: input.faq ?? UNIVERSAL_FAQ,
    claims: input.claims ?? [],
    sources,
    claimLevelCitations: input.claimLevelCitations ?? false,
  };
}

export function evidenceLevelDefinition(level: EvidenceLevel): EvidenceLevelDefinition {
  return EVIDENCE_LEVELS.find((entry) => entry.level === level) ?? EVIDENCE_LEVELS[0]!;
}

export function tierDefinition(tier: EvidenceTier) {
  return EVIDENCE_TIERS.find((entry) => entry.tier === tier) ?? EVIDENCE_TIERS[2]!;
}

export function uniqueSources(sources: readonly TrustedSource[]): TrustedSource[] {
  const seen = new Set<string>();
  return sources.filter((source) => {
    if (seen.has(source.id)) return false;
    seen.add(source.id);
    return true;
  });
}

export function claimSources(claim: EvidenceClaim, sources: readonly TrustedSource[]): TrustedSource[] {
  return claim.sourceIds
    .map((id) => sources.find((source) => source.id === id))
    .filter((source): source is TrustedSource => Boolean(source));
}

export function isHttpsSource(source: TrustedSource): boolean {
  return /^https:\/\//.test(source.url);
}

export function sourceCompleteness(pack: UniversalEvidencePack): {
  sources: number;
  claims: number;
  claimsWithSources: number;
  claimsWithoutSources: number;
  tierA: number;
  tierB: number;
  tierC: number;
} {
  const sourceIds = new Set(pack.sources.map((source) => source.id));
  const claimsWithSources = pack.claims.filter((claim) =>
    claim.sourceIds.length > 0 && claim.sourceIds.every((id) => sourceIds.has(id)),
  ).length;
  return {
    sources: pack.sources.length,
    claims: pack.claims.length,
    claimsWithSources,
    claimsWithoutSources: pack.claims.length - claimsWithSources,
    tierA: pack.sources.filter((source) => source.tier === 'A').length,
    tierB: pack.sources.filter((source) => source.tier === 'B').length,
    tierC: pack.sources.filter((source) => source.tier === 'C').length,
  };
}
