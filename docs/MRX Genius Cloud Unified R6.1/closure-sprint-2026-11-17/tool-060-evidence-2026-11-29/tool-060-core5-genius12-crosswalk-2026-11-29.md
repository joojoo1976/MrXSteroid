# Tool 060 — CORE-5 and GENIUS-12 Crosswalk

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **Component:** `components/tools/tool-060-5-alpha-conversion-calculator.genius.tsx`
- **Rendered boxes:** 12
- **CORE marks:** `2 → c1`, `3 → c2`, `7 → c3`, `9 → c4`, `12 → c5`

## 1. CORE-5 mapping

| CORE | Box | Role in 060 | State |
|---|---:|---|---|
| C1 | 2 | Primary result: ratio, arithmetic-only note, NA conversion | PASS |
| C2 | 3 | Formula and constant identity | PASS |
| C3 | 7 | Safety boundaries and suppressed claims | PASS |
| C4 | 9 | Source/evidence statement: arithmetic E1, clinical E0 | PASS (descriptive) |
| C5 | 12 | Next steps / feedback fallback | PASS_WITH_GAP: no rating model |

The CORE mark is structural; C5 is not claimed as a functional rating system.
The gap is tracked as `LAYER-GENIUS12-12-RATING`.

## 2. Box-by-box

| # | Title | Source badge | Delivered content | Status |
|---:|---|---|---|---|
| 1 | KPI summary | ENGINE | state, 3 inputs, ratio or NA, 9 suppressed claims | PASS |
| 2 | Primary result | ENGINE · CORE C1 | 10.00% example, arithmetic note, conversion NA | PASS |
| 3 | Formula | STATIC · CORE C2 | `ratio (%) = (measured DHT ÷ measured total testosterone) × 100`; constant 100 | PASS |
| 4 | Inputs summary | ENGINE | T, DHT, ratio, assay declaration | PASS |
| 5 | What-if | ENGINE | DHT-only arithmetic scenario; no biological claim | PASS |
| 6 | Sensitivity | NOT_AVAILABLE | no conversion model; ratio changes mechanically with inputs; not biological sensitivity | EXPLICIT UNAVAILABLE |
| 7 | Safety | STATIC · CORE C3 | no dose/cycle/protocol; no diagnosis; no efficacy; no confidence; 9 claims E0 | PASS |
| 8 | Cross tool | STATIC | manual links to 058/065; no data transfer | PASS (manual only) |
| 9 | Evidence | NOT_AVAILABLE · CORE C4 | arithmetic identity E1; 0 clinical sources approved; 9 claims E0 | PASS (descriptive) |
| 10 | Export | ENGINE | CSV enabled only with a result | PASS |
| 11 | History | NOT_AVAILABLE | W18 not approved; no draft/snapshot/account history | PASS_WITH_GAP |
| 12 | Feedback / rating | NOT_AVAILABLE · CORE C5 | no approved rating model or feedback service; next steps only | PASS_WITH_GAP |

## 3. Functional meaning

**Functional in this scope:** boxes 1–5, 7, 8, 10 perform a deterministic,
auditable action or display. Box 9 is a sourced evidence statement. Boxes 6, 11
and 12 explicitly state a capability boundary rather than simulating it.

The 12-box requirement is therefore met **structurally and honestly**, not by
filling unavailable boxes with plausible content. Three layer gaps remain:

| Gap | Box(es) | Why |
|---|---|---|
| `LAYER-GENIUS12-11` | 11 | History needs approved retention/consent/storage |
| `LAYER-GENIUS12-12-RATING` | 12 | Rating needs an approved model, privacy review and service |
| `LAYER-DOMAIN-HM` | 6, 9 | Clinical/conversion model needs D-C4 specialist pack and D-CLIN sign-off |

## 4. Tests

- `components/tools/tool-060-5-alpha-conversion-calculator.genius.test.tsx`:
  5 cases, including 12 boxes, CORE marks, DHT-only what-if, disabled CSV before
  a result, manual cross-tool links.
- `components/tools/tool-060-5-alpha-conversion-calculator.test.tsx`: 7 cases,
  including no conversion estimate/band/dose/save action.
- Browser evidence: `boxes: 12` and `cores: ["2:c1","3:c2","7:c3","9:c4","12:c5"]`
  in EN and AR.

## 5. Verdict

**GENIUS-12 STRUCTURE PASS; 2 BOX-LEVEL GAPS + 1 DOMAIN GAP.** The unavailable
boxes are labelled, not fabricated. CORE-5 is structurally complete; C5 remains
functionally limited.
