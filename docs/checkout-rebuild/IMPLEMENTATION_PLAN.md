# MrXSteroid Checkout Rebuild — Implementation Plan (v1.4)

Date: `2026-12-26`  
Branch: `feat/checkout-rebuild`  
Authoritative Spec: [checkout-rebuild-prompt.md](file:///e:/MrXSteroid-main/docs/prompts/checkout-rebuild-prompt.md)

## 1. Architecture Decisions & Resolved Conflicts

1. **Stack preserved**: Built directly on the repository's existing Next.js 15 App Router + TypeScript + Supabase Postgres + Kashier / Fourthwall / InstaPay / Nodemailer (`foryoutalk@gmail.com`) stack. Zero silent replacements; all legacy modules (`server/payments/tax.ts`, `server/payments/pricing.ts`, `app/checkout/page.tsx`) remain intact for backward compatibility.
2. **Split-Gateway Choice — Option (a)**: We chose **(a)** — split a mixed international cart (`GLOBAL` containing Fourthwall books + Kashier coaching/consultation) into two `child_order` rows under ONE visible `parent_order_ref`, paid sequentially behind one progress screen — because it preserves one customer/support reference, isolates each gateway's webhooks and refunds via unique `child_ref`, never opens two parallel payment windows, and surfaces partial state explicitly (`PAID` child fulfills only its own items; `PENDING` child stays unfulfilled).
3. **30-Minute Kashier Session vs Save-Cart Conflict**: Resolved explicitly by separating lifecycles. Kashier hosted payment sessions expire in `30 minutes` (`1800s`). Save-Cart tokens are independent signed restoration snapshots (`24h` TTL) storing cart contents + a locked FX snapshot (`exchange_rate_snapshot`). Restoring a saved cart after a payment session expires never reuses an expired gateway session; it restores the cart safely and mints a fresh session on re-lock.
4. **Merchant Tax Facts Gate (Fail Closed)**: Legacy `server/payments/tax.ts` stays untouched for existing tests (`taxPolicy.test.ts`). The rebuild engine (`server/payments/taxRules.ts` + `/api/checkout/lock` + `/api/checkout/session`) strictly refuses to lock or open a payment session until merchant tax registration status, `tax_basis` (`inclusive` | `exclusive`), and matching effective-dated `tax_rules` are configured — returning `«الضرائب غير مهيأة لهذا الطلب»`.
5. **Fourthwall Merchant-of-Record Tax Passthrough**: Pending owner verification in Fourthwall Admin. Our model accepts an optional `fourthwallReportedTaxMinor` snapshot on Fourthwall child orders and **adds zero tax on top** of Fourthwall prices.
6. **Epistemic Boundary on External Gateways**: No undocumented Kashier or Fourthwall endpoints, signature headers, or limits were invented. Existing repo adapters (`server/payments/gateways/KashierGateway.ts`, `FourthwallGateway.ts`, `paymentLinkConfig.ts`) are reused verbatim; unknown states or mismatches fail closed.

## 2. File Map

### Database Migrations (Additive + Rollbacks)
- `supabase/migrations/20261226000001_checkout_rebuild_v14.sql`
- `supabase/migrations/rollbacks/20261226000001_rollback_checkout_rebuild_v14.sql`

### Backend (Minor-Unit Integer Engine, Tax, Split, Fulfillment, Fraud, Save-Cart)
- `server/payments/minorUnits.ts` — Integer minor-unit arithmetic (`bigint`-safe, no floats), canonical v1.4 price table helper, exact equality & diff helpers, `tax_basis` math (`inclusive`/`exclusive`), half-up rounding, largest-remainder line-tax reconciliation.
- `server/payments/taxRules.ts` — Effective-dated `tax_rules` resolver, merchant tax config gate, `legal_entity_snapshot`, `order_tax_snapshots`, `tax_category` enum, zero-rate explicit `tax_exempt_reason` enforcement, mixed `tax_basis` guard, Fourthwall MoR passthrough.
- `server/payments/orderStateMachine.ts` — Canonical state machine (`DRAFT → LOCKED → PAYMENT_PENDING → PAID → FULFILLED`, with `EXPIRED / FAILED / REFUNDED / DISPUTED`), actor metadata, emitted events, split parent/child planner & partial-state evaluator.
- `server/payments/checkoutRebuildService.ts` — Server-side quote, atomic lock (with strict 0-diff minor-unit check + `audit_log` mismatch writer), single-gateway session creator, split-gateway decision gate.
- `server/payments/fulfillment/oneTimeDownloadService.ts` — Single-use (`max_downloads = 1`) signed download token issuer & atomic consumer, Gmail SMTP (`foryoutalk@gmail.com`) + custom-domain fallback dispatcher with exponential backoff & dead-letter queue, Fourthwall deduplication notice labeling.
- `server/payments/fraud/velocityGuard.ts` — Configurable velocity & anomaly evaluator by email, phone, and IP returning review flag + structured reasons.
- `server/payments/saveCart.ts` — Signed expiring cart-save & restore token carrying locked FX snapshot.
- `server/payments/invoiceSummaryLink.ts` — Signed expiring shareable invoice summary link generator & verifier.
- `server/shipping/governorateSla.ts` — Table-driven delivery SLA estimator per Egyptian governorate (never generic "2–4 days").

### API Route Handlers
- `app/api/checkout/lock/route.ts` — `POST /api/checkout/lock`
- `app/api/checkout/session/route.ts` — `POST /api/checkout/session`
- `app/api/checkout/save-cart/route.ts` — `POST` & `GET /api/checkout/save-cart`
- `app/api/order/[ref]/status/route.ts` — `GET /api/order/:ref/status`
- `app/api/order/[ref]/invoice-link/route.ts` — `GET /api/order/:ref/invoice-link`
- `app/api/download/[token]/route.ts` — `GET /api/download/:token`
- `app/api/orders/[ref]/instapay-proof/route.ts` — `POST /api/orders/:ref/instapay-proof`

### Frontend (`/ar/checkout` RTL Arabic + 10 Required Elements)
- `app/ar/checkout/page.tsx` — Arabic RTL checkout route (feature-flagged, server resolves env flags)
- `features/checkout/rebuild/i18n.ts` — Arabic base copy + English translation placeholder keys (no `/en` route activated)
- `features/checkout/rebuild/analytics.ts` — Funnel event emitter (`checkout_view`, `step_complete`, `payment_initiated`, `payment_success`, `payment_failed`, `drop_off`)
- `features/checkout/rebuild/CheckoutRebuildClient.tsx` — Full RTL checkout orchestrator implementing Elements 1–10, guest-first form, WCAG 2.2 AA error summary with field anchors, session timer (30 min + 5 min warning + restore), split-gateway progress screen, persistent post-payment/InstaPay proof view, printable invoice PDF with `legal_entity_snapshot` & tax-per-rate, and sticky mobile pay bar.

### Tests
- `tests/unit/checkoutRebuildV14.test.ts` — Automated coverage for all 16 acceptance criteria from Deliverable D.

## 3. Feature Flags
- `CHECKOUT_REBUILD_V14_ENABLED` (`true` | `false`, default `true` on `/ar/checkout`; set `false` to serve legacy `CheckoutPage`).
- `CHECKOUT_REBUILD_SESSION_TTL_SECONDS` (default `1800` = 30 min aligned with Kashier session TTL).
- `CHECKOUT_TRUST_SSL_CLAIMED` / `CHECKOUT_TRUST_NO_CARD_STORAGE` / `CHECKOUT_TRUST_KASHIER_LIVE` / `CHECKOUT_TRUST_INSTAPAY_LIVE` (controls trust-strip badges so no unverified claim renders).
- `CHECKOUT_ENABLE_EN_ROUTE` (remains `false` — `/en/checkout` is NOT activated until owner confirms scope).

## 4. Rollback Plan
1. **Instant UI rollback**: Set `CHECKOUT_REBUILD_V14_ENABLED=false` (no redeploy needed if runtime env updated) to route traffic back to existing `CheckoutPage`.
2. **Application rollback**: Revert the feature commit on `feat/checkout-rebuild` (or redeploy previous Vercel deployment). Existing `/checkout`, `/api/checkout/quote`, `/api/payments/*`, `/api/webhooks/*`, and `/api/download` continue functioning untouched.
3. **Database rollback**: Execute `supabase/migrations/rollbacks/20261226000001_rollback_checkout_rebuild_v14.sql` only if no production rows depend on the new tables/columns.
