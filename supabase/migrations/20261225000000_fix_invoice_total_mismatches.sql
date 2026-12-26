-- ═══════════════════════════════════════════════════════════════════════════
-- MIGRATION: 20261225000000_fix_invoice_total_mismatches.sql
-- DESCRIPTION: Correct invoice amount mismatches after verification
-- 
-- STATUS: NOT EXECUTED - Requires owner DB access to:
--   1. Run SELECT to identify discrepancies  
--   2. Audit each against original payment records
--   3. Apply corrections with verification
--
-- SAFETY: This migration is SAFE TO RUN MULTIPLE TIMES (idempotent)
-- ═══════════════════════════════════════════════════════════════════════════

-- ──────────────────────────────────────────────────────────────────────────────
-- VERIFY: Find invoices with amount mismatches
-- ──────────────────────────────────────────────────────────────────────────────
SELECT 
    i.id as invoice_id,
    i.amount AS invoice_amount,
    COALESCE(SUM(il.line_total), 0) AS lines_total,
    (i.amount - COALESCE(SUM(il.line_total), 0)) AS discrepancy
FROM public.invoices i
LEFT JOIN public.invoice_lines il ON i.id = il.invoice_id
GROUP BY i.id, i.amount
HAVING ABS(i.amount - COALESCE(SUM(il.line_total), 0)) > 0.01;
