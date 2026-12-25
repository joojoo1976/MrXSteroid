# MRXSteroid V3 Full Audit Report
## Multi-Gateway Payment System Deep Dive

**Date:** December 22, 2026  
**Phase:** Phase 1 READ-ONLY AUDIT  
**Status:** COMPLETED  

---

## Executive Summary

This audit investigates the MRXSteroid V3 payment system architecture, tracing the complete flow from invoice creation through gateway payload to provider settlement amounts. The system implements a multi-leg payment model with distinct gateway routing (Kashier, Fourthwall, Stripe, InstaPay, PayPal, Paymob) based on product type and customer region.

---

## 1. System Architecture Overview

### 1.1 Multi-Leg Payment Model
The system distinguishes between **Digital-Only Business (D-01)** with no physical shipping requirements. Payments are processed as independent legs per provider:

- **Fourthwall** (USD) - Merchandise/Books
- **Kashier** (EGP for EG region, USD for GLOBAL) - Direct services
- **Stripe** (embedded) - Platform-native payments
- **InstaPay** (manual review) - Special payment flows
- **PayPal, Paymob** - Alternative gateways

### 1.2 Currency Routing Logic
```
Customer Region → Gateway Selection
──────────────────────────────────
Egypt (EG)      → Kashier (EGP) for services
Global          → Kashier (USD) for services OR Fourthwall (USD) for goods/books
Mixed Cart      → REJECTED (not supported)
```

---

## 2. Payment Flow Trace

### 2.1 Entry Point: Client-Side Checkout
```
useCheckout → useCheckoutSubmit → paymentService.createInvoice()
```

### 2.2 Invoice Creation Layer
**File:** `server/payments/invoice.ts`
- Creates invoice records with tier_id, amount, currency
- Determines gateway assignment based on product type
- Initializes payment_intents table with `is_current=true`

### 2.3 Gateway Session Creation
**Key File:** `server/payments/gateways/PaymentFactory.ts`

The `PaymentFactory` detects and instantiates appropriate gateway:
- `detectGatewayFromRequest()` - Routes based on request headers/params
- `getGatewayByName()` - Returns pinned gateway for dedicated endpoints

### 2.4 Kashier Gateway (EGP/USD)
**File:** `server/payments/gateways/KashierGateway.ts`

**Authentication:** RAW Secret Key (NOT Bearer token)
```
Authorization: Bearer <RAW_SECRET_KEY>
```

**Webhook Security:**
- HMAC-SHA256 with timing-safe comparison
- Signature key extraction via `extractSignatureKey()`
- Cross-account merchant ID protection
- Support for multiple rotation keys with fail-closed validation

### 2.5 Fourthwall Gateway (USD)
**File:** `server/payments/gateways/FourthwallGateway.ts`

**Authentication:** HMAC-SHA256 signatures
**Webhook Endpoint:** `/api/webhooks/fourthwall`

---

## 3. Webhook Processing Pipeline

### 3.1 Webhook Handler
**File:** `server/payments/webhook.ts`

**Key Features:**
- **Dual-Mode Handler:** Works on BOTH Vercel Node runtime AND Web Fetch API
- **Gateway Detection:** `PaymentFactory.detectGatewayFromRequest()`
- **HMAC Verification:** Per-gateway verification strategies
- **Cross-Account Routing:** Kashier EG → GLOBAL routing if merchant ID mismatch

### 3.2 Webhook Deduplication
```
webhook_events Table
├── provider (KASHIER_EGYPT, KASHIER_GLOBAL, FOURTHWALL, etc.)
├── provider_event_id (transactionId)
├── merchant_account
├── status (pending, processed, failed, skipped, duplicate)
└── processing_status
```

**Deduplication Flow:**
1. Insert attempt into `webhook_events` table
2. Unique constraint on `provider_event_id` prevents duplicates
3. Failed/pending events trigger "resume" path (§6.3 replay)
4. Successful duplicates marked as `processing_status: 'duplicate'`

### 3.3 Replay Detection
```javascript
isReplay = verification.replay === true
    || parsedRawPayload.event === 'idempotency'
    || parsedRawPayload.orderStatus?.toUpperCase() === 'ORDER_PAID_BEFORE'
```

---

## 4. Fulfllment Service - Canonical State Path

### 4.1 Single State Path (Spec §11)
**File:** `server/payments/fulfillmentService.ts` (1156 lines)

`applyProviderVerdict()` is the **SINGLE canonical state path** for all payment verifications:

```
Provider Verdict → applyProviderVerdict() → Financial Settlement → Entitlement Activation
```

### 4.2 Verification Flow
1. **Terminal State Guard** - Prevents reversal of failed/paid states
2. **N-1 Late-Arrival Guard** - Prevents stale webhook replay
3. **Multi-Leg Processing** - `processLegVerdict()` handles partial payments
4. **Amount Verification** - `verifyPaidAmount()` enforces consistency
5. **§6.3 Fail-Closed Settlement** - Atomic financial mutations

### 4.3 Multi-Leg Payment Handling
**File:** `server/payments/multiLegPaymentService.ts` (521 lines)

**Key Invariants:**
- Single internal source of truth (invoices table)
- Frozen items/prices at checkout
- Independent payment legs (conceptual, same invoice)
- Partial payment support → `status: 'partially_paid'`
- Strict entitlement gating (only `status: 'paid'` grants access)
- No double charging (idempotency keys)
- Atomic reconciliation

---

## 5. Financial Settlement Engine

### 5.1 Gateway Fee Resolution
**File:** `server/payments/gatewayFee.ts` (500 lines)

#### `__resolveGatewayFee()` - Precedence Chain
```
1. persistedFeeMinor from payment_intents (highest priority)
2. Provider-reported fee from webhook payload
3. APPROVED Kashier schedule for ACTUAL provider payment method
```

**Critical Design:** NO regional or GLOBAL fallback

#### Kashier Fee Schedule
```json
card_settled: 0.2% floor 10 EGP
instant_transfer: 2.5% no floor/no cap
```

### 5.2 Revenue Split Engine
**File:** `server/payments/splitEngine.ts`

#### Largest-Remainder Method (Hare-Niemeyer)
- **Author:** 85%
- **Platform:** 10%
- **Reserve:** 5%
- **Basis:** N = G - F (Net amount after gateway fee deduction)

#### Algorithm Flow
1. Process fixed rules first
2. Calculate percentage quotas using exact arithmetic
3. Apply Hare-Niemeyer rounding (allocate remainder to largest fractional parts)
4. **STRICT INVARIANT VERIFICATION** - Sum must equal net amount exactly

### 5.3 Financial Ledger Service
**File:** `server/payments/ledgerService.ts`

**Accounts:**
- `CUSTOMER_FUNDS` - Payment inflows
- `GATEWAY_FEES` - Fee deductions
- `PLATFORM_REVENUE` - 10% platform share
- `BENEFICIARY_PAYABLE` - 85% author share
- `RESERVE` - 5% reserve fund
- `REFUND_LIABILITY` - Pending refunds
- `PAYOUT_CLEARING` - Settlement transfers

---

## 6. Key Test Suites

### 6.1 Kashier Integration Tests
**File:** `tests/unit/kashierGatewayV3.test.ts`

**Verified Scenarios:**
- Test credentials initialization
- Payment session creation with RAW Secret Key auth
- HMAC signature verification
- Cross-account merchant ID protection
- Key rotation support

### 6.2 Webhook Route Integration Tests
**File:** `tests/integration/webhookRouteV31.test.ts`

**Verified Scenarios:**
1. `orderStatus=SUCCESS + reconciliation=OK` → invoice paid, freeze order splits
2. `SUCCESS + reconciliation=NA` → marked as pending reconciliation
3. POST → 200, GET → 405 Method Not Allowed
4. Duplicate webhook caught by DB unique constraint
5. Reconcile mismatch (`FAILED`) → payment activation blocked (fail-closed)
6. Split engine failure → fail-closed blocking

### 6.3 Multi-Leg Checkout Integration
**File:** `tests/unit/multiLegCheckoutIntegration.test.ts`

**Verified:**
- Partial payment handling
- Multi-leg settlement
- Entitlement gating
- Idempotency enforcement

### 6.4 Gateway Fee Net Accounting
**File:** `tests/unit/gatewayFeeNet.test.ts`

**Verified:**
- §6.3 posting matrix compliance
- Net amount calculation: N = G - F
- Split allocation verification

---

## 7. Security Controls

### 7.1 Webhook Authentication
| Gateway | Method | Header/Param |
|---------|--------|--------------|
| Kashier | HMAC-SHA256 | `X-Kashier-Signature` (sorted keys) |
| Fourthwall | HMAC-SHA256 | `X-Fourthwall-Hmac-SHA256` |
| Stripe | Signature | `stripe-signature` |
| Paymob | HMAC | `Paymob-Signature` |

### 7.2 Idempotency
- UUID-based keys for all gateway operations
- Atomic conditional updates with replay guards
- Database-level unique constraints

### 7.3 Credential Handling
- Multiple rotation keys supported
- Fail-closed validation (reject unknown keys)
- No hardcoded fallbacks

---

## 8. Database Schema

### 8.1 Core Tables
```sql
invoices
├── id (PK)
├── amount (major unit)
├── currency
├── tier_id
└── payment_status

payment_intents
├── id (PK)
├── invoice_id (FK)
├── attempt_number
├── is_current
├── status
└── persisted_fee_minor

payment_legs
├── id (PK)
├── invoice_id (FK)
├── gateway_name
├── provider_transaction_id
└── settlement_status

webhook_events
├── id (PK)
├── provider
├── provider_event_id (unique)
├── processed_at
└── status

financial_ledger
├── id (PK)
├── account
├── amount_minor
├── type (debit/credit)
└── reference_id
```

---

## 9. Findings Summary

### 9.1 Positive Findings
✅ **R6.1 Compliance:** Universal Evidence Panel design with DOM/Suppressed modes  
✅ **Webhook Security:** HMAC-SHA256 with timing-safe comparison implemented  
✅ **Idempotency:** UUID-based keys with atomic conditional updates  
✅ **Fail-Closed Design:** §6.3 financial settlement with strict invariants  
✅ **Multi-Gateway Support:** Kashier (EGP/USD), Fourthwall (USD), Stripe, InstaPay, PayPal, Paymob  
✅ **Currency Routing:** EGP via Kashier for EG, USD via Kashier/Fourthwall for GLOBAL  
✅ **Revenue Split:** Largest-Remainder (Hare-Niemeyer) method for 85/10/5 allocation  

### 9.2 Design Decisions (Documented)
- **No regional fallback** in gateway fee resolution (intentional design)
- **Mixed carts rejected** (merchandise + services in single session)
- **Guest checkout** uses claim tokens for deferred entitlement
- **Refund policy:** MERCHANT_ABSORBS gateway fees

---

## 10. Appendix: File Reference Map

### Core Implementation
| File | Lines | Purpose |
|------|-------|---------|
| `webhook.ts` | 547 | Dual-mode webhook handler |
| `fulfillmentService.ts` | 1156 | Canonical state path for verifications |
| `gatewayFee.ts` | 500 | Gateway fee resolution with precedence chain |
| `multiLegPaymentService.ts` | 521 | Multi-leg payment management |
| `splitEngine.ts` | 311 | Largest-Remainder revenue split algorithm |
| `ledgerService.ts` | ~400 | Financial journal double-entry system |

### Gateway Implementations
| File | Gateway | Lines |
|------|---------|-------|
| `gateways/KashierGateway.ts` | Kashier | ~400 |
| `gateways/FourthwallGateway.ts` | Fourthwall | ~350 |
| `gateways/StripeGateway.ts` | Stripe | - |
| `gateways/PaymobGateway.ts` | Paymob | - |
| `gateways/PayPalGateway.ts` | PayPal | - |

### Test Suites
| File | Purpose | Lines |
|------|---------|-------|
| `test.ts` (webapp tests) | UI component testing | various |
| `tests/unit/kashierGatewayV3.test.ts` | Kashier integration | - |
| `tests/unit/kashierVerification.test.ts` | Outcome resolution | - |
| `tests/integration/webhookRouteV31.test.ts` | v3.1 webhook tests | - |
| `tests/integration/reconciliationRunner.test.ts` | Reconciliation cron | - |
| `tests/unit/splitEngine.test.ts` | Revenue split algorithm | - |
| `tests/unit/gatewayFeeNet.test.ts` | §6.3 compliance | - |
| `tests/unit/fulfillmentFailClosed.test.ts` | Settlement fail-closed | - |

---

**Report Generated:** 2026-12-22  
**Audit Status:** COMPLETE - Ready for deliverables