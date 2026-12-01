/**
 * Tool #056 — Mini PCT Calculator
 * Layer 3: canonical ToolOutput envelope for descriptive timeline arithmetic.
 *
 * The adapter never computes a washout, a PCT start, a duration or a clinical
 * band. It only wraps the already-validated dates returned by the pipeline.
 */
import {
  type DataProvenance,
  type DataSource,
  type KeyFinding,
  type Locale,
  type SnapshotType,
  type ToolOutput,
  type UnitSystem,
} from '../contracts';
import { buildSeoLinks, buildToolOutput, requireTool } from '../registry';
import type { MiniPctDescriptiveResult } from '../schemas/tool-056-mini-pct-calculator';

export interface MiniPctOutputOptions {
  locale: Locale;
  unitSystem: UnitSystem;
  snapshotType: SnapshotType;
  calculatedAt: string;
  recordedAt: string;
  timezone?: string;
  provenanceSource?: DataSource;
}

export function buildMiniPctProvenance(options: MiniPctOutputOptions): DataProvenance {
  const source: DataSource = options.provenanceSource ?? 'manual';
  return {
    source,
    recordedAt: options.recordedAt,
    timezone: options.timezone ?? 'UTC',
    unit: 'days',
    measurementMethod:
      'UTC calendar arithmetic on a user-supplied last-dose date, stated interval and stated duration (descriptive only)',
    confidence: null,
    dataQuality: 'not_assessed',
  };
}

export function buildMiniPctKeyFindings(result: MiniPctDescriptiveResult): KeyFinding[] {
  return [
    {
      code: 'LAST_DOSE_DATE',
      labelAr: 'تاريخ آخر جرعة',
      labelEn: 'Last dose date',
      value: result.last_dose_date,
      severity: 'info',
    },
    {
      code: 'STATED_INTERVAL_DAYS',
      labelAr: 'الفترة المذكورة من المستخدم أو الطبيب',
      labelEn: 'Stated interval',
      value: `${result.stated_interval_days} d`,
      severity: 'info',
    },
    {
      code: 'STATED_DURATION_DAYS',
      labelAr: 'المدة المذكورة من المستخدم أو الطبيب',
      labelEn: 'Stated duration',
      value: `${result.stated_duration_days} d`,
      severity: 'info',
    },
    {
      code: 'INTERVAL_END_DATE',
      labelAr: 'تاريخ نهاية الفترة المذكورة',
      labelEn: 'Stated interval end date',
      value: result.interval_end_date,
      severity: 'info',
    },
    {
      code: 'DURATION_END_DATE',
      labelAr: 'تاريخ نهاية المدة المذكورة',
      labelEn: 'Stated duration end date',
      value: result.duration_end_date,
      severity: 'info',
    },
    {
      code: 'TOTAL_DAYS',
      labelAr: 'إجمالي الأيام',
      labelEn: 'Total days',
      value: result.total_days,
      severity: 'info',
    },
    {
      code: 'CLINICAL_ASSESSMENT',
      labelAr: 'التقييم السريري',
      labelEn: 'Clinical assessment',
      value: 'NOT_AVAILABLE',
      severity: 'important',
    },
  ];
}

export function buildMiniPctOutput(
  result: MiniPctDescriptiveResult,
  options: MiniPctOutputOptions,
): ToolOutput<MiniPctDescriptiveResult> {
  const tool = requireTool('tool-056-mini-pct-calculator');
  return buildToolOutput<MiniPctDescriptiveResult>({
    toolId: tool.toolId,
    toolSlug: tool.slug,
    calculatedAt: options.calculatedAt,
    locale: options.locale,
    unitSystem: options.unitSystem,
    snapshotType: options.snapshotType,
    accessTier: tool.accessTier,
    result,
    provenance: buildMiniPctProvenance(options),
    keyFindings: buildMiniPctKeyFindings(result),
    seoLinks: buildSeoLinks(tool),
  });
}
