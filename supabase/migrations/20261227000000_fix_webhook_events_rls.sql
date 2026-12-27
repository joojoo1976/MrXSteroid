-- Tighten webhook_events RLS (security hardening)
-- Service role bypasses RLS and is the only writer for webhook ingestion.
-- Authenticated end users must not insert/update webhook event audit rows.

ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Webhook events: service insert" ON public.webhook_events;
DROP POLICY IF EXISTS "Webhook events: service update" ON public.webhook_events;
DROP POLICY IF EXISTS "Webhook events: admin all" ON public.webhook_events;

-- Revoke direct table privileges from client-facing roles (defense in depth).
REVOKE INSERT, UPDATE, DELETE ON TABLE public.webhook_events FROM anon, authenticated;

-- Keep SELECT for admins only via existing/explicit policy model.
DROP POLICY IF EXISTS "Webhook events: admin read" ON public.webhook_events;
CREATE POLICY "Webhook events: admin read"
    ON public.webhook_events
    FOR SELECT
    TO authenticated
    USING (
        coalesce((select role from public.profiles where id = (select auth.uid())), 'user') = 'admin'
    );

-- No authenticated insert/update policies: service_role (bypass RLS) handles writes.

