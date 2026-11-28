# Independent saved-trace review — no new execution

All derivations read existing JSON only. No product import, actor replay, bake,
audit, solver/curve variant, source edit or baseline change was performed. The
main saved-array derivation exited0 in0.81s; inputs remained unchanged.

## Actual actor and identity

The real actor take uses createAvatarActor/updateAvatarActor and public
animator.play('DrinkCanOpened'), the natural opened-can factory and heldPortion1.
Constructor: lively=true, initialTime option=null, actual initial time
1.2221629038556305; host RNG seed7 consumed782 values (705 at constructor read).
It must not be labelled the old audit's phase0/replacement-animator fixture.

The separately reviewed neutrality gate has1,390 exact checks, core
40fc68832cde10611c4caad0514a371ce059ef7fd4abab10d24fc36ef69fc270,
harnessfec8aff45f7207b3211557ac2a3f28abece62f2a47413cf92f917e36736ce0e7,
and manifestc811735aa2d44ef848025c5563792ccbada4ef693d24067346dde3f598629ed9.
The independent report retains its saved input hashes and43 raw8.25–8.95 frames.
No cached world matrix is used in the rotation derivation below.

## Late actual local wrist amplification

At raw8.55, the handR vector angular-velocity step (parent-local chart, rad/s)
appears in this order:

|Stage|Δomega norm|
|---|---:|
|authored pose|.289799396|
|first main reach|.289799396|
|first main hand-world restoration|.305438872|
|first main forearm twist|.303022466|
|committed main /before terminal|.303024456|
|first terminal reach|.303024456|
|first terminal hand-world restoration|.516318113|
|first terminal forearm twist|.539347191|
|committed terminal world restoration|.539347221|
|committed terminal twist /after real actor|.541324702|

The first terminal geometric reach changes the upper/forearm while leaving the
local wrist rotation as it was. Restoring the authored hand orientation then
introduces most of the additional LOCAL wrist step. It is not first introduced
by the second committed solve, final adapter fitting, or post-actor adjustment.
The committed terminal adds a smaller change after that; do not turn these norm
differences into an additive vector budget.

At8.55 main first→committed local differences are at most1.03e−7rad. The terminal
first→committed elbow/hand differences are≈.001019964rad; shoulder difference is
≈1.11e−10rad. Both selected poles stay a0/ease1. Raw lip=.704050000000078,
mouth1, main weight1, terminal on/contact=.8687964379787793.

play/begin has under=true because that observation precedes the existing
all-levels-owned bypass. Main underArm=null and bring stable=false establish
that the cached-source solver is not active here. The input flag alone is not
evidence of cached-source contamination.

## Physical interpretation and remaining question

The product of shoulder/elbow/hand local rotations gives hand orientation in
CHEST axes without touching matrices. Terminal contact preserves that actual
orientation within1.053e−9rad across all43 frames. Its Δomega at8.55 is already
.907705675 in the authored pose and.907707653 after terminal, while the local
wrist changes considerably. This is not an extra physical can rotation caused
by the terminal wrist decomposition. The first reach temporarily changes the
hand-in-chest axis; world restoration restores the authored orientation, and
twist transfers local rotation while preserving it.

All final R-arm local Qs are exactly equal after terminal, after animator and
after the REAL actor at every captured frame. The actual fitter callback ran
only at the warm boundary, not anywhere in the release. The adapter gate is
not the release cause in this fixture.

This evidence does not justify dropping orientation restoration or twisting
authority: that could change the authored physical can orientation. The narrow
next physical question is how the existing authored target/turn and weighted
terminal displacement accelerate through release. Parent is separately deriving
actual world wrist/rim/lip/target trajectories and Δ(contact*residual). Reconcile
those before proposing an authored release-path/timing correction. No global
weight, single-target easing removal, pole transport, bias deletion or new
threshold is endorsed here.

Saved prop local matrix is authoritative when matrixAutoUpdate=false; composing
its identity-like position/quaternion would lose the socket. Cached matrices
remain unrefreshed observations; these local-Q results do not assert world
position, mesh clearance, whole-cycle or game-input acceptance.

## Early elbow — separate archived corrected-caller evidence

`early-saved-trace-independent.json` derives existing production-core early
records; it is NOT a second real-actor take. At raw.816667, elbow Δomega is:
native.881588161→FIRST REACH1.151535571→world restoration unchanged→twist
1.151545971→final1.151546103rad/s. The velocity-step amplification enters reach.
The much larger same-frame twist rotation(.018554705rad versus reach.008807513)
must not be mistaken for the cause of that velocity step.

The arm is well bent: target slack74.877849mm, bend67.892922°, pole projection
122.312092mm, no clamp. Across the saved window, slack is73.71–92.04mm and bend
67.35–75.54°. Near-straight IK sensitivity or pole collapse is not supported.

`early-path-interpolation-check.json` identifies a concrete between-sample
mismatch. Source pathAt linearly interpolates baked wrist reach while poseAt
SLERPs native joints. At raw.816667, chest-relative desired midpoint deviates
only.000825944mm from its endpoint chord, while the native FK wrist deviates
.377483580mm. At.783333 the pair is.000582033mm versus.240867933mm. This aligns
with the alternating small knot/larger midpoint corrections. It does not yet
identify an accepted replacement interpolation or satisfy an animation test.

## Vy remains a different spatial question

The saved Vy pocket wrist guide arc.614878110 and solved wrist.614878152 match.
The larger.645073333 value measures HAND MIDDLE. Steady then gives wrist/middle
.625537667/.659014273; pocket reduces them to.594671250/.623070791. Source size
adaptation has separate hook-size, retained ring/socket and pocket-position
terms; its old pre/post observations aggregate them. Keep those points and
terms distinct before proposing a repair. No new Vy simulation was performed.
