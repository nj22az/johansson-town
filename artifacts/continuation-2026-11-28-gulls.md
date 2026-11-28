# Active continuation · 28 November 2026

Read this after `artifacts/game-progress.md`; it supersedes its older in-progress counts. Do not stop the authorized work
at a context turnover. Repository `/workspace/nj22az.github.io/johansson-town`, branch `claude/dreamy-ritchie-cxufpl`,
latest local history is available with `git log -1`; origin main was last verified at **298b027**. No local push or
publication. The owner's earlier “Push to main” applied to the earlier scope; the later takeover/publication hold
requires another owner instruction before publishing these changes. Always run
`node tools/ci-guard.mjs --test-concurrency=2` before publication. The sections below preserve chronological history;
the newest timestamped continuation at the end controls current status and next steps.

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

## Integration completed · latest active state, 28 November

Current root HEAD **1f86341** on work branch. **5bb7e1b** is an explicit unpublished WIP checkpoint of all authored work,
CAD/model/review evidence and still-unaccepted foot/can candidates. **a0c065a** merges **ef9e80d** (which contains live
main298b027) into it; both source features and both pause guards are preserved. Generated conflict resolution: keep
authored own index/SW logic, reset ONLY runtime index to complete origin/main tree, restore it, then official
`npm run -s build:runtime`. No generated JSON/chunk was hand-edited. Build passes; new boot **boot-DEpyioKX.js**, 61 kept
JS files including published retention input. Runtime package/Look viewer/camera/actual stock/occupancy pass5files,
`/workspace/look-viewer-merge-verified-r2.log`; first focused Look/camera/occupancy3files also pass. Generated TownPapers
service-work-log text refreshed Kenji→canonical Chin (Sverker retained), already in built hash; follow-up **1f86341**
commits that official output + note. Working tree is clean except untracked raw drink audit/review output directories.
Current runtime is a real matching integration build, NOT final publication. Restore latest complete origin/main runtime
again before eventual final build after more source fixes, to retain the actually live graph, not this WIP graph.

Merge-source conflicts combined both sides; added Look-viewer exclusion to seagull entry/controls and seagull exclusion
to lookAt. All ferry, stock/camera and root lifecycle changes preserved. AGENTS unchanged upstream. The new one-repo
document was read: it is only a plan with owner decisions pending; do not execute it. Shorter-neck experiment stays
reverted. No push/main mutation/complete guard.

**Beer production review4 now complete:** strict11/11 PASS, actual retained audit **+3/−14**, original1009 baseline
unchanged, all15 recordings complete/stable/no unresolved. Same189 source/test/baseline +4external hashes stable across
strict→audit. VyOpened anticipation really passes. Remaining sealedVy arc + Johansson ease both. Full-owner24pairs
remain exact. Agent released first slot/freeze, now offered FIRST CPU for an archived-only next causal left-pocket/
rim variant while keeping product imports held for upcoming gull movie. It will report its actual session.

**Foot external samepath progress:** pole transport correction removes release quaternion jumps; retained real-floor
vertical grounding at owned blend0 removes.7576mm deck penetration without changing callback-free/default animation.
Latest full Thuan path passes all drawn contacts, lengths, both.12/.30 joints, anatomy and180frames of default release,
but aggregate actual body velocity-step is7.427mm/frame atf77 vs unchanged4.626mm bound. External diagnosis/fix is next;
do not call it accepted or activate product helper. Root offered SECOND CPU for precise f77 native-vs-candidate/world
floor-owner diagnosis. Avoid changing healthy head compensation based on relative offsets. Performance~20ms/2kqueries
still needs measured improvement after geometry/body acceptance. Product surface helper remains the old WIP version.

**Gull upcoming runtime movie:** completed worker was woken with followup_task (works) to prepare only external
`/workspace/gull-raid-runtime-look.mjs` + protocol, NO execution/product edits yet. It must verify explicit
GULL_CAPTURE_EXPECT_HEAD (use1f86341/current chosen frozen head), runtime/current-source match, source/asset/network
identities; real seagull book entry, actual complete raid/door/stock24→23/source-slot-zero/held3part/roofdrop/return,
unchanged player/yen/bag. Explicit fixture may set elapsed to street-walk end and fill24once; actor/controller/adapter
then remain real. Separate deterministic stepped pictures, short genuinely natural/unpaused peck/retreat video and
explicit outside/silhouette pose; do not claim hardwareFPS/full unpaused278s route from forced stills. Root will reserve
sole GPU, freeze all writers/jobs, run and inspect; include phone pickup still when practical. Accepted-input source
evidence is pre-pocket/pre-merge and remains clearly scoped. All22 source gull/occupancy/stock checks are green.

Current no GPU/browser; root may update non-imported docs. Product imports are held for movie while agents may do
coordinated external archived probes in two slots. Do not silently end/abandon original ordered task at compaction.

## 08:18 UTC continuation · movie setup and real clock handoff

Movie r1 at `/workspace/johansson-checks/gull-raid-runtime-2026-11-28T08-04-26-496Z` failed before local page: Playwright
ffmpeg1011 missing. Installed the official encoder only into `/workspace/.playwright-cache` (project Playwright1.61 CLI).
Use `PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright-cache` for recording. System `/usr/bin/ffmpeg` remains the excerpt
tool. No system dependency change or certificate bypass. Root applied cloud-environment-runtime skill for setup.

Movie r2 at `/workspace/johansson-checks/gull-raid-runtime-2026-11-28T08-11-01-068Z` reached actual compiled gameplay,
nest and shop with zero product errors, then honestly FAILED its single fixture admission. Actual gull update was called
once with zero effective delta: `renderTitle` advances the same world with `titleElapsed`, but gameplay `elapsed` begins0
and gulls' previousTime uses Math.max. This can freeze a bird until the new clock catches up. Do not hide it with a
warmup/retry. Gull owner is repairing explicit backwards-clock epoch handoff: regression itself must not advance/seek,
next positive step must advance normally; preserve ordinary duplicate-time constraints and add regression coverage.

The same r2 harness wrongly treated same-origin `blob:http:` generated URLs as physical source files, causing assetStable
false; preserve raw report. Fix protocol filtering and log generated blobs separately. Its excerpt finalizer also assumed
`entry.natural` was an object when it was still the config boolean after early failure. Gull owner will fix those external
harness defects, no corrective controller/adapter/pose override. Binding review found the peck's neutral0.6s hold is not
opposite anticipation; genuine small preparation/curved head action is now being repaired against unchanged all24-slot
drawn geometry checks. FIRST CPU to gull focused repairs/tests, no GPU.

Independent **published main298b027 live retry PASS** outside sandbox network bridge with default TLS enabled:
`/workspace/check-johansson-live-298b027.mjs`, log `/workspace/check-johansson-live-298b027-r1.log`, raw report/photos
`/workspace/johansson-checks/live-298b027-2026-11-28T08-14-46-509Z`. Exact boot-BCHZBtF8.js, actual Start/gameplay,
zero page/request/HTTP/console errors. Metadata has Tama on east quay and4 visible card flags. Root inspected photos:
Tama is occluded by counter/person and overview gulls are not discernible, so **these photos are NOT visual animal
acceptance**. Local609 parent-frame fix remains pending actual rebuilt feature view. Both sandbox live failures remain
retained with ERR_CERT_AUTHORITY_INVALID; never disable certificate checking. GPU is free after live retry.

Root reviewed `/workspace/johansson-onsen-clearance/animate-stopped-plan-proposal.patch` and approved EXTERNAL proof
only (product animator/helper still unchanged): valid explicit plan metadata, continuous signed PI*actualspeed/span capped
nominal rate, configured size, forced prepared walking; no-plan original expressions preserved. Onsen SECOND CPU now
running external actual shared-walker stopped/settle proof session4578,216 imported source hashes. Explicit supported-foot
admission is only a stopped/settle subset, not full shore-approach acceptance; original nominal stress failure stays.
Monotonic route owner survives coordinate-walker done, then release()/settled before callback clear and180 exact default
frames. Real running/manual/all-bodies/ports proof, production integration and performance remain pending.

Beer remains process/product frozen until CPU released. Latest no-bias archived evidence is only a hypothesis: both
Johansson final wrist discontinuities at raw8.55 between native8.533333 hold and8.566667 release, lip owner0.868796;
native delta has not yet been measured. No bake/baseline promotion. Current product remains production review4 lip-owner
only, strict11 PASS and audit+3/-14. Raw no-terminal-nudge+3/-15 remains diagnostic only.

Current imported source writers: gull owner only. Root must wait for repaired source/tests, then freeze all writers and
heavy CPU jobs, restore the complete live origin/main runtime graph and run official build again, commit chosen WIP
head, then rerun the real movie with matching expected head. No root push/main publication/full guard yet.

## 08:39 UTC continuation · proofs and remaining source repairs

Root curated the independent live-load report, unchanged harness and three inspected images into
`docs/qa/live-298b027-2026-11-28/`; its README explicitly says animals are not visually accepted from occluded/overview
photos. CI read-only report/metadata/exact-count proof are now in `docs/qa/ci-298b027-2026-11-28/`. The full five logs and
four verified ZIPs remain outside repo at `/workspace/ci-triage-298b027/`. Main guard job passed1,046/0fail, but four browser
jobs stopped at stale80,376 vs actual84,864; exact correction already in branch. Later four real WebKit profiles remain
unrun. These docs are untracked pending the next chosen local checkpoint, not publication.

**Gull source writer still active, FIRST CPU; no GPU.** The epoch fix now stores a regressed timestamp without advancing
and keeps accumulated motionTime for wings/breath, avoiding a wing phase pop. Life8/8 green:
`/workspace/gull-epoch-repair-life-r19.log`, includes title-high→game0→first positive tick/repeated timestamp tests.
Sakura peck repair r1 failed a real56% counter ratio; r2 fixes actual timing and passes raid8/8,
`/workspace/gull-peck-repair-r2.log`. All48 actual head/bill anticipation cases:17.1–21.1mm depth,39.3–46.4% duration;
applicable published comedy arcs32.8–33.4%;24slots18,672 geometry frames/9,336 held package frames, unchanged limits.
Raw short-stroke recovery then measured50.7% even though the published10cm audit rightly says N/A. Agent is fixing
independent head/bill lateral amplitudes (via small actual yaw + headSide) instead of accepting the overcurve. Original
physical/audit thresholds unchanged; all source results need final rerun after new fish changes.

Root found the base market-peck and swallow also lacked immediate eye/counter timing; a peer confirmed. New pre-fix
fish regression report `/workspace/gull-fish-contact-before-repair.log` genuinely fails2/2: loose tail already enters
auction floor6.19mm; sea pickup rotates1.6446rad in one frame. Gull owner is repairing actual static tail thickness and
orientation transfer (hold floor orientation until bill lift, ease sea regrip), plus measured counter/arc profiles. Market
protocol preserves7.2s phase and exact3.6s fish contact/crouch25mm/pitch; deliberately starts after existing≤.65s landing
settle, eyes1.25s, torso counter1.4–1.9(up8mm max), head1.533–2.033; main2.033–3.317 /2.167–3.45, hold3.45–3.75,
staggered recovery≤6.7. Swallow eyes.8s, body/down-nod counter.95–1.45/head1.083–1.583, up main1.583–2.883 /
1.717–3.017, hold through original midpoint disappearance; slower8frame stagger+≥.5s settle. Exact real eye/bill/head,
hip-origin enclosure within actual body and mesh-floor/quaternion/contact checks are required. Do not call all new gull
animation accepted before these pass and actual runtime inspection.

Root approved external harness PHONE stepped story-pose extension: actual preparation~.45s front/3q/side, actual eye
stock-before~1.4s, first real debit tick~2.001s contact hold front/3q/side, optional actual recovery~3s. Audit camera only,
same actual bird/card/package; restore exact eye lens/visibility and verify zero simulation advance for each posed angle.
60ms frozen render-cache refresh is declared because pixelSprite draws24Hz. Desktop natural peck interval stays untouched.
No extra elapsed fixture, retry, controller override or forced bird pose. New build/recording still pending.

**Foot physical stopped proof now genuinely PASS1/1**, source remains external/unaccepted:
`/workspace/johansson-onsen-clearance/physical-thuan-stopped-settle-report.json`.216 imports stable; actual shared walker
requested1.1, realmax.399617m/s vs cap.399623; exact distance/phaseerror0. Arrivalf754, callback held21settleframes to775,
then180 exact defaultframes. Actual geometry≥−2.74nm, joint peaks thigh.08819/knee.11290/ankle.11487rad and world-hip
velocity-step2.47281mm vs unchanged4.62629mm. Only supported-foot Minato Thuan stopped boarding, NOT full shore approach,
production reservation/carry, walk-away/manual/all-body/both-port acceptance. Product old helper/animator still inactive.

Actual sampler work dominates. External AABB patch uses world row-sum transformed original1e−6 local tolerance and an
invalid-input guard;285,183 callbacks exact across12 transformedbothport poses, incl159,375 tolerance neighbors and2,016
invalid combinations. Injected stopped full proof also passes bit-identical physics; helper mid22.176→18.548ms, callback
19.656→16.048ms; firstframe139ms/11,323queries still too heavy. Stage microprofile102,083queries:48.15%floorBelow,
45.21%shore,6.65%faces; shore costs almost all groundHeight rather than routeAt. Root approved external allocation-free
heightOn triangle arithmetic (identical formula/precedence); exact855,360 floorAt/floorBelow +285,183 callbacks pass,
11,811 saved warm queries exact. Median interleaved query batch mid15.64→12.28ms, shore10.30→8.12, deck8.95→6.03;
not full-frame/FPS claims. No product sampler/walk edit yet.

Warm helper exact XZ duplication18–61% (XYZ17–56%) per invocation; each repeated key returned the same support. Onsen
SECOND CPU currently approved external terrain-height-only exact XZ memo composed with AABB/allocation-free (no full
result cache, no quantization): distinguish signedzero, null/offroute or exact height, clear EVERY prepare and cached
factory retrieval. Must prove changing terrain with unchanged ship pose, full exact corpus, replay timing, then one
composed full stopped proof before root promotion. Diff `ferry-ground-sample-terrain-memo-proposal.patch` reviewed.
Narrow production API draft at PRODUCTION-SURFACE-API-RECOMMENDATION.md; actual sharedwalker `moved/used` can overstate
speed2× at30Hz segment breaks, so real phase must use moved/dt or explicit selfDistance, excluding platform carry.

**Beer product still lip-owner-only, strict11 pass / actual retained audit+3−14**. Archived no-bias+3−15 is diagnostic.
Native→mainR→terminal raw8.55 hand vector velocity-step .289799→.303055→.536478rad/s; pole trackers a0/ease1. First
reach stays.303, world-hand restoration raises.515 before twist, twist only to.536. Therefore no blind native bake.
Approved archived partial shortest-arc plane transport+candidate reset/world restore is REJECTED: all1,140 contacts,
24pair/24strictsource/8ring controls pass, but partial→exact1 boundary19.9mrad/5.7mm and new Opened4.6 end-edge66.1%.
At4.5833 contact.982855 differs2.890mrad; exact4.6contact1 snaps back to control. Raw8.55 actual Δω worsens .536478→
.540778; a relative audit disappearance alone is not a repair. No product/baseline/key change.

Beer's orthogonal frozen-state replay prep (transport-only/base-reset-only/forced-world restore) is paused to prioritize
recovering actual vectors for a separate possible duplicate target weighting: main rim lip+A, target lip+(1−on)A,
then on blend algebraically gives lip+(1−on²)A. Saved events have actualrim/target/on/mouth but omit physicalLip/madeOff;
reviewer must prove invariant head-local lip from exact-on1 samples or request one tiny truthful state read. No blind
single-target variant authorized yet. Permanent24pair oracle is independent CURRENT no-source retarget, not a frozen
historical implementation: legitimate correction on both paths may change motion while keeping ownership invariant.

Current chosen HEAD is still1f86341; source dirty only gull owner + drink brief/root notes/new QA docs. No GPU/recording
running. Source runtime is now intentionally stale until gull repairs finalize; do not run matching-runtime acceptance
against it. Root must finish source tests → freeze/imports/CPU → retained-main official build → selected local WIP commit
→ real movie. All original scope/explicit creature and opengame gates persist. No publication/full guard.

Local later-WebKit dependency inspection only: no `xvfb-run`/`Xvfb` on PATH, no WebKit in known browser caches; workspace
cache currently only official ffmpeg1011. `/usr/local/bin/cloud-agent-packages` absent; system GTK3/GStreamer/enchant/avif
exist, GTK4/WebKit not listed. No WebKit dependency install or fallback smoke run was performed. Honor exact official
WebKit/Xvfb profiles later; Chromium evidence is separately labelled, never call it Safari/WebKit acceptance.

## Matching rebuilt gull source candidate · ready to record

Gull owner completed/froze27checks across6files, final log `/workspace/gull-repairs-joint-final-r1.log`. All source fish,
Sakura independent head/bill arcs, epoch and unchanged geometry/contacts pass. Canonical sourcehash
**c7d49375230c57210942bb403dcb5cc0dd2b23c84bcd23cacaf31105b8847248**. Root registered new food-motion test in
`tests/ci-guard.txt`, restored complete origin/main runtime (only runtime), ran official build13.33s, new
**boot-BWZbrhyi.js**/61JS files. Six runtime/Look/camera/nest/light/occupancy files pass in2.89s, log
`/workspace/gull-repairs-runtime-verified-r1.log`. Curated raw source/build/integration/failing measurements copied into
`docs/qa/gull-motion-2026-11-28/source/`. No complete guard/publication/visual acceptance. Root is selecting a local
unpublished checkpoint before capture; all agents acknowledge source/heavyCPU/GPU freeze. Foot optimizations/helper/API
remain external; no product ferry edit was installed in this build. No product can or native-key edit either.

External current stock harness syntax passes; SHA1727ea2dd9785d814131efe76fafffc4529fe5b75d1d01cd4509194ce13151db.
Agent is preparing only a separate external market-fish runtime harness while root records; no browser or source edits.
It may use separate fresh desktop-natural/phone-stepped contexts with one declared fixture each, no retries/resets.

Official WebKit2311 Debian13 browser download now succeeded (first CDN interrupted; built-in retry succeeded) under
`/workspace/.playwright-cache`. Host still lacks7libs +Xvfb; no WebKit launched. Root setup process exited before freeze.
CI agent prepares only workspace-local signed-snapshot APT/dpkg extraction and a reproducibly generated launcher overlay
(official MiniBrowser launcher discards LD_LIBRARY_PATH). No downloads/native install/overlay execution yet; do not alter
system files/CA/sudo or use Chromium as WebKit substitute. `apt-cache` lacks indexes; configured wrapper rewrites /etc,
so proposed user-level APT_CONFIG must retain identical signed mirror sources/trusted Debian keys with workspace state.

Final external sampler AABB+allocationfree+exact terrainmemo stopped proof PASS1/1,35.4s,219hashes stable and all physics
metrics bit-identical. Mid helper22.176→12.267ms (~45%less), sampler9.915ms; cold140.7ms/11,323queries still explicit.
API proposal external only; unsupported BowWalk decreasing phase must be gated/proved, quiet route modifiers/tipsy remain
future cases. Real production must use moved/dt or selfDistance, not moved/used at30Hz partial segment budgets.

Single-target terminal-can archived experiment also REJECTED: strict1,140contacts/24pairs pass, but actual Johansson8.55
vector-step worsens .54135→.63712 despite an audit edge classification disappearing; retained row stays+3/−13 rather than
production+3/−14. Vy9.05 motion is physically identical to control but becomes an audit-visible longer segment after
earlier changes, still blocking. Existing squared contact easing is not a proven defect. All further solver variants
stopped. Beer is source-reading official generator hold8.54→baked8.5333 and controls8.57/8.62→8.5667/8.6333 (14degree
can-release breakdown over2samples), AUTO_CLAMPED component handles; local authored curve polish proposal only, no bake.

## ACTIVE CAPTURE · checkpoint974d968

Root committed selected source/generated runtime/QA notes at **974d968a28dbacfc84ac5823fcce6622e68d80bd** (unpublished;
no push). Working tree then only untracked raw drink audit directories. Raw QA logs/patch context retain their original
trailing whitespace; source-only diff check is clean. No artifact log was hand-edited to satisfy whitespace check.

**RUNNING NOW:** root soleGPU/all-heavyCPU freeze, exec session **42501**:
`PLAYWRIGHT_BROWSERS_PATH=/workspace/.playwright-cache GULL_CAPTURE_EXPECT_HEAD=974d968a28dbacfc84ac5823fcce6622e68d80bd node /workspace/gull-raid-runtime-look.mjs`
Log **`/workspace/gull-raid-runtime-look-r3.log`**, output
**`/workspace/johansson-checks/gull-raid-runtime-2026-11-28T08-54-45-629Z`**. Run outside sandbox bridge via approved
require_escalated, with default TLS validation. LIVE-BEFORE already PASS, source compiled game starts, exact single
fixture now admits real raid (clock fix works), phases approach→enter→aisle→shelf stock24. Root inspected actual PNGs
0005/0011/0018: proper store entry, actual bright shop/fixtures, clearly visible sandwich packages; no final contact/debit
or natural/phone result yet. Do not change imported source, HEAD or this running harness. Poll process/log and inspect
new shelf/contact/card/natural video before accepting. All agents explicitly held; no other active Node/browser.

Completed gull worker was woken for external-only supplemental `/workspace/gull-fish-runtime-look.mjs` +
`/workspace/GULL-FISH-RUNTIME-PROTOCOL.md`, SHA1cd651bd0eb18e20e6e2f545debcf386af2e8ecd172011853d0c58487fdfc50d.
**UNEXECUTED/syntax unchecked.** Fresh natural desktop and optional fresh phone story case each get one fixture before
market-peck, no reset/retry. Actual same fish mesh/identity/ground/quaternion/sourceasset and player/save invariants;
POV/frustum metrics honest even if low fish falls below lens clamp. Must inspect actual image before any camera change.
Current stock harness remains unchanged SHA1727ea2d...; supplementary file cannot be imported as an autorunning module.

CI worker finished outside-only native setup at `/workspace/webkit-native-prep/README.md`, plan/scripts/input hashes.
No package index/archive download/extract/script execution yet.15 seeds; private workspace APT_CONFIG preserves exact
signed snapshot/mirror/keyring/TLS, `/usr/bin/apt-get` avoids the system-writing wrapper. Two-phase plan resolves exact
closure before downloading SHA-verified.debs; refuses core runtime replacement. Generated launcher overlay preserves
official binary/bundle bytes, appends private lib paths, no validation skip. Root must review/execute only after capture
resource release; exact WebKit/Xvfb tests remain pending.

Beer remains source-read-only. Root accepted direction `/tmp/CAN-AUTHORED-C2-REVIEW-PROPOSAL.md` for after movie:
first provenance-checked control/handle/derivative read (exclude overwritten baked BODY channels); then exact local
official-generator patch8.4–8.9667 for root review before any bake. Independent sealed elbow.8 and actual clothing-mapped
Vy pocket arc stay open. No canonical drink-can.blend/kit.json exists locally, so author prepares a source-only official
inspection-mode option stopping before bake/export, not trusting unrelated blends. No command/patch during freeze.

## 09:37 UTC · r3 ended; right-eye/roof fixes and water constraint

**r3/session42501 CLOSED exit1**, all browser/server/observers restored. Raw source/asset/harness stable, LIVE-BEFORE
PASS. Natural wallbudget240s expired during real retreat (roughly37.5 wallseconds/simsecond on SwiftShader); retained
`...08-54-45-629Z/desktop/{case.json,report inparent,shio-trajectory.json,full-finalized-playwright.webm}`. First real
unpaused pickup debits24→23(saved), zeroes all3 exact source matrices, same original3part object stays on actualbill;
no product error. Natural interval/roofdrop/phone/fullreturn NOT complete; rawreport remainsfalse. No excerpt made.
Root inspected pickup PNG: physical packet fills most lens. Subsequent retreat failure image/data remains packet-heavy.
Next stock movie must keep same complete retreat criterion, set **GULL_NATURAL_TIMEOUT_MS=480000**, not retime actor or
forceposes; may skip LIVE-BEFORE separately because r3 already verified current main298b027 with normalTLS.

Root authorized fixed **actual visible right-eye** alias b.eye=eyes[1], removing empty cyclops marker, preserving
head-forward/FOV/Hold/control/prefs/real actor. 27 original checks passed (`gull-right-eye-joint-r1.log`); then stronger
actual damped lens vs drawn solids found real office roof clipping, not just a tolerance miss. At Shio office-flight
t252.1333/u.936228 root7.443515, pitch.919rad(52.7deg), nine actualbill vertices entered Port roof7.25 by39.66mm.
Physical start/end support-height pitch flare now uses the EXISTING1.2m wing-clearance contract, no route/time changes.
Office final floor IS7.25, bodyHeight.12, finalroot7.37;7.21034 was penetratingbill, not a separate lower declaredfloor.

**Final actualright-eye+flare27checks green**, sixfiles82.217s:
`/workspace/gull-right-eye-flare-final-r1.log`, canonical sourcehash
**c9c6ae0ccbaddf9de725bec32758d97eb08c8b26d8d7f82d8bb78c74b0aa36e8**. 10/20/60Hz real lenses on60Hz gull ticks clear
925collider solids +1,280,882actual staticTown triangles/4,406instances,143,848 lenspoints/27,867,500exact trianglequeries;
minsolid27.8241mm vs unchanged25mm. Allpart boxes clear34drawn office-roof triangles through arrival/rest/takeoff,
30,498partsamples; final whole-foot corner rays independently land onactualroof7.25. Source motion bounds/stock unchanged.
Source/tests DIRTY after974d968; runtime still c7d49375/boot-BWZbrhyi, intentionally STALE for currentc9 until new build.

**Water is a real remaining issue; no product water/query patch yet.** Raw ShaderMaterial plane is invalid static oracle:
Nagi raw9.86mm vs real displacedtriangle128.61mm at one precontactpoint. Corrected static oracle excludes only actually
deformed water and checks it separately. Independent CPU reconstruction reads actual twoordinaryMesh geometries,
world matrices, uniforms and production tickOcean(time); shader uses modelMatrix (no instanceMatrix in current two
noninstanced draws), FrontSide, fragment only discards rotated uHole/uPits rectangles. Highest actually drawn overlapping
grid at first60Hz transfer differs materially from old analytic SEA_LEVEL: bill belowtop38.58mmShio/166.92Nagi/7.59Sora/
87.99Nami; actualeyes minimumNagi−101.75mm/Nami−22.17mm, lenses−100.48/−20.63. Not yetGPU/fragment acceptance.

Root approved EXTERNAL gull-only sampler/prototype, model/controller source heldc9. Proposal uses two actual water
geometries/current wave params and exact town time, barycentric highest valid upward front surface, sameXZ/6.8s curve,
sin(pi*t)^4 vertical influence, same fish/actor/transfermidpoint; no globalocean/SEA_LEVEL/boats/beachchanges. Preserve
**top+.020m original fish/bill-centre offset**;6mm is error aroundthat, not forcingcentreontotop0. Independent oracle
cannot import production helper. Shader vertex calm depends on cameraPosition (14–42m distance), so camera-independent
actor vs actualrenderLOD is a realconstraint: use fixed actualright-eye reference independentofmode, then quantify
actual10/20/60Hz dampedcamera/reset-onentry and normal/farviewLOD. Entering observer must nevermovebird. IfPOV error>6mm,
stop fordesignreview, don't loosen. Wholecatch actualeye/lens/body-water clearance +GPUPOV stillrequired. Prototype r1
failed a harness attribution (first10Hz renderedpickup wasalready lifted~7mm); exact60Hz event.083mm/20Hzfirstobs.828mm.
Auditor now separates exact60Hz transfer (6mmbound) from firstlater renderedpickup, no fakehold/extra lens updates.
Artifacts `/workspace/gull-water-{contact-diagnostic-r1.json,prototype-r1.json,prototype-r1.log}`; owner FIRSTCPU.

Root spawned **gull_eye_probe**, preparing outside `/workspace/gull-eye-readability-source.mjs` (not ready/run yet):
quick SOURCE:true stepped desktop/phone freshcontext, one fixture each, realbook/realadapter24→23, actualeye lens only,
stock-before~1.4 and firstrealpickup≥2s photos, no video/natural/fullrouteclaim or packet hiding/scaling/posedcamera.
Must explicitly show dirtyc9source/runtimec7mismatch and actual source stable IDs, unchangedplayer/bag/yen. RootGPU
next after beerreport. Original stock harness remains unchanged. This optical diagnostic avoids another long movie
before confirming neweye readibility. Root showed final CAD drawing +Blenderpreview links to user incommentary.

**Native WebKit setup:** mirror plan twice503 (normal+escalated, no approvalrejection), preserved oldworkspaceprep.
Root TLS GET same exact pinned upstream snapshot succeeded200/140421bytes. Separate reproducibly generated
`/workspace/webkit-native-upstream-prep` changes ONLY mirrorprefix→snapshot.debian.org, same20261117T190000Z/key/options.
Signed PLAN PASS16new/0upgrade/0remove,9,811,816bytes,15seeds+gtk4-common; root reviewed/authorized fetch/extract+generated
overlay. All16 archives SHA/sizeverified before/after, no maintainer/systeminstall,0systemdpkgchange. All6ldd targets
resolve;7officialbrowser payload hashes unchanged. ONE normal headedblankWebKit/Xvfb launch FAILED beforebrowser/WebGL:
Playwright1.61 missingDLOPENLibraries hardcodes /sbin/ldconfig -p(systemcache), ignoring real private libGLES2/LDpath.
No validation skip, cache spoof, source change or further browserattempt. Official fullWebKit tests remain pending;
supported systemprovisioning or GitHubCI after sourceguardgreen is cleanroute. Receipts/results inupstreamprep.
No browser/displayprocess alive; CIworkerfinished. This is linkage/setup evidence, never WebKit acceptance.

**Current resource assignments:** source c9held; gull FIRSTCPU externalwaterprototype only. Beer SECONDCPU+soleGPU
justauthorized ONE syntax/versioncheck +pre-bake current-source reconstruction via external
`/tmp/inspect-can-source-controls.py` (rootread/reviewed), fresh/tmp, exactofficial drink-can.py prefix beforebake/export,
Johansson/include-secondary. Prefix invokes NodeChromiumexporter (needsGPU), writes onlybody.glb/kit.json/reportoutside;
no motion/verify/blend/sheet/product writes. Declaredinputinventoryall src/tools/vendor/packages/fixturesmuststaystable.
ChecksupportedBlender/bpyversion and capturecurrentconstructionprovenance, neverhistoricalpublishedhandles. Command
and review `/tmp/CAN-CONTROL-INSPECTION-REVIEW.md`. Awaitactualsession/exit thenGPUreleasedtoquickeyeprobe.
Beer official C2patch/bake stillNOTauthorized; read report first, preserve cues/events/contacts/endpoints.

Onsen may prepare EXTERNAL realshoreapproach/entry hooks (notrunyet): usechildAPIproposal, actual movement/selfDistance
and30Hzpartialbudgets, realpacecallback/metadata (not fixture-onlyfixedslowing), monotonicowner throughsettle. Send
exacthooksforrootreview beforeproof. Its existing composed supported-footThuanpass/139mscoldcost remains separate.
No productferry/helper/APIpatch applied. Main/remote unchanged; completeguard/unmergedbeerbranch/Tama/stage5/gatespersist.

### 09:48 UTC · actual rendered shelf regression found and repaired

The external quick source-eye probe completed desktop1280×800 and touch390×844, exit0, at
`/workspace/johansson-checks/gull-eye-source-2026-11-28T09-40-40-951Z`. Source c9 remained stable; runtime c7 was
explicitly older and was not executed. Each context used one real admission/stock24 fixture and original controller,
then actual eye views at1.4s and first real tick after2s. Saved stock24→23, original three slot23 matrices collapsed,
same actual three-part package attached to the bill, player/bag/wallet/prefs unchanged; readers restored. These facts
alone **did not prove removal from the submitted render buffers**. Root inspected all four images: the contact views
are legitimately close to full-size food, but the held package had a patterned overlapping surface.

Root traced the actual defect to `createSectionInstances`: its packed draw matrix refreshed only when selected
indices changed. The persistent street-mounted shop belongs to the town, so its selected original slot23 continued
drawing after stock refresh had zeroed the real source buffer. It overlapped the newly carried package. Earlier
source-matrix and saved-debit evidence must not be described as proof of visible shelf depletion.

The authored renderer now refreshes its packed matrix when the source attribute identity/version changes as well
as when selection changes. Static section anchors are unchanged. A new guarded `gull-theft.test.mjs` regression
uses the real Sakura display, real theft transaction and actual `createTownSections` draw callback with a stationary
camera: all three submitted food/print/wrapper counts must be24→23→0→normal next-day24, with original buffers restored
after drawing and the copied held package retained. A read-only loader negative control on exact974d968 selector
SHA34f79d87cae3e9ee607fed4f0e27d7cdfc2ceee57c40a9ee1006397b065a6612 fails the new test with actual24/24/24 vs
required23/23/23 (`/workspace/gull-stock-render-regression-before-direct-r2.log`). Fixed source passes18/18 across
gull-theft, render-stability and town-sections (`...after-direct.log`, isolation-none for explicit subtest output).
Initial plain Node test subprocess output reported only file status; its earlier failure log is retained separately.
No test was weakened or generated file edited. Current authored source hash after this fix is
`c71e5997909185b7a7c6baa946818fa8973673b32e8f42d51dfa097b2cf701c8`; compiled runtime remains deliberately stale.

Agent seagull_camera is adding passive **draw-time** source matrix/count capture to the external quick probe before
root repeats desktop/phone images. No product water integration yet. Its external fixed-eye water prototype r4 and
six hole/cull contracts pass; latest cache refinement contracts remain unrun. Actual existing ocean LOD is explicitly
camera-dependent (ordinary/far differences−50.46…+124.61mm); prototype accuracy is for requested actual-eye POV,
not every possible camera. No global ocean/boat/beach change.

Beer reconstruction exited0 and closed Blender/exporter browser. Its stable report is current Blender4.3.2 source
reconstruction, not recovered historical handles, with published motion/verify unchanged. Measured head/neck pitch
and right IK-position acceleration breaks justify bounded investigation; an all-component C2 solve produced new
counter-yaw and was rejected. Exact pitch-only proposal/physical dependency checks remain external, no bake approved.
Onsen's exact external full-shore entry proposal was reviewed; root requested preservation of accumulated selfDistance
on partial-then-blocked returns and explicit backward-phase limitation before its next CPU proof. No ferry product
patch or proof run yet. GPU is reserved for the repeated shelf capture; other workers prepare text only.

### 09:58 UTC · repeated source pickup draw and images pass; compiled trip still pending

Root reviewed/syntax-checked the enhanced external probe SHA43a529106fc53826248fcbe16954fbe735a8045f8543cf9598bf5ebadfd9fcfc.
It completed exit0 at `/workspace/johansson-checks/gull-eye-source-2026-11-28T09-54-21-310Z` (raw
`/workspace/gull-eye-readability-source-r2.log`). HEAD974d968 and canonical authored sourcec71 remained stable; compiled
runtime mismatch is explicit and no compiled boot was executed. Passive pre-original-render reads observe actual
TownSections-installed packed matrices, distinguishing the real right-eye beauty view from Kikkou IDs, private sprites
and auxiliary passes. Fresh desktop and phone captures each report three physical source counts24/24/24 at1.4s,
23/23/23 at the first real tick after2s, and the same bill-held object's three parts1/1/1. Saved stock matches24→23,
original slot23 is zeroed, no observer errors/overflow, unchanged player/bag/wallet/view prefs, all observers restored.
Root inspected the new desktop and phone pickup PNGs: the patterned overlapping ghost surface is gone. The true eye is
very close to a full-size package at contact; these frozen views do not accept full carry/retreat/roof animation or
prove a distant shelf gap. The compiled full-trip/fixed-shelf capture remains required after an official rebuild.

The18 focused stock/render/town-section checks were also rerun with ordinary Node process isolation and the permitted
network environment, with full subtest reporting: `/workspace/gull-stock-render-regression-after-network.log`,18/18.
The earlier sandbox-only run suppressed child test messages; isolation-none was diagnostic, not a replacement guard.
Root applied the requested pinned Three.js Debug Profiler skill and read its debug playbook for this renderer defect.

Refined external water contracts now pass11/11 at `/workspace/gull-water-prototype-contracts-r2.json`/`.log`, including
position-version/drawRange/drift invalidation, transient geometry binding and hidden-ancestor scope. No product water
patch yet. Agent is preparing an external exact diff, including attribute-identity invalidation and current ship-hole
sweep separation. Bounded actual-eye POV scope is approved; other-view ocean LOD differences remain documented.

Onsen hook diagnostics finished8/8 in17.7s, no product edit and231 input hashes stable. Handover/report/log and manifest
are under `/workspace/johansson-onsen-clearance/ENTRY-HOOK-DIAGNOSTICS-HANDOVER.md` and its linked files. Both directions
and both ports at60/30Hz produce10,734 bit-exact no-hook frames;180 ordinary animator frames exact. A real30Hz partial
head slice moves4.630326mm: legacy speed.277820m/s vs actual whole-frame.138910; explicit selfDistance gives correct
phase. Physical blockage and lost access after6.690251mm both retain that distance. These are API/clock diagnostics,
not physical-entry acceptance. At09:58 root authorized ONE external real-shore Thuan entry-prefix physical proof with
unchanged thresholds, exact prepared hooks, actual settle/reservation completion and then180 ordinary stopped frames.
Full onward/stairs, running/manual, other bodies/phases/port still separate. Sourcec71 is held until that proof closes;
water/beer remain external proposals. No process or GPU from the source probe remains.

### 10:17 UTC · c71 compiled build; real shore and market-floor failures retained

The official retention build completed13.49s with runtime/source.json=c71, boot-Dwr537pe.js and61JS files. Six integration
files pass15 tests (`/workspace/gull-stock-cache-runtime-build-r2.log`, `...runtime-verified-r2.log`). Curated source shelf
proof (four PNGs, exact harness/protocol, lossless raw report/draw records, negative-control and passing logs) is now in
`docs/qa/gull-stock-render-2026-11-28/`, with authored README and original/compressed byte digests. It claims only its
precise source snapshot scope, not the pending compiled full trip. Nothing was published.

The ONE external real-shore Thuan entry-prefix run exited1 at frame36. A delimiter-only syntax preflight failure was
retained separately before the physical case began. The physical case genuinely exceeds the unchanged quiet bound:
left thigh0.131125rad>.12. Left swing→stance rebuild raises the ankle22.53mm; pelvis changes only+.607mm on flat shore.
The frozen forecast uses takeoff size/cadence while the actual animator continues rising, then stance rebuilt the foot
from a different current native orientation. The prior swing's stored contact is its old launch anchor, **not** the
new landing witness. Raw log,232-input before/after-identical closure and all source bytes are archived under
`/workspace/johansson-onsen-clearance/real-shore-entry-f36-archive/`. No full-shore proof passed, no retry or product
patch occurred. A NEW external landing-offset helper/diff is prepared and syntax-checked only: preserve the actual final
drawn foot frame, refit its0.371micrometre floor gap, capture a fresh landing contact and carry a fixed relative native
rotation offset through stance. Existing helper/proof bytes remain unchanged. Partial activation/double blending still
requires separate proof; no numerical bound, real cadence or size is relaxed.

While the stock draw observer was prepared, root ran the independent supplemental compiled market-fish harness
SHA1cd651bd0eb18e20e6e2f545debcf386af2e8ecd172011853d0c58487fdfc50d against matching c71/HEAD974. Command set phone=1
and natural wall budget480000ms, preserving the same7.2s peck+0.8s departure target. Desktop completed that untouched
natural interval but its final actual-geometry assertion failed; phone therefore did not run. Source/loaded assets
stayed stable, page/network errors were empty, both passive observers restored and the context/browser closed.
Raw `/workspace/johansson-checks/gull-fish-runtime-2026-11-28T10-08-42-195Z`, log `/workspace/gull-fish-runtime-look-r1.log`.
The finalized13,181,950byte recording has SHA3b670f15b4b65e404c8fecd036cbe19aab05bae01275c846533e41ea963a8fec.

This is a **real** support-height defect: the measured upward damp-floor triangle in `Okinawan quarter:matte|0|-2`
spans x20.85…29.15,z−46.75…−45.2 at y0.16500000656. `washCorner` draws the wet patch as block(F,F+.005), but the gull
uses bare AUCTION_FLOOR=.16; loose fish centre=.172 and actual minimum vertex=.161, penetrating4.0000065mm. Its full
controller trajectory and floor vertices are retained. Root inspected neutral/posed/preparation/pickup/recovery PNGs;
the fish is visible in actual pickup/recovery POV. These images do not accept the failed geometry or whole feature.
Agent is preparing a SEPARATE external canonical damp-height/gull-support patch plus independent drawn fish/whole-foot
checks, with no product edit or tolerance change. The existing c71 compiled stock proof remains separate and next.

The compact actual-draw observer in `/workspace/gull-raid-runtime-look.mjs` is ready, syntax-checked and independently
reviewed, SHA4c6043f0713e3e72f1bd5c0bdebd8fa75462a603a4087b0b37c4bb38d95c4ebb. It preserves every existing fixture,
step/render/camera and the untouched natural interval, adds bounded packed physical counts/versions/UUIDs and true-eye
beauty classification, requires actual natural24→23 plus the same held three parts, and saves raw draw evidence.
Root reviewed the diff. Next run uses GULL_CAPTURE_EXPECT_HEAD for the actual checkpoint, GULL_NATURAL_TIMEOUT_MS=480000
and GULL_CAPTURE_LIVE_BEFORE=0, referencing the prior independent normal-TLS live-main checks instead of repeating them.
No full stock movie has run on c71 yet.

Deferred water patch is external/unapplied. Independent static review found shader wavelength clamp and mirrored-world
front-face contract gaps; the proposal now mirrors max(wavelength,.001), independently expects a240mm known crest for
small/nonpositive wavelengths, and explicitly rejects nonpositive/nonfinite world determinants at bind/cache refresh.
Nine tests are PREPARED UNRUN; prior measured r4 and contractr2 retain their original bytes. Current water patch
SHA05ce8125d71b18c9a104be1792b2ae64a76e76f78b4d650bd40de9a4ea0a79c3. Actual-eye scope and other-view LOD limitation
remain explicit. Beer unmodified early/final observer wrapper SHAd25684e92b32ff50bce5ca52ade779c68f163ff081fc9341bc4b849fbbff9aea
was independently reviewed and root Python syntax-check passed; no reconstruction/guide/bake has run. Its source
identity gate precedes the bounded pitch-only candidate, and temporary receipt scaffolding must not become a permanent
default-off official generator. Source c71 remains held for compiled stock capture; ferry/water/market/beer candidates
remain unaccepted external work. Full guard/publication, original booth branch, later polish/stage5 and owner gates persist.

### 11:06 UTC · compiled physical stock trip passed; water/market runtime rebuilt

The unchanged full compiled harness SHA4c6043f0713e3e72f1bd5c0bdebd8fa75462a603a4087b0b37c4bb38d95c4ebb completed
desktop and phone, exit0, at `/workspace/johansson-checks/gull-raid-runtime-2026-11-28T10-20-00-311Z`
(`gull-raid-runtime-look-r4.log`). HEAD48e44ec, source/runtimec71 and boot-Dwr537pe remained stable. LIVE-BEFORE was
explicitly skipped, retaining the earlier independent normal-TLS main298b027 proof. Desktop peck and retreat ran
251.421 wall seconds genuinely unpaused, without audit stepping or forced renders. Phone checkpoints were explicitly
stepped, not a second natural film. Both use the actual controller, public camera entry, doors and real shop adapter.
Each actual packed beauty buffer changes24→23 food/print/wrapper parts at bill contact; saved stock is23 and the exact
same three-part package is carried, dropped on the actual Sakura roof beside the nest and retained while Shio returns.
Player, bag, wallet and view preference remain unchanged; original observers restore with no errors or overflow.

Root inspected desktop and phone fixed-camera before/after shelf PNGs: a real visible gap remains. Normal pickup POV
shows the full-size package very close to the actual eye; roof POV alone does not frame the package. Explicitly posed
roof views show the same package/reserve and pixel birds. Phone side views show actual contact, but forward/front and
three-quarter inspection cameras were inside the chiller/wall and cannot accept artwork. Safe supplemental views and
motion review remain separate. This passes the owner's physical-stock component, not every gull-polish requirement,
physical-device performance, Safari/WebKit, the full publication guard or publication. Desktop full film43,834,339B
SHAfca6d0525b723b53b47498e48cff44875e68e4a3f65220af949775ca3c9f84d5; unchanged-speed natural excerpt6,843,606B
SHA89b92bd071132925123995c1f396204b57f54d212a0d70f36fec4c1ec2e64615; phone film7,536,680B
SHAa0ff5dedd5b23ea77151bd7244f73b98ca950771636cd360ae0ae7652306b88b. No hardware FPS claim.

The market fish capture at10:08 exposed a distinct real4mm penetration: damp pad top.165, bare-slab anchor.16.
The reviewed production market patch SHA81394385b9602c0bb1aa4631262980fa89fe3f7da9126a741ab962ea2eab0512 and
water patch SHA05ce8125d71b18c9a104be1792b2ae64a76e76f78b4d650bd40de9a4ea0a79c3 are now applied. Market uses
the real pad top and shifts its foot route100mm off the drain; no drawn quarter geometry changes. Exact comparison
`gull-market-compare-2026-11-28T10-46-35-419Z/RESULTS.md` proves968 raw buffers/30,575,100bytes and all local/world
matrices identical. Market walk/leave lengths and times unchanged; approach duration changes0–28.971ms. Arclength
remapping means sampled flight altitude is not uniformly shifted5mm. Actual finite pad/drain/grate/sole tests pass.

Water binds original ordinary sea/basin geometry before temporary section swaps, independently matches the shader's
triangles and ship/pit holes at the actual right eye, and corrects only sea-catch height/loose-fish contact. No camera
input, global ocean, sea-level, boat or beach edit. Other-view existing ocean LOD discrepancy remains explicitly outside
this fixed-eye contract. Source now2a562732e267db3c9e57b777eac1b16e68d5fe7d7425963d31808d88fec6cf8d. Focused source
checks21/21 and remaining gull regressions25/25 pass with normal Node isolation. Official runtime builder retained the
published-main graph and rebuilt boot-DAhJmbwB.js,61JS; six integration files pass15/15. Logs under
`/workspace/gull-market-water-{source,regression,runtime-build,runtime-verified}-r1.log`. New compiled sea/market GPU
acceptance is pending. One unchanged market capture is authorized next; source/runtime held during it.

Beer unmodified early/final source identity passed (receipt57192384b455680efc90713aa9b8a43f53a5404a010d5f9c96996575a56bc7e5),
pinning1,021 files in its separate immutable input-site. Root authorized one cached paired pre-bake source reconstruction
wrapper0763e94f219a4427441a5e3d0695defedd4e7d5df4e1c375f134904823967b90; session25211 closed exit0 with both prefixes
recorded at `/tmp/can-pitch-prefix-pair-r1/report.json`. No Node/browser export, native bake, product edit or promotion.
Its measured propagation is under review; a successful measurement is not animation acceptance. Lip-owner product
and retained audit+3/−14 remain unchanged; original beer-booth branch unmerged.

Ferry's external actual-shore proof failed first atf36, then landing-offset candidate atf85, then paired-settle candidate
atf146. All immutable archives remain in `/workspace/johansson-onsen-clearance/`. Passive f146 trace reproduces the same
strict failure bit-exact: frozen root/phase and107.873degree turn lose intended-posture reach already at64.455degrees
(f104), before translation resumes. A real supported shuffle is required; do not smooth the rejected80mm hip dip.
The stopped-landing boundary also retains a measured.1822m/s ankle-velocity change and is not C2. Turn admission/API
contract is prepare-only, being independently reviewed for native/filter/phase circularity and cadence limits. No new
physical variant or ferry/helper product patch accepted. All-body/manual/other-port/visual acceptance remains open.

Cosmetic follow-up: actual stolen slot23 maps to Tuna, but runtime atlas recolours the original Japanese egg label
and the activity still says egg. Preserve actual package identity/UVs; correct authored label generation/activity later.

### 11:22 UTC · actual market pickup passed; shared sprite perspective and truthful labels rebuilt

Unchanged market harness1cd651bd0eb18e20e6e2f545debcf386af2e8ecd172011853d0c58487fdfc50d completed one sequential desktop
natural + fresh phone stepped run, session18829 exit0. Raw `/workspace/johansson-checks/gull-fish-runtime-2026-11-28T11-03-57-362Z`,
log `/workspace/gull-fish-runtime-look-r2.log`, preflight `gull-fish-runtime-r2-preflight.json`. Both pass with exact
HEAD48e44ec, source/runtime2a562/bootDAh, assets stable and no page errors. Desktop real8s action/retreat consumed
199.488wallseconds unpaused; first pickup3.615667s, actual minimum fish/floor clearance.9999935mm, maximum quaternion
step.081488rad. No forced render, camera/card operation or explicit step during that interval. Saved player state and
real camera exit pass. Root inspected actual-eye pickup/recovery PNGs, with fish visibly carried.

The posed side/three-quarter views did NOT accept visible attachment: the fish projected ahead of the pixel bill and
one view was partly occluded by a fish box. Static inspection confirmed the shared old orthographic portrait could
misalign real props in normal close/off-axis views too. This was not a food-identity failure. The shared sprite now
crops the actual main-camera projection to its span-square, retaining exact world/view matrix, near/far, viewOffset
and zoom. Perspective cards move along the actual camera-to-creature ray with view-depth size compensation; ordinary
orthographic inspection cameras keep parallel placement/size. Dots/nearest filtering/private layers/ink/24Hz cadence
stay unchanged. Actual refreshes map body/bill/feet and same-world food to the same screen positions; the unchanged
24Hz texture cache still requires moving-mouth inspection. Agent seagull_camera independently source-reviewed it.

The strengthened guarded pixel-sprite-parent test uses actual gull points in12 close/distant, off-axis, shifted/zoomed,
rotated/scaled shop and perspective/orthographic cases. Exact old HEAD selector fails the new geometric assertion at
1.1m (`/workspace/johansson-pixel-projection/baseline-negative-control-r2.log`); its earlier r1 stopped at a lens-type
assertion and is not the geometric control. Seven relevant source/product/brand/cat/gull/ink files pass27/27
(`/workspace/gull-pixel-label-source-r1.log`), with no weakened bounds.

Existing official `tools/animal-render-check.mjs` completed8/8 source-only rows for Tama/gull near/off-axis,
desktop/mobile, Kikkou off/on at `/workspace/johansson-checks/animal-perspective-r1`, session71081 exit0, log
`/workspace/animal-perspective-r1.log`. Root inspected four representative ON PNGs: animals remain visible/pixelled;
extreme-near phone cat clips at the viewport edge, and her stiff hind-leg sitting artwork remains queued. This is
neither full-World nor visible food-attachment acceptance. Fixture graph hash52d71741e71fddd1e501327fd4a31697e668b3e35e97323389b224c708295d50
predates one subsequent explanatory header comment in pixel-sprite.js; no functional change after the fixture closed.

Truthful sandwich words are now authored, reviewed patchcb16b7d4924e75945a100b7f98cfa6f064966e58413c8d8aa58cd83026ecf122.
Runtime Canvas2D painter selects Ham/Tuna Japanese words; base remains egg, generic unknown names are safe even for
toString. Generic gull activity now says sandwich. No cell, UV, geometry, price, brand or filling artwork changes.
ONE paired minimal native Canvas2D diagnostic (harness4182e7a77353edaacb9d845e2d6967c0dd5f8a7bcff73bfbaafa8813920bc1d8)
passed before application, session36461 exit0, at `/workspace/johansson-label-review/atlas-2026-11-28T11-15-15-998Z`.
Both root and reviewer inspected the panel/native crops: Japanese correct, original and all pixels outside the two
variants identical, tea control/repaints deterministic,18 inputs stable. Existing English ribbon still partly covers
price/storage text as before; no broad layout change. No generated atlas/image was hand-edited or new test suite added.

Official build retained published-main runtime input and rebuilt source945b3c4aa55cc36ca00c64a5079a82d834fd61db41d07a7db9a70f3a128af251,
boot-DRf7QIYq.js,61JS (`/workspace/gull-perspective-label-runtime-build-r1.log`). Correct six integration files pass15/15
(`...runtime-verified-r2.log`). The first r1 had14 checks because a nonexistent guessed test filename matched nothing;
root compared names and reran with actual sakura-gull-occupancy.test.mjs. Do not relabel r1 as15. No full guard or push.

Compiled stock evidence is now curated losslessly at `docs/qa/gull-stock-runtime-2026-11-28/README.md` (~6MB), including
the actual gap images, unchanged harness/protocol/log, full compressed report/draws/saves and original/artifact digests.
Large unchanged-speed films stay in raw workspace, with pinned video digests. Agent turn_contract_review is curating
its own `docs/qa/gull-perspective-2026-11-28/` source-only bundle; do not mix its source hash with compiled acceptance.

New external sea and safe short phone shelf-angle harnesses are being authored, not run. Their main-lens selector must
require layer0/main camera: the new private PerspectiveCamera also copies near.025, so the historical broad selectors
in successful old stock/fish harnesses cannot be reused unchanged on this new runtime. Preserve those old harnesses.
New sea proof must observe actual submitted geometry/current camera/uniforms/uTime and distinguish draw-time from event
time. Safe aisle/side/rear views retain real world occluders; no repeat full stock trip solely for camera angles.

Beer source pair narrow gates pass, but actual downstream can path extends native248..275 (not merely source257..266),
with lip change5.630mm, can/rim/IK6.476mm, outside-window can70.5µm atf272, unchanged intended IK orientation/pole/chest.
Default-enabled clean candidate2ff7d9c02f977a83838cc148b657d2967c1cd723644d701ee514b123d7f07d00 removes temporary receipt flag.
Root read diff/review/native A/B plan and AST checked it. Proper isolated Officee851a0/Town48e44ec pairs plus exact receipt
overlay/dependencies are under `/workspace/johansson-checks/can-native-bake-r1/`. At11:22 root authorized ONE sequential
normal factory-startup official native control0dd9 then candidate2ff7 generation, each fresh exporters/output only in
its isolated Town, no --sheet/cache/wrapper/receipt or live product writes. First failed run stops pair without retry.
Beer has sole GPU/heavy CPU; gull/foot workers prepare source only. Native source/input/output identities, choreography
and contact data must be reviewed before tests/audit/sheets. No promotion or claim of historical Blender equivalence.

Ferry external preparation continues: real neutral supported rest landing with Hermite return and actual drawn history,
then admitted physical shuffle. Exact native replay must include .32s mode fade,12/s step-size filter/velocity and14/s
joint filtering, not the old approximate template. A lazy read-only native snapshot API is being prepared; no new
physical proof or product patch has run. The f146 and stopped-return failures remain authoritative. Original all-body/
manual/other-port beer-booth/Tama/stage5/full-guard/publication and owner-gated creatures/opengame queue remains open.

### 11:40 UTC · unpublished checkpoint011faa6; actual compiled sea and visible fish attachment pass

Root committed the reviewed gull water/market/shared perspective/label code, matching official runtime and two evidence
bundles as011faa6ffd4ff0f51a3303b5f5a1f29c09b44c17. Main/remote are untouched. Current authored/runtime hash remains
945b3c4aa55cc36ca00c64a5079a82d834fd61db41d07a7db9a70f3a128af251, boot-DRf7QIYq.js. Only the beer-owned brief and raw
drink output directories remain dirty. Exact retained patch/diff QA snapshots are lossless deterministic gzip because
literal blank diff-context lines trigger git whitespace checks; decompressed digests stay exact. No whitespace rule or
test was weakened. Both bundles are committed; full guard/publication not claimed.

ONE compiled sea run completed desktop natural then fresh phone stepped, session51990 exit0, source/assets/harness
stable,0page errors: `/workspace/johansson-checks/gull-sea-runtime-2026-11-28T11-29-28-548Z`, log
`/workspace/gull-sea-runtime-look-r1.log`, RESULTS.md there. Held runner885eb172852fa6f1e23a2521c92295c57129c9d93d6c73b590c4d2971736ac86,
independent reader9b2f1245e7aa334234a7f26ed118fc54c183d99e9a78984ecf21bd4a51f64fef and protocol6eb60c6f331d6105fce795af3c13e44656f01c75f3f6e79a1e5eefe95ef4faca.
Every observed fish vertex requires real visible water and≥−1e−5m clearance; no missing query becomes Infinity. Actual
draws read submitted geometry/current camera/uTime before original render, reject private layers and distinguish event
time. Exact transfer3.415667s: bill20.262692mm above actual top, original+20mm error.262692mm, fish minimum9.262692mm.
Desktop69beauty draws/141.022s genuinely unpaused, phone10stepped draws. Minimum actual fish clearance9mm both; eye
86.324/84.973mm, lens87.179/86.506mm, noncontact body35.920/34.534mm; shader/gull time error0. Event reconstruction
uses current simulation time and prior actual eye camera (aged83.333ms desktop/16.667ms phone), explicitly separate
from draw-time evidence. Counterfactual normal/far LOD differences−53.914…+37.221mm remain, never alternative renders.
Same fish identity/player/save/view state and observer restoration pass. Root inspected desktop approach/pickup/carry
and phone contact/departure PNGs: actual-eye food is close and partly cropped, especially phone; this is not a claim of
whole-fish framing or continuous-film viewing. No artificial POV/FOV/food-size change. The water/contact component passes.

ONE short fresh-phone frozen fish attachment capture also passed, session25187 exit0, stable011faa6/945/DRf and assets,
0errors: `/workspace/johansson-checks/gull-fish-attachment-runtime-2026-11-28T11-37-10-458Z`, log
`gull-fish-attachment-runtime-r1.log`. Runner33210dc7a14cef69dcbfc29e37fb5230351ae11ef0750c6bfdf12fb390fdf09b and common
safe-helperbdbe57a03fcc34994ea8870c604ef5de3b5c258d83fe18fa6480300660a7f159 held. Both authored side/rear3q cameras
pass≥25mm actual lens/near-corner clearance lower bound,0collider containment,0target-fitting/person ray hits,16,022
actual triangles each. No callbacks during poses; exact lens/card restored. Actual contact3.615667s, bill distance0,
actual fish/floor margin.9999935mm and no quaternion snap. Root viewed both PNGs: fish now visibly meets the displayed
pixel bill, fixing the earlier side-view detachment. Side far-body/tail crops, so accept visible attachment, not full
silhouette or continuous24Hz mouth-motion quality. Original successful4c/1cd full-trip harnesses remain immutable.

At11:39 root authorized ONE short fresh-phone Sakura safe-angle capture, now soleGPU+CPU session54616, log
`/workspace/gull-sandwich-angles-runtime-r1.log`. Held runnera84edbade9b0da84724027f215eb84520e893fd8d6287ca43b4f684257bd0c1f,
same safe helper, explicit011faa6/945/DRf. It retains real24→23 packed food/print/wrapper counts, same original three-part
package, one saved debit/player invariants and three finite-geometry/sightline checked camera-only poses. No natural or
full-trip repeat, correction/search/actor move/world hiding. Root reviewed diff/syntax/hash; await result and images.

Both normal native can bakes completed successfully in isolated proper Office/Town pairs: control session5673 then
candidate13215, all Blender/exporter browsers closed. Expected isolated generated outputs only; live motion/verify and
fixed baseline unchanged. Default candidate inline guide report reaches raw-bake-captured-guide-disabled, no errors or
changed inputs. Fresh kits byte-identical15aec183…09951. GLBs differ only in two material-extra garment texture/image
UUID strings; all other JSON and12,065,420binary bytes exact (`glb-input-identity.json`). Literal mismatch retained;
generator/toon source does not use those extras. No historical5.x equivalence claimed.

Read-only native A/B at `can-native-bake-r1/native-numeric-ab-r1/` completed. Source/choreography exact, only head/neck/
right-arm change; spine/chest/left arm exact. Native downstream arrays extend beyond direct source interval (through281
in reach/verification); no truncation. Full native offsets remain lip6.909624mm later sip11.2s, ring6.454061mm,
pocket7.795807mm; wrist excess0. These are not2mm runtime-contact judgments. Guide improves initial head/neck release
steps but raises later speed/velocity-step maxima. Actual native wristΔomega atf258 worsens.289915→.322314rad/s;
headf260 .3137→.4607. Exact stencils retained, no fabricated native8.55s sample or C2 claim from rounded30Hz data.
Candidate is unaccepted. Next, after Sakura closes, root selected unchanged isolated drink-can/handoff/grip suites and
targeted official DrinkCan/DrinkCanOpened report for BOTH graphs with original fixed baseline. Commands prepared in
`/tmp/NATIVE-CAN-VALIDATION-COMMANDS.md`; no runtime tests/audit/render started yet. Focused results do not replace full
principles/mandatory guard before acceptance/publication. No source/key/baseline promotion or beer-booth merge.

Ferry independent review01 of eight frozen parsed drafts found real blockers before execution: authored free-foot/
half-cycle alternation, return reach/body admission, held→native C0-only angular rejoin, missing-action fallback,
aligned-owner completion and fixed-dt/resumed-path assumptions. Findings and immutable snapshot in
`/workspace/johansson-onsen-clearance/turn-source-review-01/`. Positive: actual drawn history is distinct and real neutral
rest trajectories/common quintic scheduling are implemented. Revision02 is being prepared separately: full fixed shoe
transform in actual support frame throughout quiet loaded stance, sequential supported neutral returns, authored R-first
interval thenπalternation, exact stopped/native filter replay and admitted resumed path/cancellation ownership. No
product edit or physical execution; original f36/f85/f146/.1822m/s failures remain authoritative. Original queue/gates persist.

### 11:50 UTC · final Sakura supplement and compiled QA bundle complete

Sakura session54616 CLOSED exit0/PASS, exact011faa6/945/DRf, stable source/assets/harness and0page errors. Raw
`/workspace/johansson-checks/gull-sandwich-angles-runtime-2026-11-28T11-39-11-945Z`, RESULTS.md/log there as above.
Actual eye-beauty packed food/print/wrapper counts24→23, original source parts/version1→2, slot23zero, exact same
three-part unit on actual bill1/1/1, saved/live23 and one debit all pass. Three source-derived clear cameras retain
≥25mm lower-bound lens/near-corner clearance,0containment/ray obstructions,25,888–26,212 real triangles each,0callbacks
and exact lens/card/projection restoration. Root inspected all3PNGs: package meets pixel bill from aisle/rear, raised
view shows wings/shop context. Pale small package blends with pale stock; no readable label/full natural-art claim.

All gull GPU work is now CLOSED. Agent curated `docs/qa/gull-food-runtime-2026-11-28/README.md`,84files/6,061,256bytes,
47lossless gzip outputs,15selected original PNGs and exact capture/helper/protocol snapshots;6external movies and53
other PNGs pinned. Root read README and verified all83payload FILES.sha256 entries. Actual c71 full-stock,2a full-market,
945 current compiled and52d isolated source evidence stay distinct. No existing harness/tool output was edited.

Beer has ONE heavy CPU slot for the authorized focused control/candidate validation: unchanged can/handoff/grip files
then official targeted DrinkCan/DrinkCanOpened report with original recorder and fixed baseline. Control can session8132
closed0,9/9 in166.9s, and handoff96023 closed0,11/11 including24ownership pairs; control grip5346 is active. Diagnostic
contact0.0mm across nine standing bodies is not a replacement for the complete suites, which passed as stated. No
candidate runtime or audit result yet. No new generator, render, source/key/baseline change or promotion. Full principles/
guard remain separate. Foot revision02 source preparation/review continues, no physical run; quiet fixed-stance anatomy
is not guaranteed by reach/per-frame continuity alone, so absolute local and tibia-axis twist data will be exposed.

### 12:12 UTC · pitch pilot rejected; exact native foot forecast passes; physical03 still prepared

Current local HEAD is e6874b3bddfed37f27c82ed237e26b24656aa7c0 (compiled gull food/shelf evidence); source/runtime945/DRf
is unchanged. All GPU jobs are closed. Root found one tool regression from private perspective lenses: the authored
flicker audit selected any far PerspectiveCamera and could retain a creature crop camera. Its capture selector now also
requires main layer bit1; no product/runtime file changed. Syntax and existing flicker suite3/3 pass in
`/workspace/gull-perspective-flicker-tool-r1.log`. Other in-repo scene camera selectors traverse actual scene cameras;
private crop lenses are not scene children. Root checked runtimeSourceHash still945 after the new QA documentation.

Both isolated native can graphs completed all8 authorized validation commands, with source/native/dependency/test/tool/
live-output/fixed-baseline integrity stable: can9/9, handoff11/11, grip4/4 PER graph. Official reports have identical42
statuses:8unchanged FAILs,0added/removed vs control, both fixed-baseline+3. Candidate worsens the actual Johansson handR
release start edge sealed.523→.547, opened.574→.590, peak.94→1.04rad/s; handoff angular-step change.0560891→.0571012rad
(both below unchanged.06). Root REJECTED clean pitch candidate2ff7 for promotion. No live generator, motion, solver,
key, baseline or published asset changed. Completion `/workspace/johansson-checks/can-native-bake-r1/validation-completion.json`,
comparison `native-runtime-validation/{REVIEW.md,official-audit-comparison.json}`. The CLI's actual report name is
animation-audit.json; a metadata reader's initial wrong report.json path was corrected without rerunning validation.
No full principles/full guard/rendering ran for this rejected pilot. Agent handoff_source_review is curating a compact
explicitly REJECTED `docs/qa/drink-can-pitch-pilot-2026-11-28/` bundle; do not confuse those data with product keys.

Beer is now lightweight saved-data/source diagnosis ONLY. Existing lip-owner traces cover Johansson.533–.883 and Vy
pocket1.917–2.4; late8.55 stage traces are rejected no-bias/single-target experiments, not production. Production late
quaternions exist but desired-target/subpass fields are absent. The old 'actual-caller' audit emulates actors.js fitter
order; it did not load/execute actual createAvatarActor/updateAvatarActor. A minimal genuine opened-can actor oracle is
being prepared with normal public API and194-file immutable import graph matching the receipt/current product. Raw
motion remains original73945, not fresh native control435b. No new replay authorized yet. Passive stage readers must not
refresh world matrices or change solver equations; an uninstrumented actual actor reference must prove observer neutrality.
Random/lively constructor/time fixture inputs must be explicit. Early saved production data localizes extra elbow
velocity-step amplification mainly to first geometric reach on top of native turnover; soft/terminal/caller is not its
early cause. Stable a0/ease1 and inactive terminal matter; no global bias removal is authorized. Vy hand-middle audit
metric is distinct from wrist and must not be mislabeled a wrist-position solver defect.

Foot revision02 frozen at `/workspace/johansson-onsen-clearance/turn-source-review-02/`; core static review in
`PHYSICAL-CORE-V02-STATIC-REVIEW.md`. Root/reviewer read exact bounded native-history test, observer-only source diff,
forecast and99-file graph. Root executed ONE runner0614204580f4fd93d1deb051a833d8c27d8d1c0ba71c7ebf1096248ff1bd80a9:
`python3 /workspace/johansson-onsen-clearance/run-native-conformance-v02.py`. Exit0 in.744s;150fixed60Hz Thuan stand/
walk/start/stop/restart ticks, exact private state maximum0, relative FK1.36e-16m, q4.21e-8rad;104before/after digests
unchanged, observer-only provenance stable. Results `native-conformance-v02-run-01/{integrity.json,native-conformance.log}`.
Actual phase/moving/yaw were identical declared inputs: this DOES NOT prove phase clock, scalar floor height, contacts,
route, anatomy, C2 landing or the ferry fix. All older physical failures remain authoritative.

Physical02 review found time-indexed first-resume admission was missing (distance-index inversion accepts the wrong
filter history), extra held completion frames/dt need counting, release blended down before a full-owner neutral return,
shared finish ignored pending cancel(false), cached object identity could clobber a foreign prepared owner, and captured
moving support frames were held static only in admission. Revision03 is being prepared separately with exact tick/time/
selfDistance/private-state checks, neutral return before the existing.35 release, acknowledged cancellation and real
owner-scoped restoration. Need explicit first static-support scope or correct moving-frame readmission; no anatomical
twist bound exists to borrow from knee flex. No physical03 import/run or product patch authorized. Next execution
priority is ONE reviewed bounded actual-shore Thuan proof after exact core/driver/graph review; all original guards,
default references and whole-route coverage stay intact or explicitly separate from a new smaller diagnostic.

Main/remote remain untouched; original beer-booth merge, all-body/manual/other-port ferry verification, Tama sitting,
remaining animal polish, stage5, full publication guard and owner-gated new creatures/opengame remain open.

### 12:30 UTC · genuine can actor observer is exactly neutral; physical03 frozen for review

Current HEAD de75f0516e22dccac2324e0bd6cd26d83eba29d8; authored/runtime source945/DRf is unchanged. The compact rejected
pitch-pilot bundle at `docs/qa/drink-can-pitch-pilot-2026-11-28/` is complete:51files/913,096bytes,48 archived outputs
(large motion/generator bytes gzip-only), original numerical/official reports and command logs. Root read README and
verified every SHA256SUMS entry. It is evidence of rejection, never active game keys. No source/baseline promotion.

Root reviewed the genuine actor protocol,141-line harness, three exact observer diffs and194-file/7,314,971-byte raw
graph at `/tmp/can-production-actor-causal-r1/`; independent handoff_source_review cleared the same pins. Harness SHA
fec8aff45f7207b3211557ac2a3f28abece62f2a47413cf92f917e36736ce0e7. ONE uninstrumented control session46985 and ONE
observed session68014 both CLOSED exit0. This uses actual createAvatarActor/updateAvatarActor, original lively/default
constructor, declared Park–Miller seed7 before imports,90 warm plus348 public opened-can ticks, fixed heldPortion1 and
explicit60Hz time. It stops at elapsed5.8/raw~9; it is not full expiry or whole-move acceptance. The three modules only
read precomputed scalars/locals/cached matrices: no matrix refresh/world getter, solver reentry or random draw.

ONE read-only comparator77ad0a920d65ad309e1fda7fa55d13a3928003b3f3c4abb341f30f3510f66633 CLOSED exit0,1390 gates and
0errors: exact whole7,896,625-byte core JSON/parsed438frames SHA40fc68832cde10611c4caad0514a371ce059ef7fd4abab10d24fc36ef69fc270,
all782 RNG values/original JS-array bytes SHAc8d5025e…3ed70,193actual loaded module URLs/raw hashes/order,194raw/eval/current
pins plus generator/fixed baseline unchanged. Only the3declared evaluated observer modules differ. Traces0/1870.
Durable result `neutrality-comparison.json` there. Offline causal analysis is now authorized; no replay/bake/source edit.
Stale cached matrices must stay stale in the observer; physical FK can be reconstructed offline from retained locals.

Saved early production data locates extra elbow velocity-step amplification in the first geometric reach: at.816667,
native.881588rad/s vector-step becomes1.151536 after first reach, then1.151546 after twist. Native turnover already exists;
soft wrist/terminal/caller is not the early source. Near-extension is disproved in this window: target slack74–92mm,
elbow bend67–76degrees and pole projection122–134mm, with no reach clamp. At raw.8 the2.700mm projected bias turns the
bend plane.640degrees. No arbitrary bend guard/global bias removal is justified. Vy solved wrist.614878152m matches
size-adjusted wrist arc.614878110m; audited HAND MIDDLE.645073333m is a different point. Steady and pocket positions are
separate remaining decomposition, not proof that the wrist solver misses its target.

Physical ferry03 is frozen and UNRUN at `/workspace/johansson-onsen-clearance/turn-source-review-03/manifest.json`,236
input copies and7syntax passes. Start REVISION03-PHYSICAL-PROTOCOL.md; runner fac8d670a3228567cffe2567e9f9e4a2685e5ee73b4892821a44738bd00096d3.
All54 original assertion calls retained verbatim, plus explicit accepted turn phase, zero actual-turn root travel,
fixed drawn shoe/support-frame targets, support-relative C2 and absolute twist/worst-pose diagnostics. Root and
turn_contract_review are reviewing the time-indexed resume/rest, full-owner return-before-release, cancellation/token
ownership and explicit static-support scope. Parent spotted cumulative floating elapsed can add an endpoint tick;
an unapplied integer tick amendment is being prepared separately. No physical run authorized, no product promotion,
no anatomy/visual/all-body acceptance. All original failures remain retained. All GPU jobs remain closed.

### 12:43 UTC · first physical04 run fails before a walking frame; can release source isolated

The accepted integer turn/rest tick correction and passive pre-guard/throwing-update snapshot are frozen separately
at `turn-source-review-04/manifest.json` under the external ferry workspace; frozen03 is untouched. Root and independent
reviewer checked all236 live/archive hashes, exact3clock hunks, pure cached support/native readers, and all54 original /
62 revision03 assertion calls. Runner8786fe9efa13cf0f9cc0cbfca5e2bea69ba89f83f0520c401036a7f29e7e3dff, graph
6449f4dfb7a44fdc51ebc113913f6f1c627463841795aac8b0c79a3b8575d1aa, helper97b9236e…e179. Static review is
`PHYSICAL-AMENDMENT-V04-STATIC-REVIEW.md`. Root ran ONE exact `run-physical-shore-v04.py`, session28850 CLOSED exit1 in
2.325s;242 before/after inputs unchanged. Results `physical-shore-v04-run-01/{integrity.json,physical-prefix.log}` and
console `physical-shore-v04-console.log`. It fails BEFORE ANY WALKING FRAME in prepareSurface: original body-derived
route cap assertion sees plan===null. Failure snapshot is correctly null; no turn, supported return or contact proof ran.

No retry, guard relaxation or product change. The fixed-v02 planner now places a neutral rigid shoe while retaining
the old animated-sole-derived hip profile/40degree preferred posture. The earlier native conformance used the old
stopped/rolling planner and did not validate new fixed-plan feasibility. Constructors/gait constants remain unchanged.
Exact flat/slope quadratic or shared-stride rejection is not captured yet. Parent is preparing one small old-rolling /
new-fixed pure-planner diagnostic with actual Thuan/ramp inputs before any proposed posture or geometry change.
Cancellation's deferred-completion continuation gap remains separately queued; no cancellation acceptance claim.

Actual neutral opened-can trace offline analysis now identifies the late physical source. At raw8.55 local handR
vector angular-velocity-step is .289799 authored→.303024 main→.516318 at FIRST terminal world-orientation restoration
→.539347 first twist→.541325 final. Terminal keeps hand-in-chest orientation within1.053e-9rad; Rarm after terminal,
animator and real actor are exactly equal, with no actual fitter during the43-frame release. Deleting restoration would
change the can's authored orientation. Target reconstruction respects manual prop.matrix and matches cached chest to
3.47e-18; final rim/wrist satisfy existing weighted target within1.5e-7mm. Body/socket adaptation on Johansson is0.
Existing terminal correction3.134→7.527mm between8.533/8.55 follows changing target/error, not contact derivative:
Δerror contribution .19785m/s versus .01144m/s opposing Δcontact. These vector norms are not additive budgets.

Original CANKEYS8.57→8.62 (realized8.5667→8.6333) move side−.008k→−.055k, away.006k→.03k and tilt88→74degrees while
the widened owner is still strong. Physical native departure3.767→9.972→16.203mm at8.533/8.55/8.5667 requires sharper
local wrist counter-rotation. The late arm is nonsingular (25–45mm slack,39–52degree bend). A minimal explicit authored
CAN-release proposal is authorized as source-only, preserving head/body/FK/cues/full contacts; no bake/runtime variant
yet. Composite madeRimOff/contact mapping is being reconciled before source retiming; no contact algebra change.

Independent early saved-data analysis also finds interpolation mismatch: pathAt linearly interpolates wrist reach,
poseAt SLERPs native joints. At.816667 desired chest-relative midpoint chord error .000825944mm versus native FK
.377483580mm (.783333:.000582033/.240867933mm), corresponding to small-knot/larger-midpoint reach corrections. This is
separate archived corrected-caller evidence, not another genuine actor take. No replacement interpolant/bias guard is
accepted. Independent report `/tmp/can-production-actor-local-stage-review-r1/REVIEW.md`; actual target rows under
`/tmp/can-production-actor-causal-r1/offline-causal/target-geometry.json`.

Tama source-only preparation `/tmp/tama-sitting-source-proposal.md` identifies a rigid198mm rear capsule that merely
rotates/shrinks; a real folded sit needs a rear joint/paw chain and supported entry/exit, not more whole-leg rotation.
No Tama edit/render or new creature began. Original queue, source945/DRf and publication hold remain unchanged.

### 12:52 UTC · flat fixed-stance infeasibility measured; explicit can-key pilot ready

Root and independent reviewer cleared the tiny planner diagnostic: runner6efe2119ac38ce4579e5788dab12f002ddc81d3191307081a07ee8aa9cec3b0c,
entryea3b4e9b…d52f8, graphf4eb5fa0526b7b1eb4eca8ae1b78cb3d4db88291e7b2027abaf69278ede9ed5a and exact five observer/import
diffsed38fb60…ff41f7. No arithmetic, guard or planner return changes. Root ran ONE `run-planner-null-v01.py`, session50361
CLOSED exit0 in2.27266s:248 inputs unchanged, diff stable, rig unchanged/common native templates exactly equal. Results
`planner-null-v01-run-01/` in external ferry workspace. It reproduces fixednull and old rollingD.336571/cap.399623 with
the exact actual animator configuration. No physical route/turn/rest frame ran.

The reject is FLAT support, not tilted: L u1/6 has hipY.548103, rigid ankleY.079645, y−.441547, lateral.030433m,
guard.4424096m and discriminant−.000655392. Old rolling ankleY.160827m is81.18mm higher. First-row necessary lowering
.185578mm is not full-cycle feasibility. Offline full121-row L minimum is1.065641mm at u.2 (10invalidrows); the matching
R single-row1.019823mm uses source-derived mirror-identical soleY, explicitly not another observed flatshoe sample.
Even whole-cycle necessary1.065641mm only permits simultaneous flat stride ceiling.1517815m/cap~.1802m/s. New fixed
model preferredD.3404831m requires13.586880mm extra constant lowering/40.497670mm total by interval arithmetic. Those
are measured geometry tradeoffs, not an approved posture or C2/anatomy result. A consistent body/span proposal is next;
runtime/foot local plans must share the same posture and cannot hide invalid normals behind a fallback.

Separate neutral basis defect is confirmed from actual authored geometry: shoe toe+Z (build.js571/1184), skeleton bound
before avatar.root yawπ(2423). Planner includes this rig basis; helper neutral−Z mapping reverses it byπ. Use shared
actual planner stance orientation transformed from canonical−X into actual forward, retaining slope/root basis. No fix
or physical retry yet. Independent source diagnosis `NULL-PLAN-V04-SOURCE-DIAGNOSIS.md` preserves227 unchanged common
f146/04 inputs. Old native conformance remains narrow; it never proved this new fixed-plan feasibility.

Compact genuine actor QA is sealed at `docs/qa/drink-can-actor-diagnostic-2026-11-28/`:46files/4,218,805bytes,43 exact
original artifacts, one full core plus all1870observations losslessly gzipped. BOTH original identical cores remain
externally pinned; all388 frozen raw/evaluated source files and protected production identities remained unchanged.
Root read README and verified all45 SHA256SUMS entries; independent text review found no scope blocker. README's
unstaged/uncommitted wording records curation time. Root additionally checked every194 raw graph file against actual
Git011faa6ffd4ff0f51a3303b5f5a1f29c09b44c17 blobs (0mismatches), receipt included. Late actual versus early/Vy emulated
evidence is explicitly separated. No motion acceptance or source repair follows from neutrality.

Composite `(1-on²)*V` departure mapping is validated on43actual rows to4.46e-6mm. At8.55 the relative-departure
vector-step contributions have magnitudes .0626076m/s from authoredV and .0231781m/s from envelope, not an additive
scalar budget. Minimal explicit CANKEYS candidate1f440a2a84133c89192a11c407ce7ab35214f7faec5bbb103a7f08231fe45d6f
changes8.62 to76degrees/away.025k/side−.025k and adds8.70:64degrees/.035k/−.035k, preserving8.57/8.82/8.96 and every
other source AST. Diff f09ae8ce…61fd4. Control-polygon composite secant prediction .588010→.372681m/s is NOT actual
Blender/runtime easing proof. Original pole sample union visits8.7 and8.700000000000001 at the same native frame;
that declared extra authoring-key dependency remains, with no generic helper refactor. All native effects must be
measured, including outside the source interval; no right-only/contained-motion assumption.

Fresh isolated Office/Town candidate is READY at `/workspace/johansson-checks/can-release-key-bake-r1/`, Officee851a0 /
Town48e44ec plus1021 exact original receipt inputs except1f440generator, original73945/14d, baseline47fd,168 copied
dependencies/408938manifest and reused CLOSED0dd9 control5outputs stable. Blender4.3.2/Node24.22.3; same normal official
command/no flag/cache/wrapper/sheet. Root authorized ONE candidate bake as sole GPU/heavy job, waiting for processID;
no tests/audit until native/choreography/input review. Closed0dd9 control is not rerun. Foot stays source/cheap offline
only during bake. No live generator/motion/solver/baseline, main or runtime945/DRf changed; all original queue gates persist.

### 13:06 UTC · new key bake/native checks closed; candidate tests active; fixed-foot05b proof preparing

Root committed genuine-actor QA/continuation locally at b8b724e; no product change. ONE exact normal1f440 candidate
bake session14702 CLOSED exit0; completion at `/workspace/johansson-checks/can-release-key-bake-r1/completion.json`.
Motioned4f734f00378e934bea0b9546df14ce6ef25fcdd0f338a1fc9744951afe534c, verifycca730ea…a29780f; all other1021 source
inputs, original1f440generator,168deps, reused control5outputs and live0dd9/73945/14d/47fd unchanged. Fresh kit15aec exact;
fresh GLB only2garment UUID extras differ, all other JSON and12,065,420 BIN bytes exact. A metadata reader's initial wrong
assumption that verify belonged to the source inventory was corrected as a separate pin check, no generation retry.

Read-only three-way native report `native-numeric-ab-r1/report.json` keeps original73945 versus fresh0dd9 separate.
Choreography/cues/contact/events/duration/fps/sample counts exact; ONLY native right arm changes, measured8.2–9.1667.
Head/neck/body/left arm exact. Native handR vector-step at8.5667 .289915→.148183rad/s; shoulder release max1.436→.818987;
elbow8.6 1.025592→.549273. Tradeoffs retained: elbow native260 .394159→.536709 and wrist9.1333 .5200017→.5200281.
No new whole-clip joint maxima; native full-contact/anatomy unchanged, not a runtime2mm/C2/art claim.

Root reviewed5,381B static saved-curve reader0e4a02ff…3b68b6 and4pins. ONE read-only Blender14749 CLOSED exit0; no
frame_set/save/export/render/Town import; both blend/executable/script hashes stable. `native-pole-curves-r1/report.json`
retains20channels. Lpole/LIK exact; all3 Rpole curves change despite183keys each, sampledchanges Blender245–284/raw
8.133–9.433. Peak local-axis deltas6.249/9.081/7.388mm at8.733. IK.R76→77keys. New target and duplicate-normal-frame
history are coupled; final curve records do not isolate their contributions. No counterfactual bake authorized.

Root authorized FOUR unchanged candidate validation commands sequentially with fixed47fd, unchanged tests/tools/deps/
native/source pins: drink-can, handoff, grip, official2move report. Closed control is reused. Candidate can27950 CLOSED0:
9/9 in163.1s including seated/custom/whole-cycle bounds. Rounded standing diagnostics0.0mm over174contacts are not exact
zero claims. Candidate handoff42867 ACTIVE; grip/report NOT STARTED yet. One heavy CPU slot, no GPU/browser job. Parent
beer owns polling; do not duplicate. Stop on a real nonzero; audit exit0 is report completion only. No full guard/render.

Ferry fixed-stance proposal is approved ONLY as an external prototype: derive common posture for actual fixed L/R flat+
tilted support at native-preferredD.340483106, not a magic Thuan height/short-step patch. Finite convex lower-root fit on
actual horizontal-reach offset domains, followed by BOTH-root/full original squared-distance verification. Explicit
prototype authoring budget[p40,p40+(L15−L40)] yields Thuan26.910790–50.004046mm; selected40.497670 fits. This is not a new
anatomy limit. Exact same posture/span propagate through local plans and all future/rest/turn/body references; invalid
owned local normal throws, no ||prepared fallback. Shared planner stance quaternion supplies root-aware neutral poses.

Frozen new05 was source reviewed, but its inherited default span clamp could silently shorten approvedD; preserved05a
uses exacttargetSpan and strict rejection. Inherited normal.toFixed12 cache could alias a distinct plane at zero margin;
preserved05b uses lossless canonical component key and import forwarding. All7 frozen05b pins checked by independent
reviewer; direct05→05b diff is only those2corrections+3forwarding lines, basis unchanged. Native template/basep40 remains
immutable. Durable `FIXED-STANCE-V05-SOURCE-MATH-REVIEW.md` in external ferry workspace. Root/scale/in-place geometry
mutation invalidation is outside this first fixed-construction Thuan scope. No planner05/05a/05b import/run yet.

Parent/child drawn_test_geometry are preparing ONE actual L/R sole/basis +121sample planner conformance harness/graph/
integrity runner; drafted runner is explicitly UNPINNED_DO_NOT_EXECUTE until final review. No new physical prefix.
All original54/62 guards, old failures, moving-support/variable-dt/other-body/port/manual/cancellation/anatomy/art gates
remain. The107degree fixed-foot candidate is still anatomical UNREVIEWED, regardless numeric reach. Original queue,
source945/DRf, main hold and owner-gated creatures/opengame remain unchanged.

### 13:14 UTC · release-start symptom clears; first05b static run stops at stale skin oracle

All FOUR1f440 candidate validation commands are CLOSED exit0 with final `validation-completion.json` under
`/workspace/johansson-checks/can-release-key-bake-r1/`: can9/9, handoff11/11, grip4/4, official report complete. Handoff
42867 and grip69412 closed0; audit67260 closed0. All1021 candidate/native/168deps/test/tool/fixed47fd/live0dd9/73945/14d/
closed-control5outputs/pole-query4inputs stable. No process/GPU/browser reservation remains. Handoff angular-step max
.05608910462219844→.0569459768rad stays under unchanged.06; other named maxima match. Reportb2b652ce…3b9f88d retains
42statuses/8FAILs and0tuple additions/removals versus control; scoped fixed+3/−5 remains.

IMPORTANT: unlike rejected2ff7 pitch pilot,1f440 REPAIRS the targeted Johansson release-start criterion inside each still
failing ease tuple. Sealed failures3→2, opened2→1. Old hand-start ratios.523/.574 at8.533/opened5.333 disappear from the
failure lists; candidate opened worstEdge.377 is elbowR, not a new hand ratio. Official payload only stores failures;
no new passing hand ratio is fabricated and no recorder is rerun for it. Segments45→44/33→32 retained. Remaining
Johansson: sealed early elbow end.653 at.783 and hand step.651 at6.633; opened SAME raw first-pull hand step.666 at3.433.
Vy passing ease slightly worsens; Jo/Sverker opened arcs merge5→4, final.432/.438 still pass. Exact comparison is
`native-runtime-validation/official-audit-comparison.json`. Root SELECTED1f440/ed4 as incremental release fix pending
full principles/current actor/visual review, NOT accepted/promoted and NOT rejected solely for unchanged tuple counts.
Outputs frozen, no new R-release bake. Next necessary source/data diagnosis is raw6.633, then early sealed/Vy. Beer is
preparing ONE passive6.25–6.95 window on unchanged73945, reusing the already closed438-frame raw actor control/RNG/
sources; oldr1 remains untouched. No new replay/variant/bake authorized yet.

Foot05b core/source/math cleared; final proof a01 adds exact reference private-history and cold/explicit local landing/
all121stance comparisons. Independent recursive query/hash-stripped import audit found ONE old manifest omission:
src/people/navmesh.js imported as?snappy=1; its queried layout dependency was already pinned. Original declared-input
hash receipts remain valid but are NOT exhaustive-transitive-source claims. Old receipts/failures are unchanged.
Integrity-only a02 adds the physical queried module and recurses; independent BFS229actual modules has0uncovered,
all literal dynamic targets pinned. Root also checked all245manifest hashes; four-pair source diff and exact3assertion
additions match. Final runner e749f6993d04770c5f8d1477dd03cbd3ac6581de8e565927accc0ae1c0d98302, graph
03732401258da50b541a9e1dfcbf749dab102fd6479f67ef48dbda51c2caabf7, entry163b191d…34d8899.

Root ran ONE `run-fixed-stance-v05b-a02.py`, session37509 CLOSED exit1 in2.1383s;259 inputs unchanged/diff stable.
Result `fixed-stance-v05b-a02-run-01/{integrity.json,fixed-stance.log}`. It stops BEFORE prepareSurface/planner checks:
independently decoded initial ordinary global sole minimum.2046554673m versus actual floor.098m. Both initial rig/private
histories already match04 exactly, but the new skin observer has no renderer-equivalent final transform pass. No
posture fit, reach, basis, physical frame or action was accepted by this failed run; no retry.

Root+peer source diagnosis confirms cache/ordering hazard: Three SkinnedMesh.getVertexPosition/applyBoneTransform
uses cached bindMatrixInverse; only SkinnedMesh.updateMatrixWorld refreshes attached inverse. Grounder changes rootY
after world reads, and springs ends root.updateWorldMatrix (does not invoke that override). Harness captured foot
inverse before later localToWorld/getWorldScale refreshed different branches. Normal renderer calls scene.updateMatrixWorld
(Three30011). a02 did not log matrices, so exact numerical decomposition is not yet observed. Durable source diagnosis
`FIXED-STANCE-A02-SKIN-ORACLE-STATIC-DIAGNOSIS.md`. Parent is preparing NEW observer-only fixture stage with the normal
render-equivalent transform pass, pre/post cache+sole evidence and unchanged local pose/private-history assertions.
Strict floor.098/reach guards stay; no re-grounding, extra animation frame, source core/posture patch or physical prefix.
Root/peer review+fresh pins required before ONE amended static proof. All original scope/publication gates remain.

### 13:30 UTC · static05b passes; full prefix finds first-swing knee fault; tiny lip owner is traced

NEW fixture-only a03 reviewed by root/peer: actual cached pre-decode uses getVertexPosition + stored mesh.matrixWorld
with no getter/update, one normal scene.updateMatrixWorld(true), post caches/attached cancellation plus unchanged both
rig locals/private histories, then original floor/reach checks. Runnerab99ea67…e05b8e9, entrya25587f7…7950e71,
graph245eba13cc5…86b6e6. Root ran ONE `run-fixed-stance-v05b-a03.py`, session18328 CLOSED0 in2.20095s;262 input hashes/
diffs stable. Before decoded minima BOTH.20465546726858191→post.09800000000000005; independent.09800000000000006.
This numerically confirms stale skin-cache oracle, no physical re-grounding/source change. PlanD.3404831056671889m /
P.040497670094602485m. Independently observed1800 rigid verts per L/R shoe; all484 retained strict15degree rows pass,
flatL minimum margin0, flatR.135699mm, actualtiltL/R29.447/29.676mm. Five basis cases admit; actual Minato normal with
cross-slope entity forward−Z explicitly rejects; six invalid requests reject. No contact/action/C2/anatomy proof.

Root+peer then cleared ONE full original strict Thuan prefix, ONLY actor import04→05b, no other driver/controller/
update/oracle/guard/coverage change. Runner e524f995a15556456a879d237f9e0d7a540494edf2ce97c921e755727bfea882, entry
1780fbc5…4a5948b, graph243010d5b33…108e0ce. All54 original/all62 later assertion calls retained;236 actual reachable
query-stripped modules covered. Original physical driver already refreshes initial/per-frame matrices before its real
shoe oracle; a03 fixture stage was not added to motion. Root ran ONE `run-physical-shore-v05b.py`, session52655 CLOSED1
in4.00275s;255 inputs unchanged/source+one-import driver stable. `physical-shore-v05b-run-01/` preserves log/integrity.

FIRST FAILURE f37 on shore APPROACH, before ANY turn: kneeR quaternion step.14146145983192313rad exceeds unchanged.12.
Previous f36 actual launch phase1.6163848; f37 phase1.6785534, self speed.404267m/s. R free swing is clamped to15degree
reach, gap64.6micrometres; L fixed stance26.26degrees with exact full shoe. Full failing current rig/native/contact/
matrices retained pre-guard; last ordinary frame logf36. Turn stage/candidate null. Original hip-velocity and geometry
guards had passed before knee assertion; no whole prefix, turn, arrival/default or ferry acceptance. No retry/variant.
Parent+peer are doing SAVED-DATA/source diagnosis only. `PHYSICAL-V05B-F37-SWING-SOURCE-DIAGNOSIS.md`: ordinary swing
admits sole clearance only, then projects an unreachable free target to current reach; turn/rest paths instead reject.
Quintic foot starts at zero world velocity while root keeps moving, without transient/native-history/reach admission.
Startup standing restLanding is not automatically the steady-plan offset. Static484rows do not prove that anchor or
free swing. Need actual swing+support/body admission/reserve, not quiet-guard loosening or relabelling a loaded foot.

SELECTED release QA complete `docs/qa/drink-can-release-selected-2026-11-28/`:57files/1,384,248bytes,54exact artifacts.
Root read README and verified all56 SHA256SUMS entries; peer content check clear, curator separately rechecked ORIGINAL
2060 expected numeric pins/168deps/all copies+gzip/protected sources (not just a repinnable metadata dictionary).
Status remains selected incremental repair, +3tuple failures still block overall acceptance; missing new passing ratio,
all native/runtime tradeoffs and duplicate pole-history coupling are explicit. Large native assets remain external.

ONE first-pull true-actor observer ran after root/peer 3window-hunk review: new harness44a6a47d…de28d3, unchanged c811
194file graph/raw73945/0dd9, same public seed7/default lively438frame fixture, REUSED original raw40fc control, no raw
rerun. Parent owns session47425 CLOSED0. ONE comparator4496457b…6f8e0c4 PASS992gates: whole7,896,625byte core40fc,
all782 RNG values/hash and193 raw URL/hash/order exact, all source identities stable. Trace eligibilitySHA9781fe07…cd5e4eb,
1733events =1727 eligible in43actual t6.25–6.95frames +6explicit adapter events on2approved boundary frames. Gates at
`/tmp/can-production-actor-first-release-r1/{neutrality-comparison,trace-eligibility}.json`. No active process/GPU.

Actual raw6.65 hand-step CAUSE FOUND: at t6.616667 terminal contact7.2238e-32 requests only2.8174e-40m point motion;
stored aim==point and targetWrist==wrist exactly. Yet unscaled discretionary pole bias projects1.626mm across a healthy
124mm elbow projection (76.77mm reach slack/68.77degree bend), adding.0101405rad local wrist rotation. At next t6.633333
owner becomes exact0 and bring returns early, so that finite null-space pose disappears; final deltaomega peaks.702055
at6.65 versus.195607 on the captured preterminal trajectory. Main/native/soft/actual adapter are not this discontinuity;
no keyed fitter ran. This is loss of the previous tiny-positive-contact pose, not a new6.65 restoration. Old late-owner
on*w correction/twist authority did not scale this separate additive bias term.

Root approved PREPARING one minimal external retarget candidate, no test/replay yet: optional final bring biasWeight=1,
multiply ONLY3mm term by it, ONLY terminal can call passes its existing contact. No threshold/skip/stable-mode/global
bias removal/on²/world/twist/search change. Preserve SELECTED1f440/ed4 as implementation base; generated motion does
not need another Blender bake. Full-contact equations unchanged is NOT proof all full-contact poses stay bit-exact:
chosen-history effects must be measured. Proposed next gate is genuine selectedM-ed4 unobserved actor control plus
patched actor A/B (new raw control needed; old40fc uses73945), then unchanged candidate24/official2moves if review clears.
No live source/asset/baseline change or publication. Root also suggested source-only FK-reference rest-layout metadata
from the official generator to solve the separate early linear-path/SLERP mismatch, no implementation authorized.

### 13:54 UTC · first-pull diagnostic archived; selected runtime bias A/B passes

Root read `docs/qa/drink-can-first-release-diagnostic-2026-11-28/README.md` and independently verified all23 SHA256SUMS
entries. This24file evidence archive preserves the unchanged-product first-pull diagnosis, corrected independent
geometry and historical NOT RUN preparation documents. It is not a new replay or an accepted product repair.

After source/peer review and frozen pins, root authorized exactly one unobserved selected-ed4 control/candidate pair
and the saved comparator. The terminal-only runtime candidate7936 weights ONLY the existing discretionary3mm pole
bias by its existing contact. Recorder9338, manifest6457, protocol144d and comparatorae878 were frozen before execution.
Beer owner reports control34110 and candidate70552 both CLOSED0,570frames each through natural expiry413 and tail;
comparator94667 CLOSED0, all110,498 input/RNG/source/clock/strict-physical gates pass,785 RNG draws identical. No GPU.
The measured first-pull hand deltaomega improves at6.633333 from.594992 to.013274rad/s and at6.65 from.702055 to.195607.
All173 actual full-contact chronological joint/prop poses are bit-exact. The larger342 full-owned set includes intended
partial-contact arm changes(max.015815rad), with can-position difference at most1.72e-11m. Whole-clip hand/elbow maxima
stay unchanged; the selected late8.55 hand deltaomega worsens slightly.461890→.469721rad/s. Do not omit this tradeoff.
These results are parent-reported here; root has not yet inspected the new report bytes. Fresh isolated selected
1f440/ed4+7936 unchanged9can/11handoff/4grip/official2move commands are conditionally authorized, not a control rerun.
Setup32146 CLOSED0; can suite35086 is running. No live product, generated asset, baseline or publication change.

Root read `ORDINARY-SWING-START-PROPOSAL-V01.md`: retain the real collision route before gait selection; genuinely
prepare both feet while stationary; derive an explicit route/footfall span at existing P; admit complete sampled
start/flight/landing/queue braking and stopped native fade. Illustrative .35m/phase0 produces D.233333 and a97tick
schedule, not hardcoded accepted numbers. Root authorized NEW EXTERNAL implementation/harness SOURCE PREPARATION
ONLY, pending concrete source/API and independent review. No physical replay, source promotion or variant tuning.
Actual ready native/contact history, raw targets, zero hidden lift/reach projection and every old guard remain required.

### 14:13 UTC · terminal owner selected; stationary preparation fails actual material pin

All FOUR unchanged selected1f440/ed4+7936 candidate commands CLOSED0: can35086 9/9(187.39s), handoff67232 11/11
(25.39s), grip88923 4/4(59.90s), official two-move73549 report. Reused closed selected control was NOT rerun. Root read
`/workspace/johansson-checks/can-terminal-bias-owner-r1/native-runtime-validation/report.json` SHA5060cd2c…fdf0f2 and
verified all27 used inputs. Every42 payload retained:21 changed numeric fields across9rows, FAILtuples8→7/no newtuple,
SverkerOpened/ease clears, scoped fixedbaseline remains+3/−6. Four old hand-step criteria clear, but NEW JohanssonOpened
handR step remains authoritative at printed elapsed3.967/ratio.500/by.40. That label is frame238, raw≈7.183333 because
the first played sample already advances1/60. Its different real seeded actor stroke7.083333–7.366667 has same peak
.799817544rad/s, Δomega.384625673→.399870800, ratio.480891768→.499952523. Do NOT substitute that just-under-.5 actor
ratio for the rounded official FAIL; official exact ratio/bounds were not serialized. No threshold/epsilon waiver.
Additional tradeoffs: handoff wristExcess.038773839544→.039573524678(<unchanged.05); selected late8.55 handΔomega
.461889923→.469720953; Sverker passingOpened edge.358→.380. Angularstep remains.056945976789(<.06). All arc,
anticipation/overlap/squash/volume payloads unchanged. Root SELECTS7936 incremental correction on1f440/ed4, not broad
acceptance/promotion. Root independently rehashed795 A/B input records, all110498 stored gates pass/0failure.

New QA `docs/qa/drink-can-terminal-owner-selected-2026-11-28/`:44files/8.64MB,41exact artifacts/13gzip +14siblingrefs.
Root read README, verified all43SHA256SUMS entries, directly compared all41 stored/decoded artifacts to ORIGINAL bytes
and all14 sibling stored/decoded identities,0mismatch. Manifestc2a20d9a…930ca6. Contains both actual570cores/fullraw
gates/details,7936+diff, allfourclosures, full42criterioncomparison/newD95report and separate selection receipt; old
pending statuses retained verbatim. Owned brief current status updated. Original product0dd/73945/d31/baseline47fd
unchanged. New `/tmp/can-reference-fk-source-r1/` is frozen SOURCE PREPARATION ONLY, manifest/sourcepins8e950ad1…052083:
generatorc48bec09/runtime2d221d4a/normalizer89884868. Root has NOT reviewed it; actual authored-vs-runtime rest-only
measurement sources/protocol separately proposed and UNRUN. No parse/import/bake/numeric trial authorized by this note.

Root/peer reviewed NEW unchanged05b stationary baseline: runnerabcc1ea8…0458df, entryb8b509ec…1a400f, graph24468eb5646…
418cc;7finalpins/all244hashes stable, peer272protected declaredinputs/query-stripped closure231/no missing. Exact6334char
original oracle prefix+10selected guard bodies remain. Additional original-material/fullframe invariant and fullblend
15degree reach reserve add readiness checks. Both rigs get explicitly documented normal render-cache stage; original
fullprefix stays frozen. One root command `python3 /workspace/johansson-onsen-clearance/run-stationary-baseline-v06.py`
CLOSED1 (synchronous execchunk7382a3),4.92078s,283inputs stable/272protected,0movingactions. Output
`stationary-baseline-v06-run-01/{stationary-report.json,stationary-baseline.log,integrity.json}` retains42rows+firstsnapshot.

ALL42 violations are original actual R supporting material/frame invariant. Original Rgap4.16e-17m; original Lgap
.9102675mm is ungrounded, explicitly not assigned loaded status. Rdrift FIRSTf0 .3351804mm, maximum1.0498289mmf5,
and fullblendf20 still.2208484mm away from original. Helper actualOwned then becomingtrue does not erase the slip.
All original quiet/contact/length/body/upright/scale and added fullblend15degree guards pass; private native histories
exact, phase0 allrows. Maximum hipvelocitystep.4159282mm under4.626292mm. Independent ordinary hipY exactly equals
reported native reference here; real hip equals reported native+pelvis+supportY, with wanted governing. This new result
proves stationary wait+blend1 is NOT genuine preparation readiness. No retry/variant/moving/fullprefix run follows.
Parent+peer are SAVEDDATA/source diagnosing and preparing ONE minimal genuine supported body/pole/foot transfer proposal
only: retain original loadedR frame BEFORE next native update, and let initially ungroundedL earn an actual landing.
No metadata recapture, relabel, pose teleport, extra guard slack or new physical trial is authorized.

Source-only allcaller inventory is durable in `briefs/FERRY-CALLER-INTEGRATION-PREPARATION-2026-11-28.md`, linked from
FERRY brief. Real Town fixed simulation vs once-per-render damped avatar updates is an unimplemented integration
boundary; every scheduled/crew/menu/manual caller needs exact once-per-owned-tick/selfDistance/deferred ownership.
It is not solved by this fixed60Hz onebody fixture. Stage5 bounded source review adds impact/contact coverage gaps to
its existing preparation brief (Stomp hip-only detectorN/A, HoldOn held-only/fist-envelope mismatch, Vy omitted from
toe-contact loop/ankle-only cap). No stage5 implementation/audit, new creature or opengame work. No publication.

### 14:35 UTC · actual reference rest measured; next export/preparation remain unrun

Root/independent can_fk_review read r1 then NEW r2 source-only reference-FK candidate. r1 stays frozen/unrun. r2 fixes
required-bone driver omission in the authored reader, separates source-default assumptions from stored RNA/channels,
rejects unsupported action FCurve APIs, and checks finite/invertible reference arithmetic before target/history writes.
No new Q normalization or animation tolerance. r2 sourcepinsbed0029e22e55b17f125e404effdddeb0f63cbcf341701e308b94ef8a33eaa2f,
generatora80e157e/runtimefdca2d7f/normalizer89884868. SharedFloat32/legacy/hybrid source review coherent; full numerical,
legacy/invalid-schema, contact and actual motion acceptance remain UNPROVED.

Root authorized/executed exactly THREE FIRST REST-ONLY commands, sequential/fresh, all CLOSED0: savedBlenderrest read
execchunk549993(1.283s), frozen7936 actualbodyrest build54fcfb(.654s), savedJSONcomparisona19ca0. No r2 candidate loaded,
animator, replay, new generator/bake/export/save/render. Source25pins and readout inputsets stable; Blender4.3.2, runtime
loads74frozenURLs/196inputrecords. Exact rootreceipt `/tmp/can-reference-fk-source-r2/measurement/root-observed-closure.json`
SHAb628bc73bd69b26d0cfc730e432b00b342cb0f4a911c71889c93a0126de9656c. Reports authored8271f88e/runtime7ab2cf08/
comparisoncb4abc18. All12parents match; allruntimeQidentity/unit scales; authoredworldidentity/unit/orthogonal. ZERO
requiredlocation/scale ACTION orDRIVER andZEROancestor scaleACTION orDRIVER. Source/runtimek1.048 EXACT. NONZERO largest
parent-local offset difference hips1.4464099758343361e-7m(.000144641mm), lowerLip2.7893938498314284e-6m(.002789394mm),
retained without an equality tolerance. Rawroot/hipsRNAidentity; hips4stored constantendpointquatFCurves/no modifiers/
drivers support source declarations but are NOT evaluated whole-clip proof. Root accepts this basis for NEXT source
preparation only. Beer preparing NEW properOfficeTown metadata-only normal-export protocol/setup on selected1f/ed4/7936,
witha80/fdca/898 and strict EVERYoldmotionarray/verify identity. NO bake/import/candidate trial authorized yet.

`docs/qa/drink-can-reference-rest-2026-11-28/`:29files/204KB; root readREADME/verified28digests and independently compared
all26artifacts to ORIGINAL bytes plus5sibling stored/decoded identities,0mismatch. Manifestf83d406b…27445. Source-onlyr2
and historicalUNRUN/UNAUTHORIZED docs are preserved beside actual laterclosure; no generatedM produced. Separately
`docs/qa/ferry-stationary-contact-2026-11-28/`:~340KB/19exact copies; root readREADME/verified21digests and directly
compared all19stored/decoded artifacts to originals,0mismatch. Manifest01045d10…3376a. Preserved FAIL/42rows, protocol/
entry/runner/244graph+old272declared receipts and diagnosis; full283inputtree remains external with honest limits.

Root/peer read minimal prep `ACTUAL-SUPPORT-PREPARATION-PROPOSAL-V01.md` SHA8bae4ceb…44b87 plus immutable owneraddendum
2d97502d…fc6a1e. Root authorizes NEW EXTERNAL v07 IMPLEMENTATION+stationaryCONFORMANCE HARNESS SOURCE PREPARATION ONLY:
captureoriginalR before nextnative update, keepRfixed, admit one real initiallyfreeLlanding at originalXZ, actualpartial
body/loaded-limit/supportY/hinge-to-forward pole and independentordinaryabsolutegrounded projection/privatehistory.
No extra cold warm frames/phase clock. Rejectforeignactions; readiness retainsbothcontacts/callback until explicit
handoff/consume. Alloldguards+zero hiddenfit/reach/solveclamp+originalRpin+actualLlanding+2stoppedrows required. Cold
entryC2 stays unproved without missing priorhistory. Existing fullnative forecast's imposedhipHeight−P is NOT this
partial-body model. No implementation execution/moving/fullprefix test or Townpromotion yet. Parent preparingv07.

Root SAVED-DATA R-only algebra (no helper/import/replay) uses unchangedv06 nativehips recovered from actualhip−pelvis−
supportY and the proposed originalRtarget. All42rows avoid the existinga+b−1e-5 solveclamp; first rawradialslack28.482575µm.
This is ONLY necessary Rreach context, notL/pole/body/wholeactionadmission. Corrected producer/output
`actual-support-prep-v01-R-clamp-saved-math-r2.py/.json`, execchunk20926b. r1's nativeHip field accidentally held ownedhip;
explicitlysuperseded by r2's separately labelled observedOwnedHip/reconstructedNativeHip. Arithmetic used the rebased
value; no physical rerun or parameter variant. Root also assigned source-only Vy pocket protocol preparation: actual
createBoughtCan→createAvatarJohansson(recipeVy).drinkBought public player path, NOT resident heldItemcan(openedfactory).
No Vy take, r2 activation, fullguard, baseline change, newcreature/opengame or publication. No active render/bake.

### 15:04 UTC · stationary preparation passed; metadata export and genuine Vy neutrality passed

Root finished the frozen v07 source/runner review, confirmed BOTH resident and player APIs forward begin/consume/
diagnostics, verified all nine final pins, and ran exactly ONE `run-stationary-preparation-v07.py`. Session27503
CLOSED0, 6.3722s; 42 actual rows/zero violations/finalReadiness true; all313 archived inputs stable, including283
protected v06 inputs. Root independently rehashed all313 current/before/after inputs with zero mismatch. Original
R actual material/full-frame drift max8.41e-15m; freeL lands tick21/.35s; genuine ready tick23 after two stopped rows.
Max actual joint .0567203113rad; actual hip velocity-step .415933635mm. Ordinary private state exact, predicted actual
hip errors at floating-point precision, no fitted/reach/numerical repair. Peer saved-output audit confirms original
raw console JSON equals parsed report. No consumption/movement occurred; owner preparing source-only next bridge.
Cold C2, original f37 swing, turn/retirement, all real callers/manual/other bodies/ports and visuals remain unproved.
L `exportOriginal.world` is floor-projected diagnostic, NOT original drawn material; independent harness refs remain
actual and preserve its .910268mm initial gap. Never treat its projected point as a planted L anchor.

Metadata export attempt1 logger53391/PID110764 CLOSED1 before generator open: Blender resolved script/workspace/
tools/blender/drink-can.py. Actual logger launched/workspace though Popen requestedTown. First failure retained under
`/workspace/johansson-checks/can-reference-metadata-bake-r2/first-native-failure-closure.json` SHAbb63065f…98aba;
status1472e239/logcb391150 and original loggerd7d81a50 unchanged. No output created. PWD cause is UNPROVED.
Root read minimal NEW loggere118311d6fd7379104a536f62e2e433e6f6aff53c49cefc1efa4946cc6e572d6/diff3aae7070…;
requires actual loggerTowncwd and records cwd/PWD, copied childPWD agrees, same nativeargv/source/checker, fresh2logs.
Root launched exactTown workdir:31679/PID111309 CLOSED0 15:00:05–15:00:29. Actualcwd=loggerPWD=childPWD=Town;
3480before/3478nonoutputafter stable. Sole normal browser/export window ended; no additional bake/control.

Root ran unchanged revised46eb postchecker ONCE actualattempt2status:74141 CLOSED0,12537checks/0blocks. Completion
`metadata-postcheck-r2/completion.json` SHA ff582c1137802585d0fdeec7862e97936e119b77f7f1976cbb60c0f5160f644b.
M26609cea51ce8265a98c89493ac2d1cc73e28c9dbba145cf30b260dc9e0a15f0; deleting ONLY referenceFK member bytes restores
whole exact ed4 JS; verifycca730 exact; kit15aec exact; GLBonly2permittedUUIDstrings differ/BIN12065420bytes exact.
Blendnew5d8c4918… hash retained, no nativeFCurve/key equivalence claim. Generator/runtime/normalizera80/fdca/898 still
EXTERNAL; liveproduct/945runtime unchanged. Native export may import fdca/898 with olded4 metadataabsent, not legacy
equivalence proof. Beer now prepares source-only meaningful legacy/invalid schema/sameFloat32Q independent FK tests;
no tests/candidate activation/actualcontact/fullaudit accepted yet. No thresholds/baseline change.

Vy player SOURCE package `/tmp/can-vy-sealed-pocket-protocol-r1` revieweda61ab6…34cf77,manifest4e5d733b…e07b,
recorderadbd325a/diff6dabc1dc/comparator9b191aa4 readroot+peer. Genuine actual createBoughtCan Shikuwasa350ml softdrink
(.066x.122, originalgrip/rim)→Vy createAvatarJohansson drinkBought with realportion1→0, normaldefaults/RNG7, no forced
animator/state/tab/caches. Rootcontrol80717 CLOSED0, inspectedactualfactory/lifecycle; thenobserve20221 CLOSED0; only
thencomparator14319 CLOSED0. Each810frames90warm+720play, exactcoreb3105e2ba4a354b4e3f6d02fce0e614f260a875b61641140da44e100d09237dc,
806RNG/202URLs/order exact. Actualwindow34frames464events; tabOff100/pocket151/disposal605/116ordinaryno-can tail.
No publicprivateclock fiction: actualt copied only1.9–2.45; independent repeateddt/publictransitions elsewhere.
Raw/evaluated203physicalfilegraph oldselecteded4/7936, referenceFKinactive, noinventory/wholeworld/resident claim.
Root authorized SAVED-DATA causal analysis only, samefixed3stepstroke/officialhand-middle, each3sizeContacts term in
its actualbasis/perframeparent/manualprop.matrix, no aliasnormalizationbug/replay/variant/render. Vy owner working.

Pending source-only tasks: v07→firstflight installed-contact bridge; referenceFK mathematical/legacy/invalid gates;
genuineVy savedanalysis. Scoped stationary and metadata QA being preserved; no activeGPU/browser/bake. Main remains
untouched; no newcreatures/opengame started. Complete authorised work; do not report the whole task finished.

Stationary pass archive `docs/qa/ferry-stationary-preparation-2026-11-28/` is37files/1,129,227bytes. Root readREADME,
verified36SHA256SUMS entries and compared ALL33 stored/decoded artifacts directly to their original files:zero
mismatch. Manifest51bbfb5d3c6c50831b2967004b17f1de37bb295bce0433c6f6a7cbbf589d341d. Full313inputtree stays external;
archive/README state exact reproduction limits and stationary-only acceptance. No new runtime build for docs.

Metadata QA now `docs/qa/drink-can-reference-metadata-2026-11-28/`:46files/898KB,41exactartifacts/10gzip/4siblingrefs.
Root readREADME, verified45checksums, directly compared41stored/decoded artifacts with original bytes and4sibling
stored/decoded identities, independently restoreded4 using only recordedmember byte span:zero mismatch. Manifest
c3d640f961064810547cb9466e8add066270502dafca2f5b5499f8b538675cba. Peer independently rehashed3484completionpins and
26historicalsealentries; no checker/replay/import rerun. Firstfailure/secondlaunch/historicalpendingdocs remain distinct.

GenuineVy saved analysis complete `/tmp/can-vy-sealed-pocket-causal-r1/REVIEW.md`493e6c0c…66c4, report97d5417f…37c5,
contacts-r2 911a6795…da6e, artifactpinsdbc15866…b001. Root read fullscripts/REVIEW/summary; rehashed6artifacts+11saved
inputrecords and independently recomputed five28point arcshares:raw.492297580→hook.496446539→ring.511211638→pocket
.613434948; final actual officialmiddle.622784571. Fixedstrokeplay116–143,actual1.9333333333333313–2.3833333333333298;
no resegmentation. Actualhandmiddle before reach already.532234153; main.644198170/steady.658115415/terminal.622784571.
Mainwristtargetresidual1.58e-8m. Earlyringstartanchor8.429mm matters althougheffectivelygoneatpeak; ownpocketenddelta
62.579mm compresseschord206.466→181.002mm. Distinct size-ring remainspositive3.13984949e-16 atplay128, firstexactzero
play129; mainnearzeroalready128. Actualtabringhookgap1.26e-10m; pocketfullcuegap.147651mm. Marker/clearance scopes
explicit; oldmarker3.7926µm mismatchpreserved. contacts-r1 affine-distance expectation INVALID/superseded by r2, actual
distancesunchanged. Root assigned ONE Blender-first SOURCE proposal+exactcompactQA, no variant/bake/replay.

Root+peer read `READY-TO-FIRST-SWING-BRIDGE-V01.md` db0e2a16fe80914b27d9a45e4baadfe8831ea03853996a4d19c9524a442bcfec
androotread installationaddendumf7953e4225374c558a4283445680dc86ec78c2b74af616cca4105209d2382344. Newv08 external
SOURCE implementation/harness ONLY authorized: retain real route FIRST, choose exact route-derivedD/fixedP (newfamily
mustearnprep again), deterministicconsume AFTER42realprep/before43, transferactual3row/body/privatehistories and
verifiedLterminalmaterial(savedONCE,notprojectedinitialworld), sameclosureinstallfullowner/contacts/blend1 BEFOREack.
FirstLfreeflight→actualLsupport→Rflight→actualqueueRlanding/stoppedtail, actualselfDistance/continuousphase/noendpoint
phantomLlaunch. Forecast MUST decrementwalkticIn exactly, plus fade/size/filter. Initialfullscheduleadmission then
actualRheld3rowhistoryconfirmation/reverifyfrozenremainingRpath atlaunch; predictionsnevercalledactualhistory.
No time/curveparametersearch, fittedrepair/reachprojection/solveclamp0/alloldguards, no genericfallback. Source-only,
no new physicalimport/trial/movingprefix/turn/Townpromotion. Ownerpreparing; noGPUactive. NewFK format/mathfixtures
also source-onlypending rootreview:prospectivegamma256 FP residual budget+independentnormpropagation, absolute1e-10m
sanityceiling, exactsampledcomponents/nonmutation. These are arithmeticidentity gates, not relaxed contact limits.

### 15:23 UTC · strict format and independent source-reference math passed

Root+peer caught two source-only pre-freeze blockers BEFORE any test: original85cc normalizer's /tmp-relativevendor
import needed exact parent/specifier→canonicalTownvendor mapping; real exportedmetadata root.position[2] is -0 and
898's JSONclone lost sign. Strict deepStrictEqual not weakened/generatedM untouched. New separate normalizer65695918
eae6f7a6874e1e419319cd748e47f217a86a01f6dd79ad80eeedc525, diff01a0f729…00b, explicit schemashaped copies ONLY validated
referenceFK. Genericprops/metadataabsent/validation paths literalunchanged. Frozenr2a80/fdca/898/native266/completion
unchanged; originalunrun898validationdraft archived. Rootreadentirediff, finaltest/fixture/oracle, peerreadall.

Finalreview `/tmp/can-reference-validation-source-r1/review-input-pins.json`
9bea6b6a772ec5f2708bb9fcde0c0f1e8a2e4ae6f44f6814b9aec60463265b1f; manifest8243755e,fixture9ed27c06,formatc24260dc,
math8eab308c,oracle0449f585,protocolab98ba4b. Root directly checked12sealentries+582raw/served/disk hashes beforelaunch.
Only runtime prefixfdca +pureprivate export suffix, no originalexpression change. Exact initialreviewfile bytes/hash
retained/rechecked ineachtest's provenance. Format22/22 CLOSED0 (actualtoolresult root-format-tool-result.json,
observedchunk a83e89 as retainedJSON,575.8ms). Rootchecked stableprovenance/3URLs BEFORE math. Math23989 CLOSED0 2/2,
1.496s,1921cases coveringnative/Float32knots/halves/thirds/offgrid/clamps. 18955non-perfect-unit Q samples; EXACT
sharedFloat32components/weight1copies/nonmutation. Independent row-major partialpivot4x4oracle plusactual12Object3D
sourcehierarchy; maxerror8.534839501805891e-16m, maxforwardbound1.056060972863041e-12m,conditionmax6.3916663422527025.
Fixedgamma256=5.684341886081125e-14+absolute1e-10m ceiling unchanged. Oldguide maxresidual.002852134237115639m explicitly
context, notfailure/equalitytolerance. All6 PUBLIC restCan/playCanDrink invalidcases(sourcekreciprocal, sourceoffset
squared-domain,targetksquared-domain) rejectbefore bone/propwrites with realmessages; no validrestCanmotionclaim.
Mathprovenancestable75URLs. Sourceformat/FPidentitypass only, NOT actor/contact/legacyfullruntime/principles/visual.
Canreview curatingexactnewQA, no rerun. Beerpreparing external legacyactualresident570 AND Vyplayer810 equality using
existingselected7936/ed4 cores(no oldd31control), newfdca/656 metadataABSENT; thenfreshproperOfficeTown M266 realcontact
isolate. No newbake/keys/variant/Townpromotion or actualcaller trial authorized yet. NoGPUactive.

Vy archive `docs/qa/drink-can-vy-pocket-2026-11-28/`36files/4,534,063B rootreadREADME/fullproposal, verified35checksums,
ALL28stored/decoded artifacts directlyagainst originals, bothcorealiases and5siblingrefs:0mismatch. Manifest82044bd096
cd10a6c8f0b56876cad7e545e62f1dcdcf688c7f73a54030579fdb. Author's859source/context/sharedpin audit noted. Original
contacts-r1badexpectationsretained labelled; r2authoritative. Proposal2615d6e9…116 UNIMPLEMENTED/UNEVALUATED/unselected.
Actualmiddle point tracking vsoldwrist can changeboundarypose; guide-spaceC2/convexhull doesNOTprove physicalC2 or
all-bodyarc/contact pass. No newcurve/coefficients/tuning/source edits. Defer selection until reference actualcases.

Root corrected this file's obsolete openingpublicationclaim: earlier Push appliedolder scope; later takeoverhold
requires newowner instruction for this work. Main untouched, currentworkbranchdocs commit227c201 before thisappend;
product945runtime unchanged. V08 firstapproach/harness still SOURCE preparation only. No newcreatures/opengame.

Pure gate QA now `docs/qa/drink-can-reference-math-2026-11-28/`:32files/2,004,594B; rootreadREADME and verified31checksums,
ALL23 exactstored/decoded originalartifacts and11siblingrefs:0mismatch. Manifest4d5a23ae7ca35aa499b19105aacfe0676e1831da
08e3683d7718cc27f58eebd6. Full22,595,579B grid compressedlosslessly; entire194raw/exposedclosure remains external.
Peerrehashed1011protectedinputs; no rerun. This archives originalunrun898draft versusexecuted656 correction honestly.
Nextsource-checkpoint: `/workspace/johansson-onsen-clearance/first-approach-v08-core-checkpoint-01/`, eightmodules,
patch66bb43c5ff357026d9957fcd5e4a9c2e12c84676a4985a693f2cd913341be060/pins749cf3a480fb0d0ffbe98fa88f924df16306382976
aea03153322f72f7bb09e3. SOURCE syntaxonly, livebytesheld forroot/peerread whileharnessfinishes. No physicalimport/trial.

### 15:58 UTC · legacy exact and all24 active-metadata focused cases passed; v08 final source gate

Root read final legacy protocol/seale1b69d4b/comparator90600ebb and both recorder-onlymanifestliteral diffs; root
directly checked11sealentries+1666inputguards. Newresident29065 CLOSED0 ->570frames/core9dd5a22bdd31b25d879f95b75ddf9105
03a6edf1e47e21729f5dc43de9e0dcd1/785RNG/193URLs; rootrechecked1666pins thenVy86924 CLOSED0 ->810/coreb310/806RNG/
202URLs/expiry605. Onlyfdca/656 overlays vsselected7936/85cc; exacted4 withoutmetadata. Newrecorders ONLY manifestSHA
literal changed, no observation hooks/privateexports. Root savedcomparator22418 CLOSED0 4967checks0fail:
`/tmp/can-reference-legacy-validation-r1/comparison.json` SHA00cb803a41a5560c10c1c0851d809bb61ec9109a420eddda15da8a19ebf308ec.
Exactwholecorebytes/resultfields/RNG/lifecycle/URLorder andonly2declaredsourcehashchanges; no oldcontrolreplay.
Legacy QA33files/458KB rootread/verified32checksums/ALL27directoriginalcopies/9siblingrefs; manifest387d8147f37d412e
3612af05c820f24a7c8133a2d942bca89223d17dd8b6ad92. No coreblobduplication. No activecontactclaim inthat archive.

Freshcontactisolate `/workspace/johansson-checks/can-reference-contact-r1/candidate-office/johansson-town` preserves
1022selectedsource/verify records withEXACT4overlays(a80/fdca/656/266),1018others exact,verifycca/baseline47fd/deps168.
Peer caught dependency-routing guardgap: original79 hashedprivate168files butnot actualTownnode_modules target.
Root+peer read NEW059cd6a9f744087ffc49ecf89451af55ae0a50981a5445d27581da4f484e2859 guard3lineassertion, old79/seale1/
preflightce44 unchanged; r2review94eb51a4…17e0. Actualsymlinkcorrect. Rootranr2 guardwithactual00cb beforetests, then
afterEACH command:2234checksPASS everytime. Exactafterguards/toolreceiptssavedinBASE. Rootcan52040 CLOSED0 9/9
165.6225s; handoff61517 CLOSED0 11/11 25.5627s; grip38142 CLOSED0 4/4 60.2484s. No threshold/source/generated/baseline
edit. Officialtwo-move report9161 CLOSED0 2s, candidateTown/output/reference-contact-audit/animation-audit.json
SHA037cb40ff441feeeb94d660f628bc0bba5b5a04c1938df9d52e3568d756b0615. It has42statuses/6FAIL, NOT allPASS.

Root+savedanalysis fullold/new42comparison:7→6FAIL/no newFAILtuple, JohOpenedEaseclears. Sverkersealedendcriterion
clears(.524→.454 worstedge) butstepstillfails(.682/by1.32→.531/by1.02). ThreeOPENEDoverlapfailures ENTIREPAYLOADS
EXACTLYINHERITED (stops−49/−53/−50), no regression. Fixedbaseline two-move scope+3/−6→+2/−6; remainingADDITIONS
sealedJohEase(.594end .567–.783) andsealedVyArc(.624), NOTSverkersealedEase(whichwasalreadybaseline). Passingmetric
tradeoffs:Johopenededge.368→.373,Sverkeropened.380→.426,Vyarc.623→.624; 18payloadrows/76leaves/52numericleaveschanged.
Handoff .05538696650826541angularstep(<.06), .03943244399466317wristexcess(<.05), .2283599420581606jointturn(slight↑),
.02744193327434053wriststep, head/clavicletranslation0. Allclaims officialroundedprecision, no hiddenrawmetricinvented.
ContactQA20files~102KB rootreadfullsummary/README, verified19checksums/ALL15directoriginalartifacts; independently
checkedactual42rows andoverlapidentity. Manifest3190469472c239fea6ac8f732d0d43d447b16d75cfacfc728f6a81e3ad4e31d9.
Summaryb45532d2…0d0ea3/fullcomparisoncac658e7…857d. No sourcevariant/test/baseline/parserreplay in savedanalysis.

LEADSELECTS a80/fdca/656/M266/cca as next EXTERNAL repairbaseONLY: mathematicallycoherent+exactlegacy+24contacts+
criteriabenefit. Retainalltradeoffs/+2newblockers/sixFAIL. NOTTown/mainpromotion/visual/fullguard/wholeactivecaller
acceptance. BeerSOURCEpreparingcanonicalearlyelbowtrace .55–1.0 sealedJoh/Sverker: unchanged createBody/recordMove/
analyse/combine andbody/move/resetorder; existingrecarrays insufficientforrawQ/goals/pole/stages. Newactive266raw
recordcontrol mustmatch037cbpayloads, thenpassivecallbackobservation mustmatchwholeNEWrawrecords. No old7936controls
rerun. Canonicalfalse-lively/seed7/initialTime0 differsfromgenuineplayer; firstcanonicaltime0sampleisactual+1/60.
No sourcekeys/bake/curve/solvervariant/trial authorizedyet. Vyproposal remains unselected/unmeasured.

Ferry checkpoint02 aa919f7e4b2f6237e92da5ba61879a1ca529eeef049b34ad0bc63f08795a65cf/deltaa9ef6d27dcfe72c5d2a7604ce50e
3fe865174d5779c5a9f552598559327da809 preserves01 andaddsONLY reviewedfixes: actualRterminalmatrix/material owns42tail
withactualN3row/native remainderreadmission; actualq±/knees(+supportY)equalstoredsolve; completefirstfailure/audit
context anddistinctinitial/actualR/terminalpredictions; staticframeseverytick. Nativeclock/height/peak/limitsunchanged.
Rootreadfull01patch448lines, full02delta(inchunks), actualsolve/nativeprojection andpeer02clear. FINALcurrentcore
differs02 ONLY passivegetter retainingactualR/terminalattempts andinitialdiagnostics (rootreadexactdiff).
Finalpins `first-approach-v08-final-pins.json` SHA6c42353fd681d2467e1e78ab0e74f94a158460eb0699f078d9bc795f0a0a3026;
entryprobe-stationary-to-first-approach-v08.mjsc1ab16dc59ed937f43fa372caab3fe1c14809b41e131fba6b43b28c6e0af38d0;
runner74bb8f83ff0eca037e50c8445b3547875dcb48de834d5508f819784352a9f9af; graph1e9adb5b18d68f16cef3e340b130e4ce91518301476
b3c855c52dc076f2d090c; protocola28a8ae05201cf5426c2209249a1f2f6c60f78b1bda809765f68ac1bbdef7389.259graph/244modules,
361runnerdeclaredinputs incl313protectedv07 +bothcheckpoints. Rootreadprotocol/fullrunner/fullharness312lines in
chunks, checkedall9finalpins/freshoutput/coreonlygetterdelta. Peerfinalharness/graph/runnerreview RUNNING.
NOTEXECUTED; exactfutureONEcommand python3 /workspace/johansson-onsen-clearance/run-first-approach-v08.py afterclear.
NoGPU/heavyCPUactive now. Main/product945unchanged; no newcreature/opengame; continuedauthorizedwork, notdone.

### 16:16 UTC · first-approach v08 refused before movement; canonical diagnostic source reviewed

The preceding v08 UNRUN status is superseded by ONE root run of the exact frozen runner after independent source clear.
Session63045 CLOSED1, elapsed6.638279676s. All42 ACTUAL preparation rows passed, zero violations, readiness true;
ZERO moving rows executed, initial whole-flight admission false, consume not acknowledged. Output retained at
`/workspace/johansson-onsen-clearance/first-approach-v08-run-01/`; exact actual tool results are
`root-v08-tool-result.json`. All361 archived inputs match before/after, including313 protected prior inputs. Independent
saved-only audit confirms the raw log's report and actual packet ticks40–42 agree exactly with the stored actual rows.
No retry, model replay, source variant or limit change followed the failure.

First predicted refusal: moving tick42/.700s, R six ticks after proposed launchK36, raw distance.44408207130383537m
versus unchanged15-degree guard.4424096232588085m, excess1.672448045mm. It is NOT the numeric solve ceiling. The raw
foot rose.557222226mm/advanced3.597693539mm while its hip rose23.685554113mm/advanced27.761575751mm since launch.
Wanted pelvis−.04537488661106804m remains below loadedL limit−.03403564581998175m; no loaded-limit switch. The
single-row necessary extra vertical drop1.780779845mm is context only, not a correction or whole-flight proof. Earlier
41 predictions passed; actual R solve/body checks at the failed row were never reached. Later native/raw rows were not
exported, so saved data cannot prove a later worst case, C2, anatomy, rendered motion or ferry crossing.

Saved audit `first-approach-v08-saved-audit.json` SHA4d284a36… and producer35e2e127… remain external; result note
`FIRST-APPROACH-V08-SAVED-RESULT.md`734f86b7… records the exact seam. Compact QA curation is in progress, saved-only.
ONE new source-only proposal c52a94c7b817a4f16645b0e35ce647941fd4cc408692735df75c9a74cac908ff keeps both raw foot
curves/contacts/P/D/clock and derives one anticipatory vertical body channel from all two-foot radial intervals, actual
ready history and the EXISTING authoring cap, followed by all original guard admission. Endpoint jet recipe and peer
review are pending; no implementation, model evaluation, amplitude or motion acceptance yet.

Beer owner froze `/tmp/can-reference-early-canonical-r1/`, seal1566818a361d1540903eb24f262c8fe20f02229df8677d7f08d6b6f06b711f4e.
Root read full protocol/harness/diff/comparator and directly checked6 seal files+1420 guards+1412 raw/copied source
checks, no mismatch. Peer independently confirms original a8a064a6 public audit tool/order/clocks,195-file superset
covering187 reachable modules/459 literal imports, passive26 callbacks and exact token projection, all42 expected037cb
payloads and lossless six-record Float64 byte equality. No product import/trace has run. Peer caught failure-path
postcheck skip; original package stays immutable while a SEPARATE always-run outer verifier/addendum is prepared.
It must save fresh stability receipts after EVERY process closure, including failures, before any dependent take.
Canonical direct animator is not genuine active-metadata player/resident acceptance. Main/product945 unchanged.

### 16:20 UTC · exact canonical neutrality passed; v09 body source preparation only

Root read and sealed the separate outer verifier c7f15842/addendum2e661427/seald79a93db; original1566818a package
remained exact. Root ran its six before/after closures around all three commands,3382 checks PASS each, including
literal/strict dependency route and168 private dependency hashes. Every link record is identical. Newcontrol31674
CLOSED0, observer53007 CLOSED0, then savedcomparator40692 CLOSED0. Exacttoolresults retained in the canonical package.
Whole six-record byte SHA04dd8bc22ffa4e47cfcea664a7b1a0ed79a7e35f3597c96649a068c06b8b458a is identical; each take's
entire42payload report equals closed037cb, excluding only generated timestamp/wall seconds. Neutrality receipt
`/tmp/can-reference-early-canonical-r1/neutrality.json` SHAb7a9d749f2d9d7d4591b7046360c78154bb6ec003f8c0189330315b44280fceb,
10273 checks PASS,186 actually loaded modules,2256 passive events/56 complete eligible calls, raw record indices62–89
per target body. The195-file inventory is a declared superset, not the actual evaluated count. No source variant/new
keys/tuning or oldcontrol replay. Saved-data-only causal analysis now authorized at `/tmp/can-reference-early-causal-r1`;
independent saved stencil review and compact neutral-trace QA curation are in progress. No whole-active-caller claim.

V08 QA `docs/qa/ferry-first-approach-2026-11-28/`:39files/1,797,166B, manifest53f08b06032c81f0c4870673b3585fb3edcb4134a11cc4b8bcbbe8462c106848.
Root read README/fullcollector and independently verified38checksums/ALL35original raw/decoded copies and associated
archived source bytes, no mismatch. V08 remains the one failed admission, not retried.

Body proposal c52 received endpointjet addendumff7dfb9e and constraint addendum5cd33ee8, preserving all three immutable.
Root/peer read exact text. Fixes: side-specific native thigh hips (central hip is wrong by±3.088647mm at failedrow42),
BOTH existing P40/Pmax authoring bounds, K/N/M derived from frozen clock, analytic right-zero nominal jet from retained
entry distance polynomial, and explicit actual3row finite-history residual/coefs with every tiny FP residue retained.
Analytic ideal support0 is not written over computed supportY. ONE NEW EXTERNAL v09 SOURCE IMPLEMENTATION is authorized
only, retaining original raw curves/P/D/clock/guards, actualR-history and terminal readmission and frozen e/A/B. No
imports/forecast/model trial/moving retry yet. General safe abort, global C2 and full ferry remain unproved. Town/main
source and compiled product945 stay unchanged; WIPbeer remains unmerged; no newcreature or opengame audit.

### 16:37 UTC · early elbow cause preserved; v09 core02 source clear, harness still unrun

The v08 failure archive and preceding continuation were committed locally as15c965a. Canonical neutral QA is now
`docs/qa/drink-can-early-canonical-2026-11-28/`:35 files/3,956,641B, manifest
d5c8cd74a1e3fc1186e32703038e551edfb6427ddd1ffb6a442e3fbf4ccc57f2. Root read README/full collector, verified34 hashes,
ALL29 exact original raw/decoded copies, both common-record aliases,8 external references and4 sibling references.
No mismatch. Raw observations are30,517,010B and retained losslessly; the common six-record file is stored once.

Saved-only causal extraction CLOSED0 (agent session82499), receipt e41cc3209ea3fc292e071c81ae69dbf17583edcb7b9e2bf0fe4df7fa801f5f1f,
seal9e90f1be14546a453742bffd465fc79873a6125b6ecc7d873f5b7f0c849eb7a7. Root read all four sealed producers plus the
separate ease producer, full causal report and independent stencil producer/report. All11 sealed members/producers
were rehashed exact. Root also checked all56 actual R pole histories directly: a0/ease1/va0/ve0. All560 native-bundle
quaternion comparisons and168 return-to-record right-arm quaternion comparisons are bit-exact; no unobserved later
elbow change. Reference reconstruction max5.640599496620651e-16m; physical FK against fresh original operands
max2.2890463418088597e-16m. Right size correction is exactly0, no clamp or candidate switch, healthy bent-arm geometry.

Clock correction is essential: Joh run records64–77 labels.566667–.783333 but actual raw.583333–.800000. Sverker's
step record78 is label.800 but ACTUAL raw.8166666666666675. At actual raw.800, native Joh elbow speed1.266807789 versus
final1.268728780 already contains the high-speed cutoff. Official end share is rounded.594; offline final derivation
is.5937523829407513. Native.592240497 uses the FINAL run's rest/peak as window context, not a complete native audit.
At Sverker raw.816667, native vector-velocity step.881588161→FIRST geometric reach1.015838999→first twist1.015802939→
final1.015803033. Actual final share.530611910; target correction24.648052mm, bend1.181305→1.042790rad, slack55.777032mm,
pole projection122.366865mm. Body retarget and discretionary plane bias are observed together; no no-bias counterfactual.
First twist is NOT negligible in local pose (Joh.019131611rad); only its effect on that Sverker cross-frame step is small.
Later soft/steady/contact stages leave elbow bits unchanged; mouth/lip/ring/pocket cues and fixes0 in this window.

Independent saved stencil receipt350ccf6f… has125 checks and exact rounded ease payload reproduction. Original causal
README's one 'published full precision' phrase is preserved with a separate precision addendum0d3680d5/sealef5e7986…;
no official full-precision output claim. Causal QA `docs/qa/drink-can-early-causal-2026-11-28/`:29 files/494,209B,
manifest233175932d834a815b349e5582e7f8c6456680acb21d768a12e6b49e676e952a. Root read README/full collector and verified
28 hashes/ALL24 original raw/decoded copies/25 exact local-or-sibling input references. No mismatch. Full raw records
and observations are referenced from neutral QA, not duplicated. Root also inspected an external offline saved-stage
plot at `/tmp/can-reference-early-plot-r1/early-elbow-stages.png`; it is not a new motion sample or visual acceptance.

ONE next can SOURCE proposal is being prepared: inspect exporting the already-baked Blender curves at half frames
(game60Hz), preserving original authored controls, integer bake/lag/filter and every original knot. This separates the
observed30Hz SLERP corner from unobserved control-handle behavior. No new runtime interpolation framework, guessed pose,
key, sample/import/bake/variant or general plane-bias edit is authorized yet. Remaining official six failures/+2 additions
stay true. Vy pocket curve proposal remains unselected/unmeasured.

V09 external source core01 c9d9b457…/patch8f1b3ea8… was read fully by root/peer. Two explicit source deltas accepted:
actual timestamps validate sequential additions of nominal dt; measured body jet uses the EXISTING nonuniform3-point
contact-history weights/order and actual spacings, with tiny residuals retained; row0 passively clones the stored ordinary
forecast already checked against real prep42, labelled separately from actual contacts/history. No new update/FK call.
Core02 pins c47f22f51f62aa5fe3c9430949aa95a87c4bde8735cc76bca4cdf2e6d7207c2c,29-line delta
9564f5bfade0c7d0350b1dffb3e7bb698b993a11697d8f1e837158d06d1c7e91 corrects ONLY strict loadedDrop to original
Math.hypot→square arithmetic and cached root up-column scope check. Direct r² interval roots unchanged. Root read delta
and checked13 members/9 lineages/10 V08 pins/208 physical inputs; peer reconstructed both diffs and cleared source.
Full raw/native/body horizon is retained; original solved-joint rows stop at the first full guard refusal. No later-solve
claim or global C2/safe-abort claim. Core02 held immutable; all361 V08 live input bytes remain exact.

V09 harness01 was frozen before inherited passive guard continuation was noticed. New harness adds a barrier AFTER all
original current-frame guards/capture, stopping before another native/root tick if any violation. Source-only a/b revisions
remain separate; b also avoids repeating new full body audits in every successful-row serialization, while preserving live
diagnostics/guards, full failure context and full initial/K/N admission events. Final harness/protocol/graph/runner review
is PENDING; placeholder runner hashes are NOT executable. No v09 module import, forecast, physical trial or moving proof.
Town/main product945 unchanged; no WIP merge, new creature, stage5 implementation or opengame audit.

### 17:08 UTC · v09 copy failure retained; lossless v10 ready for physical source review

Commit1735053 preserves the canonical/causal receipts above. ONE v09 physical command ran under root (session88796,
CLOSED1,10.414289474487305s). Initial whole139-row admission passed with ONE amplitude .007850717510278493m inside
[.007850717510278493,.00950637562754613]m. Actual42 preparation and21 moving rows had no original physical-guard
violation; the actual approach stopped at global frame62/moving tick21 BEFORE K36/N97. Exact diagnostic equality
failed because the old JSON in-memory copier erased native -0. Actual and independent ordinary native histories agreed;
later assertions within that failed callback were skipped. No K/N/tail/full-approach acceptance is claimed.
All434 declared inputs and361 prior protected inputs remained unchanged. Root's actual chunks/exit are retained in
`/workspace/johansson-onsen-clearance/root-v09-tool-result.json`. Saved result8fab617d… and independent saved-only
receipt285b9e64… remain external; no separately retained independent producer was supplied. QA
`docs/qa/ferry-first-approach-data-copy-2026-11-28/`:78 files/8,026,675B, manifest
c4d9917aa23ab5ef390a2a7a6bf3354c357485cc87c268700bded75dba8e6dd2. Root read README/full collector and checked77 hashes,
ALL73 exact raw/decoded originals and66 archived-source counterparts. The failed take stays separate and immutable.

Blender Action-only inspection ran ONCE (session54553,CLOSED0) against selected metadata native5d8c4918…;
no Scene/object/mesh/armature/Text load, frame evaluation, pose/solver, bake/export/save/render. All12 right-arm
quaternion channels have394 stored BEZIER/AUTO_CLAMPED/CONT_ACCEL keys and no modifiers. Factory object counts unchanged.
Inspection receipt09c82eb7… has22 input checks; additional root saved-file closure cbea8c00… has12 checks and is
explicitly NOT a reconstruction of the initial transcript. QA `docs/qa/drink-can-baked-curves-2026-11-28/`:17 files/75,775B,
manifest8324b06963be22fbee954c788b71a5a25628cd68a79ddfe9c372569877f8a1e9. Root read README/full collector and checked16
hashes/ALL12 exact original copies/8 external pins plus metadata sibling manifest, no mismatch.

ONE can dense-export SOURCE proposal19eecde5… preserves authoring30Hz, all controls/keys/integer bake/lag/filters,
but exports the already-baked curves at60Hz,787 samples. Every even new sample must recover old266/cca bytes exactly;
new half samples and widening weights are explicitly nonneutral. The fidelity test adds exact time-grid equality and
indexes with motion.fps; thresholds are unchanged. Fresh isolated source candidate is prepared at
`/workspace/johansson-checks/can-reference-dense-export-r1/candidate-office/johansson-town`, generator eedee5b9…,
testa232fad2…. Two source-only preparation process receipts preserve initial bookkeeping failure then completion;
NO model export/import/suite/variant has run. Additive actual logger, lexical saved projection and global Action-only
identity-reader source gate is pending. Selected external a80/fdca/656/266/cca still has six official failures, including
two baseline additions; neither dense sampling nor Vy curve proposal is accepted yet.

V10 lossless plain-copy core20913a77…/patch1811fc09… changes no native/controller/body/clock arithmetic. Root/peer
read it and checked all434 prior inputs. ONE pure test (root chunkbca243,CLOSED0) passed8 cases with zero getter calls:
signed zero/nonfinite/undefined primitives, sparse arrays versus own-undefined, independent repeated DAG copies,
safe plain descriptors and zero-bit paths. Actual receipt0100e36b… is protected; this is NOT motion acceptance.
Final physical-source packet b8d061f14f4375cf54d2d7cad99699989ff4fbe4e1af70ed1d1f7a3a03639cec is frozen:
entry3967967d…, runner74ea7f30…, protocol904cf761…,276 graph files/246 reachable modules. Root checked all16 final pins,
276 physical inputs,434 protected inputs and exact harness delta;291 original assertions and physical call counts remain.
Only two harness JSON copies and passive cached native/history zero/topology witnesses change. Final peer review is
pending before ONE root physical command; output first-approach-v10-run-01 does not yet exist. No automatic retry.
Town/main product945 unchanged; no WIP merge/publication/new creature/opengame audit/full ferry claim.

### 17:16 UTC · v10 reaches actual K36 then refuses; dense can export retains a hidden-ring difference

Root/peer cleared final V10 source. ONE exact physical command ran, session91973/chunksdad87b,b2b074,027be1,
CLOSED1 after12.889431953430176s. All476 inputs/434 prior identities stable.42 preparation and35 moving rows completed;
the K36 update threw before its normal render-equivalent/harness guards, leaving78 report rows versus181 expected,
zero harness violations. Exact actual/reference/forecast native and signed-zero comparisons passed on completed rows.
K internals captured actual L landing/history then refused frozen future R46 radial distance .4424096232596038m versus
unchanged .4424096232588088m reserve. A/e/B/clock/native/hip/wanted are unchanged; honest measured held-R derivatives
shift the future target by[-2.7756e-16,-3.6063e-13,+1.2790e-12]m. V10 chose A exactly at the initial lower bound; the
7.950307079e-13m excess is a valid refusal, never grounds for snapping history, moving targets or widening tolerances.
No completed harness K/R launch/N/tail, safe abort, turn/gangway/other caller or full ferry acceptance. Actual root tool
receipt is `root-v10-tool-result.json`; saved note bf8cbc13… and exact comparison50a454bd… are external. Comparison's
original producer ran inline; exact body later retained unexecuted as de827e61… with separate provenance, not mislabeled
as the original file invocation. Compact failure QA curation is pending, separate from V11.

NEW V11 source policy proposal e95d4728… chooses ONE finite strict-interior interval midpoint, lo+(hi-lo)/2, or refuses.
This maximizes amplitude-space margin only. All original physical guards, actual histories/derivative arithmetic and
frozen K/N readmissions remain. Old V10 least-A assertion is immutable; NEW harness must assert exact midpoint plus
finite strict interior/full domain/budget. Root/peer read and verified core01 cd803479…/71-line patch46f0d738…:
8 pinned artifacts/five exact live/frozen lineages/476 protected inputs/513 static links. Four forwarding imports and
body selection/refusal/audit text only; remaining numerical code unchanged. Final harness/protocol/graph/runner pending;
NO V11 model/forecast/physical case has run.

Can additive execution sources f1b18692… were fully read by root/peer;13 sealed members, copied unchanged lexical
parser span,1,023 candidate records/2,056 protected originals/168 dependencies/four actual baseline files/executable
pins and literal+strict private dependency route independently exact. Root launched ONE normal native export via logger
from the actual reviewed Town cwd: session35662/chunks857cfc,7aab52,20411a,CLOSED0; nativePID126994,
17:11:02.572679→17:11:26.313033UTC. Actual launch/cwd/PWD/PATH/argv/stdout/exit retained, before3,447/after3,445 checks
PASS and seal/reservation stable. Status0a495cd8…; new M63b51f6e… (323,618B), verify6b854d15… (170,958B), blend eadbe25b…,
GLB33cb94bc…, kit exact15aec183…. Actual tool receipt is execution package/root-native-tool-result.json.

Separate saved projection session66647/chunks414d86,360d7d CLOSED1, receipt7f0aea72…:154 checks, immutable before/after
PASS, exact266 reconstruction PASS, exactcca reconstruction FAIL. No Action reader, actor test or official audit ran.
Root independently confirms ONLY verification ringAt differs:318 even rows starting old index76/time2.53333, all with
ringWeight0. Old hidden values freeze at original last-visible integer75; new hidden values freeze at extra visible
half151. Max difference1.862739917mm; all motion/every old scalar/joint/reach metadata/header bytes recover exactly after
only declared fps/generator-SHA restoration. The hidden object cache depends on sampling order. Failed receipt/raw new
outputs remain immutable; saved causal token analysis and a narrow explicit readout-policy proposal are pending, with
no second native run or test weakening. Candidate remains external/unaccepted. Town/main product945 unchanged;
WIP147baae still unmerged; no publication, new creature, stage5 implementation or opengame audit.

### 17:21 UTC · bounded V11 first approach passed; dense readout source repair still pending

Root read full final V11 protocol/runner/harness delta/provenance and verified13 final pins/282 graph files/476 protected
inputs, exact6334 prefix and unchanged physical calls. Peer independently verified246 reachable modules/zero missing or
bare imports/3 query imports,516-input union and73 checkpoint paths. New executed policy helper checks exact midpoint;
three additional assertions strengthen finite domain/interior/budget (291→294 literal assert calls). Old V10 remains
immutable; no obsolete least-A assertion is executed in the new family.

ONE root command `python /workspace/johansson-onsen-clearance/run-first-approach-v11.py` ran, session72229,
chunksa8aaca,9bbc28,c2bece,6b573c,CLOSED0 after44.45605278015137s. Actual root receipt `root-v11-tool-result.json` saved.
All516 inputs/476 prior identities stable.181/181 complete rows:42 real preparation,139 approach/tail including42 stopped.
Zero violations/firstFailure null/final readiness true; wholeFerryDone false. Initial A=.008678546568912312m is exactly
the interval midpoint. Actual K36 and N97 separately regenerate/readmit with SAME A/e/B,140 body rows each and zero
failures. Both actual flights/R launch confirmed. Root independently re-read full116,044,255B report, checked counts,
events0/36/97 and sparse topology, and recomputed max adjacent joint .07923990037017291rad, max hip velocity-step
.0022884682121376843m, minimum shoe gap−1.3503087537003466e-14m. Saved-only independent metric/zero/history audit and
compact QA curation pending; no physical replay is authorized. This passes ONLY cold Thuan/static-Minato first L/R
approach plus stopped tail. Genuine supported turn, gangway, other bodies/ports/manual/moving supports/real Town tick
and caller bridge, visual/anatomy/global C2/full ferry remain open. Next source recommendation is genuine alternating
small foot shuffles for the queue turn, not rotating both planted feet or twisting one held leg through107°.

V10 QA `docs/qa/ferry-first-approach-handoff-2026-11-28/`:51files/10,206,758B, manifest
eb9a4eaccef6ccb7a28c88c0f054f0fcf18b33b140f7cfd5ac1b89ac9e6371a0. Root read full README/collector and verified50
checksums/ALL46 exact raw/decoded originals/36 archive counterparts/6 prior aliases plus V09 manifest, no mismatch.
Failed dense-r1 QA `docs/qa/drink-can-dense-export-2026-11-28/`:51files/1,279,311B, manifest
1e9026292b1e59029f0b01b9eb8d91f5d92a75b212caf15bfae50dd277a90476. Root read full README/collector and verified50
checksums/ALL46 exact raw/decoded artifacts/56 watched originals/9 external pins, no mismatch. Large native files remain
externally pinned; failed exactcca receipt and stopped-before-Action/tests/audit scope are explicit.

Dense saved diagnosis a982cc77… retains actual standalone producer0e628c98… (agent toolchunk7a087f,CLOSED0),954 changed
tokens/318 inactive ringAt rows only, no representation-only difference. Narrow readout policy ddb645e1…/seal726453dc…
was read by root: retain existing visible tab/held integer/half points; cache rounded held point ONLY on visible original
integers; hidden held ring requires actual raw ring weight exactly0 and existing cache, otherwise raises. Explicitly emit
that original integer placeholder once absent. Strict postchecker/parser/every-even266+cca gate remain unchanged; no
inactive-row exclusion or waiver. Root authorized ONE new EXTERNAL SOURCE-ONLY r2 isolate/patch, with a separate stronger
saved gate full dense motion equal to failed-r1 after ONLY generator-SHA restoration and verification differences limited
to the declared inactive hidden hold. Source/execution gates are pending; no second native run, Action read, actor test
or official audit. No can motion is promoted. Town/main product945 unchanged; WIP147baae unmerged, no publication/new
creature/stage5 implementation/opengame audit.

### 17:42 UTC · dense native sign seam confirmed; V11 default cartoon scope clarified

Local commits873962e/d7fd611 preserve failed V10/dense-r1 QA and update the active handover cursor. V11 saved-only
audit517652ac…/producer d4095292… (retained BEFORE actual saved-file execution c123f3) and independent0b11a66c…/
producer637fe50e… corroborate181 actual native/zero-bit rows, actual K/N histories, frozen140-row readmissions and516
archived inputs. QA `docs/qa/ferry-first-approach-interior-2026-11-28/`:46files/20,343,484B, manifest
43729de56832356ff3401429cb6a2734ea5ccfb051784edb6d42e7ec18cc7459. Root read full README/collector and checked45
checksums/ALL41 exact original raw/decoded copies/30 archive counterparts/10 prior aliases plus V10 manifest, no mismatch.
This QA is not committed yet; a separate geometry-scope supplement is pending. Original frozen bundle stays immutable.

IMPORTANT SOURCE CORRECTION: a stale pixar.js comment first led to an incorrect inference that the Node cartoon model
differed from default live Thuan. Current boot.js5–11/23–25 implements the owner's25Nov decision: DEFAULT online World
is ALL CARTOON; Pixar preloads only with explicit nonempty/nonzero ?pixar. Root read boot/build/pixar and corrected the
user-facing wording. V11's generated cartoon Thuan matches the DEFAULT body FAMILY; genuine runtime/all-caller
integration remains unproved. Opt-in Pixar is separate. Corrected external scope note V11-GEOMETRY-SCOPE-ADDENDUM-V02.md
9e17b676… supersedes the prior mistaken inference without changing the original numeric take. Do not resurrect a false
default-body mismatch or silently load Pixar into the saved-pose fixture.

Root/peer read visual SOURCE plan70f14c12…: instantiate exact cartoon geometry, apply181 actual recorded root/bone locals
and wrapper matrices, normal render transform pass only, reject1e-9 projection mismatch; actual ground/PortShed/ferry
geometry, no pad/cutaway/native/animator/update0/solver/replay. Unrecorded face/morph/nonbone and ferry decorative state
must be declared constructor-default/unavailable. Source pack selector/harness are being prepared; no pack/render has
run. Frame0 must mean first actual report row/tick1, not invented t0. Four-advance/final-align shuffle remains only an
unselected source recommendation; its saved cadence lower bound would be about7.896s over five full halfcycles. No turn
implementation/trial yet. Root read full23KB fixed-tick bridge proposal f6811590… and source pins27a1de50…; optional lease
binds actual avatar/animator generation, one post-final-carry update, no render duplicate, fences AI/conversation/facing/
separation, defers hide/reparent/identity/cancel/release. Separate body-identity addendum5f03fcb8… extends rest/bind/skin/
sole/asset identity. These are architecture only, not installed APIs or all-caller acceptance.

Can R2 readout source a4449a34… was reviewed with25-pin execution seal fa7aa43a…,1,023 source/3,096 protected/168deps/
five actual47fd baselines and literal+strict dependency link exact. ONE normal native ran via reviewed logger from actual
R2Town cwd, session53107/chunks60be40,26d816,CLOSED0, nativePID129558,17:29:36.167371→17:29:59.794406UTC. Status9266894c…,
before4,500/after4,498 checks PASS. New M90338b1d…323,618B, Vc423d86f…170,958B, blenddc01d6f5…, GLBbd387a77…,
kit exact15aec183…. Actual root tool receipt saved in `/tmp/can-reference-dense-execution-r2/`.

Strict unchanged postcheck session22579/chunks8699bf,dca463 CLOSED0, receipte038bdb9…,163 checks, exact full M266/Vcca
projection PASS (ALL old numeric lexemes), kit exact, GLB only two UUID JSON strings and remaining JSON/BIN exact.
Its NEW-half diagnostics exposed a blocking native lip miss456.766208mm at313/raw5.21667; original integer max6.909624mm.
The candidate was HELD before any actor suite or official audit. The following two commands were explicitly data-only
causal gates, never physical acceptance: full-dense delta session63791/chunks849d45,4cbf8a CLOSED0, receipt061f5a98…,
1,308 checks, full dense M equals failed-r1 after ONLY actual generator-SHA restoration; all635 changed verification rows
are individually checked inactive hidden-ring holds, all visible halves exact. Then ONE Action-only stored read,
session73866/chunks25e289,84c884 CLOSED0, receipt164eee60…,87 checks, all12 complete394-key right-arm curves exact versus
old native. No native Scene/model/pose/FCurve evaluation/update/save/bake/export/render occurred in this read. Four actual
root tool receipts are retained; no tests/audit/visual or motion promotion followed these identity results.

Root directly read stored WXYZ: elbowR157[-.68305206,-.41748732,-.51424366,-.30773079]→158[.68721110,.41481620,
.51350522,.30328414], raw dot−.9999781362268223. Saved normalized dot−.9999776247637433 and physical shortest endpoint
turn.013379183742rad contrast with ACTUAL half exported elbow jump3.030427rad; shoulder/hand remain smooth. Offline
rounded-reference FK independently reproduces native rim within.067206mm and456.771mm lip miss. This proves a genuine
deform pose across inherited antipodal stored quaternion keys, not a can-object cache-only artifact. First saved collector
failed on V's non-array metadata and is retained; corrected collector-only saved diagnosis in a fresh folder CLOSED0,
receiptb7fcb7d1…/actual standalone producer9c35f041… (tool5bd960). No Blender/curve/pose resample was used for diagnosis.

Root read full SOURCE proposal7dc96318…/20-pin seal ae06de75… and authorized ONE NEW EXTERNAL R3 source family ONLY:
after set_game_local, before key insertion, align ACTUAL stored quaternion per each of10UPPER bones by negating the whole
vector only for negative previous-stored dot. No normalization/canonical-w forcing/control/keytime/filter/cue/solver/
runtime change. First/dot0 sign policy explicit; invalid arithmetic refuses. Keep unchanged strict old M266/Vcca integer
lexeme projection. The new family intentionally corrects bad half poses, so supersedes only NEW full-dense/Action identity
with stronger explicit per-key±old deterministic sign-policy, unchanged other64Actioncurves, dense scalar identity and
recorded handles. Actual Object driver state is NOT measured by Action-only loading; require driver CONSTRUCTION source
unchanged and disclose that scope. Old R1/R2 evidence/policies remain immutable. Fresh R3 I/O setup24505 CLOSED0:
generator9bf4ee6e…, preflight4533c5b8…,1,023 source/4,155 protected/168 deps/six47fd actual-baseline pins. Root read the
exact14-line generator insertion. Final execution/scalar/104Action source gates are pending; NO R3 model/helper/export/
test/audit has run. R2 HELD QA curation is pending separately, excluding new R3 proposal. Town/main product945 remains
unchanged; WIP147baae unmerged; no publication, queued creature, stage5 implementation or opengame audit.

### 17:48 UTC · pose selection closed; scope and held-half QA independently verified

Root/peer read104-line selector2da6971d…/protocola972e83c… and exact actualHistory schema; peer independently checked
all516 archived inputs/181 lineages. ONE `python /workspace/johansson-onsen-clearance/prepare-v11-saved-pose-pack.py`
ran, session41843/chunks58a0f4,3621df,CLOSED0. Pure selection only, no geometry/model/native/pose evaluation. Pack
`v11-saved-pose-render-inputs-01/poses.json` SHA129b25a460edc1db42e8bcf2180e34e51caab35599ad6673b16af62c0fe922c0,
1,280,182B/181 records/28 bones. Root independently verified all181 selected-record hashes, first frame0/tick1/elapsed1/60,
last elapsed3.0166666667. Sheet extrema are149(body-height difference),81(joint),78(hip velocity-step); endpoints remain
source-declared. Actual root selector tool receipt is saved externally. Renderer/source graph/scene adapters/camera/
skin-bind/projection checks are still being authored and need review before any GPU/model load. PortShed's public
constructor builds a Fujita animator; a source-pinned static geometry-only prefix adapter is proposed instead, with the
unrecorded other-actor omission declared. Actual outer-pier deck is town.js380–385, top.098; use exact pier mass/copings/
fittings source, never a diagnostic pad. No render or next-turn implementation/trial has run.

Root read full V11 scope supplement README/collector and verified16 checksums/ALL11 exact original raw/decoded copies,
15 raw source/optional-asset pins/two exact archived constructor aliases/six current-vs-take source matches/all45 original
V11 checksums plus original README/manifest. Supplement `docs/qa/ferry-first-approach-interior-scope-2026-11-28/`:
17files/259,971B, manifesteca960c725fd40428d4a1ea1f08d8d86959baf08d5bb268d4c63064a0dba26c1. V02 is authoritative;
default cartoon family match is clear and the earlier erroneous default-Pixar inference is retained only as history.

Root read full R2 HELD QA README/collector and verified46checksums/ALL42 exact raw/decoded artifacts/75 watched original
inputs/six sibling helper-test aliases/seven external pins, no mismatch. `docs/qa/drink-can-half-frame-2026-11-28/`:
47files/2,870,779B, manifest8a33cb2e05f0bd5f75839095f504e3dfd62881531f0505643e81ffd7da1c41fc. All four actual root
receipts and explicit held456.766mm/no-tests-no-audit scope remain; R3 materials are excluded. All three new QA bundles
are ready for local archival commit; none promotes product motion or publishes.

Root read full R3 scalar-identity source50b329fb… and14-line generator insertion; independent source review clears both.
Logger/strict old M266+Vcca checker remain exact copies. New native-float32/all104Action comparator is receiving its final
explicit norm-bit/dot-order checks before execution seal. Fresh R3 source-only layout remains frozen/unexecuted. Do not
launch model/export/helper until root reads final comparator/protocol/seal. Town/main source945 and WIP147baae remain
unchanged; full ferry/can/beer/Tama/stage5 work is still active, not declared complete.

### 18:20 UTC · Gemini source handoff requested; product guard running

The owner requested a Gemini iOS prompt, then a GitHub push and updated prompt. Local source snapshot isbc2f129,
compiled product945b3c4a unchanged. The first16.4MB downloadable ZIP was verified by temporary-index binary patch
application from298b027 and selected-tree identity tobc2f129; v2 archive81a94c37… also includes the latest saved ferry
visual caution. No user checkout/index or main was reset. For the GitHub handoff, exact candidate/source/Blender/kit/test
copies and scoped ferry notes are now under briefs/ios-handoff/EXPERIMENTAL-NOT-PROMOTED, with file hashes in its manifest.
The full product source is in the surrounding Git tree; Gemini must preserve its current iOS project and reconcile all
source deltas, not just the feature list. Main is not the requested source handoff target.

External R3 native logger closed0(PID132642); strict projection163 checks, dense scalar identity8961 and Action policy
51819 all passed. New motionec7bbde0…/verify26a7ac82… preserve every original integer numeric token; the formerly bad
half-frame lip error is now2.156246739mm. Actual unchanged can child133739 closed0,9/9 passes, zero fail/cancel/skip/TODO,
162576.800612ms. Its wrapper remains FAILED_RETAINED e53d25ea… because the collector expected TAP rather than actual
SPEC; rawlogd672b68e… and both passing source guards remain intact. R4 reporting seal49693c77… is peer-cleared and held
UNRUN. No can replay, handoff/grip/audit or product promotion followed. Full details are in the new capsule STATUS.json.

Saved V11 renderer02 closed0,193.350541s,181 exact recorded frames, no solver/animator/forecast/native replay. Saved-only
auditc279f98a… checked2286 before/after paths, all181 preflights before181 PNGs, no unexpected requests/errors, projection
max0, material error1.67e-16m/rigid decode2.83e-16m. Reviewd17db5b0… inspected saved images/37 indexed existing-video
frames; launch progressive/shoes grounded, stopped138–180 visibly crouched versus000. Ordinary quiet standing is still
unaccepted. No turn/gangway/all-caller live bridge continuation has run. Exact external clips/frame sets are not copied
into the compact capsule, and unavailable evidence must not be claimed as reviewed by Gemini.

Root started required full product guard at session89526/chunkb6962d, output in
/workspace/johansson-checks/github-handoff-2026-11-28/ci-guard.log. Result pending. A read-only Git request first failed
because the sandbox could not reach its proxy; the runtime guidance's approved outside-sandbox retry worked. Actual
remote heads are workef9e80dc…/main298b027…, no concurrent remote commits; fetch succeeded. Work branch is41 commits
ahead, zero behind. Root will record the guard outcome before pushing the owner-requested source handoff.

### GitHub handoff guard closed · 28 November

The required guard session89526 closed exit1, actual final chunk9aa3ce. It ran215 files in1,535s:206 passed, nine
failed, zero cancelled/skipped/TODO. Detailed file-level raw output and receipt are copied to briefs/ios-handoff/checks;
no detailed assertion stacks were emitted. Failed files: `tests/animation-principles.test.mjs`, `tests/boot.test.mjs`, `tests/english-language.test.mjs`, `tests/enterable-sites.test.mjs`, `tests/ferry-engine-room-access.test.mjs`, `tests/ferry-fixed-camera.test.mjs`, `tests/resident-guide-catalogue.test.mjs`, `tests/studio-mcp.test.mjs`, `tests/visual-audit-freeze.test.mjs`.
Product source/assets/tools/tests remained byte-unchanged frombc2f129; only handoff documentation and exact copied
research were added. The boot Window patch remains unapplied/source-only. The owner explicitly requested this source
push for Gemini; it is a WIP work-branch transfer, not a green guard, completed goal or main-site publication. The exact
pushed commit is supplied in the delivery and is the commit containing these handoff files.
