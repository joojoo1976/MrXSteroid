# Tool 060 — Adapter and Pipeline Report

- **Pipeline:** `lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline.ts`
- **Adapter:** `lib/tools/adapters/tool-060-5-alpha-conversion-calculator.ts`
- **Pipeline SHA-256:** `0C0ECD205202A622C644B0938A96E2D3F534667F9083BAC2E39748D291CE9A6D`
- **Adapter SHA-256:** `5D04F14EA86E52CEC7694C21B3804BA6616BA577D5727924F9E97630A1CDD004`
- **Tests:** 4 pipeline cases + 5 batch cases (056–060)

## 1. Guarded pipeline

`runDhtRatio(rawInput, options)` performs, in order:

| Step | Guard | On failure |
|---|---|---|
| 1 | `DhtRatioInputSchema.safeParse` (strict) | `{ ok: false, error }` |
| 2 | pure `calculateDhtRatio` | no throw expected |
| 3 | `DhtRatioResultSchema.safeParse` (strict) | `{ ok: false, error }` |
| 4 | `toDescriptiveResult` adds NA literals | deterministic |
| 5 | `DhtRatioDescriptiveResultSchema.safeParse` (strict) | `{ ok: false, error }` |
| 6 | `createToolOutput` with registry identity | throws if registry missing |
| 7 | `isToolOutput` contract guard | `{ ok: false, error }` |

The UI calls `runDhtRatio` directly and maps `ok: false` to the `DEGRADED`
state. It never calls the engine directly, so a schema or envelope regression
cannot silently produce a number.

## 2. Canonical envelope

`createToolOutput` receives:

- `toolId` and `toolSlug` from `requireTool(...)`, not literals in the component;
- `calculatedAt` / `recordedAt` supplied by the caller;
- `locale` and `unitSystem` from the shared display preferences;
- `accessTier` from the registry;
- `snapshotType` required by the shared envelope type;
- descriptive result;
- provenance;
- three key findings;
- SEO links from `buildSeoLinks(tool)`.

Provenance:

| Field | Value |
|---|---|
| `source` | `manual` |
| `recordedAt` | caller-supplied ISO timestamp |
| `timezone` | `UTC` |
| `unit` | `%` |
| `originalUnit` | `ng/dL` |
| `measurementMethod` | explicit arithmetic-only description |
| `confidence` | `null` |
| `dataQuality` | `not_assessed` |

Key findings: `DHT_TESTOSTERONE_RATIO`, `CONVERSION_FRACTION = NOT_AVAILABLE`,
`ASSAY_COMPARABILITY`.

`snapshotType: 'draft'` in the component is an envelope classification required
by the shared type. No draft is saved, restored, submitted to a dashboard or
written to storage. The value is recreated in memory on each render.

## 3. Descriptive result

`toDescriptiveResult` is the only place where the NA literals are added:

```ts
conversion_fraction: 'NOT_AVAILABLE'
conversion_reason: 'NO_VALIDATED_IN_VIVO_CONVERSION_MODEL'
clinical_assessment: 'NOT_AVAILABLE'
clinical_assessment_reason: 'PENDING_D_C4_D_CLIN'
reference_range: null
```

The function is pure and does not consult a clinical source, user profile or
feature flag. There is no "approved" branch that could turn the NA into a value.

## 4. Adapter compatibility

The old adapter exported `buildDhtConversionOutput` with a conversion-shaped
input. The new adapter keeps the function name and output type for existing
imports but:

- aliases `DhtConversionInput` to the ratio input;
- aliases `DhtConversionResult` to the descriptive result;
- delegates to `runDhtRatio`;
- throws a generic error if the guarded run fails.

The UI does not use the throwing adapter path; it uses the result union. The
adapter is a compatibility entry point, not a second calculation.

## 5. Batch contract

`lib/tools/adapters/tool-056-060-batch.test.ts` (060 case) asserts:

- registry identity `mrx.tool.060-5-alpha-conversion-calculator`;
- `dht_testosterone_ratio_pct = 10` for T = 800, DHT = 80;
- `conversion_fraction = NOT_AVAILABLE`;
- key finding `DHT_TESTOSTERONE_RATIO`;
- provenance unit `%`.

The earlier 060 case used `inhibitor: 'none'` and expected a DHT estimate. That
expectation is retired with the conversion model.

## 6. Failure semantics

| Failure | User-visible result |
|---|---|
| Invalid field | `INVALID` with localized field issue |
| Valid field, schema mismatch | `INVALID` with schema issue |
| Valid input, engine/result/envelope failure | `DEGRADED`, no number |
| CSV requested without result | Button disabled; no file |

There is no "best effort" fallback, no cached prior result and no default input.

## 7. Persistence and side effects

The pipeline writes nothing. It reads only the registry and the shared SEO
helper. No database, cookie, `localStorage`, network request or analytics event
is added. CSV generation is in the component and uses a Blob + object URL; the
URL is revoked after the click.

## 8. Verdict

**PIPELINE AND ADAPTER PASS (E3-local).** The guarded path enforces strict input,
strict result and canonical envelope identity. Its failure mode is an explicit
state, not an estimate.
