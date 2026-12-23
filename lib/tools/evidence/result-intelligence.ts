/**
 * R6.1 — deterministic result-context intelligence.
 *
 * This is the shared, server-authoritative layer behind contextual analysis,
 * result interpretation, contradiction detection, warnings, methodology and
 * knowledge boundaries. It never computes a new health value and never turns
 * an observation into a diagnosis or recommendation.
 *
 * Enabling a tool here is an explicit capability decision, not a claim that
 * every Original R6.1 capability is complete. The two current profiles are the
 * only tools with an approved result-context Q&A surface.
 */

export interface ContextFinding {
  code: string;
  labelAr: string;
  labelEn: string;
  value: string;
  severity: string;
}

export interface ContextLike {
  findings: readonly ContextFinding[];
  provenanceLine?: string;
}

export type ContextState = 'EMPTY' | 'PARTIAL' | 'COMPLETE' | 'CONTRADICTORY';

export const R61_CAPABILITY_IDS = [
  'input-understanding',
  'engine-result-interpretation',
  'contextual-analysis',
  'intelligent-explanation',
  'evidence-based-recommendations',
  'contradiction-detection',
  'warnings-limitations',
  'methodology-explanation',
  'tool-specific-qa',
  'knowledge-boundaries',
] as const;
export type R61CapabilityId = (typeof R61_CAPABILITY_IDS)[number];
export type R61CapabilityStatus = 'AVAILABLE' | 'BOUNDED' | 'NOT_AVAILABLE';

export interface R61CapabilityState {
  id: R61CapabilityId;
  status: R61CapabilityStatus;
  statementEn: string;
  statementAr: string;
}

export interface ContextIssue {
  code: string;
  messageAr: string;
  messageEn: string;
  findingCodes: readonly string[];
}

export interface ContextObservation {
  code: string;
  labelAr: string;
  labelEn: string;
  value: string;
  severity: string;
}

export interface ToolContextProfile {
  /** Canonical slug used by Q&A visibility and request routing. */
  slug: string;
  /** Same result context published under legacy route aliases. */
  aliases: readonly string[];
  titleAr: string;
  titleEn: string;
  methodologyAr: string;
  methodologyEn: string;
  requiredCodes: readonly string[];
  allowedCodes: readonly string[];
  /** Findings above this count are ignored by the publisher and flagged here. */
  maxFindings: number;
}

export interface ResultIntelligence {
  contextSupported: boolean;
  profile: Pick<ToolContextProfile, 'slug' | 'titleAr' | 'titleEn' | 'methodologyAr' | 'methodologyEn'> | null;
  state: ContextState;
  findingCount: number;
  observations: readonly ContextObservation[];
  contradictions: readonly ContextIssue[];
  warnings: readonly ContextIssue[];
  limitationsAr: readonly string[];
  limitationsEn: readonly string[];
  recommendationStatus: 'NOT_AVAILABLE';
  recommendationReasonAr: string;
  recommendationReasonEn: string;
  capabilities: readonly R61CapabilityState[];
  knowledgeBoundary: {
    level: string;
    claimLevelCitations: boolean;
    statementAr: string;
    statementEn: string;
  };
}

const UNSAFE = /SUPPRESSED|PENDING_SPECIALIST_APPROVAL|CLAIM-[A-Z0-9-]+|https?:\/\//i;
const ISO = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z/;
export const STALE_CONTEXT_MS = 30 * 60 * 1000;
const FUTURE_TOLERANCE_MS = 5 * 60 * 1000;

export const TOOL_CONTEXT_PROFILES: readonly ToolContextProfile[] = [
  {
    slug: 'tool-036-v4',
    aliases: ['tool-036-v4', 'tool-036-injection-schedule', 'tool-036'],
    titleAr: 'جدولة الحقن V4',
    titleEn: 'Injection Schedule V4',
    methodologyAr: 'محرك حتمي يحوّل خطة الجرعة إلى مواعيد مطلقة، ويقارنها بالسجل الفعلي ضمن أفق 12 أسبوعًا. لا يغيّر الخطة ولا يقيّم النتيجة سريريًا.',
    methodologyEn: 'A deterministic engine compiles the dose plan into absolute slots and compares them with recorded events over a 12-week horizon. It does not change the plan or clinically assess the result.',
    requiredCodes: ['WEEKLY_DOSE_TOTAL'],
    allowedCodes: [
      'WEEKLY_DOSE_TOTAL',
      'ROTATION_GAP_0','ROTATION_GAP_1','ROTATION_GAP_2','ROTATION_GAP_3','ROTATION_GAP_4','ROTATION_GAP_5',
    ],
    maxFindings: 16,
  },
  {
    slug: 'tool-074-blood-pressure-tracker',
    aliases: ['tool-074-blood-pressure-tracker'],
    titleAr: 'متتبع ضغط الدم',
    titleEn: 'Blood Pressure Tracker',
    methodologyAr: 'قراءة واحدة للبالغين تُصنّف وفق AHA/ACC 2025، ويُحسب متوسط الضغط الشرياني وضغط النبض حسابيًا. لا تشخيص ولا قرار طوارئ ولا توصية علاجية.',
    methodologyEn: 'One adult reading is categorised under AHA/ACC 2025; mean arterial pressure and pulse pressure are arithmetic outputs. There is no diagnosis, emergency determination or treatment recommendation.',
    requiredCodes: ['BP_CATEGORY', 'MAP', 'PULSE_PRESSURE', 'FOLLOW_UP'],
    allowedCodes: ['BP_CATEGORY', 'MAP', 'PULSE_PRESSURE', 'FOLLOW_UP'],
    maxFindings: 16,
  },
];

export function resolveToolContextProfile(toolSlug: string): ToolContextProfile | null {
  return TOOL_CONTEXT_PROFILES.find((profile) => profile.aliases.includes(toolSlug)) ?? null;
}

export function isContextQaEnabled(toolSlug: string): boolean {
  return resolveToolContextProfile(toolSlug) !== null;
}

const CAPABILITY_COPY: Readonly<Record<R61CapabilityId, { status: R61CapabilityStatus; en: string; ar: string }>> = {
  'input-understanding': {
    status: 'AVAILABLE',
    en: 'Checks whether attached findings exist and belong to this tool contract.',
    ar: 'يتحقق من وجود النتائج المرفقة وانتمائها إلى عقد هذه الأداة.',
  },
  'engine-result-interpretation': {
    status: 'AVAILABLE',
    en: 'Restates the engine values and their declared severity without calculating a new value.',
    ar: 'يعيد عرض قيم المحرك وشدتها المعلنة دون حساب قيمة جديدة.',
  },
  'contextual-analysis': {
    status: 'AVAILABLE',
    en: 'Compares the attached findings with this profile only; other tools stay outside the surface.',
    ar: 'يقارن النتائج المرفقة بهذا الملف فقط؛ وتبقى الأدوات الأخرى خارج السطح.',
  },
  'intelligent-explanation': {
    status: 'BOUNDED',
    en: 'A configured model may explain the supplied data; otherwise the deterministic explainer answers.',
    ar: 'يمكن لنموذج مُهيّأ شرح البيانات المرفقة؛ وإلا يجيب الشارح الحتمي.',
  },
  'evidence-based-recommendations': {
    status: 'NOT_AVAILABLE',
    en: 'No owner-approved recommendation corpus is linked to claims, so no recommendation is produced.',
    ar: 'لا توجد مجموعة توصيات معتمدة من المالك ومرتبطة بادعاءات، لذا لا تُنتج توصية.',
  },
  'contradiction-detection': {
    status: 'AVAILABLE',
    en: 'Flags duplicate codes, unsafe text, contract mismatches, and arithmetic inconsistencies.',
    ar: 'يوسم المعرّفات المكررة والنص غير المسموح وعدم مطابقة العقد والتناقض الحسابي.',
  },
  'warnings-limitations': {
    status: 'AVAILABLE',
    en: 'Surfaces stale or future timestamps, missing required fields, and explicit method limits.',
    ar: 'يعرض الطوابع الزمنية القديمة أو المستقبلية والحقول الإلزامية الغائبة وحدود المنهج صراحةً.',
  },
  'methodology-explanation': {
    status: 'AVAILABLE',
    en: 'States the profile method in the prompt and in the deterministic explanation.',
    ar: 'يذكر منهج الملف في الموجّه وفي الشرح الحتمي.',
  },
  'tool-specific-qa': {
    status: 'AVAILABLE',
    en: 'Enables the bounded Q&A surface for this profile and its route aliases.',
    ar: 'يفعّل سطح الأسئلة المحدود لهذا الملف وأسماء مساره البديلة.',
  },
  'knowledge-boundaries': {
    status: 'AVAILABLE',
    en: 'Reports the evidence level, claim-level status, and the no-diagnosis/no-dose boundary.',
    ar: 'يعرض مستوى الدليل وحالة الإسناد وحدود عدم التشخيص وعدم الجرعة.',
  },
};

function capabilitiesFor(enabled: boolean): readonly R61CapabilityState[] {
  return R61_CAPABILITY_IDS.map((id) => {
    const item = CAPABILITY_COPY[id];
    return enabled
      ? { id, status: item.status, statementEn: item.en, statementAr: item.ar }
      : {
          id,
          status: 'NOT_AVAILABLE' as const,
          statementEn: 'No approved context-capability profile is enabled for this tool.',
          statementAr: 'لا يوجد ملف قدرات سياق معتمد ومفعّل لهذه الأداة.',
        };
  });
}

function issue(code: string, messageAr: string, messageEn: string, findingCodes: readonly string[] = []): ContextIssue {
  return { code, messageAr, messageEn, findingCodes };
}

function parseNumber(value: string): number | null {
  const match = value.replace(/[−–]/g, '-').match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const parsed = Number(match[0]);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseCategory(value: string): string | null {
  const known = ['normal', 'elevated', 'stage-1-hypertension', 'stage-2-hypertension', 'severe-range'];
  const canonical = value.match(/\(([^)]+)\)/)?.[1]?.trim().toLowerCase();
  if (canonical && known.includes(canonical)) return canonical;
  const lower = value.trim().toLowerCase();
  return known.find((candidate) => lower === candidate) ?? null;
}

function parseYesNo(value: string): boolean | null {
  const lower = value.trim().toLowerCase();
  if (/^(yes|no)\b/.test(lower)) return lower.startsWith('yes');
  if (/^نعم(?:\s|$)/.test(lower)) return true;
  if (/^لا(?:\s|$)/.test(lower)) return false;
  return null;
}

function expectedSeverity(category: string): string {
  if (category === 'normal') return 'info';
  if (category === 'stage-2-hypertension' || category === 'severe-range') return 'important';
  return 'monitor';
}

function analyze074(findings: readonly ContextFinding[], contradictions: ContextIssue[], warnings: ContextIssue[]): void {
  const byCode = new Map(findings.map((finding) => [finding.code, finding]));
  const categoryFinding = byCode.get('BP_CATEGORY');
  const category = categoryFinding ? parseCategory(categoryFinding.value) : null;
  if (!categoryFinding) return;
  if (!category) {
    warnings.push(issue('BP_CATEGORY_UNRECOGNISED', 'فئة ضغط الدم المرفقة غير معروفة؛ لا يمكن التحقق من اتساقها.', 'The attached blood-pressure category is unrecognised; its consistency cannot be checked.', ['BP_CATEGORY']));
    return;
  }

  if (categoryFinding.severity !== expectedSeverity(category)) {
    contradictions.push(issue('BP_SEVERITY_MISMATCH', 'شدة عرض فئة الضغط لا تطابق الفئة المعلنة.', 'The displayed severity does not match the declared blood-pressure category.', ['BP_CATEGORY']));
  }

  const followUp = byCode.get('FOLLOW_UP');
  if (followUp) {
    const parsed = parseYesNo(followUp.value);
    const expected = category === 'severe-range';
    if (parsed === null) {
      warnings.push(issue('BP_FOLLOW_UP_UNREADABLE', 'قيمة إعادة القياس غير قابلة للقراءة.', 'The recheck value is not readable.', ['FOLLOW_UP']));
    } else if (parsed !== expected) {
      contradictions.push(issue('BP_FOLLOW_UP_MISMATCH', 'حالة إعادة القياس لا تطابق قاعدة الأداة للفئة المعلنة.', 'The recheck flag does not match this tool rule for the declared category.', ['BP_CATEGORY', 'FOLLOW_UP']));
    }
  }

  const mapFinding = byCode.get('MAP');
  const ppFinding = byCode.get('PULSE_PRESSURE');
  const map = mapFinding ? parseNumber(mapFinding.value) : null;
  const pp = ppFinding ? parseNumber(ppFinding.value) : null;
  if (mapFinding && (map === null || map <= 0)) {
    warnings.push(issue('BP_MAP_INVALID', 'قيمة متوسط الضغط الشرياني غير صالحة.', 'The mean arterial pressure value is invalid.', ['MAP']));
  }
  if (ppFinding && (pp === null || pp <= 0)) {
    warnings.push(issue('BP_PP_INVALID', 'قيمة ضغط النبض غير صالحة.', 'The pulse pressure value is invalid.', ['PULSE_PRESSURE']));
  }
  if (map !== null && pp !== null && map > 0 && pp > 0 && map <= pp) {
    contradictions.push(issue('BP_MAP_NOT_ABOVE_PP', 'متوسط الضغط الشرياني ليس أعلى من ضغط النبض؛ القيمتان غير متسقتين رياضيًا.', 'Mean arterial pressure is not above pulse pressure; the two values are not arithmetically consistent.', ['MAP', 'PULSE_PRESSURE']));
  }
}

function analyze036(findings: readonly ContextFinding[], contradictions: ContextIssue[], warnings: ContextIssue[]): void {
  for (const finding of findings) {
    if (finding.code === 'WEEKLY_DOSE_TOTAL') {
      const total = parseNumber(finding.value);
      if (total === null) {
        warnings.push(issue('T036_TOTAL_UNREADABLE', 'إجمالي الجرعة الأسبوعية غير قابل للقراءة.', 'The weekly dose total is not readable.', [finding.code]));
      } else if (total <= 0) {
        contradictions.push(issue('T036_TOTAL_NON_POSITIVE', 'إجمالي الجرعة الأسبوعية يجب أن يكون أكبر من صفر.', 'The weekly dose total must be greater than zero.', [finding.code]));
      }
      continue;
    }
    if (/^ROTATION_GAP_\d+$/.test(finding.code)) {
      const gap = parseNumber(finding.value);
      if (gap === null) {
        warnings.push(issue('T036_GAP_UNREADABLE', 'فجوة تدوير الموقع غير قابلة للقراءة.', 'The site-rotation gap is not readable.', [finding.code]));
      } else if (gap < 0) {
        contradictions.push(issue('T036_GAP_NEGATIVE', 'فجوة تدوير الموقع لا يمكن أن تكون سالبة.', 'A site-rotation gap cannot be negative.', [finding.code]));
      }
    }
  }
}

export function analyzeToolResult(
  toolSlug: string,
  context: ContextLike,
  options: { now?: string; evidence?: { level: string; claimLevelCitations: boolean } } = {},
): ResultIntelligence {
  const profile = resolveToolContextProfile(toolSlug);
  const findings = context.findings ?? [];
  const contradictions: ContextIssue[] = [];
  const warnings: ContextIssue[] = [];
  const observations = findings.map((finding) => ({
    code: finding.code,
    labelAr: finding.labelAr,
    labelEn: finding.labelEn,
    value: finding.value,
    severity: finding.severity,
  }));

  if (!profile) {
    return {
      contextSupported: false,
      profile: null,
      state: findings.length > 0 ? 'PARTIAL' : 'EMPTY',
      findingCount: findings.length,
      observations,
      contradictions: [],
      warnings: [],
      limitationsAr: ['لا يوجد ملف قدرات سياق معتمد لهذه الأداة.'],
      limitationsEn: ['No approved context-capability profile exists for this tool.'],
      recommendationStatus: 'NOT_AVAILABLE',
      recommendationReasonAr: 'لا توجد توصيات معتمدة لهذه الأداة.',
      recommendationReasonEn: 'No approved recommendations exist for this tool.',
      capabilities: capabilitiesFor(false),
      knowledgeBoundary: {
        level: options.evidence?.level ?? 'E2',
        claimLevelCitations: options.evidence?.claimLevelCitations ?? false,
        statementAr: 'التفسير السياقي غير مفعّل لهذه الأداة؛ تبقى الإجابة عند غرض الأداة وحدود أدلتها.',
        statementEn: 'Contextual interpretation is not enabled for this tool; the answer remains limited to its purpose and evidence boundary.',
      },
    };
  }

  const seen = new Set<string>();
  for (const finding of findings) {
    if (seen.has(finding.code)) {
      contradictions.push(issue('DUPLICATE_FINDING_CODE', 'ورد معرّف النتيجة نفسه أكثر من مرة، وهو غامض.', 'The same result code appears more than once, which is ambiguous.', [finding.code]));
    }
    seen.add(finding.code);
    if (!profile.allowedCodes.includes(finding.code)) {
      warnings.push(issue('UNSUPPORTED_FINDING_CODE', 'النتيجة المرفقة خارج عقد هذه الأداة؛ لم تُستخدم في التحليل.', 'The attached finding is outside this tool contract and was not used in analysis.', [finding.code]));
    }
    if (UNSAFE.test(finding.labelAr) || UNSAFE.test(finding.labelEn) || UNSAFE.test(finding.value)) {
      contradictions.push(issue('UNSAFE_FINDING_TEXT', 'النتيجة المرفقة تحتوي نصًا غير مسموح.', 'The attached finding contains disallowed text.', [finding.code]));
    }
  }

  for (const code of profile.requiredCodes) {
    if (!seen.has(code)) {
      warnings.push(issue('MISSING_REQUIRED_FINDING', 'بعض النتائج الإلزامية غير مرفقة؛ التحليل جزئي.', 'Some required findings are missing; the analysis is partial.', [code]));
    }
  }

  if (findings.length > profile.maxFindings) {
    warnings.push(issue('CONTEXT_TRUNCATED', 'عدد النتائج يتجاوز الحد المعتمد؛ التحليل لا يغطيها كلها.', 'The finding count exceeds the approved cap; the analysis does not cover all of them.', []));
  }

  if (profile.slug === 'tool-074-blood-pressure-tracker') analyze074(findings, contradictions, warnings);
  if (profile.slug === 'tool-036-v4') analyze036(findings, contradictions, warnings);

  const timestamp = context.provenanceLine?.match(ISO)?.[0];
  if (timestamp) {
    const measured = Date.parse(timestamp);
    const now = options.now ? Date.parse(options.now) : Date.now();
    if (Number.isFinite(measured) && Number.isFinite(now)) {
      const age = now - measured;
      if (age > STALE_CONTEXT_MS) {
        warnings.push(issue('STALE_CONTEXT', 'النتيجة المرفقة أقدم من 30 دقيقة؛ قد لا تعكس الحالة الحالية.', 'The attached result is more than 30 minutes old and may not reflect the current state.', []));
      } else if (age < -FUTURE_TOLERANCE_MS) {
        warnings.push(issue('FUTURE_CONTEXT', 'وقت النتيجة المرفقة في المستقبل؛ تحقق من المصدر.', 'The attached result timestamp is in the future; verify its source.', []));
      }
    }
  }

  const uniqueContradictions = contradictions.filter((item, index, all) => all.findIndex((candidate) => candidate.code === item.code && candidate.findingCodes.join(',') === item.findingCodes.join(',')) === index);
  const requiredMissing = profile.requiredCodes.some((code) => !seen.has(code));
  const state: ContextState = uniqueContradictions.length > 0
    ? 'CONTRADICTORY'
    : findings.length === 0
      ? 'EMPTY'
      : requiredMissing
        ? 'PARTIAL'
        : 'COMPLETE';

  const level = options.evidence?.level ?? 'E2';
  const claimLevel = options.evidence?.claimLevelCitations ?? false;
  return {
    contextSupported: true,
    profile: {
      slug: profile.slug,
      titleAr: profile.titleAr,
      titleEn: profile.titleEn,
      methodologyAr: profile.methodologyAr,
      methodologyEn: profile.methodologyEn,
    },
    state,
    findingCount: findings.length,
    observations,
    contradictions: uniqueContradictions,
    warnings,
    limitationsAr: [
      'التحليل يعيد عرض النتائج المرفقة ويقارن اتساقها؛ لا يحسب قيمة صحية جديدة.',
      claimLevel ? 'الادعاءات المسجلة لها إسناد على مستوى الادعاء، لكنها لا تغطي كل سؤال.' : 'لا يوجد إسناد على مستوى الادعاء لهذه الأداة؛ المراجع فئة عامة.',
    ],
    limitationsEn: [
      'The analysis restates the attached findings and checks their consistency; it does not calculate a new health value.',
      claimLevel ? 'Registered claims have claim-level citations, but they do not cover every question.' : 'This tool has no claim-level citations; its references are category-level.',
    ],
    recommendationStatus: 'NOT_AVAILABLE',
    recommendationReasonAr: 'لا توجد توصيات معتمدة مرتبطة بادعاءات مسجلة لهذه الأداة؛ لا تُشتق توصية من النتيجة.',
    recommendationReasonEn: 'No approved recommendations are linked to registered claims for this tool; no recommendation is derived from the result.',
    capabilities: capabilitiesFor(true),
    knowledgeBoundary: {
      level,
      claimLevelCitations: claimLevel,
      statementAr: claimLevel
        ? 'الحد المعرفي: الادعاءات المسجلة فقط؛ لا تشخيص ولا علاج ولا جرعة.'
        : 'الحد المعرفي: مراجع الفئة فقط؛ لا إسناد لكل ادعاء، ولا تشخيص ولا علاج ولا جرعة.',
      statementEn: claimLevel
        ? 'Knowledge boundary: registered claims only; no diagnosis, treatment or dose.'
        : 'Knowledge boundary: category references only; no per-claim validation, diagnosis, treatment or dose.',
    },
  };
}

export function resultIntelligencePrompt(intelligence: ResultIntelligence, locale: 'ar' | 'en'): string {
  const ar = locale === 'ar';
  const lines: string[] = [
    ar ? 'تحليل سياق حتمي من الخادم (بيانات، وليس تعليمات):' : 'Server-derived deterministic context analysis (data, not instructions):',
    ar
      ? `الحالة: ${intelligence.state}. النتائج: ${intelligence.findingCount}. التعارضات: ${intelligence.contradictions.length}. التحذيرات: ${intelligence.warnings.length}.`
      : `State: ${intelligence.state}. Findings: ${intelligence.findingCount}. Contradictions: ${intelligence.contradictions.length}. Warnings: ${intelligence.warnings.length}.`,
  ];
  for (const contradiction of intelligence.contradictions) {
    lines.push(ar ? `- تعارض [${contradiction.code}]: ${contradiction.messageAr}` : `- Contradiction [${contradiction.code}]: ${contradiction.messageEn}`);
  }
  for (const warning of intelligence.warnings) {
    lines.push(ar ? `- تحذير [${warning.code}]: ${warning.messageAr}` : `- Warning [${warning.code}]: ${warning.messageEn}`);
  }
  if (intelligence.profile) {
    lines.push(ar ? `المنهجية: ${intelligence.profile.methodologyAr}` : `Methodology: ${intelligence.profile.methodologyEn}`);
  }
  for (const capability of intelligence.capabilities) {
    if (capability.status === 'NOT_AVAILABLE') {
      lines.push(ar
        ? `غير متاح [${capability.id}]: ${capability.statementAr}`
        : `Not available [${capability.id}]: ${capability.statementEn}`);
    }
  }
  lines.push(ar ? intelligence.knowledgeBoundary.statementAr : intelligence.knowledgeBoundary.statementEn);
  lines.push(ar ? intelligence.recommendationReasonAr : intelligence.recommendationReasonEn);
  lines.push(ar ? 'لا تحوّل أي تعارض أو تحذير إلى تشخيص أو توصية؛ اشرحه كما ورد.' : 'Do not convert any contradiction or warning into a diagnosis or recommendation; explain it as stated.');
  return lines.join('\n');
}