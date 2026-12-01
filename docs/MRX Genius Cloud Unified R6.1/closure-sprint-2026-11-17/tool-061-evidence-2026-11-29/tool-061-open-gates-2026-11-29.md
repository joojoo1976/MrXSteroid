# Tool 061 — Open gates and owner actions

These gates are **outside the fixed numerator**. They are not PASS and they do not reduce the denominator.

| Gate ID | State | Authority | What is blocked | Evidence / action |
|---|---|---|---|---|
| `R6.1-061-OWNER-ACCEPT` | PENDING_OWNER | Tool owner | Acceptance of descriptive scope, 3 gaps and non-release | Sign the closure decision after reviewing the ledger and open gates |
| `R6.1-061-E4` | PENDING_OWNER | Release owner | E4 deployed-origin EN/AR browser verification | Authorise a deployed URL, then run the same 1280/393 checks against it |
| `R6.1-061-I02` | PENDING_OWNER | Platform privacy owner | Strict “no network on medical pages” claim | Remove or allow-list global SEO/geo/translation/noise requests, or approve the documented residual |
| `R6.1-061-W18` | PENDING_OWNER | Owner + security | Any history, session, DB, RLS, cloud storage or sync | Separate W18 approval, threat model and implementation cycle; currently N/A/prohibited |
| `R6.1-061-CLINICAL` | PENDING_OWNER | Clinical safety owner + specialist | Any diagnosis, staging, threshold, prediction, DHT, drug or treatment interpretation | Sourced, reviewed, specialist-approved clinical pack; not in this cycle |
| `R6.1-061-RELEASE` | PENDING_OWNER | Release authority | Release/deploy of Tool 061 | Only after the above; this cycle does not release |

## What is not blocked

- The canonical implementation, focused tests, type/lint/build checks, local EN/AR browser evidence and evidence manifest are complete.
- The tool is not advertised as released. There is no commit, push, merge, deploy or data migration.
- The 10 clinical claims remain E0/suppressed. Their specialist review is only needed if a future cycle tries to promote them, not to keep them suppressed.

## Decision rule

No gate may be converted to PASS by documentation alone. A gate closes only when the named authority supplies the missing approval or evidence, and the corresponding ledger row is re-evaluated against that evidence.
