# Tool 061 — Privacy and data-flow evidence

## Data inventory

| Data | Where it lives | Lifetime | Transfer |
|---|---|---|---|
| Weekly shed counts | React state in the 061 component | Until refresh/close | None |
| Optional stage record | React state in the 061 component | Until refresh/close | None |
| Computed result | In-memory canonical output | Until refresh/close | None |
| CSV | Browser Blob/download | User-controlled file | Local download only |
| Feedback 1–5 | Component state | Until refresh/close | None |
| Locale/theme preferences | Existing site localStorage/cookie | Site preference lifetime | Not health data |

## No health-value persistence

The component starts from `TOOL_061_EMPTY_DRAFT`. It has no `loadDraft`, `saveDraft`, `commitDashboardSnapshot`, `buildAiContext`, database, session, cookie, IndexedDB, image or upload path. A source scan and runtime test assert the absence.

Browser storage inspection after filling 30/40/50: `healthStorageLeak = false`. No key or value contains a shed count, stage, hair term, tool slug or result. The only keys observed are site preferences (`theme`, `mrx_theme`, `mrx_ui_theme`, and on the AR run localization/currency keys). This is **not** a claim of zero browser storage; it is a claim of no 061 health-value storage.

After reload the page returns to `EMPTY` with blank fields and no result. The UI says the values are temporary and refreshing clears them.

## AI and images

The global `SmartToolsAIExperience` panel is explicitly suppressed for Tool 061. Browser capture confirms `aiPanelPresent = false` and no `/api/smarttools/ai/explain` request. There is no AI context builder, no provider call, no photo input, no camera and no upload.

## Network observed in the local browser

| Request | When | Contains 061 health data? |
|---|---|---|
| `/api/seo/keywords?lang=en|ar` | Site shell load | No |
| `/api/translate` (EN run) | Site shell load | No |
| `/api/geo` | Site shell load | No |
| `https://ipapi.co/json/` | Site geo lookup | No 061 value; IP is processed by the site shell |
| `https://grainy-gradients.vercel.app/noise.svg` | Decorative background | No |

No request was observed during or after filling, what-if or export (`noNetworkDuringFill = true`; 0 instrumented requests). There is no POST and no 061 payload. The shell requests are a **platform-level privacy gap** for medical tools, recorded as `I-02 PASS_WITH_GAP`; they are not evidence of 061 data transfer.

## W18 boundary

W18 (Supabase/DB/migrations/RLS/session persistence/cloud storage/history/image upload/sync) was not approved. The tool therefore has `History = NOT_AVAILABLE`, no account session, no database write, no RLS change, no cloud storage and no workaround store. `I-05` is `N/A` because implementing it is prohibited absent approval.

## Least-privilege conclusion

061 computation is local and ephemeral. Export is user-initiated and local. Cross-tool links are plain navigation with manual re-entry; no values are passed. The unresolved issue is the global shell's SEO/geo/translation/decorative requests, which must be removed or allow-listed at platform level before a strict “no network on a medical page” claim can be made.
