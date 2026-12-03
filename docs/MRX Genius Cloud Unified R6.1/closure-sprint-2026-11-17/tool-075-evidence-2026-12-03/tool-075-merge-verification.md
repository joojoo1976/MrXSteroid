# Tool 075 — Merge Verification

**PR:** #18 — https://github.com/joojoo1976/MrXSteroid/pull/18  
**Merge commit:** `c8dc18ffc4689838bbc193ba09626dabc12f3f55`  
**Parents:** `27dadc89d9dd2068369dc408819d91b4a7076e98` (main) + `9cce8cf717bce9bcf8349c9b1bd0eb9b1d7d593a` (Tool 075 head)  
**Remote main after merge:** `c8dc18ffc4689838bbc193ba09626dabc12f3f55`  
**Status:** merged normally; **NOT RELEASED**.

## Merge method

The PR was merged with the GitHub merge API using `merge_method: merge`. It created a true merge commit with both parents above. No squash, rebase, force push, history rewrite, reset, clean or branch deletion was used.

## Pre-merge tree proof

A detached worktree at `origin/main` received a local `git merge --no-ff --no-commit 9cce8cf7`. There were **no conflicts**. On that merged tree:

| Check | Result |
| --- | --- |
| Focused suite | **76/76 PASS**, 10 files |
| `tsc --noEmit` | exit 0 |
| Merge state | clean, no unmerged paths |
| Source/evidence content | present; no Tool 073 or Tool 074 file changed |

Logs: `logs/merge-tree-focused.log`, `logs/merge-tree-tsc.log`. The temporary worktree was removed after the proof; the real merge was performed by GitHub.

## Post-merge verification

- `origin/main` resolved to `c8dc18ff` immediately after the PR merge.
- The merge commit has exactly the two parents shown above.
- The Tool 075 closure report and evidence directory are present on `main`.
- PR #18 is `closed` and `merged: true`.

## Pages workflow incident and fix

The first post-merge GitHub Pages run (`47021349202`) failed because `tool-075-i18n-parity.md` contained an unterminated opening double-brace token in a list of placeholder markers. That defect was introduced by this PR and is not externalized. It was fixed on `main` in `df2de811ffb5cd0547e76f421fbcfd903b0fbb21`.

The rerun (`47021697687`) then failed at `docs/MrXSteroid_Genius_Intelligence_V4.0/R5_DYNAMIC_MEASUREMENT_INPUT_SPEC.md:49`. The **baseline** commit `27dadc89` has the same failing Pages build and the same Liquid error (run `47010597923`). The remaining Pages failure is therefore **FAIL_BASELINE**, not a Tool 075 failure and not green. It is not counted as PASS and is not used as E5 evidence.

## Checks at merge time

| Check | Result | Meaning |
| --- | --- | --- |
| GitGuardian Security Checks | success | no secret detected on the PR head |
| backup-artifacts | success | artifact backup job passed |
| Vercel Preview Comments | success | preview comment job passed |
| GitHub Pages build | failure | Tool 075 marker fixed; remaining failure is baseline R5 doc |

No Vercel deployment or pending status is treated as E5 evidence.

## Release consequence

Merging code to `main` does not release the tool. The ledger remains **65 PASS / 1 FAIL_BASELINE / 4 BLOCKED / 1 PENDING = 91.55%**, E3-local. E4, E5, D-C4, D-CLIN, D-W18 and owner acceptance remain open.
