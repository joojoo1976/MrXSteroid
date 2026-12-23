'use client';

import { useMemo } from 'react';
import type { ToolOutput } from '@/lib/tools/contracts';
import { auditEngineOutput, type EngineAuditState } from '@/lib/tools/r6/engine-output-audit';

interface EngineOutputAuditProps {
  output: ToolOutput<unknown>;
  locale: 'ar' | 'en';
}

const STATE_STYLES: Record<EngineAuditState, string> = {
  CONSISTENT: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300',
  WARNINGS: 'border-amber-500/30 bg-amber-500/5 text-amber-200',
  CONTRADICTORY: 'border-red-500/30 bg-red-500/5 text-red-200',
};

export default function EngineOutputAudit({ output, locale }: EngineOutputAuditProps) {
  const ar = locale === 'ar';
  // The live clock is intentionally not read here: rendering `Date.now()` during
  // hydration would make the server and client audits disagree. Time-dependent
  // checks remain available to callers that inject a clock explicitly.
  const audit = useMemo(() => auditEngineOutput(output), [output]);
  const stateLabel = audit.state === 'CONSISTENT'
    ? (ar ? 'متسق بنيويًا' : 'Structurally consistent')
    : audit.state === 'WARNINGS'
      ? (ar ? 'تنبيهات بنيوية' : 'Structural warnings')
      : (ar ? 'تعارض بنيوي' : 'Structural contradiction');
  const heading = ar ? 'تدقيق النتيجة الحتمية' : 'Deterministic result audit';

  return (
    <section
      data-r6-engine-audit={audit.state}
      aria-label={heading}
      className={`mt-3 rounded-xl border p-3 ${STATE_STYLES[audit.state]}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-black text-white">{heading}</h3>
        <span role="status" className="rounded-full border border-current px-2 py-0.5 text-[10px] font-bold">{stateLabel}</span>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-zinc-200">{ar ? audit.summary.textAr : audit.summary.textEn}</p>
      {audit.issues.length > 0 && (
        <ul className="mt-2 space-y-1" aria-label={ar ? 'تنبيهات التدقيق' : 'Audit issues'}>
          {audit.issues.map((item, index) => (
            <li key={`${item.code}-${index}`} data-audit-code={item.code} className="text-[11px] leading-5 text-zinc-100">
              <span className="font-bold">{item.severity === 'contradiction' ? (ar ? 'تعارض' : 'Contradiction') : (ar ? 'تنبيه' : 'Warning')}: </span>
              {ar ? item.messageAr : item.messageEn}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-2 border-t border-current/20 pt-2 text-[10px] leading-4 text-zinc-300">
        <p>{ar ? audit.boundary.ar : audit.boundary.en}</p>
        <ul className="mt-1 list-disc space-y-1 ps-4">
          {audit.limitations.map((limitation) => (
            <li key={limitation.en}>{ar ? limitation.ar : limitation.en}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
