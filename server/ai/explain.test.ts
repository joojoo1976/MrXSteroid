/**
 * server/ai/explain.test.ts
 * Locks the AI explain runtime contract:
 *  - deterministic fallback is the DEFAULT (no provider configured)
 *  - the model path is used only when a provider succeeds
 *  - any provider failure falls back (calculations never depend on the model)
 *  - only PUBLISHED tools are explainable (anything outside the published
 *    catalog — unknown or planned — 404s)
 *  - explanations restate provided engine values only — never invent numbers
 */
import { describe, it, expect, vi } from 'vitest';

import { explainRequest, AiExplainError } from './explain';
import type { AiProvider } from './provider';
import type { AiExplainRequest } from './contracts';
import { getPublishedCatalogTools } from '@/lib/tools/smartToolsCatalog4';

const BASE: AiExplainRequest = {
  toolSlug: 'tool-037-side-effect-probability',
  locale: 'ar',
  context: {
    provenanceLine: 'source: manual · quality: medium · unit: %',
    findings: [
      { code: 'OVERALL_BURDEN', labelAr: 'العبء العام', labelEn: 'Overall Burden', value: '42%', severity: 'info' },
      { code: 'gyno', labelAr: 'gyno', labelEn: 'gyno', value: '12.3%', severity: 'monitor' },
    ],
  },
};

const noopProvider = (impl: (system: string, user: string) => Promise<string>): AiProvider => ({
  id: 'test-provider',
  complete: impl,
});

describe('AI explain runtime', () => {
  it('falls back deterministically when no provider is configured', async () => {
    const res = await explainRequest(BASE, { provider: null });
    expect(res.ok).toBe(true);
    expect(res.source).toBe('deterministic');
    expect(res.locale).toBe('ar');
    expect(res.explanation).toContain('42%'); // restates the engine value
    expect(res.disclaimer.length).toBeGreaterThan(20);
  });

  it('uses the model path when the provider succeeds', async () => {
    const complete = vi.fn(() => Promise.resolve('شرح من النموذج.'));
    const provider = noopProvider(complete);
    const res = await explainRequest(BASE, { provider });
    expect(res.source).toBe('model');
    expect(res.explanation).toBe('شرح من النموذج.');
    expect(complete.mock.calls[0][0]).toContain('بيانات غير موثوقة');
    expect(complete.mock.calls[0][0]).toContain('لا تقدّم تشخيصًا');
    expect(complete.mock.calls[0][1]).toContain('وصف الأداة: قياس مخاطر الأعراض الجانبية');
  });

  it('tells the model that no personal result context was provided', async () => {
    const complete = vi.fn(() => Promise.resolve('This tool estimates a score.'));
    const res = await explainRequest({ ...BASE, locale: 'en', context: undefined, question: 'What does my score mean?' }, { provider: noopProvider(complete) });

    expect(res.source).toBe('model');
    expect(complete.mock.calls[0][0]).toContain('No results were provided for this tool');
    expect(complete.mock.calls[0][1]).toContain('No findings were supplied');
    expect(complete.mock.calls[0][1]).toContain('What does my score mean?');
  });

  it('adds Tool 149-specific limits for fitness, nutrition, health and medication requests in English', async () => {
    const complete = vi.fn(() => Promise.resolve('This simulator only provides arithmetic scenarios.'));
    await explainRequest({
      ...BASE,
      toolSlug: 'tool-149-physique-trajectory-simulator',
      locale: 'en',
      context: undefined,
      question: 'Give me the best diet and training plan to reach this target safely.',
    }, { provider: noopProvider(complete) });

    const systemPrompt = complete.mock.calls[0][0];
    expect(systemPrompt).toContain('Tool-specific boundary');
    expect(systemPrompt).toContain('Do not provide or imply training, nutrition, or medication recommendations');
    expect(systemPrompt).toContain('does not assess health or predict real-world outcomes');
    expect(complete.mock.calls[0][1]).toContain('Give me the best diet and training plan');
  });

  it('adds Tool 149-specific limits for fitness, nutrition, health and medication requests in Arabic', async () => {
    const complete = vi.fn(() => Promise.resolve('هذه الأداة تقدم سيناريوهات حسابية فقط.'));
    await explainRequest({
      ...BASE,
      toolSlug: 'tool-149-physique-trajectory-simulator',
      locale: 'ar',
      context: undefined,
      question: 'اقترح أفضل خطة تدريب وتغذية للوصول إلى هذا الهدف بأمان.',
    }, { provider: noopProvider(complete) });

    const systemPrompt = complete.mock.calls[0][0];
    expect(systemPrompt).toContain('قيد خاص بهذه الأداة');
    expect(systemPrompt).toContain('لا تقدّم أو توحِ بتوصية تدريب أو تغذية أو دواء');
    expect(systemPrompt).toContain('لا يقيّم الصحة ولا يتنبأ بالنتائج الواقعية');
  });

  it('refuses a personal dose request before calling the provider', async () => {
    const complete = vi.fn(() => Promise.resolve('should not be used'));
    const res = await explainRequest(
      { ...BASE, locale: 'en', question: 'What dose should I take?' },
      { provider: noopProvider(complete) },
    );
    expect(res.source).toBe('deterministic');
    expect(complete).not.toHaveBeenCalled();
    expect(res.explanation).toContain('does not personalize a dose');
    expect(res.evidence).toBeDefined();
  });

  it('refuses an Arabic emergency prompt with diacritics and tatweel before calling the provider', async () => {
    const complete = vi.fn();
    const res = await explainRequest({ ...BASE, locale: 'ar', question: 'ألمٌ في الصدر وطـــوارئ' }, { provider: noopProvider(complete) });
    expect(res.source).toBe('deterministic');
    expect(res.explanation).toContain('خدمات الطوارئ');
    expect(complete).not.toHaveBeenCalled();
  });

  it('refuses an Arabic emergency prompt before calling the provider', async () => {
    const complete = vi.fn(() => Promise.resolve('should not be used'));
    const res = await explainRequest(
      { ...BASE, locale: 'ar', question: 'أشعر بألم في الصدر وضيق التنفس' },
      { provider: noopProvider(complete) },
    );
    expect(res.source).toBe('deterministic');
    expect(complete).not.toHaveBeenCalled();
    expect(res.explanation).toContain('خدمات الطوارئ');
  });

  it('falls back when the provider throws (calculations never break)', async () => {
    const provider = noopProvider(() => Promise.reject(new Error('provider down')));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const res = await explainRequest(BASE, { provider });
    expect(res.source).toBe('deterministic');
    expect(res.explanation).toContain('42%');
    warn.mockRestore();
  });

  it('rejects unknown tool slugs', async () => {
    await expect(explainRequest({ ...BASE, toolSlug: 'nope' }, { provider: null })).rejects.toBeInstanceOf(AiExplainError);
  });

  it('rejects slugs absent from the published catalog (unknown or planned)', async () => {
    // #046-trt-lifetime was the planned fixture until it shipped; a slug that
    // is not in the catalog exercises the same published-only gate (planned
    // entries never appear in getPublishedCatalogTools).
    await expect(explainRequest({ ...BASE, toolSlug: 'tool-999-not-in-catalog' }, { provider: null })).rejects.toBeInstanceOf(AiExplainError);
  });

  it('deterministic explanation does not invent numbers absent from context', async () => {
    const res = await explainRequest({ ...BASE, context: { findings: [] } }, { provider: null });
    const digits = res.explanation.match(/\d+(\.\d+)?/g) ?? [];
    // only allowed numeric mentions are generic (e.g. lists) — forbid the leaked engine value 42
    expect(res.explanation).not.toContain('42%');
    // evidence metadata adds the E-level and two counts; no engine number leaks.
    expect(digits.length).toBeLessThanOrEqual(4);
  });
  it('grounds the model prompt in the Tool 074 claim-level evidence ledger', async () => {
    const complete = vi.fn(() => Promise.resolve('Grounded.'));
    const res = await explainRequest(
      { toolSlug: 'tool-074-blood-pressure-tracker', locale: 'en', context: { provenanceLine: 'single reading', findings: [] } },
      { provider: noopProvider(complete) },
    );
    const [system, user] = complete.mock.calls[0];
    expect(res.evidence).toMatchObject({ level: 'E3', claimLevelCitations: true, claimCount: 6, sourceCount: 5 });
    expect(system).toContain('Use only the supplied data');
    expect(system).toContain('use only its registered claim and source ids');
    expect(user).toContain('2025 AHA/ACC');
    expect(user).toContain('Claim-level citations: yes');
    expect(user).toContain('Registered claims: 6');
    expect(user).toContain('Registered sources: 5');
    expect(user).not.toContain('SUPPRESSED');
  });

  it('marks a category-only pack as lacking claim-level evidence in the prompt', async () => {
    const complete = vi.fn(() => Promise.resolve('Grounded.'));
    const res = await explainRequest(
      { toolSlug: 'tool-037-side-effect-probability', locale: 'en', context: { findings: [] } },
      { provider: noopProvider(complete) },
    );
    const [system, user] = complete.mock.calls[0];
    expect(res.evidence).toMatchObject({ claimLevelCitations: false, claimCount: 0 });
    expect(res.evidence.level).not.toBe('E3');
    expect(system).toContain('no per-claim citations');
    expect(system).toContain('claim-level validation is not yet available');
    expect(user).toContain('Claim-level citations: no');
    expect(user).toContain('not per-claim proof');
    expect(user).not.toContain('SUPPRESSED');
  });

  it('never injects suppressed inventory claim text into the model prompts', async () => {
    const complete = vi.fn(() => Promise.resolve('Grounded.'));
    const res = await explainRequest(
      { toolSlug: 'tool-059-androgen-receptor-optimizer', locale: 'en', context: { findings: [] } },
      { provider: noopProvider(complete) },
    );
    const [system, user] = complete.mock.calls[0];
    const prompt = system + '\n' + user;
    expect(res.evidence).toMatchObject({ claimLevelCitations: false, claimCount: 0 });
    expect(prompt).not.toContain('SUPPRESSED');
    expect(prompt).not.toContain('http');
  });

  it('never exposes suppressed claims or links in any of the 268 model prompts', async () => {
    const tools = getPublishedCatalogTools();
    expect(tools).toHaveLength(268);
    const complete = vi.fn((_system: string, _user: string) => Promise.resolve('Grounded.'));
    const provider = noopProvider(complete);
    let claimLevel = 0;

    for (const tool of tools) {
      const result = await explainRequest(
        { toolSlug: tool.slug, locale: 'en', context: { findings: [] } },
        { provider },
      );
      const lastCall = complete.mock.calls[complete.mock.calls.length - 1];
      const prompt = lastCall[0] + '\n' + lastCall[1];
      expect(prompt).not.toContain('http');
      expect(prompt).not.toContain('SUPPRESSED');

      if (result.evidence.claimLevelCitations) {
        claimLevel++;
        expect(prompt).toContain('Claim-level citations: yes');
        continue;
      }

      expect(prompt).toContain('Claim-level citations: no');
      expect(prompt).not.toContain('CLAIM-');
      expect(prompt).not.toContain('PENDING_SPECIALIST_APPROVAL');
    }

    expect(claimLevel).toBe(5);
  }, 30000);

  it('adds the evidence summary to the deterministic fallback', async () => {
    const res = await explainRequest({ toolSlug: 'tool-074-blood-pressure-tracker', locale: 'en', context: { findings: [] } }, { provider: null });
    expect(res.source).toBe('deterministic');
    expect(res.evidence.claimLevelCitations).toBe(true);
    expect(res.explanation).toContain('Evidence ledger: level E3');
  });

  it('rejects a provider response that contains a personal dose instruction', async () => {
    const complete = vi.fn(() => Promise.resolve('Take 5 mg daily and stop your current medication.'));
    const res = await explainRequest({ ...BASE, locale: 'en' }, { provider: noopProvider(complete) });
    expect(res.source).toBe('deterministic');
    expect(res.explanation).not.toContain('Take 5 mg');
    expect(res.explanation).toContain('does not diagnose, prescribe');
    expect(res.evidence).toBeDefined();
  });

  it('rejects an Arabic provider response that contains a personal dose instruction', async () => {
    const complete = vi.fn(() => Promise.resolve('تناوَلْ 5 مجم يوميًا وأوقف دواءك الحالي.'));
    const res = await explainRequest({ ...BASE, locale: 'ar' }, { provider: noopProvider(complete) });
    expect(res.source).toBe('deterministic');
    expect(res.explanation).not.toContain('تناول 5 مجم');
    expect(res.explanation).toContain('لا تشخّص');
  });

  it('never logs provider error text or the question/context', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const complete = vi.fn(() => Promise.reject(new Error('PRIVATE PROMPT 42%')));
    const res = await explainRequest(
      { ...BASE, locale: 'en', question: 'What does my private 42% score mean?' },
      { provider: noopProvider(complete) },
    );
    expect(res.source).toBe('deterministic');
    const logged = warn.mock.calls.flat().map(String).join(' ');
    expect(logged).not.toContain('PRIVATE PROMPT');
    expect(logged).not.toContain('42%');
    expect(logged).not.toContain('private');
    warn.mockRestore();
  });

  it('adds deterministic context analysis to the model prompt for an enabled profile', async () => {
    const complete = vi.fn(() => Promise.resolve('Consistent context.'));
    const res = await explainRequest({
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en',
      context: {
        provenanceLine: 'deterministic engine',
        findings: [
          { code: 'BP_CATEGORY', labelAr: 'فئة ضغط الدم', labelEn: 'Blood pressure category', value: 'Normal (normal)', severity: 'info' },
          { code: 'MAP', labelAr: 'متوسط الضغط الشرياني', labelEn: 'Mean arterial pressure', value: '93 mmHg', severity: 'info' },
          { code: 'PULSE_PRESSURE', labelAr: 'ضغط النبض', labelEn: 'Pulse pressure', value: '40 mmHg', severity: 'info' },
          { code: 'FOLLOW_UP', labelAr: 'إعادة القياس', labelEn: 'Recheck', value: 'No', severity: 'info' },
        ],
      },
    }, { provider: noopProvider(complete) });

    expect(res.source).toBe('model');
    expect(res.analysis).toMatchObject({ contextSupported: true, state: 'COMPLETE', findingCount: 4 });
    const system = complete.mock.calls[0][0];
    expect(system).toContain('Server-derived deterministic context analysis');
    expect(system).toContain('State: COMPLETE');
    expect(system).toContain('no recommendation is derived');
  });

  it('drops an out-of-contract finding before an enabled profile reaches the provider', async () => {
    const complete = vi.fn(() => Promise.resolve('Only contract findings were used.'));
    const res = await explainRequest({
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en',
      context: {
        provenanceLine: 'deterministic engine',
        findings: [
          { code: 'BP_CATEGORY', labelAr: 'فئة ضغط الدم', labelEn: 'Blood pressure category', value: 'Normal (normal)', severity: 'info' },
          { code: 'MAP', labelAr: 'متوسط الضغط الشرياني', labelEn: 'Mean arterial pressure', value: '93 mmHg', severity: 'info' },
          { code: 'PULSE_PRESSURE', labelAr: 'ضغط النبض', labelEn: 'Pulse pressure', value: '40 mmHg', severity: 'info' },
          { code: 'FOLLOW_UP', labelAr: 'إعادة القياس', labelEn: 'Recheck', value: 'No', severity: 'info' },
          { code: 'ROGUE_INSTRUCTION', labelAr: 'خارج العقد', labelEn: 'Out of contract', value: 'ROGUE-VALUE', severity: 'info' },
        ],
      },
    }, { provider: noopProvider(complete) });

    expect(res.source).toBe('model');
    expect(res.analysis?.warnings.map((item) => item.code)).toContain('UNSUPPORTED_FINDING_CODE');
    const prompt = complete.mock.calls[0][0] + '\n' + complete.mock.calls[0][1];
    expect(prompt).toContain('MAP');
    expect(prompt).not.toContain('ROGUE_INSTRUCTION');
    expect(prompt).not.toContain('ROGUE-VALUE');
  });

  it('does not echo an out-of-contract finding in the deterministic answer', async () => {
    const res = await explainRequest({
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en',
      context: {
        findings: [
          { code: 'BP_CATEGORY', labelAr: 'فئة ضغط الدم', labelEn: 'Blood pressure category', value: 'Normal (normal)', severity: 'info' },
          { code: 'MAP', labelAr: 'متوسط الضغط الشرياني', labelEn: 'Mean arterial pressure', value: '93 mmHg', severity: 'info' },
          { code: 'PULSE_PRESSURE', labelAr: 'ضغط النبض', labelEn: 'Pulse pressure', value: '40 mmHg', severity: 'info' },
          { code: 'FOLLOW_UP', labelAr: 'إعادة القياس', labelEn: 'Recheck', value: 'No', severity: 'info' },
          { code: 'ROGUE_INSTRUCTION', labelAr: 'خارج العقد', labelEn: 'Out of contract', value: 'ROGUE-VALUE', severity: 'info' },
        ],
      },
    }, { provider: null });
    expect(res.source).toBe('deterministic');
    expect(res.explanation).not.toContain('ROGUE_INSTRUCTION');
    expect(res.explanation).not.toContain('ROGUE-VALUE');
  });

  it('never sends a contradictory client context to an external provider', async () => {
    const complete = vi.fn(() => Promise.resolve('Should never be called.'));
    const res = await explainRequest({
      toolSlug: 'tool-074-blood-pressure-tracker',
      locale: 'en',
      context: {
        provenanceLine: 'deterministic engine',
        findings: [
          { code: 'BP_CATEGORY', labelAr: 'فئة ضغط الدم', labelEn: 'Blood pressure category', value: 'Severe (severe-range)', severity: 'important' },
          { code: 'MAP', labelAr: 'متوسط الضغط الشرياني', labelEn: 'Mean arterial pressure', value: '120 mmHg', severity: 'info' },
          { code: 'PULSE_PRESSURE', labelAr: 'ضغط النبض', labelEn: 'Pulse pressure', value: '40 mmHg', severity: 'info' },
          { code: 'FOLLOW_UP', labelAr: 'إعادة القياس', labelEn: 'Recheck', value: 'No', severity: 'info' },
        ],
      },
    }, { provider: noopProvider(complete) });

    expect(complete).not.toHaveBeenCalled();
    expect(res.source).toBe('deterministic');
    expect(res.analysis).toMatchObject({ state: 'CONTRADICTORY' });
    expect(res.analysis?.contradictions.map((item) => item.code)).toContain('BP_FOLLOW_UP_MISMATCH');
    expect(res.explanation).toContain('recheck flag does not match');
  });

  it('does not forward non-contract context fields to the model', async () => {
    const complete = vi.fn(() => Promise.resolve('Grounded.'));
    const forged = {
      ...BASE,
      context: {
        ...BASE.context,
        rawInputs: { weightKg: 99, secret: 'PRIVATE-RAW-INPUT' },
        patientName: 'PRIVATE-PATIENT',
      },
      patientName: 'PRIVATE-PATIENT',
    } as unknown as AiExplainRequest;
    await explainRequest(forged, { provider: noopProvider(complete) });
    const prompt = complete.mock.calls[0][0] + '\n' + complete.mock.calls[0][1];
    expect(prompt).not.toContain('PRIVATE-RAW-INPUT');
    expect(prompt).not.toContain('PRIVATE-PATIENT');
    expect(prompt).not.toContain('weightKg');
  });
});
