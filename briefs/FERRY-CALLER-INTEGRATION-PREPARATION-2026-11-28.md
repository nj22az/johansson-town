# Ferry caller inventory — current Town source, 2026-11-28

Read-only bounded inventory; no imports, replay, simulation, product/source changes or motion acceptance. Root's frozen stationary diagnostic review takes priority when available. Paths below are relative to `/workspace/nj22az.github.io/johansson-town/`.

## Actual call graph

There are three current `createGangwayWalker()` factories: scheduled residents in `src/people/schedules.js:94`, crew in `src/people/ferry-crew-aboard.js:66`, and menu/emergency player transfer in `src/island/play.js:33`. Manual player walking does not enter any of them. `src/people/commuter-schedule.js` is timetable/residency policy, not a mover.

| Caller | Real route / ownership path | Current completion / gap |
|---|---|---|
| Scheduled residents | `schedules.js` residentPlan → private `move()` → ferry queue/foot → `beginTransfer()` → `advanceTransfer()` / shared gangway | Immediate gangway completion clears flags; boarding then hides the commuter. No settle/retire acknowledgment. |
| Crew / master | `ferry-crew-aboard.js` `board()` → `planApproach()` → queue then foot → `gangway.start/step`; master delegates shore legs to `master-commute.js` | Completion reparents aboard / `release()` ashore immediately; player identity takeover cancels immediately. |
| Menu player | `play.js` ferry/goAshore → `createPlayerFerryWalk.begin()` → shore path → queue/access → gangway → onward deck path | Existing prepare is UI/input preparation; no body admission. `stop()` and transfer cancel retire immediately. |
| Manual player | `game.js` `updatePlayer()` / `stepFeet()` / collision floor movement | Bypasses route queue/preparation/transfer ownership; free steering/running/jumping need their own later physical policy. |

## Shared access and gangway (`src/people/ferry-gangway.js`)

- `access():41` updates live finite ferry floors and exposes world foot/head/entry/deck/shore points. Points change with support pose; this is not one immutable world path. Final outgoing shore point is retained after crossing the foot (`:129/:161`).
- `waitingPoint():81` allocates stable queue slots; `available():74` reserves the short queue-to-foot approach only after arrival near the queue. `readyApproach():61` installs a finite sampler with previous-property ownership recorded.
- `start():91` checks actual endpoint/mid-plank support, open berth and exclusivity, takes the reservation, stores current support-local position and installs the sampler. `step():113` carries support first, slices at most1/60, turns before translating, uses the finite movement kernel, and walks foot/head/deck or entry/foot/shore. The last segment brakes over.35s; intermediate corners can hold/turn.
- `step()` currently reports speed as moved/used for continuing rows (`:165`) and moved/full dt on completion (`:126/:160`); no explicit `selfDistance` or action/native phase packet is returned. Preserve this legacy result when no optional hook is present; a physical bridge needs actual self displacement separately from support carry and actual full update dt.
- `cancel():55` immediately restores its sampler only by property identity, drops queue/reservation/crossing state and deletes the walk. Both arrival paths call it before returning done. There is no release/settled/deferred-complete contract.
- `carryGangwayWalkers():30`, called after final ferry pose in `src/world/ferry.js:271`, updates support transport without another route/gait step. Future phase must not count this passive transport as self movement. Moving support remains outside the current static prototype.

## Scheduled residents

- `commuter-schedule.js:23/34/44/81/101` defines immutable shifts, profile overrides, weather departure, active/town/away/arriving/departing states. Yard, Kitahama and lives-at-work rules mean the legacy roster is not the actual list of daily ferry boarders. `residentPlan()` / `commuterMode()` in schedules/social decide actual use.
- Actual movement lives in `schedules.js:138` `move()`: private cached navigation path (`:173`), detours/replanning, crowd sidesteps, heading gating and accelerated route speed. These can change the retained path; a physical action must explicitly freeze/admit an actual candidate or invalidate on replan. Queue approach uses1.1 pace and stand-stop radius (`:442`); it does not use `createShoreWalker()`.
- Queue ownership is separate (`queued`, `queueTargets`, `leaveQueue():283`). `:385–396` chooses waiting point versus reserved foot, changes route key, cancels when access closes. Only front departure/held-away commuter can `beginTransfer()` (`:455`). The street stride is already consumed; it calls transfer with dt0 and leaves real crossing movement for the next frame (`:456–457`). Do not double-consume this boundary.
- `beginTransfer():290` releases activity and sets `boarding/usingTownObject/ferryGangwayOwned`; `advanceTransfer():296` clears them immediately on done. Boarders become hidden/away (`:301–303`); alighters become visible/continuous walkers (`:305`). Hidden arrival bootstrap places the body at supported deck before alighting (`:365–374`); that existing visibility/bootstrap policy is separate from visible locomotion acceptance.
- `:325–342` yields to crew or player ownership and immediately cancels an active transfer/queue. Future deferred cancellation must propagate through these branches before another controller moves the body.

## Crew and shore legs

- `ferry-crew-aboard.js:63/66` shares actual town bodies when available. `claim():103` makes schedules yield via `ferryCrewOwned`; `board():131` waits for room exit, checks town access, retains home parent and plans queue. `transfer():236` walks queue→foot, reserves one approach, then crossing. `:265` reparents with world pose preserved and resets actor.last; alighting `release():152` restores home ownership or starts master's return.
- `yieldToPlayer():79` immediately cancels/hides the canonical crew body; `resumeFromPlayer():90` conditionally restarts from live supported access, otherwise keeps it hidden. These need an explicit future deferred handoff policy, not ignored cancel=false.
- Aboard route/exit/stair movement is separately `stepCrewRoute()` (`:284`); `to-exit` starts alighting only on actual deck arrival (`:289`). Lives-aboard/bootstrap station placement is not a gangway crossing.
- `createShoreWalker()` (`shore-walker.js:21`) serves ordinary crew, shore line hands and master commute. `plan():46` incrementally finds a collision route; `step():53` retains found points (`:58`), then moves at fixed1.15 with dt capped.5, radius.18 and immediate facing (`:67`), returning only arrival boolean. This is a distinct kernel from scheduled residents and player radius.32; don't substitute prototype geometry/radius silently.
- `master-commute.js:23–39` walks chair↔gangway and a final chair settling leg; `ferry-shore-crew.js` also uses the shore walker for line-work/home/return paths. Shore hands do not themselves cross via this path, but the shared mover should keep exact no-hook behavior.

## Player menu, emergency clearing and manual control

- `play.js:98–103` menu boarding rechecks live access and begins the shared player controller; `goAshore():39` alights. `game.js:883` existing `prepareFerryWalk()` leaves a room/stands/resets input; preserve those effects separately from a later physical readiness gate.
- Actual player controller path is `src/island/ferry-player-walk.js`, not `src/world/`. `begin():61` currently calls prepare before `shoreRoute()` has completed. `step():114–117` retains the found path. Board order is queue→reservation→gangway→deck; reverse for alighting. Only `next==='done'` brakes (`:157`); queue is currently a cap-to-hold stop. `stop():29` immediately cancels transfer and forgets state.
- `play.js:45` `clearAccess()` waits for existing crossing/approach access, or turns a manual occupant already on the plank into controlled gangway clearance. Bow-ramp clearance uses a separate `walk` route. This must not be mistaken for every manual entry having passed through menu admission.
- `game.js:1864/1916` manual `updatePlayer()/stepFeet()` uses real ferry collision/floor checks (`collides():1784`) but bypasses route preparation, queue and crossing owner. Speeds3/5.2m/s, steering/running/jumping and boarding by foot are distinct future acceptance cases.

## Clock and animator boundary — common integration gap

- `game.js` fixed simulation moves/carries the player and NPCs in `advanceTown():2480` (`SIM_STEP=1/60`). Order is island tick → support carry/player movement → schedules (`castAI.update`) → crew update → world/final ferry pose/carry. Support motion can occur after route motion.
- Visible body animation currently happens once per render frame: `updateJohansson():1143` and `characters.update(frameDt)` in loop`:2964`. Player gets smoothed net `playerSpeed` from `finishPlayerStep():1947`; `stepFerryWalk():1938` discards detailed travel. Actor `updateAvatarActor()` (`src/avatars/actors.js:75–81`) similarly measures entity displacement, damps speed and applies moving hysteresis; reparenting code copies actor.last to avoid false relocation.
- `actors.js:121` forwards speed, floor and sampler but no owned `surfacePlan/selfDistance/action row`. `animate.js:1379–1382` advances gait from that supplied speed/stride/dt. Render dt, damped net displacement and passive support carry cannot stand in for an exact accepted fixed-tick self-distance/native schedule. This must be solved explicitly for every opted-in body; the prototype actor wrapper alone is not runtime integration.

## Smallest future optional seams (not implementation authorization)

1. Add one optional body locomotion capability/owner bridge at the real avatar adapter, carrying actual self-distance/full dt, exact accepted tick/pose packet and deferred release/settled acknowledgments. Leave all current speed/phase expressions and adapter arguments byte-equivalent on no-hook paths. Reconcile fixed simulation versus render animation consumption first; never run native animation twice for one tick.
2. Use optional shared gangway hooks for readiness/pace/physical turn/actual travel/release/settle/complete, covering all three factory callers. Keep access reservation and finite movement authoritative. This alone does not cover shore approaches.
3. Add narrow optional route-admission/retained-route seams separately after scheduled navigation, shore-walker search and player shoreRoute finish. Preserve each existing kernel/radius/replan behavior without hooks. Crew master/return and scheduled queue cancellation must honor deferred body ownership.
4. Treat manual `stepFeet` and emergency ramp clearance as explicit additional paths. They cannot inherit acceptance from one straight, quiet, fixed60Hz Thuan action. General interruption/re-entry/moving supports and all other bodies/ports remain open.

This inventory records current source behavior only; it does not declare the pending stationary baseline, any new ordinary action, full ferry integration or publication accepted.
