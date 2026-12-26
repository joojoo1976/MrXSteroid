# MRXSteroid — Complete Master Audit Prompt

**Phase 1 only: Full-platform discovery, verification, and reporting. No fixes.**  
**Prepared:** 21 December 2026  
**Revision:** 2.1 — integrated continuation/report-completeness rules, owner-confirmed payment routing, Kashier product mappings, invoice-total discrepancy, and full affiliate verification requirements  
**Primary domain:** https://mrxsteroid.com  
**Vercel deployment:** https://mrxsteroid-2.vercel.app

---

## Instructions to the developer

You are conducting the one and only comprehensive Phase 1 audit of the MrXSteroid platform. Read this entire document before starting. It replaces any shorter or fragmented audit instructions supplied earlier in this engagement.

If a Phase 1 report or partial findings already exist, treat them as existing audit work—not as a reason to restart from zero. Reuse every valid, evidence-backed result, re-check its relevance against the current repository/deployment state, identify the exact missing requirements by comparing the existing report with every section of this prompt, and complete only the missing or insufficiently evidenced areas. The final deliverable must be a fully revised, integrated primary report and complete supporting package—not merely a short addendum or a list of follow-up questions. Do not discard valid previous evidence, and do not call the report complete until the coverage matrix accounts for every requirement below.

The objective is to understand and audit the **whole product as one connected system**: every discovered page and route, frontend component, backend endpoint, database object, tool, payment flow, affiliate feature, visitor/guest subscription journey, account, integration, deployment, and operational process.

This is an evidence-led audit, not a redesign exercise and not an implementation task. **Do not change code, configuration, database state, Git history, Vercel settings, payment-provider settings, or production data.** Discover, trace, test safely, document, and stop.

The owner wants one complete report—not a sequence of partial reports and not separate audit phases for the database, affiliate program, payments, tools, or refactoring. All areas below belong to this same Phase 1 audit.

Write the explanatory report in clear Arabic, while preserving exact English identifiers, file paths, routes, table names, API names, package names, and code symbols. Diagrams and machine-readable inventories may use English identifiers.

---

# 1. Role, standard, and operating principles

Act as a Principal Full-Stack Engineer, Application Security Auditor, Database Architect, Payments and Subscription Systems Auditor, Affiliate Systems Auditor, QA Lead, Performance Engineer, Accessibility Reviewer, SEO Reviewer, and Technical Product Auditor.

Apply these principles throughout:

1. Understand the existing implementation before judging it.
2. Trace real execution paths. Do not report a vulnerability or bug from a pattern match alone.
3. Distinguish confirmed defects from suspicions, missing evidence, product questions, and improvement opportunities.
4. Preserve working behavior and existing architecture. Do not recommend rewriting working code for stylistic preference.
5. Identify both **Bugs** and **Refactoring opportunities**. Keep them as separate finding categories.
6. Prefer the smallest safe correction when suggesting a future fix, but do not implement it in this audit.
7. Do not change business rules, pricing, formulas, entitlements, commission rules, subscription terms, or user journeys.
8. Do not infer that something is secure because the frontend hides it or because a control exists in the UI.
9. Do not infer that a feature is operational merely because it has a visible button, badge, provider logo, or marketing claim.
10. Do not turn absent evidence into PASS, N/A, or a confirmed defect.
11. Do not claim 100% coverage unless every relevant area was actually inspected and evidenced. In the final report, distinguish `audit scope coverage` from `product operational health`, `security remediation`, `test/evidence maturity`, and `release acceptance`. A “100% audit complete” statement may describe only the measured audit scope if every required scope item is evidenced; it must never imply that all findings are fixed, every integration is operational, all Smart Tools have E3 evidence, or the platform is release-accepted. If any required area is partially verified, blocked, or not inspected, do not state 100% overall audit coverage.
12. Do not disclose secrets, personal data, payment data, customer records, or private tokens in the report.
13. Never run destructive, invasive, or financially consequential tests against production.
14. If access is unavailable, record the exact limitation and continue with the evidence that is available.
15. Do not ask the owner to answer questions that can be resolved by inspecting the existing code, database schema, migrations, configuration, tests, provider settings, logs, documentation, Git history, or prior implementation artifacts. Investigate first; ask the owner only about genuinely undocumented or conflicting business decisions.
16. Treat owner-supplied operational facts in this prompt as reference expectations to verify, not as proof of runtime behavior. Preserve them accurately and report mismatches explicitly.

## Existing project governance

Where the repository and work relate to the established MrXSteroid R6.1 program, preserve its original requirements and history, including the original R6.1 prompt and Tool 039 as the reference benchmark. Inspect relevant R6.1 documentation, tool registries, evidence contracts, execution pipelines, acceptance rules, and prior audit records where they are present.

Do not reinterpret historical acceptance criteria, alter denominators, downgrade blockers, turn owner approval into a technical PASS, or treat a local test as release acceptance. Do not change any tool ID, slug, execution contract, evidence rule, or release gate during this audit.

---

# 2. Scope and environments

Audit these public entry points:

- Production / primary domain: `https://mrxsteroid.com`
- Vercel deployment: `https://mrxsteroid-2.vercel.app`

Determine, using evidence:

- Which deployment is production, preview, staging, or another environment.
- Whether both domains map to the same repository and project.
- Their actual deployed commit/build identifiers, where available.
- Whether they run the same code and environment configuration.
- Redirects, canonical host, locale routing, cookie scope, and domain configuration.
- Whether any important page or feature behaves differently between them.
- Which Vercel project settings and deployment metadata can be inspected by the authorized account.

Do not assume the two domains are equivalent because their homepages look alike.

If you have authorized Vercel access, inspect configuration **read-only**. You may inspect environment-variable names, scopes, and whether required variables appear configured, but never print or export secret values. Do not edit variables, domains, build settings, deployment settings, or project permissions. If Vercel account access is unavailable, say so explicitly; do not pretend that public access to a `vercel.app` URL is access to the Vercel control panel.

Treat the application as internet-facing unless repository and deployment evidence establish otherwise.

---

# 3. Repository discovery and preservation

Before auditing, record:

- Repository path and name.
- Current branch and HEAD commit.
- Remote names and relevant upstream relationship, without changing them.
- `git status` and a count/list of pre-existing modified, staged, and untracked files.
- Whether there are pre-existing changes that must be preserved.
- Current deployed commit, where verifiable.

Read the README, package manifest, lockfile, language/framework configuration, build configuration, deployment files, environment templates, CI workflows, and application entry points before making architectural claims.

Inspect relevant documentation, architecture notes, database migrations, generated types, tests, registries, payment contracts, and R6.1 records.

Identify:

- Languages, framework, framework version, package manager, and lockfile.
- Frontend and backend architecture.
- Database, authentication, storage, caching, queue, email, analytics, AI, and payment providers.
- Build, test, lint, type-check, format, and security-scan commands.
- Existing unit, integration, end-to-end, contract, and regression tests and what they cover.
- External services and all important trust boundaries.

Skip generated, vendored, cache, dependency, and build-output directories unless a specific issue requires inspecting their configuration or outputs. State exactly which directories were inspected and skipped. If the repository is too large for exhaustive inspection, prioritize authentication, authorization, user input, database access, payments, subscriptions, affiliate attribution/commissions, file delivery, external calls, and administrative functions, and disclose the coverage gap.

**Do not create a branch, stage files, edit files, install packages, update lockfiles, run formatters that write files, apply migrations, or commit anything.** This is a read-only audit.

---

# 4. Complete website, route, and user-journey discovery

Do not audit only the homepage or only the routes listed below. Discover the actual complete route inventory from the application router, filesystem routes, navigation configuration, middleware, sitemap, internal links, API registrations, server actions, and route manifests.

Include:

- Public routes.
- Localized routes (Arabic and English).
- Authenticated routes.
- Admin and staff routes.
- Affiliate/representative routes.
- Guest and visitor routes.
- Checkout, payment return, receipt, order, and download routes.
- Premium and locked-content routes.
- API routes, webhooks, callbacks, cron routes, and server actions.
- Dynamic and parameterized routes.
- Legacy routes and redirects.

For every discovered page or route, record:

- Exact path and route pattern.
- Purpose and user type.
- Public, guest, authenticated, admin, affiliate, or role-restricted access.
- Locale and RTL/LTR behavior.
- Main components and forms.
- API endpoints/server actions invoked.
- Database tables, views, RPCs, functions, and storage buckets used.
- External services used.
- Sensitive data involved.
- Main success, error, empty, and loading states.
- Whether the route was inspected in source and/or tested at runtime.

Build a route-to-feature-to-data map. Do not infer a database relationship from a similar name; trace actual imports, calls, queries, mutations, and service execution paths.

Inspect the full user journeys, not just isolated screens. At minimum trace:

1. First-time visitor → browse → guest subscription/lead capture, if available → account creation or continued guest state.
2. Visitor → product selection → guest checkout → payment → confirmation → receipt → entitlement/content delivery.
3. Visitor → registration/login → profile → purchase → order history → downloads.
4. Visitor/customer → affiliate referral link → attribution → purchase → commission eligibility.
5. Affiliate → dashboard → referral reporting → commission status → payout/request, if implemented.
6. Customer → subscription purchase/activation → renewal → upgrade/downgrade → cancellation/expiry, where implemented.
7. Customer → premium/locked content → access check → expiry/refund/revocation.
8. User → each Smart Tool → input → calculation/API → result → save/export/share, where implemented.
9. User → contact/support → ticket/email/WhatsApp handling.
10. Admin/staff → operational dashboards → order/payment/receipt/refund/affiliate/subscription management, where implemented.

Never bypass authentication, purchase requirements, role restrictions, or paywalls to inspect private content. Use approved test accounts or sandbox fixtures only when explicitly authorized. Otherwise record the route as not verified and identify what access is needed.

---

# 5. Full product and feature inventory

Discover and audit every feature found in the application and repository. The following are investigation targets, not an assertion that all are currently implemented:

## 5.1 Main website and content

Inspect homepage, header, navigation, footer, branding, hero sections, calls to action, about/author pages, plans/pricing, blog/scientific articles, search, topic categories, sitemap, FAQs, help/support, contact, careers/opportunities, legal pages, and all linked content.

Verify every link, button, CTA, form, card, download, tab, modal, and visible interaction has the intended working destination and permission behavior.

## 5.2 Smart Tools and calculators

Discover the complete tool catalog from actual registries, IDs, slugs, routes, feature flags, and execution pipelines. Explicitly investigate visible tools such as Macro Calculator, Body Fat Calculator, Interactive Injection Map, Half-Life Simulator, Smart Lab Reference, Genetic Potential Calculator, Cycle Calendar Exporter, and all additional registered tools found in the codebase.

For each tool inspect:

- UI inputs, defaults, required fields, validation, units, ranges, and boundary values.
- Calculation logic, transformations, precision, rounding, date/time handling, and unit conversion.
- Client/server trust boundary and manipulation resistance.
- API calls, database access, caching, and external sources.
- Result states, explanation, evidence/citations, disclaimers, exports, print/download, save/share, and access restrictions.
- Error, loading, empty, timeout, and malformed-response behavior.
- Arabic/English, RTL/LTR, mobile/tablet/desktop, and accessibility.
- Existing unit/regression/contract tests and missing critical coverage.

Do not invent or silently change scientific or clinical formulas. Distinguish a software implementation bug from a scientific assumption that requires a qualified source or owner/clinical review. Do not introduce individualized drug dosing, steroid-cycle, injection, or PCT instructions as part of this software audit. Preserve health warnings and distinguish educational estimates from diagnosis or individualized medical advice.

Where scientific accuracy is in scope, record the formula/source actually used and whether a reliable, relevant reference supports it. Do not mark a formula correct merely because it is documented in code. Reconcile the complete Smart Tools count across routes, registries, IDs/slugs, feature flags, and execution pipelines. If the platform is described as having 150+ tools, verify the actual count and list missing, duplicate, orphaned, hidden, disabled, or inaccessible tools. For every tool, report its actual test/evidence tier (including E2/E3 where the R6.1 evidence framework applies), applicable acceptance status, and exact remaining gap. Do not present the number of visible tools as the complete catalog.

## 5.3 Book and digital products

Audit all language editions, book previews, PDF/EPUB/audio assets, product identifiers, purchase-to-download entitlement, locked chapters, file delivery, storage, signed URLs, expiration, and unauthorized access possibilities.

Check that the purchased product and selected language match the delivered file and entitlement. Trace the order/invoice/payment record to the entitlement and file.

## 5.4 Premium content and Elite Schedules

Audit product/subscription entitlement, locked content, frontend and server-side gating, direct URL access, APIs, storage links, cache behavior, purchase ownership, expiration, cancellation, refunds, and access revocation.

A hidden UI element is not proof of protected data. Verify enforcement at the server/database/storage boundary.

## 5.5 Quizzes, rewards, and challenges

Audit readiness quizzes, daily challenges, scoring, attempts, answer validation, daily rotation, timezone boundaries, reward qualification, promo-code creation, coupon redemption, abuse controls, replay, concurrent submissions, and persistence. Do not alter scoring or reward rules.

## 5.6 Search, blog, and content intelligence

Audit actual search implementation, content indexing, query handling, categories, ranking, pagination, updates/refresh schedules, SEO metadata, duplicate content, internal links, content provenance, and performance. Verify advertised refresh frequencies or “live” claims against actual schedulers and code.

## 5.7 Contact and support

Trace forms and channels, validation, spam controls, ticket creation, email/WhatsApp delivery, attachments, notifications, storage, staff access, retention, and user-visible status. Inspect abuse, injection, rate limiting, and unauthorized access risks.

## 5.8 AI and external intelligence features

Discover all AI endpoints, prompts, providers, data sent to models, request limits, content filters, error/fallback handling, cost controls, and secret boundaries. Determine whether any AI feature can invoke tools, access user data, alter orders, issue refunds, or trigger actions. Treat user content and retrieved content as untrusted input. Do not assume the presence or absence of a chatbot; verify the actual repo, deployed pages, integrations, and configuration.

---

# 6. Affiliate / Referral Program — mandatory full audit

The affiliate system is a first-class business subsystem and must not be omitted or postponed. The owner confirms that this system was previously designed and implemented as a complete business workflow with the developer/assistant. Therefore, do not treat it as a new feature request, do not ask the owner to restate its known implementation, and do not limit this audit to a schema inventory. Inspect the existing implementation end-to-end and determine which parts actually work, partially work, are disabled, are broken, or are not verifiable.

**Owner-provided commission tier reference (must be checked against implementation):** Bronze = 25%, Silver = 35%, Gold = 45%. Treat these percentages as owner-provided reference rules, not proof that every code path currently applies them correctly. Verify the configured values, tier assignment, qualification/upgrade/downgrade criteria, calculation basis, currency handling, rounding, product eligibility, and state transitions. Do not change or reinterpret the percentages. If current code/configuration differs, report the exact discrepancy and affected flows. Do not invent qualification thresholds, attribution windows, cookie duration, recurring commission rules, payout thresholds, or other commercial terms; recover them from existing code, database, configuration, tests, docs, and relevant project history. Only list a question for the owner when the rule cannot be established from those sources or the sources conflict.

Discover the real implementation even if its route names, tables, or terminology differ from the examples below. If no affiliate implementation is found, document the searches performed and report it as “not found in inspected scope,” not as a presumed feature.

**Required functional verification:** For every major lifecycle step below, classify it as `WORKING / VERIFIED`, `IMPLEMENTED BUT NOT VERIFIED`, `PARTIALLY WORKING`, `BROKEN`, `DISABLED / NOT ACTIVE`, `NOT IMPLEMENTED`, or `BLOCKED`. Support the classification with traced code paths, test results, runtime evidence from an authorized non-production environment, or read-only production configuration evidence. A table or endpoint existing does not prove the business flow works. Use synthetic/test identities and sandbox or mocked payment events only; do not create real referrals, customer orders, commissions, or payouts in production.

Trace the complete affiliate lifecycle:

1. Affiliate application, invitation, approval, rejection, suspension, and activation.
2. Affiliate identity, role, profile, dashboard, and permissions.
3. Referral links, codes, campaign IDs, QR codes, landing pages, and attribution parameters.
4. Click capture, visitor/session identity, cookies, local/session storage, URL parameters, device/browser handling, and attribution persistence.
5. Attribution window, first-touch/last-touch or other priority rules, overwrite behavior, self-referral restrictions, and cross-device limitations.
6. Guest/anonymous visitor attribution before account creation and after later registration/login.
7. Attribution carried into guest checkout and purchase, including the behavior when the visitor changes device, locale, or domain.
8. Order-to-affiliate association and the trusted server-side source of attribution.
9. Commission rules: fixed/percentage, product-specific, currency, minimum threshold, eligibility, exclusions, tiers, recurring commissions, and rule versioning—only as actually implemented.
10. Commission calculation, rounding, duplicate prevention, pending/approved/rejected/paid/reversed states, and audit trail.
11. Refunds, cancellations, chargebacks, partial refunds, failed payments, duplicate webhooks, and commission reversal/reconciliation.
12. Payout requests, minimum payout, payment details, verification, admin approval, payout execution, payout status, and financial records—where implemented.
13. Coupon/referral-code interaction, attribution conflicts, coupon stacking, quiz rewards, campaign offers, and abuse prevention.
14. Affiliate fraud risks: self-referral, click stuffing, cookie stuffing, fake accounts, bot traffic, repeated orders, stolen codes, attribution manipulation, and collusion.
15. Affiliate privacy and consent, retention, data minimization, disclosure, and any tracking/cookie requirements.
16. Affiliate reporting accuracy, dashboard totals, export, timezone, currency conversion, and consistency with canonical orders/payments.
17. Affiliate access isolation: one affiliate must not access another affiliate’s referrals, customers, commissions, payout information, or private reports.
18. Admin/staff permissions and approval controls for affiliate changes and payouts.

Trace every affiliate flow across frontend → endpoint/server action → service → database/RPC/trigger → payment/order event → commission ledger → affiliate dashboard/payout. Identify the actual source of truth for attribution and commission state.

Do not ask the owner questions whose answers can be obtained by tracing the already-built system. First search the application, database migrations/schema, config and feature flags, test suites, admin/affiliate UI, Git history, project documentation, and prior implementation records. Report unknowns only after documenting those searches. Where original approved business rules are not recoverable or sources conflict, show both observed behavior and the unresolved decision instead of guessing.

Produce an **Affiliate Lifecycle Diagram**, **Affiliate Page/API/Database Map**, **Commission State Transition Table**, **Affiliate Permissions Matrix**, and **Affiliate Functional Verification Matrix**. The verification matrix must test or trace Bronze/Silver/Gold assignment and commission rates (25%/35%/45%), referral capture, visitor-to-account attribution continuity, eligible purchase calculation, duplicate/replayed events, renewals where supported, cancellation/refund/chargeback reversals, pending-to-approved-to-paid transitions, payout authorization, and affiliate-to-affiliate data isolation. Flag any point where attribution is client-trusted, commission can be altered by the browser, payout can be self-approved, or a refund/chargeback fails to reverse/reconcile commission.

Do not invent commission percentages, attribution windows, cookie duration, or payout rules. Record unknown business rules as owner questions.

---

# 7. Visitor / Guest Subscription and Pre-Account Journey — mandatory full audit

The “visitor subscription” journey must be explicitly investigated. Do not confuse it with an ordinary logged-in customer subscription, and do not assume it means only a newsletter. Discover exactly what the platform offers to a visitor before account creation.

Search the full UI, routes, forms, API endpoints, database, payment providers, email integrations, feature flags, and copy for all visitor/guest subscription concepts, including (where present):

- Newsletter or email updates subscription.
- Guest/visitor membership or plan selection.
- Anonymous or guest checkout.
- Guest purchase with later account creation.
- Free visitor registration or lead capture.
- Subscription to content, alerts, challenges, or updates.
- Trial or introductory access.
- Visitor-to-customer conversion.
- Resume tokens, guest tokens, magic links, or claim/account-linking flows.
- Guest entitlements and access before/after registration.

For each actual visitor subscription flow, trace:

1. Entry point, page, CTA, and visitor-facing terms.
2. Required fields, validation, consent, communication preferences, and locale.
3. Whether an account is created immediately, later, or not at all.
4. How the anonymous visitor is represented and securely identified.
5. How subscriptions, leads, guest orders, and entitlements are stored.
6. Confirmation email/SMS/WhatsApp and verification process.
7. Duplicate subscription handling and unsubscribe/cancellation.
8. Upgrade from free visitor to paid customer, if available.
9. Linking a guest purchase/subscription to a newly created account.
10. Ownership proof and prevention of one person claiming another visitor’s order or subscription.
11. Guest token entropy, expiry, scope, replay protection, storage, and leakage in URLs/logs/referrers.
12. Renewal, expiration, cancellation, refund, payment failure, and access revocation, where relevant.
13. Affiliate attribution preservation through visitor subscription, later registration, and eventual purchase.
14. Data privacy, consent evidence, retention, deletion, export, and communication preferences.
15. Rate limiting, bot/spam abuse, email enumeration, duplicate identities, and account takeover risk.
16. Correct user-facing state on both domains and in Arabic/English.

Separately audit the normal authenticated subscription lifecycle where implemented: plans, pricing, trial, activation, renewal, upgrades, downgrades, proration, cancellation, expiry, failed renewal, grace period, refund, entitlement, and access revocation.

Produce a **Visitor/Guest Subscription Journey Diagram**, **Guest-to-Account Linking Map**, **Subscription State Transition Table**, and **Visitor/Customer Permissions Matrix**.

If the business meaning of “visitor subscription” or its rules cannot be determined from code and product copy, do not guess. Document the observed implementation and list the exact owner decisions needed. Do not silently convert a guest flow into a registered-account-only flow.

---

# 8. Database architecture and application integration — whole-platform requirement

Database review is part of this same full audit, not a later task. Inspect the complete database architecture and trace its integration with every relevant page, tool, endpoint, business process, and external integration.

Inventory all schemas and objects:

- Tables and columns.
- Primary/foreign keys.
- Unique, check, and exclusion constraints.
- Indexes.
- Views/materialized views.
- Enums/custom types.
- RLS policies and grants.
- Database roles.
- Functions, RPCs, stored procedures, and security-definer functions.
- Triggers.
- Sequences.
- Migrations and seed files.
- Generated database types.
- Storage buckets and object policies.
- Realtime publications/subscriptions.
- Scheduled jobs and queues where applicable.

For every important page, API, server action, service, tool, webhook, and admin action, map actual CRUD and query paths to database objects.

Analyze:

- Entity relationships and cardinality.
- Referential integrity and missing constraints.
- Orphaned, duplicate, stale, or conflicting records, using safe aggregate/metadata checks only.
- Incorrect nullable/default behavior.
- Cascade/restrict/set-null behavior.
- Multiple sources of truth for money, status, identity, subscription, entitlement, affiliate attribution, and commission.
- Transaction boundaries, atomicity, isolation, row locking, race conditions, idempotency, and retry behavior.
- Schema drift between migrations, generated types, application assumptions, and actual production schema where read-only authorized metadata is available.
- Unused, obsolete, duplicate, or unreachable database objects.
- Query performance, indexes, joins, pagination, and N+1 patterns.

If Supabase is used, inspect actual Supabase Auth, PostgreSQL, RLS, grants, RPCs, Edge Functions, Storage, Realtime, and project configuration. Do not assume a migration file has been applied to production. Distinguish repository evidence from verified production schema evidence.

For sensitive tables, verify SELECT/INSERT/UPDATE/DELETE enforcement at the database boundary. Specifically trace users, profiles, orders, invoices, payments, payment intents, receipts, refunds, subscriptions, entitlements, affiliates, referrals, clicks, commissions, payouts, coupons/redemptions, support tickets, and any health-related data where those objects exist.

Deliver:

1. Database object inventory.
2. ERD in Mermaid or another text-based diagram format.
3. Page-to-table / page-to-RPC mapping.
4. API/service-to-table mapping.
5. CRUD and permission matrix.
6. Critical data-flow diagrams.
7. Migration consistency report.
8. RLS and grants report.
9. Data-integrity and performance findings.
10. Unused/obsolete object inventory.

Never query or export customer records for this audit. Prefer schema metadata, code tracing, aggregate counts, and approved synthetic fixtures. Never change production data, schema, policies, grants, functions, triggers, or storage configuration.

---

# 9. Security audit — highest technical priority

Inspect reachable code paths, not just suspicious strings. Cover at least:

- Hardcoded secrets and credentials in current files, templates, build outputs, and Git history.
- Client-exposed environment variables and secret leakage.
- Authentication, session, MFA/OTP, password recovery, account enumeration, brute force, and rate limiting.
- Authorization, role escalation, IDOR/BOLA, cross-user access, admin and affiliate/staff boundaries.
- SQL/PostgREST filter injection, SQL injection, command injection, path traversal, SSRF, open redirects, and unsafe deserialization.
- XSS, HTML/email template injection, DOM injection, `document.write`, unsafe markdown rendering, and untrusted HTML.
- CSRF and origin protections where relevant.
- CORS, CSP, HSTS, TLS verification, security headers, cookie settings, and caching of private responses.
- Sensitive data in logs, URLs, browser storage, analytics, error responses, email, and third-party requests.
- File upload/download validation, MIME and magic-byte verification, size limits, malware/content risks, storage access, signed URLs, and ownership.
- Webhook authentication, signature verification, timestamp tolerance, replay protection, idempotency, and event ordering.
- Public diagnostics, debug routes, cron endpoints, edge functions, and development bypasses.
- Email/SMS/WhatsApp abuse and public relay endpoints.
- AI prompt injection and data exfiltration risks where AI features exist.
- Backup/recovery and operational security evidence.

For every secret found, report only the variable/key name, location, exposure history, and rotation requirement—never the value. Check Git history to establish whether committed secrets were exposed previously. A deletion from HEAD does not undo exposure; identify rotation as an owner-operated action where needed.

Do not actively exploit production, enumerate real accounts, retrieve private user records, send messages, upload test files, trigger payment calls, or perform destructive proof-of-concept attacks. Use static tracing, safe non-mutating checks, approved test accounts, local fixtures, and authorized sandbox environments.

---

# 10. Payments, checkout, orders, refunds, and financial integrity

Trace each actual payment provider and the complete lifecycle. Do not infer provider support from a logo, a name in UI copy, an SDK dependency, or the mere existence of an API route.

## 10.1 Owner-provided payment routing and product reference — mandatory validation target

The following is the owner's current operational/business description. Treat it as the reference expectation to validate against the current source code, production routing/configuration (read-only), provider configuration (read-only where authorized), product catalog, checkout behavior, invoices, and test evidence. It is not proof that the implementation currently works correctly.

### Expected geographic and provider routing

- **Customers inside Egypt:** checkout is expected to offer/use **Kashier or InstaPay**, with amounts denominated in **EGP**.
- **Customers outside Egypt:** **Fourthwall** is the general international payment route, denominated in **USD** where applicable. Fourthwall is not the local Egypt payment route.
- **Two specific international USD products/services only:** Kashier is also used for the two specific service/payment-page mappings below. Do not generalize Kashier as the standard provider for all international products.
- A previous report named **Paymob** and **Stripe**. The owner has clarified that these should not be represented as the current active production routes merely because they appear in code or an earlier report. Determine and classify each as production-active, configured but disabled, code-only/legacy, sandbox-only, or not found. Do not claim either Paymob or Stripe is active without current evidence.

### Kashier product/payment-page mapping supplied by the owner

**Mapping A — VIP 1-on-1 coaching**

- Kashier payment page name: `Mr. X-Steroid | VIP 1-on-1 Anabolic Cycle Coaching (1 Full Cycle)`.
- Website integration/product label: `Add 1-on-1 online coaching`.
- Kashier payment page: `https://checkouts.kashier.io/ar/paymentLinkPage?ppLink=PL-4876162508FIH,live`.
- Expected amount: **349.99 USD**.
- The owner identifies this service as appearing in these package contexts: `Smart Professional+`, `Tactical Bundle+`, and `Digital Protocol`.

**Mapping B — consultation and assessment**

- Kashier payment page name: `Custom Consultation & Assessment Session — Mr. X-Steroid`.
- Website integration/product label: `Custom Consultation & Assessment Session - Prior to Our Cycle Approval`.
- Longer website wording supplied for placement/identification: `Custom Consultation & Assessment Session — Mr. X-Steroid Prior to Our Approval for Supervising Your Anabolic Cycle`.
- Kashier payment page: `https://checkouts.kashier.io/ar/paymentLinkPage?ppLink=PL-487616250911F,live`.
- Expected amount: **30.00 USD**.
- The owner identifies this service as appearing in `Smart Pro`, `Tactical Package`, and `Digital Protocol`; the owner noted repeated occurrences in the package descriptions. Inspect the actual catalog and bundle composition to determine whether this is one purchasable add-on, multiple distinct inclusions, or duplicated presentation. Do not double-count it or silently normalize names.

Do not alter these names, mappings, prices, or links during Phase 1. Verify whether production code uses these exact mappings and whether the displayed website products, package composition, server-side price catalog, invoice line items, and Kashier payment configuration agree. If source/configuration contains a different name or value, record the exact difference.

### Critical owner-reported invoice/payment amount discrepancy

The owner reports that when an invoice is composed on the website from multiple products/items, the amount presented by the external payment provider does not appear to reflect the **full invoice total**; instead, the provider appears to show the value of one product. The owner's intended outcome is that the provider receives/collects the correct **aggregate amount for the complete website invoice**, subject to the actual provider's supported checkout model and the approved product pricing rules.

Treat this as a high-priority **reported issue requiring independent reproduction/verification**, not as a confirmed code defect. Trace the complete calculation and transmission path:

1. Website cart and package composition → selected products/add-ons/quantities.
2. Server-side catalog/price source → discounts/coupons/taxes/fees, if any.
3. Quote and invoice line items → subtotal, total, and currency.
4. Provider selection and checkout/session/payment-link creation.
5. Exact amount and currency sent to the provider (including any static Payment Link behavior).
6. Amount/currency returned by provider, webhook, or transaction API.
7. Final amount verified and persisted against the canonical invoice/order.

Use safe mocks, unit/integration tests, local fixtures, or an explicitly authorized sandbox. **Never complete or initiate a live purchase using either live Kashier Payment Link above.** If the live provider dashboard can be inspected, do so read-only. Do not send a real charge, refund, or payout.

Create a scenario matrix for (a) one standalone product, (b) two or more invoice items, (c) bundles containing the two services above, (d) discount/coupon, (e) quantity changes, (f) EGP local checkout, and (g) USD international checkout. For each, compare website amount/currency, invoice amount/currency, provider request/session/link amount/currency, provider-confirmed amount/currency, and final paid invoice amount/currency. State whether the gateway supports dynamic aggregate amounts or whether a fixed Payment Link is inherently limited to a preconfigured item amount. Do not assume a fixed link can collect arbitrary invoice totals.

## 10.2 Provider inventory and lifecycle audit

Discover actual local and international methods from code/configuration and authorized provider settings. Investigate the owner-confirmed routes above first, then identify any additional integrations only where evidence proves they exist. Potential legacy or code-only integrations may include Paymob, Stripe, SpaceRemit, or other providers; label them accurately rather than treating this list as active support.

Audit:

- Product catalog and authoritative server pricing.
- Currency, region, language, quantities, add-ons, consultation/coaching options, tax/shipping where applicable.
- Coupon and promotion validation, eligibility, limits, expiry, usage counts, concurrency, and currency behavior.
- Quote and invoice creation, invoice ownership, checkout session, payment initiation, return/callback, webhook, reconciliation, and final confirmation.
- Amount/currency/reference/customer/order matching.
- Signature validation, constant-time comparison where relevant, replay protection, idempotency, retries, event ordering, and duplicate events.
- State transitions for pending, paid, failed, cancelled, refunded, disputed, and expired states as actually implemented.
- Partial/full refunds, chargebacks, cancellation, and their effects on entitlements and affiliate commissions.
- Receipt upload, review, approval, and secure storage.
- Guest checkout, resume tokens, customer account linking, and order claiming.
- Delivery of purchased book/files/content only after canonical verified payment.
- Payment provider errors, timeout, delayed confirmation, and reconciliation jobs.
- Logs and exposure of financial/personal information.
- Provider-side webhook/event configuration and whether events are actually emitted automatically at transaction time, delivered to the correct production endpoint, authenticated, acknowledged, retried, and reconciled. Distinguish event generation, delivery attempt, successful delivery, and application processing; they are not the same thing.
- Kashier webhook lifecycle specifically: identify the configured event/notification mechanism, callback URL, signature/authentication method, event payload fields, delivery timing, retry policy, timeout/acknowledgement rules, duplicate event behavior, and how the application handles out-of-order or missing events. Verify via current integration code, tests/logs, and authorized read-only provider configuration. Do not assume “instant automatic webhook” without evidence.
- For every provider, verify the full state lifecycle for successful, pending, failed, expired, cancelled, refunded, partially refunded, disputed/chargeback, and delayed transactions, but only where the provider supports those states.

Verify the canonical source of truth for order and payment status. Frontend success states are not proof of payment. Never trigger real payments or refunds. Use sandbox/test infrastructure only when authorized and confirm test mode before any non-mutating or sandbox operation.

For each provider and payment route, produce a state-transition table and clearly label capabilities as supported, implemented, configured, tested, unavailable, or unknown. A code webhook endpoint does not prove that the provider is configured to call it; a provider dashboard event setting does not prove that the application securely processes it.

---

# 11. Bugs, functional correctness, and reliability

Identify actual reproducible defects across the platform. Do not limit Bugs to security issues.

Include:

- Broken routes, links, buttons, navigation, redirects, and forms.
- Incorrect or missing state transitions.
- Incorrect calculations, units, rounding, dates, currencies, and locale handling.
- API request/response contract mismatches.
- Missing validation or inconsistent validation between client and server.
- Data not saved, loaded, updated, or displayed correctly.
- Stale or incorrect cache behavior.
- Race conditions, duplicate submissions, lost updates, and idempotency defects.
- Guest/account linking and entitlement defects.
- Affiliate attribution or commission defects.
- Subscription activation/renewal/cancellation/access defects.
- Payment/order/refund/receipt/download defects.
- Broken email/SMS/WhatsApp delivery.
- Error handling gaps, unhandled promises, timeouts, and retry defects.
- Arabic/English content, RTL/LTR, layout, and formatting defects.
- Responsive and accessibility defects that block real tasks.

For each Bug, show a verified path to reproduction or the exact traced code path and explain impact. Mark as Confirmed only when the code path or runtime behavior is established. Otherwise mark Suspected or Needs Runtime Verification.

---

# 12. Refactoring, maintainability, and technical debt

Refactoring is a required audit category, but no refactoring may be performed during Phase 1.

Identify only evidence-based opportunities with a real correctness, maintenance, security, testing, or performance benefit. Consider:

- Duplicated business logic that can drift (especially pricing, payment state, authentication, authorization, affiliate attribution, commissions, subscriptions, and tool calculations).
- Duplicated validation or inconsistent schemas.
- Multiple competing sources of truth.
- Overly coupled modules or circular dependencies that cause real change risk.
- Excessive responsibility in long functions/components/services.
- Dead code, unreachable branches, unused imports/variables, stale feature flags, obsolete routes, and abandoned implementations.
- Legacy code paths that conflict with canonical implementations.
- Inconsistent error handling and response contracts.
- Unclear ownership of state or duplicated client/server logic.
- Testability problems caused by tightly coupled external calls.
- Misleading naming or comments that demonstrably obscure behavior.

Do not recommend extracting a helper just because two snippets look similar. Do not propose a broad architecture redesign without concrete evidence. Do not label stylistic preference as technical debt.

For each Refactoring opportunity, provide:

- ID and exact files/locations.
- Current behavior and why the design creates real risk/cost.
- Specific scope of the refactor.
- Expected benefit.
- Whether behavior should remain identical.
- Regression risk and tests required.
- Whether the work can be done incrementally.

Separate “safe behavior-preserving refactor” from “architecture/business-logic change requiring a separate decision.”

---

# 13. Dependencies and software supply chain

Identify the actual package manager and run its appropriate read-only vulnerability audit, such as `npm audit`, `pnpm audit`, `yarn audit`, `pip-audit`, or equivalent.

Where network access is available, inspect outdated dependencies without installing or changing them. Report:

- Package and installed version.
- Latest compatible version found and check date.
- Vulnerability/advisory and severity.
- Dependency path (direct/transitive).
- Production or development impact.
- Available patch/minor fix.
- Whether a major upgrade is required and likely migration risks.
- Lockfile and package-manager consistency.

Do not install, upgrade, remove, or rewrite dependencies or lockfiles in Phase 1. If registry/network access is unavailable, state that limitation and do not invent latest versions.

---

# 14. Performance, scalability, and infrastructure

Inspect real execution paths and available measurements for:

- Initial load, route navigation, hydration, and client bundle size.
- Image/font/media delivery and caching.
- Excessive client-side JavaScript and unnecessary re-renders.
- Slow API/database requests.
- N+1 queries, unbounded lists, missing pagination, and inefficient joins.
- Cache strategy, invalidation, private-data cache leakage, and CDN behavior.
- Serverless cold starts, function duration, memory/time limits, and request size.
- External API latency, retries, backoff, circuit-breaking/fallback, and rate limits.
- Scheduled jobs, queues, webhooks, and duplicate execution.
- Database indexes and connection/resource constraints.
- Large files, PDF generation, downloads, and storage bandwidth.
- Observability, structured logs, alerting, error tracking, and operational visibility.
- Backup, restore, disaster recovery, and point-in-time recovery evidence.

Do not claim a performance problem solely from code appearance where measurement is feasible. Distinguish measured issues from suspected risks and propose low-risk measurements where evidence is missing.

---

# 15. UI/UX, accessibility, responsive behavior, and bilingual quality

Inspect real pages at desktop, tablet, and mobile widths where runtime access permits.

Review:

- Layout consistency, typography, spacing, contrast, hierarchy, and visual overflow.
- Header/footer/navigation and all visible interactions.
- Forms, error text, validation, loading, empty, success, and failure states.
- Checkout and payment clarity and trust indicators.
- Premium/locked-content messaging and entitlement feedback.
- Tool input/result usability and chart/table readability.
- Keyboard navigation, focus states, labels, semantics, and screen-reader support.
- Color contrast, touch target sizing, reduced motion, and accessibility errors.
- Broken assets, layout shifts, clipping, and overlapping elements.

Preserve the existing MrXSteroid brand identity. Do not recommend a wholesale redesign unless clear, material usability failures justify it.

For Arabic and English, inspect:

- Translation completeness and consistency.
- RTL/LTR direction at page and component levels.
- Mixed-direction text and punctuation.
- Number, date, time, and currency formatting.
- Localized validation/errors/emails/documents.
- Language selection persistence and domain/path behavior.
- Checkout product edition and book-language mapping.
- Tables, charts, PDF, and print layouts in both languages.

Record actual page/viewport evidence for major UI findings.

---

# 16. SEO, legal, privacy, and content integrity

Discover and inspect all actual legal, informational, and commercial pages, potentially including About, Plans, Blog, Careers, Sitemap, Shipping, Returns/Exchanges, Refunds, Privacy, Terms, Cookies, Legal Disclaimer, Medical Disclaimer/High-Risk Warning, Contact, Support/Help, FAQ, Accessibility, GDPR, and CCPA pages. This list is not proof that every page exists.

Audit:

- Page titles/descriptions and metadata.
- Canonical URLs, redirects, robots rules, XML sitemap, hreflang, structured data, and indexing behavior.
- Duplicate/thin content and internal links.
- Cookie/tracking consent where applicable.
- Actual collection and sharing of personal/health/payment/affiliate tracking data.
- Retention, deletion, export, consent, and user rights workflows.
- Policy statements compared with actual product behavior.
- Security/compliance/availability claims compared with technical evidence.
- Scientific sources, citations, update dates, and medical disclaimer consistency.

Do not state that the platform is GDPR/CCPA/PCI compliant merely because a page or badge says so. Report implementation evidence and gaps; legal compliance conclusions require qualified review.

---

# 17. Testing and verification inventory

Discover existing tests and report what they genuinely cover:

- Unit tests.
- Integration tests.
- End-to-end tests.
- Contract/schema tests.
- Database/RLS tests.
- Payment/webhook tests.
- Affiliate attribution/commission tests.
- Visitor/guest subscription and account-linking tests.
- Tool calculation/regression tests.
- Localization/RTL tests.
- Accessibility/performance tests.

Identify high-risk paths with no meaningful coverage. Use existing tests and safe commands only. Do not modify tests, fixtures, or code. Do not create new frameworks or dependencies.

Potential checks include build, test, type-check, lint, dependency audit, route smoke tests, and static analysis, but use only commands actually supported by the project and safe in the current environment.

Never use production customer accounts or trigger real payment, refund, email, SMS, WhatsApp, affiliate payout, subscription renewal, or other irreversible side effects. Use authorized sandbox/test fixtures only. Record exact commands, exit codes, durations where useful, and relevant failure output. Do not say a command passed if it was not run.

---

# 18. Prior Security Audit — mandatory revalidation

The owner may provide a previous security audit report describing issues such as exposed credentials in Git history or configuration, IDOR, payment gateway verification, quantity validation, coupon abuse, OTP/account enumeration, XSS in email/PDF output, unsafe uploads, RLS/grant problems, PostgREST filter construction, public email endpoints, webhook validation, guest download authorization, and other payment/database issues.

Treat every previous report item as an **investigation lead, not as established current truth**. If a supplied historical report contains literal passwords, tokens, API keys, or other credential values, do not reproduce or forward those values in any output. Refer only to the secret name/type, location, exposure history, and required rotation. Ensure any copy shared with additional reviewers has the literal secret values redacted.

For every prior finding:

1. Locate the current implementation on the current HEAD.
2. Trace whether the path is reachable.
3. Determine whether it is fixed, still present, changed, not reproducible, or unverified.
4. Cite current file/line/object evidence.
5. Note whether the historical secret remains exposed and whether rotation is still required—without printing the secret.
6. Avoid duplicating a prior finding if it is already represented by a current finding; link the IDs.

Also search for new issues not listed in the previous report. Do not limit the audit to those known issues.

---

# 19. Finding classification and evidence standard

Assign each finding a unique ID with a category prefix:

- `S` — Security.
- `PAY` — Payments and financial integrity.
- `DB` — Database, data integrity, and access control.
- `AFF` — Affiliate/referral system.
- `SUB` — Visitor/guest and customer subscriptions.
- `BUG` — Functional/software bugs.
- `REF` — Refactoring and maintainability.
- `PERF` — Performance and scalability.
- `UX` — UI, UX, accessibility, and responsive behavior.
- `I18N` — Arabic/English and RTL/LTR.
- `SEO` — SEO and content integrity.
- `PRIV` — Privacy and data lifecycle.
- `TEST` — Test coverage and verification gaps.
- `OPS` — Deployment, infrastructure, observability, and recovery.
- `DEP` — Dependencies and supply chain.

Severity:

- **Critical:** exploitable now with severe compromise, credential exposure, material financial compromise, broad unauthorized access, or likely irreversible data loss.
- **High:** realistic exploit or serious user/business impact under plausible conditions.
- **Medium:** meaningful weakness, correctness issue, or reliability risk requiring conditions or causing bounded impact.
- **Low:** limited impact, hygiene, or minor usability/maintainability concern.
- **Informational:** observation or decision point with no established defect.

Confidence:

- **Confirmed:** actual code path/runtime behavior/database policy was traced and the issue is demonstrated or logically established.
- **Suspected:** risky path/pattern found but reachability, exploitability, or runtime behavior is not fully verified.
- **Needs runtime/production verification:** source suggests an issue, but required environment or runtime access was unavailable.

Every finding must include:

1. ID and concise title.
2. Category, severity, and confidence.
3. Affected route, user journey, API, component, file and line, table, function, policy, or deployment setting.
4. Evidence and traced execution/data path.
5. Expected versus actual behavior.
6. Impact on users, money, privacy, data, scientific integrity, reliability, or maintainability.
7. Conditions required to trigger or exploit it.
8. Recommended minimal correction or refactoring scope.
9. Whether the suggested correction changes user-visible or business behavior.
10. Regression risk (Low/Medium/High).
11. Tests or evidence needed to verify the future fix.
12. Dependencies and owner decisions.

Do not combine unrelated problems into one finding. Do not split one root cause into many artificial findings. Cross-link findings when they share a root cause.

Use separate sections/tables for confirmed findings, suspected findings, coverage gaps, refactoring opportunities, and owner decisions. Sort findings by severity and then practical priority.

---

# 20. Required single final audit package

Deliver one coherent audit package. Do not stop after a security-only report or ask the owner to send another prompt for databases, affiliate, guest subscriptions, bugs, or refactoring. If an earlier report already exists, update/reissue the full primary report so that all required sections are present in one integrated document; a separate addendum alone is not sufficient. Preserve prior report history as a separate archived draft if needed, but make the newly issued integrated report the single authoritative Phase 1 result. Do not restart already completed verified work from scratch; fill evidence and coverage gaps.

Create the following files in a clearly named audit output directory, without modifying application source:

1. `MRXSteroid-Full-Audit-Report.md` — primary human-readable report in Arabic, with detailed evidence and findings.
2. `MRXSteroid-Findings.csv` — one row per finding, with ID, category, severity, confidence, title, location, status, impact, suggested action, behavior change, and test requirement.
3. `MRXSteroid-Route-and-Feature-Inventory.csv` — every discovered page/route/feature and its access level, locale, APIs, data objects, and test status.
4. `MRXSteroid-Page-API-Database-Matrix.csv` — verified page → component → API/server action → service → database/storage mapping.
5. `MRXSteroid-Database-Inventory-and-Relationships.md` — database object inventory, ERD, CRUD/RLS matrix, and migration/schema consistency.
6. `MRXSteroid-Affiliate-and-Guest-Subscription-Flows.md` — complete affiliate lifecycle and visitor/guest subscription journey, data mapping, state transitions, access rules, and unresolved business questions.
7. `MRXSteroid-Payment-Routing-and-Reconciliation.md` — owner-reference versus actual routing for Egypt/international customers, Kashier product mappings, invoice-to-gateway amount scenario matrix, webhook verification, provider status, and refund/failure/pending lifecycle.
8. `MRXSteroid-Test-and-Dependency-Results.md` — actual commands, results, dependency audit, outdated packages, and verification limits.
9. `MRXSteroid-Coverage-and-Evidence-Register.md` — inspected/skipped directories, routes tested/not tested, unavailable environments, evidence references, and explicit limitations.

Include Mermaid diagrams where helpful:

- Overall platform/context diagram.
- Critical user journeys.
- Database ERD.
- Payment/order/entitlement flow.
- Affiliate attribution and commission flow.
- Visitor subscription → guest identity → account linking → entitlement flow.

All reports must avoid secret values and customer personal data. Store outputs outside production source paths or in an owner-approved audit folder. Do not add them to Git, stage them, or commit them unless separately requested.

---

# 21. Required report structure

The primary Markdown report must include, in this order:

1. Executive summary and overall audit status.
2. Scope, environments, deployment identity, and limitations.
3. Repository, stack, Git state, and architecture inventory.
4. Complete route/page/feature inventory summary.
5. Full user journeys and integration map.
6. Security findings.
7. Payments, checkout, orders, and refunds findings.
8. Database architecture, relationships, RLS, and data integrity findings.
9. Affiliate system findings and lifecycle analysis.
10. Visitor/guest subscription and normal subscription findings.
11. Smart Tools, calculation, and scientific integrity findings.
12. Book, premium content, download, and entitlement findings.
13. Functional Bugs.
14. Refactoring and technical-debt opportunities.
15. Performance and scalability findings.
16. UI/UX, responsive, accessibility, and bilingual findings.
17. SEO, privacy, legal, and content-integrity findings.
18. Dependencies and supply-chain findings.
19. Tests executed, test coverage, and verification gaps.
20. Vercel/deployment/operations and backup/recovery findings.
21. Payment routing and reconciliation against the owner's current reference requirements, including the two Kashier USD product mappings and invoice-total discrepancy scenarios.
22. Prior-audit finding revalidation matrix.
23. Full prompt-scope coverage and evidence matrix: every numbered section and required deliverable in this master prompt must have a status of `COMPLETED & VERIFIED`, `COMPLETED WITH FINDINGS`, `PARTIALLY VERIFIED`, `BLOCKED / INACCESSIBLE`, or `NOT INSPECTED`, with evidence and reason. Do not omit rows for inconvenient or blocked sections.
24. Top-priority recommendations (ranked, with reasons).
25. Owner decisions/questions—only decisions genuinely unrecoverable from code, database metadata, project docs, tests, Git history, provider configuration, or prior implementation records.
26. Explicit statement of what was not inspected or could not be verified.

At the end, provide a concise priority queue grouped into:

- Immediate security/financial/data risks.
- High-impact functional Bugs.
- Database and integration integrity.
- Affiliate and guest/subscription correctness.
- Safe behavior-preserving Refactoring.
- Performance, UX, accessibility, and SEO improvements.
- Longer-term architectural decisions.

Do not prescribe implementation order solely by file count or ease. Prioritize actual risk and dependencies.

---

# 22. Absolute stop condition — no implementation in Phase 1

After producing the complete audit package:

- Stop all work.
- Do not fix any finding.
- Do not perform refactoring.
- Do not update dependencies.
- Do not edit source, tests, configuration, migrations, database objects, RLS, Storage, or Vercel settings.
- Do not create a branch or commit.
- Do not push, merge, or deploy.
- Do not start a repair plan that executes changes.

Return the report files and summarize the highest-priority findings. Wait for the owner and independent reviewer to inspect the evidence and issue a separate written approval for Phase 2.

**Final principle:** Audit the entire MrXSteroid platform as one connected product—including its pages, code, databases, tools, payments, affiliate program, visitor/guest subscription, registered subscriptions, users, content, integrations, and deployments. Find and document real Security Issues, Bugs, and Refactoring Opportunities. Make no changes. Deliver the complete evidence-backed report, then stop.
