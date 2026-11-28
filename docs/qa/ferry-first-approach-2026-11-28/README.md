# First shore approach: v08 rejected before movement

**FAIL at whole-action admission, before any moving frame.** This bundle preserves root’s single v08 take on 28 November 2026. The 42 actual stationary preparation rows passed their unchanged guards and earned readiness. The prospective first shore approach then failed its raw right-leg reach guard, so consume was not acknowledged and the preparation owner remained active. This is not a ferry walking fix.

| Saved observation | Result |
|---|---:|
| Actual root tool session / Node exit | 63045 / 1 |
| Node elapsed | 6.638279676437378 s |
| Actual preparation rows / violations | 42 / 0 |
| Actual moving rows / accepted installation | 0 / false |
| Archived inputs / protected prior inputs | 361 / 313 |
| Changed input hashes | 0 |
| First rejected **predicted** tick / time after planned consume | 42 / 0.700 s |
| Predicted R hip-to-raw-ankle distance | 0.44408207130383537 m |
| Unchanged 15° reach guard | 0.4424096232588085 m |
| Radial reach excess | 1.6724480450268642 mm |

The outer assertion says “receiver installs before consume can acknowledge / false !== true.” The saved admission details identify the earlier physical refusal: “first flight would require reach projection,” on predicted tick42, six ticks after the planned L landing/R launch at tick36. R’s native-derived endpoint curve had lifted its sole only0.557222mm at that row while its hip had risen23.685554mm and advanced27.761576mm since launch. There was no numeric two-link clamp, loaded-foot reference switch or earlier joint/body guard failure. The failed R joint solve and that row’s later joint/body checks were never reached.

The loaded L leg still had11.150833mm radial reach slack. At the rejected row, `wanted = pelvis = -0.04537488661106804m` and `loadedLimit = -0.03403564581998175m`. A separate, single-row geometric necessary bound is1.7807798448301604mm additional hip lowering or equivalent foot rise with the same horizontal displacement. It is **not a selected correction, whole-flight feasibility result or C2/anatomy proof**. No coefficient, curve, timing or threshold was changed after this refusal, and this take was not retried.

## Actual preparation and prediction are distinct

The actual retained route was a straight0.3499999999999943m shore route, measured before body planning. The selected plan used `P = 0.040497670094602485m` and `D = 0.23333333333332956m`, with a97-tick planned route and42 planned stopped-tail ticks. This selected family earned its own42-row preparation; the earlier stationary v07 result is not relabelled as a different-D pass.

The final three-row handoff packet exactly matches actual preparation ticks40–42, including native histories, root/parent/hip/foot data, local joint quaternions and static frames. Its L reference is the actual tick21 preparation landing, not an initial airborne projection. Original R material/frame drift stayed within8.41e-15. The first41 future predicted rows passed their retained checks, but the predicted schedule stopped at the first tick42 refusal. Those are model predictions, not executed walking rows. The actual R-history and terminal-tail readmissions were never reached.

## Preserved records

- [Original parsed report](evidence/first-approach-report.json.gz), [raw Node console](evidence/first-approach.log.gz), [integrity receipt](evidence/integrity.json.gz), [before-input ledger](evidence/inputs-before.json.gz), and [actual root tool results](evidence/root-v08-tool-result.json). The tool receipt retains both actual chunks and the final exit1; no launcher transcript was reconstructed.
- [Saved causal audit](analysis/first-approach-v08-saved-audit.json) and its [saved-data-only producer](analysis/audit-first-approach-v08-saved.py), plus the separate [independent archive/packet audit](analysis/first-approach-v08-SAVED-ONLY-independent-audit-01.json). These read archived data without importing or replaying Town code.
- Frozen [protocol](protocol/FIRST-APPROACH-V08-PROTOCOL.md), [entry](protocol/probe-stationary-to-first-approach-v08.mjs), [runner](protocol/run-first-approach-v08.py), [source graph](protocol/first-approach-v08-graph.json.gz), final pins, guard audit, source provenance, import coverage and source-only freezer. Their “unexecuted” wording is the original pre-execution record; the actual receipts above establish the subsequent sole rejected take.
- Exact final eight candidate modules, core pins/provenance and full patch in `source/`. Checkpoint01 preserves its original pins/provenance/full patch; checkpoint02 preserves pins, syntax-only receipt, exact delta and its pre-getter approach module. The final source differs from checkpoint02 only by the already reviewed passive admission-audit getter. The unchanged checkpoint modules remain identified by their original pins in the full external archive.

All ten selected original guard call bodies/formulas remain unchanged. The saved controller is still tick0/consumedfalse/donefalse after refusal. No admission event or physical continuation was installed. The bounded preparation kept both verified supports intact without a43rd preparation update.

## Preservation and remaining work

The [copy manifest](copy-manifest.json) gives every original path, archived source path where applicable, raw/stored byte count and SHA256. [SHA256SUMS](SHA256SUMS) covers the retained files. Gzip entries have zero timestamps and decode to the exact original bytes. The [collector](collection/collect-v08-qa-evidence.py) independently rehashed all361 original archive copies and verified the retained artifacts; it performs saved-data reads, copies, compression and hashing only.

The complete frozen361-input archive remains at `/workspace/johansson-onsen-clearance/first-approach-v08-run-01/inputs/`. This compact bundle is **not a standalone reproduction package**: the preserved entry, runner and source retain their original absolute paths and external Town/vendor dependencies. Do not delete the existing output or repeat the original command, `python3 /workspace/johansson-onsen-clearance/run-first-approach-v08.py`.

The [stationary v07 pass](../ferry-stationary-preparation-2026-11-28/README.md) and earlier failures remain separate immutable results. A future candidate needs separately frozen source and review. Moving execution, actual later support changes, endpoint/tail completion, turns, gangway transfer, other bodies/ports/manual speeds, moving supports, Town fixed-tick/render caller integration, global C2, anatomy/skin and visual quality all remain unaccepted. No publication follows from this evidence.
