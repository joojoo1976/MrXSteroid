-- ═══════════════════════════════════════════════════════════════════════════
-- ROLLBACK: 20261225000000_fix_invoice_total_mismatches.sql
-- Description: No-op rollback — this migration is Read-only (SELECT only).
--              It does not modify any rows, so rollback is inherently safe.
-- ═══════════════════════════════════════════════════════════════════════════

-- This migration contains only SELECT queries (verification queries).
-- No data was modified, so no rollback is needed.

-- If any future UPDATE statements are added to the migration, the rollback
-- should revert those specific rows using the invoice IDs captured in the
-- Before/After report.

-- Placeholder for any corrective UPDATEs that may be applied later:
-- UPDATE public.invoices
-- SET amount = <original_amount>
-- WHERE id IN (<affected_invoice_ids>);
-- (Only run if corrective updates were applied and need reversal.)
