# Tool 060 — Before/After SHA-256

- **Date:** 2026-11-29
- **Baseline:** R0 `tool-060-r0-forensic-baseline-2026-11-29.md`
- **Hash algorithm:** SHA-256, uppercase hexadecimal
- **Git HEAD:** `f6bc970fc1084e276ba29d703c4af9aca08b3a53` (unchanged)
- **Production status:** not committed, not pushed, not deployed

## 1. 060-owned files

| # | File | Before (R0) | After (final) | Status |
|---:|---|---|---|---|
| 1 | `lib/tools/engines/tool-060-5-alpha-conversion-calculator.ts` | `1120177D4E6DB7DF294D52BE0147C435D583A738945927E8108F0BB05BF375E1` | `38E61CE53D50EF45C04A4E99ED87DE1C6DF78AF8108D041856EFC016ECEEF6D0` | rewritten |
| 2 | `lib/tools/engines/tool-060-5-alpha-conversion-calculator.test.ts` | `EA0057B818A7F14ACE87EFEA954A72C23116D772BCE4B3A3FF8479D3B99F9C5A` | `44C32F1F562C73C2F38F29405A0CA30BF20ABAA44783DBC9649735311189EBD1` | rewritten |
| 3 | `lib/tools/schemas/tool-060-5-alpha-conversion-calculator.ts` | `E34B2F29DB3C33F00C31341CCD570AA5677308AB1CC6E2F2330ED6B4BE900510` | `209E351DEBB738D908D45FDDD72B58532DA72780F5E1BAF387C0D863D81A3755` | rewritten |
| 4 | `lib/tools/adapters/tool-060-5-alpha-conversion-calculator.ts` | `54A63D528B013DD026B05228A98498CEB03D5B376F243126625D0E7915248BA5` | `5D04F14EA86E52CEC7694C21B3804BA6616BA577D5727924F9E97630A1CDD004` | rewritten |
| 5 | `components/tools/tool-060-5-alpha-conversion-calculator.tsx` | `944DF21051C0F180ED3049A8F1C271D6EA7AFCA6950B5B4B73BF31F1ED806F79` | `457ABDA5F3B71D5C43D2730247E3F6778B0D3A753F03795E87FB2B3F2E6BD051` | rewritten |
| 6 | `i18n/tool-060-5-alpha-conversion-calculator.json` | `5A19245EE8B20A1A2628527DF31DA8908CE4BCA0831DF7DCBA144151F0386C93` | `0C861DFE9BD566FD8EDF8AD28154F53E29599BA21C371EA8695D23A820FE8ACC` | rewritten, 103 keys/locale |

## 2. New 060 files (absent at R0)

| # | File | After | Status |
|---:|---|---|---|
| 7 | `lib/tools/r6/tool-060-5-alpha-conversion-calculator-contract.ts` | `2DF93DD96946C4414D5FE0AA4BC956464577198ED96E9B5D88511A0341FA0BBB` | added |
| 8 | `lib/tools/r6/tool-060-5-alpha-conversion-calculator-contract.test.ts` | `FF4C9536D9BF3F7709BD0D92C8F480E42BE3BA4BA5CC300FE8716650EE2BB479` | added |
| 9 | `lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline.ts` | `0C0ECD205202A622C644B0938A96E2D3F534667F9083BAC2E39748D291CE9A6D` | added |
| 10 | `lib/tools/r6/tool-060-5-alpha-conversion-calculator-pipeline.test.ts` | `65D8430A50B533CAB949572A370F05D1AB0FD28DBC4B0B3D18DED15899D626C3` | added |
| 11 | `lib/tools/r6/tool-060-i18n.test.ts` | `8305432B9FA8986B9BCAA2604975E28175A563DC85C4AC0EC37ED9E2E86785AC` | added |
| 12 | `lib/tools/r6/tool-060-runtime-negative-coverage.test.ts` | `C5DA85D382DFC6272AA512ECE6077B073F4F74909374F23FABE5AD15A593EBDC` | added |
| 13 | `components/tools/tool-060-5-alpha-conversion-calculator.genius.tsx` | `00938A799F847C87FB97BC1DABEE0B682E1968AA27DD57CD639F897C2763C1D3` | added |
| 14 | `components/tools/tool-060-5-alpha-conversion-calculator.test.tsx` | `5F8E8D4205F8D127A45A383E055715F801B412B81A3B08A85850A9597EA0C65C` | added |
| 15 | `components/tools/tool-060-5-alpha-conversion-calculator.genius.test.tsx` | `6DA9E2F9688A56B72919F4D6CC1654BF8A15A9DD2A1D80007E55FBDEA42E205A` | added |
| 16 | `components/tools/tool-060-5-alpha-conversion-calculator.degraded.test.tsx` | `5DC3B536A1ED35F334A2FA0697844A7142892C527344FB2723CA8EC961A5BF62` | added |

## 3. Shared files

| # | File | Before | After | Delta |
|---:|---|---|---|---|
| 17 | `lib/tools/adapters/tool-056-060-batch.test.ts` | `094ADFDBB7734FEC14B0E14FCF09C6E88E622CC426CCB14CF5E78860D418EFEF` (R0) | `D14E9797726B3B211CCED0F0953430C072514C9DC22BA84F92C8A4D00816CD9A` | 060 case only; 056–059 changes were already present |
| 18 | `lib/tools/r6/manifest.ts` | `1C1A27838460E1E47F5D4592F47BC7EE38CFF2DE8763D30DD0432DFE91167D18` (R0) | `66F3943374153667F9518C6930533CD3797FB6E7A5512B80C3A2694A6A3BF530` | 060 exemption + comment; 056–059 already present |
| 19 | `lib/tools/smartToolsCatalog7.ts` | not captured in the R0 hash table; HEAD blob `0450EA118E0CABD553852E7B30146F1FDDBD9574EBB88E79E6A309D995EA5747` | `D81505A79B1C68CEB214E6D381481F3692F33D37F875605E9FAE917FF416F0C1` | 060 description only; 056 line already dirty |

The catalog file's R0 snapshot was not hashed in the R0 report. The HEAD blob is
shown only as a Git baseline; it is **not** labelled as the R0 working-tree hash.
The final hash is exact.

## 4. Unchanged identity files

| File | Before (R0) | After | Status |
|---|---|---|---|
| `lib/tools/registry.ts` | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` | same | unchanged |
| `app/smarttools/tool-060-5-alpha-conversion-calculator/page.tsx` | `691DC264CCBE61DD0493C6077480C3A91E42CE80C3C3B6EE13545025BC677693` | same | unchanged |

These hashes prove identity/route preservation at the file level.

## 5. Verification

```
Get-FileHash -Algorithm SHA256 -LiteralPath <file>
```

All hashes were computed after the final formula and label edits and before the
evidence-document set was finalized. Source files were not edited afterward.

## 6. What the hashes do not prove

- A hash proves byte identity, not correctness, safety or clinical validity.
- A changed hash is expected for rewritten implementations.
- A new file hash is not an approval.
- No commit, signature, timestamp authority or deployment attestation is implied.

## 7. Verdict

**HASH MANIFEST COMPLETE.** Six 060-owned files were rewritten, ten were added,
three shared files carry bounded deltas, and two identity files are byte-identical
to R0.
