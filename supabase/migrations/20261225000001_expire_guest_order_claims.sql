-- ═══════════════════════════════════════════════════════════════════════════
-- MIGRATION: 20261225000001_expire_guest_order_claims.sql
-- DESCRIPTION: Close expired guest order claims by marking them as 'expired'
-- 
-- STATUS: NOT EXECUTED - Requires owner DB access to:
--   1. Review pending claims that have expired
--   2. Verify no successful redemptions
--   3. Apply expiration update
--
-- SAFETY: This migration is SAFE TO RUN MULTIPLE TIMES (idempotent)
-- ═══════════════════════════════════════════════════════════════════════════

-- ──────────────────────────────────────────────────────────────────────────────
-- VERIFY: Find expired-but-still-pending claims
-- ──────────────────────────────────────────────────────────────────────────────
SELECT 
    id,
    invoice_id,
    email,
    status,
    expires_at,
    created_at
FROM public.guest_order_claims
WHERE status = 'pending' AND expires_at < NOW()
ORDER BY expires_at ASC;

-- ──────────────────────────────────────────────────────────────────────────────
-- CORRECTION: Mark expired claims as 'expired'
-- Only run AFTER verifying no successful redemptions
-- ──────────────────────────────────────────────────────────────────────────────
UPDATE public.guest_order_claims
SET status = 'expired',
    updated_at = NOW()
WHERE status = 'pending' 
  AND expires_at < NOW()
RETURNING id, invoice_id, email;

-- ──────────────────────────────────────────────────────────────────────────────
-- ADD TRIGGER: Auto-expire claims on insert (future-proof)
-- ──────────────────────────────────────────────────────────────────────────────
-- Optional: Add automatic expiration check via trigger
-- CREATE OR REPLACE FUNCTION public.expire_guest_claims_fn()
-- RETURNS trigger AS $$
-- BEGIN
--     IF NEW.status = 'pending' AND NEW.expires_at < NOW() THEN
--         NEW.status = 'expired';
--     END IF;
--     RETURN NEW;
-- END;
-- $$ LANGUAGE plpgsql;

-- ──────────────────────────────────────────────────────────────────────────────
-- VERIFICATION: Ensure no pending expired claims remain
-- ──────────────────────────────────────────────────────────────────────────────
SELECT 
    COUNT(*) as remaining_pending_expired
FROM public.guest_order_claims
WHERE status = 'pending' AND expires_at < NOW();
