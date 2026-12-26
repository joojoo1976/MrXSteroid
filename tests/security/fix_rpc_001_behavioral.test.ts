import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/auth/resolve-phone/route';
import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

vi.mock('@supabase/supabase-js', () => ({
    createClient: vi.fn(),
}));

describe('FIX-RPC-001: Behavioral Security Tests for resolve-phone endpoint', () => {
    let mockSupabase: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockSupabase = {
            auth: {
                getUser: vi.fn(),
            },
            from: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn(),
            rpc: vi.fn(),
        };
        (createClient as any).mockReturnValue(mockSupabase);

        process.env.SUPABASE_URL = 'http://localhost';
        process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-key';
    });

    it('rejects unauthenticated caller attempting cross-user phone lookup or provides generic response', async () => {
        mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: new Error('Not authenticated') });
        mockSupabase.rpc.mockResolvedValue({ data: null, error: null });

        const req = new NextRequest('http://localhost/api/auth/resolve-phone', {
            method: 'POST',
            body: JSON.stringify({ phone: '+966500000001' }),
            headers: { 'content-type': 'application/json' }
        });

        const res = await POST(req);
        const data = await res.json();

        // Even if anonymous, endpoint returns generic success message to prevent enumeration
        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.email).toBeNull();
        expect(data.message).toContain('If the phone exists');
    });

    it('denies authenticated user A attempting to lookup user B phone (403 Forbidden)', async () => {
        // Authenticated as User A
        mockSupabase.auth.getUser.mockResolvedValue({
            data: { user: { id: 'user_a_id', email: 'a@example.com' } },
            error: null
        });

        // User A's profile has phone +966500000001
        mockSupabase.single.mockResolvedValue({
            data: { phone_number: '+966500000001' },
            error: null
        });

        // User A attempts to query User B's phone (+966500000002)
        const req = new NextRequest('http://localhost/api/auth/resolve-phone', {
            method: 'POST',
            body: JSON.stringify({ phone: '+966500000002' }),
            headers: {
                'content-type': 'application/json',
                'authorization': 'Bearer mock-token-user-a'
            }
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(403);
        expect(data.success).toBe(false);
        expect(data.error).toContain('Access denied: can only lookup your own phone number');
    });

    it('allows authenticated user A to lookup their own verified phone number', async () => {
        mockSupabase.auth.getUser.mockResolvedValue({
            data: { user: { id: 'user_a_id', email: 'a@example.com' } },
            error: null
        });

        mockSupabase.single.mockResolvedValue({
            data: { phone_number: '+966500000001' },
            error: null
        });

        mockSupabase.rpc.mockResolvedValue({
            data: 'a@example.com',
            error: null
        });

        const req = new NextRequest('http://localhost/api/auth/resolve-phone', {
            method: 'POST',
            body: JSON.stringify({ phone: '+966500000001' }),
            headers: {
                'content-type': 'application/json',
                'authorization': 'Bearer mock-token-user-a'
            }
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.success).toBe(true);
        expect(data.email).toBe('a@example.com');
    });

    it('enforces rate limiting on repeated phone lookup requests', async () => {
        mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null });

        // Fire 6 requests for the same phone number (limit is 5 per hour)
        let lastRes: Response = new Response();
        for (let i = 0; i < 6; i++) {
            const req = new NextRequest('http://localhost/api/auth/resolve-phone', {
                method: 'POST',
                body: JSON.stringify({ phone: '+966599999999' }),
                headers: { 'content-type': 'application/json', 'x-forwarded-for': `192.168.1.${i}` }
            });
            lastRes = await POST(req);
        }

        expect(lastRes.status).toBe(429);
        const data = await lastRes.json();
        expect(data.error).toContain('Too many lookups for this phone number');
    });
});
