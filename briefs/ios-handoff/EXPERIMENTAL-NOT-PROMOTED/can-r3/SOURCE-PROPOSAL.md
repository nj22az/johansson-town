# Hemisphere-continuous native deform keys — source proposal only

The dense r2 family remains HELD. Its native export, exact old-integer projection, full-dense readout-only identity, and stored12-channel identity closed successfully, but an actual new half pose at sample313/raw5.21667s misses the lip by456.766208mm. No runtime suite, official audit, actor replay or visual capture has run for it. This proposal changes no file in that family and implements no candidate.

## Proven cause and scope

The native half pose is genuine. At313 the exported elbowR turns3.030427rad from312, versus shoulderR.003704 and handR.005051. Chest-relative and head-relative hand reach move with it. Independent offline FK using the actual exported rounded quaternions and metadata rest positions reproduces the native rim within.067206mm and its456.771319mm lip miss; this is a consistency calculation with rounded data, not a new native sample or exact native-bit claim.

The saved raw Action elbowR keys at native157/158 are near-antipodal WXYZ:

-157: `[-.6830520629882812,-.41748732328414917,-.5142436623573303,-.3077307939529419]`
-158: `[.6872110962867737,.4148162007331848,.513505220413208,.3032841384410858]`

Their signed normalized dot is−.9999776247637433; their physical shortest endpoint turn is only.013379183741638032rad. Raw unnormalized dot and normalized dot are distinct. Old/current native tables are exact. Stored scalar quaternion channels use Bezier/AUTO_CLAMPED interpolation; no FCurve or Bezier evaluation was run for this analysis. The actual dense export independently observed the bad in-between. Export's later `q.w < 0` sign canonicalization hides the stored sign seam at the original knots; it cannot repair an in-between already evaluated from opposite component vectors.

The direct bake writer calls `set_game_local` then `keyframe_insert` for every integer pose of each UPPER bone. The setter is a fixed linear quaternion basis conversion; it currently does not align stored signs. The proposal therefore corrects representation at that exact write boundary. It does not move any authored control, retime a stroke, change a filter, alter a contact curve, modify a target/solver, or replace the runtime interpolant.

## One proposed default-generator seam

Base: the reviewed r2 generatora4449a34 and unchanged dense-grid/fidelity-index family over selecteda80/fdca/656/M266/Vcca. In the existing `for n in UPPER` integer key-writing loop only, keep a previous ACTUAL stored quaternion per bone. After `set_game_local` has computed the raw Blender-basis value and before `keyframe_insert`, negate its whole four-vector only when its dot with that bone's previous stored value is negative. Do not normalize and do not force `w >= 0`.

Proposed insertion, not applied:

```python
for n in UPPER:
    fc = ...  # existing line unchanged
    previous_stored = None
    for f, pose in zip(frames, baked):
        set_game_local(n, pose[n])
        stored = P[n].rotation_quaternion.copy()
        norm2 = stored.dot(stored)
        if not all(math.isfinite(v) for v in stored) or not math.isfinite(norm2) or norm2 <= 0:
            raise ValueError('Non-finite or zero deform quaternion: ' + n)
        if previous_stored is not None:
            dot = previous_stored.dot(stored)
            if not math.isfinite(dot):
                raise ValueError('Non-finite deform quaternion continuity: ' + n)
            if dot < 0:
                stored.negate()
                P[n].rotation_quaternion = stored
        previous_stored = stored.copy()
        P[n].keyframe_insert('rotation_quaternion', frame=f)
```

The first key has no prior sign authority and stays unchanged. Exactly zero dot leaves the existing sign unchanged: a physical180° endpoint separation has no unique shortest hemisphere. Every stored value and comparison must be finite, with nonzero quaternion norm; invalid arithmetic fails generation rather than adding a fallback. These are representation-validity checks, not an acceptance tolerance. Each bone starts separate history; the rule applies to ALL10 UPPER deform bones and all394 integer keys, not just the failing right elbow. It touches no control/IK/pole/scalar channel and introduces no key or output sample.

Quaternion negation preserves that knot's rotation and norm. It intentionally changes scalar component interpolation and its AUTO_CLAMPED handles across the representation seam. No C1/C2 or preserved-half-motion claim follows. All changes to actual half poses, physical contacts, rates and audit payloads must be measured.

## Required gates before any selection

A source implementation/fresh isolate needs separate root review and one normal default export authorization; no flag, cached model, altered runtime, hand-edited generated asset or repeated variant is proposed.

1. Preserve all r1/r2 sources, outputs, receipts and failures. Use a fresh proper Office/nestedTown isolate with identical selected sources/dependencies/baselines except this reviewed generator insertion. Keep the existing a232 fidelity-index correction and strict postchecker logic unchanged.
2. The unchanged strict even-sample checker must still reproduce full old M266/Vcca literal bytes, including every original quaternion/reach/contact/vector/negative-zero lexeme; restore only actual generator provenance SHA and fps as before. This is a required observed gate, not assumed from orientation equivalence. All old cues/events/markers/endpoints and metadata except actual generator SHA remain exact.
3. A new saved Action-only comparison must inspect all104 stored curves. For all40 UPPER quaternion channels jointly, every key frame/count/type/interpolation must match and every new raw WXYZ vector must be exactly old or exact whole-vector negation, with equal norm. Verify the deterministic policy against the PREVIOUS NEW stored quaternion: first key unchanged, negative dot selects negation, zero/positive selects original; reject invalid values. Record actual regenerated handle differences. All64 other stored curves, their controls/keys/handles and drivers must remain unchanged. The old family's full12-curve byte-identity receipt remains valid for that family; it is not relabelled as a passing identity claim for this deliberately different family.
4. Dense times/fps, shapes/face/prop/contact/fill and other authored scalar/cue tracks must remain full-byte equivalent to r2 after only actual generator SHA restoration where applicable. Full dense M63 identity is deliberately NOT required: the bad physical in-between is the defect being corrected. Retain all new quaternion/reach/native-vector differences, including those outside the failing seam. The r2 full-dense identity receipt remains unmodified evidence.
5. Inspect full all/even/half native lip/ring/pocket/wrist diagnostics without exclusions. The456.8mm full-contact half pose must disappear. The unchanged runtime can test ultimately requires the authored-body correction below12mm(lip)/25mm(ring), actual rendered lip contact below2mm, no joint turn over.3rad/frame, no wrist excess over.05rad, no turn-speed step over.06rad/frame, and no can translation over30mm/frame; its native-fidelity comparison remains below3mm. No new tolerance substitutes for these existing assertions. A native or runtime regression remains blocking.
6. Only after saved/native gates and root review, run the unchanged9can+11handoff+4grip suites sequentially and the unchanged official DrinkCan/DrinkCanOpened report against fixed47fd. Compare all42 complete rounded payloads and every criterion/numeric change against selected037cb, including inherited6FAIL and baseline scoped+2/−6. Preserve newly exposed failures rather than changing the baseline or moving an audit stencil.

Existing legacy exact-core, public format, independent source-FK math, and old24-contact results establish their previously measured scopes only. They do not establish this new clip's active-metadata resident/player whole-cycle behavior, full-principles/full-guard compliance or visual performance. Those caller and motion-sheet/video reviews remain later gates. No live source/asset promotion or publication is implied.

## Retained evidence

Saved diagnosisr2 receipt `b7fcb7d1b44bdd3420880aa5b078f7bd32792e5f8b9b060aad09c9089dfe6553`, actual producer `9c35f0418698701c3e2db8f562567ae26ae37fc1f587cbf3d3506d373a2a3da6`, executed once as builtin-Python saved-byte analysis(exit0, toolchunk5bd960). Its first collector failure is separately retained, corrected only for V's non-array metadata in a fresh folder; it made no model/data change. The full source/input pins and neighborhood data are bound by the proposal seal. Raw `.blend`/Action output remains externally hash-bound; no new native/pose/curve evaluation was performed for the diagnosis or proposal.
