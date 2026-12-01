import csv
import os

BASE = "docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17"
SOURCE = "docs/MRX Genius Cloud Unified R6.1/tool-039-requirements.csv"
OUT = os.path.join(BASE, "tool-056-atomic-ledger-2026-11-25.csv")
EVID = "docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-056-evidence-2026-11-25"

COMPONENT_SHA = "d7b59980efa19308a5ffcfdca79ea724465a096c550b7fadec7a3c46285431e8"
GENIUS_SHA = "c84ddd457400686b5ba45f520ed64700cab89c60f708050835f5f16a0870240a"
TEST_SHA = "b19c1e9cebfab694a37d839035e015cc783cc1df431f575b9bc87a65e69bbe36"
ENGINE_SHA = "3e11db857f5aab156e2390ca6488a937242c796c1aaa8652c615119e6f19e071"
ENGINE_TEST_SHA = "a83ed900253eab114a6055803432fa589465489f928e562eb95a0dfefc43aea2"
SCHEMA_SHA = "c51ce66f14ae8f0e09120f1dda1a40dbe639114e62ccbd23769fa2b8a998e92d"
ADAPTER_SHA = "a1a87314f866863d370a5e07beaf8370728ba8f7ade00e928f1a6421e0107f92"
CONTRACT_SHA = "5dd316daf853ac4199753ff471f5b33fe83fb0e9ff3369471df8f367e4d080c5"
CONTRACT_TEST_SHA = "e1398d84b64336a0beff072365360980278f2dd2d647bde2c8c51014888fd9c2"
PIPELINE_SHA = "4716387fac1d86a2b9d8ef2b73681b09399532fca953e35edde85edc3e2fa44c"
PIPELINE_TEST_SHA = "15f36e1f315f6b4aaf369bff60548e178770c5273e19aaa37f0ddc2195b956af"
P03_SHA = "a755a7d3c016ac5ea38c4c6d891ba294a6c7172ba11d6d3c8aa193442753ecca"
BATCH_SHA = "a34734edcd57f978a4393732ad96791bbbe63727c9034654fa74bb771cf14513"
I18N_SHA = "97f108e62e47cd0e67b5c8d85cc8b406d25baff006b6dd3d258707aeabccd1fa"
I18N_TEST_SHA = "62c118f2c3c2bce4ccde84e55bd52155b7b939111479e3560e748ef4aad3013e"

HEADER = [
    "req_id",
    "R6.1 reference",
    "applicability",
    "reason",
    "source file",
    "test assertion",
    "command",
    "result",
    "evidence path",
    "source SHA",
    "evidence level",
    "gap",
    "owner decision",
]

PASS = set("""
SPEC-R6.1-1.a SPEC-R6.1-1.b SPEC-R6.1-1.c SPEC-R6.1-1.d SPEC-R6.1-1.e SPEC-R6.1-1.f SPEC-R6.1-1.g
SPEC-R6.1-2.a SPEC-R6.1-2.b SPEC-R6.1-2.c SPEC-R6.1-2.d SPEC-R6.1-2.e SPEC-R6.1-2.g SPEC-R6.1-2.h
SPEC-R6.1-3.a SPEC-R6.1-3.b SPEC-R6.1-3.d SPEC-R6.1-3.f SPEC-R6.1-3.h
SPEC-R6.1-4.h SPEC-R6.1-4.i SPEC-R6.1-6.d
ACC-R6.1-1.a ACC-R6.1-1.b
ACC-R6.1-3.a ACC-R6.1-3.b ACC-R6.1-3.c ACC-R6.1-3.d
LAYER-CORE5-C2
LAYER-GENIUS12-01 LAYER-GENIUS12-02 LAYER-GENIUS12-03 LAYER-GENIUS12-04
LAYER-GENIUS12-07 LAYER-GENIUS12-08
LAYER-GENIUS12-10 LAYER-GENIUS12-12
LAYER-5IN12-COMPACT LAYER-5IN12-PARITY LAYER-5IN12-NA
LAYER-DOMAIN-RULE LAYER-VISUAL-512 LAYER-CAP-7 LAYER-EVID-LADDER LAYER-NODELETE
LAYER-20MAP-01 LAYER-20MAP-02 LAYER-20MAP-03 LAYER-20MAP-04 LAYER-20MAP-06 LAYER-20MAP-07
ACC-5.5.5 ACC-5.5.6 ACC-5.5.7 ACC-5.5.10 ACC-5.5.11
""".split())

PARTIAL = set("""
SPEC-R6.1-2.f SPEC-R6.1-3.c SPEC-R6.1-3.g SPEC-R6.1-6.c
LAYER-CORE5-C1 LAYER-CORE5-C3 LAYER-CORE5-C5
LAYER-DOMAIN-HM
ACC-R6.1-4.b
ACC-5.5.8 SPEC-15-A11Y ACC-R6.1-1.c
""".split())

BLOCKED = set("""
SPEC-R6.1-5.g
ACC-R6.1-3.i
LAYER-CORE5-C4
LAYER-GENIUS12-09
LAYER-GENIUS12-11
LAYER-GENIUS12-12-RATING
""".split())

GAP = set("""
SPEC-R6.1-6.a
""".split())

PENDING = set("""
ACC-R6.1-4.a
""".split())

NA_REASONS = {
    "SPEC-R6.1-2.i": "No lab feed: all three values are entered manually; a lab freshness rule has no subject here.",
    "SPEC-R6.1-2.j": "No cross-tool payload transfer; emitting mrx_tool_result_updated would contradict W18 and the manual-re-entry contract.",
    "SPEC-R6.1-2.k": "No unit conversion exists: every value is a calendar date or a count of days, so there is no metric/imperial conversion point.",
    "SPEC-R6.1-3.e": "No slider exists in this tool; every field is a calendar date or a high-precision integer, and the contract records why no slider is used.",
    "SPEC-R6.1-4.a": "No AI provider is used.",
    "SPEC-R6.1-4.b": "No RAG answer exists because no model is called.",
    "SPEC-R6.1-4.c": "No model call, so there is no pre/post-model policy boundary at the tool.",
    "SPEC-R6.1-4.d": "No model, prompt or retrieval output to evaluate.",
    "SPEC-R6.1-4.e": "Zero provider calls; no request cost to account for.",
    "SPEC-R6.1-4.f": "No per-user memory: W18 is open, the tool writes nothing and box 11 states NOT_AVAILABLE.",
    "SPEC-R6.1-4.g": "No image, file or voice input exists in the contract.",
    "SPEC-R6.1-5.a": "No server-side or tenant-scoped data: the tool performs local calendar arithmetic only.",
    "SPEC-R6.1-5.b": "No account, role or privileged action inside the tool.",
    "SPEC-R6.1-5.c": "No queue or background job: the calculation is synchronous and the CSV export is client-side.",
    "SPEC-R6.1-5.d": "No server-side execution path in the tool; the shared shell owns platform logging.",
    "SPEC-R6.1-5.e": "No server-side state to back up, replicate or restore.",
    "SPEC-R6.1-5.f": "No deployable feature flag, canary or kill switch at the tool slice; platform-level release control.",
    "SPEC-R6.1-6.b": "No translation provider change; the tool only reads static AR/EN keys.",
    "ACC-R6.1-2.g0": "Program-level gate; this ledger covers the Tool 056 slice only.",
    "ACC-R6.1-2.g1": "Program-level gate; the tool contributes no tenant/IAM/secrets surface.",
    "ACC-R6.1-2.g2": "Program-level gate; the dynamic/visual legs are evidenced per-row here.",
    "ACC-R6.1-2.g3": "Program-level gate; no AI core or Tool 111 feature is activated.",
    "ACC-R6.1-2.g4": "Program-level gate; safety/domain evidence is per-row here and specialist-gated.",
    "ACC-R6.1-2.g5": "Program-level gate; no ops surface in this tool.",
    "ACC-R6.1-2.g6": "Program-level pilot gate; not a tool implementation item.",
    "ACC-R6.1-3.e": "No tenant data or RLS boundary exists in this local-only tool.",
    "ACC-R6.1-3.f": "No AI feature to test.",
    "ACC-R6.1-3.g": "No queue.",
    "ACC-R6.1-3.h": "No ops dashboard/DR surface in this tool.",
    "ACC-R6.1-3.j": "Scope reconciliation is a repository-level artifact, not a per-tool UI requirement.",
    "ACC-R6.1-4.c": "No conflict arose in this cycle; the stop rule is recorded but has no trigger.",
    "LAYER-TOOL111-CHARTS": "No chart exists; the tool shows labelled date and day-count KPIs as text.",
    "LAYER-GENIUS12-05": "No non-therapeutic what-if is defined: varying a washout, duration or start date would fabricate an unapproved PCT protocol.",
    "LAYER-GENIUS12-06": "No approved sensitivity model exists, and ranking inputs of a calendar formula would imply clinical meaning the tool does not have.",
    "LAYER-20MAP-03-TENANT": "No tenant leg: transfer to Tool 032 is manual re-entry only.",
    "ACC-5.5.1": "No data chart; values are shown as text KPIs.",
    "ACC-5.5.2": "No visualization to update.",
    "ACC-5.5.3": "No generated illustration.",
    "ACC-5.5.4": "No tooltip component; each field carries persistent inline help text instead.",
    "ACC-5.5.9": "No animation or motion effect.",
    "SPEC-6.7-TOOLTIP": "No tooltip component; labels, units and inline help are always visible.",
    "SPEC-7.1-CHART": "No chart selection decision applies.",
    "SPEC-7.2-ARROWS": "No SVG arrows or diagram connectors.",
    "SPEC-7.4-ILLUSTRATION": "No illustration or image.",
    "SPEC-6.6-SLIDER": "No slider.",
    "ACC-5.5.7-LEGIBILITY": "No explanatory diagram.",
    "ACC-5.5.3-VISIBILITY": "No explanatory illustration.",
}

TEST_COMMAND = (
    "npx vitest run components/tools/tool-056-mini-pct-calculator.test.tsx "
    "lib/tools/r6/tool-056-mini-pct-calculator-contract.test.ts "
    "lib/tools/r6/tool-056-mini-pct-calculator-pipeline.test.ts "
    "lib/tools/r6/p03-runtime-negative-coverage.test.ts "
    "lib/tools/engines/tool-056-mini-pct-calculator.test.ts "
    "lib/tools/adapters/tool-056-060-batch.test.ts "
    "tests/unit/tool-056-i18n-evidence.test.ts"
)

EVIDENCE = {
    "engine": (
        "Focused suite 106/106 PASS: engine 7/7, contract 26/26, pipeline 10/10, P-03 37/37, component 17/17, adapter batch 5/5, i18n 4/4. The engine is asserted pure and deterministic: 'adds the user-stated interval and duration as calendar days', 'is deterministic for the same input', leap-day and year-boundary cases, and the pipeline 'maps the engine result without recomputing arithmetic in the UI layer'. Wider suites: components/tools 896/896 (133 files), lib/tools/r6 994/994 (112 files).",
        TEST_COMMAND,
        f"{EVID}/browser-report.json",
        ENGINE_SHA,
        "engine + pipeline + contract tests",
    ),
    "state": (
        "Component test starts EMPTY with three blank fields; PARTIAL with 1-2 complete values and a '{done} of {total}' status; INVALID with aria-invalid + role=alert and no result; FULL at 3 complete values; DEGRADED when the guarded pipeline fails. Browser evidence records EMPTY, PARTIAL, INVALID, FULL, desktop and Arabic (12 boxes each).",
        TEST_COMMAND,
        f"{EVID}/browser-report.json",
        TEST_SHA,
        "component + browser",
    ),
    "contract": (
        "Contract test pins the three-field input contract (labels/help/units/ranges, no forced slider), the draft state machine, real-calendar-date and integer rejection, the claim inventory, the cross-tool freshness/stale rules, the seven-part capability contract and the descriptive mirror.",
        TEST_COMMAND,
        f"{EVID}/browser-full-report.json",
        CONTRACT_SHA,
        "contract test",
    ),
    "ui": (
        "Component test asserts 12 ordered boxes, compact [2,3,7,9,12] with C1 parity, the localized clinical NOT_AVAILABLE panels, suppressed washout/duration/band codes, W18 box 11, the seven-part capability list and the CSV button. Browser screenshots confirm EN/AR at 390 px and desktop 1440 px with no horizontal overflow (scrollWidth 390/1440).",
        TEST_COMMAND,
        f"{EVID}/en-full-page-390.png; {EVID}/ar-full-page-390.png; {EVID}/en-full-desktop.png",
        GENIUS_SHA,
        "component + browser",
    ),
    "csv": (
        "Contract test checks RFC 4180 CRLF rows, comma quoting, localized EN/AR headings and the absence of washout/duration/band fields. Component test captures the Blob and asserts CRLF + the three descriptive values + clinical NOT_AVAILABLE and no protocol claim.",
        TEST_COMMAND,
        f"{EVID}/en-full-390.png",
        CONTRACT_SHA,
        "contract + component",
    ),
    "privacy": (
        "Component test spies on localStorage/sessionStorage/fetch and asserts zero calls. Browser instrumentation settles 3 s, records only app-shell theme/localisation keys (theme, mrx_theme, mrx_ui_theme, mrx_locale, mrx_currency, advanced_localization_state), and shows no tool key and no sessionStorage key in EN or AR.",
        TEST_COMMAND,
        f"{EVID}/browser-full-report.json",
        COMPONENT_SHA,
        "component + browser",
    ),
    "build": (
        "npx tsc --noEmit exit 0; scoped ESLint exit 0 with 0 warnings; npx next build exit 0 and the production server serves /smarttools/cycle-management/tool-056-mini-pct-calculator with HTTP 200.",
        "npx tsc --noEmit && npx eslint <tool-056 files> --no-warn-ignored && npx next build",
        ".next/BUILD_ID",
        COMPONENT_SHA,
        "typecheck + lint + production build",
    ),
    "d-c4": (
        "All 8 historical washout/duration/band/warning claims carry source=null, publisher=null, reviewedOn=null, evidenceLevel=E0 and status=PENDING_SPECIALIST_APPROVAL; TOOL_056_SOURCES is empty. Box 9 renders NOT_AVAILABLE and no reference range or publisher is emitted.",
        TEST_COMMAND,
        f"{EVID}/en-full-page-390.png",
        CONTRACT_SHA,
        "contract + browser",
    ),
    "d-c5": (
        "No clinical warning, red flag or referral wording is rendered. Box 7 states that no clinical assessment, protocol, washout or dose is provided; the contract marks every warning claim as suppressed.",
        TEST_COMMAND,
        f"{EVID}/ar-full-page-390.png",
        CONTRACT_SHA,
        "contract + browser",
    ),
    "w18": (
        "No persistence: box 11 reads NOT_AVAILABLE (W18 pending). Component/browser tests prove zero tool storage writes; no draft, snapshot or sync code exists in the tool files.",
        TEST_COMMAND,
        f"{EVID}/browser-report.json",
        COMPONENT_SHA,
        "component + browser",
    ),
}

GROUP = {}
for rid in PASS:
    if rid.startswith("SPEC-R6.1-1") or rid in (
        "SPEC-R6.1-2.a", "SPEC-R6.1-2.b", "SPEC-R6.1-2.c", "SPEC-R6.1-2.e",
        "SPEC-R6.1-2.g", "SPEC-R6.1-2.h",
    ):
        GROUP[rid] = "engine"
    elif rid in ("SPEC-R6.1-4.h", "SPEC-R6.1-4.i", "LAYER-CAP-7"):
        GROUP[rid] = "contract"
    elif rid in ("ACC-5.5.5", "ACC-5.5.6", "ACC-5.5.7", "ACC-5.5.10", "ACC-5.5.11",
                 "SPEC-R6.1-3.d", "SPEC-R6.1-3.h", "ACC-R6.1-1.a", "ACC-R6.1-1.b", "ACC-R6.1-3.d"):
        GROUP[rid] = "ui"
    elif rid.startswith("LAYER-GENIUS12") or rid.startswith("LAYER-5IN12") or rid in (
        "LAYER-VISUAL-512", "SPEC-R6.1-3.a", "SPEC-R6.1-3.b", "SPEC-R6.1-3.f",
    ):
        GROUP[rid] = "ui"
    elif rid in ("ACC-R6.1-3.a", "ACC-R6.1-3.b"):
        GROUP[rid] = "build"
    elif rid in ("SPEC-R6.1-6.d",):
        GROUP[rid] = "w18"
    else:
        GROUP[rid] = "contract"

GROUP.update({
    "SPEC-R6.1-3.c": "ui",
    "SPEC-R6.1-3.g": "ui",
    "SPEC-R6.1-6.c": "ui",
    "LAYER-CORE5-C1": "ui",
    "LAYER-CORE5-C2": "ui",
    "LAYER-CORE5-C3": "ui",
    "LAYER-CORE5-C4": "d-c4",
    "LAYER-CORE5-C5": "d-c5",
    "LAYER-DOMAIN-HM": "ui",
    "LAYER-DOMAIN-RULE": "ui",
    "ACC-5.5.8": "ui",
    "SPEC-15-A11Y": "ui",
    "ACC-R6.1-4.b": "contract",
    "SPEC-R6.1-2.f": "contract",
    "SPEC-R6.1-2.d": "contract",
    "SPEC-R6.1-6.a": "contract",
    "SPEC-R6.1-5.g": "d-c5",
    "ACC-R6.1-3.i": "d-c5",
    "LAYER-GENIUS12-09": "d-c4",
    "LAYER-GENIUS12-11": "w18",
    "LAYER-GENIUS12-12-RATING": "w18",
    "ACC-R6.1-4.a": "contract",
    "ACC-R6.1-4.b": "contract",
    "ACC-R6.1-3.a": "build",
    "ACC-R6.1-3.b": "build",
    "ACC-R6.1-3.c": "state",
    "ACC-R6.1-3.d": "ui",
    "ACC-R6.1-1.a": "ui",
    "ACC-R6.1-1.b": "ui",
    "ACC-R6.1-1.c": "ui",
})

REASONS = {
    "SPEC-R6.1-6.a": "No ten-tool-specific-proposals document was produced for Tool 056 in this cycle.",
    "SPEC-R6.1-2.f": "FormulaUsed, UnitUsed and the entered values are present; Evidence is NOT_AVAILABLE (D-C4), Uncertainty is limited to 'calendar arithmetic only', and Range/Confidence are intentionally withheld, so the five-part row is not complete.",
    "SPEC-R6.1-3.c": "C1 shows the two end dates and total days but intentionally no range/confidence; C3 states honestly that no clinical assessment, protocol or dose exists but has no approved red flags; C4 is empty (D-C4); C5 lacks specialist-approved referral wording (D-C5).",
    "SPEC-R6.1-3.g": "Breadcrumb/route/build/day units/calculation/privacy pass; 'charts', 'slider' and 'tooltip' are NOT_APPLICABLE because the tool renders text KPIs with persistent inline help.",
    "SPEC-R6.1-6.c": "Arabic parity and RTL are evidenced, but specialist approval of the Arabic clinical wording (D-C5) is still pending.",
    "LAYER-CORE5-C1": "Primary dates and total days are present; range and confidence are intentionally NOT_AVAILABLE (no approved reference range and no calibrated model).",
    "LAYER-CORE5-C3": "Warnings/red flags/referral are intentionally NOT_AVAILABLE pending D-C5/D-CLIN; the box explains the absence instead of inventing content.",
    "LAYER-CORE5-C5": "One next step and what-not-to-do are present; the specialist-approved 'when to see a doctor' wording is still pending D-C5.",
    "LAYER-DOMAIN-HM": "No approved trend/limit/alert rules exist for PCT timing, so approved limits, alerts and stale-data rules are NOT_AVAILABLE without a source pack.",
    "ACC-R6.1-4.b": "This ledger carries hashes, test commands and evidence paths; no conflict log or owner-filled tracker exists yet.",
    "ACC-5.5.8": "All controls are native focusable inputs/buttons with visible labels and aria-describedby wiring; no automated focus-trap/keyboard-only browser pass was executed.",
    "SPEC-15-A11Y": "No horizontal overflow at 390 px or 1440 px and native labels/ARIA are present; a full WCAG AA audit was not performed.",
    "SPEC-R6.1-5.g": "Safety red flags, contraindications and escalation wording require specialist approval (D-CLIN/D-C5); none is currently presented.",
    "ACC-R6.1-3.i": "No red-flag test can be written against unapproved clinical wording; blocked by D-CLIN/D-C5.",
    "LAYER-CORE5-C4": "No approved source exists (D-C4); the box honestly shows NOT_AVAILABLE and invents no publisher/date/link.",
    "LAYER-GENIUS12-09": "No approved source pack (D-C4); box 9 is NOT_AVAILABLE.",
    "LAYER-GENIUS12-11": "History is NOT_AVAILABLE pending the W18 storage decision; nothing is stored.",
    "LAYER-GENIUS12-12-RATING": "No rating/comment is persisted; box 12 states session rating NOT_AVAILABLE (W18).",
    "ACC-R6.1-4.a": "Owner acceptance of the 056 slice and of the R6.1 release gates is pending; this ledger does not self-approve.",
}

ASSERTIONS = {
    "ACC-R6.1-1.c": "This 13-column ledger keeps requirement, applicability/reason, test assertion, command, result, evidence path, source SHA, evidence level, gap and owner decision separate; it does not carry the A/B/C gate columns, so the row is partial.",
    "SPEC-R6.1-2.d": "Component test 'debounces the result engine: no pipeline call inside 120 ms, exactly one after' PASS; contract test asserts TOOL_056_DEBOUNCE_MS === 120.",
    "LAYER-GENIUS12-08": "Contract test 'links to Tool 032 by manual re-entry only' pins sourceToolId, targetToolId, mappedFields, freshnessRule and staleAction; browser box 8 renders them.",
    "ACC-5.5.10": "Component test covers EMPTY, PARTIAL, INVALID, FULL and DEGRADED ('shows DEGRADED when the guarded pipeline fails'); the DEGRADED branch is unit-tested only and was not forced in the browser.",
    "SPEC-R6.1-1.e": "EMPTY/PARTIAL/FULL/INVALID are browser-evidenced and all five states are component-tested; DEGRADED is reached only by a pipeline failure and is unit-tested, not browser-forced.",
}

RESULT = {}
for rid in PASS:
    RESULT[rid] = "PASS"
for rid in PARTIAL:
    RESULT[rid] = "PARTIAL"
for rid in BLOCKED:
    RESULT[rid] = "BLOCKED"
for rid in GAP:
    RESULT[rid] = "GAP"
for rid in PENDING:
    RESULT[rid] = "PENDING"

rows = list(csv.DictReader(open(SOURCE, encoding="utf-8-sig")))
out_rows = []
counts = {"PASS": 0, "PARTIAL": 0, "BLOCKED": 0, "GAP": 0, "PENDING": 0, "NOT_APPLICABLE": 0}
applicable = 0

for row in rows:
    rid = row["req_id"]
    requirement = row["requirement"]
    if rid in RESULT:
        applicable += 1
        status = RESULT[rid]
        counts[status] += 1
        group = GROUP.get(rid, "contract")
        assertion, command, evidence, sha, source = EVIDENCE[group]
        assertion = ASSERTIONS.get(rid, assertion)
        reason = REASONS.get(rid)
        if reason is None:
            if status == "PASS":
                reason = "Applicable to this tool slice and fully evidenced."
            elif status == "PARTIAL":
                reason = "Applicable, but part of the requirement remains unavailable or unverified."
            elif status == "BLOCKED":
                reason = "Applicable, but blocked by an external owner/specialist gate."
            elif status == "GAP":
                reason = "Applicable and not implemented in this cycle."
            else:
                reason = "Applicable, owner decision pending."
        gap = "none" if status == "PASS" else reason
        owner = "NONE (engineering evidence only)" if status == "PASS" else "PENDING"
        if status in ("BLOCKED", "PENDING"):
            owner = "PENDING (D-C4 / D-C5 / D-CLIN / W18 / owner acceptance)"
        out_rows.append({
            "req_id": rid,
            "R6.1 reference": requirement,
            "applicability": "APPLICABLE",
            "reason": reason,
            "source file": source,
            "test assertion": assertion,
            "command": command,
            "result": status,
            "evidence path": evidence,
            "source SHA": sha,
            "evidence level": "E3" if status == "PASS" else ("E1" if status == "BLOCKED" else "E2"),
            "gap": gap,
            "owner decision": owner,
        })
    else:
        counts["NOT_APPLICABLE"] += 1
        reason = NA_REASONS.get(
            rid,
            "Program-level or AI/tenant/ops requirement outside this local, non-AI, non-persistent tool slice; no tool-side implementation expected.",
        )
        out_rows.append({
            "req_id": rid,
            "R6.1 reference": requirement,
            "applicability": "NOT_APPLICABLE",
            "reason": reason,
            "source file": "components/tools/tool-056-mini-pct-calculator.tsx; lib/tools/r6/tool-056-mini-pct-calculator-contract.ts",
            "test assertion": "Scope proof: source scan shows no AI/provider/tenant/queue/persistence path in the tool files.",
            "command": "rg -n 'fetch\\(|supabase|localStorage|saveDraft|loadDraft|commitDashboardSnapshot|referenceRange' components/tools/tool-056-mini-pct-calculator.tsx components/tools/tool-056-mini-pct-calculator.genius.tsx lib/tools/r6/tool-056-mini-pct-calculator-*.ts lib/tools/adapters/tool-056-mini-pct-calculator.ts",
            "result": "NOT_APPLICABLE",
            "evidence path": f"{EVID}/browser-full-report.json",
            "source SHA": COMPONENT_SHA,
            "evidence level": "E1",
            "gap": "none (scope)",
            "owner decision": "NONE (scope excluded)",
        })

with open(OUT, "w", encoding="utf-8", newline="") as fh:
    writer = csv.DictWriter(fh, fieldnames=HEADER, quoting=csv.QUOTE_ALL)
    writer.writeheader()
    writer.writerows(out_rows)

verified = counts["PASS"]
pct = round((verified / applicable) * 100, 2)
print("rows", len(out_rows), "applicable", applicable, "counts", counts, "verified", verified, "pct", pct)
print("written", OUT)
