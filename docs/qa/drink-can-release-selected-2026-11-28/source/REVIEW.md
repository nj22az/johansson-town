# Explicit can-release key proposal — UNBAKED, not promoted

Start from the unchanged official generator `0dd9d2db…cb59da2`, not the rejected
head-pitch guide. Candidate SHA256:
`1f440a2a84133c89192a11c407ce7ab35214f7faec5bbb103a7f08231fe45d6f`.
Exact diff SHA256:
`f09ae8ce6c4f7f22698ccacdba196ffd0b7a98d14a2eb89009197e6d1ef61fd4`.

The entire AST outside `CANKEYS` is identical. Change one existing can pose and
add one explicit pass-through. No new argument, enable flag, receipt dependency,
filter, solver, interpolation rule or runtime contact change. A future normal
generator invocation would use these authored keys by default.

## Authored motion and exact 30 Hz realization

The hand/can is primary. Keep the existing head/body/FK choreography, facial
cues, contact curves, events and total duration. Keep the first small departure
at 8.57 and the original held can poses at 8.82/8.96. Replace the compressed
early lateral burst with a smaller first arc while contact remains high, then
pass through the rest of that arc as contact opens.

`away` and `side` below are multiplied by the existing body scale k; down/yaw
stay zero. Native index is zero-based; Blender frame is `round(t*30)+1`.

| Nominal time | Native index / Blender frame | Realized time | Tilt | away / k | side / k |
|---|---:|---:|---:|---:|---:|
|8.57 unchanged|257 / 258|8.566667|88°|.006|−.008|
|8.62 old|259 / 260|8.633333|74°|.030|−.055|
|8.62 proposed|259 / 260|8.633333|76°|.025|−.025|
|8.70 new pass-through|261 / 262|8.700000|64°|.035|−.035|
|8.82 unchanged|265 / 266|8.833333|40°|.067|0|
|8.96 unchanged|269 / 270|8.966667|39°|.070|0|

This is a source pose correction at the measured target owner. It preserves
all full-contact keyed constraints and cues literally. Blender interpolation,
normal IK/pole settling, native filters and runtime contacts still need checking
across the full clip; unchanged key constraints do not prove unchanged contacts
between them or contain all derived motion to this interval.

## Composite-aware prediction, not a Blender/runtime result

The neutral real-actor trace validates the current departure mapping
`RimAfter − Lip ≈ (1 − on²) V`. Keep that mapping intact. The retained contact
curve gives factors .318733 at 8.566667, .647355 at 8.633333, .875013 at 8.7,
and .997357 at 8.833333.

At the old 8.62 control, 55 mm/k of side displacement under factor .647 produces
37.31 mm of predicted effective side movement on Johansson. The new 8.70
35 mm/k displacement under factor .875 gives 32.10 mm. Thus the smaller authored
side offset retains a substantial actual arc later in the release, without
pulling the can sideways as hard while contact is high.

Using these SAME factors and source key points, the maximum head-axis
away/side composite control-polygon secant drops .588010 → .372681 m/s.
The three proposed segments are about .310/.321/.373 m/s instead of the old
.588/.311 m/s burst/return. Intended tilt secants become π rad/s across all
three segments instead of 3.665 then 2.967 rad/s. This is an authored
parameter-plane/control-polygon prediction only: the head basis moves, Blender
uses cubic quaternion-component curves, and the normal native pipeline follows.
It is not a C2 claim, an actual derivative, or a promise that a fixed test passes.
`proposal.json` retains every point/factor/vector secant and this limitation.

## Dependencies and required decision gate

The additional nominal 8.70 key also enters the existing `settle_poles('R', …)`
sample union. Its native frame 261 is already in the 100 ms schedule; because
8.7 and 8.700000000000001 are distinct floats, the helper may visit that same
realized frame twice. No helper change hides this dependency. Record actual
derived R-pole/arm changes in the native result. Left hand, head/body source,
cue arrays and all other generator code remain exact.

No live or isolated product file has been changed. No Blender, exporter,
runtime, audit or render has run for this candidate. An early one-line source
preparation command had a Python syntax error before executing; the retained
multiline preparation script then completed source/AST/hash preparation only.

After root review, the next concrete operation would be ONE normal official
candidate bake in a fresh isolated Office/Town layout, using the same pinned
1,021 input files, Blender/environment and copied dependencies as the closed
0dd9 control. Reuse its existing native motion `435b133f…2d117` and exact input
evidence; do not rerun that closed control. The new candidate must begin with
the ORIGINAL receipt motion/verify inputs, not either prior pilot's generated
outputs. Normal command from that candidate Town cwd:

```sh
PYTHONDONTWRITEBYTECODE=1 TOWN_CHROMIUM_PATH=/usr/bin/chromium /usr/bin/blender --background --factory-startup --python-exit-code 1 --python tools/blender/drink-can.py -- --root . --name Johansson --out output/drink-can-native
```

No launch is authorized by this document. Preserve any first nonzero result.
Native identity/choreography/contact/anatomy and actual release stencils must be
reviewed before unchanged strict tests and the fixed official audit. Full
principles, guard and visual review remain later acceptance gates. Early
interpolation consistency and Vy's pocket remain separate unresolved faults;
this proposal does not claim a complete repair.
