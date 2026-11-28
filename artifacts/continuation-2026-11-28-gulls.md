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
