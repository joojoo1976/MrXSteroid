import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { R6_EXEMPT_SLUGS, getR6ManifestEntry } from './manifest';

const root = process.cwd();
const read = (relative: string) => fs.readFileSync(path.join(root, relative), 'utf8');
const sources = [
  'components/tools/tool-076-blood-viscosity-calculator.tsx',
  'components/tools/tool-076-blood-viscosity-calculator.genius.tsx',
  'lib/tools/r6/tool-076-blood-viscosity-calculator-contract.ts',
  'lib/tools/r6/tool-076-blood-viscosity-calculator-pipeline.ts',
  'lib/tools/adapters/tool-076-blood-viscosity-calculator.ts',
];

describe('Tool 076 privacy and shell boundary', () => {
  it('does not persist health data in any Tool 076 source', () => {
    for (const file of sources) {
      const source = read(file);
      expect(source, file).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie/i);
      expect(source, file).not.toMatch(/supabase|createClient|from\(['"]@\/lib\/supabase/);
      expect(source, file).not.toMatch(/commitDashboardSnapshot|saveDraft|loadDraft|clearDraft|Bio-Dashboard/i);
    }
  });

  it('does not transfer readings to an AI provider or any network endpoint', () => {
    for (const file of sources) {
      const source = read(file);
      expect(source, file).not.toMatch(/fetch\(|axios|openai|anthropic|groq|AIInsight|buildAiContext|aiContext/i);
    }
  });

  it('does not fabricate a timestamp or a confidence value', () => {
    for (const file of sources) {
      const source = read(file);
      expect(source, file).not.toContain('1970-01-01');
      expect(source, file).not.toMatch(/confidence:\s*0\./);
    }
  });

  it('has no z.any escape hatch, no synthetic viscosity or legacy score', () => {
    for (const file of sources) {
      const source = read(file);
      expect(source, file).not.toMatch(/z\.any\(/);
      expect(source, file).not.toMatch(/estimated_viscosity_cp:\s*\d/);
      expect(source, file).not.toMatch(/relative_viscosity_score:\s*\d/);
      expect(source, file).not.toMatch(/viscosity_band:\s*'[^N]/);
      expect(source, file).not.toMatch(/1\.45\s*\*\s*Math\.exp/);
    }
  });

  it('renders its own boxes so the generic shell must stay off', () => {
    expect(R6_EXEMPT_SLUGS).toContain('tool-076-blood-viscosity-calculator');
    expect(getR6ManifestEntry('tool-076-blood-viscosity-calculator')?.hasOwnBoxes).toBe(true);
  });

  it('excludes the route from the shared AI explainer', () => {
    const source = read('components/smarttools/SmartToolsAIExperience.tsx');
    expect(source).toContain("toolSlug !== 'tool-076-blood-viscosity-calculator'");
  });
});
