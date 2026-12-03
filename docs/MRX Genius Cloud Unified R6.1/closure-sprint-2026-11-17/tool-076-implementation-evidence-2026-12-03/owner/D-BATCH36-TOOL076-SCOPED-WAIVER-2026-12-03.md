# Owner Scoped Waiver — Tool 076

**Document ID:** D-BATCH36-TOOL076-SCOPED-WAIVER-2026-12-03  
**Tool:** `mrx.tool.076-blood-viscosity-calculator`  
**Date:** 2026-12-03  
**Issued by:** Project owner, explicit scoped implementation direction  
**Baseline:** `dfef7933e3524aad93a1bfafdb2331dc0ff678a1`  
**Resume branch:** `feat/tool-076-blood-viscosity-calculator` @ `ad5a76b069e67f0491e7c11da7296e2d793bedc6`

## 1. Authorization

The owner has expressly directed that Tool 076 be completed as a **descriptive blood-rheology observation record**. This is a tool-specific scope authorization. It permits production implementation of Tool 076 only.

## 2. Explicit limits

This waiver:

- **does not accept Batch 36 as a whole**;
- **does not change the status of any other tool**;
- **does not open Batch 37 or Batch 38 generally**;
- **does not authorize Tools 077 or 078**;
- **does not renew or validate the legacy clinical model**;
- **does not authorize clinical interpretation, diagnosis, treatment advice or thrombotic risk**;
- **does not grant E4 clinical approval, E5 deployed validation or owner release**.

Batch 36 remains **BLOCKED** until a separate batch-wide owner acceptance is issued.

## 3. Authorized product scope

Tool 076 may record:

1. Hematocrit, as a user-entered laboratory value.
2. Total protein, as an optional user-entered laboratory value.
3. Hydration status, as self-reported context only.
4. Androgen exposure, as self-reported context only.
5. A directly measured viscosity observation, only when its specimen, unit and measurement context are recorded.

The tool may echo these values, describe provenance completeness, expose explicit limitations and export a local CSV on explicit request.

The tool may **not**:

- calculate or estimate viscosity in cP;
- calculate a relative or risk score;
- assign normal/high/critical bands;
- correct viscosity for protein, hydration or androgen exposure;
- infer thrombotic risk or hyperviscosity syndrome;
- claim a confidence value;
- present a fixed 3.5–4.5 cP reference range;
- persist health data locally, in a database, in the cloud or in AI context.

## 4. Independent gates that remain closed

| Gate | Status |
|---|---|
| E4 clinical review | **BLOCKED** |
| E5 deployed / independent validation | **BLOCKED** |
| D-C4 approved source/legal pack | **BLOCKED** |
| D-CLIN clinical model sign-off | **BLOCKED** |
| Owner release | **PENDING** |

No claim may be promoted above E0 unless separately approved.

## 5. Relation to the prior decision request

This is a supplementary, independent document. It does not replace or rewrite:

- `docs/MRX Genius Cloud Unified R6.1/closure-sprint-2026-11-17/tool-076-evidence-2026-12-03/D-BATCH36-decision-request.md`;
- the R0/R5 evidence package;
- the original 19-file evidence manifest.

The prior request remains preserved as the record of the gate that existed before this scoped waiver.

## 6. Effect

Production work on Tool 076 is authorized from this point. Tool 076 remains **NOT RELEASED** and all clinical outputs remain `NOT_AVAILABLE`.
