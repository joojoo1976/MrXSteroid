/**
 * Admin Payment Receipts API — review workflow tests.
 * Covers the admin guard, validation, terminal-state 409, rejection reason
 * requirement, settlement side-effects and the signed-URL 404 path.
 *
 * The route's Supabase access is stubbed at the module boundary (createClient),
 * and requireAdmin is mocked, so these run purely in-memory.
 */
import { describe, it, expect, vi, beforeEach, beforeAll } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

vi.mock('@supabase/supabase-js', () => ({
    createClient: vi.fn(() => ({ from: vi.fn(), storage: { from: vi.fn() } })),
}));

vi.mock('../../server/auth/require-admin', () => ({
    requireAdmin: vi.fn(async () => ({ authorized: true, user: { id: 'admin-1' } })),
}));

import { requireAdmin } from '../../server/auth/require-admin';
import { PATCH } from '../../app/api/admin/payment-receipts/[id]/route';
import { GET as getReceiptUrl } from '../../app/api/admin/payment-receipts/[id]/receipt/route';
import { GET as getList } from '../../app/api/admin/payment-receipts/route';

const { createClient } = vi.mocked(await import('@supabase/supabase-js'));

type DbChain = {
    select?: () => any;
    eq?: () => any;
    maybeSingle?: () => Promise<any>;
    single?: () => Promise<any>;
    update?: () => any;
    insert?: () => Promise<any>;
    order?: () => any;
    range?: () => any;
    limit?: () => any;
};

const tableBehaviors = new Map<string, () => any>();

function configTable(table: string, behavior: () => any) {
    tableBehaviors.set(table, behavior);
}

beforeAll(() => {
    process.env.SUPABASE_URL = 'https://mock.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role';
});

beforeEach(() => {
    vi.clearAllMocks();
    tableBehaviors.clear();
    configTable('payment_receipts', () => ({
        select: vi.fn(() => ({
            order: vi.fn(() => ({
                range: vi.fn(() => Promise.resolve({ data: [], error: null })),
            })),
            eq: vi.fn(() => ({
                maybeSingle: vi.fn(() => Promise.resolve({ data: null, error: null })),
            })),
        })),
        update: vi.fn(() => ({
            eq: vi.fn(() => ({
                select: vi.fn(() => ({
                    single: vi.fn(() => Promise.resolve({ data: { updated: true }, error: null })),
                })),
            })),
        })),
    }));
    configTable('orders', () => ({
        update: vi.fn(() => ({
            eq: vi.fn(() => Promise.resolve({ error: null })),
        })),
    }));
    configTable('audit_log', () => ({
        insert: vi.fn(() => Promise.resolve({ error: null })),
    }));
    configTable('account_sessions', () => ({
        select: vi.fn(() => ({
            maybeSingle: vi.fn(() => Promise.resolve({ data: null, error: null })),
        })),
    }));

    (createClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
        from: vi.fn((table: string) => {
            const b = tableBehaviors.get(table);
            return b ? b() : {};
        }),
        storage: {
            from: vi.fn(() => ({
                createSignedUrl: vi.fn(async () => ({ data: { signedUrl: 'https://signed/x' }, error: null })),
            })),
        },
    });
});

const makePatchReq = (body: unknown) =>
    new NextRequest('http://localhost/api/admin/payment-receipts/rc-1', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
    });

function configureApprovalAttempt() {
    configTable('payment_receipts', () => ({
        select: vi.fn(() => ({
            eq: vi.fn(() => ({
                maybeSingle: vi.fn(async () => ({
                    data: {
                        id: 'rc-1', order_id: 'o-1', status: 'under_review',
                        payment_method: 'instapay', amount: 1150, currency: 'EGP',
                    },
                    error: null,
                })),
            })),
        })),
    }));
    const rpc = vi.fn(async () => ({ data: { success: true }, error: null }));
    (createClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
        from: vi.fn((table: string) => {
            const b = tableBehaviors.get(table);
            return b ? b() : {};
        }),
        rpc,
        storage: { from: vi.fn() },
    });
    return rpc;
}

describe('Payment Receipts Admin API', () => {
    it('returns 401 when the caller is not an admin', async () => {
        const { requireAdmin: ra } = await import('../../server/auth/require-admin');
        (ra as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
            authorized: false,
            response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
        });
        const res = await PATCH(makePatchReq({ status: 'verified' }), { params: Promise.resolve({ id: 'rc-1' }) });
        expect(res.status).toBe(401);
    });

    it('rejects an unknown status value (400)', async () => {
        const res = await PATCH(makePatchReq({ status: 'approved!' }), { params: Promise.resolve({ id: 'rc-1' }) });
        expect(res.status).toBe(400);
        const body = await res.json();
        expect(body.error).toContain('Validation failed');
    });

    it('requires a rejection reason when rejecting (400)', async () => {
        const res = await PATCH(makePatchReq({ status: 'rejected' }), { params: Promise.resolve({ id: 'rc-1' }) });
        expect(res.status).toBe(400);
        const body = await res.json();
        expect(body.details.rejectionReason).toBeTruthy();
    });

    it('rejects changing a terminal-state receipt (409)', async () => {
        configTable('payment_receipts', () => ({
            select: () => ({
                eq: () => ({
                    maybeSingle: vi.fn(async () => ({
                        data: { id: 'rc-1', order_id: 'o-1', status: 'verified', payment_method: 'instapay', amount: 1150, currency: 'EGP' },
                        error: null,
                    })),
                }),
            }),
        }));
        const res = await PATCH(makePatchReq({ status: 'rejected', rejectionReason: 'x' }), {
            params: Promise.resolve({ id: 'rc-1' }),
        });
        expect(res.status).toBe(409);
    });

    it('requires the observed amount and currency before approval', async () => {
        const rpc = configureApprovalAttempt();
        const res = await PATCH(makePatchReq({
            status: 'approved',
            instapayReference: 'IP-REF-MISSING-AMOUNT',
        }), { params: Promise.resolve({ id: 'rc-1' }) });

        expect(res.status).toBe(400);
        expect(rpc).not.toHaveBeenCalled();
        const body = await res.json();
        expect(body.details.submittedAmount).toBeTruthy();
        expect(body.details.submittedCurrency).toBeTruthy();
    });

    it('rejects an underpayment before the atomic approval RPC', async () => {
        const rpc = configureApprovalAttempt();
        const res = await PATCH(makePatchReq({
            status: 'approved',
            instapayReference: 'IP-REF-UNDERPAID',
            submittedAmount: 1149.99,
            submittedCurrency: 'EGP',
        }), { params: Promise.resolve({ id: 'rc-1' }) });

        expect(res.status).toBe(422);
        expect(rpc).not.toHaveBeenCalled();
    });

    it('rejects a mismatched submitted currency before the atomic approval RPC', async () => {
        const rpc = configureApprovalAttempt();
        const res = await PATCH(makePatchReq({
            status: 'approved',
            instapayReference: 'IP-REF-WRONG-CURRENCY',
            submittedAmount: 1150,
            submittedCurrency: 'USD',
        }), { params: Promise.resolve({ id: 'rc-1' }) });

        expect(res.status).toBe(422);
        expect(rpc).not.toHaveBeenCalled();
    });

    it('approves a submitted receipt via the atomic RPC and reports the settled order', async () => {
        let rpcArgs: Record<string, unknown> | null = null;
        configTable('payment_receipts', () => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    maybeSingle: vi.fn(async () => ({
                        data: {
                            id: 'rc-1',
                            order_id: 'o-1',
                            status: 'under_review',
                            payment_method: 'instapay',
                            amount: 1150,
                            currency: 'EGP',
                        },
                        error: null,
                    })),
                })),
            })),
        }));

        (createClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
            from: vi.fn((table: string) => {
                const b = tableBehaviors.get(table);
                return b ? b() : {};
            }),
            rpc: vi.fn(async (fn: string, args: Record<string, unknown>) => {
                expect(fn).toBe('approve_instapay_receipt');
                rpcArgs = args;
                return {
                    data: {
                        success: true,
                        receipt: { id: 'rc-1', status: 'approved' },
                        order_status: 'processing',
                        settlement: { payment_status: 'paid' },
                    },
                    error: null,
                };
            }),
            storage: { from: vi.fn() },
        });

        const res = await PATCH(makePatchReq({
            status: 'approved',
            reviewNotes: 'looks good',
            instapayReference: 'IP-REF-1',
            submittedAmount: 1150,
            submittedCurrency: 'EGP',
        }), {
            params: Promise.resolve({ id: 'rc-1' }),
        });

        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body.success).toBe(true);
        expect(body.orderStatus).toBe('processing');
        expect(rpcArgs).toMatchObject({
            p_receipt_id: 'rc-1',
            p_admin_id: 'admin-1',
            p_instapay_reference: 'IP-REF-1',
            p_submitted_amount: 1150,
            p_submitted_currency: 'EGP',
            p_review_notes: 'looks good',
        });
    });

    it('answers 503 + BILLING_MIGRATION_PENDING when approve_instapay_receipt is missing', async () => {
        // Pre-migration database: the RPC (or entitlements.tier_id it writes) is absent.
        // Nothing is settled, so this must not look like a plain approval failure.
        configTable('payment_receipts', () => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    maybeSingle: vi.fn(async () => ({
                        data: {
                            id: 'rc-1',
                            order_id: 'o-1',
                            status: 'under_review',
                            payment_method: 'instapay',
                            amount: 1150,
                            currency: 'EGP',
                        },
                        error: null,
                    })),
                })),
            })),
        }));

        (createClient as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
            from: vi.fn((table: string) => {
                const b = tableBehaviors.get(table);
                return b ? b() : {};
            }),
            rpc: vi.fn(async () => ({
                data: null,
                error: {
                    code: 'PGRST202',
                    message: 'Could not find the function public.approve_instapay_receipt(p_receipt_id) in the schema cache',
                },
            })),
            storage: { from: vi.fn() },
        });

        const res = await PATCH(makePatchReq({
            status: 'approved',
            instapayReference: 'IP-REF-1',
            submittedAmount: 1150,
            submittedCurrency: 'EGP',
        }), {
            params: Promise.resolve({ id: 'rc-1' }),
        });

        expect(res.status).toBe(503);
        const body = await res.json();
        expect(body.code).toBe('BILLING_MIGRATION_PENDING');
        expect(body.missing).toBe('approve_instapay_receipt');
        expect(body.error).toMatch(/migration/i);
    });

    it('rejects a receipt and settles order to cancelled + payment_status=failed', async () => {
        let orderUpdate: Record<string, unknown> | null = null;
        configTable('payment_receipts', () => ({
            select: () => ({
                eq: () => ({
                    maybeSingle: vi.fn(async () => ({
                        data: { id: 'rc-1', order_id: 'o-1', status: 'submitted_for_review', payment_method: 'instapay', amount: 1150, currency: 'EGP' },
                        error: null,
                    })),
                }),
            }),
            update: vi.fn(() => ({
                eq: vi.fn(() => ({
                    select: vi.fn(() => ({
                        single: vi.fn(async () => ({
                            data: { id: 'rc-1', status: 'rejected', order_id: 'o-1', payment_method: 'instapay', amount: 1150, currency: 'EGP', reviewed_by: 'admin-1', rejection_reason: 'amount mismatch' },
                            error: null,
                        })),
                    })),
                })),
            })),
        }));
        configTable('orders', () => ({
            update: vi.fn((fields: Record<string, unknown>) => {
                orderUpdate = fields;
                return { eq: vi.fn(() => Promise.resolve({ error: null })) };
            }),
        }));
        const res = await PATCH(makePatchReq({ status: 'rejected', rejectionReason: 'amount mismatch' }), {
            params: Promise.resolve({ id: 'rc-1' }),
        });
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body.orderStatus).toBe('cancelled');
        expect(orderUpdate).toMatchObject({ status: 'cancelled', payment_status: 'failed' });
    });

    it('returns 404 for a signed URL when the receipt has no stored file', async () => {
        configTable('payment_receipts', () => ({
            select: () => ({
                eq: () => ({
                    maybeSingle: vi.fn(async () => ({
                        data: { id: 'rc-1', receipt_path: null },
                        error: null,
                    })),
                }),
            }),
        }));
        const res = await getReceiptUrl(new NextRequest('http://localhost/api/admin/payment-receipts/rc-1/receipt'), {
            params: Promise.resolve({ id: 'rc-1' }),
        });
        expect(res.status).toBe(404);
    });

    it('lists receipts from the admin review view and applies the status filter', async () => {
        let usedFilter: string | null = null;
        const rows = [{ id: 'rc-1', status: 'submitted_for_review' }];
        configTable('admin_instapay_review_detail', () => {
            const result = Promise.resolve({ data: rows, error: null, count: 1 });
            const builder: any = {
                select: vi.fn(() => builder),
                order: vi.fn(() => builder),
                range: vi.fn(() => builder),
                eq: vi.fn((_col: string, val: string) => {
                    usedFilter = val;
                    return builder;
                }),
                then: (resolve: any, reject: any) => result.then(resolve, reject),
            };
            return builder;
        });

        const res = await getList(new NextRequest('http://localhost/api/admin/payment-receipts?status=submitted_for_review'));
        expect(res.status).toBe(200);
        const body = await res.json();
        expect(body.success).toBe(true);
        expect(body.receipts).toHaveLength(1);
        expect(body.pagination.total).toBe(1);
        expect(usedFilter).toBe('submitted_for_review');
    });
});