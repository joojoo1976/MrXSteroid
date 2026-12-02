import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (relative: string) => readFileSync(join(root, relative), 'utf8');
const forbidden = ['localStorage', 'sessionStorage', 'indexedDB', 'supabase', 'sendBeacon', 'XMLHttpRequest', 'autoDraft', 'auto-draft', 'bio-dashboard', 'bioDashboard', 'buildAiContext'];

const expectClean = (source: string) => {
  for (const marker of forbidden) {
    expect(source.toLowerCase()).not.toContain(marker.toLowerCase());
  }
};

describe('Tool #073 privacy and retired-path guards', () => {
  it('uses no health-value storage, Supabase, auto-draft or dashboard write', () => {
    expectClean(read('components/tools/tool-073-immune-system-optimizer.tsx'));
    expectClean(read('components/tools/tool-073-immune-system-optimizer.genius.tsx'));
    expectClean(read('lib/tools/r6/tool-073-immune-system-optimizer-pipeline.ts'));
    expectClean(read('lib/tools/r6/tool-073-immune-system-optimizer-contract.ts'));
  });

  it('contains no network transfer in UI, engine or adapter', () => {
    expect(read('components/tools/tool-073-immune-system-optimizer.tsx')).not.toContain('fetch(');
    expect(read('lib/tools/engines/tool-073-immune-system-optimizer.ts')).not.toContain('fetch(');
    expect(read('lib/tools/adapters/tool-073-immune-system-optimizer.ts')).not.toContain('fetch(');
    expect(read('lib/tools/adapters/tool-073-immune-system-optimizer.ts')).not.toContain('supabase');
  });

  it('removes runtime z.any and all engine arithmetic', () => {
    expect(read('lib/tools/schemas/tool-073-immune-system-optimizer.ts')).not.toContain('z.any');
    expect(read('lib/tools/engines/tool-073-immune-system-optimizer.ts')).not.toContain('Math.');
    expect(read('components/tools/tool-073-immune-system-optimizer.tsx')).not.toContain('useEffect');
  });

  it('keeps the catalog description free of scoring language', () => {
    const catalog = read('lib/tools/smartToolsCatalog7.ts');
    const line = catalog
      .split(String.fromCharCode(10))
      .find((entry) => entry.includes("slug: 'tool-073-immune-system-optimizer'"));
    expect(line).toBeTruthy();
    expect(line!.includes('scoring')).toBe(false);
    expect(line!.includes('no score')).toBe(true);
  });

  it('keeps the adapter thin and free of a second calculation path', () => {
    const adapter = read('lib/tools/adapters/tool-073-immune-system-optimizer.ts');
    expect(adapter).toContain('calculateImmuneSystemOutput');
    expect(adapter).not.toContain('Math.');
    expect(adapter).not.toContain('immune_resilience_score:');
  });
});
