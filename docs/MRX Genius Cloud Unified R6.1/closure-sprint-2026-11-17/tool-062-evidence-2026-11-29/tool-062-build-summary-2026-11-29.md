# Tool 062 — Build Summary (2026-11-29)

| Item | Value |
|---|---|
| Command | `npm run build` |
| Result | **PASS**, exit 0 |
| Next.js | 15.5.23 |
| Build ID | `_zqtLOCHU9enzHuhEEhms` |
| Build origin | clean `.next` after stopping the old server |
| Compile | `Compiled successfully` |
| Type check | included in build; separate `tsc --noEmit` also exit 0 |
| Lint in build | skipped by repository config; scoped ESLint run separately, exit 0 |
| Artifact check | `check-backup-files.mjs` passed before build |
| Server | `next start -p 3102` |
| EN canonical | 200, 91,514 bytes |
| AR canonical | 200, 94,077 bytes |
| Legacy flat | 308 to canonical |
| Build log | `tool-062-build.log` |

The only stderr noise is the existing Browserslist “caniuse-lite is 10 months old” notice. It is not a build failure.

**E3-local only.** No deployment, CDN, DNS, production monitor or E4 validation was performed.
