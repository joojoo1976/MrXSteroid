# Tool 062 — Change Impact and Before/After SHA-256 (2026-11-29)

**Baseline:** HEAD `755e61ce725fb7b68437f32817ff3b35d89b7a5f`, R0 record `tool-062-r0-forensic-baseline-2026-11-29.md`.
**Rule:** the 062 cycle writes only the files below. It does not commit, stage, push, reset, clean or deploy.

## 1. Source changes

| Path | Status | Before SHA-256 | After SHA-256 |
|---|---|---|---|
| `components/tools/tool-062-prostate-health-manager.tsx` | MODIFIED | `466DDA7298B7F8D88DA06DE7A46E7D333FC4F53D2EDB9124802C7644D725772A` | `1D3FDABC0122884310D790DA7F173EA30A382B398F46721BFD844F1AA1037EF0` |
| `components/tools/tool-062-prostate-health-manager.genius.tsx` | CREATED | ABSENT | `C1DB18684F4B052B3421F083AE7578CA095FC10DAE5FF554839211F154BF5230` |
| `lib/tools/engines/tool-062-prostate-health-manager.ts` | MODIFIED | `37B9508C1F1883CC323200AF361B88CF9727A35CC032F94E06174E541A45690C` | `999ED8F777E7A05D103AA6716439EFC30AE455C59C076334CD4EB94F3230D01E` |
| `lib/tools/engines/tool-062-prostate-health-manager.test.ts` | MODIFIED | `A85D2E6E6FAB69CD6B8A9107BD9DCEA489ACBECFFD3A05FD19EF7B0895401F47` | `BB070DE75D6F8312E1B9010DD76E463C559BF750B3E2EF8D66B729AAA2D28731` |
| `lib/tools/schemas/tool-062-prostate-health-manager.ts` | MODIFIED | `1048ADC46AA8499EA8FD7DDFBB55FA494179134DAD4E0AEE34DCC907B7BB883F` | `84C5FCE403871147BE6CB3DA4E2D0E2750C8E03A14CBA846EBB2397AFB582D2A` |
| `lib/tools/schemas/tool-062-prostate-health-manager.test.ts` | CREATED | ABSENT | `C81C401320C17AF618BC377BCAB4B0C0EE84C83617E5314CDBA78F8309C22463` |
| `lib/tools/r6/tool-062-prostate-health-manager-contract.ts` | CREATED | ABSENT | `526B3EECC725D2BD1C77F7CDABE325D48C82488F5F817E393D126BEBCE43A53B` |
| `lib/tools/r6/tool-062-prostate-health-manager-contract.test.ts` | CREATED | ABSENT | `1FCEED225B5E9D69C301EBAA32CC396C8B396E0CA146F8094F9E6832DB745200` |
| `lib/tools/r6/tool-062-prostate-health-manager-pipeline.ts` | CREATED | ABSENT | `2CAD03B90C22E4FB1C949006025AD337A2B8AF22EE248D397B9C8F13083632A8` |
| `lib/tools/r6/tool-062-prostate-health-manager-pipeline.test.ts` | CREATED | ABSENT | `81A25B516D003DB7389A02487F449A1279F3C2B978F35DEDC69A841BDB5F92CA` |
| `lib/tools/adapters/tool-062-prostate-health-manager.ts` | MODIFIED | `87D94E33FCF4A0DEE4C817961F7BCE18970AAAEB5BD8CC1AA0AF669DEF9DC2A1` | `DB6C2CE78F402AF07EDE4C0B2C142C593130A064F096644F5DAE0282EC5A3F56` |
| `i18n/tool-062-prostate-health-manager.json` | MODIFIED | `25127736510AC2993EF7B204A995210E13EB87876F6C7A14C73221110751FD01` | `08FCCFD03871E74428E4E600577B5F232348AA2D9AE2419BC40A54979C2E6422` |
| `components/tools/tool-062-prostate-health-manager.test.tsx` | CREATED | ABSENT | `5029BF4CB4E0D3ED29C999DFBF0055A0B068CC0BBD997942B0BDD914B2949300` |
| `components/tools/tool-062-prostate-health-manager.degraded.test.tsx` | CREATED | ABSENT | `19E015DDB892C4AA791B1128796CE93B8B455B2CDB1B2B01D97A2F9875BE2BA0` |

The complete machine-readable table, including shared files, is `tool-062-before-after-sha-2026-11-29.csv` (24 rows: 12 modified, 8 created, 4 unchanged).

## 2. Shared-file impact

| Path | Status | Before | After | 062-specific delta |
|---|---|---|---|---|
| `lib/tools/smartToolsCatalog7.ts` | MODIFIED | `C64784AFDD7CF2FD1DA63526D44904F34DC31BDFCACCD8D51DFF4F1D0E2B4985` | `EBF95B8A88DAD86EBFC4766D7C111B46C1DA575830A843C0DB32204EF66C02C0` | description becomes “Descriptive PSA value difference…” / Arabic equivalent; identity fields untouched |
| `lib/tools/r6/manifest.ts` | MODIFIED | `5827FA6D1F45E733E361F15FB8FC22B113B28C8BD82B23BCA13FBAC59E274F2D` | `DFFEB25C2ECEB94DB254C89FB3D50BA037EB4A9DB8CBE6F2AE7017804F25C2DA` | adds 062 to `R6_EXEMPT_SLUGS`; one comment |
| `lib/tools/r6/manifest.test.ts` | MODIFIED | `BC7D18B0A8A531FFB882F549A054314976AF4F5124B0A937C3D70FE5EE39AC1F` | `3D0C3088F53137EBF62BFD4177EEF4408AB5BE8CD380F5570E1A70BDD49A0B0A` | explicit 062 exemption assertion |
| `components/smarttools/SmartToolsAIExperience.tsx` | MODIFIED | `401A393D71D72E7D54FE0F0553DB515D8E6B2D7ED987D5996BFBF5CB56F2D621` | `816DC752296C1A3F2DDF9B871007399681098BD42F3031E3C2D00C2877051C17` | 062 added to suppression set |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | MODIFIED | `9940D825DEAA652C22C35BE827C184365BF7443478A8D0D69D4D7D5E5DBB1783` | `3B89F0570E22E5EE34FDE1691860D97B7030FF917F0B18716BB0F430C7E24820` | 062 no-AI test |
| `lib/tools/adapters/tool-061-065-batch.test.ts` | MODIFIED | `F89432BEB8015899863E3180D8BF4F24C24533BE5AF8074A8A35C1C30D399D51` | `9A6ACA8964996C8F146C06A19FA7B266B8CB8E860A4925739921DD2F064D4A97` | 062 expectation changed from `PSA_BAND` to descriptive arithmetic |

For shared files the “before” value is the R0 table hash where it exists, otherwise the Git HEAD blob. “After” is the SHA-256 of the **committed 062-only blob**, not the wider local worktree, which still contains additional uncommitted 061/other changes. Line-ending normalization can affect a blob-vs-worktree hash, so the 062-specific delta above is the authoritative description; the hashes are integrity references for the pushed commit.

## 3. Explicitly unchanged

| Path | Current SHA-256 | R0 SHA-256 |
|---|---|---|
| `lib/tools/registry.ts` | `39891CB920E35838C93F899E6EB6EA5461AC4B1567AB55814957178F74B2F638` | same |
| `lib/tools/categories.ts` | `E2CC7F4086904107FE35731706B9711FC4F4E1DC63B84C7292BCE87233F0C705` | same |
| `app/smarttools/[category]/[tool]/page.tsx` | `351E7CBEA48F863AFB0305CFFB3E950E814F91C00319B4CEBDA982AF8026F4C3` | same |
| `app/smarttools/tool-062-prostate-health-manager/page.tsx` | `7C4876C62A048A1DA29416F003FC9933ED30B9738E1798C34221BC3146033CF2` | same |

## 4. Behavioural impact

- Removed: age ceiling, `0.75` velocity warning, PSA bands, fake confidence, fabricated range, defaults, auto-draft, dashboard save, AI context, fake epoch timestamps.
- Added: blank-first two-field form, guarded arithmetic, five UI states, N/A clinical literals, 12 suppressed E0 claims, GENIUS-12/CORE-5, local CSV, privacy boundary.
- No route or identity change. No database, migration, RLS, Supabase, cloud or deployment change.

### 4.1 Defect found in the final visual review

The first completed browser capture passed its numeric/state assertions but the English screenshot visibly showed **“undefined”** in GENIUS box 8. Root cause: `TOOL_062_CROSS_TOOL_LINKS` referenced four labels that were absent from the i18n file, and the 063 link used `medical-monitoring` instead of its canonical `hormonal-health` category.

Fix:

- added EN/AR `cross_061`, `cross_061_reason`, `cross_063`, `cross_063_reason` (143 keys/locale now);
- corrected the 063 category to `hormonal-health`;
- added a contract test that resolves every target href and asserts every label/reason key;
- added browser assertions `noUndefinedText` and `crossHrefsOk` to every snapshot;
- rebuilt and recaptured all 30 browser entries.

This is recorded as a real pre-closure defect, not hidden as a test-only fix. The final screenshots and JSON are from after the correction.

## 5. Preserved files

All 056–061 evidence packages were hashed and left unchanged: 185 evidence entries, 0 mismatches. See `tool-062-historical-preservation-2026-11-29.md`. The two 059 shared-source mismatches are later cumulative edits, not 059 evidence changes.

## 6. Git state

No commit, stage, push, merge, rebase, reset, clean, checkout or deploy was executed. The working tree remains dirty as it was at R0.
