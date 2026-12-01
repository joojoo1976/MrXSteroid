# Tool 067 — static gates and exact-commit build

## Exact-commit build

| Item | Value |
|---|---|
| Worktree | E:\MrXSteroid-worktrees\tool067-verify |
| Commit | 622f3375259890fc6b0fa49c9ad8fb9ed41ff09d |
| Command | npx next build |
| Exit | 0 |
| BUILD_ID | 8__ifZf0CoYevHF_CAGP- |
| Next.js | 15.5.23 |
| Log | isolated-tree-build.log |
| Result file | isolated-tree-build-result.log |

The first attempt timed out at the top-level tool limit and killed the child build; it produced no BUILD_ID. The successful run was executed in the background and completed with BUILD_EXIT=0. Only the successful log is included.

## Type and lint

- npx tsc --noEmit: exit 0, no output.
- npx eslint on the seven 067 source files: exit 0, no output.
- Test files are ignored by the repository ESLint configuration; this is an existing config behavior, not a claim that tests were linted.

## Source governance

- Source commit changed 20 files, 1917 insertions, 291 deletions.
- Parent is f47188ea8b3e885abda6a07f42967ae3d8fb5e98 (sealed 066).
- The six 066 core files have identical SHA-256 at f47188e and at HEAD.
- The 067 legacy files and current files are listed in tool-067-before-after-sha.csv.
- No force push, merge, rebase, reset, clean, deploy, database, migration or RLS command was executed.
- The main worktree remains dirty with unrelated prior-cycle changes; the clean worktree is the verification source.

## Static safety scan

See static-scan.log:
- persistence: NONE
- network-or-AI: NONE
- z.any: NONE
- mixed-unit division / t_to_e2_ratio: NONE
- 0.85/0.75: only suppressed claim C-067-12
- legacy bands: only suppressed claims C-067-04 and C-067-08
- AI suppression includes tool-067
- i18n parity: EN 111 / AR 111
