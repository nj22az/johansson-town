# Can causal coverage and minimum observation protocol — read-only preparation

No new actor simulation, test, audit, Blender run, bake, solver experiment,
recorder edit, baseline edit or product mutation was performed for this note.

## What the retained records actually execute

`output/drink-audit-caller-comparison/review-4/candidate-actual` is the latest
retained five-move corrected-caller row. Its comparator is
`/tmp/compare-drink-audit-records.mjs` (SHA58250cd4…9e47ba). It calls the existing
`A.recordMove`; its explicit evaluated-source transform adds only the right-held
consumable fitter after animator.update when neither keyed cue owns the hand.
The retained `reference/actors.js` supplies the checked PLAYER gate/order.
It does NOT import/execute `createAvatarActor` or `updateAvatarActor`. The resident
actor also performs portion handling, work/prop/spring updates and its own held
factory/context selection. No existing retained row establishes their identity.

The genuine resident-actor oracle `/tmp/animation-audit-caller.test.mjs` remains
explicitly DRAFT/unexecuted. It pre-attaches the same sealed/opened factory prop,
prevents the resident factory replacing sealed context, sets heldPortion1,
replaces only the constructor's lively animator with seed7/initialTime0 and
observes the real updateAvatarActor. No matching permanent caller test was found.

The unmodified audit records retain local joint quaternions, hand-MIDDLE/head/
hips/feet effectors, actual prop origin, scales and clock metadata. They do not
retain actual wrist origins, physical lip/rim, can world orientation, cue weights,
raw reach targets, size-adjusted targets, before/after-solver state or gate calls.
Their final trajectories alone cannot allocate a correction to a solver stage.

## Source identities and clocks

The current shared product's following files match review4 exactly:

|Source|SHA256|
|---|---|
|animate.js|1ad2a6d5b04f32c057200342ff299a615783a860fccb9c78794adb651de6e99b|
|drink-can.js|d31a13b8babdfb74b25927a7da039c368d9585b00809032ebbd31df3a8876159|
|motions/drink-can.js|73945f0be1dc72a62ebac0eda0c17d8bd7128629b3490d568489f7da0ecf1e59|
|actors.js, including retained reference|8c071b51a9a7d52fdf8716717726379b3ebe095fe50998ed6072faa8a735766d|

This is a relevant CORE match, not an assertion that every transitive live source
or body input is unchanged. Pin the complete source graph before a new replay.
The rejected native A/B used fresh control motion435b133f…32d117, so do not label
that regenerated output as the old73945 production motion.

The recorder has warm60,pre30,DT1/60, seed7,initialTime0. At audit frame0 the
gesture has already advanced1/60; raw clip time must be retained from the actual
playCanDrink argument. DrinkCanOpened starts at raw3.2. Never silently substitute
auditTime for rawClipTime or re-zero a derivative stencil at a sliced window.

## Existing early elbow evidence

The production `lip-owner` observational phase is under
`review-3/pole-stage-trace-lip-owner-2/lip-owner/`. Its input raw drink-can differs
from current d31a only by the separately labelled lip-owner line and comments;
animate is identical. The observer explicitly retains all raw/evaluated bytes.
Its baseline variant first reproduced all archived numeric records, and the
lip-owner phase has the currently used contact authority. Verify whole-graph
identity before treating old captures as a fresh actor recording.

Its actual wanted window includes Johansson sealed auditframes31..52, raw
.533333..883333, so the .8 elbow is already covered at every solver pass. It
also includes the later mouth-onset and7.15 windows, not raw8.55.

Saved native-vs-final local-window evidence in
`/tmp/johansson-native-q-window-analysis.json` reports the .8→.816667 turnover:
native elbow vector velocity change≈.88159rad/s; retargeted≈1.15155rad/s. Native
speed drops≈1.2668→.41124rad/s, actual≈1.36996→.28746rad/s. Thus a substantial
turnover exists in the baked motion and runtime retarget amplifies it. At the
captured mainR stages the chosen pole stays a0/ease1, rather than switching
discrete candidates. This is not evidence that every private history path is
irrelevant, nor a whole-motion native audit pass/fail.

Source confirms mouth/lip contact are inactive at this early time, so the terminal
lip pass is not the cause of the early elbow turnover. Main reach/hand-orientation
restoration, forearm decomposition and off-lip shaping are the applicable stages.
More specifically, the off-lip assignment edits handR only; existing same-frame
observations record zero elbow change there. At raw.8, mainR changes elbow local
orientation by.021034396rad while moving the wrist only.070439mm; at raw.816667,
the values are.020538907rad and.397752mm. The chosen state is a0/ease1, w1,k1,
firm0,twist1. These are measured same-frame corrections, not a proof that their
whole magnitudes are a velocity discontinuity. All reach/world-turn/twist
subpass localQs already exist in the trace, so that early allocation can be
extracted from saved data without a new actor replay.
The first-play source cache/entry is already fully owned by this point; keep the
existing24-pair invariant, but do not use it as a whole-motion continuity proof.

## Existing release evidence and its gap

The production lip-owner phase has final numeric records throughout the release,
but its per-pass trace windows do NOT include8.3–8.9. The later archived
`late-rim-no-bias`8.45–8.65 trace is explicitly the REJECTED no-bias variant. It
cannot be silently relabelled an unmodified production capture. Prior stage
attribution there showed most local wrist amplification entering the terminal
geometric/world-orientation solve before its final twist redistribution, with
stable a0/ease1. This localizes a useful question; it does not measure the current
production pass or justify deleting its bias/weights.

Existing source has two owners near release: mainR adapts the wrist path by
mouth weight; terminal rim contact uses the existing widened `on*w`, world-hand
restoration, and contact-weighted forearm twist. Actual main-rim/physical-lip/
target vectors confirmed the existing squared contact easing. Root rejected its
single-target replacement; algebra alone does not identify that easing as a bug.
No global weight, bias-removal, transport or single-target variant is proposed.

## Existing Vy pocket evidence

Production lip-owner trace covers sealed Vy auditframes114..143, raw
1.916667..2.4. `/tmp/vy-pocket-runtime-stage-analysis.json` compares common chord
frames115..142, with common post-grounding translation applied equally to stage
points. Observed arc shares:

|Observed path|Share|
|---|---:|
|raw normalized reach transformed to wrist-world guide|.495122939|
|after sizeContacts wrist guide|.614878110|
|main solved WRIST|.614878152|
|main solved hand MIDDLE|.645073333|
|after steady WRIST /hand MIDDLE|.625537667 /.659014273|
|after terminal pocket WRIST /final audited MIDDLE|.594671250 /.623070791|

Size adaptation shifts the peak wrist≈13.8066mm but the endpoint≈66.5661mm,
shortening the guide chord205.679→180.318mm. Terminal pocket reduces the share;
pocket wrist shaping is negligible. Peak raw2.133333 has pocket cue0, pocketNear
≈.19680247, steady≈.80319753; the end pocket cue is≈.83329074. These are actual
observed stage paths, not counterfactual simulations with a stage removed. The
audit measures hand middle, not wrist; preserve both and their distinct arcs.
Main bring follows the size-adjusted wrist guide essentially exactly; calling
.614878→.645073 a solver POSITION amplification would mix two different points.
Source sizeContacts applies three separate L terms: hook-size offset weighted
by max(ring,pocket), retained ring/socket offset weighted by ring, and chest-
rotated own-pocket minus scaled made-pocket offset weighted by pocket. Existing
pre/post sizeContacts captures aggregate those terms; no retained per-term
vector allocation was found. A later observer should bracket those EXISTING
addScaledVector operations separately, without removing or reweighting them.

## Minimum next protocol ONLY if root authorizes execution

The missing evidence is an unmodified REAL-actor baseline plus neutral production
per-pass capture of the release. Parent has since selected the narrower FIRST
case: natural Johansson DrinkCanOpened, entity heldItem='can'/heldPortion1,
normal lively constructor and its public animator.play. Seed host Math.random
consistently; do not replace the animator or preattach a special sealed fixture
for this first take. Early elbow and Vy already have stored stage evidence and
do not require repeating their actors yet. Later sealed contexts/lifecycles need
their own explicit recipe rather than inheriting the draft's substitutions.
Advance normally from warm/pre; never jump a clock or restore guessed private
WeakMap state. Parent owns the concrete raw/evaluated wrapper preparation.

1. Pin the COMPLETE immutable production73945 source/body graph, actors reference,
   vendor, recipe, props, defaults and baseline47fd…8bef96. Resolve every imported
   Town module from it; fail on any missing module instead of falling back to live
   files. Retain wrapper, raw/evaluated modules, transform list and hashes.
2. Make an unmodified real-actor control using createAvatarActor/updateAvatarActor,
   the normal lively animator and natural opened-can factory. Record actual
   post-animator and post-actor joint/effectors/prop matrices and keyed/fitter gate
   calls. Compare shared arrays to review4, but retain any difference rather than
   forcing the corrected recorder to be the oracle. The actor is the oracle.
3. Repeat the IDENTICAL actor construction/lifecycle with only exact-one,
   observational source insertions. Require the complete observed final arrays
   to reproduce the unmodified control hashes before interpreting internal data.
   If observation changes evaluation, repair the observer or report insufficiency;
   never relax animation/contact tolerances to accept that capture.
4. First capture raw8.3–8.9. Early.55–.9 and Vy1.8–2.55 are later optional
   contexts only if existing data cannot answer a specific question. Keep two preceding frames for every
   derivative stencil. Preserve accumulated raw time, actor now, clip part,
   hand/level/held weights, cues, on/near, source-cache status and exact sample
   identity at each frame. Do not splice local windows into synthetic rest.
5. Exact stage boundaries: before/after poseAt; raw reach goals; after
   sizeContacts; main bring input/output; each candidate reach/world-turn/twist
   stage and final chosen a/ease/firm; before/after off-lip soft/hold wrist; socket
   placement; physical lip and main rim BEFORE existing target offset; actual
   terminal target/on/contact; terminal bring stages; final keyed; post animator
   support; post REAL actor. Use call/frame ordinals so correction iterations are
   distinguished and no observer advances private solver state.
6. Clone existing inputs synchronously. Preserve original call counts and all
   original arithmetic/ordering. Recover the existing target offset from captured
   before/after target when possible; never add a second madeRimOff/bring/pose
   call just to observe it. No replacement finalizer or copied fitter gate.
7. Record actual wrist/elbow/shoulder positions and world Qs, hand-middle, head/
   physical lip, prop origin/Q/socket/rim, original reach coordinates, actual
   target points, joints and local rotations. Record root translation before and
   after support separately; do not attribute that translation to the arm solve.
8. Derive fixed-frame geometric differences and local/world velocity vectors only
   AFTER neutral reproduction. Keep parent-local and world bases distinct. Do not
   sum angular vectors across parents, change audit segmentation or invent a new
   pass threshold. The current strict tests and unchanged official baseline remain
   the eventual gates; no audit needs to run to collect this observation.

This protocol is preparation only. The foot prototype owns the upcoming resource
window. No replay or implementation was started.
