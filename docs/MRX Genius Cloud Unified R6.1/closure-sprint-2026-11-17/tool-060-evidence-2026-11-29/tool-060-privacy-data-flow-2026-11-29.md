# Tool 060 — Privacy and Data-Flow Report

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **Data class:** entered laboratory values are health-related personal data
- **Storage added by 060:** none
- **Network transfer added by 060:** none

## 1. Data inventory

| Data | Source | Where it lives | Retention |
|---|---|---|---|
| Total testosterone (ng/dL) | user input | React state in the page | until navigation/reload |
| DHT (ng/dL) | user input | React state in the page | until navigation/reload |
| Assay comparability | user choice | React state in the page | until navigation/reload |
| Locale / unit system | shared preferences | shared preferences context; may persist as a site preference | site preference lifetime |
| Ratio and NA markers | computed in browser | React render; CSV only if user exports | until navigation/reload |
| CSV file | user-triggered download | user's local download folder | controlled by the user/browser |

The page is server-rendered blank. Entered values are not placed in the URL,
query string, path, cookie or server action.

## 2. Flow

```
browser input
  → local React state
  → local contract/evaluator
  → local pure engine
  → local strict schemas
  → local ToolOutput object
  → local render
  → optional local Blob CSV download
```

No arrow leaves the browser for the entered values. The only network requests are
the normal page/assets requests and any shared-shell feature the user explicitly
activates.

## 3. Storage check

- No `localStorage`, `sessionStorage`, IndexedDB or cookie write for health data.
- No database call, API route, server action or Supabase query.
- No dashboard save, auto-draft, history list or account snapshot.
- No analytics event containing the values.
- No URL parameter containing the values.
- CSV object URLs are revoked after download.

The shared `PreferencesContext` may persist language/unit preference. That is a
display preference, not a laboratory value, and 060 does not add a new
persistence key.

## 4. AI and shared shell

The site's shared AI explainer panel is visible on many SmartTools pages. It is
not part of 060's component and 060 does not send values to it automatically.
If a user explicitly asks the shared assistant to explain a result, that is a
separate user action under the shared shell's consent/copy. The 060 page itself
contains no AI client, prompt builder or result serialization to an AI endpoint.

The browser evidence shows "No model provider configured" in the shell; no
values were transmitted during capture.

## 5. Export

CSV export is manual and client-side. It contains:

- tool id and calculation timestamp;
- the two entered values;
- assay declaration;
- ratio, definition, comparability;
- conversion/clinical NA markers;
- reference range `NOT_AVAILABLE`.

The file stays on the user's device unless the user shares it. The tool does not
upload it.

## 6. Risks and controls

| Risk | Control |
|---|---|
| Shared/public device exposes values on screen | Values stay in the page; user can clear/reload; no history |
| Sensitive values leak in URL/referrer | No values in URL or query |
| AI vendor receives values | No automatic AI transfer; shared panel is user-initiated and separate |
| CSV left in downloads | User-controlled; file is not uploaded by the tool |
| Browser cache retains page text | Standard browser behavior; no server persistence by 060 |
| Locale preference stored | Display-only; not a health value |

## 7. Data-subject requests

Because 060 stores no server-side record, there is no 060-specific archive to
export or erase. Any shared-shell account/preference data is governed by the
site's existing privacy process, not by this tool.

## 8. Verdict

**PRIVACY PASS FOR THE LOCAL-ONLY RATIO.** No health value is persisted or sent
by 060. This is not a legal compliance certification and does not replace the
site's privacy notice or a DPIA for the shared shell.
