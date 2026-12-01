# Tool 057 — Before / After SHA-256

Before values were taken at R0 from the untouched working tree (read-only) and stored in `tool-057-before-sha256.txt`. After values were taken after the last source edit and before packaging.

## Modified files

| File | Before SHA-256 | After SHA-256 | Change |
| --- | --- | --- | --- |
| `lib/tools/engines/tool-057-free-testosterone-manager.ts` | `6e0cf3e715cfae7d9bd1da3182482cc0174ac8fae2f76f82fb5e9d917f62b129` | `8d60c53d1940d355e9a314fe9d5c57d06f6d68334ff7871344f0af158c8eed76` | rewritten |
| `lib/tools/engines/tool-057-free-testosterone-manager.test.ts` | `854270d25e6de06e7f58cb575af4e01ede0e2abb190cfc9630c33da92a6b02ff` | `4f078953368efd98cb7996b0e6300a1a97438e167387c2fee5226830e2d54acf` | rewritten |
| `lib/tools/schemas/tool-057-free-testosterone-manager.ts` | `e471144a6ae943056817d7c40cf77d2ca6a6fd8bc42b057b7493318e774e67fe` | `e98887eeab5bd179c5aa80090c79283560affac417fd5729128a6e78da6202c9` | rewritten |
| `lib/tools/adapters/tool-057-free-testosterone-manager.ts` | `921db1d37c3b5c0ab882eff7e778186fa0b947a82a48093cd8cdf45040596e52` | `f403e463751f38f761e42f4efc939a95700595c898e01b430874c3e536623b34` | rewritten |
| `components/tools/tool-057-free-testosterone-manager.tsx` | `b1f9b8f6e26439a3a43e675eece74211dc496fe33eb274f114de689a9ff8b399` | `567f80c0cfa599af3dbfe48b18cf3ae377d3003a032976a554db4fff721931d1` | rewritten |
| `i18n/tool-057-free-testosterone-manager.json` | `a2dc811e950b7d81b8680f65ebbe24af7f044465d6728d78f64889c8e2dbcedc` | `76d6164c4c9a929f6f745eeaf44aed9866166e6beade453687d19c4bf8205933` | rewritten |
| `lib/tools/adapters/tool-056-060-batch.test.ts` | `a34734edcd57f978a4393732ad96791bbbe63727c9034654fa74bb771cf14513` | `0fe352549a14eaf64977420ccc183d91180a09b2fb5cf4d994cc9e5978244a35` | rewritten |
| `lib/tools/r6/manifest.ts` | `cb522f65fd0ed9eda1ef5328922f9cfeeca4ed76aaebd8a22332e7db4565513e` | `93c5a3da15ea3a698c7b2d3c92dc76dda250a75c68ffcc41f771d1f407d3ffc8` | rewritten |
| `components/tools/tool-041-060-header-preferences.test.tsx` | `e3e161f955736c2b42dd2787f3275a85e1a8e28b909435b2414372cda6cdd052` | `e3e161f955736c2b42dd2787f3275a85e1a8e28b909435b2414372cda6cdd052` | unchanged |
| `lib/tools/r6/p03-runtime-negative-coverage.test.ts` | `a755a7d3c016ac5ea38c4c6d891ba294a6c7172ba11d6d3c8aa193442753ecca` | `a755a7d3c016ac5ea38c4c6d891ba294a6c7172ba11d6d3c8aa193442753ecca` | unchanged |

## Created files (no before hash)

| File | After SHA-256 |
| --- | --- |
| `lib/tools/r6/tool-057-free-testosterone-manager-contract.ts` | `5beb74105ef0b4fc04f4d8deabe0b3527d389eaa1be35b6b986cf5bf74f369c6` |
| `lib/tools/r6/tool-057-free-testosterone-manager-contract.test.ts` | `84955f4d22d4ff3b9ff504015654c60b7fce7de4df3492972ee294f10c061327` |
| `lib/tools/r6/tool-057-free-testosterone-manager-pipeline.ts` | `8920ac405bb15428671040301bc5a841e6797e3f8f9fb8e6107638997f34c375` |
| `lib/tools/r6/tool-057-free-testosterone-manager-pipeline.test.ts` | `b7f253e38036e7747f54a3018ba999275a0246a10b9ec3e42e3ab5be777e024c` |
| `components/tools/tool-057-free-testosterone-manager.genius.tsx` | `dd4af982a01a4a994c0fac4208666f1fa0047e5f4621e95ed66174d84b12ce10` |
| `components/tools/tool-057-free-testosterone-manager.genius.test.tsx` | `e96461d67d1a3abb5e1bf955d2c7b90bf0f429b8a22b487f14e80506d0b0d31b` |
| `lib/tools/r6/tool-057-i18n.test.ts` | `45a50896a173f8dbb9962b01ee0fed69e371834ccefc929b6ae65b8f19b80407` |
| `lib/tools/r6/tool-057-negative-coverage.test.ts` | `334a1fdd5880342268c40ec4b8c2138bbef8dc98d7f2fbb1e823a881f4e454cf` |

## Shared files touched

- `lib/tools/r6/manifest.ts` — one line added to `R6_EXEMPT_SLUGS` so the generic shell does not duplicate 057's own twelve boxes.
- `lib/tools/adapters/tool-056-060-batch.test.ts` — the 057 case now imports `calculateFreeTestosterone` and expects the R6.1 output.
- `components/tools/tool-041-060-header-preferences.test.tsx` — inspected, unchanged (hash identical).
- `lib/tools/r6/p03-runtime-negative-coverage.test.ts` — inspected, unchanged (hash identical); it still carries the Tool 055/056 shared footprint recorded in the shared-impact document.

Both shared edits are recorded in `tool-057-shared-change-impact-2026-11-27.md`; no 054/055/056 source file was modified.
