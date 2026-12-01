import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const files = [
  'components/tools/tool-061-hair-loss-tracker.tsx',
  'components/tools/tool-061-hair-loss-tracker.genius.tsx',
  'lib/tools/engines/tool-061-hair-loss-tracker.ts',
  'lib/tools/schemas/tool-061-hair-loss-tracker.ts',
  'lib/tools/adapters/tool-061-hair-loss-tracker.ts',
  'lib/tools/r6/tool-061-hair-loss-tracker-contract.ts',
  'lib/tools/r6/tool-061-hair-loss-tracker-pipeline.ts',
];

const source = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

const BANNED: ReadonlyArray<readonly [string, RegExp]> = [
  ['persistence', /localStorage|sessionStorage|indexedDB|loadDraft|saveDraft|commitDashboardSnapshot/],
  ['network', /fetch\(|axios|sendBeacon|XMLHttpRequest|WebSocket/],
  ['ai-context', /buildAiContext|openai|anthropic|gemini/i],
  ['retired-fields', /on_5ari|weeks_since_start/],
  ['clinical-banding', /trend_band|stage_band|severity_band|dht_estimate|hair_density|suppression_pct/],
  ['fake-epoch', /1970-01-01/],
  ['capture-api', /getUserMedia|FileReader|createImageBitmap/],
  ['drug-protocol', /finasteride|minoxidil|dutasteride/i],
];

describe('tool-061 runtime negative guards', () => {
  for (const file of files) {
    it('keeps ' + file + ' free of persistence, network, AI and retired clinical fields', () => {
      const text = source(file);
      for (const [label, pattern] of BANNED) {
        expect(text, file + ' must not contain ' + label).not.toMatch(pattern);
      }
    });
  }

  it('does not prefill a stage, counts or defaults in the schema', () => {
    const schema = source('lib/tools/schemas/tool-061-hair-loss-tracker.ts');
    expect(schema).not.toContain('.default(');
    const component = source('components/tools/tool-061-hair-loss-tracker.tsx');
    expect(component).toContain('TOOL_061_EMPTY_DRAFT');
    expect(component).not.toContain('norwood_stage: 3');
    expect(component).not.toContain("'40,50,60'");
  });

  it('keeps the engine purely arithmetic with no clinical band function', () => {
    const engine = source('lib/tools/engines/tool-061-hair-loss-tracker.ts');
    expect(engine).toContain('descriptive-shed-arithmetic-v1');
    expect(engine).not.toMatch(/trendBand|stageBand|severityBand|bandFor|classifyStage/);
    expect(engine).not.toMatch(/dht_estimate|dht_conversion|dhtLevel|fiveAlpha/i);
    expect(engine).not.toMatch(/minoxidil|finasteride|dutasteride/i);
  });
});
