# Tool 070 — Production Build

- Command: `npm run build`
- Result: **PASS**
- Compiled successfully: yes
- Static pages generated: **505 / 505**
- Build ID: `_0QE2k9LiShhJgex4McuR`
- Route HTTP check: **200** for both `/en/smarttools/medical-monitoring/tool-070-oxidative-stress-calculator` and `/ar/smarttools/medical-monitoring/tool-070-oxidative-stress-calculator`
- Build log: `logs/tool-070-build.log`

The build printed optional Supabase environment validation messages for `SUPABASE_URL` and `SUPABASE_ANON_KEY`, which are absent from this local shell. They did not fail the build, type checking or static generation. No environment value was added, read from a secret store or printed.

`next start -p 3105` served the verified route for the browser matrix.
