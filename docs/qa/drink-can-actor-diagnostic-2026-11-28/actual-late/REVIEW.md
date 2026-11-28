# Genuine actor release diagnosis — measured, no repair promoted

The original production generator/motion/retarget remain unchanged. The2ff7
head-pitch pilot is rejected. This report concerns one normal Johansson OPENED
resident action, not the earlier emulated-caller recorder or a sealed player.

## Actual caller and observer neutrality

The real `createAvatarActor` creates its ordinary opened can from heldItem=can;
every tick runs the unchanged `updateAvatarActor`. Its original lively=true, 
bowDepth=1 and default initialTime remain; the seeded host selects actual initial
time 1.2221629038556305 at RNG draw 705. No animator/prop replacement or phase-zero
override occurs. Fixed heldPortion1 is an existing adapter input.

The raw/observed processes both complete 438 frames. Exact entire core JSON
(7,896,625 bytes, SHA40fc6883…9fc270), parsed hierarchy/frame data and all 782 RNG
values match. All 193 actually loaded source URLs/raw hashes/order match, with
only the three declared callback module substitutions. All 194 prepared source
pins, original generator 0dd9, retained motion 73945 and fixed baseline 47fd remain
unchanged. `neutrality-comparison.json` passes 1,390 strict gates.
Root separately verified all 194 raw source files against Git commit
`011faa6ffd4ff0f51a3303b5f5a1f29c09b44c17`, with zero mismatches; the receipt is
`../git-source-identity.json`.

Observers copied existing values and cached/local matrices without world getters
or cache refresh. Offline FK uses locals/parent links and respects the can's
matrixAutoUpdate=false manual socket matrix. Stage chest reconstruction agrees
with the original copied chest cache within 3.47e−18 per element.

## Source → actual target → observable

Full keyed ownership is active throughout this late window. Incoming under=true
is read BEFORE the existing ownership bypass; actual level weights=[1,1,1], 
main underArm=null, stable=false. Both chosen pole states stay a=0/ease=1 and k=1.
No candidate switch, near-extension clamp or cached-source solver causes it.
Late reach slack is 25–45 mm, elbow bend 39–52 degrees, with no clamp.

Johansson's body/socket size delta is exactly zero. MainR follows the authored
head-relative wrist path and preserves the original held-can orientation. At
raw 8.55, its endpoint correction is only .107127 mm. Terminal contact then moves
that already retargeted can toward its actual physical lip target.

Let L be the physical lip, V the authored rim departure, on the existing widened
contact, and w=1. Source mainR≈L+V; terminal targetT=L+(1−on)V; applying contact on
therefore leaves final departure≈(1−on²)V. This is the CURRENT CONTACT CONTRACT,
not an inferred bug. Independent3D recovery ofV from the actual terminal target
validates it across all 43 rows within 4.46e−6 mm. No envelope change is proposed.

| Raw time | on | Rim departure before terminal | Weighted correction | Actual departure after |
|---|---:|---:|---:|---:|
|8.533333|.912204|3.766737 mm|3.134362 mm|.632375 mm|
|8.550000|.868796|9.971556 mm|7.526603 mm|2.444953 mm|
|8.566667|.825389|16.203334 mm|11.038797 mm|5.164537 mm|

The existing terminal target is reached numerically: final rim agrees with its
weighted aim within 1.50e−7 mm, and the wrist agrees with the required translated
target within 1.21e−7 mm. These are reconstruction identities, not visual/contact
acceptance tolerances. Main wrist speed changes .313074→.654725 m/s at raw 8.55;
after terminal it changes .277368→.500848 m/s. The solver partly cancels a rapid
authored departure rather than inventing that positional burst.

Exact midpoint-product differences splitΔ(on·D),D=T−rim, into target-change and
contact-change terms. At8.55 their correction velocity-step vector magnitudes
are .197872 and.011432 m/s; the weight term partly OPPOSES the target term. The
net correction step is .186470 m/s. For final departure(1−on²)V, its vector-step
contributions are .062608 m/s fromV and .023178 m/s from the composite envelope.
Any source retiming must account for BOTH; inspecting head pitch alone misses
the actual target.

## First stage of local wrist amplification

Independent local-Q extraction finds the following raw 8.55 velocity-vector
changes, in rad/s:

| Stage | handR Δω |
|---|---:|
|authored pose|.289799396|
|main first world restoration|.305438872|
|main first twist|.303022466|
|main committed result|.303024456|
|terminal first world restoration, before twist|.516318113|
|terminal first twist|.539347191|
|terminal committed final|.541324702|

The terminal first REACH leaves the local wrist quaternion unchanged while
moving its parent arm. Its first world-hand restoration then introduces the
dominant local counter-rotation required to keep the can's authored physical
orientation. Twist adds a smaller redistribution; repeating the committed pose
is not the main cause. Actual hand-in-chest orientation is preserved throughout
the terminal pass within 1.06e−9 rad. Its own authored angular velocity-vector
step is already .907706 rad/s. Deleting restoration would change the can's physical
turn; a smaller local diagnostic from that deletion would not be a repair.

There are zero keyed-window fitter calls. Right-arm local poses after terminal,
after animator and after the real actor are exactly equal for all 43 late frames.
The actual fitter runs only at warm-up. Adapter finishing/order is excluded for
this measured release.

## Bounded physical source proposal

The native owner is the official CANKEYS release, especially the compressed
8.57→8.62 pose breakdown: side−.008k→−.055k, away.006k→.03k,
tilt88→74 degrees. These realize at 30 Hz frames 257→259, only 4 game frames.
They create a rapidly changing rim departure while contact on remains high.

The next proposal is an EXPLICIT CANKEYS pose correction only: soften the
existing8.62 breakdown and add a later 8.70 pass-through, retaining 8.57,8.82,
8.96 and every head/body/FK/cue/event/endpoint. Its exact numeric source diff
and composite-aware key-level prediction are separate, UNBAKED review artifacts.
No hidden filter, runtime envelope/solver/bias change or new head guide is part
of it. Actual Blender AUTO/IK/filter/native/runtime/audit behavior must be measured;
key-level secants alone do not establish ease or C2.

## Independent earlier faults remain separate

Saved production-core early rows localize elbowR amplification to the first
geometric reach: native Δω .881588→1.151536 rad/s at raw .816667, with essentially
no later increment from twist/soft/caller. It is not near extension: target
slack 74.878 mm,bend 67.893 degrees,pole projection 122.312 mm,no clamp.

The authored native SLERP/FK wrist midpoint deviates .377484 mm from its neighbour
chord, while the separately LINEAR reach midpoint deviates only .000826 mm.
This different between-sample path explains a real retarget correction even on
the made-on body. Interpolation/source-path consistency takes priority over an
invented healthy-bend guard or global bias deletion. No replacement is approved.

Vy's saved sealed pocket is a different body/action and remains unreplayed:
sampled authored hand-middle already measures .534707 on the final-selected chord;
size adaptation worsens it. A passing-looking .495123 raw WRIST guide is not a
passing hand-middle baseline. Preserve the actual own-pocket endpoint; the
individual size-term capture gap remains explicit in its independent report.

## Exact evidence

- `target-geometry.json`: actual goals, all 43 weighted corrections, offline FK,
  ownership/poles/conditioning and target/frame product vectors.
- `composite-on2-validation.json`: independent3D mapping and source/envelope terms.
- `/tmp/can-production-actor-local-stage-review-r1/report.json` and `REVIEW.md`:
  independent actual local-Q stage and orientation/caller checks.
- `../existing-early-R-{component-rows,first-candidate,conditioning}.json` and
  independent `early-path-interpolation-check.json`: archived early source data.
- `/tmp/VY-SEALED-POCKET-DECOMPOSITION-2026-11-28.md`: separate saved Vy diagnosis.

No new replay, bake, generated edit, source implementation, baseline rewrite,
full principles/guard run, visual sign-off or publication is implied.
