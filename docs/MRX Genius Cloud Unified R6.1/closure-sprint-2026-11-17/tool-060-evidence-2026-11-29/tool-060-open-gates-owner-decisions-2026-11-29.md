# Tool 060 — Open Gates and Owner Decisions

- **Tool:** `mrx.tool.060-5-alpha-conversion-calculator`
- **Date:** 2026-11-29
- **Current status:** **CYCLE EXECUTED — NOT RELEASED**
- **Strict result:** 77/81 applicable = **95.06%**
- **Owner acceptance:** **NOT PROVIDED**

No gate below is approved by this report. Tests, a build, a browser screenshot or
a previous tool's closure cannot be inferred as owner approval.

## 1. Release-blocking gates

| ID | Gate | Authority | State | What would close it | Consequence if open |
|---|---|---|---|---|---|
| `ACC-R6.1-4.a` | Owner acceptance and release authorization | Product owner | **PENDING_OWNER** | Explicit written decision naming 060, the 77/81 scope and the three gaps | No release, no E4, no "done" claim |
| `D-C4-060` | Specialist evidence pack for DHT/testosterone interpretation | Medical/scientific reviewer | **OPEN** | Approved source pack with population, assay, uncertainty and explicit limits | Clinical/conversion outputs remain `NOT_AVAILABLE` |
| `D-CLIN-060` | Clinical sign-off for any interpretation | Qualified clinician | **OPEN** | Signed review of the pack and the exact wording | No diagnosis, band, range, target or risk output |
| `E4-060` | Authorized SSO/Preview/Deployment ID and live verification | Release engineering | **OPEN** | Authorized environment + deployment ID + live route capture | Evidence stays E3-local; no E4 claim |

## 2. Layer gaps (outside the strict numerator)

| ID | Gap | Authority | State | What would close it |
|---|---|---|---|---|
| `LAYER-GENIUS12-11` | Functional history box | Privacy/retention owner (W18) | **OPEN** | Approved retention/consent/storage design |
| `LAYER-GENIUS12-12-RATING` | Functional rating/feedback | Product owner + privacy | **OPEN** | Approved rating model, service and privacy review |
| `LAYER-DOMAIN-HM` | Clinical DHT/testosterone interpretation model | D-C4 + D-CLIN | **OPEN** | Approved clinical model and wording |

These three are counted as `PASS_WITH_GAP` in the ledger. They are not silently
moved to `NOT_APPLICABLE`, and the denominator remains 81 applicable rows.

## 3. Evidence/quality gates not owned by the product owner

| ID | Item | State | Note |
|---|---|---|---|
| `EV-FULL-SUITE` | Full repository 7,000+ test run | NOT RUN | Not claimed; focused + shared evidence is E3-local |
| `EV-A11Y` | Formal accessibility audit | NOT RUN | Semantic markup and mobile overflow checked only |
| `EV-ASSAY` | Real assay standardization validation | NOT POSSIBLE HERE | The tool is arithmetic, not an assay |
| `EV-PERF` | Load/performance test | NOT RUN | No new API or DB load |

## 4. Decisions requested from the owner

1. Accept or reject the bounded measured-ratio scope as the final 060 behavior.
2. Confirm that `NOT_AVAILABLE` for conversion and clinical interpretation is the
   intended product position until D-C4/D-CLIN exist.
3. Decide whether the three layer gaps (history, rating, clinical model) may
   remain open in a released tool, or whether release is blocked.
4. Provide the authorized E4 environment/deployment ID if E4 verification is
   required.
5. Do not treat the 95.06% as 100%; if a 100% target is mandatory, authorize work
   to close the three gaps or formally reduce the denominator with a new,
   auditable requirement decision.

## 5. What is not requested

- No permission to invent a conversion model.
- No permission to add doses, cycles, protocols, bands, ranges or confidence.
- No permission to reopen Tools 056–059.
- No permission to change historical reports, ledgers or SHAs.
- No permission to commit, push, merge, deploy, migrate or write to a database.

## 6. Release checklist (all must be true)

- [ ] `ACC-R6.1-4.a` explicit owner approval.
- [ ] D-C4 and D-CLIN approved, or scope explicitly limited to arithmetic and
      accepted as such.
- [ ] Three layer gaps accepted or closed.
- [ ] E4 environment authorized and live route verified.
- [ ] Final commit/release artifact reviewed (not performed in this cycle).
- [ ] No open P0/P1 safety finding.

Current checklist: **0 of 6 release items complete** (scope evidence exists, but
the approval/deployment items do not).

## 7. Verdict

**OPEN GATES RECORDED — RELEASE BLOCKED.** The cycle can close as an executed,
non-released cycle at 77/81; it cannot close as a release.
