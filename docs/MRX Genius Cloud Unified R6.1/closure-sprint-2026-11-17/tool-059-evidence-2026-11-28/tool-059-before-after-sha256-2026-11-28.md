# Tool 059 — Before/After SHA-256

- **Baseline:** R0 capture, 2026-11-28.
- **After:** current working tree, 2026-11-28.
- **Algorithm:** SHA-256, uppercase hex.
- `ABSENT` means the file did not exist at baseline.
- `RECONSTRUCTED` means the before value was reconstructed by removing only the
  059 change from the current file, because the shared file already carried
  uncommitted 058 work at R0. The method is stated; it is not presented as a
  directly captured hash.

| # | File | Before | After | Change |
|---|---|---|---|---|
| 1 | `lib/tools/engines/tool-059-androgen-receptor-optimizer.ts` | `FF59297FBC54842B58281B09DC05529BB7452A41CE9380B35225CBA32DCF5951` | `9D4D168AF85F5C9501EDBC24691AE4503B1CC80B68BC498D5A65C574176CB6AB` | rewritten |
| 2 | `lib/tools/engines/tool-059-androgen-receptor-optimizer.test.ts` | `D9943D91F3CE72A835A7128F212B913319BA754F609A064CE0091C0A4580E02A` | `68F255A1A4272017C347750926384DC5F14792E3A7D7FF03D557BBC5F9673CF4` | rewritten |
| 3 | `lib/tools/schemas/tool-059-androgen-receptor-optimizer.ts` | `4C5A54EB765E1A6811C88B6887EC33F3763837F78BF0B4DE04967B71EA216C53` | `C1BCD545B7D4204B21EB655C5D7EA3B74625D0FF2E8E21D9F375302C4DC847A6` | rewritten |
| 4 | `lib/tools/adapters/tool-059-androgen-receptor-optimizer.ts` | `5DFEE9A6D0864EBCD96E45C5342E9939BCCC6CECC644F212DC6A66D45FB82685` | `4BFE7BAE8A2F175D51F923FDA167DA0517A71FE21A82BAC81BCE715714F2DA16` | rewritten |
| 5 | `components/tools/tool-059-androgen-receptor-optimizer.tsx` | `0E83A3E0DFAAD09781D4F8C96924421B57035A1E600856DA35CE2AD84E1F2E03` | `80AEC0D74957D423135C428B2A4A3E45F4235C7844E88BC345570F165C1122EA` | rewritten |
| 6 | `i18n/tool-059-androgen-receptor-optimizer.json` | `B6B9FB4B129303D2C382C3D830026A799D492FC022943EC4B27CCD3A6948D55A` | `1E54BFC2A4FD3D78F9BE3CDDB77ADF2B719ECC44D0BAE5EB2B6758985B656F55` | rewritten (106 keys/locale) |
| 7 | `components/tools/tool-059-androgen-receptor-optimizer.genius.tsx` | ABSENT | `7774AC72AFC87A1A9665FEDFE44364E8AE093FD2F04A3F356E0A6799539128DF` | added |
| 8 | `lib/tools/r6/tool-059-androgen-receptor-optimizer-contract.ts` | ABSENT | `9BF642ADE62678F6E32212BA9BF7BBC814F215486B68682B17228FC99A8B9BF1` | added |
| 9 | `lib/tools/r6/tool-059-androgen-receptor-optimizer-pipeline.ts` | ABSENT | `26FF93B454530688F75FAAE9726AFB5F45ED84B0D29F7A42D3705B21A597F4DB` | added |
| 10 | `lib/tools/r6/tool-059-androgen-receptor-optimizer-contract.test.ts` | ABSENT | `AA3BC8F4D5540DE28ADC6DD70443FCFEF5EB0247A0EF624B24B9DE507016990D` | added |
| 11 | `lib/tools/r6/tool-059-androgen-receptor-optimizer-pipeline.test.ts` | ABSENT | `189045A57725598A73F06AA4883D165789C3D8D7A819768EFB6326B15F1F33B5` | added |
| 12 | `lib/tools/r6/tool-059-i18n.test.ts` | ABSENT | `3D570F4281551ACE4E7FFDBE6AE7F10DF4791FF767B27831B6EDECFBCE36D45A` | added |
| 13 | `lib/tools/r6/tool-059-runtime-negative-coverage.test.ts` | ABSENT | `5BF96DACC84FA433BA78D5855F96E1E993506BB7C0BA39CEAFE1DC1135A53225` | added |
| 14 | `components/tools/tool-059-androgen-receptor-optimizer.test.tsx` | ABSENT | `E6CE4EAB9F1C3F08C4789A71EF6B203815426C42757A361532F9068697028407` | added |
| 15 | `components/tools/tool-059-androgen-receptor-optimizer.genius.test.tsx` | ABSENT | `5F29D709BEF7898943A613CE3DBD67A22E7CB01792329ABF2FAE7E9C1F0896F4` | added |
| 16 | `lib/tools/adapters/tool-056-060-batch.test.ts` | `65EAB9BA81945C35063CFEFC551DB48CD9F2753A905602C7609A2F41F22EC9B7` RECONSTRUCTED | `094ADFDBB7734FEC14B0E14FCF09C6E88E622CC426CCB14CF5E78860D418EFEF` | 059 case only |
| 17 | `lib/tools/r6/manifest.ts` | `AC2AE9F7FED2998A262D24FA3190BE8E3ACC23ED1FFB04553AE959016E254E51` RECONSTRUCTED | `1C1A27838460E1E47F5D4592F47BC7EE38CFF2DE8763D30DD0432DFE91167D18` | 059 exempt added |

## Unchanged identity

`lib/tools/registry.ts` was not edited. Tool id, slug, version, category, href,
access tier and order are unchanged. No route file was renamed or moved.

## Verification

The 17 after-hashes are re-hashed in `SHA256SUMS` together with the evidence
artifacts. A checksum mismatch is a failed verification, not a warning.
