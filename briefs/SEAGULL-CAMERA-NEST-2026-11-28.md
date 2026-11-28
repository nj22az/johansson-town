# Seagull point of view and Sakura rooftop nest · 28 November 2026

The owner requested a seagull camera following island flights, fish catches, street walks, roof landings and fish-market
theft. They chose Sakura Konbini's roof as the gulls' home, then requested a nest, explicitly **CAD first, then 3D in
Blender**. This is approved work on the existing gulls, not the separately queued koi/new-creature system or opengame audit.

The gulls remain pixel sprites; the original nest and food props use the town's cartoon style. Follow an actual bird's
head/forward frame, hold a comfortable horizon and damp pitch without wingbeat shake. Root owns camera/UI/input
integration and followed-card visibility; the gull implementation supplies actual stable eye/forward/velocity/activity
data. A small return control and Escape leave observation. No player inventory is changed by a market-fish gag.

## CAD first — completed and inspected

`art/props/gull-nest/design.json` is the authored shape/dimension contract. It specifies a 500 × 430 mm footprint, 95 mm
rim height, 260 × 220 mm shallow cup and 25 mm floor. These are original cartoon design choices, not measured umineko
nest statistics. It contains no roof coordinates: `src/world/gull-home-layout.js` owns placement in Sakura's actual
storefront frame. The upper roof is at local/world height 6.99 m; the shop's 4.01 m slab is the upstairs floor.

The real-bird reference is the [Japan Tourism Agency's black-tailed gull account](https://www.mlit.go.jp/tagengo-db/R2-00609.html):
umineko make a small scrape lined with grasses and other material. Our model is a low irregular gathered bed with a few
twigs and seaweed, not a woven basket. No text, photo or model is copied, and no eggs or chicks were requested.

Run `python3 tools/cad/draw-gull-nest.py`. It generated:

- Editable native FreeCAD 1.0.0 2D plan/cup/section sketches in `art/props/gull-nest/sakura-gull-nest.FCStd`.
- Real-millimetre DXF with plan, section A–A, dimensions and material notes.
- SVG and PNG drawing sheets.
- Generated provenance/validation reports: DXF audit **0 errors**, native file reopened with all three sketches valid.

Root inspected the final generated PNG before any Blender model was produced: the low mound and central hollow read in
both views, dimensions are legible and no view overlaps its notes. This completes the requested first stage. The later
Blender asset must use this same profile, dimensions and origin (underside at zero), with warm dry grass/twig colours,
real thickness and no overlapping coplanar sheets. The nest is below the home layout's 0.7 m / 0.18 m placement bounds.

## Blender model — generated and inspected

After the CAD inspection, `tools/blender/build-gull-nest.py` generated the editable `.blend`, three software review views
and `assets/models/gull-nest.glb`. It refuses changed/missing CAD reports or CAD files. Root rejected the smooth bowl
draft and made a low lining with 360 actual loose grass fibres and a few twigs/seaweed pieces inside the CAD envelope.
Root inspected final top, side and three-quarter views. The final model has **17,612 triangles, three batched material
meshes and 463,276 bytes**; actual bounds are 0.500 × 0.430 × 0.09493 m, underside zero. The first rejected draft remains
in `art/props/gull-nest/rejected-smooth-draft/` and is not acceptance evidence for the final asset.

Blender 4.3.2 used software Workbench. Its environment emitted cache-write/EGL fallback messages and an unavailable
optional Draco-library probe; uncompressed export and all three images completed. Actual World shader/roof review is
still required. `gull-nest.test.mjs` passes **2/2**: exact CAD/report/asset chain, parsed GLB geometry/colours/dimensions
and mounting in the actual shared roof frame.

## Camera — source implemented, real input review pending

`src/input/seagull-camera.js` follows actual bird translation and smooths only eye/head offsets, with an upright horizon.
The Town book Camera page has Seagull camera, with Hold view / Back to town / Escape; controller A holds/follows and B
returns. Reduced motion starts at a held view. Original lens/card visibility is restored exactly. Camera unit checks
pass **4/4**. Tab stays within the two observation controls. Source integration parks the player, keeps the world running and uses the observed position for rendering,
details, attention, audio and shadows. Corrected full-World desktop/phone source input review passes: actual keyboard/
pointer, Tab focus, Hold, Escape/touch return, reduced-motion startup and explicitly software controller polling all pass
with parked player, unchanged saved view, exact card restoration, zero errors and stable source. Root inspected the real
roof/nest, panorama, held and return views at both sizes. Evidence and raw rejected harness sequences are retained in
`docs/qa/seagull-source-2026-11-28/`. This does not establish hardware performance, full raid motion or final runtime.

## Physical sandwich theft — source implemented, full route review pending

The owner explicitly required Sakura entry, sandwich theft, actual shelf removal and real saved stock depletion.
`commerce/gull-theft.js` uses existing shop stock, records one loss without charging/rewarding the player, preserves saved
visit identities and rejects repeated/closed/paused/stale/customer-taken pickups. `interiors/stock-unit.js` extracts the
exact actual instance food, flavour print/UV/tint and wrapper; its source slot is zeroed only at successful bill contact.
Sandwich decorative extra facings were removed: every visible package is counted, and zero stock is physically empty.

The live adapter `people/gull-sakura-theft.js` exposes beginRaid/access/commit/finish, actual door/shutter values,
shop-local/world triangle contact and the exact package object. A failed claim retains physical exit data. The same
continuous shop supplies actual interior/lights for the observer. Gull visitors open real inner/outer leaves and keep
the shutter clear while admitted/crossing. Quiet life/door traffic now tick once in indoor and outdoor world life.

`gull-theft.test.mjs` passes **5/5**, including actual complete food/label/wrapper removal, exact flavour transfer, empty
physical shelf, persistence, customer races, real contact refusal and retained exit/frame mapping. The behavior agent's
raid suite passes **6/6**: real counted-package contact/debit/drop, actual shared-room reparenting, every one of the 24
stock positions against drawn shop/door/fitting/light triangles and eye clearance, plus repeated-cycle bounded reserves.
The initially unsupported shelf perch was rejected; the pickup is a powered flutter with tucked feet in the open aisle.
Lower/deeper packages use a visible, volume-preserving neck reach while the body/wings stay ahead of real chiller rails.
The package is carried and dropped beside the roof nest, not swallowed whole in its wrapper. Each gull keeps at most
one actual unopened reserve and skips another sandwich raid while that reserve remains. Normal harbour life continues;
there is no unseen disposal, refund or repeated stock debit.

All three gull files pass together (13 inner tests: original 2, life 5, raid 6; final file run 22.58 s). The independent
town pass samples all four complete routes against 925 actual solids; roof/cap feet, real fish/bill contacts, night
return and 60 Hz continuity pass. Root's 11 affected files also pass, including existing stock/merchandising, stand-in,
lighting, stairs and upper exterior checks. An exact held-package clearance check and actual rendered review remain
pending; bird/eye triangle clearance alone does not prove a carried package clears every fitting.

## Remaining

Finish strict full-World gull/raid geometry, real entry/exit/stock integration, actual rooftop and gull POV review on
desktop/phone, unpaused complete actions and real input/return/hold checks. Regenerate runtime officially and pass the
complete guard before publication. Existing ferry-foot and drinking repairs remain active. No local publication has
occurred and no test/audit limit was weakened.
