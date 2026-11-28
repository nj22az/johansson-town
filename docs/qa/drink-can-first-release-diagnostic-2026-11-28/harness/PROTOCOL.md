# First-pull hand step — prepared passive window, NOT RUN

Observe one new window on the UNCHANGED production motion 73945 and generator
0dd9. This is source-target diagnosis, not a runtime variant or a reversal of
the selected 1f440/ed4 release fix. Any future implementation must preserve that
selected release base. Existing r1 inputs/results stay untouched.

## Existing evidence and missing field

The closed genuine raw actor's full 438-frame core already contains the first
pull. Its maximum handR velocity-vector change in the nominal 6.2–6.95 window is
.7020549017 rad/s at nominal raw 6.650, with raw lip cue 0 and mouth guide 1. The
audit labels the corresponding boundary one sample earlier as opened 3.433 /
sealed 6.633. A new trace must retain actual `playCanDrink` t, not conflate the
audit label with that clock. Saved rows are `existing-first-pull-core.json`.

The genuine r1 passive window covers only 8.25–8.95. Existing old 6.65 no-bias
findings are labelled VARIANTS and cannot substitute for this production stage
trace. No unmodified real-actor per-pass first-pull capture survives.

The source has three plausible owners to distinguish: native/main reach,
off-lip wrist shaping, and the terminal pass while the widened contact approaches
zero. Its discretionary pole bias is not automatically scaled by contact;
that is a hypothesis to measure, not permission to remove/scale it. The real
fitter gate and any post-animator difference remain observable as well.

## Exact smallest change and fixed execution

Harness SHA256:
`44a6a47df2896bae95f441837d0d54beeb765f67f752201fdb8db69cd9de28d3`.
Window-only diff SHA256:
`d32a633c191e9113525d37e60c60e0d20cb64a41bc70a023cd34281a9ce0fe47`.

The diff changes only three pairs of window literals/metadata from 8.25–8.95
to 6.25–6.95. All 194 raw/evaluated module bytes and all original callbacks remain
the same c811735a…9629ed9 manifest, with the same three passive source diffs.
No new solver observer/helper is inserted. The original generator/baseline
identity copies are included. The 194 files are the same Git 011faa6 actor graph.

Keep the EXACT same real normal Johansson opened-can fixture: original lively
constructor, default host-random initial time, seed 7, 90 warm ticks, public
`actor.animator.play('DrinkCanOpened')`,348 ordinary updates, dt 1/60 and explicit
now=tick*1000/60, heldPortion=1. It still runs the same 438 frames; only passive
record selection changes. All snapshots copy locals/cached matrices/flags
without world getters, cache updates, fitting or pose edits. Authoritative source
point/weight/pole variables are captured at the already reviewed call sites.

After root review/resource release, the ONLY new actor command proposed is:

```sh
node /tmp/can-production-actor-first-release-r1/observe-actual-actor.mjs observe
```

Use cwd `/workspace/nj22az.github.io/johansson-town` and normal permitted Node
IPC. No browser, Blender, test, official recorder/audit, exporter or render.
Fresh `results/observe/` is required. Do NOT run control mode again. Retain any
first nonzero exit; do not retry or edit the frozen evidence to hide it.

## Mandatory exact neutrality against the CLOSED raw control

Reuse `/tmp/can-production-actor-causal-r1/results/control/` directly:

- entire core SHA 40fc68832cde10611c4caad0514a371ce059ef7fd4abab10d24fc36ef69fc270;
- result SHA c39c34c5b5bdb331e22b744ed6d29678159e1c148255af409fb96f35b2bcaa2d;
- 782 RNG values / hash c8d5025ea511958b3b887770d5478b522b0a73eb2785588ee099284a90e3ed70;
- 193 actual loaded URLs and raw hashes, normal constructor/caller schedule.

`/tmp/compare-first-release-actor-neutrality.py` is PREPARED only. After closure,
it requires exact entire core bytes/parsed data, every RNG value/hash/count,
all actual raw URL/hash/order and all 194 raw/evaluated/current source pins.
Only the known three callback module substitutions and the declared window
metadata/harness hash differ. All actual timing/constructor/prop inputs must
match. A failed gate blocks stage attribution; old r1 exactness is not assumed
to prove this newly selected window.

Only after exact neutrality may saved vectors/quaternions be decomposed offline
into native, main first/committed/refinement reach/world-restoration/twist,
off-lip shaping, terminal target/on/contact/pole and actual adapter/fitter stages.
No curve/bias/interpolant/contact repair is authorized by this protocol.
