-- ═══════════════════════════════════════════════════════════════════════════
-- Migration: 20261223140000_revoke_anon_execute_get_email_by_phone.sql
-- Description: Revoke EXECUTE on get_email_by_phone from anon to prevent
--   account enumeration attacks. The function allows email lookup by phone
--   number, which should only be accessible to authenticated users and
--   service_role (for server-side operations).
--   Related: FIX-RPC-001 (Account Enumeration via get_email_by_phone)
-- ═══════════════════════════════════════════════════════════════════════════

-- Revoke anon access - prevents unauthenticated email enumeration by phone
REVOKE EXECUTE ON FUNCTION public.get_email_by_phone(text) FROM anon;

-- Keep authenticated and service_role access for legitimate use cases
-- (authenticated users for login flows, service_role for server-side operations)
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO authenticated, service_role;

-- Optional: Add rate limiting via RLS policy or pg_cron job for additional protection
-- This could be enhanced with a rate-limiting wrapper function if needed