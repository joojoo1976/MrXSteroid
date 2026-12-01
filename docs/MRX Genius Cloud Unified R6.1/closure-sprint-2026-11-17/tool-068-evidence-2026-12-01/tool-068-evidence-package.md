# Tool 068 — evidence package

## Purpose

This package records the accelerated R0-to-R5 closure for Tool 068. It is an evidence-only addition on top of the source commit. It does not change runtime code.

## Source and branch

- Source commit: d04a0de593f9c75a66fa4ffb3632a48321406f77
- Source tree: 043db4d47bb9005a57f03786d39a4927de70664a
- Parent: fac04ca5a8dd6663c7bce8fce07e65e8d568cb40
- Branch: feat/tool-068-gynecomastia-tracker
- Worktree: E:\MrXSteroid-worktrees\tool068-build

## Artifact inventory

### Documents

- tool-068-r0-forensic-baseline-2026-12-01.md
- tool-068-r5-history-reconciliation-2026-12-01.md
- tool-068-r1-r8-crosswalk.md
- tool-068-original-prompt-conformance.md
- tool-068-architecture-pipeline-report.md
- tool-068-genius-core-crosswalk.md
- tool-068-safety-claims.md
- tool-068-medical-source-register.md
- tool-068-math-units-report.md
- tool-068-privacy-boundary.md
- tool-068-test-summary.md
- tool-068-static-gates.md
- tool-068-browser-evidence-summary.md
- tool-068-shared-change-impact.md
- tool-068-gate-status.md
- tool-068-requirements-summary.md
- tool-068-summary-2026-12-01.md
- tool-068-evidence-package.md

### Machine-readable data

- tool-068-source-manifest.json: 20 source files with before/after SHA-256, bytes and lines.
- tool-068-before-after-sha.csv: same data in CSV.
- tool-068-r0-hashes.json: six original 068 files verified before write.
- tool-068-requirements-ledger.csv: 60 atomic rows.
- tool-068-test-results.json: focused/shared/static totals.
- browser-evidence.json: 20 runs with state snapshots, dimensions, console and storage.
- route-probe.json and route-probe.log: EN/AR hierarchical and legacy behavior.

### Logs

- tests-focused.log: 45/45, EXIT_CODE=0.
- tests-shared.log: 38/38, EXIT_CODE=0.
- tsc.log: EXIT_CODE=0.
- eslint.log: EXIT_CODE=0.
- next-build.log: production build success.
- static-scan.log: zero prohibited implementation hits; whitespace clean.
- browser-capture.log: 20 screenshots, zero failures.
- browser-capture.cjs: reproducible capture script.
- route-probe.cjs: reproducible route script.

### Screenshots

Twenty PNG files:

- tool-068-en-1440-{empty,partial,invalid,full,nolump}.png
- tool-068-ar-1440-{empty,partial,invalid,full,nolump}.png
- tool-068-en-390-{empty,partial,invalid,full,nolump}.png
- tool-068-ar-390-{empty,partial,invalid,full,nolump}.png

## Reproduction

1. Install dependencies from the sealed lockfile.
2. Run the 6 focused files: npx vitest run lib/tools/engines/tool-068-gynecomastia-tracker.test.ts lib/tools/schemas/tool-068-gynecomastia-tracker.test.ts lib/tools/r6/tool-068-gynecomastia-tracker-contract.test.ts lib/tools/r6/tool-068-gynecomastia-tracker-pipeline.test.ts components/tools/tool-068-gynecomastia-tracker.test.tsx components/tools/tool-068-gynecomastia-tracker.degraded.test.tsx
3. Run the shared files: npx vitest run lib/tools/adapters/tool-066-070-batch.test.ts lib/tools/r6/manifest.test.ts components/smarttools/SmartToolsAIExperience.test.tsx components/tools/tool-061-080-header-preferences.test.tsx
4. Run npx tsc --noEmit.
5. Run scoped ESLint on the changed source files.
6. Run npx next build.
7. Start next start -p 3104 and run browser-capture.cjs against Chrome CDP 9223.
8. Run route-probe.cjs with manual redirect handling.

## Integrity

SHA256SUMS contains the SHA-256 of every artifact in this directory except itself and the verification log. SHA256SUMS.verify.log records a clean verification.

## Boundary

This package proves local implementation behavior only. It does not prove clinical validity, specialist approval, E4 hosted runtime, E5 release or owner acceptance. The tool is NOT RELEASED.
