-- ═══════════════════════════════════════════════════════════════════════════
-- MIGRATION: 20261225000001_expire_guest_order_claims.sql
-- DESCRIPTION: Close expired guest order claims by marking them as 'expired'
--              ATOMIC AUDIT: Records updated IDs into _migration_20261225000001_affected_ids
--              for exact, safe rollback.
-- ═══════════════════════════════════════════════════════════════════════════

BEGIN;

-- ──────────────────────────────────────────────────────────────────────────────
-- 1. Create audit table for exact rollback tracking (idempotent)
-- ──────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public._migration_20261225000001_affected_ids (
    claim_id uuid PRIMARY KEY,
    captured_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public._migration_20261225000001_affected_ids IS
    'Audit table recording exact guest_order_claims IDs modified by migration 20261225000001. Required for safe rollback.';

-- ──────────────────────────────────────────────────────────────────────────────
-- 2. Atomically update expired pending claims AND record their IDs
-- ──────────────────────────────────────────────────────────────────────────────
WITH updated_claims AS (
    UPDATE public.guest_order_claims
    SET status = 'expired',
        updated_at = NOW()
    WHERE status = 'pending'
      AND expires_at < NOW()
    RETURNING id, invoice_id, email
),
recorded_ids AS (
    INSERT INTO public._migration_20261225000001_affected_ids (claim_id)
    SELECT id FROM updated_claims
    ON CONFLICT (claim_id) DO NOTHING
    RETURNING claim_id
)
SELECT
    uc.id AS claim_id,
    uc.invoice_id,
    uc.email,
    'expired' AS new_status
FROM updated_claims uc;

-- ──────────────────────────────────────────────────────────────────────────────
-- 3. Verification check
-- ──────────────────────────────────────────────────────────────────────────────
SELECT
    COUNT(*) as remaining_pending_expired
FROM public.guest_order_claims
WHERE status = 'pending' AND expires_at < NOW();

COMMIT;
