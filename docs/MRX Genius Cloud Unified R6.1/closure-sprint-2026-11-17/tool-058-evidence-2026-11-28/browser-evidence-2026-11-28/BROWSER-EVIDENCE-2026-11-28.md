# Tool 058 — Browser Evidence (E3-local)

Date: 2026-11-28 · Tool: `mrx.tool.058-androgenic-balance-calculator` · Slug: `tool-058-androgenic-balance-calculator`

> Evidence level: **E3-local only**. No deployed URL, no Deployment ID, no owner sign-off. This is **not** a release claim.

## Environment

| Item | Value |
|---|---|
| Next.js | 15.5.23 |
| Browser | Headless Chromium 158.0.8127.37 (Chrome) |
| OS | Windows |
| Origin | `http://localhost:3058` — isolated copy `E:\MrX057Preview` |
| Production build | PASS in isolated copy `E:\MrX058Build` (identical sources) |
| Routes | EN `/en/smarttools/hormonal-health/tool-058-androgenic-balance-calculator`, AR `/ar/...` |

The tool has no default values. A same-origin harness page fills only the three DOM inputs with native setters and dispatches `input`; it does not alter the tool source and is not part of the product.

## Captures

| File | Locale / dir | Viewport | State | SHA-256 |
|---|---|---|---|---|
| `en-desktop-empty.png` | EN / ltr | 1280×3400 | EMPTY | `36412af28dd3449f46ade1845aa7b527bb915e7d0f5e80b60f0210555b660f5b` |
| `en-desktop-partial.png` | EN / ltr | 1280×3400 | PARTIAL 2/3 | `9ea0b453affb04f43c3af88e0592711f6b21701ff00034fed590d257d9c48d56` |
| `en-desktop-invalid.png` | EN / ltr | 1280×3400 | INVALID | `0e6bb90ba2452cabf94459e01647be675bfcaf0cf5acbfbe2a3a022a511bcd17` |
| `en-desktop-full.png` | EN / ltr | 1280×3400 | FULL | `d571a9f20b94c8f8fe6b13016d5611ec26d503b4ab4c5a1f17c3e63977f58ee1` |
| `ar-desktop-full.png` | AR / rtl | 1280×3400 | FULL | `102c9b654c00c889fe9b4ce100ad5c71acb078852713fc682d2cb61c1389f663` |
| `en-390-full.png` | EN / ltr | 390×6200 | FULL | `484c98303f0f8b2a7e636098c9affb3d03840640b19fe019c7b46131dc5d49aa` |
| `ar-390-full.png` | AR / rtl | 390×6200 | FULL | `af0ac50b7990c5e1dd57315d5aa32d0b1c23ad93f6484e011282907c8f81b2d2` |

Machine-readable form, including byte sizes: `browser-report.json`.

## Observed behaviour

- **EMPTY** — three blank inputs, no ratio, box 1 shows `EMPTY`, `claims suppressed 7`, `clinical NOT_AVAILABLE`. No placeholder numbers are rendered; the earlier example placeholders were removed so a blank form cannot be mistaken for prefilled data.
- **PARTIAL** — two values produce no ratio; the panel says `(2/3)` and shows one remaining value; box 1 shows `PARTIAL`.
- **INVALID** — `600 ng/dL` DHT raises the range error, sets `aria-invalid="true"`, links the error through `aria-describedby`, and renders **no** result; the other two inputs remain intact.
- **FULL** — 60 ng/dL DHT, 800 ng/dL total testosterone, 35 pg/mL E2 produce `DHT / T = 7.5%` and `E2 / T = 0.44%` (full precision retained, display rounded). Clinical assessment, reference range and status classification all read `Not available` with the D-C4 / D-CLIN reason.
- **GENIUS-12** — all twelve boxes render in order; CORE-5 maps to boxes 2, 3, 7, 9 and 12 exactly once; unavailable boxes stay visible with reasons; the DHT what-if recomputes 7.5% → 12.5% at 100 ng/dL while the other inputs stay fixed.
- **Arabic** — `dir=rtl`, Arabic `h1` `حاسبة التوازن الأندروجيني`, same percentages and `غير متاح` clinical marker.
- **390 px** — single-column layout, no horizontal overflow (`scrollWidth === 390`); the box-12 title wraps below/next to its badge without clipping (fixed and recaptured after the first pass showed clipping).
- **1280 px** — no horizontal overflow (`scrollWidth === 1280`).
- No browser console errors were observed during the capture runs.

## Not covered

- E4 deployed runtime, live URL, Deployment ID, matching deployed source SHA and owner approvals.
- Real-device matrix beyond headless Chromium 158.
- CSV download in a real browser (jsdom covers the CSV content).
- Manual screen-reader pass.

## Verdict

`E3-LOCAL VERIFIED — NOT RELEASED`. Browser evidence supports the ledger's UI rows at E3-local; it does not close `ACC-R6.1-4.a` and cannot raise the tool above `NOT_RELEASED`.