# One proposed repair: author the middle-point flight to its actual endpoint

**Source-only proposal, unimplemented and unevaluated.** No curve coefficients, replacement pose or numeric variant have been calculated. No generator/runtime/motion/test/baseline edit, Blender run, bake, replay or render accompanies this document. This is the single next candidate proposed for root review; it is not expected-pass evidence.

The observed causes require one coupled change: author a calmer hand-middle flight in Blender, then retarget that same flight to the body's already-sized destination instead of adding the destination late. The selected source has a .532234 sampled hand-middle bow before reach; the original own-pocket add then changes the wrist guide from .511212 after ring compensation to .613435. Keep the genuine hook/ring compensation and real terminal pocket contact. Do not change the general solver, its bias/search, contact strengths or strict audit.

## Authoring boundary and acting

The authoring interval is the existing **1.97 anticipation pose to2.43 pocket-mouth pose**. Preserve LEFT's ring approach, tear, 1.73/1.84 follow-through and exact 1.97 anticipation pose. Preserve the 2.43 hooked-pad target `pocket(t)+(0,-.002*k,.003*k)`, the 2.50 insertion pose, and subsequent release/settle. Keep **all BEND keys**, including1.97:.1,2.33:.85,2.43:1.0, and the existing hand-turn channel/contact orientations; the new path is not permission to turn the fingers sideways or change the wrist's anatomical policy. The source 2.33 **position** becomes the new curve's over-pocket breakdown; its story time and existing orientation remain. It is not promised that the old 2.33 position can survive the geometric guard.

Keep POCKETW exactly: zero through2.22, one at2.43 and2.50, zero at2.68. Keep tabOff1.65, tabPocketed2.50, ring/hand cues, durations, overlap, can/right-arm performance and selected entry/exit ownership. No clock widening, cue shortening, body exception or multiplier is proposed.

Author and inspect the official marker `m=[0,hand*handShape(measure).middle[1],0]`, not the wrist or hook alone. Let `h` be the actual hooked-pad point. For the retained authored hand rotation Q, the generator must place the wrist at `middle−Q*m`; the hook then lies at `middle+Q*(h−m)`. Keep those relationships explicit when building LEFT's new position controls. The original source BEND/turn channel is the orientation constraint; do not re-aim it from the new curve or flatten it to obtain a nicer marker plot. If that orientation and the new position are anatomically incompatible, stop and report infeasibility rather than silently relaxing them.

## One curve construction, without parameter search

Use one degree-seven Bézier middle-point centreline between the existing boundary poses. Its first/last three control points are fixed by the old position, velocity and acceleration at1.97 and2.43; this makes the source seam C2. For duration T and endpoint data `(A,vA,aA),(B,vB,aB)`:

```
P0=A; P1=A+T*vA/7; P2=A+2*T*vA/7+T²*aA/42
P7=B; P6=B−T*vB/7; P5=B−2*T*vB/7+T²*aB/42
P3=A+3*(B−A)/7+c*n
P4=A+4*(B−A)/7+c*n
```

`n` is the existing over-pocket/flight-plane direction projected perpendicular to B−A, keeping the authored side of the arc. It must be nondegenerate. There is **one closed-form c**, not a sweep: require the curve's n-coordinate at its midpoint to be **15% of chord length**, the standard's everyday10–20% default. Since the two free Bernstein coefficients there sum to70/128, c is the required midpoint residual divided by70/128 after accounting for the six fixed controls. No trial values are proposed or evaluated here.

Before accepting that authoring construction, require the fixed/end controls' along-chord order to be valid and the entire control polygon to lie within a **30%-of-chord transverse construction corridor**. The Bézier convex-hull property then gives a predictable centreline bound. This corridor is an authoring budget, **not a replacement audit threshold**; the existing10–50% audit and all other checks remain unchanged. If the fixed jets or derived c violate the corridor, the proposal is infeasible as specified: retain the failed result, do not clamp jets, move the1.97/2.43 anchors, search c or loosen the guard. Even a feasible source corridor does not establish a passing generated/retargeted world-space hand-middle path.

Blender owns this construction and its boundary jets. The normal generator/exporter would write the resulting motion and a small left-tab-flight descriptor (interval, normalised middle-point controls/boundary data and point/orientation definition). Do not hand-edit generated M, fit a curve to a failed runtime audit, or activate the separate reference-FK candidate as part of this proposal. Preserve source/native metrics as separate records from runtime retarget metrics.

## Exact coordinate and sizing ownership

Perform the new narrow mapping in the **current chest's coordinates**, then transform its result to world once. Points use the complete chest affine transform; vectors use its linear part. Never add raw handL, handR and chest-local vectors directly. Let the following names denote world quantities only after those explicit transforms:

```
W = raw absolute left-wrist guide before sizeContacts
o = current actual hand-middle minus wrist vector
H = the original hook-size addition, already rotated by handL
R = the original retained-ring/socket addition, rotated by handR
P = the original own-pocket addition, rotated by chest
```

The old fully sized middle guide is `W+o+H+R+P`. The **clean** centreline F deliberately excludes H/R. Its actual target-body boundary values are therefore:

```
F(A) = oldFullySizedMiddle(A)−H(A)−R(A) = W(A)+o(A)+P(A)
F(B) = oldFullySizedMiddle(B)−H(B)−R(B) = W(B)+o(B)+P(B)
```

Use the corresponding first two derivatives of `W+o+P` as the boundary jets, in that same chest coordinate chart. They must come from the authored channels and the real socket/pocket geometry, including the full moving-frame product rule; do not estimate them by advancing an actor, refreshing a solver history, or taking a new pose at each gameplay entry. In particular, **do not use the fully sized derivative without subtracting H′/R′ (and H″/R″)**. The generator supplies the made-body boundary/shape data; the narrow retarget construction supplies the actual body's socket/pocket boundary geometry and reconstructs the same constrained curve. The real pocket is consequently part of both the endpoint and the interior chord from the beginning of the flight.

Keep the original H and R additions unchanged, once each. Replace **only this interval's P contribution**, at its original sizeContacts seam, by:

```
K(t) = F(t)−W(t)−o(t)
finalWristGuide = W+H+R+K
intendedMiddleTarget = F+H+R
```

If implemented after the old adds, the exact operation is `goals.L += K−P`, reusing that same already-computed world P. It is **not** `+=K`, and it is not another pass through sizeContacts. Prefer replacing the one own-pocket add in place while retaining its old computed P as the boundary/reference value. The clean anchors subtract H/R before mapping, so these retained compensations are neither doubled nor cancelled by the new base.

At both boundaries the F value/first two derivatives match `W+o+P`; therefore the **guide-space** K−P and its first two derivatives are zero. This alone establishes no physical point/rotation continuity. The pre-main o is generally different from the post-main offset: the retained take's .613435 wrist share and .644198 middle share demonstrate that limitation directly.

The single proposed main-L change inside this interval is therefore to track the **material point m**, using the existing `bring` local-point argument, rather than pass null for the wrist. Its world goal is `intendedMiddleTarget`, equivalently the adapted wrist guide plus the same pre-main o that was subtracted in K. The o terms cancel only in target construction; no pre-solve o is asserted to be the final hand offset. Keep the existing main-L weight, near/firm/keepWorld, pole/history tag, twist allocation, anatomical limits and bounded existing point iterations. Do not add another solve, a world-turn override, a helper which predicts a new hand rotation, or a solver variant. The actual post-main hand-middle must be read from physical FK; existing point-iteration stopping rules are not a guarantee that a particular target is reached.

The endpoint feasibility gate is consequential: this change of tracked material point can select a different pose even when the algebraic wrist guide and its jets agree. Require the actual main pose/material-point value and its first two physical time derivatives to rejoin the old pipeline at both boundaries, and retain the authored turn/contact orientations. The guide-space equations do **not** prove that gate. If the boundary point/turn constraints or anatomical limits are incompatible, stop this proposal as infeasible; do not add an unreviewed fade, change the anchors/BEND, search coefficients or relax a check.

Outside1.97–2.43 use the original source exactly. The held tab, existing **later steady**, terminal hook-to-own-pocket bring, wrist softness and natural tab/can disposal remain owners in their original order. Steady can move the middle after its point solve, and terminal contact can move it again; final physical middle is **not** claimed to equal F+H+R. Preserve their measured effects and judge the final actual marker path, including contact and continuity. No global weight is deleted. This is a bounded candidate design with explicit feasibility risks, not a proof of a repaired animation.

For a frozen chest chart, write `F=A+sD+N`, with `|N|≤Hc` established by the control polygon, and let `C=H+R`. The intended point target's deviation from its own endpoint chord is at most
`Hc + max|C(t)−(1−s)C(A)−sC(B)|`; its chord is at least `|D|−|C(B)−C(A)|` when positive. This bounds the **intended target only**. A physical bound would additionally require the actual point-solve residual and the recorded subsequent steady/terminal displacements; chest motion and the inherited wider stroke remain in the world-space audit. None of those future candidate residuals has been measured here.

This is **not** the rejected fixed two-anchor similarity prototype (.531117). That prototype transformed the old excessive wrist curve and did not retain boundary tangents or establish middle/anatomy acceptance. This proposal authors the physical middle trajectory first, fixes both endpoint jets, uses the real body destination in its curve construction, keeps H/R separate, and provides a bounded control polygon. No old similarity result is reused as success evidence.

## Gates before any later selection

No implementation or bake is authorised by this document. A later reviewed candidate must retain an untouched control, normal exporter/kit/native identity, source-body and target-body hand-middle/hook/wrist paths, the fixed inherited28-frame stroke **and** ordinary freshly segmented official audit. Record unrounded contact clocks, original-term ownership, hand orientation, anatomical bounds, ease/overlap and all-body results. It must improve the actual middle path while keeping real hook/ring/pocket geometry and the existing strict contact tolerances. The historical marker's **3.7926µm difference** remains explicit.

Run existing drink-can, open-can, handoff, grip and relevant drinking tests; retain all strict principles and fixed baseline. Review the generated native and runtime pose sheets/front/three-quarter silhouettes before choosing it. A failed source corridor, anatomy, contact, native identity, continuity or audit stops selection; there is no parameter sweep or threshold waiver in this proposal. The full `node tools/ci-guard.mjs --test-concurrency=2` and the owner's publication instruction remain required before publication. None of these later candidate gates has run here.
