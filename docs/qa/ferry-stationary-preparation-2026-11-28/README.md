# Stationary ferry preparation: bounded v07 pass

**PASS for the stationary Thuan/Minato preparation subset only.** This bundle preserves root's sole v07 take on 28 November 2026 (parent-reported session27503). It does not establish a moving ferry fix, C2 entry, gameplay integration or visual/anatomical acceptance.

The original cold setup has one ordinary warm update. Before the next native update, the actual right shoe is grounded and the left sole is0.910268mm above the floor. The optional external preparation keeps R's original full shoe frame/material fixed while genuinely free L follows one declared world-space blend to a fixed neutral landing. Root position, yaw and phase remain fixed through42 standing updates at60Hz; ordinary native time/filter history continues. Neither original reference is recaptured at full blend.

| Saved observation | Verified result |
|---|---:|
| Node exit / elapsed | 0 / 6.372208s |
| Rows / recorded violations | 42 / 0 |
| Declared inputs unchanged / protected prior inputs | 313 / 283 |
| Maximum original R material drift | 8.40e-15m |
| Maximum original R frame-element error | 8.41e-15 |
| L actual landing / first ready tick | 21 / 23 |
| Actual stopped samples after L landing, by final row | 21 |
| Maximum actual adjacent joint step | 0.056720312rad |
| Maximum actual hip velocity-step | 0.415934mm |
| Maximum ordinary hip prediction component error | 1.11e-16m |
| Maximum coupled hip prediction component error | 4.55e-15m |

The actual native histories, untouched ordinary reference and forecast histories agree exactly. All preserved quiet-joint, no-flip, real-contact, bone-length, scale, forward-knee, upright and hip guards pass; the additional full-blend15-degree reserve passes. L stays unowned and clear before its actual tick21 landing. Two subsequent actual samples establish the bounded stopped-foot readiness condition at tick23. Reported fitted/reach/numerical-solve repairs are zero, and independently sampled raw target matrices match actual foot matrices within8.41e-15. The explicit final sole/body projection remains recorded; it is not hidden as a raw-foot repair.

These numbers were independently recomputed from the saved actual matrices, material coordinates, local quaternions and hips, without importing or replaying Town code. See [independent-saved-review.json](independent-saved-review.json) and the saved-data-only [collection producer](collection/collect-v07-qa-evidence.py). The complete original records are retained unchanged, losslessly compressed.

## Exact records and source

- [Parsed report](evidence/stationary-report.json.gz): all42 rows, original references, ordinary/owned states, raw geometry, guards and true bounded readiness.
- [Raw Node console](evidence/stationary-preparation.log.gz), [integrity receipt](evidence/integrity.json.gz) and [before-input ledger](evidence/inputs-before.json.gz). There is no reconstructed launcher transcript; session27503 is the parent-reported execution receipt.
- [Frozen protocol](protocol/STATIONARY-PREPARATION-V07-PROTOCOL.md), [entry](protocol/probe-stationary-contact-preparation-v07.mjs), [runner](protocol/run-stationary-preparation-v07.py), [source graph](protocol/stationary-preparation-v07-graph.json.gz), [guard audit](protocol/stationary-preparation-v07-guard-audit.json), provenance, final pins and source-only freezer.
- Exact five-module candidate in `source/`, [core pins](source/stationary-preparation-v07-core-pins.json), [full core diff](source/stationary-preparation-v07-core.patch.gz) and [approved passive getter amendment](source/stationary-preparation-v07-stored-diagnostic.patch.gz). `source/before-getter/` retains the original transfer module and original patch/provenance/pins. The unchanged other original modules are identified by those pins; the complete original archive stays external.
- Frozen proposal/ownership addendum in `proposal/` and independent source reviews in `review/`. Their pre-execution wording is historical; the report/receipt establish the subsequent sole take.

The ten selected original guard call bodies/formulas are unchanged. This stationary harness does not claim to execute all moving-prefix route/lifecycle assertions. Both rigs receive the explicitly documented normal renderer matrix-cache pass before CPU skin reads; this is not an extra animation update, re-grounding or a silent patch to the old physical prefix.

## Prior failure and remaining scope

The [failed v06 stationary baseline](../ferry-stationary-contact-2026-11-28/README.md) remains valid and unchanged: its original R shoe drifted during the old native-to-neutral preparation. v07 changes that physical acquisition rather than redefining the reference. The prior [declared-input ledger](references/stationary-baseline-v06-inputs-before.json.gz) is retained here for identity coverage, not as a second take.

The cold fixture supplies one warm pose, not two-sided pre-entry velocity/acceleration history. C2 entry remains unproved. The harness never consumes readiness or installs a following owner/action; it covers42 rows and refuses an unadmitted43rd update. Callback acknowledgment alone is not proof of an installed physical continuation. No moving swing/f37 repair, turn, gangway/retirement continuation, indefinite hold/cancellation, moving support, other resident/crew/player/manual path, real fixed-step/render actor bridge, anatomy/skin or software visual acceptance follows. No publication is authorized by this result.

## Preservation and reproduction limits

[copy-manifest.json](copy-manifest.json) records each original path, source/archive identity, original and stored byte counts/SHA256. Every gzip uses zero timestamp and decompresses to the exact original bytes. [SHA256SUMS](SHA256SUMS) checks the retained artifacts and this documentation. Patch snapshots are compressed losslessly, preserving legitimate blank context lines. Curation performed only saved-data reads/arithmetic, copies, gzip and hashing; no model import, test, animation update or new trial occurred.

The full313-input archive remains at `/workspace/johansson-onsen-clearance/stationary-preparation-v07-run-01/inputs/`. This small bundle is **not a standalone reproduction package**: entry/runner/source retain original absolute paths, Town/vendor dependencies and protected external receipts. The included graph/ledgers pin declared input identities but do not promise those paths survive another machine. Earlier receipts retain their declared coverage and are not retrospectively described as exhaustive.

The original command was `python3 /workspace/johansson-onsen-clearance/run-stationary-preparation-v07.py`. It has already run once and refuses its existing output. Do not delete the output or repeat this take. A future candidate requires separate frozen source, output and review authorization.
