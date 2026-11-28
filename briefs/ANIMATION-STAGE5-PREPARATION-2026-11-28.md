# Animation stage 5 preparation · 28 November 2026

**Read-only preparation, not implementation or completion.** Beer and Tama/gull polish remain ahead of stage 5. No
source edits, tests, audit runs or browsers were started for this preparation. This brief records the source review
requested by the coordinator before context compaction.

## Evidence and historical counts

The saved pose-repair audit at `docs/qa/pose-repairs-2026-11-28/animation-audit.json.gz`, generated
**2026-11-28T03:05:55.829Z**, records **1,009 failing move/body/check entries across 147 moves**: ease 79, anticipation
334, arcs 183, overlap 235 and twins 178. Eight moves pass every applicable check. The accompanying baseline is
`tests/animation-principles.baseline.json`, generated 28 November. This is recorded evidence, **not a fresh audit of the
concurrent edits**.

The older stage 4 handover reported 1,010 failing entries. Today's pose repair removed HideFace's Johansson twins
failure. The saved audit's aggregate passing counts are ease 124/154, anticipation 24/141, arcs 71/145, overlap 56/146,
twins 65/129, squash 14/14 and volume 155/155. A zero squash-failure count does not establish that Stomp complies:
the hip-only impact detector does not see its foot impact.

## Small implementation batches

The handover's stage 5 order remains anticipation, twins, arcs/restored drag, micro-overshoot and velocity steps, with
the outstanding Stomp, HoldOn and kneeling contact defects also to resolve. These are proposed implementation batches,
not work already performed.

| Small implementation batch | Main source and concrete work |
|---|---|
| Everyday anticipation, two moves at a time | `src/avatars/animate.js` around `windRead` (line 966): Laugh/Bow, then HairTuck/HeelRock, then CollarTug/Shrug. Use move-specific `TRUNK_OWN`/rise curves. Historical attempts failed through excessive arcs, insufficient Vy counter-movement or reversed overlap order. CollarTug currently lacks anticipation only on Johansson; Shrug only on Sverker. |
| Remaining action/dance anticipation | Jab/JabL, Phone/FishIdle and Kachashi in `animate.js`; IdolDance, AirGuitar, EnkaReach, RobotDance, ChickenDance, JellyWobble and DramaFinish in `src/avatars/music-moves.js`. The historical “13 moves” also includes Talk, which now passes. Kachashi still fails anticipation on all three bodies. DramaFinish additionally steps its head/chest at 0.1 seconds. |
| SitDown/StandUp anticipation | `animate.js` chair transition and `src/avatars/seat-support.js`, with `src/people/indoor-residents.js` supplying `chairBlend`. These are synthetic state transitions, not `GESTURES`; `windRead` explicitly skips seated actors. Adding their names to `WIND_TRUNK` cannot fix them. Preserve actual seat/sole support. |
| Twins | 64 moves retain 178 body/check failures. Work by family in `animate.js`, `src/avatars/fun-poses.js` and `src/avatars/pair-poses.js`. Free arms can have a lead hand; contacting hands such as Clap/CupHands need asymmetric approach or amount without separating the contact. Avoid a global one-arm delay. |
| Arcs and restored overlap | `animate.js` around `ARCS_WITHOUT_DRAG` (line 61), `dragStep` and the authored move functions. Restore drag one move at a time while reshaping its path. Current bypass list: Talk, Jump, Fidget, SitPresentFood, Heart, HandsOnHips, EvilLaugh, Kachashi, IdolDance, AirGuitar, DramaFinish, HoldOn, FrozenAbsurd, TorchOff, Facepalm, HideFace, Swoon, Flex and Fight:A. |
| Micro-overshoot | `animate.js` currently uses critically damped `follow` and joint settling without overshoot. Add a bounded settle below 5% of effector travel, preserving pinned contacts and calm everyday timing. Do not introduce camera bounce. |
| Velocity continuity | `src/avatars/consume.js` around `poseAvatarConsumption` (line 182), consumption blending in `animate.js`, then the running knee/stop path around line 1346. Recorded eating/drinking failures are approximately 50–73% velocity steps; Vy's running knee remains 57.2% at 2.967 seconds. Re-establish these after beer integration. |
| Remaining contact/impact defects | Stomp needs an explicit foot-impact squash path: the hip-only detector currently reports no impact. HoldOn needs full entry/release jaw clearance around `armTo`, not only its held pose. Vy's KneelHug needs actual toe support through `kneelTuck`/`TUCK`; the existing multi-body check primarily rejects penetration and does not prove Vy's toes touch. |

The exact historical “13 moves” are Talk, Jab, JabL, Kachashi, Phone, FishIdle, IdolDance, AirGuitar, EnkaReach,
RobotDance, ChickenDance, JellyWobble and DramaFinish. Talk now passes every applicable check, leaving twelve from
that historical group with anticipation failures in the saved report.

The historical “13 arcs entries” is also stale as a count: Talk and Jump now pass. HandsOnHips, HoldOn, Kachashi,
Fidget, AirGuitar and EvilLaugh currently retain **15** arc body/check failures in the saved report. Treat the current
generated baseline and the next fresh audit as authoritative, rather than assuming the historical labels are current
counts.

## Tools and required review

For each batch, write the timed everyday/comedy brief first, run a targeted audit, inspect sheets, then run the complete
principles ratchet and relevant contact suites. Important existing checks include `tests/stance-release.test.mjs`,
`tests/story-gestures.test.mjs`, `tests/seated-pose.test.mjs`, `tests/floor-sit.test.mjs`,
`tests/avatar-floor-contact.test.mjs`, `tests/avatar-gait.test.mjs`, `tests/meal-motion.test.mjs`,
`tests/drink-grip.test.mjs`, `tests/fun-poses.test.mjs` and `tests/pair-poses.test.mjs`.

The audit supports focused diagnosis:

```sh
node tools/animation-audit.mjs --moves Laugh,Bow --out output/anim-stage5/anticipation
node tools/animation-audit.mjs
node --test tests/animation-principles.test.mjs
```

Generate the baseline through the audit only after confirming no failures were added and looking at the move's sheets:

```sh
node tools/animation-audit.mjs --write-baseline
```

Never weaken a test or hand-edit the generated baseline or motion data. New bespoke keyed performances should follow
the Blender → exported-motion workflow, using `tools/blender/drink-can.py`, `tools/blender/drink-beer.py` and
`src/avatars/motion.js` as the existing pattern. Procedural curve corrections stay in their authored source files.

There is one evidence-tool gap to resolve before implementation review: `tools/hand-shots.mjs --moves` currently
supplies front/three-quarter sheets only, lacks silhouette output, and handles only Walk among synthetic locomotion/seat
transitions. SitDown, StandUp and Run:loco have their own state drivers in `tools/animation-audit.mjs` around lines
238–245; passing them as generic `--moves` arguments does not reproduce those transitions. Reuse the audit's transition
drivers to add side/silhouette views and accurate SitDown/StandUp/running captures.

Existing useful sheet options are `--wind` (every third frame over the wind-up), `--strip` (eight frames from a chosen
time and interval), `--fixed` (a fixed camera for body height/contact), `--name` and `--set`. After the missing evidence
coverage is supplied, inspect complete unpaused sequences from the gameplay camera on small/large bodies, including
interruption, stance return, prop contacts and seated variants. Stills alone do not establish good motion. Coordinate
the shared browser/render slot with the lead; do not launch simultaneous heavy jobs.

Before publication, rebuild the runtime from the final source and run the owner's mandatory
`node tools/ci-guard.mjs --test-concurrency=2`. Publication still needs the owner's authorization and the coordinator's
release decision. None of these commands was run for this preparation.

## Guidance read and scope held

Read guidance includes the complete `docs/ANIMATION-STANDARD.md`,
`.claude/skills/animation-standard/SKILL.md`, all twelve principle skills under
`docs/animation-principles/skills/11-by-principle-focus/`, and the relevant character/everyday/comedy skills named by
standard section 1. The Office site's `ANIMATION_DIRECTION.md` also applies to performances and their visual review.

The requested Three.js pack is pinned unchanged at `8cbda8bbfeb9b47b4c683bc32edb9bf04e3e16e2`; see
`.agents/skills/THREEJS-GAME-SKILLS.md`. Loaded director, gameplay, debug and QA guidance, including the visual test
harness, release checks and current-run evidence manifest, reinforces narrow ownership, current-revision evidence and
moving-sequence review. Preserve the existing character system, cartoon direction, contact solvers and device budgets.

No opengame audit or new creatures were started. The owner must be asked before the queued opengame audit, which remains
after animation is “truly spotless”. This preparation does not claim animation stage 5 is started or complete.

## Later source review: impact and contact coverage

A read-only review at `489eb48` adds three concrete gaps; it ran no audit, pose, test or renderer. Stomp's foot-only
strike has no impact/compression owner: both current squash detectors watch falling hips, so its saved squash N/A
does not establish compliance. HoldOn's face test measures the held pose after70 frames, not the recorded entry/exit
jaw crossings. It also lacks both a `FISTS` entry and the matching `REACH` fist envelope despite its clutching intent;
decide and validate the real grasp with the swept jaw path, rather than closing the fingers independently. Vy's
KneelHug ankle-only calibration reaches its existing .35rad cap while the recorded toes remain16.6mm high. The
multi-body penetration loop omits Vy and does not require toe contact. Prepare a coupled actual knee/ankle endpoint
fit and real separate knee/toe support checks, preserving lengths, contact/clearance limits and eased transitions.

The same saved03:05 evidence confirms HeelRock anticipation already passes Sverker, CollarTug passes Vy/Sverker,
and Shrug fails only Sverker's timing; preserve those distinctions. Kachashi anticipation/arcs/overlap still fail all
three bodies. Talk has left the historical thirteen-action group, leaving twelve. Current animator/audit hashes
differ from that saved report, so these numbers remain inventory, not a fresh acceptance of integrated source.
