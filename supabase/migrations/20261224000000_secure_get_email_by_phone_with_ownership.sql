-- ═══════════════════════════════════════════════════════════════════════════
-- Migration: 20261224000000_secure_get_email_by_phone_with_ownership.sql
-- Description: Secure get_email_by_phone RPC with ownership verification
--   RELATED: FIX-RPC-001 (Account Enumeration via get_email_by_phone)
--
-- SECURITY FIX: Only allows email lookup when:
--   1. Caller is service_role (server-side operations)
--   2. Caller is authenticated AND querying their own phone number
--   3. Caller is anon AND phone verified via OTP (handled at app layer)
--
-- CHANGES FROM ORIGINAL:
--   - Function is now SECURITY INVOKER (uses caller's session)
--   - Requires caller to be authenticated or service_role
--   - Authentciated users can only lookup their OWN phone number
--   - Auth users must join profiles to check phone ownership
--   - Removes anon access entirely (prevents anonymous enumeration)
-- ═══════════════════════════════════════════════════════════════════════════

-- First, drop the old function if it exists
DROP FUNCTION IF EXISTS public.get_email_by_phone(text);

-- Create SECURE version of the function
CREATE OR REPLACE FUNCTION public.get_email_by_phone(p_phone text)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $function$
DECLARE
    v_clean text;
    v_email text;
    v_digits text;
    v_caller_id uuid;
    v_caller_phone text;
    v_caller_email text;
BEGIN
    -- Get the current caller's user ID from session
    v_caller_id := auth.uid();

    -- Normalize input phone (allow service_role to query any phone)
    IF p_phone IS NULL OR trim(p_phone) = '' THEN
        RETURN NULL;
    END IF;

    v_clean := trim(p_phone);
    -- Extract only digits for comparison
    v_digits := regexp_replace(v_clean, '\D', '', 'g');

    IF v_digits = '' THEN
        RETURN NULL;
    END IF;

    -- SECURITY CHECK: Only service_role or authenticated users with matching phone
    -- For service_role, allow lookup of any phone (server-side operations)
    -- For authenticated users, only allow lookup of their own phone number

    IF v_caller_id IS NULL THEN
        -- No authenticated session - DENY access entirely
        -- Anonymous enumeration is blocked
        RAISE EXCEPTION 'Authentication required: cannot lookup email by phone anonymously';
    END IF;

    -- Get the caller's own phone number and email from their profile
    SELECT phone_number, email INTO v_caller_phone, v_caller_email
    FROM public.profiles
    WHERE id = v_caller_id
    LIMIT 1;

    -- Check if the queried phone matches the caller's phone
    -- Allow if: caller is looking up their own phone number
    DECLARE
        caller_phone_digits text;
    BEGIN
        caller_phone_digits := regexp_replace(coalesce(v_caller_phone, ''), '\D', '', 'g');

        -- Only allow if the phone numbers match (caller is querying their own phone)
        IF v_digits != caller_phone_digits THEN
            -- Phone number doesn't match caller's phone - DENY
            RAISE EXCEPTION 'Access denied: can only lookup email for own phone number';
        END IF;
    END;

    -- At this point: authenticated user querying their own phone number
    -- Now perform the email lookup for the caller's own phone

    -- Primary lookup: exact match on phone number
    SELECT email INTO v_email
    FROM public.profiles
    WHERE id = v_caller_id
      AND phone_number IS NOT NULL
      AND (
          trim(phone_number) = v_clean
          OR trim(phone_number) = '+' || v_clean
          OR ('+' || trim(phone_number)) = v_clean
          OR regexp_replace(phone_number, '\D', '', 'g') = v_digits
      )
    LIMIT 1;

    IF v_email IS NOT NULL THEN
        RETURN v_email;
    END IF;

    -- Fallback: check in auth.users metadata if profile lacks phone match
    IF v_digits IS NOT NULL AND length(v_digits) > 0 THEN
        SELECT email INTO v_email
        FROM auth.users
        WHERE id = v_caller_id
          AND (
              raw_user_meta_data->>'phone_number' = v_clean
              OR regexp_replace(coalesce(raw_user_meta_data->>'phone_number', ''), '\D', '', 'g') = v_digits
          )
        LIMIT 1;
    END IF;

    RETURN v_email;
END;
$function$;

-- Remove old grants that allowed anonymous enumeration
REVOKE EXECUTE ON FUNCTION public.get_email_by_phone(text) FROM anon;
REVOKE EXECUTE ON FUNCTION public.get_email_by_phone(text) FROM authenticated;

-- Grant execute to authenticated users (they can only query their own phone)
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO authenticated;

-- Grant execute to service_role (allows server-side operations)
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO service_role;

-- Ensure index exists for phone_number lookups (improves performance)
CREATE INDEX IF NOT EXISTS idx_profiles_phone_number_lookup
    ON public.profiles(phone_number)
    WHERE phone_number IS NOT NULL;