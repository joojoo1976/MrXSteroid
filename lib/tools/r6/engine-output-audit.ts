import type { FindingSeverity, KeyFinding, ToolOutput } from '../contracts';
import { FINDING_SEVERITIES, SEVERITY_RANK } from '../contracts';

/** Time after `calculatedAt` that is still treated as normal clock skew. */
export const ENGINE_OUTPUT_FUTURE_TOLERANCE_MS = 10 * 60 * 1000;
/** A live output older than this is surfaced as stale, never silently accepted. */
export const ENGINE_OUTPUT_STALE_AFTER_MS = 30 * 24 * 60 * 60 * 1000;
/** Allowed lag between `recordedAt` and `calculatedAt` before order is questioned. */
export const ENGINE_OUTPUT_RECORD_TOLERANCE_MS = 60 * 1000;

export type EngineAuditIssueCode =
  | 'INVALID_FINDINGS_COLLECTION'
  | 'EMPTY_FINDING_CODE'
  | 'EMPTY_FINDING_LABEL'
  | 'EMPTY_FINDING_VALUE'
  | 'INVALID_FINDING_SEVERITY'
  | 'DUPLICATE_FINDING_CODE'
  | 'CONFLICTING_FINDING_CODE'
  | 'INVALID_CALCULATION_TIME'
  | 'INVALID_RECORDED_TIME'
  | 'RECORDED_AFTER_CALCULATION'
  | 'FUTURE_CALCULATION_TIME'
  | 'STALE_RESULT'
  | 'REFERENCE_RANGE_REVERSED'
  | 'INVALID_REFERENCE_RANGE_BOUND'
  | 'REFERENCE_RANGE_UNIT_MISSING'
  | 'PROVENANCE_UNIT_MISSING';

export type EngineAuditIssueSeverity = 'warning' | 'contradiction';

export interface EngineAuditIssue {
  code: EngineAuditIssueCode;
  severity: EngineAuditIssueSeverity;
  /** Dotted path to the envelope member involved, when one exists. */
  path?: string;
  messageAr: string;
  messageEn: string;
}

export type EngineAuditState = 'CONSISTENT' | 'WARNINGS' | 'CONTRADICTORY';

export interface EngineAuditSummary {
  findingCount: number;
  counts: Record<FindingSeverity, number>;
  unclassifiedCount: number;
  highestSeverity: FindingSeverity | null;
  textAr: string;
  textEn: string;
}

export interface EngineOutputAudit {
  state: EngineAuditState;
  issues: EngineAuditIssue[];
  summary: EngineAuditSummary;
  method: {
    declared: boolean;
    /** Raw declared method, or null when the output did not declare one. */
    text: string | null;
  };
  limitations: Array<{ ar: string; en: string }>;
  boundary: { ar: string; en: string };
}

export interface EngineOutputAuditOptions {
  /** Injected clock. When omitted, time-dependent checks are skipped. */
  now?: string | number | Date;
}

const SEVERITY_LABELS: Record<FindingSeverity, { ar: string; en: string }> = {
  important: { ar: 'مهم', en: 'important' },
  monitor: { ar: 'مراقبة', en: 'monitor' },
  info: { ar: 'معلوماتي', en: 'info' },
};

function issue(
  code: EngineAuditIssueCode,
  severity: EngineAuditIssueSeverity,
  messageAr: string,
  messageEn: string,
  path?: string,
): EngineAuditIssue {
  return { code, severity, messageAr, messageEn, ...(path ? { path } : {}) };
}

function validFindingSeverity(value: unknown): value is FindingSeverity {
  return typeof value === 'string' && (FINDING_SEVERITIES as readonly string[]).includes(value);
}

function parseInstant(value: unknown): number | null {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function resolveNow(value: EngineOutputAuditOptions['now']): number | null {
  if (value === undefined) return null;
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.getTime() : null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  return parseInstant(value);
}

function normalizedFindingValue(value: KeyFinding['value']): string {
  return String(value ?? '').trim();
}

/**
 * Deterministic, tool-agnostic audit of the `ToolOutput` envelope.
 *
 * It never re-runs an engine, never interprets a clinical result and never
 * assigns an evidence level. It only checks whether the envelope is internally
 * coherent and whether repeated finding codes agree with one another.
 */
export function auditEngineOutput(
  output: Readonly<ToolOutput<unknown>>,
  options: EngineOutputAuditOptions = {},
): EngineOutputAudit {
  const issues: EngineAuditIssue[] = [];
  const rawFindings = output.keyFindings;
  const findings: KeyFinding[] = Array.isArray(rawFindings) ? rawFindings : [];
  if (!Array.isArray(rawFindings)) {
    issues.push(issue(
      'INVALID_FINDINGS_COLLECTION',
      'contradiction',
      'حقل النتائج المفتاحية ليس قائمة صالحة؛ لا يمكن تدقيق ترتيب النتائج.',
      'The key-findings field is not a valid list; finding order cannot be audited.',
      'keyFindings',
    ));
  }

  const counts: Record<FindingSeverity, number> = { important: 0, monitor: 0, info: 0 };
  let unclassifiedCount = 0;
  const firstByCode = new Map<string, KeyFinding>();

  findings.forEach((finding, index) => {
    const path = `keyFindings[${index}]`;
    const code = typeof finding?.code === 'string' ? finding.code.trim() : '';
    if (!code) {
      issues.push(issue(
        'EMPTY_FINDING_CODE',
        'warning',
        `النتيجة المفتاحية رقم ${index + 1} لا تحمل رمزًا ثابتًا.`,
        `Key finding ${index + 1} has no stable code.`,
        path,
      ));
    }
    if (typeof finding?.labelAr !== 'string' || finding.labelAr.trim() === '' || typeof finding.labelEn !== 'string' || finding.labelEn.trim() === '') {
      issues.push(issue(
        'EMPTY_FINDING_LABEL',
        'warning',
        `النتيجة المفتاحية رقم ${index + 1} تفتقد تسمية عربية أو إنجليزية.`,
        `Key finding ${index + 1} is missing an Arabic or English label.`,
        path,
      ));
    }
    if (normalizedFindingValue(finding?.value) === '') {
      issues.push(issue(
        'EMPTY_FINDING_VALUE',
        'warning',
        `النتيجة المفتاحية رقم ${index + 1} لا تحمل قيمة معروضة.`,
        `Key finding ${index + 1} has no displayed value.`,
        path,
      ));
    }
    if (!validFindingSeverity(finding?.severity)) {
      unclassifiedCount += 1;
      issues.push(issue(
        'INVALID_FINDING_SEVERITY',
        'warning',
        `النتيجة المفتاحية رقم ${index + 1} تحمل تصنيفًا غير معروف.`,
        `Key finding ${index + 1} has an unknown severity.`,
        path,
      ));
    } else {
      counts[finding.severity] += 1;
    }

    if (code) {
      const previous = firstByCode.get(code);
      if (!previous) {
        firstByCode.set(code, finding);
      } else {
        const sameValue = normalizedFindingValue(previous.value) === normalizedFindingValue(finding.value);
        const sameLabels = previous.labelAr === finding.labelAr && previous.labelEn === finding.labelEn;
        if (sameValue && sameLabels) {
          issues.push(issue(
            'DUPLICATE_FINDING_CODE',
            'warning',
            `الرمز ${code} مكرر بنفس القيمة والتسمية؛ تحقق من سبب إصداره مرتين.`,
            `Finding code ${code} is repeated with the same value and labels; verify why it was emitted twice.`,
            path,
          ));
        } else {
          issues.push(issue(
            'CONFLICTING_FINDING_CODE',
            'contradiction',
            `الرمز ${code} يحمل قيمًا أو تسميات متعارضة؛ لا يمكن اعتماد ترتيب النتائج قبل حل التعارض.`,
            `Finding code ${code} carries conflicting values or labels; the finding order cannot be trusted until the conflict is resolved.`,
            path,
          ));
        }
      }
    }
  });

  const calculatedAt = parseInstant(output.calculatedAt);
  const recordedAt = parseInstant(output.provenance?.recordedAt);
  if (calculatedAt === null) {
    issues.push(issue(
      'INVALID_CALCULATION_TIME',
      'contradiction',
      'وقت الحساب غير صالح أو غير قابل للتحليل.',
      'The calculation timestamp is invalid or unparseable.',
      'calculatedAt',
    ));
  }
  if (recordedAt === null) {
    issues.push(issue(
      'INVALID_RECORDED_TIME',
      'contradiction',
      'وقت تسجيل المدخلات غير صالح أو غير قابل للتحليل.',
      'The input-recorded timestamp is invalid or unparseable.',
      'provenance.recordedAt',
    ));
  }
  const now = resolveNow(options.now);
  if (calculatedAt !== null && recordedAt !== null && recordedAt > calculatedAt + ENGINE_OUTPUT_RECORD_TOLERANCE_MS) {
    issues.push(issue(
      'RECORDED_AFTER_CALCULATION',
      'warning',
      'وقت تسجيل المدخلات لاحق لوقت الحساب؛ تحقق من تسلسل الإدخال والحساب.',
      'The input-recorded timestamp is later than the calculation timestamp; verify the input/calculation order.',
      'provenance.recordedAt',
    ));
  }
  if (calculatedAt !== null && now !== null) {
    if (calculatedAt > now + ENGINE_OUTPUT_FUTURE_TOLERANCE_MS) {
      issues.push(issue(
        'FUTURE_CALCULATION_TIME',
        'warning',
        'وقت الحساب يقع في المستقبل مقارنة بساعة العرض؛ تحقق من ضبط الوقت.',
        'The calculation timestamp is in the future relative to the display clock; verify the clock setting.',
        'calculatedAt',
      ));
    } else if (now - calculatedAt > ENGINE_OUTPUT_STALE_AFTER_MS) {
      issues.push(issue(
        'STALE_RESULT',
        'warning',
        'النتيجة أقدم من 30 يومًا؛ أعد الحساب قبل الاعتماد عليها.',
        'The result is older than 30 days; recalculate before relying on it.',
        'calculatedAt',
      ));
    }
  }

  if (typeof output.provenance?.unit !== 'string' || output.provenance.unit.trim() === '') {
    issues.push(issue(
      'PROVENANCE_UNIT_MISSING',
      'contradiction',
      'وحدة المصدر غير معلنة؛ لا يمكن عرض قيمة بلا وحدة.',
      'The provenance unit is not declared; a value cannot be shown without a unit.',
      'provenance.unit',
    ));
  }
  const range = output.provenance?.referenceRange;
  if (range) {
    if (typeof range.unit !== 'string' || range.unit.trim() === '') {
      issues.push(issue(
        'REFERENCE_RANGE_UNIT_MISSING',
        'warning',
        'النطاق المرجعي لا يحدد وحدته.',
        'The reference range does not declare its unit.',
        'provenance.referenceRange.unit',
      ));
    }
    for (const [key, value] of [['low', range.low], ['high', range.high]] as const) {
      if (value !== undefined && !Number.isFinite(value)) {
        issues.push(issue(
          'INVALID_REFERENCE_RANGE_BOUND',
          'warning',
          `حد النطاق المرجعي (${key}) ليس رقمًا محدودًا.`,
          `The reference-range ${key} bound is not a finite number.`,
          `provenance.referenceRange.${key}`,
        ));
      }
    }
    if (Number.isFinite(range.low) && Number.isFinite(range.high) && (range.low as number) > (range.high as number)) {
      issues.push(issue(
        'REFERENCE_RANGE_REVERSED',
        'contradiction',
        'الحد الأدنى للنطاق المرجعي يتجاوز الحد الأعلى.',
        'The reference-range lower bound exceeds its upper bound.',
        'provenance.referenceRange',
      ));
    }
  }

  const methodText = typeof output.provenance?.measurementMethod === 'string'
    ? output.provenance.measurementMethod.trim()
    : '';
  const method = { declared: methodText.length > 0, text: methodText.length > 0 ? methodText : null };
  const highest = (Object.keys(counts) as FindingSeverity[])
    .filter((severity) => counts[severity] > 0)
    .sort((a, b) => SEVERITY_RANK[a] - SEVERITY_RANK[b])[0] ?? null;
  const unclassified = unclassifiedCount > 0 ? `، غير مصنف: ${unclassifiedCount}` : '';
  const unclassifiedEn = unclassifiedCount > 0 ? `, unclassified: ${unclassifiedCount}` : '';
  const summary: EngineAuditSummary = {
    findingCount: findings.length,
    counts,
    unclassifiedCount,
    highestSeverity: highest,
    textAr: findings.length === 0
      ? 'لم تُعلن نتائج مفتاحية. تبقى حمولة النتيجة الخاصة بالأداة هي السجل المنظم الوحيد.'
      : `عدد النتائج المفتاحية المسجلة: ${findings.length} (مهم: ${counts.important}، مراقبة: ${counts.monitor}، معلوماتي: ${counts.info}${unclassified}). أعلى تصنيف: ${highest ? SEVERITY_LABELS[highest].ar : 'غير محدد'}.`,
    textEn: findings.length === 0
      ? 'No key findings were declared. The tool-specific result payload remains the only structured record.'
      : `Key findings recorded: ${findings.length} (important: ${counts.important}, monitor: ${counts.monitor}, info: ${counts.info}${unclassifiedEn}). Highest severity: ${highest ?? 'unclassified'}.`,
  };

  const limitations: Array<{ ar: string; en: string }> = [
    {
      ar: 'هذا تدقيق بنيوي لغلاف المخرجات فقط؛ لا يعيد تشغيل المحرك ولا يقارن النتيجة بحساب مستقل ولا يتحقق من الحمولة الخاصة بالأداة.',
      en: 'This audits only the output envelope; it does not re-run the engine, compare the result with an independent calculation, or validate the tool-specific payload.',
    },
    {
      ar: 'غياب التنبيهات لا يؤكد صحة النتيجة أو صلاحيتها العلمية أو السريرية أو مستواها في الأدلة.',
      en: 'The absence of warnings does not confirm correctness, scientific or clinical validity, or an evidence level.',
    },
  ];
  if (!method.declared) {
    limitations.push({
      ar: 'لم تُعلن طريقة القياس أو المعالجة في هذه المخرجات.',
      en: 'This output did not declare a measurement or processing method.',
    });
  }
  if (findings.length === 0) {
    limitations.push({
      ar: 'لم تُعلن نتائج مفتاحية؛ تبقى حمولة النتيجة هي السجل المنظم الوحيد.',
      en: 'No key findings were declared; the result payload remains the only structured record.',
    });
  }

  const hasContradiction = issues.some((item) => item.severity === 'contradiction');
  const state: EngineAuditState = hasContradiction ? 'CONTRADICTORY' : issues.length > 0 ? 'WARNINGS' : 'CONSISTENT';
  return {
    state,
    issues,
    summary,
    method,
    limitations,
    boundary: {
      ar: 'حدود المعرفة: تدقيق بنيوي حتمي لمخرجات المحرك فقط. لا يستدعي نموذج ذكاء اصطناعي، ولا يصدر تشخيصًا أو علاجًا أو جرعة أو توصية أو استنتاجًا بمستوى دليل.',
      en: 'Knowledge boundary: a deterministic structural audit of the engine envelope only. It calls no AI model and produces no diagnosis, treatment, dose, recommendation, or evidence-level claim.',
    },
  };
}
