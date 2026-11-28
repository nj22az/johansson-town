# One proposal: export the existing baked performance at60Hz

**Proposal only, not applied or evaluated.** Use selected generatora80/runtimefdca/normalizer656/motion266/verifycca as the base. Change only the official generator’s final export cadence from30 to60 samples per second, plus the fidelity test’s genuine verification-index alignment. Keep every authored pose/control/time, integer bake, lag/filter, later release key and runtime interpolation/retarget equation unchanged. No new handle/coordinate/curve or global bias adjustment is proposed.

## Why this seam follows the saved evidence

The early source poses are .54hold,.75anticipation,.9breakdown,1.1opening. Their original `F(t)=round(t*30)+1` maps them to native frames17,23,28,34, or raw.533333,.733333,.9,1.1. The .8 elbow feature is not an authored CAN key. Pole/history solving, forearm roll,3frame drag and binomial filtering precede export; the final exported elbow is not simply IK evaluated at.8.

The neutral canonical records locate a native sampled velocity turnover, with Sverker’s first geometric retarget amplifying it. Native60Hz speeds form near-flat pairs between the existing30Hz samples, with a strong jump at the.8 knot. This identifies a representation question before a justified control-pose edit: the runtime currently joins30Hz quaternions by SLERP, whereas the official Blender file contains its own between-key curve.

The completed Action-only inspector result09c82eb7 reads the actual metadata-attempt2 blend5d8c4918. All12 shoulderR/elbowR/handR quaternion channels have394 BEZIER keys with AUTO_CLAMPED handles, CONT_ACCEL and no modifiers. Native model datablocks were not loaded. These are observed stored properties; no half-frame pose was sampled and no C1/C2 or improvement claim is inferred merely from those enum labels. They make exporting the existing baked in-betweens a concrete source-owned experiment rather than inventing a new interpolant.

## Exact proposed source change

`generator.diff` leaves `FPS=30`, `F`, `frames`, all source key insertion, pole search, integer bake, `LAG=3`, `EASE=8`, all filters and wrist operations untouched. Only after the existing bake/mute block, introduce `EXPORT_FPS=2*FPS` and use this closed grid:

- For j=0…2(N−1), N=394 native samples: native frame=1+floor(j/2), subframe=(j mod2)/2.
- Evaluate that already-baked action with `scene.frame_set(native_frame,subframe=subframe)` exactly once per export sample.
- Keep the existing joint/cue/reach/verification readout and rounding expressions, including seconds `(frame−1)/30`; emit `motion.fps=60`.

The default normal generator command produces787 samples over the same13.1 seconds. No switch, cache, receipt flag or extra authoring curve is introduced. Factor2 is fixed by the game’s canonical60Hz cadence and preserves every existing30Hz knot; it is not a coefficient/rate sweep. A locally mixed grid would conflict with existing sample-indexed code, so this one proposal applies uniformly to the exported clip.

**End-jet constraint:** do not change any stored baked key, handle, interpolation, extrapolation or modifier, hence do not deliberately alter the underlying source curve’s endpoint jets. Preserve the original native values and all source endpoints. Runtime motion still uses rounded, normalized/Float32 quaternions and piecewise SLERP at its new knots:60Hz sampling does not guarantee continuous angular velocity or C2, and can still expose quantization/corners. Success must come from actual unchanged-threshold evidence, not moving a failure to another frame.

## Rate and verification contract

`motion.fps` must be60 because `sizeContacts` indexes the arrays by `t*M.fps`. Motion times, every joint, scalar group, reach path and verification array are exported together on the same grid. The existing format limit901 accepts787 samples; duration, markers and event seconds remain unchanged. Normalizer656/runtimefdca and the format version remain unchanged.

The fidelity test currently hardcodes `Math.round(t*30)`. `verification-index.diff` changes only that index to `Math.round(t*motion.fps)` and adds an exact assertion that verification times equal motion times. This prevents using a30Hz index into a60Hz table. It does not skip a half frame or relax any assertion: n>100 and the existing.003m fidelity bound, .002m lip contact, .012m lip/.025m ring correction, all wrist/anatomy/grip/handoff/timing criteria and fixed47fd baseline remain unchanged. The verification sidecar becomes denser; it is not claimed to remain whole-file byte-identical tocca.

## Ownership and later-release tradeoffs must remain visible

Even with unchanged native contact/cue keys, sampling Blender’s scalar curves at half frames differs from the old runtime’s linear interpolation of30Hz scalar samples. The time-based max-over-samples widening can also change approach/release weights, including at old knots when an added sample becomes the maximum. Therefore this proposal makes **no scalar ownership or whole-runtime neutrality claim**. Full contact/weight/cue comparisons are required. Do not compensate by retiming, reshaping or suppressing a scalar envelope in this experiment.

The same applies to all later motion: the selected8.57/8.62/8.70 release keys and every native knot remain, but new in-betweens may improve or worsen release peaks, wrists, can/tab contacts or existing passing principles. Four-decimal Q quantization and time rounding remain and may add noise at the denser cadence. The module grows, and three widening passes have roughly four times as many pair comparisons. Those are explicit tradeoffs, not assumptions of blanket smoothing.

## Bounded gates before any acceptance

Root reviews this exact source-only diff before any application or run. A subsequent isolated normal export, if authorized, must use the proper Office/nested Town layout, protected original outputs and the same normal Blender/Chromium tool environment. Reuse the closed266/native control rather than rebaking it. No sheet or second variant automatically follows.

1. **Native/source identities:** same input GLB/kit motion geometry; all controller/FK/event/cue/bake code before export unchanged. Retain stored curve/key/handle identity evidence, especially the inspected12 channels. Every other exported sample must recover the original266 time/joint/scalar/reach arrays andcca verification arrays exactly. Metadata rest/k/lip/kit remain exact; only its generator-SHA provenance changes legitimately with the tool. All markers/events and endpoints remain exact. Preserve any failed identity, without repair or retry.
2. **Dense physical measurements:** retain actual new half-frame wrist anatomy and native lip/ring/pocket residuals, together with all original native points. They are newly observed behavior, not inferred from old knots. Do not substitute a new diagnostic threshold for any existing strict test or accept a source/render defect because runtime IK hides it.
3. **Unchanged physical limits:** the9 can/11 handoff/4 grip suites, with only the reviewed fidelity-index alignment, must pass. Preserve complete maxima and all new failures. Source-reference math/format must still support the real dense payload, with the same raw sampled-Q geometry and domain guards.
4. **Principles and whole-clip tradeoffs:** compare every official42 payload/criterion and continuous metric against closed037cb, using fixed47fd. Intended success clears Johansson’s early end and Sverker’s early step; a moved stencil alone is insufficient. Preserve Vy’s inherited arc, opened overlap and any passing-metric regressions, including later release. No new failure is waived or baseline rewritten. Full unchanged principles/guard, actual active-metadata resident/player trajectories and visual full-cycle review remain later gates before promotion or publication.

No source candidate, native/subframe sample, bake, runtime replay, verification migration, test or curve variant has been executed for this proposal. Only source text diffs and saved-data reads/hashes were prepared.
