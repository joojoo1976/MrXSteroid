-- =============================================================================
-- MIGRATION: 20261226000001_checkout_rebuild_v14.sql
-- PURPOSE:   Checkout Rebuild v1.4 — Canonical minor-unit tax rules, immutable
--            order_tax_snapshots, parent/child split orders, order state machine
--            enforcement, single-use fulfillment_tokens, consent_log,
--            saved_carts, instapay_proofs, payment_attempts, and
--            exchange_rate_snapshot.
--
-- SAFETY:    Additive & idempotent ONLY. No DROP/RENAME on existing columns.
--            All new tables have RLS enabled (service_role only).
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. Tax category enum (strict vocabulary)
-- ─────────────────────────────────────────────────────────────────────────────
do $$ begin
    create type public.tax_category_enum as enum (
        'PHYSICAL_BOOK',
        'DIGITAL_PDF',
        'COACHING',
        'CONSULTATION',
        'SHIPPING',
        'OTHER'
    );
exception
    when duplicate_object then null;
end $$;

do $$ begin
    create type public.checkout_order_state as enum (
        'DRAFT',
        'LOCKED',
        'PAYMENT_PENDING',
        'PAID',
        'FULFILLED',
        'EXPIRED',
        'FAILED',
        'REFUNDED',
        'DISPUTED'
    );
exception
    when duplicate_object then null;
end $$;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. Effective-dated tax rules (NO flat 14% default; fail closed if missing)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.tax_rules (
    id                 uuid primary key default gen_random_uuid(),
    jurisdiction_key   text not null, -- e.g. 'EG:CAIRO', 'EG:*', 'GLOBAL:*'
    tax_category       public.tax_category_enum not null,
    rate_bps           integer not null check (rate_bps >= 0 and rate_bps < 10000),
    tax_basis          text not null check (tax_basis in ('inclusive', 'exclusive')),
    tax_exempt_reason  text, -- REQUIRED when rate_bps = 0
    effective_from     timestamptz not null,
    effective_to       timestamptz,
    legal_basis        text not null,
    source_note        text,
    active             boolean not null default true,
    created_at         timestamptz not null default now(),
    constraint tax_rules_zero_requires_reason check (
        rate_bps > 0 or (tax_exempt_reason is not null and btrim(tax_exempt_reason) <> '')
    ),
    constraint tax_rules_effective_window check (
        effective_to is null or effective_to > effective_from
    )
);

create index if not exists idx_tax_rules_lookup
    on public.tax_rules (jurisdiction_key, tax_category, effective_from desc)
    where active = true;

alter table public.tax_rules enable row level security;
revoke all on public.tax_rules from anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. Immutable order_tax_snapshots (locked once order leaves DRAFT)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.order_tax_snapshots (
    id                  uuid primary key default gen_random_uuid(),
    order_id            uuid not null references public.orders(id) on delete restrict,
    rule_id             uuid references public.tax_rules(id) on delete set null,
    jurisdiction_key    text not null,
    tax_category        public.tax_category_enum not null,
    tax_basis           text not null check (tax_basis in ('inclusive', 'exclusive')),
    rate_bps            integer not null check (rate_bps >= 0 and rate_bps < 10000),
    taxable_base_minor  bigint not null check (taxable_base_minor >= 0),
    tax_amount_minor    bigint not null check (tax_amount_minor >= 0),
    tax_exempt_reason   text,
    source              text not null default 'server_rule' check (source in ('server_rule', 'fourthwall_mor')),
    computed_at         timestamptz not null default now()
);

create index if not exists idx_order_tax_snapshots_order_id
    on public.order_tax_snapshots (order_id);

alter table public.order_tax_snapshots enable row level security;
revoke all on public.order_tax_snapshots from anon, authenticated;

create or replace function public.prevent_tax_snapshot_mutation()
returns trigger
language plpgsql
as $$
begin
    raise exception 'order_tax_snapshots rows are immutable after creation';
end;
$$;

drop trigger if exists trg_immutable_order_tax_snapshots on public.order_tax_snapshots;
create trigger trg_immutable_order_tax_snapshots
    before update or delete on public.order_tax_snapshots
    for each row execute function public.prevent_tax_snapshot_mutation();

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. Additive columns on orders (parent/child split + minor-unit totals + state)
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.orders
    add column if not exists parent_order_ref       text,
    add column if not exists child_ref              text,
    add column if not exists checkout_state         public.checkout_order_state,
    add column if not exists legal_entity_snapshot  jsonb,
    add column if not exists tax_basis              text check (tax_basis is null or tax_basis in ('inclusive', 'exclusive')),
    add column if not exists subtotal_minor         bigint check (subtotal_minor is null or subtotal_minor >= 0),
    add column if not exists shipping_minor         bigint check (shipping_minor is null or shipping_minor >= 0),
    add column if not exists discount_minor         bigint check (discount_minor is null or discount_minor >= 0),
    add column if not exists tax_total_minor        bigint check (tax_total_minor is null or tax_total_minor >= 0),
    add column if not exists total_minor            bigint check (total_minor is null or total_minor >= 0),
    add column if not exists session_expires_at     timestamptz,
    add column if not exists sender_identity        text;

create index if not exists idx_orders_parent_order_ref
    on public.orders (parent_order_ref)
    where parent_order_ref is not null;

create unique index if not exists idx_orders_child_ref_unique
    on public.orders (child_ref)
    where child_ref is not null;

-- Enforce valid state transitions once checkout_state is populated
create or replace function public.enforce_order_checkout_state_transition()
returns trigger
language plpgsql
as $$
begin
    if old.checkout_state is null or new.checkout_state is null or old.checkout_state = new.checkout_state then
        return new;
    end if;

    if (
        (old.checkout_state = 'DRAFT' and new.checkout_state in ('LOCKED', 'EXPIRED', 'FAILED')) or
        (old.checkout_state = 'LOCKED' and new.checkout_state in ('PAYMENT_PENDING', 'EXPIRED', 'FAILED')) or
        (old.checkout_state = 'PAYMENT_PENDING' and new.checkout_state in ('PAID', 'EXPIRED', 'FAILED', 'DISPUTED')) or
        (old.checkout_state = 'PAID' and new.checkout_state in ('FULFILLED', 'REFUNDED', 'DISPUTED')) or
        (old.checkout_state = 'FULFILLED' and new.checkout_state in ('REFUNDED', 'DISPUTED')) or
        (old.checkout_state = 'DISPUTED' and new.checkout_state in ('PAID', 'REFUNDED'))
    ) then
        return new;
    end if;

    raise exception 'Invalid checkout_state transition: % -> %', old.checkout_state, new.checkout_state;
end;
$$;

drop trigger if exists trg_enforce_order_checkout_state on public.orders;
create trigger trg_enforce_order_checkout_state
    before update of checkout_state on public.orders
    for each row execute function public.enforce_order_checkout_state_transition();

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. Additive tax fields on invoice_lines (minor units + basis points)
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.invoice_lines
    add column if not exists tax_category        public.tax_category_enum,
    add column if not exists tax_rate_bps        integer check (tax_rate_bps is null or (tax_rate_bps >= 0 and tax_rate_bps < 10000)),
    add column if not exists taxable_base_minor  bigint check (taxable_base_minor is null or taxable_base_minor >= 0),
    add column if not exists tax_amount_minor    bigint check (tax_amount_minor is null or tax_amount_minor >= 0),
    add column if not exists tax_exempt_reason   text;

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. payment_attempts (idempotent attempt log per gateway call)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.payment_attempts (
    id                 uuid primary key default gen_random_uuid(),
    idempotency_key    text not null unique,
    order_id           uuid references public.orders(id) on delete set null,
    parent_order_ref   text,
    child_ref          text,
    gateway            text not null check (gateway in ('kashier', 'fourthwall', 'instapay')),
    amount_minor       bigint not null check (amount_minor > 0),
    currency           text not null check (currency in ('EGP', 'USD')),
    status             text not null default 'initiated' check (status in ('initiated', 'pending', 'succeeded', 'failed', 'expired')),
    gateway_session_id text,
    error_code         text,
    created_at         timestamptz not null default now(),
    updated_at         timestamptz not null default now()
);

create index if not exists idx_payment_attempts_order on public.payment_attempts (order_id);
alter table public.payment_attempts enable row level security;
revoke all on public.payment_attempts from anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. fulfillment_tokens (single-use signed download tokens + email retry state)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.fulfillment_tokens (
    id                     uuid primary key default gen_random_uuid(),
    order_id               uuid references public.orders(id) on delete set null,
    parent_order_ref       text not null,
    child_ref              text not null,
    token_hash             text not null unique,
    email                  text not null,
    file_name              text not null,
    storage_path           text not null,
    max_downloads          integer not null default 1 check (max_downloads = 1),
    download_count         integer not null default 0 check (download_count >= 0 and download_count <= 1),
    downloaded_ip          text,
    downloaded_user_agent  text,
    downloaded_at          timestamptz,
    expires_at             timestamptz not null,
    revoked_at             timestamptz,
    revoke_reason          text,
    sender_identity        text not null default 'foryoutalk@gmail.com',
    fourthwall_receipt_ref text,
    email_status           text not null default 'pending' check (email_status in ('pending', 'sent', 'retrying', 'dead_letter', 'skipped_dedup')),
    retry_count            integer not null default 0,
    next_retry_at          timestamptz,
    last_error             text,
    created_at             timestamptz not null default now()
);

create unique index if not exists idx_fulfillment_tokens_child_unique
    on public.fulfillment_tokens (child_ref, file_name);

alter table public.fulfillment_tokens enable row level security;
revoke all on public.fulfillment_tokens from anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. consent_log (append-only legal & digital-delivery consent log)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.consent_log (
    id               uuid primary key default gen_random_uuid(),
    order_id         uuid references public.orders(id) on delete set null,
    parent_order_ref text,
    email            text not null,
    consent_type     text not null check (consent_type in ('digital_delivery_waiver', 'terms_and_refund_policy')),
    wording_version  text not null,
    accepted_at      timestamptz not null default now(),
    ip_address       text,
    user_agent       text
);

create index if not exists idx_consent_log_order on public.consent_log (parent_order_ref);
alter table public.consent_log enable row level security;
revoke all on public.consent_log from anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 9. exchange_rate_snapshot (locked FX rates for saved carts / display only)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.exchange_rate_snapshot (
    id           uuid primary key default gen_random_uuid(),
    base_currency text not null default 'USD',
    quote_currency text not null default 'EGP',
    rate_micros  bigint not null check (rate_micros > 0), -- integer scaled by 1,000,000
    source       text not null,
    captured_at  timestamptz not null default now()
);

alter table public.exchange_rate_snapshot enable row level security;
revoke all on public.exchange_rate_snapshot from anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 10. saved_carts (short-lived signed cart restoration with FX snapshot)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.saved_carts (
    id              uuid primary key default gen_random_uuid(),
    token_hash      text not null unique,
    cart_payload    jsonb not null,
    fx_snapshot_id  uuid references public.exchange_rate_snapshot(id) on delete set null,
    expires_at      timestamptz not null,
    restored_count  integer not null default 0,
    created_at      timestamptz not null default now()
);

alter table public.saved_carts enable row level security;
revoke all on public.saved_carts from anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 11. instapay_proofs (buyer proof reference/upload attached to order tracking)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.instapay_proofs (
    id                uuid primary key default gen_random_uuid(),
    parent_order_ref  text not null,
    child_ref         text,
    reference_code    text not null,
    receipt_path      text,
    mime_type         text,
    size_bytes        integer,
    status            text not null default 'submitted' check (status in ('submitted', 'verified', 'rejected')),
    submitted_ip      text,
    submitted_at      timestamptz not null default now()
);

create index if not exists idx_instapay_proofs_parent on public.instapay_proofs (parent_order_ref);
alter table public.instapay_proofs enable row level security;
revoke all on public.instapay_proofs from anon, authenticated;
