# Tool 057 — GENIUS-12 / CORE-5 Crosswalk

The tool renders its own twelve boxes inside `<Tool057Genius>`; it is registered in `R6_EXEMPT_SLUGS` so the generic shell cannot duplicate them. Every box carries `data-r6-box`, `data-r6-box-id` and `data-r6-box-source`; the five CORE-5 boxes also carry `data-r6-core="c1..c5"` on the *article* element.

| # | Box (EN) | Provenance | Content in FULL | CORE-5 | Test |
| --- | --- | --- | --- | --- | --- |
| 1 | Key figure | engine | 112.4 pg/mL hero figure with unit | — | `renders twelve boxes in order…` |
| 2 | Primary result | engine | free T, free %, formula id, clinical NOT_AVAILABLE | **c1** | component FULL test |
| 3 | How it is calculated | static | `N=0.5217A+1`, closed form, constants | **c2** | genius estimate test |
| 4 | Inputs used | static | echo of T nmol/L, SHBG, albumin g/L | — | genius inputs |
| 5 | What-if (scenario) | engine | scenario estimate + difference | — | `computes a scenario at 600 ng/dL…` |
| 6 | Sensitivity | not_available | explains that no validated sensitivity model exists | — | provenance test |
| 7 | Safety and limits | static | not a lab measurement; no diagnosis; no range; bands suppressed | **c3** | component safety test |
| 8 | Related tools (manual hand-off) | static | 058 / 015 re-entry links, freshness/stale rule | — | `keeps the cross-tool hand-off manual…` |
| 9 | Sources | not_available | SRC-VERMEULEN-1999, SRC-HO-2006, PENDING_D_C4, no approved pack | **c4** | sources test |
| 10 | Export | static | CSV, RFC 4180, browser-only | — | export test |
| 11 | History | not_available | W18 persistence not approved | — | provenance test |
| 12 | Next step | static | confirm with a clinician / repeat measurement | **c5** | `localizes the Arabic surface…` |

## CORE-5 mapping

| Compact slot | Full box | Why this box |
| --- | --- | --- |
| c1 | 2 | the only result the user came for |
| c2 | 3 | the equation and its constants, so the number is auditable |
| c3 | 7 | the safety boundary (no diagnosis, no range) |
| c4 | 9 | provenance and its pending gate |
| c5 | 12 | what to do next, without prescribing |

The compact view renders `[boxes[1], boxes[2], boxes[6], boxes[8], boxes[11]]` — the same objects as the full view, so labels, values and provenance cannot drift between compact and full.

## Honesty states

| Box | State | Reason shown |
| --- | --- | --- |
| 6 Sensitivity | `NOT_AVAILABLE` | no validated sensitivity model for this equation |
| 9 Sources | `NOT_AVAILABLE` | no approved source pack (PENDING_D_C4) |
| 11 History | `NOT_AVAILABLE` | W18 persistence not approved |

`NOT_AVAILABLE` is never rendered as `NOT_APPLICABLE`, and no box disappears in any state.

## Accessibility

- each box is an `<article>` with an `<h3>` heading;
- numbers are wrapped in `dir="ltr"` so Arabic RTL does not reorder digits;
- the export button is a native `<button>`; the what-if input is a native `<input type="number">` with a label;
- the tool section is `aria-labelledby` the `h1`; field errors use `aria-describedby` + `aria-invalid`;
- no custom tooltip or slider is used (both are explicitly out of scope for this precision-first tool).
