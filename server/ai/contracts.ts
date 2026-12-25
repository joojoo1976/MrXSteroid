/**
 * server/ai/contracts.ts — request/response contract for the SmartTools AI
 * explain service. Zod is the single source of truth: the HTTP boundary and
 * the runtime both validate against these schemas (fail-closed, SPEC §19).
 */
import { z } from 'zod';

const UNSAFE_CONTEXT_TEXT = /SUPPRESSED|PENDING_SPECIALIST_APPROVAL|CLAIM-[A-Z0-9-]+|https?:\/\//i;

export const AiFindingSchema = z
  .object({
    code: z.string().min(1).max(48),
    labelAr: z.string().max(96),
    labelEn: z.string().max(96),
    value: z.string().max(140),
    severity: z.string().max(24),
  })
  .refine(
    (finding) =>
      !UNSAFE_CONTEXT_TEXT.test(finding.code) &&
      !UNSAFE_CONTEXT_TEXT.test(finding.labelAr) &&
      !UNSAFE_CONTEXT_TEXT.test(finding.labelEn) &&
      !UNSAFE_CONTEXT_TEXT.test(finding.value),
    { message: 'unsafe context text' },
  );

export const AiExplainRequestSchema = z.object({
  toolSlug: z.string().min(1).max(96),
  locale: z.enum(['ar', 'en']).default('en'),
  /** Optional user question — never required, never persisted. */
  question: z.string().max(600).optional(),
  /** Engine-derived context (buildAiContext output subset). The model is
   * forbidden from inventing values beyond this payload. */
  context: z
    .object({
      provenanceLine: z
        .string()
        .max(600)
        .refine((line) => !UNSAFE_CONTEXT_TEXT.test(line), { message: 'unsafe provenance text' })
        .optional(),
      findings: z.array(AiFindingSchema).max(16).optional(),
    })
    .optional(),
});

export type AiExplainRequest = z.infer<typeof AiExplainRequestSchema>;

export interface AiEvidenceSummary {
  level: 'E0' | 'E1' | 'E2' | 'E3' | 'E4' | 'E5';
  claimLevelCitations: boolean;
  claimCount: number;
  sourceCount: number;
}

export interface AiContextIssue {
  code: string;
  messageAr: string;
  messageEn: string;
}

export interface AiContextAnalysis {
  contextSupported: boolean;
  state: 'EMPTY' | 'PARTIAL' | 'COMPLETE' | 'CONTRADICTORY';
  findingCount: number;
  contradictions: AiContextIssue[];
  warnings: AiContextIssue[];
  limitationsAr: string[];
  limitationsEn: string[];
  recommendationStatus: 'NOT_AVAILABLE';
  knowledgeBoundary: {
    level: string;
    claimLevelCitations: boolean;
    statementAr: string;
    statementEn: string;
  };
}

export interface AiExplainResult {
  ok: boolean;
  /** 'model' = live provider answered; 'deterministic' = safe fallback. */
  source: 'model' | 'deterministic';
  explanation: string;
  disclaimer: string;
  locale: 'ar' | 'en';
  /** Server-derived evidence metadata. AI never changes or upgrades it. */
  evidence: AiEvidenceSummary;
  /** Deterministic context audit; never computed by the model. */
  analysis?: AiContextAnalysis;
}
