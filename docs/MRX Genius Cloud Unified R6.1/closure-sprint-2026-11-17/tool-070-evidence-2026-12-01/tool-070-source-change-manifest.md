# Tool 070 — Source Change Manifest

- Baseline: `c8063bceeaf226aca8ea7b59325eb1d5c36d0938`
- Changed source files: **21**
- Added: **8**
- Modified: **13**
- Deleted: **0**
- Tool 070 files: **14**
- Shared integration files: **7**

## Tool 070 files

| Status | Path | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| M | `components/tools/tool-070-oxidative-stress-calculator.tsx` | 15789 | `007895F23A5608B0E0468C984C041C4067F1EF4E9F0D6BE1401F634635969B4E` |
| A | `components/tools/tool-070-oxidative-stress-calculator.genius.tsx` | 5820 | `8194E4FE379D301EFC4441FB43F8A61226056B40C348571C7F7A4D6E51C9A8B2` |
| A | `components/tools/tool-070-oxidative-stress-calculator.test.tsx` | 5342 | `4DB6640EA46185C75853EE086DA59DE3723A1FF76C7EDDDA8E2910AC51A25929` |
| M | `i18n/tool-070-oxidative-stress-calculator.json` | 17114 | `DB1F8B78E874218999681C02FA69816B2022E0EDCE938341AB12C1D82F609032` |
| M | `lib/tools/adapters/tool-070-oxidative-stress-calculator.ts` | 935 | `BDFF38332371F2582DD98F1222493C42C9B3AF79EE4914912E3443F95C7C8264` |
| M | `lib/tools/engines/tool-070-oxidative-stress-calculator.test.ts` | 3866 | `8FEB5E68749B4B74F35A105A426264E3BA70F8D5D2F3616A1AF110F3242D71AF` |
| M | `lib/tools/engines/tool-070-oxidative-stress-calculator.ts` | 1198 | `A1CEE5234395C28673081811EEA29375C9517D49B303CB97F9EDDA5CD0E386C5` |
| A | `lib/tools/r6/tool-070-i18n.test.ts` | 1501 | `9F541E5675879EF7B5D2A2AAA08DB5A57976C4705C4B5641B219D1C7C8AA3550` |
| A | `lib/tools/r6/tool-070-oxidative-stress-calculator-contract.test.ts` | 6583 | `D0D4C15A578783B501BAA73DFBBCABAB2962DEFABA809A767E65A91B1D723084` |
| A | `lib/tools/r6/tool-070-oxidative-stress-calculator-contract.ts` | 15748 | `1E0C53ADF6BF9FE5A224F20073646884F47D488397ED1079174CBBEBC397D58D` |
| A | `lib/tools/r6/tool-070-oxidative-stress-calculator-pipeline.test.ts` | 5804 | `A7DA7725828BA8A0287446BAF63BA0FF942939EACE4AA594A3E1E5ACF2632102` |
| A | `lib/tools/r6/tool-070-oxidative-stress-calculator-pipeline.ts` | 7248 | `0FAC9BE21BBA34773066A720377FBA901F3306A29EAFC747B32B0B7B81082A18` |
| A | `lib/tools/schemas/tool-070-oxidative-stress-calculator.test.ts` | 5988 | `6DD8069EEDB6863FB581C2BB8ADF5ED98584F726B84C7AAF653B20202242067F` |
| M | `lib/tools/schemas/tool-070-oxidative-stress-calculator.ts` | 5167 | `7D3EE186D9990D2A9B61E11F7D8882BBBA206B76E35C8ED29F7619F9891B65F6` |

## Shared integration files

| Status | Path | Change | Bytes | SHA-256 |
| --- | --- | --- | ---: | --- |
| M | `components/smarttools/SmartToolsAIExperience.test.tsx` |  | 5611 | `1FB0348313E4220336DCA0710E66F3B220A414CD6B20A5C9459C05A714935D20` |
| M | `components/smarttools/SmartToolsAIExperience.tsx` |  | 1590 | `47B5157EE4560E7BE389C22B28874F8060CD4D18B4B315AABB5A43470847D89E` |
| M | `components/tools/tool-069-079-header-preferences.test.tsx` |  | 3520 | `AA5CAFC8725CE50CB0BA895D956F505370A33F28FD0E4B32BA492B19D7E067BA` |
| M | `lib/tools/adapters/tool-066-070-batch.test.ts` |  | 4995 | `56E8CEB1D264F35998D171DB397092F7E51F93E6937D6535211FC938C2E34F03` |
| M | `lib/tools/r6/manifest.test.ts` |  | 3201 | `4DB1B821B262EBD7BC0D2AC8DB52CCB18068B576E015737664226D25A0D0EA69` |
| M | `lib/tools/r6/manifest.ts` |  | 7287 | `84A17AD91F2E9B5DE3EEA420860934B099306EBE29A43DA152672B0715F98229` |
| M | `lib/tools/smartToolsCatalog7.ts` |  | 18304 | `B3750085FA53495EEBC9D0C5D21437D29DB14457C5D71774DF6297E03131B17A` |

## Shared changes explained

- `lib/tools/r6/manifest.ts` adds the 070 exemption only. The exemption states that 070 has no approved clinical model and must remain a descriptive record.
- `lib/tools/r6/manifest.test.ts` asserts the exemption so a future change cannot silently upgrade 070.
- `components/smarttools/SmartToolsAIExperience.tsx` extends the suppression range from 061–069 to 061–070. The comment was updated with it.
- `components/smarttools/SmartToolsAIExperience.test.tsx` adds a 070 no-explainer case.
- `lib/tools/smartToolsCatalog7.ts` changes only the 070 EN/AR description to “Descriptive oxidative-stress observation record; no score” / “سجل وصفي لملاحظات الإجهاد التأكسدي؛ بلا درجة”.
- `lib/tools/adapters/tool-066-070-batch.test.ts` updates the 070 batch expectation to the descriptive record and N/A outputs.
- `components/tools/tool-069-079-header-preferences.test.tsx` is a stale test repair: it still expected the removed 069 hepatic score/tier. It now asserts the descriptive 069 record. It does not change 069 production code or evidence.

## Deletions

None. No file, report, history or evidence record was deleted.

## Raw-byte hashes

The machine-readable list is `tool-070-source-hashes.json` using SHA-256 over exact file bytes.
