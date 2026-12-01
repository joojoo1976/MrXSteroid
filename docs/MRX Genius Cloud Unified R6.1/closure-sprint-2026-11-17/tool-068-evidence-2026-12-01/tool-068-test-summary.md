# Tool 068 — test summary

## Result

| Suite | Files | Tests | Passed | Failed | Log |
|---|---:|---:|---:|---:|---|
| Focused 068 | 6 | 45 | 45 | 0 | tests-focused.log |
| Shared integration | 4 | 38 | 38 | 0 | tests-shared.log |
| Total | 10 | 83 | 83 | 0 | tool-068-test-results.json |

## Focused coverage (45)

- Schema 8: strict input, unknown field rejection, conditional size, N/A literals, null range/confidence, claims count, output schema.
- Engine 8: exact echo, null size, record id, strict observation, rejected legacy fields, deterministic output.
- Contract 12: EMPTY/PARTIAL/INVALID/READY, Arabic digits and separator, whole-number duration, decimal bounds, conditional size, state mapping, claims, sources, cross links, CSV 22 lines.
- Pipeline 7: canonical envelope, strict output, 12 findings with five N/A, invalid raw inputs, build from observation, descriptive extension, aliases consistent.
- UI 9: blank EMPTY, PARTIAL, INVALID alert, size-without-lump rejection, FULL observations and N/A, 12 boxes and CORE-5, export gating, no storage, Arabic RTL and translation.
- DEGRADED 1: forced pipeline failure shows DEGRADED, no record and no export.

## Shared coverage (38)

- 066–070 batch fixture 5: includes the new 068 input shape and N/A output.
- Manifest 6: 268 published tools, unique indexes, frozen custom boxes, 068 exemption.
- AI experience 9: 068 suppression and existing tool behavior.
- 061–080 header preferences 18: locale, units and header behavior.

## Static gates

- npx tsc --noEmit: exit 0.
- npx eslint on 10 changed source files: exit 0.
- npx next build: compiled successfully; BUILD_ID WZXfgROOD5k_r0OyM7wGy.
- Browser matrix: 20 screenshots, 0 failures, 0 page exceptions.

## Honest boundary

These are E3-local tests. They prove the local contract, UI states, privacy boundary and route behavior. They do not prove E4 hosted runtime, E5 release, clinical validity, owner acceptance or specialist approval.
