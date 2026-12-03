// Test-only helpers: keeps the DOM test importing the real registry while
// exposing the claim counts it asserts against.
export { CONTRACT_CLAIMS_BY_NUMBER } from '@/lib/tools/evidence/contract-claim-inventory';
export { buildContractInventoryPack as buildShippedContractInventoryPack } from '@/lib/tools/evidence/tool-evidence-registry';

import { buildContractInventoryPack as build } from '@/lib/tools/evidence/tool-evidence-registry';

export function buildContractInventoryPack() {
  const pack = build({
    toolId: 'tool-056-mini-pct-calculator',
    toolTitleEn: 'Mini PCT Calculator',
    toolTitleAr: 'حاسبة PCT المصغرة',
    categorySlug: 'cycle-management',
  });
  if (!pack) throw new Error('expected a contract inventory pack for tool 056');
  return pack;
}
