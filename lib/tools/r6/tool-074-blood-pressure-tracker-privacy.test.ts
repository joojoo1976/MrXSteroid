import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { R6_EXEMPT_SLUGS, getR6ManifestEntry } from './manifest';

const root = process.cwd();
const read = (relative: string) => fs.readFileSync(path.join(root, relative), 'utf8');
const sources = [
  'components/tools/tool-074-blood-pressure-tracker.tsx',
  'components/tools/tool-074-blood-pressure-tracker.genius.tsx',
  'lib/tools/r6/tool-074-blood-pressure-tracker-contract.ts',
  'lib/tools/r6/tool-074-blood-pressure-tracker-pipeline.ts',
  'lib/tools/adapters/tool-074-blood-pressure-tracker.ts',
];

describe('Tool 074 privacy and shell boundary', () => {
  it('does not persist health data in any Tool 074 source', () => {
    for (const file of sources) {
      const source = read(file);
      expect(source, file).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie/);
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

  it('renders its own boxes so the generic shell must stay off', () => {
    expect(R6_EXEMPT_SLUGS).toContain('tool-074-blood-pressure-tracker');
    expect(getR6ManifestEntry('tool-074-blood-pressure-tracker')?.hasOwnBoxes).toBe(true);
  });

  it('excludes the route from the shared AI explainer', () => {
    const source = read('components/smarttools/SmartToolsAIExperience.tsx');
    expect(source).toContain("toolSlug !== 'tool-074-blood-pressure-tracker'");
  });
});
