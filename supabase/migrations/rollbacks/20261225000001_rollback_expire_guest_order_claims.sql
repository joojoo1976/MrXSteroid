-- ═══════════════════════════════════════════════════════════════════════════
-- ROLLBACK: 20261225000001_expire_guest_order_claims.sql
-- Description: Revert ONLY the claims expired by this migration
-- CRITICAL: This rollback MUST NOT revert claims that were expired BEFORE
--           the migration ran. See "Affected IDs" section below.
-- ═══════════════════════════════════════════════════════════════════════════

-- ──────────────────────────────────────────────────────────────────────────────
-- SAFETY: This rollback does NOT auto-revert all expired claims.
--         It requires explicit IDs captured during the migration run.
-- ──────────────────────────────────────────────────────────────────────────────

-- Step 1: Capture affected IDs BEFORE migration (run this BEFORE applying migration)
-- Save the result to a file or variable:
--
-- SELECT id FROM public.guest_order_claims
-- WHERE status = 'pending' AND expires_at < NOW()
-- ORDER BY expires_at ASC;
--
-- These IDs are the ONLY records that this rollback may revert.

-- Step 2: After migration, verify the affected IDs were captured and stored.
-- The migration's UPDATE ... RETURNING id, invoice_id, email returns these IDs.
-- Store them in a temporary table or external file before proceeding.

-- Step 3: ROLLBACK — only revert the captured IDs
-- Replace <AFFECTED_ID_1>, <AFFECTED_ID_2>, ... with the captured IDs.
-- Example:
-- UPDATE public.guest_order_claims
-- SET status = 'pending',
--     updated_at = NOW()
-- WHERE id IN ('<AFFECTED_ID_1>', '<AFFECTED_ID_2>', ...)
--   AND status = 'expired'
--   AND expires_at < NOW()
-- RETURNING id, invoice_id, email;

-- ──────────────────────────────────────────────────────────────────────────────
-- SAFETY VERIFICATION: These must ALL be true after rollback
-- ──────────────────────────────────────────────────────────────────────────────

-- 1. No redeemed claim was touched:
-- SELECT COUNT(*) FROM public.guest_order_claims
-- WHERE status = 'redeemed' AND redeemed_at IS NOT NULL;
-- (Must match pre-migration count)

-- 2. No revoked claim was touched:
-- SELECT COUNT(*) FROM public.guest_order_claims
-- WHERE status = 'revoked';
-- (Must match pre-migration count)

-- 3. Only the captured IDs were reverted:
-- SELECT COUNT(*) FROM public.guest_order_claims
-- WHERE id IN (<AFFECTED_IDS>) AND status = 'pending';
-- (Must equal the number of captured IDs)

-- 4. Claims that were expired BEFORE migration remain expired:
-- SELECT COUNT(*) FROM public.guest_order_claims
-- WHERE status = 'expired'
--   AND id NOT IN (<AFFECTED_IDS>);
-- (Must match pre-migration count of pre-existing expired claims)

-- ──────────────────────────────────────────────────────────────────────────────
-- ALTERNATIVE: If the migration captured IDs in an audit table, use:
-- ──────────────────────────────────────────────────────────────────────────────
--
-- CREATE TABLE IF NOT EXISTS public._migration_20261225000001_affected_ids (
--     claim_id uuid PRIMARY KEY,
--     captured_at timestamptz NOT NULL DEFAULT now()
-- );
--
-- -- During migration, insert affected IDs:
-- INSERT INTO public._migration_20261225000001_affected_ids (claim_id)
-- SELECT id FROM public.guest_order_claims
-- WHERE status = 'pending' AND expires_at < NOW();
--
-- -- Rollback using the audit table:
-- UPDATE public.guest_order_claims
-- SET status = 'pending',
--     updated_at = NOW()
-- WHERE id IN (SELECT claim_id FROM public._migration_20261225000001_affected_ids)
--   AND status = 'expired'
--   AND expires_at < NOW()
-- RETURNING id, invoice_id, email;
--
-- -- Clean up audit table after successful rollback:
-- DROP TABLE IF EXISTS public._migration_20261225000001_affected_ids;
