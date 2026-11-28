# Active continuation · 28 November 2026

Read this after `artifacts/game-progress.md`; it supersedes its older in-progress counts. Do not stop the authorized work
at a context turnover. Repository `/workspace/nj22az.github.io/johansson-town`, branch `claude/dreamy-ritchie-cxufpl`,
HEAD **14ac821**. Origin main last verified **056584e**. No local push/publication. Earlier owner's “Push to main” remains
one unused authorization, contingent on genuine completion and `node tools/ci-guard.mjs --test-concurrency=2`.

## Completed warehouse steering

14ac821 commits the complete 1.6 m west / 0.4 m inland warehouse setback, actual collider coverage, doors/delivery/light/
banner, full-width path correction and both initially missed old-town signs with real mounts. Warehouse **7/7** plus
affected architecture/ground/walking/delivery checks pass. Corrected actual-World static desktop+phone cases passed with
zero errors/stable source; root inspected all four corrected views. Raw rejected sign captures and initial TLS failure
are retained alongside the clean TLS-verified live retry and corrected local captures in
`docs/qa/warehouse-setback-2026-11-28/`. The warehouse suite is committed into the guard. Browser CLOSED.

## New explicit owner scope

The owner requested a seagull POV following island flights, fish catches, street walks, roof landings and market theft;
gulls live on Sakura Konbini's roof. Then a nest, **CAD first, then 3D in Blender**. Then entry into Sakura to steal
sandwiches and deplete the real stock, explicitly **physically remove the package from the shelf**. These are approved;
no question/permission needed. They do not authorize the separately queued koi/new creature system or opengame audit.
Gulls keep pixel sprites; nest/food are cartoon props. Decisions in AGENTS.md and
`briefs/SEAGULL-CAMERA-NEST-2026-11-28.md`.

Root owns camera/UI/game, nest CAD/Blender/loader, actual stock/display adapter and doors/shutter/life integration.
`/root/seagull_camera` owns gulls/gull-life/gull-sakura-raid/home/roof extraction/quiet-life/tests. Other active writers:
`/root/beer_preparation` owns drink regions; `/root/onsen_clearance` owns optional foot helper/new pure gait planner/test.
Thread limit prevented spawning/resuming another worker, so root did CAD/Blender personally. Never reset other edits.

## CAD → Blender is real and complete; roof review pending

`art/props/gull-nest/design.json`: 500 × 430 × 95 mm material envelope, cup 260 × 220, floor 25. Original design choices,
not biological measurements. Primary reference for the small grass-lined umineko scrape:
https://www.mlit.go.jp/tagengo-db/R2-00609.html. No copied photo/text/model, eggs or chicks.

`python3 tools/cad/draw-gull-nest.py` generated native FreeCAD 1.0.0 2D editable sketches, real-mm DXF, SVG/PNG and reports.
DXF audit **0**, native file reopened/sketches valid. Root inspected final CAD before any Blender modelling.
Then `blender -b --threads 1 --python-exit-code 1 --python tools/blender/build-gull-nest.py -- --sheet` generated the `.blend`,
three software views and `assets/models/gull-nest.glb`, refusing changed/missing CAD outputs. Root rejected smooth bowls
and inspected final top/side/three-quarter with actual loose fibres and low lining. Final **17,612 triangles / three
meshes / 463,276 bytes**, bounds 0.500 × 0.430 × 0.09493 m, underside 0, GLB SHA
`ecb8b336fc7e4b803717f505b2271d9c74f5965bd6d9b1d6ce19c616d7c9bbdf`.
Blender Workbench software rendering completed despite cache/EGL fallback and optional missing Draco probe. These are
not actual game shader/roof acceptance. Nest tests **2/2** pass. Final editable files are tracked later; backups ignored.

Actual Sakura upper roof is 6.99 m, not shop slab 4.01; parapet cap 7.3425. Shared pure `sakura-roof-layout.js` extraction
matches all seven old upper meshes byte-for-byte against 938149c; raw proof `/workspace/sakura-roof-geometry-preservation.json`.
`gull-home-layout.js` places nest local `[.9,6.99,-7.35]` in actual storefront matrix, default world `[-14.8,6.99,-27.7]`.
Shio approved on front parapet cap for a genuine view above it, other three beside nest; actual full-foot triangle proof
passes. Nest drop remains the interior slab, not Shio's cap. `gull-nest.js` streams the Blender prop on this actual frame.

## Camera source implemented; no browser/input acceptance yet

`src/input/seagull-camera.js`: actual observed position translation, damped eye offset/heading/pitch, zero bank. Own card
hidden only while following; exact previous lens/near/card restored. Hold view, Back to town, Escape; A holds/follows,
B exits; reduced motion starts held. Camera tests **4/4**. Town book button in authored `index.html`; `game.js` parks
player, blocks input, hides first-person hands, shows body and uses observed camera for render/detail/attention/audio/
shadow. Keeps world clock running. `observed` API has stable position/eye/forward/velocity/card and insideShop flag.
Actual keyboard/touch/controller, interruption, panorama/action visibility and desktop/phone review remain required.

## Physical stock source and checked behavior

`commerce/gull-theft.js`: saved monotonically numbered attempts, real takeShopStock at contact only, no player charge/
reward/basket change, one loss journal entry, duplicate/closed/paused/stale-day/customer-race rejection. `restoreSakura`
adds sanitized `gullVisitSerial`/bounded `gullThefts`. No background annual economy extension.

`interiors/stock-unit.js` copies actual body, print, clear wrapper, per-instance flavour UV and tint/world matrix.
`sakura-interior.display.stockUnit(id,slot)` exposes it. Sandwich-only decorative extra facings removed so every visible
package is counted; empty stock is physically empty. Other lines' existing displays are unchanged.

`people/gull-sakura-theft.js` binds actual shop: beginRaid/access/commit/finish. Ticket: claim,id,birdId,slot,day,object,
shopGroup, contactLocal/World Vector3, shelfY, streetMatrix, unitLocalMatrix, committed. Real aisle-facing mesh ray picks
contact; commit requires bill within 4 mm, real last slot still available, then zeros original unit immediately,
refreshes stand-in and saves, mounts exact object for bill.attach preserving world pose. A failed claim retains physical
session/door data until final finish. Don't reintroduce the initially caught failure that deleted access before exit.

`sakuraShop`: streetMounted getter, observe(on), refreshStock(), setGullVisitors(fn). Observer shows actual interior/
lights without making player logically inside. Stand-in keepLive recognizes gullId. Visitors open real inner/outer
leaves; roof-altitude birds excluded. Shutter has occupancy check, held only by inside/crossing visitors. Root moved
quietLife+door traffic to `world.updateLife` exactly once, so background theft continues indoors. Actual shared shop
frame can be reparented for Nils's room; admitted gull follows same frame and waits supported for street mapping to
return before exit. `world.gullDoorTraffic` maps exterior visitor points through saved street matrix.

Root `gull-theft.test.mjs` **5/5** pass including exact three-part geometry/UV/tint transfer, physical source zeroing,
empty shelf, saved depletion, races, real ray-contact refusal and retained exit/private mapping. Last extra-strengthened
aisle-facing triangle assertion was edited afterward and is queued for recheck (do not misreport that new assertion).
Agent raid controller's original stub cases **3/3** pass; new joined real controller+root stock/display fourth case is
written and was about to run. Package is carried and dropped beside nest, not swallowed whole in wrapper.

## Current resources and immediate next actions

No browser/GPU active. Beer owns one CPU slot. Onsen explicitly released its second slot; gull agent currently borrows
it for new real-stock joined raid tests, then base collision suite serially. Root must not start another Node suite until
that exit. Imported-source freeze for beer review-2 is **released**. Reserve sole GPU and freeze all imported writers
explicitly before browser capture, then release after close. Frequent concise user commentary continues.

Gull source is still NOT accepted: full base motion/food/night/roof support pass but full-World envelope catches real
wing contacts near vending/bin; agent fixes actual paths/height-based folds with unchanged collider/limits. Latest base
failure market takeoff grazed bin 5.8 mm. Body bank now follows actual turn; camera horizon stays stable. All new raid
door/chiller/shelf/body geometry plus actual UI/input/stock handoff and full action videos remain needed.

1. Finish joined real stock/raid and base geometry checks, affected Sakura commerce/display/door suites, then source
   desktop/phone actual roof+POV and unpaused actions with real input/return/hold/stock proof. No false whole-game claim
   from native asset stills or adapter stub tests.
2. Continue foot and can blockers below in parallel, consolidate source commits only after acceptance, generate runtime
   officially, mandatory full guard. Current runtime stale: restore **only complete origin/main runtime/** as retained
   prior build input (including `.vite/manifest.json` and source record), KEEP authored index/UI/SW logic, then
   `npm run -s build:runtime`. Never restore main's index over new UI.
3. Then original handover order: isolated Office+nested-Town WIP beer merge first, finish/test/bake/sheets, merge only
   green; Tama sitting/shared perspective/story polish; ask before koi/global animal style ruling; stage5. Ask before
   opengame audit. None of those later steps started. `wip/beer-booth` remains 147baae, unmerged.

## Can blocker current truth

Authored right-only idle can rest + contact-weighted R lip twist: handoff **10/10**, original drink-can **9/9** and original
grip **4/4** passed. Review-2 all 15 cases/row stable/no unresolved; both actual/original caller orders now agree
**+4/−14 against unchanged 1009 baseline**: Vy DrinkCan arcs; Vy Opened anticipation; Johansson ease on both gestures.
No baseline promotion; still blocking. Beer found cached solver still changed retarget at weights=1, fixing to original
full-owned retarget and adding meaningful paired full-weight source independence regression. Latest existing 10/10
passes that source, new equivalence case pending. Then inspect tiny contact authority bias separately. No generated key
edits; any bake must use official Blender tools. Latest pinned comparisons are reusable under
`output/drink-audit-caller-comparison/review-2/`; preserve raw FAILs.

## Ferry foot blocker current truth

All old LP/pitch prototypes rejected: real cleat transfer jumped ankle 25 mm, early toe prep made 55 mm crouch, 70–110 ms
runtime. Native minimum-sole phases are fake stance schedule; old .927 m half-stride cannot be planted with .446 m legs.
Approved optional terrain-only short steps, stable phase/material contacts and compatible actual pace; ordinary
no-sampler gait stays exactly unchanged. New owned `surface-gait-plan.js` virtual native FK matches three actual bodies
to <4.4e-16 m / quaternion angle roundoff 4.21e-8; repository pure planner regression **1/1** passes 240 frames/body.

Helper API configure({nominalStepSize,nominalPhaseRate,legLift,toe,sway,swagger,filterRate:14}); plan({normal,forward})
returns horizontal span, nominal rate, maxHorizontalSpeed, postureDrop, L/R landings. Flat/actual along+cross-slope
intersection, cached, no actual bone mutation. Example native-style D/pace: Thuan .338/.401; Johansson .407/.432;
Sverker .376/.441 at reach ceiling (NOT accepted). Sideways Sverker null; never fall back to uncapped 1.1. Plan placement
midpoint gives real slack where possible. Actual apply still rejected old helper until replacement phase/material solve
is installed; HOLD gameplay activation until reviewed. Onsen drafts replacement externally, root owns animate/callers.

Root must expose private animator plan, optional continuous phase using actual horizontal speed × PI / selected span,
configured nominal shape (ordinary A(actualSpeed) would invalidate template), forced quiet walk even with Shift. Real
shared walker and manual movement must honor plan pace; cannot merely slow test fixture. Manual actual walk3/sprint5.2
needs ~1.3–1.4 m real-pier pace anticipation for .35 s easing, separate from unchanged .70 m physical shore endpoint/
finite contact corridor. `sample.supportFrame(part)` gives read-only prepared ship/gangway/ramp/flap matrices, null shore.
True planted material anchor through native stance; next landing/smooth minimal clearance from actual finite solids in
swing. Preserve all strict sole/edge/length/knee/body/phase/release bounds, real requested-speed stress and final moving/
performance review. No accepted current ferry gait, full guard, final runtime or publication.

## Latest continuation · after the corrected input pass, 28 November 07:22 UTC

This section supersedes stale counts above. Root HEAD remains **14ac821**, dirty authored work preserved; no local push.
Fresh `git fetch origin` found **main 298b027** and work **ef9e80d**, NOT MERGED LOCALLY YET. Remote adds the published
Look viewer (`src/ui/look-viewer.js`, activities/game integration/test), its screenshot, and `briefs/PLAN-ONE-REPO-2026-11-28.md`.
Root read the new handover/section3f: Johansson's shorter-neck experiment `c419467` was reverted at298b027 after four
checks failed. It is queued, not part of the current gull changes. Preserve the new Look viewer when merging; do not
execute the one-repo plan. Before final runtime, retain the **complete latest origin/main runtime/**, not the older056
graph, and keep authored index/UI changes. A local WIP snapshot/normal remote merge is the next integration task; do not
stash/reset live writers or hand-replace the page. No approval is needed for this reversible work-branch integration.

**Corrected actual source input pass GREEN**, desktop1280×800/phone390×844, zero errors/network failures and sourceStable.
All parked player/saved view, ordinary keyboard/pointer, Tab loop, Hold, Escape/touch return, card restore and reduced
motion assertions pass. Production gamepad polling was exercised with explicitly software standard-pad samples: blocked
axes, A hold/follow, B return. Root inspected all five views at both sizes. `docs/qa/seagull-source-2026-11-28/accepted-input/`
contains unchanged report/images/harness/log. Earlier raw FAILs retained: wrong scene lookup, then harness Space activating
focused Return before V (NOT a V guard defect; root corrected the mistaken commentary). No CUA; no browser-complete
directive required. All browser processes CLOSED and GPU free. This pass predates later shelf-pocket safety only; it
does not establish final runtime, full raid moving review, empty-shelf render proof or physical-device performance.

**Physical/route source now GREEN at22 checks** (agent completed; source/tests frozen): raid8, life6, original2 unchanged,
actual root occupancy1, stock5. Logs `/workspace/gull-pocket-raid-r10.log`, `gull-pocket-life-r18.log`,
`gull-pocket-original.log`, `gull-pocket-occupancy-joined.log`, `gull-pocket-stock-joined.log`. All24 stock positions have
actual drawn bird/eye/package-envelope clearance; 14,808 inside/7,416 held frames, real doors/shutter at.65, eye25mm,
max neck reach.18934m with volume retained. Full 60Hz raid max47.54mm travel/.01227rad root/.13787rad wings, unchanged
bounds. Base31,968 samples vs925solids and dawn stagger pass. Powered high wait is bounded8s and requires actual
people-clear pocket; missing flag fails closed. Timeout exits empty on a continuous path and truthful activity text.

Root adapter adds ticket.pickupPocket (actual display.unitApproaches Vector3), pickupRadius.8, access.pickupClear from
actual shop people/Nils, and a clear check at commit. Gull visitor exposes same stable pocket/radius and reserving only
during shelf/peck/retreat. SakuraShop people-only pickupClear excludes its own bird; NPC isOccupied plus root manual
residentBlocked/clear-placement use the same finite gullBlocked reservation, preventing a newcomer entering the working
pocket after initial clearance. Ordinary high flight/roof birds do not block shoppers. Root new occupancy + light + stock
+ strengthened drawn support files pass4/4 (`/workspace/gull-shop-pocket-root-r1.log`). Actual body-frame movementFloor
API is added and verified against the unchanged walk floor while full shoe query retains raised cleats. Helper remains
UNACCEPTED/old; no activation from that sampler API.

Root also fixed held observer lighting: `shop.observe(active,camera.position)` tests the lens in actual local floor
volume/shell ceiling, so a held indoor view remains real/lit after the bird leaves and a held roof view does not light
Sakura merely because the bird enters. New camera focus trap; production audit.step mirrors camera/observer updates;
ferry-exploration override explicitly yields to seagull mode.11 affected root files pass twice; latest r2 log. Six gull/
camera/nest/stock/parent suites plus occupancy are now listed in guard. Complete guard still NOT RUN.

**Current CPU/source coordination:** root just offered FIRST slot to beer for strict11 then retained actual row, with
187-path source freeze (await its explicit active message); onsen SECOND slot. No GPU/browser active. Gull agent finished
and imported sources frozen; use followup_task to wake for further review, not send_message alone. Root may prepare local
git WIP metadata snapshot during beer freeze but must not change imported paths. Remote merge should follow freeze
release (and all writers explicitly held) before final motion capture/build.

**Beer latest:** archived baseline reproduces all15 retained hashes exactly. Isolated lip-owner fix changes double mouth/
lip authority to existing lip/on authority only in rim solve; VyOpened anticipation.588→.474 PASS and ease improves,
all1,140 strict contacts and exact24 paired full-owner poses pass. Proven one-line/comment fix is applied to product.
Three audit tuples remain in archived result: sealed Vy arc and Johansson ease both. Original1009 baseline untouched.
Next strict11 + actual retained row must establish actual product result before official Blender polish. Native sealed
arc~.507 suggests legitimate generator polish may be needed; no key edits yet.

**Foot latest:** external physical phase/material draft (not product) now traverses full Thuan plank/head with real
material anchors, strict actual-solid/length/contact checks. Firstf141 kneeR.120227rad fail came from late peak amplifying
3cm cleat to.307m swing. Causal peak optimization lowered real arc to.048m (native.0328), optimized peak.6719 vsnative.7793.
Second samepath fails releasef704 kneeL.169970rad. Numeric replay pins defect to bend-pole projection: old chosen pole
swivels.14757rad/frame vs correctly transported native pole.013996; old grows.390rad atf706. Agent is fixing only pole
transport from original hip→ankle line, unchanged limits/timing. Head compensation is HEALTHY: atf662 holder−27.03mm,
relative hip+30.26mm cancels to actual world hip+3.23mm (previous+3.20). Do not undo it based on relative offset. Avg
candidate20.84ms/2,235 callbacks per update still needs measured optimization after geometry acceptance. No product
helper/animator/caller pace integration yet; root owns those later hooks and real requested-speed anticipation.

Next: finish beer bounded row; safe local snapshot/remote merge preserving all work; complete real gull shop/movie and
visible stock-removal capture, latest runtime later; continue foot/can defects then original handover order. No WIP beer
merge, Tama sitting/shared perspective, creatures, stage5 or opengame audit started. Ask at explicit creature/audit gates.
