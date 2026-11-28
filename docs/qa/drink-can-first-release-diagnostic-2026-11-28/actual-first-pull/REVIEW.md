# First-pull hand step: finite unowned pole pose at vanishing contact

This is the unchanged production73945 action through the real normal resident
adapter, not a repair variant. The selected1f440/ed4 CANKEYS release remains
the future implementation base and is not reverted by this diagnostic.

## Exact observation gate

One new observed window6.25–6.95 reuses the already closed raw actor control;
the control was not replayed. All438 frames/7,896,625 core bytes,782 RNG values
and193 loaded URLs/raw hashes/order remain exact, with992 neutrality gates.
The source manifest is the same194-file c811 graph. The trace SHA is
9781fe077b83cfb63ad5b9cda61b43d2b5f6bdec9860704407c7d9092cd5e4eb.
Its1,733 events contain1,727 eligible events on43 actual source frames plus six
explicit events on the two last-warm/first-play boundary frames.

All source/caller timing is unchanged: lively=true, original default initial
time1.2221629038556305, normal opened factory, seed7,90 warm+348 play ticks.
Observers copied locals/cached matrices; they did not refresh them or invoke
helpers. `neutrality-comparison.json` and`trace-eligibility.json` precede all
causal reading.

## Source → finite pose → derivative impulse

The actual raw contact is tiny but positive before becoming exactly zero:

| Actual clip t | Contact/on | Requested point displacement | Extra terminal wrist turn |
|---|---:|---:|---:|
|6.583333|.002679795|4.06268e−7m|.01075710rad|
|6.600000|1.14232e−15|2.37551e−24m|.01045104rad|
|6.616667|7.22383e−32|2.81738e−40m|.01014048rad|
|6.633333|exact0|terminal returns early|0|
|6.650000|exact0|terminal returns early|0|

At6.616667 both stored weighted aim==point and wrist target==wrist are EXACTLY
equal in floating point. Nonetheless the normal terminal `bring` takes its
positive-weight branch. Its discretionary bend bias remains full authority:
3.144mm scalar,1.625528mm after projection, against a healthy124.017813mm elbow
projection. The arm has76.768mm reach slack and68.771degrees bend; it is not near
extension or a reach clamp. Both pole searches stay a0/ease1 with world turnk1.

The first reach moves the elbow even though the wrist point is unchanged.
Restoring the same physical hand/can world orientation then introduces the
.01014048rad local wrist correction; the contact-weighted twist is effectively
zero. The can's world translation changes only2.05e−7mm numerically. This is a
finite null-space arm pose independent of the vanishing geometric demand.

At6.633333 contact becomes exact zero, so `bring` returns BEFORE reach/pole work.
That finite prior-frame arm correction disappears. The resulting handR
velocity-vector changes are:

| Actual t | Native | Main+soft prefix | Final/actual actor |
|---|---:|---:|---:|
|6.616667|.21752652|.18232577|.18462210|
|6.633333|.00003375|.01327410|.59499218|
|6.650000|.16047926|.19560691|.70205490|

Units are rad/s vector changes between consecutive60Hz angular velocities,
not a per-frame rotation angle. The peak one tick after the branch closes is
the audit-labelled opened3.433/sealed6.633 fault. Actual clip time includes the
first post-play tick and must not be confused with that display label.

There is NO terminal reach/restoration executed at6.633333 or6.65. Dense
cross-frame stage trajectories in`stage-decomposition.json` alias the actual
preterminal pose when a subpass is absent. Their derivative still includes the
last positive-contact frame; do not misreport that as a fresh6.65 restoration.

The main and soft prefix has no corresponding impulse. All43 final right-arm
locals exactly match post-animator/post-real-adapter locals; fitter calls occur
only during warm-up. Neither the actual adapter nor wrist shaping causes this
particular extra impulse. The contact target/on² departure mapping is not a bug
and is unchanged by this analysis.

## Smallest proposed source correction — not implemented

Give ONLY the terminal can pass explicit ownership of its discretionary bend
bias, using its existing contact value continuously. An optional final
`biasWeight=1` argument to `bring` would multiply ONLY the existing3mm bend-bias
term. The terminal can call would pass contact; every other caller would retain
the exact default1. Full contact1 retains the original pose/solver; zero/tiny
contact makes this discretionary pose vanish continuously.

Keep the target, on² mapping, point/contact weight, keepWorld, twist, pole
search, limits and all selected1f440/ed4 source/data unchanged. This is not a
threshold, epsilon skip, global no-bias operation, healthy-bend exemption or
weight change to the physical rim constraint. Merely skipping tiny contacts
would move the same finite jump to an earlier frame rather than repair it.

Before any promotion, a separately reviewed bounded variant on the SELECTED
base must prove actual first-pull continuity, original2mm lip/ring contact and
wrist anatomy, unchanged full-contact legacy poses, held-source entry/replay,
and no added fixed audit failures. The prior terminal-only no-bias archive is
supporting diagnostic context, not a promoted repair. No new source variant,
runtime test, audit or bake has been run for this proposal.

## Evidence

- `stage-decomposition.json`: all43 source frames, actual weights/aim/pole data,
  local quaternion stages, explicit executed-branch flags and original caches.
- `../existing-first-pull-core.json`: previous raw control scan, before this run.
- `/tmp/can-first-pull-local-stage-review-r1/`: independent saved-local scan.
- Original source marker: the unconditional
  `out.addScaledVector(bend,.003*avatar.measure.k*authority)` in`bring`.

Pole magnitude here uses ONLY `bring-pole-input` before `out` is normalized
in-place; subtracting its later normalized alias would be invalid. No physical
or statistical acceptance follows from this source diagnosis alone.
