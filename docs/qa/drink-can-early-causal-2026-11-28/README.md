# Canonical early-elbow cause: saved evidence

The saved canonical trace locates Johansson’s abrupt elbow slowdown in the native sampled motion and Sverker’s threshold-crossing amplification in the first geometric reach. No repair was proposed or tried. The original control/observer recordings remain exactly neutral; this archive preserves their subsequent saved-data analysis and independent stencil checks.

| Observation | Saved result and scope |
| --- | --- |
| Johansson’s final elbow end share | Official report **.594**; offline full-precision reproduction **.5937523829407513**. The high-speed cutoff is already present before retargeting. |
| Johansson’s native endpoint in final-run context | **.5922404974286729**, using the actual final run’s rest/peak. This is diagnostic context, not a separately audited complete native clip. |
| Sverker’s velocity step at record78 | Native **.8815881613258346rad/s**; first reach **1.015838999456738**; first twist **1.0158029388185839**; final **1.0158030332116117**. |
| Sverker’s step divided by the actual final-run peak | First reach **.5306306973708254**; final **.5306119101479058**, above the unchanged.5 limit. The first-reach number is window-context evidence, not a full intermediate-stage audit. |

The final full-clip ease payloads are independently reproduced using the original formulas. Johansson’s qualifying elbow run is record64–77, audit labels.566667–.783333s, actual repeated-add raw clocks about.583333–.800000s. Sverker’s failing step is record78: audit.800000s but actual raw.8166666666666675s. Treating the report’s.800 as raw.800 would select the wrong frame. The stage observations cover original records62–89,28 calls per body.

## What the stage evidence establishes

Johansson’s native elbow speed is1.2668077892177365rad/s at raw.8000000000000008, then falls to.41124415692046 on the next original sample. The actual final run’s rest cut is.5143113337714958. Native and retargeted speeds differ slightly, but the cutoff exists before target/size/main correction. This does not identify an unobserved authoring handle or establish a complete native-stage principles failure.

For Sverker’s bad step, the wrist goal lies24.648052436138414mm from the native wrist. Right size/socket correction is exactly zero. The arm remains bent: native bend1.1813049010524956rad, target bend1.042789561818375, reach slack55.77703208328455mm and original elbow-plane projection122.36686536851699mm. There is no reach clamp, straight-arm singularity or discrete candidate change. The geometric stage includes body retargeting **and** the existing plane bias; the trace does not split their counterfactual contributions or establish that the bias should change.

Both actual right-arm passes are retained. World-hand restoration leaves elbowR unchanged, while the first forearm twist redistributes local elbow roll; for example, its within-frame difference after Johansson’s first reach at raw.800 is about.019131611rad. A tiny final-pass twist does not make every twist call negligible. Sverker’s threshold-crossing amplification is already present at first reach; the rotation effects are not additive scalar speed contributions.

Across all56 original observed calls, the right history state remains `a:0, ease:1, va:0, ve:0`, with two actual right-arm poses per call. All weights are one and the under-pose is removed. Minimum original pole projection is118.1783313040713mm; minimum reach slack is55.64984304155063mm. Subsequent soft wrist, left-arm steady and contacts leave elbowR bit-identical through return. Lip/ring/pocket fixes and mouth/lip/ring/pocket cues are zero in this window. Those are bounded observations, not a claim about every part of the drink.

The full sampled-Q bundle matches all ten native-pose joints bit for bit:560 quaternion comparisons. The56 source returns match shoulderR/elbowR/handR in the completed records:168 quaternion or672 component comparisons. Independent byte and stencil receipts corroborate the endpoint coverage. Saved source-reference reconstruction error is at most5.640599496620651e-16m; offline physical FK agrees with already-fresh original geometry operands within2.2890463418088597e-16m. Raw nonunit quaternion composition, full matrix inverses, original pass order and the manual can matrix remain explicit; no stale simulation cache was refreshed.

## Immutable original records and precision correction

- [Original analysis seal](analysis/analysis-seal.json), SHA256 `9e90f1be14546a453742bffd465fc79873a6125b6ecc7d873f5b7f0c849eb7a7`, preserves its seven original members and four producers unchanged. [causal-receipt.json](analysis/causal-receipt.json), SHA256 `e41cc3209ea3fc292e071c81ae69dbf17583edcb7b9e2bf0fe4df7fa801f5f1f`, retains full-precision stencils, invariants, physical points, conditioning and explicit limits.
- The sealed [original README](analysis/README.md) contains one imprecise phrase about a “published” full-precision end share. The separate [PRECISION-ADDENDUM.md](analysis/PRECISION-ADDENDUM.md) corrects it without altering the original: the official saved report emits rounded.594; .5937523829407513 is offline-derived. The addendum’s [separate seal](analysis/precision-addendum-seal.json), SHA256 `ef5e798645f99857f960c45b7443929fdd9dcbb991d0e82d6b70d06305d6e6a9`, also preserves the independent evidence. “Published” there does not mean a live game publication.
- Full [stage geometry](analysis/stage-geometry.json.gz), [physical stages](analysis/physical-stages.json.gz), [actual pass order](analysis/actual-pass-order.json.gz) and [return-record gate](analysis/return-record-gate.json.gz) are retained losslessly, including all56 rows in each stage table. [summary.json](analysis/summary.json) preserves ranges and original input pins. The four original producers are in `producers/` and were not rerun by this curator.
- `independent/stencil/` retains its original README, saved-only producer, SHA256SUMS and125-check receipt. `independent/ease/` retains its original README, byte-gate producer/receipt, separate original-formula ease producer/receipt and exact source-formula excerpt. Python libm can differ from JavaScript at final unrounded bits; both complete rounded structured ease payloads match, and raw quaternion byte equality is a separate stronger gate.
- [EXTERNALS.json](EXTERNALS.json) maps all25 pinned analysis input identities to exact local or sibling lossless copies. The full observations and common six-record file are retained once in the [canonical neutrality archive](../drink-can-early-canonical-2026-11-28/README.md); they are not duplicated here.

## Limits and preservation

The official two-move report still has six failures, including the two additions relative to the fixed baseline. This evidence chooses no repair, changes no source/key/solver/curve/filter/threshold/baseline, and quantifies no no-bias counterfactual. Stage-window calculations are separate from full-clip final-output ease reproduction. Genuine active-reference resident/player lifecycles, anatomy/skin, visual review, full principles/guard and publication remain unaccepted.

[copy-manifest.json](copy-manifest.json) records every original/stored path, byte count and hash. [SHA256SUMS](SHA256SUMS) covers every retained file except itself. Gzip files use zero timestamps and decode to the exact original bytes. The [collector](collection/collect-causal-qa.py) reads, hashes, validates saved fields and copies/compresses bytes only; it executes none of the original analysis producers and imports no Town model. Original source records, seals and inputs remain unchanged.

This is **not a standalone reproduction package**. Preserved producers retain their original absolute paths; the full source closure and remaining dependencies stay external. No replay, new numeric variant, runtime export, test, render, staging, commit or publication was performed by this curation.
