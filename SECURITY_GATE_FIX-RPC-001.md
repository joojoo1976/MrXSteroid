# FIX-RPC-001: Security Gate Report

## ACCEPTANCE STATUS: BLOCKED ❌

**DO NOT DEPLOY** - Security vulnerability still present.

---

## Vulnerability Summary

**Title:** Account Enumeration via `get_email_by_phone`

**Severity:** Medium-High

**Description:** Authenticated users (and the `/api/auth/resolve-phone` endpoint using service_role key) can enumerate any phone number's associated email address without proving ownership of that phone number.

---

## Current State Analysis

### 1. Migration Status

| Migration | Status | Details |
|-----------|--------|---------|
| `20261223140000_revoke_anon_execute_get_email_by_phone.sql` | ✅ Applied | Revokes anon access to `get_email_by_phone` |
| `20261224000000_secure_get_email_by_phone_with_ownership.sql` | ⚠️ Created | Secure version with ownership verification |

### 2. Remaining Vulnerabilities

| Vector | Status | Details |
|--------|--------|---------|
| **Anonymous enumeration** | ✅ FIXED | Migration revokes `EXECUTE` from `anon` role |
| **Authenticated enumeration via RPC** | ⚠️ UNADDRESSED | `authenticated` role still has `EXECUTE` privilege |
| **Service role endpoint** | ⚠️ VULNERABLE | `/api/auth/resolve-phone` uses `SUPABASE_SERVICE_ROLE_KEY` |

### 3. Attack Vectors

#### Vector A: Authenticated User Enumeration
- User A authenticates with their account
- User A calls `get_email_by_phone` RPC with User B's phone number
- User A receives User B's email address
- **Impact:** Attackers can harvest email addresses of all users

#### Vector B: Public API Endpoint
- Attacker calls `/api/auth/resolve-phone` with any phone number
- Endpoint uses `SERVICE_ROLE_KEY` which bypasses all RLS
- Attacker receives associated email immediately
- **Impact:** Complete bypass of authentication-based protections

---

## Required Fixes Before DEPLOYMENT

### Fix Option 1: Secure RPC with Ownership Verification
Deploy `20261224000000_secure_get_email_by_phone_with_ownership.sql` and update:
- Revoke `authenticated` from current migration
- Grant `authenticated` to secure migration (only allows own phone lookup)

### Fix Option 2: Remove Service Role from Resolve-Phone Endpoint
Modify `/api/auth/resolve-phone/route.ts`:
- Authenticate caller before processing
- Verify caller owns the phone number being queried
- Remove or restrict `SUPABASE_SERVICE_ROLE_KEY` usage

### Fix Option 3: OTP-Based Phone Verification Flow
Implement OTP flow before email lookup:
1. User provides phone number
2. System sends OTP to that phone
3. User provides OTP
4. Only then is email lookup allowed

---

## Testing Requirements

The following TODO tests must be implemented and passing:

```typescript
it.todo('SECURE: Authenticated users can only lookup their OWN phone number');
it.todo('SECURE: Phone ownership must be verified before email lookup');
it.todo('SECURE: Rate limiting per phone number prevents bulk enumeration');
it.todo('SECURE: No account existence disclosure');
```

---

## Files Requiring Changes

| File | Status | Required Action |
|------|--------|-----------------|
| `supabase/migrations/20261223140000_revoke_anon_execute_get_email_by_phone.sql` | ✅ PASS | None |
| `supabase/migrations/20261224000000_secure_get_email_by_phone_with_ownership.sql` | ⚠️ READY | Deploy as replacement |
| `app/api/auth/resolve-phone/route.ts` | ⚠️ VULNERABLE | Add authentication check + ownership verification |
| `shared/lib/auth-service.ts` | ⚠️ VULNERABLE | Remove direct RPC calls, use proper auth flow |

---

## Sign-off Checklist

- [ ] Migration for secure RPC deployed
- [ ] Resolve-phone endpoint updated with auth check
- [ ] Auth service updated to not use direct RPC
- [ ] Rate limiting per phone number implemented
- [ ] All security tests passing
- [ ] Penetration testing completed
- [ ] **OWNER APPROVAL GRANTED**

---

## References

- V3 Finding: D-01 Account Enumeration via RPC
- FIX-RPC-001 Remediation Plan
- Security test suite: `tests/security/fix_rpc_001_enumeration.test.ts`

---
*Generated: 2026-12-24*
*Reporter: Claude Security Audit*