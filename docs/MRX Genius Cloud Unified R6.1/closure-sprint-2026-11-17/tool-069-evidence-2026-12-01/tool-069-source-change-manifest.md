# Tool 069 — Source Change Manifest

- Source commit: `a974054786af5b21954fb68a0a72fbf994c07370`
- Source tree: `d21d37b1a435d7af7f2b98a424b17a9bd476a53b`
- Parent: `89e0fcc8a34153e32defa563a8879411710dab34`
- Diff: 19 files changed, 1,997 insertions, 425 deletions

## Files

| File | Status | SHA-256 | Bytes | Lines |
| --- | --- | --- | ---: | ---: |
| `components/smarttools/SmartToolsAIExperience.test.tsx` | M | `FD8299EBFCCAE15D8221FE3608C4230743DEBDB9A67DE5280F7491DAAF6080AC` | 4,773 | 84 |
| `components/smarttools/SmartToolsAIExperience.tsx` | M | `D81AEB7ABCEAA70070C9353F121DBF42294BF3BFD3A4DCA954ED4052BA11EF40` | 1,482 | 35 |
| `components/tools/tool-069-detoxification-optimizer.tsx` | M | `7EC8BA5BCA0AD32E9618ECD82F882A6645613A15E739591DA836C3F9C9642064` | 16,006 | 377 |
| `components/tools/tool-069-detoxification-optimizer.genius.tsx` | A | `6BFA54202F28B3437B4AD3A737D8A13F0A9F0AC5446AA9F92005778FF2EE5946` | 5,822 | 145 |
| `components/tools/tool-069-detoxification-optimizer.test.tsx` | A | `1B719106E907DEE1602B959777178B7D9FC1CBD5F7AF47550B8CD16260E16496` | 6,576 | 126 |
| `i18n/tool-069-detoxification-optimizer.json` | M | `A85DEE968F5C1CF8CEA497F8C614111353436621D6035B2DF98E1693B08B683E` | 17,946 | 279 |
| `lib/tools/adapters/tool-066-070-batch.test.ts` | M | `80E266BE27408842F718F175000742CD2234800AE18D926A858719C98E76B585` | 4,691 | 106 |
| `lib/tools/adapters/tool-069-detoxification-optimizer.ts` | M | `79A6E594761133FE4C317F5415CF8DADCAA819571B1B15508D3619C36800F8DF` | 913 | 27 |
| `lib/tools/engines/tool-069-detoxification-optimizer.test.ts` | M | `125697970387B1827E4108A0F519286466770097541F497D904B74AF98A8D13D` | 3,441 | 62 |
| `lib/tools/engines/tool-069-detoxification-optimizer.ts` | M | `A0D7714480C965B74E363DBE148EDF559B87422CA6149EDAB5B0D49AEA7C7BC3` | 1,145 | 30 |
| `lib/tools/r6/manifest.test.ts` | M | `76429F28DEA32048BBB25E860C98514807D2608FDA0770B61C2230B3C2DDEBB3` | 2,893 | 65 |
| `lib/tools/r6/manifest.ts` | M | `F681D74759922F960FE34CC0CE986A5A86D669C916664BA40368835DCA148602` | 6,154 | 165 |
| `lib/tools/r6/tool-069-detoxification-optimizer-contract.test.ts` | A | `9E2557B45E229A5AEDED89EAA8FED227C92260FA62458F289745707E3EC553F4` | 6,709 | 158 |
| `lib/tools/r6/tool-069-detoxification-optimizer-contract.ts` | A | `CB91C3274D2ABE6FF0D59008E5F3F236FCBAA8FB3864423C5B667868A3B21BBF` | 15,399 | 325 |
| `lib/tools/r6/tool-069-detoxification-optimizer-pipeline.test.ts` | A | `2CD629F24AC547521329365A63D3B0BD8A821B8D3069B71DBFA124135C318BBB` | 5,448 | 120 |
| `lib/tools/r6/tool-069-detoxification-optimizer-pipeline.ts` | A | `94B9F0F08DB8B0F2E93A4E773620B1B737543AFF2D22925E664F2ABBC2665AC4` | 6,926 | 140 |
| `lib/tools/schemas/tool-069-detoxification-optimizer.test.ts` | A | `EF0A47AF3BFCEE50AA43B55BA07C26AE6AB15158A542EAC36F94F129A9CB43FB` | 6,380 | 135 |
| `lib/tools/schemas/tool-069-detoxification-optimizer.ts` | M | `BE1175879FBF00BA63D791A5384CBC065D0E9302BA7CA9C331D27F306CBF7A91` | 4,963 | 121 |
| `lib/tools/smartToolsCatalog7.ts` | M | `64A08AE094B60FC89FACFEF6B89984DDAA3EA566D1AA91C7E9E59A33DE2B4CDB` | 18,015 | 36 |

## Scope notes

- `A` = added, `M` = modified.
- The six R0 files include the schema, engine, engine test, adapter, component and i18n dictionary.
- Shared-file changes are limited to the 069 catalog description, the AI suppression gate/comment, the R6 manifest exemption and the 066–070 batch assertion.
- No changes were made to Tool 066 or Tool 067 source, evidence or refs.
- The main worktree's pre-existing dirty files were not staged or swept.

The machine-readable copy is `tool-069-source-hashes.json`.
