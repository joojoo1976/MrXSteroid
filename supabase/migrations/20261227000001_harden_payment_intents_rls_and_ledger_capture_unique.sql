-- Security hardening: payment_intents RLS + financial_ledger capture idempotency guard

-- ── payment_intents ─────────────────────────────────────────────────────────
ALTER TABLE public.payment_intents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access on payment_intents" ON public.payment_intents;
DROP POLICY IF EXISTS "Admins can read all payment_intents" ON public.payment_intents;
DROP POLICY IF EXISTS "Users can read own payment_intents" ON public.payment_intents;

-- No anon/authenticated write policies. service_role bypasses RLS for server writes.

CREATE POLICY "Admins can read all payment_intents"
    ON public.payment_intents
    FOR SELECT
    TO authenticated
    USING (
        coalesce((select role from public.profiles where id = (select auth.uid())), 'user') = 'admin'
    );

CREATE POLICY "Users can read own payment_intents"
    ON public.payment_intents
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.invoices i
            WHERE i.id = payment_intents.invoice_id
              AND i.user_id = (select auth.uid())
        )
    );

REVOKE INSERT, UPDATE, DELETE ON TABLE public.payment_intents FROM anon, authenticated;

-- ── financial_ledger ────────────────────────────────────────────────────────
ALTER TABLE public.financial_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read financial_ledger" ON public.financial_ledger;
CREATE POLICY "Admins can read financial_ledger"
    ON public.financial_ledger
    FOR SELECT
    TO authenticated
    USING (
        coalesce((select role from public.profiles where id = (select auth.uid())), 'user') = 'admin'
    );

-- No anon/authenticated write policies. Ledger is server/service-role only.

REVOKE INSERT, UPDATE, DELETE ON TABLE public.financial_ledger FROM anon, authenticated;

-- Prevent concurrent read-then-insert double posting of the same capture journal.
-- The application checks for an existing PAYMENT_CAPTURED row per invoice before
-- posting; this partial unique index enforces that invariant at the DB layer.
CREATE UNIQUE INDEX IF NOT EXISTS uq_financial_ledger_payment_captured_invoice
    ON public.financial_ledger (invoice_id)
    WHERE event_type = 'PAYMENT_CAPTURED';
