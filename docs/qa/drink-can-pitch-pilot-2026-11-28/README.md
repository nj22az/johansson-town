# REJECTED — drink-can pitch pilot, 28 November 2026

**Do not promote this candidate.** The default-enabled generator candidate
`2ff7d9c0…f07d00` was tested only in isolated Office/Town copies and rejected.
It repaired **zero** failing tuples relative to the fresh control and worsened
the targeted Johansson wrist-release diagnostics. No product source, live
motion keys, test, fixed baseline or publication changed for this pilot.

| Recorded Johansson release diagnostic | Fresh control | Rejected candidate |
| --- | ---: | ---: |
| Sealed-can stroke start/peak ratio | .523 | .547 |
| Opened-can stroke start/peak ratio | .574 | .590 |
| Release stroke peak | .94 rad/s | 1.04 rad/s |

These are rounded displays of the unchanged official recorder's metrics. Exact
payloads are retained below. Both variants passed the same 24 focused tests
(drink-can 9, handoff 11, grip 4). Their 42 official body/check statuses were
identical, including 8 FAILs and the same 3 additions against the original fixed
baseline. CLI exit0 means the audit completed, not that its checks passed.
No baseline was regenerated or weakened.

## What this bundle preserves

- `native-runtime-validation/`: exact review, comparison, comparison source and
  both finished official audit reports.
- `native-numeric-ab-r1/`: exact review, numeric report/details, release stencil
  and the analysis sources. Larger JSON and source artifacts are losslessly
  gzipped; copied content is not edited.
- `provenance/`: exact preparation, preflight/completion and GLB classification
  records. Larger preflight metadata is gzipped.
- `commands/`: all 8 completed validation command logs and status files, plus
  the 2 native generation transcripts. One original control status omits cwd;
  that omission is preserved rather than repaired.
- `generators/`: exact original 0dd9 and rejected 2ff7 generator bytes and the
  exact candidate diff, gzipped for archival evidence only.
- `motions/`: retained original, fresh control and rejected candidate motion
  and verification bytes, **gzipped only**. These are QA archives, not active
  game modules or proposed replacement keys.

`manifest.json` maps every archive to its external source, raw/stored byte count
and SHA256. Every copy and every decompressed gzip was verified against its
unchanged source. `SHA256SUMS` seals the stored bundle files; it excludes itself.

## Provenance and fidelity limits

The native pair used **Blender 4.3.2** and a current reconstruction of generator
0dd9. No historical authored `.blend`/input receipt survives to establish that
this recreates the earlier published performance exactly. Indeed, the fresh
control differs sparsely from the retained original; those differences remain
separate in the numeric review. Original current motion SHA is 73945f0b…ecf1e59;
the fixed baseline SHA is 47fd18dc…8bef96.

The two fresh GLBs are not byte-identical: exactly 2 literal material-extra UUID
strings differ. All other JSON is identical, all 12,065,420 BIN bytes are
identical, and both kits are byte-identical (15aec183…09951). The exact UUID/BIN
classification is retained; the large GLB and `.blend` files stay external with
their hashes in the manifest.

Native rounded 30 fps output, native verification points and the official 60 fps
recorder are distinct evidence. The unchanged audit constructs an avatar and
animator with controlled timing and held props; it does **not** execute normal
`createAvatarActor`/`updateAvatarActor` with its lively animator, actor factory,
post-update fitter and spring order. Its FAILs remain binding, but they do not
prove fidelity of a normal production actor. No genuine normal-actor oracle,
full mesh-clearance result or visible animation approval is claimed here.

Copied subreviews retain their original chronology. For example, the numeric
review lists runtime checks as later gates; the subsequently completed focused
validation is recorded in `native-runtime-validation/` and the completion
records. Full principles, actual actor/visual review and publication were not
authorized by these focused passes.

Large GLB/blend files, full receipts, dependency/source snapshots and complete
isolated worktrees remain externally pinned under
`/workspace/johansson-checks/can-native-bake-r1` and the earlier `/tmp` identity
workspace; they are not copied into this QA bundle. The manifest preserves their
locations and hashes. This bundle is rejected experiment evidence only.
