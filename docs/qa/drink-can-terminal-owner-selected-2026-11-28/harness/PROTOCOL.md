# Prepared terminal-can discretionary-bias ownership — no replay yet

The selected incremental release fix remains generator `1f440a2a…fe45d6f` and
native motion `ed4f734f…afe534c`. This candidate changes only the terminal can's
discretionary elbow-plane bias. It does not change authored data or regenerate
motion. The product remains on generator `0dd9` / motion `73945`.

Root review of this exact source, harness, manifest and offline comparator is
required before either new actual actor process. Preparation has copied and
hashed files only; no product module, actor, audit or Blender process has run.

## Exact source change

`candidate.diff` contains three executable line changes and one explanatory
comment:

1. Add the final optional `biasWeight=1` parameter to `bring`.
2. Multiply only the existing `.003 * k * authority` elbow-bias scalar by it.
3. Only the terminal can lip call supplies `stable=false, biasWeight=contact`.

All other callers retain the exact default. There is no object/mode switch,
threshold, epsilon skip, new pose blend, global bias removal, search change,
target/point-weight change, on²-envelope change, world-orientation/twist change
or native edit. Source equation identity at contact one is not evidence that
whole-clip contact-one poses are equal: earlier partial contacts can change
the remembered pole state. The actual chronological poses must be measured.

The runtime source candidate SHA256 is
`7936aa292cf2d6238726947b58f49d9c4bd689f878bde612b72df42e81c5f308`.
The exact diff SHA256 is
`1d94a5329c18e4f0e908063dd86c369fa4d52d3f333cb7d53b1a6bdf046f6504`.

## Immutable graph and closed evidence

`manifest.json` SHA256 is
`6457d686e1c7f25626f2b01d9bc7c2f79bc989cad4faff9890d2e9c8d0db798c`.
Both `sources/control/` and `sources/candidate/` contain the same 194-file
literal import closure as the genuine actor oracle. No observation callbacks
are present. The selected control changes only `motions/drink-can.js` from the
old oracle graph to selected `ed4`; the candidate changes only `drink-can.js`
relative to that selected control. All 194 selected control files match the
closed normal-generator candidate Town exactly at preparation.

Both runs serve only their copied graph. Original product URLs are retained
for resolution identity. The loader rejects unlisted imports rather than
falling back to live code, and records every actual loaded URL/path/hash/order.
Before and after each run, every copied source, every original product graph
file, every closed selected graph file, the selected generator/verify/receipt,
protected live generator/motion/verify/baseline, contact reference, diff,
manifest and harness must retain its pin. An integrity failure stops the pair.

Selected native inputs remain:

- motion `ed4f734f00378e934bea0b9546df14ce6ef25fcdd0f338a1fc9744951afe534c`
- generator `1f440a2a84133c89192a11c407ce7ab35214f7faec5bbb103a7f08231fe45d6f`
- verify `cca730eaf8f38150b1819fb088a46078ff93cdd512335e4fd14f5cb80a29780f`
- fixed baseline `47fd18dc69d2a754986cecb2e49c1716b0d6a13cdcb06f65be0a562c8f8bef96`

The selected control's closed 9/11/4 suites and official two-move report are
reused, not rerun. Its official report SHA is
`b2b652ce6e1b964d6abe0f7daccbc389218d33a74518329ca8bdba9123b9f88d`.
Those tests are not a substitute for the new candidate's later verification.
The old actual actor core `40fc…` used motion `73945` and is not an A/B oracle
for selected motion `ed4`. A new raw selected control is therefore necessary.

## One natural real actor, uninstrumented

`record-actual-actor.mjs` retains the original real resident API:

- Park–Miller host RNG seed 7 is installed before imports. The normal
  `createAvatarActor` lively constructor and its random initial clock are
  preserved; no phase-zero override or animator replacement is introduced.
- One Johansson standing at identity, with only `heldItem='can'` and the
  adapter's existing `heldPortion=1` input. Its normal factory creates an
  opened can. No sealed/player fixture or prop injection is claimed.
- Exactly 90 warm updates, then public `animator.play('DrinkCanOpened')`,
  then exactly 480 ordinary updates at dt `1/60` and now `tick*1000/60`.
  This covers the complete 6.88 s opened gesture plus about 1.12 s held-can
  tail. The first played frame is raw `3.2 + 1/60`; normal expiry occurs on
  the 413th played tick under this actual floating-point schedule.
- All 570 post-adapter core frames retain bone/ancestor/prop locals, cached
  matrices and dirty flags, complete RNG, actual cues and public gesture/time.
  There are no observer globals/callbacks, world getters, matrix refreshes,
  geometry queries, fit calls, seeking or pose writes in the capture.

Every natural factory/context gate remains active. The final gesture and
canCue must both be null. The comparator additionally checks the actual expiry
frame and the entire subsequent tail, not merely the final endpoint.

## Exact proposed commands — held for review

One ordinary CPU process at a time; no GPU, browser, Blender, generator,
runtime build or network service. Use cwd
`/workspace/nj22az.github.io/johansson-town` and normal permitted Node IPC.

```sh
node /tmp/can-terminal-bias-owner-r1/record-actual-actor.mjs control
```

Only after zero exit and unchanged source/native/protected pins:

```sh
node /tmp/can-terminal-bias-owner-r1/record-actual-actor.mjs candidate
```

Then one read-only comparison of those saved JSON outputs:

```sh
PYTHONDONTWRITEBYTECODE=1 python /tmp/can-terminal-bias-owner-r1/compare-actual-ab.py
```

Fresh result directories are mandatory. Stop at the first nonzero/setup or
integrity failure, retain stdout/status/evidence, and do not retry or modify
the frozen graph to conceal the failure. Candidate-versus-control pose bytes
are expected to differ; this is an A/B, not observer-neutrality equivalence.
Exact core equality is required only for the unchanged warm portion and
specified unaffected fields, while complete RNG/load identity must agree.

## Offline geometry and meaningful result

`contact-reference.json` recovers a fixed physical Johansson head-local lower
lip from the closed exact-neutral actual actor trace at 14 exact-full-contact
points. At that source site the normal `head.localToWorld` had already
refreshed its transform, and `on=1` excludes authored departure offsets.
Offline inverse recovery agrees within `1.963e−16 m`. This is independent of
the new candidate's rim. Capture never calls `lowerLip`, which refreshes
matrices. The same unchanged head/body reference applies to both new graphs.

Offline FK composes each saved local position/quaternion/scale through the
recorded parent hierarchy, respecting the can's actual manual matrix when
`matrixAutoUpdate=false`. Cached matrices retain their age/dirty flags and
must not be relabelled as newly evaluated geometry.

The comparison reports every full-contact and full-keyed-ownership frame,
with transitions and their chronological history retained. It measures
right/left keyed joints, head translations, segment lengths, physical can/rim
and fixed lip, wrist anatomy, source entry, first-pull, selected release,
expiry/tail, joint angular steps and angular-velocity-vector changes. All
whole-clip maxima and full-contact control/candidate differences remain in
the report; no body-specific or time-window exclusion is added.

The desired narrow outcome is removal of the finite terminal-pose drop as
contact tends to zero, while preserving actual rim contact/anatomical limits
and the selected release improvement. No fresh diagnostic threshold replaces
the existing strict 2 mm contact, anatomical/continuity tests or fixed audit.
Unexpected history effects, worse maxima or contact violations remain
evidence; they are not waived by the matching contact-one source equation.

After parent review of that actual A/B and intact pins, the proposed next
stage is a fresh isolated Town carrying this one runtime source plus selected
generator/M/verify, then the unchanged `drink-can` (9), `drink-handoff` (11)
and `drink-grip` (4) cases, and unchanged official
`--moves DrinkCan,DrinkCanOpened` report against fixed baseline `47fd`.
Do not run that stage before the A/B verdict. Reuse the closed selected
control results. Full principles, current-actor visual review and the full
guard still gate promotion/publication; this one fixture cannot prove sealed,
other bodies/postures, player adapters or the complete World.
