# Johansson World · active work · 28 November 2026

LATEST OWNER STEERING: 'I think the warehouse near the ramp needs to move' / 'It's too close'. This is authorised
building relocation, not cancellation of ferry/drink/handover work. Agent warehouse_ramp_clearance confirmed Minato
Harbour Warehouse src/world/warehouse.js (Kitano has no adjacent warehouse). Root approved full translation west1.6m,
north/inland.4m: centre(−15.2,−41.0), unchanged6.14x8.2m shell. Proposed moving-ramp envelope gap≥1.63m, fixed steel
NW corner gap1.09m; no reclamation/shrink. Agent owns new warehouse-layout and warehouse/banner/delivery/circuit
dependencies, not ferry/pier/animation files. Root specifically requires drawn rib/trim clearance, no standard-width
waiver/collider shrink. Source and tests/brief are being prepared; no test/browser yet, no publication. Needs short
CPU slot after tread tests, then actual source view review before final build/guard.

Continue the owner’s handover, studio/UI work and latest ferry correction. Latest request was to use
<https://github.com/majidmanzarpour/threejs-game-skills>; that is installed and actively applied. Do not stop at that
request or replace the continuing goal. No local work has been published. One later owner “Push to main” remains unused;
publication is held for the reported ferry fault and required verification. The exact publication guard remains
`node tools/ci-guard.mjs --test-concurrency=2`; no complete guard has passed on current changes.

## Repository and published state

Town: `/workspace/nj22az.github.io/johansson-town`, local `claude/dreamy-ritchie-cxufpl`. Office is its actual parent.
HEAD is `938149c` (missing-stroke audit robustness), following `b89d3a1` (fictional engine-maker biography/guide), `609ed7d` (pixel-animal visibility), `5729c8e`
(merge current published source/work notes), and `dcfc333` (requested skills). Many source/test files are dirty or
untracked from coordinated work; never blanket restore or stage everything while agents edit.

Remote main advanced to `056584e` with whole-World Kikkou ink; remote work notes are `1f87f40`, preserved in `5729c8e`.
Its Pages run 46099720756 succeeded. Its Node guard job succeeded, but browser jobs stop at the old exact triangle count;
locally the helper already checks the actual 84864 triangles/2 primitives/3745628 bytes instead of 80376, without relaxing
other checks. Fresh live `056584e` entered gameplay without page errors, served exact `boot-B9lT_gMf.js`, and reported ink
and actual Tama/four gull objects. Object visibility did NOT establish rendered visibility: Kikkou hid their cards.

`pixelSprite` incorrectly tagged its entire picture as an extruded hull outline. Local `609ed7d` removes that tag and
uses material.noInk only for IDs. The focused 7-case regression and all 8 source-scene desktop/mobile OFF/ON pairs pass;
root inspected all 8 strips. Both creatures stay visible with their own pixel contours and no ID rectangle. Complete
unaltered generated proof is in `docs/qa/pixel-ink-visibility-2026-11-28/`; live object-only limits are documented in
`docs/qa/takeover-056584e-2026-11-28/`. Full-World current-runtime confirmation remains pending.

Runtime is still the old retained local graph. Before final generation, restore the current published `origin/main`
runtime graph as cache-retention input, then run `npm run -s build:runtime` from finished sources. Never merge or patch
generated chunks. Re-run runtime package checks and complete guard on the final frozen candidate before any publication.
Specifically restore only the complete published `runtime/` tree (including its .vite manifest/source record), keeping
the authored local index.html/UI and sw.js logic. build-runtime reads that previous manifest, rewrites local entry URLs,
retains its chunks and stamps CSS/SW officially. Restoring published index.html would discard the owner's new UI.

## Constraints and completed foundation

Preserve the warm hand-drawn cartoon UI, approved sailor logo and original CC 0 jingle; fictional brands only; no family
photographs; generated outputs only through their tools; strict animation standard and shrinking principles ratchet.
Ask before koi/new creatures and the queued opengame audit. No new creature or opengame audit has started. Proposed rule
still needs owner confirmation: animals pixel sprites; people, buildings and props cartoon.

Already local: Sakura-only black beer machine and consistent stock/rules; studio logo on title/loading and workshop
plaque; warm menus and full self-hosted fonts; original shared-context jingle; official regenerated office workbooks;
genuinely roomier Studio-measured chair (`ec923d5`, all 12 checks, six Town suites, unchanged anchors/shell/colliders).

Pose repairs pass Fujita 19/19 and fun poses 5/5. Root inspected all required stills/strips and agents inspected complete
moving cycles. Official generated baseline shrinks 1010→1009, only HideFace/Johansson/twins removed, zero additions.
Durable 3.3 MB proof is `docs/qa/pose-repairs-2026-11-28/`; source still awaits consolidated commit because animate.js is
shared with ongoing repairs. Do not overwrite the baseline for failing new drink candidates.

Erik’s real engine-maker references were also found in the guide. `b89d3a1` changes authored cast/crew/articles to
Johansson Marine; official article/catalogue generators update derived files, retaining 23 portraits and rendering none.
Strengthened singular/plural brand suite passes 7/7 while preserving explicit insect meanings. No generated hand edits.

## Ferry core · source ready; final whole-game visual review pending

All passengers/shore crew/player share actual supported gangway transfer, stable queues and exclusive crossing/approach
ownership. The same crew actor walks shore→plank→duty and back; room controllers release normally; ship residents walk
inside via cabin doors. Vehicles keep their bow ramp. Kitano has an actual concrete pedestrian finger/connector/open rail
and piles. Its departure backs 24 m before swinging; full hull clears by≥1.900 m. Advertised 22 minutes and vehicle landing
are unchanged. Physical route timings/geometry checks are in `briefs/FERRY-GANGWAY-2026-11-28.md`.

Independent review closed actual lifecycle defects:160.7° XYZ reparent tipping,28.066 mm support lag when controllers run
before final swell, opposing endpoint stacking, unsafe clock jumps/stowed floors, and player-controlled duplicate crew.
World/local quaternion steering replaces Euler.y accumulation; the run carries registered actual floor support after
its final pose. Root’s game carry also multiplies a world-yaw quaternion. The short actual-game CPU integration probe
passed after real 60 Hz stair and nearest-floor physics fixes; full boot still needs the final-source rerun.

Newly traversed crew corners snapped 90°/frame. Shared `heading-turn.js` now uses quintic turns with flat ends,3 rad/s cap,
.35 s minimum for deliberate turns, exact station settling and moving-target tolerance; genuine work duration begins only
after remaining travel/turn time. Player uses world quaternion and actual-plank handoff from shore planning. Alighters
aim 6 cm onto the real plank beyond its 3 cm lip; explicit floor preference keeps all existing step/radius/solid checks.
Waypoint ownership advances in the same arriving footfall; the shore-clear destination freezes in pier coordinates so
heave cannot make a near-arrived actor chase reversing bearings. A reserved shore boarder gets the real sampler before
contact; start/cancel/completion restore its original callback. An approaching shore person never holds a sailing.

Latest focused source passes: player 11/11 (both ports/directions 10/60 Hz, physical/facing/pace/camera/easing), shared 10/10,
carry 3/3; heading 5/5, crew turns 3/3, crew ownership 20/20, crew tasks 11/11. Scheduled 8/8 and airport pier 3/3 passed before
latest shared easing/entry changes; final guard must re-establish all on one source snapshot.

Life selection had a real dependent bug: its land-only x/z checkpoints could place ferry-parented identities without
height and with local yaw. The conservative `flatGroundLifePose` helper now rejects actual ferry support, using the
existing safe home/land fallback; aboard checkpoints retain prior safe land state. It does not add aboard possession or
a new save format. World heading is projected correctly for parented land actors. Real ferry/life checks pass 8/8.

Prepared actual-game capture tools are `tools/ferry-crew-look.mjs` and `tools/ferry-passenger-look.mjs`, sharing
ferry-look-support. Both are UNRUN. They keep UUID, actual floors/shoes, source identities and unpaused ordinary cameras;
deliberate steps are≤16.667 ms, and software rAF FPS is hardware-invalid. Only explicitly recorded stationary waiting may
be omitted. `/tmp/review-ferry-gangways.mjs` is an unrun posed-context supplement, not motion evidence.

## Foot solver · not accepted

Actual flat shoe grounding clips Minato’s 22.17° plank by 6.17 cm idle/8.20 cm walking. Onsen owns optional
`src/avatars/surface-foot-ground.js` and `tests/ferry-foot-contact.test.mjs`; root owns actual finite sampler/shared
binding and game hook; actors forward the callback. Default absent/seated/airborne paths stay unchanged.

Several candidates passed contact and .12 rad/frame leg tests but FAILED actual body motion. Rejected frame 48 Kitano
Johansson alight moved hips 24.736 mm while holder barely moved; current support-height preparation removes that particular
pop. Other strict tests exposed stance support being stolen by a swing foot, extra toe pitch, scalar-floor frame changes,
residual posture when sampler clears, and heel roll-off from the real 3 cm head lip. No threshold was weakened.

Current unresolved Town Thuan boarding frame 263: stance heel leaves lip, actual gap 20.49→28.70 mm and knee.139998 rad. Higher-only
preview misses roll-down. Read-only reviewers (foot_geometry_review and vending_path_review) agree on a signed actual
heel/toe supporting chord/plane above ALL sole constraints, plus lower/trailing support anticipation; least squares alone
can miss an interior lip. Root proposed reviewing b(theta)=max_i(H_i−Y_i 0−theta*forward_i) as a supporting-plane model,
not an instruction to replace geometry blindly. Tanh clamp still approaches 2×authored landing speed; factor 2 is not a rule.

Active solver contact stays strict−0.1 mm; .12 rad/frame joints, actual body velocity and exact default release checks stay.
Model player world-up and crew ship-parented release separately. Existing submillimetre world-up default deck contact is
reported as baseline, never hidden by reparenting the player fixture. After a first full pass, add shifted gait phases at
finite joins, profile midpoint/joins, then inspect current-ink complete moving sequences and full-game routes.

Failed diagnostic sheets outside repo were inspected, not accepted:
`/workspace/johansson-onsen-clearance/ferry-foot-peak-f26.png` (Kikkou off, diagnostic only), and
`ferry-foot-peak-kitano-johansson-f48.png` (full Kikkou, visible body pop). Frozen-input reports/probes are beside them.

## Generic drink · focused principles green; idle-can boundary still blocking

Beer agent owns consume/animate drinking and narrow generic-only drink-can helper changes. Source strict handoff 7/7 and
original drink-grip 4/4 passed, preserving 15 mm contact, head rest, arm lengths and strengthened wrist bounds. Durable
metrics: max first sip.126 mm; entry 19.046 mm/frame; interrupted release 6.240 mm; keyed-can release 25.381 mm; second vessel
6.734 mm and 0 mm contact; ordinary angular-step change.0334551 rad; no head translation and negligible wrist excess.

The official targeted Drink/SitDrink/SitToast audit initially added 16 failures, which correctly blocked that candidate.
The final frozen product now passes the targeted ratchet with ZERO additions and NINE removals against the unchanged
1009 baseline; the complete strict handoff suite passes 7/7 and original grip suite 4/4 on the same source. Existing
meal-motion 1/1, drink-can 9/9 and main-branch drink-beer 11/11 then passed sequentially in beer’s retained CPU slot.
No baseline has been regenerated. Full audit and complete rendered motion review still remain.

Causal repairs underway: actual visible counter-preparation inside the absolute waist/lip path; hierarchy-aware handoff;
continuous feasible arc before reach clamp; generic pole tracking and nonlinear wrist shaping must advance once per pose,
not 0–3 times per numerical contact pass. Old keyed can/beer defaults stay unchanged. Approved narrow SitToast head return
now uses existing eased inOut with unchanged−.15 amplitude; no unrelated pose work. Independent drink_audit_review sent
source findings, no edits/jobs. See `briefs/DRINK-HANDOFF-2026-11-28.md` and `output/drink-handoff-audit/`.

New causal probe caught an introduced idle-can boundary: all 12 current cases move the wrist 217.862–282.896 mm when
the keyed animation starts. Excluding cans from the new generic waist hold restores arm ownership (0.086–0.128 mm),
but exposes the old post-fitter wrist defect: 1.027–1.464 rad first turns, invalid idle wrists and 71.609–91.974 mm can
movement. Neither candidate is accepted. Reports are `output/drink-handoff-audit-soft-roll/can-idle-{current,excluded}.json`.
Beer is authorised to fix actual displayed idle anatomy and supply the valid same-can under-pose to existing authored
keyed weights, including fade-out/interruption. Preserve keys/events/durations; no second handoff clock or audit changes.

Next: close that boundary, re-run strict contact/anatomy and relevant keyed audits, inspect clean software sheets and
complete moving cycles, then full official audit proving zero additions. Never overwrite baseline to accept regressions.

## Resource coordination and subsequent order

Onsen and beer each retain ONE CPU slot for necessary focused iterations, one process each; other agents are finished or
read-only. They must report exits and keep imported drafts parseable. Root must explicitly reserve sole GPU/browser and
wait for active CPU jobs to finish before rendering. No browser currently running. Chromium requires escalated launch;
normal sandbox crashpad fails. Use /usr/bin/chromium with SwiftShader, no hardware-performance claims.

After first repairs/ferry are genuinely complete: generate runtime, final checks/guard and authorised publication as
appropriate; continue the handover order. `wip/beer-booth`147 baae remains untouched/unmerged. Merge repaired work branch
into an isolated Office+nested-Town worktree first, fix all booth/held/later-sip tests and official bakes, inspect sheets,
then merge only green. Preserve current actual-pose handoff; WIP’s older shallow handoff must not duplicate it.

Then Tama/gull polish: actual-perspective shared lens, articulated folded hind legs, supported roof/pier gulls and story
links. Read-only preparation is available in agent workbooks’ response. Ask before koi and confirm the proposed style
rule. Animation stage 5 preparation is saved in `briefs/ANIMATION-STAGE5-PREPARATION-2026-11-28.md`; its saved 03:05 audit
counts are historical, not a fresh result for concurrent drink edits. No stage 5 implementation/new creature/opengame audit.

Requested Three.js pack is unchanged at `8cbda8bbfeb9b47b4c683bc32edb9bf04e3e16e2` under .agents/skills, MIT preserved;
director, gameplay/physics/game-feel, debug/playbook, QA/visual evidence and graphics/technical-art guidance are in use.
Existing owner scope and strict animation standard take precedence. Keep the goal active across context turnovers.

Latest visual preflight: two standing Thuan/Sverker coffee handoff sheets were rendered and inspected by root/agent,
with actual source skin/props/ink and all four views. Both motion diagnostics pass and sourceStable=true, but the run
exited1 for an unlabelled404 (likely favicon), and its silhouette still included interior lines. Preserve that limitation;
the temporary tool is fixing request logging/favicon and true silhouettes, adding close sip-contact strips and canonical
Johansson/Vy options before a clean complete-motion capture. Browser is closed, source freeze released. Files are under
output/drink-handoff-review/2026-11-28T04-26-02-221Z, not committed. Named shoulders stay attached/cups meet mouths;
these stills are not motion sign-off, creator/seated coverage or a real-input interaction check.

Latest foot update: a real rigid triangle-edge probe found9.138mm penetration at the head lip while every original
mesh vertex cleared. Root sample now exposes cached boundaries(); helper/test are adding true finite boundary/sole-edge
constraints, not relaxing vertex assertions. A bounded supporting-envelope prototype is currently running with frozen
hashes; it preserves rocker on uniform support and resamples actual rotated geometry. No foot candidate is accepted yet.

The latest sole-envelope and heel-pivot candidates still fail the unchanged .12 rad/frame knee bound. Measured minimum
sole lift has geometry-switch cusps, so it must not be treated as a smooth authored phase. Onsen is correcting landing
overlap and may use the animator's real gait timing if needed. `foot_geometry_review` owns capture tools only to add
independent actual edge/lip checks and request-error URLs; `ferry_final_review` is doing read-only implementation review.
No additional CPU slot or browser was started for either review.

Manual review fixes are now integrated and focused green: selector 14/14, shared 10/10, player 14/14 sequentially.
game.js uses ferryContactSample throughout the actual finite .95m inboard/.70m shore corridor, excluding upper/stair
floors and closed/hidden access. The new selection suite is in the guard. Existing same-point walk.move validates
tiny lower-car-deck/plank overlap admission. parkAt/deferred clock placement now consult production accessGuard,
which only clears deployed surfaces. Actual overlap, manual clock-jump and stowed vertical plank regressions pass.
These supplement the earlier player11 result; no rendered or complete guard claim. Root supplied private authored
surfaceGait metadata to the foot hook and its independent standalone audit; ordinary gait math remains unchanged.

Full-World source preflight completed with both product writers frozen and no CPU jobs: desktop1280x800/mobile390x844,
zero recorded errors and stable source. Actual hidden/restored/hidden animal-card pairs have identical backgrounds;
Tama contributes11385/12908 changed pixels and gulls290/266. Root inspected both titles/ordinary cameras/all4animal views.
Warm UI/logos/font fit both sizes. Preserve unaltered proof and caveats in docs/qa/world-source-preflight-2026-11-28/.
This is frozen source presence evidence, not unpaused gameplay, final runtime, animal pose/lens polish or ferry/drink
signoff. Initial frozen HUD has pre-first-update16:42 text while actual minutes are08:00; posed Tama is partly occluded.
Raw renderer counters accumulate across audit draws; do not claim per-frame budgets or hardware FPS from them.
Browser is CLOSED and GPU released; beer and onsen again each own one CPU slot. Root added G.toe/sway/swagger/filterRate14
to private surfaceGait metadata after the preflight, then froze its own product edits. Native gait math remains unchanged.

Latest blockers after that preflight: beer's expanded9test suite was8/9; whole fitted idle→keyed→fadeout→expiry passed
all12named/posture/gesture cases (can27.406mm/frame, source wrist.099mm, lip0mm), but interruption/re-entry still exposed
trial-pole mutation/null-space elbow twist. Beer is limiting independent-candidate solving to that cached can owner.
An independent review confirmed audit recordMove omits actors.js's real gated right held-prop fitter. Beer is preparing
a sequential4-way old/current × original/real-caller comparison against the unchanged1009baseline, no rebasing. Audit
reviewer owns only missing-stroke anticipation crash→explicitFAIL plus synthetic regression; syntax only until slot.

Foot native14/s filtered phase removed its fictitious contact-root switch, but a late vertical blend still failed f40.
A fresh terrain-relative clearance comparison removed that blend but f39 still knee.13010rad and unnecessary~70mm crouch:
support-envelope optimization was adding18–24° at a smooth shore/plank fold. Onsen is reserving that roll-transfer
proposal for actual finite height discontinuities, retaining ordinary slope fitting at a continuous fold and enforcing
all real vertex/triangle-edge contact constraints. No foot candidate accepted, no bounds changed. Production bypass reset
is installed; lifecycle/first-activation/shifted-phase/manual-speed checks remain required after firstfullpass.

Audit robustness is now committed938149c: a significant one-frame action with no resolvable stroke is an explicitFAIL
with metrics, never an exception/pass/n/a. New focused regression passes on all3real audit bodies. Thresholds, exclusions
and baseline unchanged. Beer owns future recorder finalizer/imports; reviewer is finished and returned its short slot.

New confirmed physical source gap takes priority over further plate-only tuning: actual gangway has16 metal cross-cleats,
top.06 over plate top.03, but FERRY_FLOORS/sample/outline saw only.03. Builder semantics confirm real3cm raised geometry.
Never hide/lower/remove it to pass. foot_geometry_review now owns ferry-model immutable shared draw/sampler descriptors,
ferry-ground-sample actual finite raised supports/boundaries, and NEW ferry-drawn-surface mesh/raycast regression. No
movement floor changes. Sampler keeps floor:'gangway' and adds surfaceId/feature metadata. Onsen owns helper/test changes:
invalidate four-corner fastpath for interior raised features; separate capsule motion (ferryWalk/shore) from actual shoe
support; derive independent drawn-mesh bounds. Plate-only posture tuning stopped at provisional119mm dip diagnostic.
After real surfaces, a narrow slope-driven shorter stride is authorised if needed to avoid impossible flat-floor rear-foot
reach; preserve phase/gait identity, actual lengths and strict contact/motion bounds. Coordinate any animator changes.

Warehouse setback is now implemented and statically inspected: complete building to(-15.2,-41.0), doors/labels/banner/
light/delivery move coherently; full-width coastal path turns inland earlier; collider coverage strengthened. Actual H1
ramp sweep1.609m from footing and fixed landing envelope1.102m. Warehouse6/6 and affected interior/delivery/walking/
architecture/ground suites pass; warehouse joins guard. Raw reports+PNGs+harnesses in docs/qa/warehouse-setback-2026-11-28/.
First report retains live-before TLS failure, local desktop/mobile passed; separate TLS-verified outside-bridge retry
passes live-before expected published boot. Root inspected matching overviews and local ramp-level/apron/phone. Frozen
static placement only, not unpaused walking/release/hardware acceptance. Browser CLOSED, two CPU slots released to beer/
onsen. Root applied sampler-only early lying/plank tilt cleanup before standing contact; CarriedPlank bypasses helper.
Onsen owns focused lifecycle+actual solid gait checks; foot_geometry_review owns capture tools' independent actual solid
reader and movement-vs-shoe assertion correction (no CPU/browser). Ferry reviewer doing read-only warehouse review.

Actual raised support sampler passes19/19 independent mesh/raycast checks, all56ferry mesh buffers exactly unchanged;
selector14/14/shared10/10/carry3/3 passed sequentially. New drawn suite in guard. Foot helper still NOT accepted. Beer
reentry8/9stillblocking; current real-fitter audit comparison exposes8inherited tuples, not permitted to rebase baseline.
No current complete guard, final runtime, WIP beer merge, Tama/gullpolish, stage5 or publication. Earlier auth unused.

Warehouse independent review caught2missed ACTIVE old-town signs at old x/z; fascia floats visibly in ramp-level view.
Candidate rejected, QA README corrected, oldraws retained. Warehouse author fixing both from sharedlayout + full-World
sign regression. Fresh local desktop/mobile GPU views needed after focused test slot. Onsen lifecycle3/3GREEN includes
all5bypasses seated/riding/sleeping/lying/CarriedPlank; firstfullactualsolidgait running. Root asked reportexit before
nextlongiteration to allow shortwarehouseCPU+GPU window. No publication.

## Newest active continuation

Read [continuation-2026-11-28-gulls.md](continuation-2026-11-28-gulls.md) next. It supersedes the old unfinished warehouse,
can and foot counts above and records the owner's new gull POV, Sakura home, CAD-first/Blender nest and real physical
sandwich-stock theft scope, current source ownership/resources and exact remaining checks. Work remains active.
