/**
 * TARGETED CORRECTION (single invoice) — DRY-RUN by default.
 *
 * Invoice: e9cb6c33-cdc1-4ff1-9260-497fbc014289
 * Order:   e9f8f64a-fc0e-4a05-ab7c-32bc90ea8799
 *
 * Reason: linked order item is missing unit-price snapshot; invoice amount is
 * 499 EGP which matches canonical digital tier price in server/payments/pricing.ts.
 * Historical evidence: pricing.ts at 4b81ae59 (2026-09-27, last change before
 * invoice 2026-11-14) contains digital EGP 499. No guessed price is written.
 *
 * SAFETY:
 * - Dry-run is default. No DB write unless --apply --confirm-invoice=e9cb6c33-cdc1-4ff1-9260-497fbc014289
 * - Writes only invoice_lines rows for this one invoice. Never updates invoices.amount/status.
 * - Idempotent guard: aborts if any invoice_lines already exist for the invoice.
 * - Uses service role credentials; never prints secrets.
 */

import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const TARGET_INVOICE_ID = 'e9cb6c33-cdc1-4ff1-9260-497fbc014289';
const TARGET_ORDER_ID = 'e9f8f64a-fc0e-4a05-ab7c-32bc90ea8799';
const EXPECTED_AMOUNT = 499;
const EXPECTED_CURRENCY = 'EGP';
const CONFIRM_FLAG = `--confirm-invoice=${TARGET_INVOICE_ID}`;

const APPLY = process.argv.includes('--apply');
const CONFIRMED = process.argv.includes(CONFIRM_FLAG);

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`[correct-invoice] Missing required environment variable: ${name}`);
  return value;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

async function main() {
  if (APPLY && !CONFIRMED) {
    throw new Error(
      `[correct-invoice] Refusing write. Pass --apply ${CONFIRM_FLAG} only after explicit owner approval.`,
    );
  }

  const supabase = createClient(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || requiredEnv('NEXT_PUBLIC_SUPABASE_URL'),
    requiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  const { data: invoice, error: invErr } = await supabase
    .from('invoices')
    .select('id, amount, currency, tier_id, status, payment_status, created_at, metadata, shipping_cost, discount_amount')
    .eq('id', TARGET_INVOICE_ID)
    .single();
  if (invErr || !invoice) throw new Error(`[correct-invoice] Invoice lookup failed: ${invErr?.message || 'not found'}`);

  const { data: orders, error: ordErr } = await supabase
    .from('orders')
    .select('id, invoice_id, items, amount, currency, created_at, status, payment_status')
    .eq('invoice_id', TARGET_INVOICE_ID);
  if (ordErr) throw new Error(`[correct-invoice] Orders lookup failed: ${ordErr.message}`);

  const { data: existingLines, error: lineErr } = await supabase
    .from('invoice_lines')
    .select('id, invoice_id, position, line_total, source')
    .eq('invoice_id', TARGET_INVOICE_ID);
  if (lineErr) throw new Error(`[correct-invoice] Existing lines lookup failed: ${lineErr.message}`);

  const checks = {
    invoice_id_matches: invoice.id === TARGET_INVOICE_ID,
    order_linked: (orders || []).some((o: any) => o.id === TARGET_ORDER_ID),
    amount_matches: round2(Number(invoice.amount)) === EXPECTED_AMOUNT,
    currency_matches: String(invoice.currency).toUpperCase() === EXPECTED_CURRENCY,
    tier_is_digital: String(invoice.tier_id) === 'digital',
    no_existing_lines: (existingLines || []).length === 0,
  };

  const blocking = Object.entries(checks).filter(([, ok]) => !ok).map(([k]) => k);

  const proposedRow = {
    invoice_id: TARGET_INVOICE_ID,
    order_id: TARGET_ORDER_ID,
    line_type: 'product',
    sku: 'digital',
    product_id: 'digital',
    name_snapshot: 'Digital Protocol (MrXSteroid Digital Tier)',
    language: 'ar',
    edition: null,
    qty: 1,
    unit_price: 499.00,
    discount_amount: 0,
    tax_amount: 0,
    line_total: 499.00,
    currency: 'EGP',
    source: 'manual_correction:authoritative_pricing_snapshot',
    position: 0,
    metadata: {
      correction: true,
      correction_reason: 'order_items_total_mismatch_missing_unit_price_snapshot',
      authoritative_price_source: 'server/payments/pricing.ts digital.egp',
      authoritative_price_value: 499,
      authoritative_price_currency: 'EGP',
      historical_evidence: 'git show 4b81ae59:server/payments/pricing.ts contains digital egp 499 (2026-09-27, last pricing change before invoice 2026-11-14T15:39:45Z)',
      invoice_created_at: invoice.created_at,
      linked_order_id: TARGET_ORDER_ID,
      owner_approval_required: true,
      dry_run_preview_at: new Date().toISOString(),
    },
  };

  const preview = {
    mode: APPLY ? 'APPLY' : 'DRY-RUN',
    target_invoice_id: TARGET_INVOICE_ID,
    target_order_id: TARGET_ORDER_ID,
    checks,
    blocking_checks: blocking,
    evidence: {
      invoice_amount: invoice.amount,
      invoice_currency: invoice.currency,
      invoice_tier_id: invoice.tier_id,
      invoice_created_at: invoice.created_at,
      invoice_status: invoice.status,
      invoice_payment_status: invoice.payment_status,
      invoice_metadata: invoice.metadata,
      linked_orders: (orders || []).map((o: any) => ({ id: o.id, amount: o.amount, currency: o.currency, items: o.items, status: o.status, payment_status: o.payment_status })),
      existing_invoice_lines_count: (existingLines || []).length,
      canonical_pricing_digital_egp: 499,
      canonical_pricing_source: 'server/payments/pricing.ts',
      historical_git_evidence: '4b81ae59 (2026-09-27) shows digital egp 499; invoice created 2026-11-14T15:39:45Z; no pricing.ts change between those dates affecting digital EGP',
    },
    proposed_rows: [proposedRow],
    proposed_write: APPLY ? 'PENDING_EXECUTION' : 'NONE (dry-run)',
  };

  console.log(JSON.stringify(preview, null, 2));

  if (blocking.length > 0) {
    throw new Error(`[correct-invoice] Blocking checks failed: ${blocking.join(', ')}`);
  }

  if (!APPLY) {
    console.error('[correct-invoice] DRY-RUN only. No rows written. Awaiting explicit owner approval before --apply.');
    return;
  }

  // APPLY path - only after explicit owner approval and confirm flag.
  const { data: inserted, error: insErr } = await supabase
    .from('invoice_lines')
    .insert([proposedRow])
    .select('id, invoice_id, order_id, position, line_type, qty, unit_price, line_total, currency, source');
  if (insErr) throw new Error(`[correct-invoice] Insert failed: ${insErr.message}`);

  console.log(JSON.stringify({ mode: 'APPLY', inserted_rows: inserted?.length ?? 0, inserted }, null, 2));
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
