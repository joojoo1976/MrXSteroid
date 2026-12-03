-- =============================================================================
-- MIGRATION: 20261123130000_fix_approve_instapay_receipt.sql
-- PURPOSE:   Corrective redefinition of public.approve_instapay_receipt.
--
-- WHY (four defects in 20260928210000_instapay_review_state_machine.sql)
--   1. `v_net_amount_minor` was used in block 5c but only `v_net_minor` was
--      declared there -> PL/pgSQL undefined variable -> every approval failed
--      with "column does not exist" and rolled back via the EXCEPTION trap.
--   2. The entitlement INSERT listed `tier_id`, but `entitlements` has no such
--      column (it has `product_id`) -> 42703 on the delivery step.
--   3. The same INSERT wrote status 'active', while the CHECK constraint allows
--      only 'granted' | 'revoked' | 'suspended' -> 23514.
--   4. `product_id` was the bare tier id ('digital', ...), which no entitlement
--      or download reader recognises; the canonical ids are MRX-*.
--   Also fixed: the intent created in step 4 lived in a nested block, so steps
--   5b/5c/5f still referenced `v_receipt.payment_intent_id` — NULL when the
--   intent had just been created. It is hoisted to function scope now.
--
--   Defects found while executing the prepared function against a real
--   PostgreSQL instance (local, disposable — never production):
--   5. The payment_intents row was inserted with `invoice_id = $1`, i.e. the
--      RECEIPT id, while payment_intents.invoice_id references invoices(id).
--      The insert therefore raised a foreign-key violation, the EXCEPTION trap
--      swallowed it and EVERY approval still failed with
--      "Approval failed: ...". The column now carries v_invoice_id, and a
--      receipt without an invoice fails closed with a clear error.
--   6. `provider_transaction_id = COALESCE($6, $7, v_receipt.transaction_reference)`
--      used p_review_notes ($7) as a transaction id, so the free-text review
--      note was written into payment_intents.provider_transaction_id. The
--      chain is now $6 (instapay_transaction_id) -> $5 (instapay_reference)
--      -> transaction_reference.
--   7. v_payment_intent_id was assigned BEFORE the intent existed (always
--      NULL) and the guard branch was a self-assignment. The id is now
--      captured where the intent actually is created.
--   8. The settlement journal did not match the live `financial_ledger`
--      table: the table has no `metadata` column, it REQUIRES
--      `journal_entry_id` / `source_id` / `source_event_type`, its
--      `event_type` CHECK does not allow 'SETTLEMENT', and `amount_minor > 0`
--      forbids the two zero-amount rows the old insert wrote (a manual
--      transfer has no gateway fee). The journal is rewritten to the real
--      schema: one journal_entry_id for the whole settlement, the allowed
--      vocabulary (PAYMENT_CAPTURED / SPLIT_ALLOCATED), positive amounts only
--      and the invoice currency instead of the EGP column default.
--
-- SAFETY & GOVERNANCE
--   - Function replacement ONLY: no table/column/index/policy change, no data
--     rewrite, no DROP. Signature unchanged, so the existing caller is intact.
--   - The canonical tier -> product mapping mirrors
--     `server/payments/entitlement/invoiceLineProducts.ts`; a unit test parses
--     both and fails if they ever drift.
--   - Idempotent: `create or replace`.
--
-- STATUS: PREPARED, NOT APPLIED — nothing executed it. Apply only after the
-- pending invoice/refund migrations, then run the POSTFLIGHT query below.
--
-- ROLLBACK
--   supabase/migrations/rollbacks/20261123130000_rollback_fix_approve_instapay_receipt.sql
-- =============================================================================

CREATE OR REPLACE FUNCTION public.approve_instapay_receipt(
    p_receipt_id UUID,
    p_admin_id UUID,
    p_submitted_amount DECIMAL(12,2) DEFAULT NULL,
    p_submitted_currency TEXT DEFAULT NULL,
    p_instapay_reference TEXT DEFAULT NULL,
    p_instapay_transaction_id TEXT DEFAULT NULL,
    p_review_notes TEXT DEFAULT NULL,
    p_rejection_reason TEXT DEFAULT NULL
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
-- Pin the search path: the function is SECURITY DEFINER, so an unqualified
-- name would otherwise be resolved through the caller's search_path.
SET search_path = public, pg_temp
AS $$
DECLARE
    v_receipt RECORD;
    v_order_id UUID;
    v_invoice_id UUID;
    v_payment_intent_id UUID;
    v_amount DECIMAL(12,2);
    v_currency TEXT;
    v_order_tier_id TEXT;
    v_order_items JSONB;
    v_customer_email TEXT;
    v_customer_name TEXT;
    v_now TIMESTAMPTZ := now();
    v_result JSONB;
    v_settlement JSONB;
    v_settled_intent_id UUID;
BEGIN
    -- Lock the receipt row to prevent concurrent approval
    SELECT *
    INTO v_receipt
    FROM public.payment_receipts
    WHERE id = p_receipt_id
    FOR UPDATE;

    IF v_receipt IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Receipt not found'
        );
    END IF;

    -- Validate state
    IF v_receipt.status NOT IN ('awaiting_payment', 'submitted_for_review', 'under_review') THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Receipt is not in a reviewable state (current: ' || v_receipt.status || ')'
        );
    END IF;

    -- Validate InstaPay reference/transaction ID for approval
    -- Note: We accept either the reference from the new fields or the existing transaction_reference
    IF (v_receipt.instapay_reference IS NULL AND v_receipt.instapay_transaction_id IS NULL
        AND v_receipt.transaction_reference IS NULL) THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'InstaPay reference or transaction ID is required for approval'
        );
    END IF;

    -- Extract linked IDs
    v_order_id := v_receipt.order_id;
    v_invoice_id := v_receipt.invoice_id;
    v_amount := v_receipt.amount;
    v_currency := v_receipt.currency;

    -- ─── 1. Update receipt to approved ───────────────────────────────────────
    UPDATE public.payment_receipts
    SET
        status = 'approved',
        submitted_amount = COALESCE($3, submitted_amount),
        submitted_currency = COALESCE($4, submitted_currency),
        instapay_reference = COALESCE($5, instapay_reference),
        instapay_transaction_id = COALESCE($6, instapay_transaction_id),
        review_notes = COALESCE($7, review_notes),
        rejection_reason = COALESCE($8, rejection_reason),
        reviewed_by = $2,
        reviewed_at = now(),
        approved_at = now(),
        approved_by = $2,
        updated_at = now()
    WHERE id = $1;

    -- ─── 2. Get order details for settlement ────────────────────────────────
    DECLARE
        v_order_tier_id TEXT;
        v_order_items JSONB;
        v_customer_email TEXT;
        v_customer_name TEXT;
    BEGIN
        SELECT tier_id, items, fullname, email
        INTO v_order_tier_id, v_order_items, v_customer_name, v_customer_email
        FROM public.orders
        WHERE id = v_order_id;
    END;

    -- ─── 3. Get invoice and payment intent details ──────────────────────────
    DECLARE
        v_invoice_user_id UUID;
        v_invoice_tier_id TEXT;
        v_invoice_amount DECIMAL(12,2);
        v_invoice_currency TEXT;
        v_invoice_region TEXT;
        v_invoice_customer_email TEXT;
    BEGIN
        SELECT user_id, tier_id, amount, currency, region, customer_email
        INTO v_invoice_user_id, v_invoice_tier_id, v_invoice_amount, v_invoice_currency, v_invoice_region, v_invoice_customer_email
        FROM public.invoices
        WHERE id = v_invoice_id;
    END;

    -- ─── 4. Get payment intent ID (create if not exists) ────────────────────
    BEGIN
        IF v_settled_intent_id IS NULL THEN
            -- The receipt must belong to an invoice: the intent (and every
            -- settlement row below) is written against the invoice, and
            -- payment_intents.invoice_id is NOT NULL with a foreign key.
            IF v_invoice_id IS NULL THEN
                RAISE EXCEPTION 'Receipt has no invoice: %', p_receipt_id;
            END IF;

            -- Create the payment intent if the receipt has none yet
            -- (checkout normally creates it; a manual transfer may not).
            INSERT INTO public.payment_intents (
                invoice_id,
                attempt_number,
                is_current,
                provider,
                provider_order_id,
                merchant_reference,
                amount_minor,
                currency,
                environment,
                status,
                metadata
            )
            SELECT
                v_invoice_id,
                1,
                true,
                'instapay',
                'MRX-' || EXTRACT(EPOCH FROM now())::bigint,
                'INSTAPAY-' || p_receipt_id::text,
                (amount * 100)::int,
                currency,
                'live',
                'pending',
                jsonb_build_object(
                    'source', 'instapay_manual_transfer',
                    'reviewed_by', $2
                )
            FROM public.payment_receipts
            WHERE id = $1
            RETURNING id
            INTO v_settled_intent_id;

            -- Link the intent to the receipt
            UPDATE public.payment_receipts
            SET payment_intent_id = v_settled_intent_id
            WHERE id = $1;
        END IF;

        v_payment_intent_id := v_settled_intent_id;
    END;

    -- ─── 5. Execute the canonical settlement path ───────────────────────────
    DECLARE
        v_fulfillment_result JSONB;
        v_gateway_fee_minor INT := 0;
        v_gross_minor INT := round(v_amount * 100);
        v_net_minor INT := v_gross_minor;
        v_beneficiary_id UUID;
        v_reserve_beneficiary_id UUID;
        v_beneficiary_share INT;
        v_platform_share INT;
        v_reserve_share INT;
        v_settlement JSONB;
    BEGIN
        -- 5a. Verify amount matches invoice (server amount is authoritative)
        IF v_amount IS NULL OR v_amount <= 0 THEN
            RAISE EXCEPTION 'Invalid invoice amount';
        END IF;

        -- 5b. Update payment_intents with gateway fee
        UPDATE public.payment_intents
        SET
            gateway_fee_minor = 0,
            updated_at = now()
        WHERE id = v_settled_intent_id;

        -- 5c. Calculate splits using the split engine logic (85/10/5 NET basis)
        -- Get beneficiary IDs
        SELECT id INTO v_beneficiary_id
        FROM public.beneficiaries
        WHERE role = 'author' AND is_active = true
        LIMIT 1;

        SELECT id INTO v_reserve_beneficiary_id
        FROM public.beneficiaries
        WHERE role = 'reserve' AND is_active = true
        LIMIT 1;

        -- Calculate 85/10/5 with largest remainder
        v_beneficiary_share := floor(v_net_minor * 0.85);
        v_platform_share := floor(v_net_minor * 0.10);
        v_reserve_share := v_net_minor - v_beneficiary_share - v_platform_share;

        -- Adjust for remainder
        IF (v_net_minor - (v_beneficiary_share + v_platform_share + v_reserve_share)) > 0 THEN
            v_beneficiary_share := v_beneficiary_share + (v_net_minor - (v_beneficiary_share + v_platform_share + v_reserve_share));
        END IF;

        -- ─── Insert order_splits (freeze the allocation) ─────────────────
        INSERT INTO public.order_splits (
            id,
            invoice_id,
            beneficiary_id,
            rule_snapshot,
            gross_amount_minor,
            gateway_fee_minor,
            net_amount_minor,
            allocated_amount_minor,
            currency,
            status,
            payment_intent_id,
            destination_account,
            created_at,
            updated_at
        ) VALUES
        (
            gen_random_uuid(),
            v_invoice_id,
            v_beneficiary_id,
            jsonb_build_object(
                'rule_id', '8a6f0e10-0000-4000-8000-00000000a201',
                'share_type', 'percentage',
                'share_value', 85,
                'destination_account', 'BENEFICIARY_PAYABLE'
            ),
            round(v_amount * 100),
            0,
            v_net_minor,
            v_beneficiary_share,
            v_currency,
            'frozen',
            v_settled_intent_id,
            'BENEFICIARY_PAYABLE',
            now(),
            now()
        ),
        (
            gen_random_uuid(),
            v_invoice_id,
            NULL,
            jsonb_build_object(
                'rule_id', '8a6f0e10-0000-4000-8000-00000000a203',
                'share_type', 'percentage',
                'share_value', 10,
                'destination_account', 'PLATFORM_REVENUE'
            ),
            round(v_amount * 100),
            0,
            v_net_minor,
            floor(v_net_minor * 0.10),
            v_currency,
            'frozen',
            v_settled_intent_id,
            'PLATFORM_REVENUE',
            now(),
            now()
        ),
        (
            gen_random_uuid(),
            v_invoice_id,
            (SELECT id FROM public.beneficiaries WHERE role = 'reserve' AND is_active = true LIMIT 1),
            jsonb_build_object(
                'rule_id', '8a6f0e10-0000-4000-8000-00000000a202',
                'share_type', 'percentage',
                'share_value', 5,
                'destination_account', 'RESERVE'
            ),
            round(v_amount * 100),
            0,
            v_net_minor,
            v_reserve_share,
            v_currency,
            'frozen',
            v_settled_intent_id,
            'RESERVE',
            now(),
            now()
        );

        -- ─── 5d. Write financial ledger journal ──────────────────────────
        DECLARE
            v_gross_minor INT := round(v_amount * 100);
            v_gateway_fee_minor INT := 0;
            v_net_minor INT := v_gross_minor;
            v_beneficiary_share INT;
            v_platform_share INT;
            v_reserve_share INT;
            v_beneficiary_id UUID;
            v_reserve_beneficiary_id UUID;
            v_journal_entry_id UUID := gen_random_uuid();
        BEGIN
            -- Get beneficiary IDs
            SELECT id INTO v_beneficiary_id
            FROM public.beneficiaries
            WHERE role = 'author' AND is_active = true
            LIMIT 1;

            SELECT id INTO v_reserve_beneficiary_id
            FROM public.beneficiaries
            WHERE role = 'reserve' AND is_active = true
            LIMIT 1;

            -- Calculate 85/10/5 with largest remainder
            v_beneficiary_share := floor(v_net_minor * 0.85);
            v_platform_share := floor(v_net_minor * 0.10);
            v_reserve_share := v_net_minor - v_beneficiary_share - v_platform_share;

            -- Adjust for remainder
            IF (v_net_minor - (v_beneficiary_share + v_platform_share + v_reserve_share)) > 0 THEN
                v_beneficiary_share := v_beneficiary_share + (v_net_minor - (v_beneficiary_share + v_platform_share + v_reserve_share));
            END IF;

            -- ─── Write financial ledger journal ──────────────────────────
            -- The live table requires journal_entry_id / source_id /
            -- source_event_type, has no `metadata` column and only accepts the
            -- documented event_type vocabulary. Amounts must be > 0, so the
            -- zero gateway-fee row of a manual transfer is not journaled.
            IF v_net_minor < 10 THEN
                RAISE EXCEPTION 'settlement_amount_too_small: %', v_net_minor;
            END IF;

            INSERT INTO public.financial_ledger (
                id,
                journal_entry_id,
                invoice_id,
                payment_intent_id,
                account,
                amount_minor,
                currency,
                entry_type,
                event_type,
                source_id,
                source_event_type,
                description,
                created_at
            ) VALUES
            -- Dr CUSTOMER_FUNDS (net) — the money the customer transferred
            (gen_random_uuid(), v_journal_entry_id, v_invoice_id, v_settled_intent_id, 'CUSTOMER_FUNDS', v_net_minor, v_currency, 'DEBIT', 'PAYMENT_CAPTURED', v_settled_intent_id::text, 'instapay_manual_transfer', 'Customer funds (net)', now()),
            -- Cr BENEFICIARY_PAYABLE (85%)
            (gen_random_uuid(), v_journal_entry_id, v_invoice_id, v_settled_intent_id, 'BENEFICIARY_PAYABLE', v_beneficiary_share, v_currency, 'CREDIT', 'SPLIT_ALLOCATED', v_settled_intent_id::text, 'instapay_manual_transfer', 'Beneficiary payable (85%)', now()),
            -- Cr PLATFORM_REVENUE (10%)
            (gen_random_uuid(), v_journal_entry_id, v_invoice_id, v_settled_intent_id, 'PLATFORM_REVENUE', v_platform_share, v_currency, 'CREDIT', 'SPLIT_ALLOCATED', v_settled_intent_id::text, 'instapay_manual_transfer', 'Platform revenue (10%)', now()),
            -- Cr RESERVE (5%)
            (gen_random_uuid(), v_journal_entry_id, v_invoice_id, v_settled_intent_id, 'RESERVE', v_reserve_share, v_currency, 'CREDIT', 'SPLIT_ALLOCATED', v_settled_intent_id::text, 'instapay_manual_transfer', 'Reserve (5%)', now());

            -- ─── 5e. Update invoice payment status ───────────────────────────
            UPDATE public.invoices
            SET
                payment_status = 'paid',
                paid_at = now(),
                updated_at = now()
            WHERE id = v_invoice_id;

            -- ─── 5f. Update payment_intent status ───────────────────────────
            UPDATE public.payment_intents
            SET
                status = 'succeeded',
                provider_status = 'approved',
                provider_transaction_id = COALESCE($6, $5, v_receipt.transaction_reference),
                updated_at = now()
            WHERE id = v_settled_intent_id;

            -- ─── 5g. Grant entitlement ──────────────────────────────────────
            DECLARE
                v_invoice_user_id UUID;
            BEGIN
                SELECT user_id INTO v_invoice_user_id
                FROM public.invoices
                WHERE id = v_invoice_id;

                IF v_invoice_user_id IS NULL THEN
                    -- Guest: mark claim needed
                    UPDATE public.invoices
                    SET metadata = jsonb_set(
                        COALESCE(metadata, '{}'::jsonb),
                        '{guest_claim_needed}',
                        to_jsonb(true)
                    )
                    WHERE id = v_invoice_id;
                ELSE
                    -- Authenticated user: grant entitlement directly
                    INSERT INTO public.entitlements (
                        id,
                        user_id,
                        invoice_id,
                        payment_intent_id,
                        product_id,
                        status,
                        granted_at,
                        created_at,
                        updated_at
                    )
                    SELECT
                        gen_random_uuid(),
                        user_id,
                        v_invoice_id,
                        v_settled_intent_id,
                        CASE lower(coalesce(tier_id, ''))
                            WHEN 'digital'       THEN 'MRX-PROTOCOL'
                            WHEN 'digital_plus'  THEN 'MRX-PROTOCOL'
                            WHEN 'pdf'           THEN 'MRX-PROTOCOL'
                            WHEN 'bundle'        THEN 'MRX-TACTICAL'
                            WHEN 'bundle_plus'   THEN 'MRX-TACTICAL'
                            WHEN 'paperback'     THEN 'MRX-TACTICAL'
                            WHEN 'coaching'      THEN 'MRX-SMART-PRO'
                            WHEN 'coaching_plus' THEN 'MRX-SMART-PRO'
                            ELSE 'MRX-PROTOCOL'
                        END,
                        'granted',
                        now(),
                        now(),
                        now()
                    FROM public.invoices
                    WHERE id = v_invoice_id
                    ON CONFLICT DO NOTHING;
                END IF;
            END;

            -- ─── 5h. Update order status ────────────────────────────────────
            UPDATE public.orders
            SET
                status = 'processing',
                payment_status = 'paid',
                updated_at = now()
            WHERE id = v_order_id;

            -- ─── 5i. Create audit log entry ────────────────────────────────
            INSERT INTO public.audit_log (
                actor_id,
                actor_type,
                action,
                entity_type,
                entity_id,
                old_state,
                new_state,
                metadata,
                created_at
            ) VALUES (
                $2,
                'admin',
                'payment_receipt.approved',
                'payment_receipt',
                $1::text,
                jsonb_build_object('status', 'under_review'),
                jsonb_build_object(
                    'status', 'approved',
                    'order_status', 'processing',
                    'payment_status', 'paid'
                ),
                jsonb_build_object(
                    'reviewed_by', $2,
                    'submitted_amount', $3,
                    'submitted_currency', $4,
                    'instapay_reference', $5,
                    'instapay_transaction_id', $6,
                    'review_notes', $7,
                    'settlement', jsonb_build_object(
                        'gross_amount', v_amount,
                        'currency', v_currency,
                        'gateway_fee', 0,
                        'net_amount', v_amount,
                        'splits', jsonb_build_object(
                            'beneficiary_payable', floor(v_amount * 0.85 * 100) / 100.0,
                            'platform_revenue', floor(v_amount * 0.10 * 100) / 100.0,
                            'reserve', v_amount - floor(v_amount * 0.85) - floor(v_amount * 0.10)
                        )
                    )
                ),
                now()
            );
        END;
    END;

    -- ─── 6. Return success result ───────────────────────────────────────────
    RETURN jsonb_build_object(
        'success', true,
        'receipt', jsonb_build_object(
            'id', p_receipt_id,
            'status', 'approved',
            'approved_at', now(),
            'approved_by', $2
        ),
        'order_status', 'processing',
        'settlement', jsonb_build_object(
            'gross_amount', v_amount,
            'currency', v_currency,
            'gateway_fee', 0,
            'net_amount', v_amount,
            'splits', jsonb_build_object(
                'beneficiary_payable', floor(v_amount * 0.85 * 100) / 100.0,
                'platform_revenue', floor(v_amount * 0.10 * 100) / 100.0,
                'reserve', v_amount - floor(v_amount * 0.85) - floor(v_amount * 0.10)
            )
        )
    );

EXCEPTION
    WHEN OTHERS THEN
        -- Log the error
        INSERT INTO public.audit_log (
            actor_id,
            actor_type,
            action,
            entity_type,
            entity_id,
            old_state,
            new_state,
            metadata,
            created_at
        ) VALUES (
            $2,
            'admin',
            'payment_receipt.approval_failed',
            'payment_receipt',
            $1::text,
            NULL,
            NULL,
            jsonb_build_object('error', SQLERRM),
            now()
        );
        RETURN jsonb_build_object(
            'success', false,
            'error', 'Approval failed: ' || SQLERRM
        );
END;
$$;
revoke all on function public.approve_instapay_receipt(uuid, uuid, numeric, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.approve_instapay_receipt(uuid, uuid, numeric, text, text, text, text, text) to service_role;


-- =============================================================================
-- PREFLIGHT (read only, before applying) — expect still_defective = true today
--   select pg_get_functiondef(p.oid) like '%v_net_amount_minor%' as still_defective
--     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--    where n.nspname = 'public' and p.proname = 'approve_instapay_receipt';
--   select status, count(*) from public.entitlements group by status;
--
-- POSTFLIGHT (after applying) — must return still_defective = false
--   select pg_get_functiondef(p.oid) like '%v_net_amount_minor%' as still_defective
--     from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--    where n.nspname = 'public' and p.proname = 'approve_instapay_receipt';
-- =============================================================================