/**
 * R6.1 — contract claim inventory.
 *
 * Tools whose contracts already declare a suppressed claim table surface that
 * table in the Universal Evidence Layer. Suppressed claims are never used by
 * an engine or the UI and are never treated as evidence. They are listed so
 * that a visitor can see exactly which statements remain unapproved.
 *
 * A tool without a contract claim table keeps the generic category pack.
 */

import { TOOL_056_CLAIMS } from '@/lib/tools/r6/tool-056-mini-pct-calculator-contract';
import { TOOL_057_CLAIMS } from '@/lib/tools/r6/tool-057-free-testosterone-manager-contract';
import { TOOL_058_CLAIMS } from '@/lib/tools/r6/tool-058-androgenic-balance-calculator-contract';
import { TOOL_059_CLAIMS } from '@/lib/tools/r6/tool-059-androgen-receptor-optimizer-contract';
import { TOOL_060_CLAIMS } from '@/lib/tools/r6/tool-060-5-alpha-conversion-calculator-contract';
import { TOOL_061_CLAIMS } from '@/lib/tools/r6/tool-061-hair-loss-tracker-contract';
import { TOOL_062_CLAIMS } from '@/lib/tools/r6/tool-062-prostate-health-manager-contract';
import { TOOL_063_CLAIMS } from '@/lib/tools/r6/tool-063-testicular-suppression-calculator-contract';
import { TOOL_064_CLAIMS } from '@/lib/tools/r6/tool-064-sperm-production-optimizer-contract';
import { TOOL_065_CLAIMS } from '@/lib/tools/r6/tool-065-aromatase-conversion-calculator-contract';
import { TOOL_066_CLAIMS } from '@/lib/tools/r6/tool-066-estrogen-sensitivity-manager-contract';
import { TOOL_067_CLAIMS } from '@/lib/tools/r6/tool-067-estrogen-balance-calculator-contract';
import { TOOL_068_CLAIMS } from '@/lib/tools/r6/tool-068-gynecomastia-tracker-contract';
import { TOOL_069_CLAIMS } from '@/lib/tools/r6/tool-069-detoxification-optimizer-contract';
import { TOOL_070_CLAIMS } from '@/lib/tools/r6/tool-070-oxidative-stress-calculator-contract';
import { TOOL_071_CLAIMS } from '@/lib/tools/r6/tool-071-antioxidant-manager-contract';
import { TOOL_072_CLAIMS } from '@/lib/tools/r6/tool-072-systemic-inflammation-calculator-contract';
import { TOOL_073_CLAIMS } from '@/lib/tools/r6/tool-073-immune-system-optimizer-contract';
import { TOOL_074_CLAIMS } from '@/lib/tools/r6/tool-074-blood-pressure-tracker-contract';
import { TOOL_075_CLAIMS } from '@/lib/tools/r6/tool-075-arterial-health-manager-contract';
import { TOOL_076_CLAIMS } from '@/lib/tools/r6/tool-076-blood-viscosity-calculator-contract';

export interface ContractClaimRecord {
  readonly id: string;
  readonly claim: string;
  readonly threshold?: string;
  readonly source?: string | null;
  readonly publisher?: string | null;
  readonly reviewedOn?: string | null;
  readonly evidenceLevel?: string;
  readonly status?: string;
  readonly suppressed?: boolean;
}

export const CONTRACT_CLAIMS_BY_NUMBER: Readonly<Record<string, readonly ContractClaimRecord[]>> = {
  '056': TOOL_056_CLAIMS as readonly ContractClaimRecord[],
  '057': TOOL_057_CLAIMS as readonly ContractClaimRecord[],
  '058': TOOL_058_CLAIMS as readonly ContractClaimRecord[],
  '059': TOOL_059_CLAIMS as readonly ContractClaimRecord[],
  '060': TOOL_060_CLAIMS as readonly ContractClaimRecord[],
  '061': TOOL_061_CLAIMS as readonly ContractClaimRecord[],
  '062': TOOL_062_CLAIMS as readonly ContractClaimRecord[],
  '063': TOOL_063_CLAIMS as readonly ContractClaimRecord[],
  '064': TOOL_064_CLAIMS as readonly ContractClaimRecord[],
  '065': TOOL_065_CLAIMS as readonly ContractClaimRecord[],
  '066': TOOL_066_CLAIMS as readonly ContractClaimRecord[],
  '067': TOOL_067_CLAIMS as readonly ContractClaimRecord[],
  '068': TOOL_068_CLAIMS as readonly ContractClaimRecord[],
  '069': TOOL_069_CLAIMS as readonly ContractClaimRecord[],
  '070': TOOL_070_CLAIMS as readonly ContractClaimRecord[],
  '071': TOOL_071_CLAIMS as readonly ContractClaimRecord[],
  '072': TOOL_072_CLAIMS as readonly ContractClaimRecord[],
  '073': TOOL_073_CLAIMS as readonly ContractClaimRecord[],
  '074': TOOL_074_CLAIMS as readonly ContractClaimRecord[],
  '075': TOOL_075_CLAIMS as readonly ContractClaimRecord[],
  '076': TOOL_076_CLAIMS as readonly ContractClaimRecord[],
};

export function toolNumberFromId(toolId: string): string | null {
  const match = /tool[-.]?0*(\d{1,3})(?![0-9])/i.exec(toolId);
  if (!match) return null;
  return (match[1] ?? '').padStart(3, '0');
}

/** Returns the suppressed contract claims for a tool id or slug, if any. */
export function contractClaimsForTool(toolId: string | null | undefined): readonly ContractClaimRecord[] {
  if (!toolId) return [];
  const number = toolNumberFromId(toolId);
  if (!number) return [];
  return CONTRACT_CLAIMS_BY_NUMBER[number] ?? [];
}

export const CONTRACT_CLAIM_TOOL_COUNT = Object.keys(CONTRACT_CLAIMS_BY_NUMBER).length;
