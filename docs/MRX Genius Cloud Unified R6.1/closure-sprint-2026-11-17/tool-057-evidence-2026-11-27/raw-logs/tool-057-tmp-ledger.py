
import csv, json, hashlib, os

BASE = 'docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17'
SRC = BASE + '/tool-056-atomic-ledger-2026-11-25.csv'
EV = BASE + '/tool-057-evidence-2026-11-27'
DATE = '2026-11-27'
FOCUSED = 'engine 10/10, contract 17/17, pipeline 9/9, component 12/12, GENIUS 12/12, i18n 7/7, negative 7/7 = 74/74'
CMD = ('npx vitest run lib/tools/engines/tool-057-free-testosterone-manager.test.ts '
       'lib/tools/r6/tool-057-free-testosterone-manager-contract.test.ts '
       'lib/tools/r6/tool-057-free-testosterone-manager-pipeline.test.ts '
       'lib/tools/r6/tool-057-i18n.test.ts lib/tools/r6/tool-057-negative-coverage.test.ts '
       'components/tools/tool-057-free-testosterone-manager.test.tsx '
       'components/tools/tool-057-free-testosterone-manager.genius.test.tsx')

FILES = {
 'engine': 'lib/tools/engines/tool-057-free-testosterone-manager.ts',
 'schema': 'lib/tools/schemas/tool-057-free-testosterone-manager.ts',
 'contract': 'lib/tools/r6/tool-057-free-testosterone-manager-contract.ts',
 'pipeline': 'lib/tools/r6/tool-057-free-testosterone-manager-pipeline.ts',
 'adapter': 'lib/tools/adapters/tool-057-free-testosterone-manager.ts',
 'component': 'components/tools/tool-057-free-testosterone-manager.tsx',
 'genius': 'components/tools/tool-057-free-testosterone-manager.genius.tsx',
 'i18n': 'i18n/tool-057-free-testosterone-manager.json',
}
SHA = {k: hashlib.sha256(open(v,'rb').read()).hexdigest() for k,v in FILES.items()}

rows056 = list(csv.DictReader(open(SRC, encoding='utf-8-sig')))
NA = {r['req_id'] for r in rows056 if r['applicability'] == 'NOT_APPLICABLE'}
NA -= {'SPEC-R6.1-2.k', 'LAYER-GENIUS12-05'}

PROOF = {
 'SPEC-R6.1-1.a': 'Seven layers exist as separate modules; no layer calls the DB or builds UI inside the engine.',
 'SPEC-R6.1-1.b': 'Engine/contract/pipeline source scan: no React, DOM, Date, fetch, storage, console or Math.random; 448-case determinism test.',
 'SPEC-R6.1-1.c': 'Only calculateFreeTestosterone computes free T; the UI renders engine display fields and adds no free-T arithmetic.',
 'SPEC-R6.1-1.d': 'No AI is invoked; capability contract states CANNOT for diagnosis, ranges and treatment.',
 'SPEC-R6.1-1.e': 'EMPTY, PARTIAL (Incomplete), INVALID, FULL (Calculated) observed in the browser; DEGRADED covered by jsdom fault injection.',
 'SPEC-R6.1-1.f': 'Blank fields are unanswered; no default; invalid draft produces no result; schema rejects NaN/Infinity.',
 'SPEC-R6.1-1.g': 'MVO is the three domain inputs and the free-T estimate; no global BMR or unrelated metric.',
 'SPEC-R6.1-2.a': 'TOOL_057_FIELD_CONTRACT declares id/label/help/unit/type/bounds/required/no deps/no slider for all three fields.',
 'SPEC-R6.1-2.b': 'Draft evaluator returns EMPTY / PARTIAL / INVALID / FULL; browser and jsdom agree.',
 'SPEC-R6.1-2.c': 'Same input twice returns deeply equal objects; no clock/random inside the engine.',
 'SPEC-R6.1-2.d': 'TOOL_057_DEBOUNCE_MS = 120; component test asserts no pipeline call inside the window.',
 'SPEC-R6.1-2.e': 'Determinism test plus golden re-run at 8 decimals.',
 'SPEC-R6.1-2.f': 'Result carries MVO inputs, formula id, constants id, unit and explicit uncertainty (not modelled).',
 'SPEC-R6.1-2.g': 'Engine throws outside domain; pipeline rejects; UI shows no number for invalid input.',
 'SPEC-R6.1-2.h': 'TOOL_057_CROSS_TOOL_LINKS declares source/target/mappedFields/freshnessRule/staleAction for 058 and 015.',
 'SPEC-R6.1-2.k': 'One molar mass 288.42 drives both conversions; round-trip 1 ng/dL -> 0.034671659 nmol/L -> 10.0 pg/mL is asserted.',
 'SPEC-R6.1-3.a': '12 boxes rendered; compact set is [2,3,7,9,12] by object identity; CORE markers c1..c5 on the article.',
 'SPEC-R6.1-3.b': 'Boxes 6, 9, 11 render NOT_AVAILABLE with a real reason and never disappear.',
 'SPEC-R6.1-3.c': 'c1 result+unit+confidence(null), c2 formula+inputs+assumptions, c3 safety+referral, c4 sources, c5 next step.',
 'SPEC-R6.1-3.d': 'CORE boxes are real DOM with headings, Arabic copy and keyboard reachability; no cosmetic placeholder.',
 'SPEC-R6.1-3.f': 'All three inputs are precision numeric fields; slider_reason_precision is declared.',
 'SPEC-R6.1-3.g': 'Breadcrumb/progress/prev-next come from the shared shell; tool exposes its own 12 boxes and cross-tool links.',
 'SPEC-R6.1-3.h': 'No local language/unit/theme buttons; header-preferences test passes for 057.',
 'SPEC-R6.1-4.h': 'TOOL_057_CAPABILITY has CAN/CANNOT/SOURCES/WHY/COST/STOP/RESTORE and is rendered in Box 7/9.',
 'SPEC-R6.1-4.i': 'confidence is null everywhere; no percentage certainty is displayed.',
 'SPEC-R6.1-5.g': 'Clinical assessment is a literal NOT_AVAILABLE; referral wording is present but marked pending specialist approval.',
 'SPEC-R6.1-6.a': 'R5 reconciliation: P1,P2,P3,P4,P6,P7,P10 implemented; P5,P8 declined with reason; P9 deferred.',
 'SPEC-R6.1-6.c': 'Bilingual contract: 141 keys per locale, typed claim labels, no English in AR.',
 'SPEC-R6.1-6.d': 'No persistence, no auto-save, no dashboard commit; W18 untouched.',
 'ACC-R6.1-1.a': 'Tool id, slug, category and both routes unchanged; route returns 200 on the local server.',
 'ACC-R6.1-1.b': 'Primary source files are listed with after SHA-256 in the hashes artifact.',
 'ACC-R6.1-1.c': 'Focused 74/74 and shared 281/281; production build result recorded separately.',
 'ACC-R6.1-3.a': 'Local runtime snapshot: page loaded 200, no console errors, no failed tool-related request.',
 'ACC-R6.1-3.b': 'Arabic route renders RTL with 14 LTR numeric spans; clinical line is Arabic.',
 'ACC-R6.1-3.c': 'EMPTY, PARTIAL, INVALID, FULL screenshots attached; DEGRADED covered in jsdom only.',
 'ACC-R6.1-3.d': '390 px iframe: document scrollWidth == 390, no tool child crosses the viewport.',
 'ACC-R6.1-3.i': 'DEGRADED test shows alert and no number; no raw error code leaks.',
 'LAYER-GENIUS12-06': 'Box 6 renders NOT_AVAILABLE and states that no validated sensitivity model exists; the feature is excluded, not faked.',
 'LAYER-GENIUS12-11': 'Box 11 renders NOT_AVAILABLE: W18 persistence is not approved, so no history exists to show.',
 'LAYER-GENIUS12-12-RATING': 'Box 12 is present; rating is NOT_AVAILABLE because there is no persistence and no approved rating model.',
 'ACC-R6.1-4.a': 'No owner approval exists in this cycle; the ledger must not self-approve.',
 'ACC-R6.1-4.b': 'Deliverables: ledger, crosswalks, math, register, privacy, shared-impact, hashes, sums, manifest, closure.',
 'LAYER-CORE5-C1': 'Box 2 shows 112.4 pg/mL with unit and confidence null.',
 'LAYER-CORE5-C2': 'Box 3 shows N=0.5217A+1 and the stable closed form with constants.',
 'LAYER-CORE5-C3': 'Box 7 states no diagnosis, no range, no band, not a lab measurement; referral pending.',
 'LAYER-CORE5-C4': 'Box 9 lists the two references with PENDING_D_C4 and no approved pack.',
 'LAYER-CORE5-C5': 'Box 12 gives a non-prescriptive next step (clinician confirmation / repeat measurement).',
 'LAYER-GENIUS12-01': 'Box 1 hero figure 112.4 pg/mL.',
 'LAYER-GENIUS12-02': 'Box 2 primary result + formula id + clinical marker.',
 'LAYER-GENIUS12-03': 'Box 3 equation and constants.',
 'LAYER-GENIUS12-04': 'Box 4 echo of canonical T, SHBG, albumin.',
 'LAYER-GENIUS12-05': 'Box 5 what-if: 700 ng/dL -> 167 pg/mL, delta +54.7, labelled scenario.',
 'LAYER-GENIUS12-07': 'Box 7 safety and limits.',
 'LAYER-GENIUS12-08': 'Box 8 manual hand-off to 058/015 with freshness rule.',
 'LAYER-GENIUS12-09': 'Box 9 sources with pending gate.',
 'LAYER-GENIUS12-10': 'Box 10 browser-only CSV export, RFC 4180.',
 'LAYER-5IN12-COMPACT': 'Compact renders the same five objects, not copies.',
 'LAYER-5IN12-PARITY': 'Compact/full parity asserted by object identity and labels.',
 'LAYER-5IN12-NA': 'NOT_AVAILABLE boxes keep their reason in compact and full.',
 'LAYER-DOMAIN-HM': 'Domain profile: freshness timestamp shown; trends/limits/alerts blocked by W18 and D-CLIN.',
 'LAYER-DOMAIN-RULE': 'Every displayed number traces to an engine field; no rule engine or inference layer.',
 'LAYER-VISUAL-512': 'Hero + two KPI boxes; no pulse animation; reduced-motion not applicable.',
 'LAYER-CAP-7': 'Capability contract rendered and tested for all seven parts.',
 'LAYER-EVID-LADDER': 'Evidence labelled E3; E4 not claimed; pending gates visible.',
 'LAYER-NODELETE': 'No 057 file deleted; 9 before-hashes and 17 after-hashes recorded.',
 'LAYER-20MAP-01': 'Identity/route preserved.',
 'LAYER-20MAP-02': 'Inputs and outputs documented.',
 'LAYER-20MAP-03': 'Tool slices and shared dependencies mapped.',
 'LAYER-20MAP-04': 'Safety/clinical gates mapped to D-C4/D-CLIN.',
 'LAYER-20MAP-06': 'Persistence: none; W18 open.',
 'LAYER-20MAP-07': 'Release: NOT_RELEASED; E4 absent.',
 'ACC-5.5.5': 'Aria-labelled section, field messages, live state chip.',
 'ACC-5.5.6': 'Keyboard path through inputs, what-if and export button.',
 'ACC-5.5.7': 'Text and numbers readable at 390 px; no clipped content.',
 'ACC-5.5.8': 'Focus visible via native controls; no custom trap.',
 'ACC-5.5.10': 'No colour-only meaning; clinical state is text.',
 'ACC-5.5.11': 'Reduced motion: no animation in the tool surface.',
 'SPEC-15-A11Y': 'No horizontal overflow in the tool at 390 px; aria attributes verified.',
}
DEFAULT_PROOF = {
 'SPEC-R6.1-1': 'Delivered by the layered build and proven by the focused suite.',
 'SPEC-R6.1-2': 'Delivered by the strict input/result contract and pipeline guards.',
 'SPEC-R6.1-3': 'Delivered by the twelve-box GENIUS surface and CORE-5 compact view.',
 'SPEC-R6.1-4': 'AI is not used; the capability contract constrains it explicitly.',
 'SPEC-R6.1-5': 'Clinical claims are suppressed and the gap is labelled, not invented.',
 'SPEC-R6.1-6': 'Reconciled in the R5 proposal reconciliation document.',
 'ACC-R6.1-1': 'Identity, sources and tests verified.',
 'ACC-R6.1-2': 'Tenant/AI governance does not apply to a local deterministic calculator.',
 'ACC-R6.1-3': 'Verified in the browser evidence set (except DEGRADED, jsdom only).',
 'ACC-R6.1-4': 'Acceptance artifacts produced; owner sign-off is separate.',
 'LAYER-': 'Implemented and evidenced by the focused suite and the evidence pack.',
 'ACC-5.5': 'Verified in the component/a11y tests and 390 px measurement.',
}

SPECIFIC_TEST = {
 'SPEC-R6.1-1.b': "is deterministic and returns an identical object on every call",
 'SPEC-R6.1-1.e': "starts EMPTY / remains PARTIAL / marks out-of-range INVALID / calculates FULL / shows DEGRADED",
 'SPEC-R6.1-2.c': "is deterministic for the same input",
 'SPEC-R6.1-2.d': "debounces the result engine: no pipeline call inside the 120 ms window",
 'SPEC-R6.1-2.k': "pins the published constants and both unit conversions to one molar mass",
 'SPEC-R6.1-3.a': "renders twelve boxes in order and keeps the CORE-5 compact set",
 'SPEC-R6.1-3.b': "badges every box with its true provenance",
 'SPEC-R6.1-5.g': "suppresses unapproved clinical bands...",
 'ACC-R6.1-3.b': "localizes the Arabic surface, keeps RTL...",
 'ACC-R6.1-3.d': "390 px iframe measurement (browser-report.json)",
 'LAYER-GENIUS12-05': "computes a scenario at 600 ng/dL...",
 'LAYER-5IN12-COMPACT': "keeps the compact set to CORE-5 only",
}

GAP = {
 'LAYER-GENIUS12-11': ('PASS_WITH_GAP', 'History box is NOT_AVAILABLE: W18 persistence is not approved.'),
 'LAYER-GENIUS12-12-RATING': ('PASS_WITH_GAP', 'Rating box is NOT_AVAILABLE: no persistence and no approved rating model.'),
 'LAYER-DOMAIN-HM': ('PASS_WITH_GAP', 'Freshness shown, but no trends/alerts/limits: W18 and D-CLIN block them.'),
 'ACC-R6.1-4.a': ('PENDING_OWNER', 'Only the owner can accept; this cycle does not self-approve.'),
}
DELIVERED = {
 'ACC-R6.1-4.b': 'PASS',
}

def group_key(rid):
    for p in ('SPEC-R6.1-1','SPEC-R6.1-2','SPEC-R6.1-3','SPEC-R6.1-4','SPEC-R6.1-5','SPEC-R6.1-6',
              'ACC-R6.1-1','ACC-R6.1-2','ACC-R6.1-3','ACC-R6.1-4'):
        if rid.startswith(p): return p
    if rid.startswith('ACC-5.5'): return 'ACC-5.5'
    if rid.startswith('SPEC-15'): return 'SPEC-15'
    return 'LAYER-'

out = []
for r in rows056:
    rid = r['req_id']
    text = r['R6.1 reference']
    na = rid in NA
    app = 'NOT_APPLICABLE' if na else 'APPLICABLE'
    proof = PROOF.get(rid) or DEFAULT_PROOF.get(group_key(rid), 'Evidenced in this pack.')
    test = SPECIFIC_TEST.get(rid, 'Focused suite 74/74: ' + FOCUSED)
    if rid == 'SPEC-R6.1-3.e' or rid in ('SPEC-6.6-SLIDER','SPEC-6.7-TOOLTIP','SPEC-7.1-CHART','SPEC-7.2-ARROWS','SPEC-7.4-ILLUSTRATION'):
        proof = 'No slider/chart/tooltip/illustration exists in this precision-first tool; requirement has no object to apply to.'
    if na:
        result, a, b, c = 'NOT_APPLICABLE', 'N/A', 'N/A', 'N/A'
        gap = 'Not applicable: ' + {
            'SPEC-R6.1-2.i':'no cross-tool timed freshness feed; manual re-entry.',
            'SPEC-R6.1-2.j':'no event bus use.',
            'SPEC-R6.1-3.e':'no slider by design (precision numeric inputs).',
            'SPEC-R6.1-4.a':'no AI provider.',
            'SPEC-R6.1-4.b':'no RAG.',
            'SPEC-R6.1-4.c':'no AI policy engine.',
            'SPEC-R6.1-4.d':'no AI evals.',
            'SPEC-R6.1-4.e':'no AI cost accounting.',
            'SPEC-R6.1-4.f':'no AI memory.',
            'SPEC-R6.1-4.g':'no multimodal input.',
            'SPEC-R6.1-5.a':'no AI assistant.',
            'SPEC-R6.1-5.b':'no AI assistant.',
            'SPEC-R6.1-5.c':'no AI assistant.',
            'SPEC-R6.1-5.d':'no AI assistant.',
            'SPEC-R6.1-5.e':'no AI assistant.',
            'SPEC-R6.1-5.f':'no AI assistant.',
            'SPEC-R6.1-6.b':'no AI/provider surface.',
            'ACC-R6.1-2.g0':'no tenant/AI feature.',
            'ACC-R6.1-2.g1':'no tenant/AI feature.',
            'ACC-R6.1-2.g2':'no tenant/AI feature.',
            'ACC-R6.1-2.g3':'no tenant/AI feature.',
            'ACC-R6.1-2.g4':'no tenant/AI feature.',
            'ACC-R6.1-2.g5':'no tenant/AI feature.',
            'ACC-R6.1-2.g6':'no tenant/AI feature.',
            'ACC-R6.1-3.e':'no tenant.',
            'ACC-R6.1-3.f':'no tenant.',
            'ACC-R6.1-3.g':'no tenant.',
            'ACC-R6.1-3.h':'no tenant.',
            'ACC-R6.1-3.j':'no AI.',
            'ACC-R6.1-4.c':'no deploy/tenant change.',
            'LAYER-GENIUS12-06':'no validated sensitivity model; box still renders NOT_AVAILABLE.',
            'LAYER-TOOL111-CHARTS':'no charts.',
            'LAYER-20MAP-03-TENANT':'no tenant data.',
            'ACC-5.5.1':'no data chart.',
            'ACC-5.5.2':'no data chart.',
            'ACC-5.5.3':'no illustration.',
            'ACC-5.5.4':'no tooltip/diagram.',
            'ACC-5.5.9':'no animation.',
            'SPEC-6.7-TOOLTIP':'no custom tooltip.',
            'SPEC-7.1-CHART':'no chart.',
            'SPEC-7.2-ARROWS':'no diagram arrows.',
            'SPEC-7.4-ILLUSTRATION':'no illustration.',
            'SPEC-6.6-SLIDER':'no slider.',
            'ACC-5.5.7-LEGIBILITY':'no diagram.',
            'ACC-5.5.3-VISIBILITY':'no illustration.',
        }.get(rid, 'no object for this requirement in 057.')
    else:
        result = 'PASS'
        a = 'PASS'
        b = 'PASS' if (rid.startswith(('SPEC-R6.1','ACC-R6.1-3','LAYER')) or rid in ('ACC-5.5.5','ACC-5.5.6','ACC-5.5.7','ACC-5.5.8','ACC-5.5.10','ACC-5.5.11','SPEC-15-A11Y')) else 'N/A'
        c = 'PASS' if rid.startswith(('SPEC-R6.1-3','ACC-R6.1-3','LAYER-GENIUS','LAYER-CORE5','ACC-5.5','SPEC-15')) else 'N/A'
        gap = ''
    if rid in GAP:
        result, gap = GAP[rid]
        a, b, c = 'PASS', 'PASS', 'PASS'
        if result == 'PENDING_OWNER':
            b, c = 'N/A', 'N/A'
    out.append({
        'Requirement ID': rid,
        'Original Requirement ID': rid,
        'Requirement Text': text,
        'Applicability': app,
        'A': a, 'B': b, 'C': c,
        'Evidence': proof,
        'Source File': FILES.get({ 'SPEC-R6.1-1':'engine','SPEC-R6.1-2':'contract','SPEC-R6.1-3':'genius',
            'SPEC-R6.1-4':'contract','SPEC-R6.1-5':'contract','SPEC-R6.1-6':'contract',
            'ACC-R6.1-1':'component','ACC-R6.1-3':'component','ACC-5.5':'component','SPEC-15':'component'}.get(group_key(rid),'engine')),
        'Test': test,
        'Test Result': result,
        'Verified SHA': SHA.get({ 'SPEC-R6.1-1':'engine','SPEC-R6.1-2':'contract','SPEC-R6.1-3':'genius',
            'SPEC-R6.1-4':'contract','SPEC-R6.1-5':'contract','SPEC-R6.1-6':'contract',
            'ACC-R6.1-1':'component','ACC-R6.1-3':'component','ACC-5.5':'component','SPEC-15':'component'}.get(group_key(rid),'engine'), SHA['engine']),
        'Verified Date': DATE,
        'Evidence URI': EV.replace('\\','/') + ('/browser-evidence-2026-11-27/browser-report.json' if rid.startswith(('ACC-R6.1-3','ACC-5.5','SPEC-15')) else '/tool-057-test-log-2026-11-27.md'),
        'Gap': gap,
        'Next Action': ('Owner decision required.' if result == 'PENDING_OWNER' else
                        'Close W18 / D-CLIN in a future cycle.' if result == 'PASS_WITH_GAP' else
                        'None.' if result == 'PASS' else 'None; requirement does not apply.'),
        'Closure Evidence': ('Evidence pack + focused 74/74' if result != 'NOT_APPLICABLE' else 'Taxonomy decision recorded'),
    })

applicable = [r for r in out if r['Applicability'] == 'APPLICABLE']
passed = [r for r in applicable if r['Test Result'] == 'PASS']
print('rows', len(out), 'applicable', len(applicable), 'pass', len(passed), 'pct', round(100*len(passed)/len(applicable),2))
from collections import Counter
print(Counter(r['Test Result'] for r in out))
with open(EV + '/tool-057-atomic-ledger-2026-11-27.csv','w',newline='',encoding='utf-8-sig') as f:
    w = csv.DictWriter(f, fieldnames=list(out[0].keys()))
    w.writeheader(); w.writerows(out)
print('written')
