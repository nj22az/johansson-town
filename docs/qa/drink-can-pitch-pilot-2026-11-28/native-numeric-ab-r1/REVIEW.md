# Native numeric A/B — measured, no runtime or visual acceptance

The read-only analysis exited0 in0.91s. `report.json` contains identity gates and
compact comparisons; `native-details.json` retains every changed sample/range,
all full-clip native metrics and release rows. `analysis-source.py` is the exact
analysis implementation. No Node/player/actor/audit/renderer or further Blender
run was used. Inputs stayed unchanged during this analysis.

## Identity and choreography

Both 1,021-file isolated source inventories match their declared inputs except
the reviewed generator and the expected generated output. Generator identities
are control0dd9d2db…cb59da2 and candidate2ff7d9c0…f07d00. Each actual generated
output and fixed baseline matches its completion/preflight hash. Candidate's
default inline guard ended at `raw-bake-captured-guide-disabled`, with no error,
no changed inputs and identical compatible early/final local effects.

GLBs are **not byte-identical**. The independent check confirms exactly two
material-extra UUID strings differ, with all other JSON identical and all
12,065,420 BIN bytes identical. Kits are byte-identical, SHA15aec183…09951.

All A/B choreography/schema checks are exact: fps30,394 samples,0..13.1s, sample
times, joint/track sets, shapes, face, prop/contact/fill cues, events and their
times, markers, props/made/socket metadata, and verify name/time/weight arrays.
The existing baseline SHA47fd18dc…8bef96 is unchanged.

## Native baked changes

All spine/chest/left-arm joint arrays, L reach, hook/ring/pocket positions and
left wrist verification angles are exactly equal between control and candidate.

| Joint | Changed native source frames | Largest A/B orientation difference |
|---|---|---|
| neck |257–268|.006627141rad at8.6s|
| head |257–269|.011738217rad at8.633333s|
| shoulderR |249;251;253–274;276|.015161528rad at8.666667s|
| elbowR |248;253–276|.005003299rad at8.633333s|
| handR |251;254–275|.013163686rad at8.666667s|

R reach changes at248–249,252,254–267,270; its peak delta is.005608030 in body-
size-normalized chest coordinates. Mouth reach changes at248–249,254–269,
272–273,275,281; peak.006306346 in normalized head coordinates. These are local
reach-path units, not actual wrist-world distances.

Verification changes: actual rim248–276 (peak5.877797mm), physical lip256–269
(peak4.333890mm), can-up direction249,252–268,271–272, right wrist angles246,
248,250–251,253–276 (peak vector angle difference.013341664rad). Independent
rounding of verification angles and exported quaternions means their exact
changed-sample support differs. The native evidence must not be truncated to
the direct source/filter253–270 interval. No numeric arrays change after281;
native head/neck orientations are exact again after269, preserving later local
yaw samples. All detailed sparse ranges are retained in the JSON.

## Release diagnostics: improvement is local, peaks increase

The guide reduces the initial baked head angular-velocity step at frame257
(8.533333s) from.091775330 to.042389279rad/s; frame258 from.274220045 to
.177653064rad/s. The corresponding neck values reduce from.023885325 to
.000002058rad/s and from.174928420 to.108077948rad/s. These are parent-local
quaternion increment diagnostics, not world angular motion or C2 proofs.

| Native30fps diagnostic | Control | Candidate |
|---|---:|---:|
| neck peak angular speed,8.7s |.763154984rad/s|.895288135rad/s|
| head peak angular speed,8.7s |1.346456566rad/s|1.564436597rad/s|
| neck peak vector angular-velocity step |.210757879rad/s at8.6s|.270527622rad/s at8.633333s|
| head peak vector angular-velocity step |.382669377rad/s at8.6s|.460650137rad/s at8.633333s|

Thus the initial release steps decrease while later native head/neck speed and
velocity-step maxima increase. The candidate is not established as an overall
ease improvement by these local observations. Native handR release peak vector
step is almost unchanged (.520001725→.520028148rad/s); whole-clip right-arm
speed/turn maxima are unchanged outside the modified release. Do not apply the
60fps per-frame strict thresholds to these30fps numbers.

`release-stencil.json` retains the exact normalized Q, local omega vector and
vector difference at frames256–260 for neck/head and every right-arm joint.
Head vector step at256/257/258/259/260 is respectively:

| Source frame / native time | Control Δomega | Candidate Δomega |
|---|---:|---:|
|256 /8.5s|.017682958|.017682958|
|257 /8.533333s|.091775330|.042389279|
|258 /8.566667s|.274220045|.177653064|
|259 /8.6s|.382669377|.376749539|
|260 /8.633333s|.313711815|.460650137|

Units are rad/s change between native increments, not rad/s²; all five head
vectors lie on parent-local+x here. At258, head omega itself is
.433075577→.287122546rad/s. Raw8.55 is between257 and258; no60fps midpoint or
runtime frame was created in this analysis.

The old runtime issue was the right wrist, so the hand stencil must also remain
visible: handR Δomega norms at257/258/259/260 are
.150325628/.289914895/.296405871/.310429844 control versus
.181692835/.322314219/.313400858/.302499971 candidate. At258 this native hand
diagnostic worsens while head/neck improve. Its omega vector changes
[.143575440,−.061490247,.282009643]→[.226515336,−.096440953,.308768255]rad/s,
and its Δomega vector changes[.223075582,−.104460751,.152891735]→
[.253109841,−.110496043,.166170060]rad/s. ElbowR Δomega norms at the same frames
are.233015871/.821415017/1.025591781/.394158727→
.236837058/.815895723/1.005186854/.388005463. Every exact vector and normalized
quaternion is in `release-stencil.json`; the actual unchanged audit, rather
than a new diagnostic threshold, decides acceptance.

Later local head/neck quaternions and Three XYZ yaw are exactly equal A/B over
frames270–394. Head yaw range there is−.027664753..+.017157443rad; neck yaw is0.
Both end with neck identity and head pure pitch.030000750rad. The head tail is
not newly claimed flat: pitch still approaches.026201121→.030000750rad over
frames389–394, identically in both variants. Derivative stencils can retain
earlier changed samples after the last changed pose; the saved rows show that
distinction explicitly.

## Contacts and wrists

Native full-lip masks have107 samples in both variants. The worst baked
rim/lower-lip offset is unchanged at6.909624mm at11.2s. The full-lip mean changes
2.137822→2.140804mm. Ring worst6.454061mm and pocket worst7.795807mm are exact
and unchanged. These are pre-runtime correction offsets, not a pass/fail result
for the existing strict2mm actual runtime contact requirement.

At8.466667s (full lip cue1), the native offset changes.473920→.647457mm. At
8.533333s (cue.8017) it changes3.793231→3.723587mm;8.566667s (cue.6064)
16.261642→16.301518mm;8.633333s (cue.1983)57.593637→57.420250mm;8.7s (lip0,
mouth1)62.426723→60.477558mm. A growing offset after contact release is an
authored transition measurement, not a full-contact failure.

Both native rounded wrist tracks have zero measured anatomical excess against
the existing mirrored game XYZ limits. Their full-clip axis ranges are
unchanged. This is not the all-body runtime anatomical test.

## Retained published output versus fresh control

The fresh control does **not** reproduce the retained old output exactly.
Choreography is identical, but sparse joint differences occur at shoulderL367,
elbowL9/252, handL56/61/206/389–392, elbowR372 and handR105. Largest normalized
orientation difference is.000417916rad (handR,3.466667s). L/mouth reach differs
at367/281 respectively by.0001 normalized units. Rim differs only at105, by
.022361mm; hook differs sparsely, up to.104881mm; small can-up/right/left wrist
verification differences are also retained. These differences are reported
separately and their historical source is not inferred from their size.

## Limits and next gates

Only final rounded30fps outputs were read. No raw/intermediate filter captures,
actual head/neck world rotations, can origins or wrist-world trajectories exist
in these verification arrays. Full mesh clearance is not established by rim/lip
points. Pure60fps SLERP, real actor/fitter playback, unchanged strict suites,
fixed official audit and visible motion review remain unexecuted gates. No
candidate promotion or baseline change is implied.
