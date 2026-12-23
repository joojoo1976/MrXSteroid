'use client';

import type { ToolOutput } from '@/lib/tools/contracts';
import {
  ASSAY_MASS_TO_GRAMS,
  type UserAssayMassInput,
  type UserAssayMassResult,
} from '@/lib/tools/engines/tool-142-compound-purity-active-yield-estimator.v6';
import EngineOutputAudit from './EngineOutputAudit';

interface Tool142AssayMassResultProps {
  output: ToolOutput<UserAssayMassResult>;
  locale: 'ar' | 'en';
  /** Display preference only; the envelope payload keeps its original unit. */
  displayUnit: UserAssayMassInput['massUnit'];
}

function format(value: number, locale: 'ar' | 'en'): string {
  return new Intl.NumberFormat(locale, { maximumSignificantDigits: 8 }).format(value);
}

/**
 * Tool 142 result surface. The arithmetic values are read only from the
 * canonical envelope payload; the audit is rendered by the shared component.
 * This deliberately does not mount ToolOutputSummary: that shared surface
 * publishes AI context, mounts the legacy AI panel, and adds navigation/grid
 * content that is not part of this compact Tool 142 contract.
 */
export default function Tool142AssayMassResult({ output, locale, displayUnit }: Tool142AssayMassResultProps) {
  const ar = locale === 'ar';
  const result = output.result;
  const t = (arabic: string, english: string) => ar ? arabic : english;
  const displayFactor = ASSAY_MASS_TO_GRAMS[result.unit] / ASSAY_MASS_TO_GRAMS[displayUnit];

  return (
    <section
      data-r6-tool-output={output.toolSlug}
      data-r6-envelope-unit={result.unit}
      data-r6-display-unit={displayUnit}
      aria-live="polite"
      className="space-y-2 rounded-xl border border-zinc-700 p-4 text-white"
    >
      <h2 className="text-lg font-bold">{t('نتيجة حسابية فقط', 'Arithmetic result only')} · {result.resultType}</h2>
      <p>
        {t('الكتلة المركزية المحسوبة', 'Calculated central mass')}:{" "}
        <strong data-r6-result-central>{format(result.centralMass * displayFactor, locale)} {displayUnit}</strong>
      </p>
      <p>
        {t('الحدان الحسابيان', 'Arithmetic bounds')}:{" "}
        <span data-r6-result-bounds>
          {format(result.lowerArithmeticBound * displayFactor, locale)}–{format(result.upperArithmeticBound * displayFactor, locale)} {displayUnit}
        </span>
      </p>
      {displayUnit !== result.unit && (
        <p className="text-[10px] text-zinc-400">
          {t(
            `القيم معروضة بوحدة ${displayUnit} للعرض فقط؛ تبقى وحدة النتيجة الأصلية ${result.unit}.`,
            `Values are shown in ${displayUnit} for display only; the original result unit remains ${result.unit}.`,
          )}
        </p>
      )}
      <p>{t('المعادلة', 'Formula')}: {t('كتلة العينة × نسبة الاختبار ÷ 100', 'sample mass × assay percentage ÷ 100')}</p>
      <dl className="grid gap-1 text-sm text-zinc-300">
        <div><dt className="inline font-semibold">{t('المصدر', 'Source')}: </dt><dd className="inline">{result.sourceReference}</dd></div>
        <div><dt className="inline font-semibold">{t('الطريقة', 'Method')}: </dt><dd className="inline">{result.methodDescription}</dd></div>
        <div><dt className="inline font-semibold">{t('تاريخ التقرير', 'Report date')}: </dt><dd className="inline">{result.reportDate}</dd></div>
        <div><dt className="inline font-semibold">{t('وصف عدم اليقين', 'Uncertainty description')}: </dt><dd className="inline">{result.uncertaintyDescription}</dd></div>
      </dl>
      <p className="text-sm text-amber-200">
        {t(
          'المدخلات منقولة من المستخدم ولم يتم التحقق منها. النتيجة لا تثبت نقاء المادة أو جودتها أو صلاحيتها ولا توجه استخدامها.',
          'Inputs were transcribed by the user and were not verified. This result does not establish purity, quality or suitability and does not guide use.',
        )}
      </p>
      <EngineOutputAudit output={output} locale={locale} />
    </section>
  );
}
