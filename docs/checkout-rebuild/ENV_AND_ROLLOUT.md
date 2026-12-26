# Checkout Rebuild v1.4 — Environment Variables, Secret Handling & Rollout

## 1. Environment Variables (NO real keys in repository)

### Merchant Identity & Tax Gate (Required before Go-Live)
| Variable | Purpose | Default / Behavior if Missing |
|---|---|---|
| `MERCHANT_LEGAL_NAME` | Frozen onto `orders.legal_entity_snapshot` & PDF invoice | Empty → invoice lock fails closed |
| `MERCHANT_LEGAL_ADDRESS` | Frozen onto `orders.legal_entity_snapshot` & PDF invoice | Empty → invoice lock fails closed |
| `MERCHANT_TAX_REGISTERED` | `true` \| `false` — merchant tax registration status | Unset → **fail closed**, no payment session |
| `MERCHANT_TAX_REG_NUMBER` | Required when `MERCHANT_TAX_REGISTERED=true` | Unset while registered → **fail closed** |
| `MERCHANT_TAX_BASIS` | `inclusive` \| `exclusive` — declared price basis | Unset → **fail closed** (`«الضرائب غير مهيأة لهذا الطلب»`) |
| `TAX_RULES_JSON` | Optional emergency/staging JSON override for effective-dated rules when DB not seeded | Prefer DB `tax_rules` table in production |

### Tokens & Signing Secrets (Server-Only)
| Variable | Purpose |
|---|---|
| `CHECKOUT_TOKEN_SECRET` | HMAC-SHA256 secret for save-cart tokens, invoice summary links, and one-time download URLs (falls back to `QUOTE_TOKEN_SECRET`, never exposed to client) |
| `QUOTE_TOKEN_SECRET` | Existing signed quote token secret |
| `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only DB admin key (never `NEXT_PUBLIC_*`) |

### Gateways (Server-Only)
| Variable | Purpose |
|---|---|
| `KASHIER_EGYPT_MERCHANT_ID` / `KASHIER_EGYPT_PAYMENT_API_KEY` / `KASHIER_EGYPT_API_KEY` | Existing Kashier Egypt credentials |
| `KASHIER_COACHING_PAYMENT_URL` | Approved USD link (`PL-4876162508FIH,live` — 349.99 USD) |
| `KASHIER_CONSULTATION_PAYMENT_URL` | Approved USD link (`PL-487616250911F,live` — 30.00 USD) |
| `KASHIER_SERVICE_LINKS_VERIFIED` | `true` once server-side callback verification is confirmed |
| `FOURTHWALL_WEBHOOK_SECRET` | Verified HMAC webhook secret for Fourthwall |
| `FOURTHWALL_MERCHANT_OF_RECORD_TAX` | `true` \| `false` — confirm in Fourthwall admin before go-live |

### Digital Fulfillment Email (`foryoutalk@gmail.com`)
| Variable | Purpose |
|---|---|
| `SMTP_HOST` | Default `smtp.gmail.com` |
| `SMTP_PORT` | Default `587` |
| `SMTP_USER` | Default `foryoutalk@gmail.com` |
| `GMAIL_APP_PASSWORD` / `SMTP_PASS` | Secret App Password (NEVER in code/logs/repo) |
| `SMTP_FROM_ADDRESS` | Optional verified Google Workspace sender (e.g. `noreply@mrxsteroid.com`) if Gmail daily limits or spam placement trigger migration |
| `SMTP_REPLY_TO` | Defaults to `foryoutalk@gmail.com` |
| `DOWNLOAD_TOKEN_TTL_HOURS` | Default `24` (single-use: `max_downloads = 1`) |
| `EMAIL_MAX_RETRIES` | Default `4` (exponential backoff, then dead-letter alert) |

> **Deliverability Truth**: For `@gmail.com`, Gmail signs messages with `gmail.com`'s own DKIM/SPF and publishes DMARC — you **cannot** add DNS records for `gmail.com`. Monitor daily sending quota (500/day standard Gmail) and inbox/spam placement. If spam placement or quota limits occur, migrate sending to verified custom-domain Google Workspace (`SMTP_FROM_ADDRESS=noreply@mrxsteroid.com`) with `Reply-To: foryoutalk@gmail.com`. Whichever identity actually sent the message is recorded on `orders.sender_identity` and `fulfillment_tokens.sender_identity`.

### Feature Flags & Velocity Thresholds
| Variable | Purpose | Default |
|---|---|---|
| `CHECKOUT_REBUILD_V14_ENABLED` | Master switch for rebuilt `/ar/checkout` | `true` |
| `CHECKOUT_REBUILD_SESSION_TTL_SECONDS` | Aligns quiet timer with Kashier session TTL | `1800` |
| `CHECKOUT_TRUST_SSL_CLAIMED` | Show SSL 256-bit badge only when verified in TLS prod | `true` |
| `CHECKOUT_TRUST_NO_CARD_STORAGE` | Show PCI SAQ-A badge (no card data stored) | `true` |
| `CHECKOUT_TRUST_KASHIER_LIVE` | Show Kashier badge | `true` |
| `CHECKOUT_TRUST_INSTAPAY_LIVE` | Show InstaPay badge | `true` |
| `FRAUD_MAX_ORDERS_PER_EMAIL_HOUR` | Velocity threshold by email | `3` |
| `FRAUD_MAX_ORDERS_PER_PHONE_HOUR` | Velocity threshold by phone | `3` |
| `FRAUD_MAX_ORDERS_PER_IP_HOUR` | Velocity threshold by IP | `6` |

## 2. Secret Handling Rules
- Never commit `.env`, `.env.local`, App Passwords, webhook secrets, or service-role keys.
- `CHECKOUT_TOKEN_SECRET`, `GMAIL_APP_PASSWORD`, `SUPABASE_SERVICE_ROLE_KEY`, and all gateway secrets are server-only.
- Only SHA-256 hashes of download tokens, save-cart tokens, and guest resume tokens are stored in Postgres.

## 3. Rollout Plan (Canary → Full)
1. **Pre-flight (Day 0)**:
   - Apply additive migration `20261226000001_checkout_rebuild_v14.sql` in staging.
   - Owner supplies tax registration status, `MERCHANT_TAX_REG_NUMBER` (if registered), `MERCHANT_TAX_BASIS`, `MERCHANT_LEGAL_NAME`, `MERCHANT_LEGAL_ADDRESS`, and seeds verified `tax_rules` rows.
   - Verify in Fourthwall Admin: (a) whether Fourthwall is Merchant of Record for tax, and (b) whether Fourthwall sends its own receipt/fulfillment email so ours is labeled as official activation notice without duplicate download links.
   - Run Gmail deliverability test from `foryoutalk@gmail.com` to Gmail / Outlook / iCloud (check Inbox vs Spam).
2. **Canary (10% traffic / internal QA, 48 hours)**:
   - Enable `CHECKOUT_REBUILD_V14_ENABLED=true` for internal QA + canary cohort on `/ar/checkout`.
   - Execute 1 real small-amount EGP Kashier payment, 1 InstaPay proof upload, 1 GLOBAL Fourthwall + Kashier split order, and 1 single-use download.
3. **Ramp (50% → 100%)**:
   - Monitor dashboards every 6 hours for 48 hours before full cutover.
   - Confirm zero unresolved `amount_mismatch` audit rows and zero duplicate fulfillment emails.

## 4. Monitoring Dashboards & Alert Thresholds
| Metric | Formula / Source | Alert Threshold |
|---|---|---|
| Payment Success Rate | `PAID / PAYMENT_PENDING` (excluding buyer-abandoned expired) | `< 92%` over 1h |
| Minor-Unit Mismatch Rate | `audit_log(action='checkout.amount_mismatch') / lock_attempts` | `> 0` (page immediately) |
| Tax Fail-Closed Rate | `tax_unconfigured_errors / quote_attempts` | `> 0.5%` |
| Duplicate Webhook Rate | `webhook_events(status='duplicate') / total_webhooks` | Info / spike `> 20%` |
| Fulfillment Email Dead-Letter | `fulfillment_tokens(email_status='dead_letter')` | `> 0` |
| Support Contacts per 100 Orders | Tickets tagged checkout / InstaPay / download | `> 5` per 100 orders |
