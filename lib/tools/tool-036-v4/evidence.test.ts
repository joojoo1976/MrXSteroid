import { describe, expect, it } from 'vitest';
import {
  TOOL_036_EVIDENCE,
  TOOL_036_EVIDENCE_GROUPS,
} from './evidence';
import { claimSources, sourceCompleteness } from '@/lib/tools/evidence/universal-evidence';

describe('Tool 036 V4 evidence pack', () => {
  it('registers all 40 source rows and resolves all 40 claims to them', () => {
    expect(TOOL_036_EVIDENCE.sources).toHaveLength(40);
    expect(TOOL_036_EVIDENCE.claims).toHaveLength(40);
    expect(sourceCompleteness(TOOL_036_EVIDENCE)).toMatchObject({
      sources: 40,
      claims: 40,
      claimsWithSources: 40,
      claimsWithoutSources: 0,
    });
  });

  it('keeps every claim citation resolvable and exposes originality', () => {
    const ids = new Set(TOOL_036_EVIDENCE.sources.map((source) => source.id));
    for (const claim of TOOL_036_EVIDENCE.claims) {
      expect(claim.sourceIds.length).toBeGreaterThan(0);
      for (const sourceId of claim.sourceIds) expect(ids.has(sourceId)).toBe(true);
      expect(claim.claimEn.length).toBeGreaterThan(0);
      expect(claim.claimAr.length).toBeGreaterThan(0);
      expect(claim.valueEn.length).toBeGreaterThan(0);
      expect(claim.uncertaintyEn.length).toBeGreaterThan(0);
      expect(claim.uncertaintyAr.length).toBeGreaterThan(0);
      expect(claimSources(claim, TOOL_036_EVIDENCE.sources)).toHaveLength(claim.sourceIds.length);
    }
  });

  it('shows sources without an original link as empty rather than inventing one', () => {
    const noLink = TOOL_036_EVIDENCE.sources.filter((source) => source.url === '');
    expect(noLink.map((source) => source.id).sort()).toEqual([
      'tool036-A08',
      'tool036-A09',
      'tool036-D04',
    ]);
    for (const source of TOOL_036_EVIDENCE.sources) {
      expect(source.url === '' || source.url.startsWith('https://')).toBe(true);
    }
  });

  it('groups every claim into a visible domain exactly once', () => {
    const grouped = TOOL_036_EVIDENCE_GROUPS.flatMap((group) => group.claims);
    expect(grouped).toHaveLength(40);
    expect(new Set(grouped.map((claim) => claim.id)).size).toBe(40);
    expect(TOOL_036_EVIDENCE_GROUPS.length).toBeGreaterThan(0);
  });

  it('records only a local production-mode browser smoke while keeping the level at E3', () => {
    expect(TOOL_036_EVIDENCE.verification.evidenceLevel).toBe('E3');
    expect(TOOL_036_EVIDENCE.verification.reproducibleCommand).toMatch(/vitest run/);
    expect(TOOL_036_EVIDENCE.verification.browserVerified).toBe(true);
    expect(TOOL_036_EVIDENCE.verification.browserNoteEn).toMatch(/local production build/i);
    expect(TOOL_036_EVIDENCE.verification.browserNoteEn).toMatch(/not a staging or production deployment/i);
    expect(TOOL_036_EVIDENCE.verification.browserNoteAr).toContain('ليس نشرًا على Staging أو الإنتاج');
  });

  it('states safety red flags and the no-injection-instruction boundary', () => {
    const safety = TOOL_036_EVIDENCE.safety.map((item) => item.en).join(' ');
    expect(safety).toMatch(/does not tell you how to inject/i);
    expect(safety).toMatch(/urgent care/i);
    expect(safety).toMatch(/never reuse or share/i);
  });
});
