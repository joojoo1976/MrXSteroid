import { describe, expect, it } from 'vitest';
import {
  CONTRACT_CLAIM_TOOL_COUNT,
  CONTRACT_CLAIMS_BY_NUMBER,
  contractClaimsForTool,
  toolNumberFromId,
} from './contract-claim-inventory';
import {
  buildContractInventoryPack,
  getToolEvidencePack,
} from './tool-evidence-registry';

describe('contract claim inventory', () => {
  it('covers the documented contract claim tables', () => {
    expect(CONTRACT_CLAIM_TOOL_COUNT).toBe(21);
    expect(Object.keys(CONTRACT_CLAIMS_BY_NUMBER)).toHaveLength(21);
    for (const [number, claims] of Object.entries(CONTRACT_CLAIMS_BY_NUMBER)) {
      expect(number).toMatch(/^\d{3}$/);
      expect(claims.length).toBeGreaterThan(0);
      expect(new Set(claims.map((claim) => claim.id)).size).toBe(claims.length);
      expect(claims.every((claim) => claim.suppressed === true)).toBe(true);
      expect(claims.every((claim) => claim.status === 'PENDING_SPECIALIST_APPROVAL')).toBe(true);
      expect(claims.every((claim) => claim.source === null || claim.source === undefined)).toBe(true);
    }
  });

  it('extracts the tool number from ids and slugs', () => {
    expect(toolNumberFromId('tool-056-mini-pct-calculator')).toBe('056');
    expect(toolNumberFromId('mrx.tool.074-blood-pressure-tracker')).toBe('074');
    expect(toolNumberFromId('tool-036-v4')).toBe('036');
    expect(toolNumberFromId('no-number-here')).toBeNull();
  });

  it('returns claims only for a matching tool and nothing for unknown ids', () => {
    expect(contractClaimsForTool('tool-056-mini-pct-calculator').length).toBeGreaterThan(0);
    expect(contractClaimsForTool('tool-999-unknown')).toHaveLength(0);
    expect(contractClaimsForTool(null)).toHaveLength(0);
  });
});

describe('contract inventory evidence pack', () => {
  const context = {
    toolId: 'tool-056-mini-pct-calculator',
    toolTitleEn: 'Mini PCT Calculator',
    toolTitleAr: 'حاسبة PCT المصغرة',
    categorySlug: 'cycle-management',
  } as const;

  it('builds an honest E2 pack with every contract claim suppressed', () => {
    const pack = buildContractInventoryPack(context);
    expect(pack).toBeDefined();
    expect(pack!.verification.evidenceLevel).toBe('E2');
    expect(pack!.claimLevelCitations).toBe(false);
    expect(pack!.claims.length).toBe(CONTRACT_CLAIMS_BY_NUMBER['056']!.length);
    expect(pack!.claims.every((claim) => claim.suppressed === true)).toBe(true);
    expect(pack!.claims.every((claim) => claim.sourceIds.length === 0)).toBe(true);
    expect(pack!.claims.every((claim) => claim.confidence === 'None')).toBe(true);
    expect(pack!.sources.length).toBeGreaterThan(0);
  });

  it('does not fabricate a pack for a tool with no contract claim table', () => {
    expect(buildContractInventoryPack({ ...context, toolId: 'tool-999-unknown' })).toBeUndefined();
  });

  it('keeps the direct Tool 074 pack ahead of the inventory fallback', () => {
    const direct = getToolEvidencePack('tool-074-blood-pressure-tracker');
    const withContext = getToolEvidencePack('tool-074-blood-pressure-tracker', {
      toolId: 'tool-074-blood-pressure-tracker',
      toolTitleEn: 'Blood Pressure Tracker',
      toolTitleAr: 'متتبع ضغط الدم',
      categorySlug: 'medical-monitoring',
    });
    expect(direct?.verification.evidenceLevel).toBe('E3');
    expect(withContext?.verification.evidenceLevel).toBe('E3');
    expect(withContext?.claims.some((claim) => claim.suppressed)).toBe(false);
  });

  it('keeps the legacy single-argument call working', () => {
    expect(getToolEvidencePack('tool-056-mini-pct-calculator')?.verification.evidenceLevel).toBe('E3');
    expect(getToolEvidencePack('tool-036-v4')?.verification.evidenceLevel).toBe('E3');
  });
});
