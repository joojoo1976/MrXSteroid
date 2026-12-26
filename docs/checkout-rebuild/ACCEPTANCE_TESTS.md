# Checkout Rebuild v1.4 — Acceptance Test Matrix (Deliverable D)

Automated suite: [checkoutRebuildV14.test.ts](file:///e:/MrXSteroid-main/tests/unit/checkoutRebuildV14.test.ts)

| ID | Preconditions | Steps | Expected | Automated? |
|---|---|---|---|---|
| TC-01 | `GLOBAL` cart with `bundle` (Fourthwall) + `coaching_addon` (Kashier) | Call `buildRebuildOrderPlan` | Splits via Option (a) into 2 sequential child orders under 1 `parent_order_ref`; no parallel windows | Yes |
| TC-02 | Locked invoice total `49900` minor, gateway reports `49899` minor | Call `assertGatewayAmountExactOrLock` | Throws `AmountMismatchLockError`, blocks submission, writes `audit_log` row with `diff_minor = -1` | Yes |
| TC-03 | Order in `PAID` state receives replayed webhook | Call `transitionOrderState('PAID','PAID','webhook')` and invalid `PAID -> LOCKED` | Replay is no-op; backward transition throws `InvalidOrderTransitionError` | Yes |
| TC-04 | Issued single-use token (`max_downloads = 1`) | Attempt download after expiry and when `download_count = 1` | Rejected with `EXPIRED_TOKEN` (410) / `ALREADY_USED` (410) | Yes |
| TC-05 | Order in `FULFILLED` state | Admin triggers refund | Transitions `FULFILLED -> REFUNDED` with event `order.refunded` | Yes |
| TC-06 | Split order with child 1 `PAID`, child 2 `PAYMENT_PENDING` | Call `evaluateParentFulfillmentStatus` | `PARTIAL_PAID`; only paid child fulfillable; `showCompleteOrderBanner = false` | Yes |
| TC-07 | 3 lines `3333`, `3333`, `3334` minor at `1400 bps` exclusive | Call `reconcileLineTaxes` | `sum(lines.taxMinor) === invoiceTaxMinor === 1400` via largest-remainder distribution | Yes |
| TC-08 | Same email has concurrent active lock | Call `evaluateCheckoutVelocity` | `flaggedForReview = true` with reason `concurrent_checkout_same_email` | Yes |
| TC-09 | Gateway timeout / unconfigured session | Invoke `/api/checkout/session` with missing config | Fails closed cleanly with retryable state and no partial fulfillment | Yes (unit/API gate) |
| TC-10 | 30-min payment session expires mid-checkout | Restore save-cart token after 1800s | Cart + locked FX snapshot restored; expired after 24h TTL | Yes |
| TC-11 | Merchant tax env missing OR no rule matches cart | Call `loadMerchantTaxConfigFromEnv` / `computeOrderTaxes` | Fails closed with `TaxConfigurationError` and `«الضرائب غير مهيأة لهذا الطلب»` | Yes |
| TC-12 | 499 EGP (`49900` minor) at `1400 bps` | Call `computeTaxMinor` inclusive & exclusive | Inclusive = `6128` minor (base `43772`); Exclusive = `6986` minor (base `49900`) | Yes |
| TC-13 | `EG` cart with 2× `bundle` + 1× `coaching`, governorate `alexandria` | Call `buildRebuildOrderPlan` | Shipping charged once (`19900` minor); governorate SLA returned for Alexandria | Yes |
| TC-14 | Order locked with rule at `1400 bps` | Mutate source rule to `2000 bps` after lock | Locked order snapshot stays frozen at `1400 bps` | Yes |
| TC-15 | `GLOBAL` Fourthwall child order with MoR enabled & reported tax `400` | Call `buildRebuildOrderPlan` | Total remains `4999` minor (no tax added on top); snapshot `source = 'fourthwall_mor'` | Yes |
| TC-16 | Fourthwall order has receipt `FW-998877` | Call `composeFulfillmentEmail` | Sent as `fourthwall_activation_notice` referencing `FW-998877` with zero duplicate download link | Yes |
| TC-17 | Mixed `GLOBAL` cart + signed summary link + governorate `aswan` | Plan split, sign/verify invoice link, query SLA | Each child owns its own basis; link verifies; Aswan SLA = `5–7` business days | Yes |
