# Everyone walks the gangway · 28 November 2026

The owner saw Thuan board incorrectly and asked that every person walk aboard by the gangway. Scheduled passengers,
shore-based crew and the player must keep the same visible body from shore to deck, with supported feet on every step.
Vehicles retain their separate bow-ramp route. Existing ship residents walk to their cabin doors before going inside.

This is everyday motion: calm, friendly and purposeful. Retain each person's gait, face and secondary movement. The
gangway walk gathers and loses speed over about 0.35 seconds, peaks at 1.1 m/s, turns toward its route, and never fades,
cuts position or walks through the hull. A blocked or unavailable route waits on supported ground. A crossing already
under way holds access open until the walker reaches an end; a person still approaching ashore does not hold a sailing.
An alighter continues through the physical foot to a supported point 0.70 m beyond it before access is released: the
last heel clears the plank too. At Kitano this leaves the .32 m standing envelope clear of the real rail. The endpoint
is actual pier ground, and tests require the physical plank and foot to be crossed before this final shore step.
Player movement responds within 100 ms. The transfer is deliberately quieter than a comedy performance.

Use the actual transformed gangway and deck floors, at both ports, including Kitano's physical pedestrian landing.
All actors share the same crossing implementation. Navigation on shore and stairs aboard remains radius-aware.
Review software-rendered front, three-quarter and side views, a silhouette and the whole shore-to-deck context, including
Thuan, the widest adult and the player. Tests must detect the former hidden shore-to-deck handoffs, unsupported feet,
closed/wrong-berth boarding, departure under a walker and a route that crosses a solid.

The twelve principles apply through the established gait; route timing adds eased starts/stops, a readable approach,
continuous spacing and quiet follow-through. Keep the principles baseline strict. Record actual measured results and
sheet review in the handover after implementation.

## Kitano's physical passenger landing

The new passenger finger is derived from the actual H1 model and berth, not from the bow vehicle landing. In island
coordinates the berth remains `(-74.35, 31)` with its existing yaw. Rested at the existing cargo/ramp level, world
`y = 0.66` (island top `1.22`), the real 4 m gangway's 3 cm top ends at `(-77.6, 22.9478851888)`, at slope
`-0.2293079872` rad. Its new concrete finger is 2.4 m wide, `u = -78.8…-52.8`, `v = 21.747885…24.147885`; a 2.4 m
connector turns into the old jetty at `u = -55.2…-52.8`, `v = 24.147885…28`. Concrete piles carry the slab below the
water. The old south rail has an actual opening there; the new waterside rails leave the gangway opening clear.

One contour draws the new slab, and a joined outer contour supports full-radius feet across its seam with the old
jetty's 7 cm step. The cargo overlap takes the actual highest drawn floor at the sole centre, avoiding the former
7 cm grounding dip at its edge. Concrete slabs butt; their top faces do not overlap. Passenger waiting moves to
`(-75.6, 22.9478851888)` through `AIRPORT_FERRY_PORTS.airport.landing`; the general `AIRPORT_LANDING` cargo/recovery
point stays unchanged. The bow ramp's berth, centreline, width and landing height stay unchanged.

The former Kitano departure began swinging after 16 m astern: its bow would strike the new finger (a sampled hull
point reached `(-75.77, 24.13)` around 103.25 source seconds). It now backs 24 m before the same 180° swing. That
distance comes from the full hull's swept radius plus 1.5 m clearance to the pier; its following 60 m sea turn keeps
40 m of tangent run. The real hull's 0.5 m loft stations, including their connecting edges, clear the entire new
concrete by at least **1.900 m**, sampled every 0.25 source seconds plus every route key, in both directions.

The refined route alone rounded down from the published 22 town minutes to 21. The passage generator now retains
at least the existing `commuter-schedule.js CROSSING_MINUTES` contract, with remaining time assigned to the sea leg;
the timetable is unchanged. Actual visible airport-bound travel remains **317.578 s**; town-bound travel changes from
**399.108 s** to **407.466 s** for the longer backing manoeuvre. The final retimed visible track, measured at 0.05 s
intervals after retaining the published minute, stays at **3 m/s**, **0.12 m/s²** and **1.8°/s** maxima in both directions.

Checks run: the final dedicated pier suite passed **3/3**, including the piles and published 22-minute contract;
strict full-circle triangle support, exact plank contact, open south rail, continuous hull clearance and unchanged
vehicle landing all passed. Existing `ferry-ship`, `ferry-design-book` and `ferry-machinery-design` passed. The airport
test's "moves like a ship" case and ferry-operations test's "visible ferry motion" case both passed again after the
final published-minute correction. `git diff --check` and source/harness syntax checks passed.
No generated assets were edited. Software image review is still pending: `/tmp/review-ferry-gangways.mjs` is a prepared,
syntax-checked actual-game source harness, using the real Thuan, Sverker and Johansson rigs with radius 0.32 on the
actual gangway, and wide/close views of both ports. It has not been run and is not evidence of visual sign-off.

## Production update order and parent frames

A read-only integration review reproduced a ship-parented alighter ending **160.70° from upright**. `attach()` preserved
its quaternion correctly, but later XYZ Euler `.y` steering retained a folded decomposition near a quarter turn. The
shared walker now reads projected world forward and writes an upright world-yaw quaternion relative to its current
parent. The same real moving-swell reproduction finishes at **0°** tilt. Crew duty/master heading and identity handoff
are receiving equivalent narrow fixes; no route, speed or clearance threshold is loosened.

The actual game steps scheduled/crew controllers before `world.update` applies final swell. A fixture that always moved
the run first missed up to **28.066 mm** of floor/root lag. The run now carries registered crossing support after its
final hull and access pose, without advancing the controller or gait twice. A new actual-order regression exercises both
ports and directions, including the ship→shore reparent, and requires exact current support within **1 mm**. The shared
suite passes after these fixes. A completed crossing releases to its normal caller; shore-supported bodies are not carried.

## Foot contact on the passenger gangway

The root follows the actual plank, but the ordinary flat-ground avatar grounding does not follow a slope. A 28 November
measurement on the real Minato gangway (22.17 degrees, current Thuan, 3,600 visible rigid foot/shoe vertices) found soles
6.17 cm beneath the main-plate reference plane (before the raised solid envelope was audited) while standing and up to 8.20 cm beneath it in a walking phase. Root height alone
therefore cannot prove supported feet.

Add optional surface-aware foot contact only when a caller supplies a real moving-floor sampler. This remains everyday,
quiet motion: keep the established gait's phase, asymmetric swing arcs, toe style, breathing, upper-body motion and
0.35-second approach/stop timing. The root and collision capsule stay upright. Supporting shoes settle against the
sampled floor with anatomical two-bone leg bends; swing feet keep their existing lift above that floor. Do not tilt the
whole resident to the plank. Blend changes in surface orientation softly while preventing penetration immediately, and
follow the actual adjacent shore/deck at the foot and head instead of extending an infinite sloping plane beyond them.

The optional contract is `groundSample(worldX, worldZ, worldY) -> {y, normal:[x,y,z]} | null`, with an optional
`groundSample.prepare()` called once per avatar frame. Without it, and while seated, riding or airborne, the existing
animation path stays unchanged. Owners clear it when a transfer finishes or is cancelled.

Measure Thuan and the broad adults Johansson/Sverker over full gait cycles at 60 fps on both real gangways and their
foot/head/deck joins: no shoe penetration, a planted supporting foot, preserved swing clearance, continuous knees and
anatomical reach. Check default flat and seated motion without the sampler against the unchanged animator. Review actual
software-rendered moving sheets before claiming completion.


The drawn gangway is a solid surface, not just that reference plane: its main plate ends at local `y=.03`, while
sixteen unchanged metal cross strips end at `.06`. Pitch also gives the inboard risers an upward world normal; their
small projected wedges must participate in the real vertical support envelope. Shared draw/sampler descriptors and an
independent reader of the actual merged closed solids verify tops, risers, finite widths and swell. No strip or plate
geometry is lowered or removed. The root/capsule continues to use the existing `ferryWalk` movement floor, so it does
not hop onto each strip; only the shoes query the actual solid envelope.

`normal` is the actual contact-face normal. Optional `supportNormal` supplies the broad plank orientation without
asking the whole shoe to stand on a steep small riser. Optional read-only `boundaries()` is read once after `prepare()`
and contains current finite solid edges. Every real rigid shoe vertex and its drawn triangle-edge intersections must
clear those surfaces. Four plate corners alone cannot prove a uniform plane if a raised strip crosses the footprint's
interior. Independent shoe assertions use the merged draw geometry, never the sampler's authored descriptor as an oracle.

Keep the existing 0.30-radian no-flip ceiling and the stricter 0.12-radian everyday adjacent-frame ceiling at 60 fps.
Measure actual hip velocity changes against the unchanged same-body gait and real movement-floor tangent; transferring
a shoe pop into the torso is not accepted. Include the last untouched flat frame before activation, real callback removal
at the shared safe endpoints, shifted gait phases at finite joins, and production seated/riding/sleeping/lying/carried
bypass and re-entry. A cold body initially restored on a plank needs immediate support; a flat approach eases in over
the walk's 0.35 seconds. No sampler means no pose change.

Plate-only posture prototypes remain provisional. If actual-solid measurements still require excessive rear-leg reach,
use terrain-appropriate shorter horizontal steps with the same gait identity, asymmetry and swing style, coordinating
cadence with the animator. Anatomical lengths and the established contact/body/motion bounds stay fixed. Final acceptance
requires actual moving whole-body/foot review with the owner's full Kikkou treatment as well as the strict regressions.

The first actual-solid prototypes also remain rejected. A shoe swept horizontally through a strip during its apparent
stance required a 25.27 mm ankle rise in one frame. Minimum visible sole height is not the gait's contact schedule: the
unchanged gait switches that identity several times, including apparent landings behind the body. Locking those phases
made Thuan's 0.44623 m thigh-and-shin chain require 0.57095 m of reach on the first flat-ground stance. Increasing toe
preparation or moving the same discontinuity into a crouch does not establish proper walking.

Use a stable left/right stance schedule from the authored gait phase, keep real material contact in the sampled support
frame during stance, and place the next foot during its authored free phase. `groundSample.supportFrame(part)` exposes a
read-only prepared world matrix for ship, gangway, ramp and flap; fixed shore contact uses world coordinates. Derive the
shorter physical step from actual leg reach, shoe rolling geometry and reachable hip height. Coordinate its compatible
cadence and production movement limit with the animator and every controller, including manual movement. The original
1.1 m/s request must pass through that production contract; slowing only a test fixture is not a solution. Ordinary
animation without the sampler retains its existing math. Exact step span, pace and standing posture await the measured
three-body plan and actual moving review.

## Manual player boundary review

The independent final review caught two paths outside the menu-driven crossing. First, the old player sampler selection
started only once the root was over the plank, and stopped before the trailing shoe cleared it. `ferryContactSample`
now selects the same cached real-floor sampler throughout the finite landing corridor, including the shared 0.95 m
inboard and 0.70 m shore clearances. It requires a real car-deck/gangway or adjoining shore floor within the unchanged
ordinary step height. The real inside rail bounds the corridor; upper decks, stairs, unrelated pier ground and
closed/hidden access retain their ordinary grounding. This is selection coverage, not a claim that the unfinished shoe
solver or rendered motion is signed off.

Second, the first 5 cm of the plank overlap the lower car deck. Manual feet there correctly selected the lower deck,
but emergency clearance refused a mid-plank start unless its floor id was already `gangway`, then waited forever.
Admission now asks the existing same-point `walk.move` for the actual finite gangway, with the same radius, step and
solid checks. The person takes a real inboard stride to the safe endpoint. Both explicit berth replacement and deferred
clock placement consult the production access guard, so a manual walker receives that clearance before losing a floor.
Only deployed walking parts can request it; a stowed vertical plank cannot mistake an upper-deck position for occupancy.

Focused final source checks: manual selection **14/14**, shared crossing **10/10**, and player **14/14**, all sequential
and green. The player tests retain the previous support/pace/facing/camera assertions and add both-port overlap,
manual clock-jump and stowed-plank regressions. These checks do not replace full-game motion review or the final guard.

The optional shoe overlay also receives private authored walk timing from the normal animator (`surfaceGait`); phase,
speed and step size are observed without changing the ordinary gait. A minimum over drawn shoe vertices changes owner
at geometric cusps, so it cannot safely stand in for the smooth authored landing clock. The standalone geometry audit
reads the same metadata as the production hook.

## All-caller integration boundary, source review only

The later [caller inventory](FERRY-CALLER-INTEGRATION-PREPARATION-2026-11-28.md) maps the actual three shared crossing
factories, separate resident/crew/player shore movers, manual input and deferred retirement gaps. The external
fixed60Hz Thuan prototype has not been integrated into those real callers. Town simulation moves/carries bodies at
fixed ticks, while current avatars animate once per render from damped net displacement; that cannot stand in for
accepted self-distance/native-history rows. A future optional bridge must consume each owned tick exactly once,
exclude passive support carry and preserve ordinary no-hook math. One static straight action cannot accept manual
interruptions, moving supports, other bodies or the whole ferry. No source implementation or new run came from this
inventory. The current first-swing failure and stationary preparation gate remain recorded in the continuation.

The new external stationary preparation v07 subsequently passed its single bounded 42-frame diagnostic: root session
27503, native exit zero in 6.372 seconds, all 313 archived inputs stable including 283 protected older inputs. It
captures the original loaded R shoe before the next native update and keeps that full frame/material fixed
(maximum drift 8.41e−15 m). Initially airborne L lands at tick 21/.35 seconds; readiness follows at tick 23 after two
actual stopped rows. Maximum joint change is .056721 rad under the unchanged .12 limit, and maximum actual hip
velocity-step is .415934 mm under 4.626292 mm. All original guards and additional ordinary/coupled forecast,
zero-repair, finite-sole, full-blend 15-degree and actual readiness checks pass. No moving action or consume follows.
Cold entry C2, the first moving swing, turn/retirement, real fixed-tick caller integration, other bodies/ports and
visual acceptance remain unproved. The initially free L diagnostic's projected support point is not its original
drawn material point; the harness independently preserves and checks the latter. Full saved outputs remain under
`/workspace/johansson-onsen-clearance/stationary-preparation-v07-run-01/`.
