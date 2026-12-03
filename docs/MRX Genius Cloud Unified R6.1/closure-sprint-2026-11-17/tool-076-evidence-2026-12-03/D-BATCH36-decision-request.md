# Owner Decision Request — Tool 076

**Tool:** `mrx.tool.076-blood-viscosity-calculator`  
**Date:** 2026-12-03  
**Status:** BLOCKED.

## Decision needed

The R5 plan requires **Batch 36 accepted** before B37/Tool 076 implementation. No acceptance or waiver exists. Please choose one:

### Option A — Accept Batch 36

Record a dated owner decision that Batch 36 (Tools 071–073) is accepted for the stated scope. This opens the B37 implementation gate but does **not** authorize release or a clinical model.

### Option B — Scoped waiver

Record a written waiver naming Tool 076 and authorizing a **descriptive rheology observation record** only. The waiver must not authorize a synthetic cP model or clinical classification.

### Option C — Keep the gate closed

Tool 076 remains blocked. No production change; the legacy unsupported output must not be presented as improved or validated.

## Separate product decision

Even with A or B, the legacy “calculator” output cannot be restored. The safe scope is:

- exact echo of HCT, optional total protein, self-reported hydration and androgen context;
- optional measured viscosity only with specimen, unit, method and shear provenance;
- `clinical_assessment: NOT_AVAILABLE`;
- `reference_range: null`, `confidence: null`, `dataQuality: not_assessed`;
- no score, no bands, no synthetic cP, no diagnosis, no treatment advice.

Please approve or reject this descriptive scope explicitly. Silence is not acceptance.

## Not authorized by this request

- Production deployment.
- Database, Supabase, RLS or migration changes.
- Clinical validation or specialist sign-off.
- Release.
