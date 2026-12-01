# Tool 060 — EN/AR Browser Evidence

- **Date:** 2026-11-29
- **Server:** `next start -p 3102` on the final production build
- **Browser:** headless Chrome via CDP on `127.0.0.1:9223`
- **Automation:** repository-local Node script `browser-capture.cjs`; no
  Playwright/Puppeteer dependency was added
- **Evidence class:** E3-local browser capture, not E4

## 1. Method

1. Build passed and server started on port 3102.
2. Chrome was launched headless with remote debugging on port 9223.
3. Before each route, the capture script clears browser cookies and origin
   storage, then navigates to the target URL.
4. Empty state is captured with blank fields.
5. Full state is captured by typing T = 800, DHT = 80, assay =
   `same_lab_same_assay`.
6. The script measures document width/scroll width and asserts the key states.
7. Full-page screenshots are written to the evidence directory.

**Locale note:** an initial post-build capture was discarded because a lingering
Arabic locale cookie served the AR page on the EN URL. The script now clears
`Network.clearBrowserCookies` and `Storage.clearDataForOrigin` before each
capture. The final EN evidence has `dir="ltr"` and the English title; the AR
evidence has `dir="rtl"` and the Arabic title.

## 2. Screenshots

| File | Locale | Viewport | State | Pixel size |
|---|---|---|---:|---:|
| `tool-060-en-1280-empty.png` | EN | 1280 | EMPTY | 1280 × 2993 |
| `tool-060-en-1280-full.png` | EN | 1280 | FULL | 1280 × 3751 |
| `tool-060-en-393-empty.png` | EN | 393 | EMPTY | 393 × 7150 |
| `tool-060-ar-1280-empty.png` | AR | 1280 | EMPTY | 1280 × 3430 |
| `tool-060-ar-1280-full.png` | AR | 1280 | FULL | 1280 × 3622 |
| `tool-060-ar-393-empty.png` | AR | 393 | EMPTY | 393 × 5419 |

The mobile evidence is EMPTY-state only. FULL-state mobile behavior is covered by
the component tests; no mobile FULL screenshot is claimed.

## 3. Automated checks

| Check | EN | AR |
|---|---|---|
| Page title correct | true | true |
| State label correct | true | true |
| LTR/RTL direction | LTR | RTL |
| 12 boxes rendered | true | true |
| CORE marks 2/3/7/9/12 | true | true |
| Ratio = 10.00% in FULL | true | true |
| Conversion = Not available | true | true |
| Clinical = Not available | true | true |
| No fabricated estimate | true | true |
| No dose/cycle/protocol | true | true |
| No horizontal overflow at 1280 | true | true |
| Mobile `scrollWidth == clientWidth` | 393 = 393 | 393 = 393 |

Raw data: `browser-evidence.json`.

## 4. What the screenshots show

- Blank initial fields; no 800/80 prefill.
- Three controls: total testosterone, DHT, assay comparability.
- Input-guard help text says the bounds are not a reference range.
- FULL result: **10.00%** with
  "(measured DHT ÷ measured total testosterone) × 100".
- In-vivo 5-alpha conversion: **Not available**, with reason "no validated model
  converts these two serum values into tissue conversion or enzyme activity".
- Clinical assessment: **Not available**, with reason "no approved clinical range
  or interpretation (D-C4 / D-CLIN)".
- Limitations: not enzyme activity, not tissue conversion, not receptor response,
  not diagnosis/risk/target, no dose/cycle/protocol.
- 12 GENIUS boxes; CORE labels on 2/3/7/9/12.
- Box 3 formula is human-readable:
  `ratio (%) = (measured DHT ÷ measured total testosterone) × 100`.
- AR page is RTL with Arabic labels and Arabic NA reasons.

The EN page also shows the site-wide bilingual safety strip and the shared AI
explainer panel. These are shared shell elements, not 060 output. The AI panel
states "No model provider configured"; no values were sent during capture.

## 5. Visual defects found and fixed

1. **Label text stretched across the field width.** A global justified-text style
   affected the field labels. Fix: `text-start` on each 060 label. Re-captured
   evidence shows labels on one line at the start edge.
2. **Machine-style formula copy.** The formula originally read
   `ratio_pct = (DHT_ng_dl ÷ testosterone_ng_dl) × 100`. It was replaced with
   human-readable EN/AR copy before the final capture.
3. **Locale cookie bleed.** Fixed in the capture harness as described above.

No visual defect in the final screenshots blocks the bounded ratio.

## 6. Not proven

- No authorized E4 environment, SSO, Preview or deployment ID.
- No real device matrix beyond 393 and 1280 CSS px.
- No screen-reader certification.
- No clinical validation of the displayed values.
- No owner acceptance.

## 7. Verdict

**BROWSER EVIDENCE PASS (E3-local).** Both locales render the bounded ratio, the
NA markers, 12 boxes and the no-dose/no-estimate boundary without horizontal
overflow.
