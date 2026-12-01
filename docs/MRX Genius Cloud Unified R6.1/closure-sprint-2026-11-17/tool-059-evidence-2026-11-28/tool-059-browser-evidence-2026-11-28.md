# Tool 059 — EN/AR Browser Evidence

## Runtime

- Isolated copy: `E:\MrX058Build`
- Dev server: `http://localhost:3101`
- Browser: Playwright Chromium (system Chrome also used for initial capture)
- Date: 2026-11-28
- Evidence level: **E3-local**, not E4, not release

## Routes

| Route | Status | Notes |
|---|---|---|
| EN canonical | 200 | title present, `NOT_AVAILABLE` present, “responsiveness score” absent |
| EN bare slug | 308 | permanent redirect to canonical category route |
| AR canonical | 200 | Arabic title present |
| AR bare slug | 308 | permanent redirect |

## Screenshots

| File | Locale | Viewport | State | SHA-256 |
|---|---|---|---|---|
| `tool-059-en-1280.png` | EN | 1280 × 900 full page | EMPTY | see `SHA256SUMS` |
| `tool-059-en-390.png` | EN | Pixel 5 (393 CSS px) | EMPTY | see `SHA256SUMS` |
| `tool-059-ar-1280.png` | AR | 1280 × 900 full page | EMPTY | see `SHA256SUMS` |
| `tool-059-ar-390.png` | AR | Pixel 5 (393 CSS px) | EMPTY | see `SHA256SUMS` |

## What the screenshots show

- Four blank inputs with no pre-filled example values.
- “Nothing entered yet” and no result.
- Twelve GENIUS boxes, CORE labels on 2, 3, 7, 9, 12.
- Receptor activity `NOT_AVAILABLE` with the reason.
- Safety panel: no diagnosis, dose, cycle, protocol, confidence or range.
- Zero approved clinical sources; D-C4/D-CLIN named.
- AR layout in RTL with Arabic labels and box titles.
- CSV action disabled before a result.

## What they do not show

- A FULL result (covered by component tests).
- A production deployment, custom domain, CDN or deployment ID.
- Owner acceptance or E4 authorization.

## Caveat

The Pixel 5 full-page capture reports a document width larger than the CSS
viewport because the site-wide shell has horizontal overflow at that emulation;
the 059 content itself renders in a single column and remains readable. This is
a shell observation, not a 059 layout pass claim.
