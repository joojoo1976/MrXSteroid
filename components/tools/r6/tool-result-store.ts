/**
 * In-memory, non-persistent bridge for the latest engine result of an open tool.
 *
 * The tool shell publishes the findings it already computed; ToolQa reads them
 * and attaches them to the existing evidence-guarded explain request. Nothing is
 * written to localStorage, sessionStorage, cookies, or the network until the
 * visitor explicitly submits a question. The store is intentionally module-local
 * and client-only.
 *
 * All values are re-validated at this boundary at runtime: a malformed finding,
 * a suppressed marker, or a URL never becomes a documented engine result.
 */
'use client';

import { useSyncExternalStore } from 'react';

export interface ToolResultFinding {
  code: string;
  labelAr: string;
  labelEn: string;
  value: string;
  severity: string;
}

export interface ToolResultContext {
  findings: readonly ToolResultFinding[];
  provenanceLine?: string;
}

const EMPTY: ToolResultContext = { findings: [] };
const store = new Map<string, ToolResultContext>();
const listeners = new Set<() => void>();

const UNSAFE = /SUPPRESSED|PENDING_SPECIALIST_APPROVAL|CLAIM-[A-Z0-9-]+|https?:\/\//i;
const CODE = /^[A-Z][A-Z0-9_]{0,47}$/;
const SLUG = /^[a-z0-9-]{1,96}$/;
const SEVERITIES = new Set(['info', 'monitor', 'important']);

function safeText(raw: unknown, max: number): string | null {
  if (typeof raw !== 'string') return null;
  const text = raw.trim();
  if (text.length === 0 || text.length > max || UNSAFE.test(text)) return null;
  return text;
}

function normalizeFinding(raw: unknown): ToolResultFinding | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const candidate = raw as Record<string, unknown>;
  const code = typeof candidate.code === 'string' && CODE.test(candidate.code) ? candidate.code : null;
  const labelAr = safeText(candidate.labelAr, 96);
  const labelEn = safeText(candidate.labelEn, 96);
  const value = safeText(candidate.value, 140);
  const severity = typeof candidate.severity === 'string' && SEVERITIES.has(candidate.severity) ? candidate.severity : null;
  if (!code || !labelAr || !labelEn || !value || !severity) return null;
  return { code, labelAr, labelEn, value, severity };
}

function normalizeProvenance(raw: unknown): string | undefined {
  return typeof raw === 'string' ? safeText(raw, 600) ?? undefined : undefined;
}

function emit(): void {
  for (const listener of listeners) listener();
}

export function publishToolResult(
  toolSlug: string,
  findings: readonly ToolResultFinding[],
  provenanceLine?: string,
): boolean {
  if (!SLUG.test(toolSlug) || !Array.isArray(findings)) return false;
  const normalized = findings.slice(0, 16).map(normalizeFinding).filter((f): f is ToolResultFinding => f !== null);
  const provenance = normalizeProvenance(provenanceLine);
  const next: ToolResultContext = normalized.length > 0
    ? { findings: normalized, ...(provenance ? { provenanceLine: provenance } : {}) }
    : EMPTY;
  const previous = store.get(toolSlug);
  if (previous && JSON.stringify(previous) === JSON.stringify(next)) return false;
  if (next.findings.length === 0) store.delete(toolSlug);
  else store.set(toolSlug, next);
  emit();
  return true;
}

export function getToolResultContext(toolSlug: string): ToolResultContext {
  return store.get(toolSlug) ?? EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useToolResultContext(toolSlug: string): ToolResultContext {
  return useSyncExternalStore(
    subscribe,
    () => getToolResultContext(toolSlug),
    () => EMPTY,
  );
}
