/**
 * Read-only invoice_lines backfill preview.
 *
 * Usage: npx tsx scripts/preview-invoice-lines-backfill.ts [--batch=500] [--limit=1000]
 * This script contains no database write operations. It reports classification,
 * reconciliation, reasons, and a small sample; it never applies proposed rows.
 */
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import {
    groupOrdersByInvoice,
    planInvoiceLineBackfill,
    type ExistingLineRow,
    type InvoiceRow,
    type OrderRow,
} from './invoiceLinesBackfill';

function parsePositiveIntegerArg(name: string, fallback: number): number {
    const prefix = `--${name}=`;
    const arg = process.argv.slice(2).find((value) => value.startsWith(prefix));
    if (!arg) return fallback;
    const value = Number(arg.slice(prefix.length));
    if (!Number.isInteger(value) || value < 1) throw new Error(`--${name} must be a positive integer.`);
    return value;
}

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
    console.log('Read-only invoice_lines preview. Optional args: --batch=<positive integer> --limit=<positive integer>. No apply mode exists.');
    process.exit(0);
}
const allowedArgs = new Set(['--batch=', '--limit=']);
for (const arg of args) {
    if (!allowedArgs.has(arg.includes('=') ? `${arg.split('=')[0]}=` : arg)) {
        throw new Error(`Unsupported argument: ${arg}. This utility is read-only; no apply mode exists.`);
    }
}
const BATCH_SIZE = parsePositiveIntegerArg('batch', 500);
const LIMIT = parsePositiveIntegerArg('limit', Number.MAX_SAFE_INTEGER);

function requiredEnv(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error(`[Backfill preview] Missing required environment variable: ${name}`);
    return value;
}

const supabase = createClient(
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || requiredEnv('NEXT_PUBLIC_SUPABASE_URL'),
    requiredEnv('SUPABASE_SERVICE_ROLE_KEY'),
    { auth: { autoRefreshToken: false, persistSession: false } },
);

async function readInvoices(): Promise<InvoiceRow[]> {
    const invoices: InvoiceRow[] = [];
    for (let from = 0; from < LIMIT; from += BATCH_SIZE) {
        const to = Math.min(from + BATCH_SIZE, LIMIT) - 1;
        const { data, error } = await supabase
            .from('invoices')
            .select('id, amount, currency, tier_id, shipping_cost, discount_amount, metadata, created_at')
            .order('id', { ascending: true })
            .range(from, to);
        if (error) throw new Error(`[Backfill preview] Invoice read failed: ${error.message}`);
        if (!data?.length) break;
        invoices.push(...(data as InvoiceRow[]));
        if (data.length < to - from + 1) break;
    }
    return invoices;
}

async function readRelatedRows<T>(table: 'orders' | 'invoice_lines', invoiceIds: string[]): Promise<T[]> {
    const rows: T[] = [];
    for (let offset = 0; offset < invoiceIds.length; offset += 100) {
        const ids = invoiceIds.slice(offset, offset + 100);
        const query = table === 'orders'
            ? supabase.from('orders').select('id, invoice_id, items, amount, currency, created_at').in('invoice_id', ids)
            : supabase.from('invoice_lines').select('invoice_id, position, line_total').in('invoice_id', ids);
        const { data, error } = await query;
        if (error) throw new Error(`[Backfill preview] ${table} read failed: ${error.message}`);
        rows.push(...((data ?? []) as T[]));
    }
    return rows;
}

async function main(): Promise<void> {
    const invoices = await readInvoices();
    const outcomes = [] as ReturnType<typeof planInvoiceLineBackfill>['outcomes'];

    for (let offset = 0; offset < invoices.length; offset += BATCH_SIZE) {
        const batch = invoices.slice(offset, offset + BATCH_SIZE);
        const ids = batch.map((invoice) => invoice.id);
        const [orders, existing] = await Promise.all([
            readRelatedRows<OrderRow>('orders', ids),
            readRelatedRows<ExistingLineRow>('invoice_lines', ids),
        ]);
        outcomes.push(...planInvoiceLineBackfill(batch, groupOrdersByInvoice(orders), existing).outcomes);
    }

    const reasons = new Map<string, number>();
    for (const outcome of outcomes) {
        const reason = outcome.reason ?? (outcome.status === 'covered' ? 'reconciled_from_order_items' : 'unclassified');
        reasons.set(reason, (reasons.get(reason) ?? 0) + 1);
    }
    const missingLineOutcomes = outcomes.filter((outcome) => outcome.status !== 'skipped_existing');
    const mismatchedExisting = outcomes.filter((outcome) => outcome.status === 'skipped_existing' && Math.abs(outcome.deviation) > 0.01);
    const summary = {
        invoices_read: invoices.length,
        invoices_with_existing_lines: outcomes.length - missingLineOutcomes.length,
        invoices_without_lines: missingLineOutcomes.length,
        reconciled_from_order_items: outcomes.filter((outcome) => outcome.status === 'covered').length,
        invoice_total_fallback_or_incomplete: outcomes.filter((outcome) => outcome.status === 'incomplete').length,
        existing_line_mismatches: mismatchedExisting.length,
        planned_line_rows: outcomes.reduce((sum, outcome) => sum + outcome.lines.length, 0),
        nonzero_deviations: outcomes.filter((outcome) => Math.abs(outcome.deviation) > 0.01).length,
    };
    const sample = missingLineOutcomes.slice(0, 10).map((outcome) => ({
        invoice_id: outcome.invoice_id,
        classification: outcome.status,
        reason: outcome.reason ?? 'reconciled_from_order_items',
        invoice_total: outcome.invoice_total,
        planned_total: outcome.planned_total,
        deviation: outcome.deviation,
        proposed_lines: outcome.lines.map((line) => ({
            type: line.line_type,
            sku: line.sku,
            total: line.line_total,
            source: line.source,
        })),
    }));

    console.log(JSON.stringify({
        mode: 'READ_ONLY_PREVIEW',
        writes_performed: 0,
        summary,
        reasons: Object.fromEntries([...reasons.entries()].sort()),
        sample,
    }, null, 2));
}

main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
});
