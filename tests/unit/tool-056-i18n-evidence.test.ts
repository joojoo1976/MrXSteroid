import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import tool056 from '@/i18n/tool-056-mini-pct-calculator.json';

type Bundle = Record<'en' | 'ar', Record<string, string>>;
const bundle = tool056 as Bundle;
const files = [
  'tool-056-mini-pct-calculator.tsx',
  'tool-056-mini-pct-calculator.genius.tsx',
];

const REQUIRED = [
  'tool_name',
  'state_label',
  'state_empty',
  'state_partial',
  'state_full',
  'state_invalid',
  'state_degraded',
  'state_hint_empty',
  'state_hint_partial',
  'state_hint_full',
  'state_hint_invalid',
  'state_hint_degraded',
  'scope_note',
  'inputs_title',
  'last_dose_date',
  'stated_interval_days',
  'stated_duration_days',
  'help_last_dose_date',
  'help_stated_interval_days',
  'help_stated_duration_days',
  'error_required',
  'error_invalid_date',
  'error_invalid_number',
  'error_not_integer',
  'error_out_of_range',
  'error_schema_mismatch',
  'partial_status',
  'result_title',
  'result_origin_user',
  'clinical_not_available',
  'degraded_panel',
  'box1_title',
  'box2_title',
  'box3_title',
  'box4_title',
  'box5_title',
  'box6_title',
  'box7_title',
  'box8_title',
  'box9_title',
  'box10_title',
  'box11_title',
  'box12_title',
  'box10_button',
  'box10_note',
  'box11_na',
  'box8_target_032',
  'box8_freshness_value',
  'box8_stale_value',
  'capability_title',
  'capability_can',
  'capability_cannot',
  'capability_sources',
  'capability_why',
  'capability_cost',
  'capability_stop',
  'capability_restore',
  'csv_last_dose_date',
  'csv_stated_interval',
  'csv_stated_duration',
  'csv_interval_end',
  'csv_duration_end',
  'csv_total_days',
  'csv_clinical',
  'csv_not_available',
];

const EN_FORBIDDEN_IN_AR = /(window-open|window-pending|washout_days|pct_duration_days|start_in_days|Suggested)/;

describe('Tool 056 i18n evidence', () => {
  it('keeps exact AR/EN parity with no empty values', () => {
    expect(Object.keys(bundle.ar).sort()).toEqual(Object.keys(bundle.en).sort());
    for (const key of [...Object.keys(bundle.en), ...Object.keys(bundle.ar)]) {
      expect(bundle.en[key], `en.${key}`).toBeTruthy();
      expect(bundle.ar[key], `ar.${key}`).toBeTruthy();
      expect(bundle.ar[key], `ar.${key}`).toMatch(/[\u0600-\u06FF]/);
    }
    for (const key of REQUIRED) {
      expect(bundle.en[key], `en.${key}`).toBeDefined();
      expect(bundle.ar[key], `ar.${key}`).toBeDefined();
    }
  });

  it('uses Arabic clinical wording and no raw English protocol identifiers', () => {
    for (const [key, value] of Object.entries(bundle.ar)) {
      expect(value, `ar.${key}`).not.toMatch(EN_FORBIDDEN_IN_AR);
      expect(value, `ar.${key}`).not.toMatch(/^[a-z_]+$/);
    }
    expect(bundle.ar.clinical_not_available).toContain('غير متاح');
    expect(bundle.ar.box7_no_protocol).toContain('PCT');
    expect(bundle.ar.box7_do_not).toContain('طبيب');
  });

  it('resolves every static t.* key used by both components', () => {
    const referenced = new Set<string>();
    for (const file of files) {
      const source = readFileSync(join(process.cwd(), 'components', 'tools', file), 'utf8');
      for (const match of source.matchAll(/\bt\.([a-zA-Z][a-zA-Z0-9_]*)/g)) {
        referenced.add(match[1]);
      }
    }
    expect(referenced.size).toBeGreaterThan(20);
    const missing = [...referenced].filter((key) => !(key in bundle.en));
    expect(missing).toEqual([]);
  });

  it('covers every state, hint and error key', () => {
    for (const key of [
      'state_empty',
      'state_partial',
      'state_full',
      'state_invalid',
      'state_degraded',
      'state_hint_empty',
      'state_hint_partial',
      'state_hint_full',
      'state_hint_invalid',
      'state_hint_degraded',
      'error_required',
      'error_invalid_date',
      'error_invalid_number',
      'error_not_integer',
      'error_out_of_range',
      'error_schema_mismatch',
    ]) {
      expect(bundle.en[key]).toBeTruthy();
      expect(bundle.ar[key]).toBeTruthy();
    }
  });
});
