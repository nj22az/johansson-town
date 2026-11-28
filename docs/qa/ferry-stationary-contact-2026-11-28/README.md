# Stationary ferry-foot preparation: preserved failure

**FAIL — the original loaded right shoe slips during preparation.** This bundle preserves root's sole stationary v06 baseline take, synchronous execution `chunk7382a3` on 28 November 2026. It is evidence of the unfinished ferry-foot prototype, not a passing ferry fix or gameplay/visual acceptance.

The unchanged external 05b prototype ran the original Thuan/Minato setup for 42 standing updates at 60 Hz. Root position, yaw and unwrapped phase stayed fixed; native standing history continued. The original actual right shoe/material reference was captured before the first sampler update and was never recaptured. Left started 0.910268 mm above the floor and was not classified as initial support.

| Observation | Preserved result |
|---|---:|
| Node exit / elapsed | 1 / 4.920785 s |
| Recorded rows / invariant failures | 42 / 42 |
| Original right material drift, first frame | 0.335180 mm |
| Maximum drift, frame 5 | 1.049829 mm |
| Remaining drift at full blend, frame 20 | 0.220848 mm |
| Declared input digests unchanged | 283 / 283 |
| Protected prior declared inputs | 272 |
| Final genuine readiness | false |

The preserved quiet joint, contact, bone-length, scale, capsule and hip-motion guards passed. The additional full-blend 15° extension reserve passed. Private native histories were exact and phase remained zero. Maximum measured hip velocity-step was 0.415928 mm against the unchanged 4.626292 mm bound. These passes do not exempt the failed original-support invariant.

The saved diagnosis identifies two specific operations: the helper constructs a new neutral shoe target after the next native standing update, then blends toward it. The full-blend target owns a different frame, permanently displaced from the original loaded material. The independent ordinary hip reference agrees with the reported reference; this result does not justify changing the body model or renderer cache to explain away slip. See [the saved source diagnosis](diagnosis/STATIONARY-V06-ENTRY-SOURCE-DIAGNOSIS.md).

## Exact records

- [Parsed report](evidence/stationary-report.json.gz): all 42 rows, first failure, actual rig/native/contact/body state and false readiness.
- [Raw Node console](evidence/stationary-baseline.log.gz): exact combined stdout/stderr, including the final assertion failure. There is no separate launcher-console file in this bundle; `chunk7382a3` is the parent-reported execution receipt, not a reconstructed transcript.
- [Integrity receipt](evidence/integrity.json.gz) and [before-input manifest](evidence/inputs-before.json.gz): exact before/after identities and exit status.
- [Frozen protocol](protocol/STATIONARY-BASELINE-V06-PROTOCOL.md), [entry](protocol/probe-stationary-contact-baseline-v06.mjs), [runner](protocol/run-stationary-baseline-v06.py) and [244-file source graph](protocol/stationary-baseline-v06-graph.json.gz).
- [Guard audit](protocol/stationary-baseline-v06-guard-audit.json), [source provenance](protocol/stationary-baseline-v06-source-provenance.json), original source driver, preparation scripts, [static import coverage](protocol/stationary-baseline-v06-static-import-coverage.json), pins and [independent source review](review/STATIONARY-BASELINE-V06-STATIC-REVIEW.md).
- Prior protected declared-input receipts in `references/`; these preserve identity coverage, not results of an additional run.

The protocol and review are exact pre-execution documents, so their “unexecuted/source prepared” wording is historical. The failed report and integrity receipt establish the subsequent sole take. The 10 selected original guard call bodies/formulas are preserved; this stationary diagnostic does not claim to execute all moving-prefix assertions. Failures were passive during the bounded diagnostic so every row survived, and the final assertion rejected the result.

Both actors received the explicitly documented normal render-equivalent matrix pass before skin observations. This was a declared new-fixture ordering change, not an extra animation update, re-grounding or silent edit to the older moving prefix.

## Preservation and reproduction limits

[copy-manifest.json](copy-manifest.json) records each original path, original byte count/SHA256 and stored byte count/SHA256. Gzip files decompress to the exact original bytes; compression uses zero timestamp. [SHA256SUMS](SHA256SUMS) checks the stored files and this documentation. Curation used only reads, exact copies, gzip and hashing. No model import, animation update, test, rerun or product change was performed.

The complete 283-input archive remains external at `/workspace/johansson-onsen-clearance/stationary-baseline-v06-run-01/inputs/`. It is intentionally not duplicated here. The entry and runner retain their original absolute paths and dependencies, including external prototype modules, Town sources/vendor files and prior receipts. This small bundle is sufficient to inspect the measured failure and verify the included bytes; it is **not a standalone reproduction package** and makes no promise those external paths survive on another machine. The graph/receipts name every declared input by hash; the source-only recursive check covered 231 reachable static modules, including query-stripped navmesh imports. Older protected receipts are described only as declared-input coverage.

The original authorized command was `python3 /workspace/johansson-onsen-clearance/run-stationary-baseline-v06.py`. It has already run once and deliberately refuses the existing output directory. Do not delete that directory or rerun this take. Any future candidate needs new immutable sources, output and review authorization.

No moving swing, turning, C2 entry/retirement, other body/port/manual-speed proof, anatomy/skin review, real fixed-tick actor integration or software-rendered visual acceptance follows from this baseline. The proposed supported preparation transfer remains external and unexecuted; its source is not part of the historical baseline graph. No publication is authorized by this evidence.
