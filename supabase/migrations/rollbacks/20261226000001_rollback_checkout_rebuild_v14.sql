-- Rollback for 20261226000001_checkout_rebuild_v14.sql
-- Only run if no live production records depend on these tables/columns.

drop trigger if exists trg_enforce_order_checkout_state on public.orders;
drop function if exists public.enforce_order_checkout_state_transition();
drop trigger if exists trg_immutable_order_tax_snapshots on public.order_tax_snapshots;
drop function if exists public.prevent_tax_snapshot_mutation();

drop table if exists public.instapay_proofs;
drop table if exists public.saved_carts;
drop table if exists public.exchange_rate_snapshot;
drop table if exists public.consent_log;
drop table if exists public.fulfillment_tokens;
drop table if exists public.payment_attempts;
drop table if exists public.order_tax_snapshots;
drop table if exists public.tax_rules;

alter table public.invoice_lines
    drop column if exists tax_category,
    drop column if exists tax_rate_bps,
    drop column if exists taxable_base_minor,
    drop column if exists tax_amount_minor,
    drop column if exists tax_exempt_reason;

drop index if exists public.idx_orders_child_ref_unique;
drop index if exists public.idx_orders_parent_order_ref;

alter table public.orders
    drop column if exists parent_order_ref,
    drop column if exists child_ref,
    drop column if exists checkout_state,
    drop column if exists legal_entity_snapshot,
    drop column if exists tax_basis,
    drop column if exists subtotal_minor,
    drop column if exists shipping_minor,
    drop column if exists discount_minor,
    drop column if exists tax_total_minor,
    drop column if exists total_minor,
    drop column if exists session_expires_at,
    drop column if exists sender_identity;

drop type if exists public.checkout_order_state;
drop type if exists public.tax_category_enum;
