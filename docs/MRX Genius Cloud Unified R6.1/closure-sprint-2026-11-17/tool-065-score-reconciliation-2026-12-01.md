# Tool 065 — Score Reconciliation Addendum (2026-12-01)

## Scope and non-retroactivity

This addendum reconciles the reported score for Tool 065, **Aromatase Conversion Calculator**.
It is stored outside the sealed Tool 065 evidence directory. It does not modify the original
Tool 065 report, requirements ledger, historical manifest, evidence files, commit, or branch.

The original Tool 065 cycle result stands exactly as delivered. Its denominator remains **87**.
No requirement is removed, reclassified to N/A, or moved between PASS, PASS_WITH_GAP, BLOCKED,
PENDING, and FAIL. This addendum only makes the existing arithmetic explicit.

## Strict reconciliation

| Basis | Count | Percentage | Meaning |
|---|---|---|---|
| Strict PASS (E3+ evidence only) | 81 / 87 | **93.10%** | PASS_WITH_GAP is excluded |
| PASS plus PASS_WITH_GAP | 82 / 87 | **94.25%** | One PASS_WITH_GAP is included |

The two figures are not interchangeable:

- **81/87 = 93.10%** is the strict closure rate. It counts only fully satisfied requirements.
- **82/87 = 94.25%** is the inclusive satisfaction rate. It counts the single PASS_WITH_GAP item.
- **PASS_WITH_GAP is not PASS.** It remains a gap-bearing outcome.
- The denominator is unchanged at 87. The additional point comes from counting the existing
  PASS_WITH_GAP item, not from changing the ledger.

## Preserved Tool 065 facts

- Branch: `feat/tool-065-aromatase-conversion`
- Source commit: `9ff01064a7e93b2f635a0e7d9afc08598499c14e`
- Evidence and remote tip: `e8408c2e9c50b5fa00ab113ff119dc39e1b26812`
- Evidence package: 52 files, 50 hashed, 50/50 SHA-256 verified
- Evidence level: **E3-local**
- E4 external review: **BLOCKED**
- E5 release: **NOT RUN**
- Owner acceptance: **PENDING_OWNER**
- Release status: **NOT RELEASED**

## Release and acceptance separation

The 93.10% and 94.25% figures are implementation-closure metrics only. They do not imply
external validation, owner acceptance, clinical approval, deployment, or release. E3-local
evidence is not E4 review and is not an E5 release.

## Authority

No Tool 065 file, sealed evidence byte, hash, commit, branch, or manifest is changed by this
addendum. The historical record remains authoritative for what was delivered.
