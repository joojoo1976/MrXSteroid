# Tool 067 — privacy, storage, network and AI boundary

## Source scan

Path set: 9 067/source/shared files, tool-067-evidence static-scan.log.

| Pattern | Result |
|---|---|
| Source references to localStorage / sessionStorage / loadDraft / saveDraft / clearDraft / commitDashboardSnapshot | NONE |
| fetch( / axios / /api/ / openai / anthropic / aiContext / AI_CONTEXT | NONE |
| z.any | NONE |
| mixed-unit division total_testosterone_ng_dl / estradiol_pg_ml or t_to_e2_ratio | NONE |
| legacy bands outside the internal suppressed-claim list | NONE |

The only occurrence of 0.85/0.75 is suppressed claim C-067-12. The only legacy band strings are suppressed claims C-067-04 and C-067-08.

## Browser run

- 4 runs: EN/AR x 1440/390.
- 20 phase snapshots: empty, partial, invalid, full, what-if.
- sessionStorage entries: 0 in every snapshot.
- localStorage: 6 generic site-preference keys (theme, advanced_localization_state, mrx_locale, mrx_ui_theme, mrx_currency, mrx_theme) in every snapshot. They are written by the shared site shell, not by Tool 067.
- healthStorageLeak: false in every snapshot; no key or value contains total_testosterone, estradiol or tool-067.
- healthNetwork: empty. No URL or post body contained total_testosterone, estradiol_pg_ml, tool-067 or /api/ai.
- aiPanel: absent in every snapshot.
- The page did load generic site-shell endpoints, not health payloads. They are outside the 067 arithmetic and were not sent health values.
- No dashboard snapshot, cloud write, Bio-Dashboard write, AI context, history, rating or community comparison exists.

## CSV export

The only output action is a local CSV download named tool-067-estrogen-balance-calculator.csv. It has 20 labelled rows and includes N/A markers. It performs no upload or network call. Export is disabled until both fields are valid.

## AI suppression

components/smarttools/SmartToolsAIExperience.tsx explicitly excludes tools 062–067, including tool-067, through the health-tool guard. The 067-specific test asserts the 067 panel is not rendered. No health value is passed to an AI provider.

## Known environmental console warning

The isolated server logged missing SUPABASE_URL/SUPABASE_ANON_KEY configuration. This is an environment warning, not a 067 data transfer and not an uncaught page exception. It is recorded in browser-evidence.json. The page rendered with 200 and completed all 20 phases.
