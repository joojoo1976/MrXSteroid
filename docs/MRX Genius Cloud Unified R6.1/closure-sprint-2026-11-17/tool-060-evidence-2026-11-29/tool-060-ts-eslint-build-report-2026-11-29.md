# Tool 060 — TypeScript, ESLint and Build Report

- **Date:** 2026-11-29
- **Repository:** `E:\MrXSteroid-main`
- **Next.js:** 15.5.23
- **Node/npm:** local Windows toolchain
- **Final build job:** `pwsh-e12c7a0e60654de4` — exit code **0**

## 1. TypeScript

Command:

```
npx tsc --noEmit
```

Result:

| Measure | Result |
|---|---|
| Exit code | **0** |
| Diagnostics | **none** |
| Log | `tsc-full.log` |

This is a full-repository type check, not a scoped config. It was run after the
final formula and label edits.

## 2. ESLint

Command shape:

```
npx eslint \
  <060 engine, schema, contract, pipeline, adapter, component, genius,
   tests> \
  lib/tools/r6/manifest.ts \
  lib/tools/smartToolsCatalog7.ts
```

Result:

| Measure | Result |
|---|---|
| Files passed | 18 |
| Errors | **0** |
| Warnings | **9** |
| Warning type | "File ignored because of a matching ignore pattern" for test files |
| Exit code | **0** |
| Log | `eslint-060.log` |

No error was suppressed with a disable comment. The 9 warnings are the
repository's standard test-file ignore behavior, not lint findings.

## 3. Production build

Command:

```
npx next build
```

Result:

| Measure | Result |
|---|---|
| Compile | **successful in 102 s** |
| Type checking | passed |
| Static generation | **505/505** |
| 060 legacy route emitted | yes |
| Exit code | **0** |
| Log | `build.log` |

The 060 route appears in the build output as:

```
/smarttools/tool-060-5-alpha-conversion-calculator   643 B   103 kB
```

Build warnings were repository-wide `metadataBase` warnings for social metadata;
none is specific to 060 and none blocked the build.

An earlier foreground build attempt hit the 120 s tool limit during type
checking, after compile. It was not counted. The final background build
completed with exit 0 and is the evidence of record.

## 4. Route probes on the built output

Production server: `next start -p 3102`.

| URL | Status | Check |
|---|---|---|
| `/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator` | **200** | title, ratio label, blank copy, one `<main>`, 12 boxes |
| `/ar/smarttools/pharmacokinetics/tool-060-5-alpha-conversion-calculator` | **200** | Arabic title, RTL, one `<main>`, 12 boxes |
| `/smarttools/tool-060-5-alpha-conversion-calculator` | **308** | Location = canonical hierarchical route |

Raw data: `route-probe.json`. The legacy route is a permanent redirect, not a
second product page.

## 5. Browser checks

The built route was inspected in headless Chrome at 1280 and 393 CSS px, EN and
AR, empty and full. All state/title/ratio/NA/boxes/overflow checks passed. See
the browser-evidence report and six PNGs.

## 6. What this does not prove

- No deployment, SSO or Preview environment (E4) was tested.
- No owner acceptance or clinical sign-off.
- No real assay validation.
- No performance/load test.
- No accessibility certification.

## 7. Verdict

**TSC PASS, ESLINT PASS (0 errors), BUILD PASS.** These are implementation
evidence, not release evidence.
