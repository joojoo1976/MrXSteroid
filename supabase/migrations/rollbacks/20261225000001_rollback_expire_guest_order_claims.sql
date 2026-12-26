-- ═══════════════════════════════════════════════════════════════════════════
-- ROLLBACK: 20261225000001_expire_guest_order_claims.sql
-- DESCRIPTION: Revert ONLY the claims recorded in _migration_20261225000001_affected_ids
-- SAFETY: Strictly prevents reverting pre-existing 'expired' claims or touching
--         'redeemed'/'revoked' claims.
-- ═══════════════════════════════════════════════════════════════════════════

BEGIN;

-- ──────────────────────────────────────────────────────────────────────────────
-- 1. Check if the audit table exists and contains affected IDs
-- ──────────────────────────────────────────────────────────────────────────────
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT FROM pg_tables
        WHERE schemaname = 'public'
          AND tablename = '_migration_20261225000001_affected_ids'
    ) THEN
        RAISE EXCEPTION 'Rollback aborted: audit table public._migration_20261225000001_affected_ids does not exist. Cannot safely identify affected rows without guessing.';
    END IF;
END $$;

-- ──────────────────────────────────────────────────────────────────────────────
-- 2. Perform rollback ONLY for IDs present in the audit table
--    Guarantees that pre-existing expired, redeemed, or revoked records are untouched.
-- ──────────────────────────────────────────────────────────────────────────────
WITH reverted AS (
    UPDATE public.guest_order_claims
    SET status = 'pending',
        updated_at = NOW()
    WHERE id IN (SELECT claim_id FROM public._migration_20261225000001_affected_ids)
      AND status = 'expired'
    RETURNING id, invoice_id, email, status
)
SELECT
    r.id AS reverted_claim_id,
    r.invoice_id,
    r.email,
    r.status AS restored_status
FROM reverted r;

-- ──────────────────────────────────────────────────────────────────────────────
-- 3. Clean up the audit table after successful rollback
-- ──────────────────────────────────────────────────────────────────────────────
DROP TABLE IF EXISTS public._migration_20261225000001_affected_ids;

-- ──────────────────────────────────────────────────────────────────────────────
-- 4. Verification Check: Confirm no recorded IDs remain in expired status
-- ──────────────────────────────────────────────────────────────────────────────
SELECT
    COUNT(*) AS un-reverted_count
FROM public.guest_order_claims
WHERE status = 'expired'
  AND id IN (
      SELECT claim_id FROM public._migration_20261225000001_affected_ids 2>/dev/null
  );

COMMIT;
