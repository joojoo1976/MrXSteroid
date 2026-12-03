/**
 * Claim-level evidence packs keyed by the route's tool id.
 *
 * A pack is optional. When a tool has no pack, the universal layer renders
 * category-level references and explicitly says that claim-level support is
 * pending. That is the honest state; a shared source list is never presented
 * as if it had signed off every sentence of a tool.
 */
import { TOOL_036_EVIDENCE } from '@/lib/tools/tool-036-v4/evidence';
import type { UniversalEvidencePack } from '@/lib/tools/evidence/universal-evidence';

export const TOOL_EVIDENCE_PACKS: Readonly<Record<string, UniversalEvidencePack>> = {
  'tool-036-v4': TOOL_036_EVIDENCE,
  'tool-036-injection-schedule': TOOL_036_EVIDENCE,
  'tool-036': TOOL_036_EVIDENCE,
};

export function getToolEvidencePack(toolId: string): UniversalEvidencePack | undefined {
  return TOOL_EVIDENCE_PACKS[toolId];
}

export const TOOL_EVIDENCE_PACK_IDS = Object.keys(TOOL_EVIDENCE_PACKS).sort();
