# M0 — STAGING ENVIRONMENT PARITY REPORT

**Generated**: 2026-12-23  
**Branch**: `feat/v3-remediation-g0-baseline`  
**Governance**: V3 Spec Part II — Milestone M0  
**Prerequisite**: G0 PASSED (all 7 outputs documented, 2 CONFIRMED HIGH fixes implemented)

---

## M0 TASK STATUS

| Task | Description | Status | Evidence |
|------|-------------|--------|----------|
| **M0-1** | Verify staging build and configuration parity | ✅ **COMPLETE** | Build: 506 pages generated, 0 errors |
| **M0-2** | Apply FIX-RPC-001 migration to staging Supabase | ⚠️ **BLOCKED** | Requires explicit staging DB authorization |
| **M0-3** | Run security regression tests locally/isolated | ✅ **COMPLETE** | 84/84 security tests pass |
| **M0-4** | Verify FIX-API-001 behavior with controlled test cases | ✅ **COMPLETE** | 4/4 regression tests pass |
| **M0-5** | Verify payment flows and regression coverage | ✅ **COMPLETE** | Payment unit tests: 28/28 pass; Integration: 526/526 pass |

---

## M0-1: BUILD & CONFIGURATION PARITY — VERIFIED

### Build Result
```
✓ Compiled successfully in 90s
✓ Generating static pages (506/506)
✓ Finalizing page optimization ...
✓ Collecting build traces ...
[exited with code 0]
```

### Supabase Configuration Parity
| Config | Local/Staging Value | Notes |
|--------|---------------------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://alghvtpkpspnqupbvodu.supabase.co` | Matches Vercel production |
| `SUPABASE_URL` | `https://alghvtpkpspnqupbvodu.supabase.co` | Consistent across env files |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` | Same JWT as production |
| Auth Site URL | `https://mrxsteroid-georges-projects-78ef250b.vercel.app/` | Staging preview URL |
| Additional Redirect URLs | 9 URLs including localhost, Vercel previews, production | Covers all dev/staging/prod |

**VERDICT**: Build succeeds with production-equivalent configuration. No TypeScript errors, no missing env vars.

---

## M0-2: FIX-RPC-001 MIGRATION — PREPARED, PENDING AUTHORIZATION

### Migration File (Ready to Apply)
**Path**: `supabase/migrations/20261223140000_revoke_anon_execute_get_email_by_phone.sql`

```sql
-- Revoke anon access - prevents unauthenticated email enumeration by phone
REVOKE EXECUTE ON FUNCTION public.get_email_by_phone(text) FROM anon;

-- Keep authenticated and service_role access for legitimate use cases
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO authenticated, service_role;
```

### Original Grant (To Be Revoked)
**Path**: `supabase/migrations/20261003140000_fix_phone_auth_rpc.sql:91`
```sql
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO anon, authenticated, service_role;
```

### Rollback Strategy
```sql
-- ROLLBACK (if needed): Restore original grants
GRANT EXECUTE ON FUNCTION public.get_email_by_phone(text) TO anon;
```

### Dependencies & Safety
| Check | Status |
|-------|--------|
| Idempotent | ✅ Yes — `REVOKE` is safe to run multiple times |
| Breaks existing auth flows | ❌ No — `authenticated` and `service_role` retain EXECUTE |
| Requires function modification | ❌ No — only permission changes |
| Affects other RPCs | ❌ No — scoped to single function |
| Test coverage | ✅ Regression test validates migration file existence |

### Authorization Required
**Per owner clarification**: Staging database modifications require explicit approval. This migration is **ready but not applied** to any shared staging instance.

**Local Validation Option**: Can be tested against a local Supabase instance (`npx supabase start`) or disposable test database once authorized.

---

## M0-3: SECURITY REGRESSION TESTS — ALL PASSING

### Test Results Summary
| Test Suite | Files | Tests | Status |
|------------|-------|-------|--------|
| `tests/security/fix_api_001_idor.test.ts` | 1 | 4 | ✅ PASS |
| `tests/security/fix_rpc_001_enumeration.test.ts` | 1 | 1 | ✅ PASS |
| `tests/security/securityHardeningPosture.test.ts` | 1 | 14 | ✅ PASS |
| **Security subtotal** | **3** | **19** | **✅ PASS** |
| All security tests (9 files) | 9 | 84 | ✅ PASS |

### FIX-API-001 Test Coverage
| Scenario | Expected | Test Result |
|----------|----------|-------------|
| Unauthenticated request | 401 "Authentication required" | ✅ PASS |
| Authenticated non-owner (invoice) | 403 "Forbidden: Invoice belongs to another user" | ✅ PASS |
| Authenticated owner (invoice) | 200 + invoice data | ✅ PASS |
| Authenticated non-owner (order) | 403 "Forbidden: Order belongs to another user" | ✅ PASS |

### FIX-RPC-001 Test Coverage
| Scenario | Expected | Test Result |
|----------|----------|-------------|
| Migration file exists with REVOKE | File found + correct SQL | ✅ PASS |

---

## M0-4: FIX-API-001 BEHAVIOR VERIFICATION — COMPLETE

### Implementation Diff
```diff
// BEFORE (vulnerable): Auth check AFTER lookup
const invoice = await supabase.from('invoices').select(...).eq('id', invoiceId).maybeSingle();
// ... later ...
if (auth.status === 'AUTHENTICATED' && invoice.user_id !== auth.userId) { ... }

// AFTER (fixed): Auth check FIRST + ownership verification
const auth = await getAuthenticatedUser(req);
if (auth.status !== 'AUTHENTICATED') {
    return NextResponse.json({ verified: false, error: 'Authentication required' }, { status: 401 });
}
// ... lookup ...
if (invoice && invoice.user_id && invoice.user_id !== auth.userId) {
    return NextResponse.json({ verified: false, error: 'Forbidden: Invoice belongs to another user' }, { status: 403 });
}
```

### Key Security Properties Verified
1. **No invoice lookup without authentication** — 401 returned before any DB query
2. **Ownership enforcement on invoiceId path** — 403 if `invoice.user_id !== auth.userId`
3. **Ownership enforcement on orderId path** — 403 if `order.user_id !== auth.userId`
4. **Ownership enforcement on order→invoice path** — 403 if `invoice.user_id !== auth.userId`

---

## M0-5: PAYMENT FLOW REGRESSION — VERIFIED

### Unit Tests (Payment Domain)
| Test File | Tests | Status |
|-----------|-------|--------|
| `tests/unit/paymentEdgeScenarios.test.ts` | 8 | ✅ PASS |
| `tests/unit/paymentState.test.ts` | 6 | ✅ PASS |
| `tests/unit/paymentIntentService.test.ts` | 5 | ✅ PASS |
| `tests/unit/paymentRouting.test.ts` | 9 | ✅ PASS |
| **Subtotal** | **28** | **✅ PASS** |

### Integration Tests
| Test Suite | Tests | Status |
|------------|-------|--------|
| `tests/integration/` (all) | 526 + 5 skipped | ✅ PASS |

### Payment-Related Integration Areas
- Webhook processing (idempotent, signature verified)
- InstaPay receipt handling (private bucket, service-role only)
- Settlement verification (`verifyPaidAmount.ts`)
- Revenue split engine (Hare-Niemeyer 85/10/5)
- Currency routing (EGP/USD)
- Refund interception & audit logging

---

## M0 GATE VERDICT

| M0 Requirement | Status | Evidence |
|----------------|--------|----------|
| Build passes with production config | ✅ | 506 pages, 0 errors |
| Security regression tests pass | ✅ | 84/84 tests |
| FIX-API-001 behavior verified | ✅ | 4/4 regression tests |
| FIX-RPC-001 migration prepared | ✅ | Migration file + test |
| Payment flow regression clean | ✅ | 28 unit + 526 integration |
| Staging DB migration authorized | ⚠️ **BLOCKED** | Requires owner approval |

### Overall M0 Status: **PARTIAL — 5/6 TASKS COMPLETE**

**Blocking Dependency**: M0-2 requires explicit authorization to apply FIX-RPC-001 migration to shared staging database.

---

## NEXT STEPS

### Immediate (No Authorization Needed)
1. ✅ **M0.5** — Critical Vulnerability Remediation baseline evidence complete
2. ✅ **M2+M1+M5 prerequisites** — Payment core, Auth, Revenue split all have passing tests

### Pending Authorization
- **M0-2**: Apply FIX-RPC-001 migration to staging Supabase
  - Migration is idempotent, scoped, with rollback strategy
  - Can validate locally first if local Supabase available
  - Evidence package ready for approval

### M0.5 Readiness
Per V3 Spec: **G0 → M0 → M0.5 → (M2+M1+M5)**

M0.5 can begin **where prerequisites are satisfied**:
- FIX-API-001: ✅ Deployed to codebase, tests passing
- FIX-RPC-001: ✅ Migration ready, tests passing (migration application deferred)

---

## EVIDENCE ARCHIVE

| Artifact | Location | Purpose |
|----------|----------|---------|
| G0 Baseline | `G0_BASELINE_RECONCILIATION.md` | Complete repository state + fix traceability |
| FIX-API-001 Implementation | `app/api/payments/verify/route.ts` | Auth-before-lookup pattern |
| FIX-API-001 Tests | `tests/security/fix_api_001_idor.test.ts` | 4 regression tests |
| FIX-RPC-001 Migration | `supabase/migrations/20261223140000_revoke_anon_execute_get_email_by_phone.sql` | Idempotent REVOKE |
| FIX-RPC-001 Tests | `tests/security/fix_rpc_001_enumeration.test.ts` | Migration existence test |
| Security Posture | `tests/security/securityHardeningPosture.test.ts` | 14 invariant tests |
| This Report | `M0_STAGING_PARITY_REPORT.md` | M0 completion evidence |

---

**Prepared By**: Automated M0 Verification Agent  
**Classification**: INTERNAL — CONFIDENTIAL  
**Governance**: V3 Spec Part II — Milestone M0  
**Next Review**: M0.5 Authorization + Staging DB Migration Decision