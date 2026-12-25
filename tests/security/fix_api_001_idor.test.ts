import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET } from '@/app/api/payments/verify/route';
import { NextRequest } from 'next/server';
import { getAuthenticatedUser } from '@/server/auth/resolveUser';
import { createClient } from '@supabase/supabase-js';

// Mock the auth and supabase
vi.mock('@/server/auth/resolveUser', () => ({
    getAuthenticatedUser: vi.fn(),
}));

vi.mock('@supabase/supabase-js', () => ({
    createClient: vi.fn(),
}));

describe('FIX-API-001: Payment Verification IDOR Regression Tests', () => {
    let mockSupabase: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockSupabase = {
            from: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            or: vi.fn().mockReturnThis(),
            maybeSingle: vi.fn(),
            single: vi.fn(),
        };
        (createClient as any).mockReturnValue(mockSupabase);

        // Default environment variables for the test
        process.env.SUPABASE_URL = 'http://localhost';
        process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-key';
    });

    it('returns 401 if user is not authenticated', async () => {
        (getAuthenticatedUser as any).mockResolvedValue({
            status: 'UNAUTHENTICATED'
        });

        const req = new NextRequest('http://localhost/api/payments/verify?invoiceId=inv_123');
        const res = await GET(req);

        expect(res.status).toBe(401);
        const data = await res.json();
        expect(data.error).toBe('Authentication required');
    });

    it('returns 403 if user attempts to access an invoice they do not own', async () => {
        // Authenticated as user_A
        (getAuthenticatedUser as any).mockResolvedValue({
            status: 'AUTHENTICATED',
            user: { id: 'user_A' },
            userId: 'user_A'
        });

        // Invoice belongs to user_B
        mockSupabase.maybeSingle.mockResolvedValue({
            data: { id: 'inv_123', user_id: 'user_B' },
            error: null
        });

        const req = new NextRequest('http://localhost/api/payments/verify?invoiceId=inv_123');
        const res = await GET(req);

        expect(res.status).toBe(403);
        const data = await res.json();
        expect(data.error).toBe('Forbidden: Invoice belongs to another user');
    });

    it('allows access if user owns the invoice', async () => {
        // Authenticated as user_A
        (getAuthenticatedUser as any).mockResolvedValue({
            status: 'AUTHENTICATED',
            user: { id: 'user_A' },
            userId: 'user_A'
        });

        // Invoice belongs to user_A
        mockSupabase.maybeSingle.mockResolvedValue({
            data: { id: 'inv_123', user_id: 'user_A', status: 'pending', amount: 100 },
            error: null
        });

        const req = new NextRequest('http://localhost/api/payments/verify?invoiceId=inv_123');

        const res = await GET(req);

        // Should pass ownership check
        expect(res.status).not.toBe(401);
        expect(res.status).not.toBe(403);
    });

    it('handles order lookup and verifies ownership via order.user_id', async () => {
        (getAuthenticatedUser as any).mockResolvedValue({
            status: 'AUTHENTICATED',
            user: { id: 'user_A' },
            userId: 'user_A'
        });

        // Order belongs to user_B
        mockSupabase.maybeSingle.mockResolvedValue({
            data: { id: 'order_123', user_id: 'user_B' },
            error: null
        });

        const req = new NextRequest('http://localhost/api/payments/verify?orderId=order_123');
        const res = await GET(req);

        expect(res.status).toBe(403);
        const data = await res.json();
        expect(data.error).toBe('Forbidden: Order belongs to another user');
    });
});
