# Tool 075 — R6 GENIUS, Privacy and Safety

## GENIUS-12

The tool renders its own twelve boxes and is excluded from the generic R6 shell. CORE positions are 2 (AHA/ACC category), 3 (pulse pressure), 7 (unscored age/smoking context), 9 (stiffness band N/A) and 12 (emergency N/A). Box 8 is the arterial risk score N/A; box 10 is lipid interpretation N/A; box 11 is diagnosis N/A.

The shared AI explainer is excluded for the route in `SmartToolsAIExperience`. Both shell boundaries have tests.

## Privacy

Static checks over the UI, GENIUS, contract, pipeline and adapter find:

- 0 `localStorage`, `sessionStorage`, `indexedDB` or cookie writes;
- 0 Supabase/DB calls and 0 Bio-Dashboard/draft save/load/clear calls;
- 0 `fetch`, axios or AI-provider calls;
- 0 `aiContext` builders or transfers;
- 0 `1970-01-01` timestamps;
- 0 numeric legacy risk scores and 0 `z.any()` escape hatches.

The browser matrix separately records the network requests made while entering a record, including that no request carries the entered values or calls a health provider.

## Safety copy

- One reading is not a diagnosis, average or trend.
- Pulse pressure is not a direct stiffness measurement; cfPWV, ABI, CIMT and CAC are outside the tool.
- Lipid ratios have no applied cut-off and do not replace a lipid panel or clinical assessment.
- Age and smoking are not scored.
- No medication, supplement, exercise or dietary instruction is generated.
- Severe range: wait at least one minute and repeat; contact a clinician promptly if persistent; call local emergency services now for serious symptoms. The tool does not assess symptoms or decide that an emergency exists.

## Claims

Ten unsupported claims (C-075-01..10) are recorded with `source: null`, `publisher: null`, `reviewedOn: null`, `evidenceLevel: 'E0'`, `status: 'PENDING_SPECIALIST_APPROVAL'` and `suppressed: true`. No claim is rendered as a finding.
