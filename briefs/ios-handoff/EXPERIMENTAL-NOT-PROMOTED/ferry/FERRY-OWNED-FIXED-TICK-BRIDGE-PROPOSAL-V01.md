# Proposed ferry body bridge: one owner, one accepted fixed tick

Source/architecture proposal only, 28 November 2026. No Town source, runtime, test, model, forecast or trial is changed/executed here. Source context: Town HEAD `d7fd611256aebe704f665352b73b060a0f8963e9`; exact inspected files are pinned in `ferry-owned-fixed-tick-bridge-source-pins-v01.json`. The source-only inventory in `briefs/FERRY-CALLER-INTEGRATION-PREPARATION-2026-11-28.md` remains the caller map.

V11's external 181-row pass covers one cold Thuan/static-Minato preparation/first approach and stopped tail. It does not establish a turn, gangway traversal, moving support, release, general interruption, a resident adapter or actual Town clock integration. This proposal defines a narrow integration boundary for those future independently admitted actions. It does not promote the external modules or claim that a new bridge makes unsupported actions valid.

## Decision and scope

Introduce one optional owned-body bridge, keyed by the logical entity and its actual avatar/animator generation. A registered body advances its complete native/physical adapter exactly once for each accepted 1/60-second body tick. Rendering uses that completed pose and face; it never advances the animator a second time. Bodies without a binding retain their existing call order, arguments, speed filters and render-time clocks.

Use the current collision/finite-floor systems. Do not introduce a physics engine, change collision radii, replace pathfinding, extract a general animation framework or start the queued opengame audit. The first implementation should be NEW external source and an integration harness around the actual adapters. Town edits require a later concrete reviewed delta. There is no automatic all-caller opt-in after one body's pass.

## Current source facts that constrain the seam

| Current code | Consequence |
| --- | --- |
| `game.js:2473 advanceTown`, `:2506 simulate` move the world in `SIM_STEP=1/60`. Player support is carried around `islandPlay.tick` and again after final `world.update`. | A net root displacement measured at render is not self locomotion. Final support pose can be newer than the route's earlier sample. |
| `game.js:1938 stepFerryWalk` discards the detailed controller result, then `finishPlayerStep` damps net displacement at 12/s. | Retain a separate owned tick packet before this legacy presentation/camera value loses its provenance. Do not use `playerSpeed` as the owned phase clock. |
| `game.js:1125 updateJohansson` runs after simulation at render cadence; `actors.js:240` calls the native animator even with `visible:false`. | First-person invisibility cannot suppress an owned player's physical body tick. The current player render call must bypass native advancement only for its bound generation. |
| `characters.js:128` moves AI/conversations, calls `models.update`, then separates bodies after animation. `facing.js:79` can later rotate roots. | Skipping only `animator.update` is insufficient: those render writers can invalidate a planted frame after the owned solve. |
| `actors.js:73 updateAvatarActor` derives/damps local-coordinate displacement and uses moving hysteresis, visibility and wall-clock mood state. The adapter also updates props/work hands/springs. | Owned input must have an explicit distance/clock branch; ordinary render speed estimation cannot be repurposed as an exact physical packet. |
| `models.js:20 refresh` disposes/rebuilds the avatar but keeps the actor object via `Object.assign`. Player `setRecipe` similarly replaces avatar/animator. | Bind generation identity, not merely the actor object, resident name or `userData` flag. |
| `game.js:927 ensureJohansson` is lazy; residents are synchronously built by `models.attach`. | Acquire the real body before admission. No surrogate avatar or render-created warm tick may satisfy readiness. |
| `animate.js:1244 update` changes lifecycle/handoff/first-update state even at dt0; it later updates geometry, facial timers and global RNG. | `update(0)` is not a render-only API. Do not use it for owned presentation or add it as a hidden warmup. |

Current Town APIs also lack the external native-snapshot/action capabilities used by V11. A later candidate must add a passive private-state snapshot and explicit surface-plan/action hooks through the real adapters; deriving private filter state from already IK-modified bones is invalid. This prerequisite is separate from the clock bridge and must remain source-reviewed.

## Small interface with explicit identity

Names below are proposed, not installed APIs. One registry in the game owns bindings; it does not move bodies or choose routes. The physical action and existing caller retain their respective responsibilities.

`bind({entity, actorOrPlayerAPI, avatar, animatorIdentity, generation, controllerOwner})` returns an opaque lease only when the actual body exists and its context can be admitted. The lease captures owner token, generation, actual parent/scale, reserved sampler/property identities and the last completed native/physical history. A role flag such as `ferryCrewOwned` is not the physical lease.

The initial supported subset is upright/unit scale, a known quiet native history and a concrete admitted action. Active seated/vehicle/climbing/jump/consume/table-drink/tool/work/identity transitions cannot silently enter this subset. Resolve or finish their existing ownership first; do not cancel them merely to make a physical precondition true. A lazy cold body needs a separately declared initialization/preparation action, including any real warm update; construction itself is not an accepted animation tick.

The lease has a small lifecycle:

`reserved -> preparing -> active -> supported-for-next-action -> retiring -> released`

`blocked` or `unsupported` may retain the lease and real contacts, but does not mean an indefinitely admissible native hold or a generic safe abort. The present V11 family ends after its bounded tail. Continuation/release beyond it needs a concrete admitted next action before its next native tick.

An immutable movement/body packet contains:

- Lease/generation, global fixed-tick ID, consecutive action/body-tick ID and full dt exactly 1/60.
- Exact actual self displacement/distance accumulated by the mover, separately from passive support transport; root before self movement, after self movement and final after carry, heading/parent identity and actual support frames.
- Current reserved sampler, exact plan and admitted action/route revision; original P/D/e/B/A and optional physical turn clock remain action data, not bridge knobs.
- Native state inputs for that tick, including the source state snapshot/quiet-mode contract; explicit movement/support/terminal roles. Preserve the distinction between actual observations and predicted future rows.

`surfaceSpeed=selfDistance/dt` is measured input, not a request. Translation phase uses the already admitted expression and original arithmetic order; passive carry has zero self distance. A supported shuffle/turn can have a separate admitted action clock while translation remains zero. The bridge cannot invent a phase increment from yaw, damped camera speed or elapsed render time.

Do not conflate the legacy `speed` field with surface speed. V11's optional animator branch uses the exact surface plan/speed for movement classification, nominal step filtering and phase; the unowned branch retains its original style/stride/hysteresis math. A resident adapter needs the same explicit owned branch rather than inheriting its 20/s displacement estimate. Any presentation/ordinary-speed value is separately derived exactly as that admitted family specifies and must not override physical phase.

The native/physical consumer returns a receipt only after actual solve and independent contact/history observation: consumed body tick, native time/state, actual drawn contacts/materials, current support identities, and either next-action readiness or a concrete settled-release acknowledgment. The next controller step must see the prior receipt before moving again. A preflight verdict, route arrival or promised future landing is not that receipt.

## One accepted tick, in the existing world order

Add an optional epilogue after the last existing `advanceTown` world/support-carry operation. Preserve every preceding legacy statement and order. With no leases the new branch returns immediately without body construction, native/matrix reads, RNG, wall-clock reads or altered adapter arguments.

1. At the fixed boundary, each participating mover reads the previous actual receipt. It may finish real route planning/admit the next action; it must not move before a required admission succeeds. Pending holds/preparation publish an explicit zero-self-distance row.
2. Existing player/schedule/crew kernels perform their owned movement under that action's contract, retaining accepted subsegments and route/support identity. Reject unexpected replan, collision, heading or basis changes before an unadmitted move. Legacy callers without hooks execute unchanged.
3. Existing final ferry pose/carry runs. Finalize the owned packet from the resulting actual root/support frame, without treating carry as self movement. The bridge must not call sampler `prepare` a second time: the physical consumer remains responsible for its existing once-per-owned-tick preparation/read order.
4. The epilogue validates token/generation, expected tick, full dt, packet/root/support and ownership. It invokes the one owned adapter/native update. That update owns the native clock, face timers/paint and all physical solve/history for this tick. The quiet subset must exclude conflicting post-animator actions; adapter props/springs cannot be run again at render cadence.
5. Store the actual receipt. Only now can pending supported completion/release acknowledgments become visible. The next fixed iteration can plan/step from that real history even when several simulation ticks occur before one render.

A duplicate or stale packet is refused before another native call; a missing packet cannot be filled by an ordinary render update. A zero render-tick frame performs zero owned native updates. Three accepted fixed ticks before one render perform three updates in order, never one update with 3*dt. Internal mover slices/waypoint transitions do not each create a native update; use actual total distance and full tick dt, with the remaining interval represented as the admitted hold/terminal role. The existing scheduled `advanceTransfer(...,0)` boundary must not become another native tick.

Record an attempted-tick latch BEFORE invoking the native adapter, separately from the accepted receipt. An update can throw after advancing private state. That failed partial tick is retained and cannot be retried, converted into an accepted tick or repaired by a render call. Duplicate protection follows the same avatar/animator generation across lease transfers: installing a receiver does not authorize a second native call in the same global tick. It first advances on the next accepted tick. Validate structural lease/generation/dt/history conditions before the mover touches the root, then check actual final root/support conformance at the epilogue. A later conformance failure retains the partial state; no rollback teleport, ordinary fallback or generic safe abort is implied.

This placement uses actual final support geometry, but does not solve moving-support prediction. Initial integration must enforce the admitted static support frame; a later moving-support family must supply its own complete prediction/readmission and transport-aware contact history. Do not reorder the world globally or extrapolate a static action over ship swell. Unexpected carry is an unsupported precondition, not distance to feed into gait.

Do not replay absence/catch-up or `advanceTown(0,true)` as accepted owned 60Hz ticks. Acquisition during fast-forward is unsupported. An active lease needs an explicit admitted pause/end policy before catch-up, room transition or support change; retaining its owner is not a claim that freezing a pose on a moving ship is safe. UI pause must not turn a positive-dt owned tick into a native dt0 tick. Define accepted-body-tick suspension separately from the global town clock, retain reservations and require unchanged admitted support during a static suspended hold.

## Presentation and competing writers

For an owned binding, render consumes the latest completed pose/face texture. Camera visibility/ink and normal renderer matrix propagation may change, but no native timestep, foot solver, gesture, spring, work-hand, prop-portion or root/leg write is run again. This first seam needs no animated render interpolation. Blending a planted pose between frames could break contact; any future interpolation must have separate supported-motion evidence and never feed its display result into physical history.

Add narrow optional ownership checks at the existing call sites, before their old logic:

- `updateJohansson`: retain hands/camera/visibility/shop presentation, but bypass body root/seat/bed/gaze/native mutation for the bound generation. Route any changing gaze/action intent to the next admitted tick. Reusing its last pose is preferable to invoking `johansson.update(0)`.
- `models.update/updateAvatarActor`: skip the full old render adapter only for a bound generation; the epilogue's owned adapter is its sole advancement. Hidden owned bodies continue physical updates until settled release; no hidden-avatar early return silently abandons support.
- `characters.updateAIControls`, conversation staging/root turns and `separateAll`: leave the owned entity's actual root unchanged. It can remain a fixed obstacle to other bodies; collision/replanning decisions belong to the existing mover before admission, not a post-solve nudge. Do not silently remove its collider.
- Render-facing, room/identity writers and `castAI.pose` must likewise not alter an owned root or lower-body/native state after the solve. `castAI.pose` is currently empty; retaining the fence prevents treating that fact as a lifetime ownership guarantee.

No broad face/animator split is proposed. Face/head/cloth updates currently have state/RNG side effects and sometimes geometric interaction with the native update. Run the whole admitted owned update once; render merely displays its result. The current ordinary no-hook path remains unchanged.

Global RNG is a real limit: the animator uses both its captured random callback and direct `Math.random` for facial clocks. Changing an owned body's cadence can change interleaving with other actors. Prove full legacy trace identity when ALL hooks are absent. Do not claim that every unowned actor remains bit-identical while another is owned. Per-body RNG isolation would be a separately reviewed policy change, not part of this bridge or a silent seed reset.

## Every caller retains its route and radius

| Caller | Narrow opt-in seam | Required retained behavior |
| --- | --- | --- |
| Scheduled residents (`schedules.js:138`, `:290`, `:296`) | After real private navigation search yields the candidate route, before the first action step; shared gangway hooks at start/step/end. | Actual scheduled navigation/detours/crowd and its .3 collision checks remain authoritative; this caller explicitly sets gangway radius .32. Freeze/admit the actual selected route; an owned replan needs a new action. Keep queue/reservation and boarding flags until actual release. |
| Crew/master (`ferry-crew-aboard.js`, `shore-walker.js`) | Separate shore route-result seam plus the same shared gangway hook; retain the real body capability from `characters`. | Shore walker uses .18 and 1.15; this caller explicitly sets gangway radius .32. Do not substitute that crossing radius for the shore kernel, or substitute V11's one straight route. Master chair legs, crew deck stairs and shore line hands have their own contexts and are not accepted by this proposal. |
| Menu player (`island/play.js:33`, `ferry-player-walk.js`) | Finish the actual player route BEFORE physical preparation; retain full result in `game.js:1938` instead of discarding it. | Player radius .32, live queue/access/collision and terminal contract. Existing prepare's room/seat/input effects remain separate from physical admission. Downstream deck and reverse/alighting stages need their own admitted actions. |
| Manual player (`game.js:1864/:1916`) | Explicit boundary before manual root integration; never pretend it already uses the menu controller. | Manual PLAYER_RADIUS is .28; free steer/run/jump/replay and 3/5.2 speeds remain legacy when unowned. While owned, input requests a deferred action transition; it cannot run `stepFeet` concurrently. No general manual ferry acceptance follows. |
| Access closing (`play.js:45 clearAccess`) | Explicit clearance request to the current owner before beginning a different controller. | Existing gangway/ramp safety guard remains busy until the actual release acknowledgment. Manual mid-plank bootstrap and bow-ramp route are distinct additional actions; they cannot inherit menu/shore acceptance. No invented emergency teleport or forced sampler deletion. |

The three shared gangway factories all explicitly request .32; .22 is the factory's unused fallback in these callers. They are the smallest common crossing seam, but do not cover the different shore approaches/manual paths. Completion/cancellation semantics must be added through optional hooks, without rewriting the old booleans/results for no-hook callers.

## Settled release before destructive transitions

Keep these as distinct events: geometric route arrival; actual support/landing; admitted stopped-tail readiness; next-owner installation; final settled release. V11 currently reaches only supported readiness for a next action.

An owned `cancel/stop/end` request returns pending while the physical owner remains responsible. It may queue only a concrete admitted stopped return/release or transfer to an already-installed next owner. Cancellation before a supported state must not just clear the callback. If that transition is unsupported, report it explicitly and retain ownership; this proposal does not claim a generic safe mid-flight abort.

After actual release/transfer receipt for the same lease/generation, commit the caller's previously deferred effects exactly once:

- Gangway sampler/property restoration, queue/exclusive-reservation release and legacy done/blocked result.
- Scheduled commuter away/hidden state and boarding-flag removal.
- Crew `parent.attach`, `release`, `yieldToPlayer`, station changes and `actor.last` reset in the new local coordinate frame.
- Player controller stop/input handback; `setRecipe`, `models.refresh`, room/avatar disposal, borrowed-canonical hiding/restoration and identity change.

Preserve world pose through an authorized reparent. If a supported handoff keeps physical contact alive, explicitly transform its history into the new support/parent frame and re-admit; resetting `actor.last` is only a legacy displacement baseline, not physical-history transfer. Restore sampler/userData fields only when their current identity still belongs to this lease; an old retirement must not delete a new owner's values.

Release also needs a native-clock handback rule. Do not release in the epilogue and then let the same render frame call the old adapter with the entire frame dt again. Keep an owned render-suppression latch through that frame. Resume the legacy adapter at a named later boundary with a deliberate actual-source transition and retained native time/filter state; do not reset phase, seed or filters. Exact numerical legacy behavior is promised for bodies that never opted in, not for a body whose clock ownership has intentionally changed. A lease cannot be declared released until that clock handback/settle contract is concrete and reviewable.

## Concrete source preparation and meaningful gates

First prepare a small external registry/adapter source delta with the two real body entry points and explicit no-owner branches. Use a fake scheduler/body capability only to verify protocol errors; it cannot prove motion. Do not immediately alter all Town callers or duplicate the entire game loop in a proof. The next meaningful integration proof should wrap the real adapters and call-order seams in their actual relative order, then add ONE real caller action after its separate physical acceptance.

Required evidence before later promotion:

1. **No-hook identity:** compare original vs optional source on identical render/fixed-dt/input/RNG streams, including no fixed tick, multi-tick render, paused/frozen/free-camera/title and hidden residents. Preserve full numeric outputs/private state and method/RNG order. A matching phase or screenshot alone is insufficient.
2. **Exactly-once owned advancement:** 30/60/120Hz renders and clamped long frames deliver identical accepted 60Hz body packets/history; each packet causes one native call and one sampler preparation. Duplicate/missing/wrong-owner/generation/dt inputs refuse before a new call. No render native call at dt0 or positive dt; internal route dt0 boundaries are not new ticks.
3. **Real body/phase:** same accepted packets through the real player and resident adapters preserve actual private state, surface phase, material contacts and all existing physical limits. Feed synthetic passive carry separately and prove phase uses zero carry distance; this is a bookkeeping test, not moving-support acceptance.
4. **Writer/order conflict:** AI/conversation/separation/facing cannot move an owned root after its solve. Unsupported active prop/seat/jump/work/identity intents cannot enter the quiet family. The actual final support pose is used once, after final world carry.
5. **Lifecycle:** requested hide/reparent/refresh/identity/cancel performs no destructive side effect before actual settled acknowledgment; stale acknowledgments cannot retire a new generation; handoff installs the receiver before releasing the giver. Actual render suppression survives release in the same frame.
6. **Caller contracts:** route searches retain the same actual paths/radii and no-hook outputs. Reject route mutation/replan/live access loss before unadmitted travel; exercise scheduled dt0 transfer start and real player/emergency distinctness. Only individually admitted routes/bodies become enabled.
7. **Physical and visual acceptance:** keep all existing strict bone/joint/quiet/body/sole/native/copy/ownership guards; run the appropriate full guard before any publication. Later real World captures must include complete approach, footshuffle, crossing, supported tail and release at user cameras. The bounded V11 pass and scheduler tests cannot replace those gates.

Actual skill resources read for this proposal: `.agents/skills/threejs-game-director/SKILL.md`, `.agents/skills/threejs-gameplay-systems/SKILL.md` and its `references/physics-engine-selection.md`, plus `docs/ANIMATION-STANDARD.md`. They are applied within the owner's existing Three.js/custom-collision stack and source-only authorization.
