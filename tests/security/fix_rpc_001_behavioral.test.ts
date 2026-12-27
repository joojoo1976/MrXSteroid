import { describe, it, expect, vi, beforeEach } from 'vitest';
import { POST } from '@/app/api/auth/resolve-phone/route';
import { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

vi.mock('@supabase/supabase-js', () => ({
    createClient: vi.fn(),
}));
vi.mock('@/lib/ratelimit', () => ({
    enforceRateLimit: vi.fn(async () => ({ success: true })),
    clientIp: vi.fn(() => '127.0.0.1'),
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
            maybeSingle: vi.fn(),
            rpc: vi.fn(),
        };
        (createClient as any).mockReturnValue(mockSupabase);

        process.env.SUPABASE_URL = 'http://localhost';
        process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-key';
        delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    });

    it('returns generic error for unauthenticated caller (no enumeration)', async () => {
        const req = new NextRequest('http://localhost/api/auth/resolve-phone', {
            method: 'POST',
            body: JSON.stringify({ phone: '+966500000001' }),
            headers: { 'content-type': 'application/json' }
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(403);
        expect(data).toEqual({ success: false, error: 'Unable to process request' });
        expect(mockSupabase.rpc).not.toHaveBeenCalled();
    });

    it('returns generic error when authenticated user attempts cross-user phone lookup (no enumeration)', async () => {
        mockSupabase.auth.getUser.mockResolvedValue({
            data: { user: { id: 'user_a_id', email: 'a@example.com' } },
            error: null
        });
        mockSupabase.maybeSingle.mockResolvedValue({
            data: { phone_number: '+966500000001', email: 'a@example.com' },
            error: null
        });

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
        expect(data).toEqual({ success: false, error: 'Unable to process request' });
        expect(mockSupabase.rpc).not.toHaveBeenCalled();
    });

    it('allows authenticated user to resolve their own verified phone number', async () => {
        mockSupabase.auth.getUser.mockResolvedValue({
            data: { user: { id: 'user_a_id', email: 'a@example.com' } },
            error: null
        });
        mockSupabase.maybeSingle.mockResolvedValue({
            data: { phone_number: '+966500000001', email: 'a@example.com' },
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
        expect(data).toEqual({ success: true, email: 'a@example.com' });
        expect(mockSupabase.rpc).not.toHaveBeenCalled();
    });

    it('fails closed when service role key is missing', async () => {
        delete process.env.SUPABASE_SERVICE_ROLE_KEY;

        const req = new NextRequest('http://localhost/api/auth/resolve-phone', {
            method: 'POST',
            body: JSON.stringify({ phone: '+966500000001' }),
            headers: { 'content-type': 'application/json', 'authorization': 'Bearer token' }
        });

        const res = await POST(req);
        const data = await res.json();

        expect(res.status).toBe(500);
        expect(data).toEqual({ success: false, error: 'Unable to process request' });
        expect(createClient).not.toHaveBeenCalled();
    });

    it('enforces rate limiting with generic response', async () => {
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
        expect(data).toEqual({ success: false, error: 'Unable to process request' });
    });
});
