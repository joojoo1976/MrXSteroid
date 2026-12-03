# Tool 074 — EN/AR Parity and RTL

**Catalog:** `i18n/tool-074-blood-pressure-tracker.json`  
**Keys:** 98 EN / 98 AR, identical sets; 0 empty values; 0 placeholder tokens.  
**Test:** `lib/tools/r6/tool-074-blood-pressure-tracker-i18n.test.ts` (6 tests, all PASS).

## Verified

- Every visible label, hint, error, category, N/A reason, source label, limitation, guidance branch and cross-link reason exists in both languages.
- Category literals are translated for display while stable machine literals (`normal`, `elevated`, `stage-1-hypertension`, `stage-2-hypertension`, `severe-range`) remain unchanged in the result and CSV.
- The formula body contains a real newline rather than an escaped `\n`.
- EN renders with `dir=ltr`; AR renders with `dir=rtl` on `section[data-r6-tool]` (browser matrix, 1440 and 390).
- Arabic-Indic `١٢٠` and Eastern Arabic `۱۲۰` digits normalize to 120; malformed decimals/scientific notation are rejected rather than coerced.
- No English fragment appears in the AR severe guidance or AR N/A labels checked by the browser matrix.

## Boundary

Translation parity is not a clinical review. Arabic wording was checked for completeness and consistency with the English deterministic copy, not approved by an independent Arabic clinical reviewer. That remains part of the blocked E4 gate.
