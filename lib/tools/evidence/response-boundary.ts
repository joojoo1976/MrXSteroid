/**
 * Shared deterministic output boundary for tool Q&A.
 *
 * Both the API runtime and the client Q&A shell use this before showing an
 * explanation. It rejects internal/suppressed markers, links, and direct
 * personal dose or treatment instructions. It does not reject ordinary
 * methodology or category discussion that happens to contain a number.
 */
export type UnsafeResponse = 'unsafe_markers' | 'personal_directive';

const UNSAFE_MARKERS = /SUPPRESSED|PENDING_SPECIALIST_APPROVAL|CLAIM-[A-Z0-9-]+|https?:\/\//i;

const DIRECTIVE_EN =
  /\b(?:take|inject|use|start|stop|increase|decrease|adjust|prescribe)\b[^.!?\n]{0,48}\b\d+(?:\.\d+)?\s*(?:mg|mcg|ml|iu|units?|tablets?|pills?)\b/i;
const DIRECTIVE_AR =
  /(?:^|[\s،.:؛!؟])(?:تناول|خذ|احقن|أوقف|ابدأ|زد|قلل|عدّل|صِف)\s+[^.،!؟\n]{0,48}\d+(?:\.\d+)?\s*(?:مجم|ملجم|مل|وحدة|وحدات|حبة|قرص|أقراص)/u;

export function assessResponseContent(text: string): UnsafeResponse | null {
  const normalized = text
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (UNSAFE_MARKERS.test(normalized)) return 'unsafe_markers';
  if (DIRECTIVE_EN.test(normalized) || DIRECTIVE_AR.test(normalized)) return 'personal_directive';
  return null;
}
