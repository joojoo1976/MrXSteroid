/**
 * Claim-level evidence packs keyed by the route's tool id.
 *
 * A pack is optional. When a tool has no pack, the universal layer renders
 * category-level references and explicitly says that claim-level support is
 * pending. That is the honest state; a shared source list is never presented
 * as if it had signed off every sentence of a tool.
 */
import { TOOL_036_EVIDENCE } from '@/lib/tools/tool-036-v4/evidence';
import { TOOL_056_EVIDENCE } from '@/lib/tools/tool-056-mini-pct-calculator/evidence';
import { TOOL_057_EVIDENCE } from '@/lib/tools/tool-057-free-testosterone-manager/evidence';
import { TOOL_058_EVIDENCE } from '@/lib/tools/tool-058-androgenic-balance-calculator/evidence';
import { TOOL_074_EVIDENCE } from '@/lib/tools/tool-074-blood-pressure-tracker/evidence';
import { contractClaimsForTool } from '@/lib/tools/evidence/contract-claim-inventory';
import {
  UNIVERSAL_EVIDENCE_VERSION,
  UNIVERSAL_REVIEWED_AT,
  buildUniversalEvidencePack,
  type EvidenceClaim,
  type UniversalEvidencePack,
} from '@/lib/tools/evidence/universal-evidence';

export const TOOL_EVIDENCE_PACKS: Readonly<Record<string, UniversalEvidencePack>> = {
  'tool-036-v4': TOOL_036_EVIDENCE,
  'tool-036-injection-schedule': TOOL_036_EVIDENCE,
  'tool-036': TOOL_036_EVIDENCE,
  'tool-056-mini-pct-calculator': TOOL_056_EVIDENCE,
  'tool-056': TOOL_056_EVIDENCE,
  'tool-057-free-testosterone-manager': TOOL_057_EVIDENCE,
  'tool-057': TOOL_057_EVIDENCE,
  'tool-058-androgenic-balance-calculator': TOOL_058_EVIDENCE,
  'tool-058': TOOL_058_EVIDENCE,
  'tool-074-blood-pressure-tracker': TOOL_074_EVIDENCE,
  'mrx.tool.074-blood-pressure-tracker': TOOL_074_EVIDENCE,
  'tool-074': TOOL_074_EVIDENCE,
};

export interface EvidencePackContext {
  toolId: string;
  toolTitleEn: string;
  toolTitleAr: string;
  categorySlug?: string | null;
}

const CONTRACT_UNCERTAINTY_EN =
  'This claim is recorded in the tool contract as suppressed. No independently verified source is attached, the engine does not use it, and it is not evidence for the displayed result.';
const CONTRACT_UNCERTAINTY_AR =
  'هذا الادعاء مسجّل في عقد الأداة كادعاء موقوف. لا يوجد مصدر متحقق منه مستقل مرفق، والمحرك لا يستخدمه، ولا يُعد دليلًا على النتيجة المعروضة.';

export function buildContractInventoryPack(
  context: EvidencePackContext,
): UniversalEvidencePack | undefined {
  const contractClaims = contractClaimsForTool(context.toolId);
  if (contractClaims.length === 0) return undefined;

  const seen = new Set<string>();
  const claims: EvidenceClaim[] = [];
  for (const item of contractClaims) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    claims.push({
      id: item.id,
      domain: 'contract',
      claimEn: item.claim,
      claimAr:
        'ادعاء مسجَّل في عقد الأداة باللغة الإنجليزية؛ لم تُعتمد ترجمته بعد: ' + item.claim,
      valueEn: item.threshold ?? 'n/a',
      valueAr: item.threshold ?? 'غير متاح',
      sourceIds: [],
      confidence: 'None',
      uncertaintyEn: CONTRACT_UNCERTAINTY_EN,
      uncertaintyAr: CONTRACT_UNCERTAINTY_AR,
      suppressed: true,
      status: item.status ?? 'SUPPRESSED',
    });
  }

  return buildUniversalEvidencePack({
    toolId: context.toolId,
    toolTitleEn: context.toolTitleEn,
    toolTitleAr: context.toolTitleAr,
    categorySlug: context.categorySlug ?? null,
    version: UNIVERSAL_EVIDENCE_VERSION + '+contract-inventory',
    reviewedAt: UNIVERSAL_REVIEWED_AT,
    scopeEn:
      'The tool contract records ' +
      claims.length +
      ' claim(s) as suppressed. They are shown here so no statement is hidden, and they are explicitly marked as not evidence and not used by the engine or the UI.',
    scopeAr:
      'يسجّل عقد الأداة ' +
      claims.length +
      ' ادعاءً موقوفًا. تُعرض هنا حتى لا تُخفى أي عبارة، وتُوسم صراحةً بأنها ليست دليلًا ولا يستخدمها المحرك أو الواجهة.',
    methodology: [
      { en: 'The contract claim table is read as stored; no text is rewritten or upgraded.', ar: 'تُقرأ جداول ادعاءات العقد كما هي مخزّنة؛ لا يُعاد صياغة أي نص ولا يُرقّى.' },
      { en: 'A suppressed claim keeps no source and no confidence; it is never counted as verified.', ar: 'الادعاء الموقوف يبقى بلا مصدر وبلا ثقة؛ ولا يُحتسب متحققًا أبدًا.' },
      { en: 'The deterministic engine does not consume suppressed claims.', ar: 'المحرك الحتمي لا يستهلك الادعاءات الموقوفة.' },
    ],
    assumptions: [
      { en: 'The visitor understands that a recorded claim is not an approved claim.', ar: 'يفهم الزائر أن الادعاء المسجّل ليس ادعاءً معتمدًا.' },
    ],
    limitations: [
      { en: 'This pack is an inventory, not a completed evidence review. Evidence level stays E2 until each applicable claim has a verified source.', ar: 'هذه الحزمة جرد وليست مراجعة أدلة مكتملة. يبقى مستوى الدليل E2 حتى يحصل كل ادعاء منطبق على مصدر متحقق منه.' },
      { en: 'Arabic claim text is an explicit fallback because no approved Arabic translation exists for these contract rows.', ar: 'النص العربي للادعاء بديل صريح لعدم وجود ترجمة عربية معتمدة لصفوف العقد هذه.' },
    ],
    safety: [
      { en: 'This inventory is educational and is not medical advice, a diagnosis, or a prescription.', ar: 'هذا الجرد تعليمي وليس نصيحة طبية ولا تشخيصًا ولا وصفة.' },
      { en: 'Do not start, stop, or change any medicine or dose based on a suppressed claim.', ar: 'لا تبدأ أو توقف أو تغيّر أي دواء أو جرعة بناءً على ادعاء موقوف.' },
    ],
    faq: [
      { questionEn: 'Why show claims you do not trust?', questionAr: 'لماذا تُعرض ادعاءات غير موثوقة؟', answerEn: 'Because hiding them would make the tool look safer than it is. Each is marked SUPPRESSED and excluded from the engine.', answerAr: 'لأن إخفاءها سيجعل الأداة تبدو أكثر أمانًا مما هي عليه. كل ادعاء موسوم SUPPRESSED ومستبعد من المحرك.' },
      { questionEn: 'Can AI turn a suppressed claim into a source?', questionAr: 'هل يستطيع الذكاء الاصطناعي تحويل ادعاء موقوف إلى مصدر؟', answerEn: 'No. AI is explanatory only and cannot create, upgrade, or cite a source that is not in the register.', answerAr: 'لا. الذكاء الاصطناعي شرح فقط ولا يستطيع إنشاء أو ترقية أو إسناد مصدر غير موجود في السجل.' },
    ],
    claims,
    claimLevelCitations: false,
  });
}

export function getToolEvidencePack(
  toolId: string,
  context?: EvidencePackContext,
): UniversalEvidencePack | undefined {
  const direct = TOOL_EVIDENCE_PACKS[toolId];
  if (direct) return direct;
  if (!context) return undefined;
  return buildContractInventoryPack(context);
}

export const TOOL_EVIDENCE_PACK_IDS = Object.keys(TOOL_EVIDENCE_PACKS).sort();
