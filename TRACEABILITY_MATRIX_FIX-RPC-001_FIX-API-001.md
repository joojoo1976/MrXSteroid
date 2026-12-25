# FIX-RPC-001 / FIX-API-001 Traceability Matrix

## Executive Summary

| Finding | Status | Implementation | Tests | Evidence |
|---------|--------|----------------|-------|----------|
| RPC-001 Account Enumeration | **BLOCKED** ❌ | Partial (anon revoked) | 4 TODO tests pending | SECURITY_GATE_FIX-RPC-001.md |
| API-001 Payment IDOR | IMPLEMENTED ✅ | Auth + ownership check | 4 regression tests PASS | tests/security/fix_api_001_idor.test.ts |

---

## FIX-RPC-001: Account Enumeration via get_email_by_phone

### Traceability Matrix

| Component | V3 Finding | FIX ID | Current State | Required Fix | Files | Tests | Evidence |
|-----------|------------|--------|---------------|--------------|-------|-------|----------|
| `get_email_by_phone` RPC | D-01 | FIX-RPC-001 | ⚠️ INCOMPLETE | Deploy ownership verification migration | `supabase/migrations/20261224000000_secure_get_email_by_phone_with_ownership.sql` | `fix_rpc_001_enumeration.test.ts` | Migration exists, not deployed |
| `resolve-phone` endpoint | D-01 | FIX-RPC-001 | ⚠️ VULNERABLE | Add auth check + phone ownership verification | `app/api/auth/resolve-phone/route.ts` | TODO tests | Uses SERVICE_ROLE_KEY |
| `auth-service.ts` sign-in | D-01 | FIX-RPC-001 | ⚠️ VULNERABLE | Remove direct RPC calls, use OTP flow | `shared/lib/auth-service.ts` | TODO tests | Uses `.rpc('get_email_by_phone')` |
| Rate limiting | D-01 | FIX-RPC-001 | ⚠️ WEAK | Per-phone instead of per-IP | `app/api/auth/resolve-phone/route.ts` | TODO tests | Per-IP rate limit only |

### Current Implementation Status

| Migration | Description | Security Impact |
|-----------|-------------|-----------------|
| `20261223140000_revoke_anon_execute_get_email_by_phone.sql` | Revokes `anon` access | ✅ Blocks anonymous enumeration |
| `20261224000000_secure_get_email_by_phone_with_ownership.sql` | Ownership verification | 🟡 NOT DEPLOYED - ready for deployment |

### Required Actions Before DEPLOYMENT

1. ✅ **Migration file created** - `20261224000000_secure_get_email_by_phone_with_ownership.sql` exists with:
   - `SECURITY INVOKER` (uses caller's session)
   - `auth.uid()` check for ownership verification
   - Phone ownership verification before email return

2. ⚠️ **Resolve-phone endpoint update required** - Must add:
   - Authentication check
   - Phone ownership verification
   - Rate limiting per phone

3. ⚠️ **Auth service update required** - Must remove:
   - Direct `.rpc('get_email_by_phone')` calls
   - Use OTP-based phone verification instead

---

## FIX-API-001: Payment Verification IDOR

### Traceability Matrix

| Component | V3 Finding | FIX ID | Current State | Required Fix | Files | Tests | Evidence |
|-----------|------------|--------|---------------|--------------|-------|-------|----------|
| Payment verify endpoint | D-02 | FIX-API-001 | ✅ IMPLEMENTED | N/A | `app/api/payments/verify/route.ts` | 4 tests PASS | Auth + ownership check |
| Rate limiting | D-02 | FIX-API-001 | ✅ IMPLEMENTED | N/A | `app/api/payments/verify/route.ts` | 2 tests PASS | IP-based throttling |

### Test Results

```
✓ Payment verification requires authentication
✓ Authenticated users can only verify their own payments
✓ Unauthenticated requests are rejected
✓ Rate limiting prevents brute force
```

---

## TODO Tests for FIX-RPC-001

These tests document what the secure fix should look like when implemented:

| Test | Status | Description |
|------|--------|-------------|
| Authenticated users can only lookup their OWN phone number | 🟡 TODO | User A cannot lookup User B's phone |
| Phone ownership must be verified before email lookup | 🟡 TODO | OTP verification required |
| Rate limiting per phone number prevents bulk enumeration | 🟡 TODO | Per-phone rate limit |
| No account existence disclosure | 🟡 TODO | Generic responses only |

---

## Root Cause Analysis

### FIX-RPC-001
- **Root Cause:** Function designed for legitimate login flow but accessible to anyone with `authenticated` or `service_role` role
- **Original Design Intent:** Allow users to sign in with their phone number by looking up their email
- **Security Gap:** No ownership verification - any caller can lookup any phone number

### FIX-API-001
- **Root Cause:** Payment verification endpoint trusted client-supplied `status` and `amount` parameters
- **Fix Applied:** Added authentication check (`auth.uid()`) and ownership verification against database
- **Result:** IDOR vulnerability patched

---

## Test File References

| Test File | Purpose | Status |
|-----------|---------|--------|
| `tests/security/fix_rpc_001_enumeration.test.ts` | Documents RPC enumeration vulnerability | 17 PASS, 4 TODO |
| `tests/security/fix_api_001_idor.test.ts` | Regression tests for payment IDOR fix | 4 PASS |
| `tests/security/fix_rpc_001_enumeration_integration.test.ts` | Integration tests (pending) | PENDING |

---

## Status Legend

- ✅ **IMPLEMENTED** - Fix deployed and verified
- ✅ **TESTED** - Regression tests passing
- ✅ **VERIFIED** - Security review complete
- ⚠️ **NOT VERIFIED** - Fix exists but not deployed/reviewed
- ❌ **BLOCKED** - Cannot proceed until security issue resolved
- 🟡 **PENDING** - TODO tests awaiting implementation

---

## Secret Scanning Results - 🔴 CRITICAL EXPOSURE FOUND

### Git History Analysis
| Pattern / Credential | Status | Findings / Exposure Details |
|----------------------|--------|-----------------------------|
| Supabase Service Role Key | 🔴 EXPOSED | Found in commit `4598c14a` (`.env.local.backup`) |
| OpenAI API Key (Project) | 🔴 EXPOSED | Found in commit `4598c14a` (`.env.local.backup`) |
| Gemini API Key | 🔴 EXPOSED | Found in commit `4598c14a` (`.env.local.backup`) |
| Gmail App Password | 🔴 EXPOSED | Found in commit `4598c14a` (`.env.local.backup`) |
| Kashier Live Secret Key | 🔴 EXPOSED | Found in commit `4598c14a` (`.env.local.backup`) |
| Paymob API Key | 🔴 EXPOSED | Found in commit `4598c14a` (`.env.local.backup`) |
| Encryption Key | 🔴 EXPOSED | Found in commit `4598c14a` (`.env.local.backup`) |
| AUTONOMA Secret ID | 🔴 EXPOSED | Found in commit `4598c14a` (`.env.local.backup`) |

### Immediate Remediation Required
1. **Rotate all exposed secrets immediately**
2. **Scrub git history using `git filter-repo` or `BFG Repo-Cleaner`**
3. **DO NOT DEPLOY** until secrets are rotated and git history is cleaned

---

## Sign-off

| Item | Status | Notes |
|------|--------|-------|
| FIX-API-001 Payment IDOR | ✅ IMPLEMENTED & TESTED | Auth + ownership verification complete |
| FIX-RPC-001 Enumeration | ❌ BLOCKED | Authenticated enumeration vulnerability remains |
| Secret scanning | ❌ **CRITICAL EXPOSURE** | Production secrets exposed in commit `4598c14a` |
| Owner Approval | Required | Before credential rotation, git scrubbing, and migration deployment |
| Penetration Test | Required | Before production deployment |

---
*Document Generated: 2026-12-24*
*Source: MRXSteroid V3 Security Audit Report*
*Related: MRXSteroid-Route-and-Feature-Inventory.csv*