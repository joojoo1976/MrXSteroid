-- ═══════════════════════════════════════════════════════════════════════════
-- ROLLBACK: 20261224000000_secure_get_email_by_phone_with_ownership.sql
-- Description: Revert secure get_email_by_phone RPC to original state
-- ═══════════════════════════════════════════════════════════════════════════

-- 1. Drop the secure version
DROP FUNCTION IF EXISTS public.get_email_by_phone(text);

-- 2. Revoke grants that were added
REVOKE EXECUTE ON FUNCTION public.get_email_by_phone(text) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.get_email_by_phone(text) FROM service_role;

-- 3. Recreate original function (SECURITY DEFINER, anon-accessible)
-- WARNING: This re-opens the account enumeration vulnerability — only use if
-- the original behavior is explicitly required and an alternative fix is in place.
CREATE OR REPLACE FUNCTION public.get_email_by_phone(p_phone text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
    v_clean text;
    v_email text;
    v_digits text;
BEGIN
    IF p_phone IS NULL OR trim(p_phone) = '' THEN
        RETURN NULL;
    END IF;
    v_clean := trim(p_phone);
    v_digits := regexp_replace(v_clean, '\D', '', 'g');
    IF v_digits = '' THEN
        RETURN NULL;
    END IF;
    SELECT email INTO v_email
    FROM public.profiles
    WHERE phone_number IS NOT NULL
      AND (
          trim(phone_number) = v_clean
          OR trim(phone_number) = '+' || v_clean
          OR ('+' || trim(phone_number)) = v_clean
          OR regexp_replace(phone_number, '\D', '', 'g') = v_digits
      )
    LIMIT 1;
    RETURN v_email;
END;
$function$;

-- 4. Restore original grants (anon + authenticated)
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO anon;
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO service_role;

-- 5. Drop the index added by the migration (optional — keep if useful)
-- DROP INDEX IF EXISTS idx_profiles_phone_number_lookup;
