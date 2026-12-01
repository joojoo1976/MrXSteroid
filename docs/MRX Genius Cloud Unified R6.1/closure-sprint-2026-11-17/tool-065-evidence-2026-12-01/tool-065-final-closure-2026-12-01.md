# Tool 065 — final closure (2026-12-01)

## Identity

| Field | Value |
|---|---|
| Tool ID | mrx.tool.065-aromatase-conversion-calculator |
| EN | Aromatase Conversion Calculator |
| AR | حاسبة التحويل الأروماتي |
| Category | pharmacokinetics |
| EN route | /smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator |
| AR route | /ar/smarttools/pharmacokinetics/tool-065-aromatase-conversion-calculator |
| Branch | feat/tool-065-aromatase-conversion |
| Source commit | 9ff01064a7e93b2f635a0e7d9afc08598499c14e |
| Parent | f4d1a105bbc6633e371ac1016e171868cf2b9f6a |
| Build ID | xoZ2Q3QO8Ya3N1W20QPj6 |

## Result

| Metric | Value |
|---|---:|
| Ledger rows | 90 |
| Valid N/A | 3 |
| Applicable | 87 |
| PASS | 81 |
| PASS_WITH_GAP | 1 |
| BLOCKED | 4 |
| PENDING_OWNER | 1 |
| **E3-local completion** | **100 × 82 / 87 = 94.25%** |
| 100% claimed | **NO** |

## Evidence completed

- Blank-first descriptive UI, five states, 12 GENIUS boxes and CORE-5.
- 111 EN / 111 AR keys with Arabic digits and RTL verified.
- Strict input, engine, result, descriptive and output schemas.
- 81 tests across 10 files; tsc exit 0; scoped ESLint 0/0.
- Production build: 505/505 pages, 2.3 min, Build ID above.
- EN 200 / 88,832 bytes; AR 200 / 91,584 bytes; legacy 308 → canonical.
- 14 browser snapshots + 14 screenshots; 0 failures, 0 console errors, 0 health API/external.
- No health storage, AI, session, DB or cloud path.
- 16 claims explicitly suppressed; E2, rate, band, effects, prediction and recommendation are N/A/null.
- 056–064 preserved; 065 commit contains only its 20 files/hunks.

## Status

**94.25% E3-local — E4 BLOCKED — E5 NOT RUN — PENDING_OWNER — NOT RELEASED.**

The percentage is local evidence completeness, not a clinical validation, deployment, release or owner acceptance.

## What 065 deliberately does not do

It does not estimate E2, an aromatization rate, an E2 band, an inhibitor effect, a body-fat effect, an individual response or a recommendation. It does not produce a reference range or confidence. It does not store or transmit the input.

## Open gates

D-CLIN (no approved model), D-C4/D-C5 (governance), E4 deployment, E5 production monitoring, Owner Acceptance and Release remain open. See `tool-065-open-gates-2026-12-01.md`.

