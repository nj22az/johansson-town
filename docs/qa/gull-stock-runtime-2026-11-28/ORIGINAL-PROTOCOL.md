# Compiled-runtime gull raid capture

**Full compiled-runtime raid and animation acceptance remains pending.** Root's later source-mode desktop/phone probe proved actual draw-time shelf counts24→23 and matching held three-part geometry after the generic section-instance refresh; that small probe does not accept the compiled runtime, natural motion, roof drop or full return. The external movie harness now passively records the same actual draw-time counts. Preparation changes no product source; only `node --check` was run on this harness, without a browser or simulation. Root must reserve the sole GPU and run/inspect the frozen compiled capture.

Retained attempts:

- **r1**, `/workspace/gull-raid-runtime-look-r1.log`, output `/workspace/johansson-checks/gull-raid-runtime-2026-11-28T08-04-26-496Z`: LIVE-BEFORE failed Chromium TLS validation (`ERR_CERT_AUTHORITY_INVALID`); desktop page creation then failed because Playwright's required `ffmpeg-1011/ffmpeg-linux` encoder was absent. No local raid video or behavior pass resulted.
- **r2**, `/workspace/gull-raid-runtime-look-r2.log`, output `/workspace/johansson-checks/gull-raid-runtime-2026-11-28T08-11-01-068Z`: LIVE-BEFORE again failed TLS. The compiled local game booted and produced a finalized startup/failure video, but the one fixture tick did not start a real raid, so the explicit `raidStarted` assertion failed. Root identified the title-to-game clock-origin fault; the retained recording does not prove a pickup. This attempt also reported `assetStable:false` and `sourceStable:false`; runtime-generated/non-HTTP resource accounting has since been separated from filesystem assets, pending a successful new run.

Clock, motion/contact repairs and the rebuilt runtime require new verification. The script's default head `1f8634111718319ff77ade77bae92d976e558a8e` is historical. Root will set `FROZEN_TOWN_HEAD` to the exact new 40-character commit after rebuilding and pass it explicitly:

```bash
GULL_CAPTURE_EXPECT_HEAD="$FROZEN_TOWN_HEAD" node /workspace/gull-raid-runtime-look.mjs
```

The default run performs a separate public LIVE-BEFORE check, then sequential desktop1280×800 and phone390×844 local cases. It uses the existing ferry-look server with `source:false`, so the shipped compiled `index.html` and runtime chunks execute. No source module is imported into the browser. Head, canonical authored-source hash, active runtime manifest/chunks, capture harness, loaded local assets and nest GLB identities are checked; final hashes must match and the compiled source manifest must match current sources.

`/workspace/johansson-checks/gull-raid-runtime-<timestamp>/report.json` is the main report. Each local case retains full console/network logs, exact source-slot/held-object/save snapshots, fixed-time PNG frames, the finalized raw Playwright video, `shio-trajectory.json` and compact `draw-time-physical-counts.json`.

## The one declared fixture

Each case gets a fresh isolated browser context. It follows the accepted Start/menu flow, sets sunny fixture time600 (Thursday1January1970 at10:00, matching the open-day regression fixture), and parks Nils once at the accepted safe shop-loading point. It loads the actual nest and persistent shop through their real runtime paths.

It then sets sandwich stock to24 **once**, sets only Shio's base elapsed time to the street-walk endpoint **once**, lets one original simulation tick settle that declared fixture, and persists the baseline through the real save. This initial fixture placement is excluded from motion acceptance. No bird position, body pose, door amount, shutter, resident, controller, adapter, inventory reward or future stock value is overwritten. All subsequent action comes from the original game/controller/door/commerce code.

The real Town-book Camera control enters seagull mode. The player position/yaw/room, yen, inventory and view preference are compared with the post-fixture baseline. A real customer race or occupied/closed path is retained as failure; the harness does not move the customer, retry a denied cycle, refresh the stock or fabricate a packet.

## Three kinds of evidence

1. **Explicit timed simulation checkpoints.** Default PNG stride is1000 simulation milliseconds; the real audit API retains its own simulation substeps. Each call atomically unfreezes, calls the unchanged `audit.step(ms)`, then refreezes in the same synchronous browser evaluation. This is necessary because the real theft adapter correctly rejects frozen worlds. No natural rAF can run between those synchronous operations. These PNGs and their portions of the raw video are not natural motion.
2. **Genuinely unpaused peck and retreat.** Desktop stepping stops at the beginning of the actual peck. The harness then leaves the normal game unfrozen until real contact/debit and retreat have occurred. It calls no audit step, forced render or pose operation during this interval. It logs wall time, actual simulation clock advance, passive rAF opportunities and renderer-pass counts separately. Neither is labeled hardware/rendered FPS.
3. **Explicit posed visual inspections.** Outside the natural interval, the harness freezes and poses only the existing audit camera. Third-person views temporarily show the same actual bird card, then restore exact card visibility, audit-camera ownership, lens position and quaternion. A fixed actual-case camera derived from `ticket.contactLocal + [.85,.18,.8]` and the actual shop matrix is reused verbatim before contact and after retreat. The original real unit's bounds/contact are retained only as data; no ghost package is drawn. Zero simulation trajectory updates and zero gull-controller callbacks are permitted during posed shots.

The desktop pre-contact inspection and genuinely unpaused interval retain their existing sequence. Only the phone peck sequence has the additional explicit checkpoints below. It is viewport/touch emulation, not an iPhone/iPad hardware pass.

## Exact forward-only phone peck timeline

All times are relative to entry into the actual four-second `sakura-peck` phase. The existing controller advances forward using the unchanged production audit API. A missed checkpoint fails; no phase, elapsed time, bird pose, position, door, adapter or stock value is changed to recover it.

| Nominal peck time | Actual simulation checkpoint | Evidence |
|---|---|---|
|0.45s|First real tick at/after0.45s, within1/60s|Preparation, live/saved stock24; actual followed card from front, three-quarter and side.|
|1.4s|First real tick at/after1.4s, within1/60s|Still-stocked reach; actual eye POV/projection and the single fixed source-slot **before** image. All original slot23 matrices remain nonzero.|
|2.001s|First real tick at/after2.001s, within1/60s and inside the≤2.15s contact hold|The unchanged real contact/debit has occurred: live/saved stock23, original three source matrices zero, same three-part ticket UUID on the actual bill. Actual eye POV plus front, three-quarter and side card views of the contact hold.|
|3.0s|First real tick at/after3.0s, within1/60s|Recovery three-quarter view of the same bird/card/held package, then ordinary existing continuation through retreat, fixed source-slot **after**, roof drop and complete return.|

The checkpoint report retains requested and actual phase time, initial requested duration and every extra normal tick request. Production `audit.step` accepts a final partial dt, but `simulate` accumulates it before calling `advanceTown` at1/60s; the actor is never given a fabricated fractional update. At most two further normal1/60s requests may be needed to pass a floating-point accumulation boundary; the actual actor endpoint must remain within one tick of its nominal request. This is stepped simulation evidence, never an exact naturally displayed-frame claim. The phone does not duplicate the early generic source-before or generic carry inspection.

Each phone visual view holds the simulation frozen, waits60ms of **real wall time** to let the actual24Hz pixel-sprite cache expire, then calls the existing renderer before taking the PNG. These waits advance no simulation. Before/after counters assert zero trajectory updates and zero gull-controller callbacks. Posed views restore the exact original lens and followed-card visibility; frozen eye views assert they never changed either. No FOV, world geometry or render visibility workaround is used.

Phone front/three-quarter/side cameras use actual bird-root coordinates, targeting `[0,.035,.12]`, with offsets `[0,.35,1.35]`, `[.95,.35,.95]` and `[1.4,.3,0]`. The same already-followed sprite UUID is shown. These are explicit inspection cameras: root must review real shelf/wall occlusion, cropping, neck/wing/package silhouettes and source readability. The harness does not reposition a camera on failure or remove occluding geometry.

## Required stock/object facts

- All three original source-part instance matrices for actual slot23 are nonzero before contact.
- The saved and live stock are24 before the event,23 after it; the real saved theft journal contains one event.
- At pickup, those three exact source matrices become zero and the actual ticket object's UUID attaches to the actual bill, retaining body, flavour print and clear wrapper as three parts.
- That same UUID/three-part object later rests beside the actual rendered nest roof; expected floor height comes from the actual nest root world transform.
- The original actor/card identities remain present. The original controller takes the continuous existing route back to the street endpoint; there is no return seek/reset.
- Nils's position/yaw/room, yen, inventory and view preference remain unchanged through the trip. Normal real UI return restores the followed card.

The matching fixed-camera before/after images are central evidence for physical removal. POV projection metadata does not prove opaque visibility or readable artwork; root must inspect the actual images and video.

## Passive actual draw-time stock counts

The renderer observer reads the three real source `instanceMatrix` arrays/counts **at the entry into the original `renderer.render`, before `Reflect.apply`**, while TownSections has its temporary packed arrays installed. Reading a restored slot after rendering cannot prove that the renderer removed the shelf package; both independent facts remain required. A nonzero determinant counts one physical packed instance. No packed index is equated with original source slot23.

For every actual main beauty entry, compact rows retain scene/camera UUID and layers, pass reference, wall/phase time, frozen state and stepped/natural mode, live stock, all three source-part UUIDs, physical/zero/packed counts, matrix-attribute identity/version, and the exact prepared/held/reserved object's UUID plus its three part UUIDs/counts. Rows are bounded at8192; reader errors are bounded at128, with either overflow failing acceptance. Complete raw compact evidence is exported even when a subsequent check fails. Full16-element matrices are not recorded per frame.

A true right-eye beauty view requires the actual scene, perspective main lens with near0.025 and main layer, active unheld seagull observation and `audit.camera===null`. Explicit stock/card inspection cameras reuse that lens but are labeled separately. Kikkou ID and auxiliary/normal passes, private sprite layers and postprocess scenes are counted and excluded from beauty assertions. The pass classifier uses a visible counted shelf mesh when available and otherwise the first actually visible main-layer mesh; it never infers beauty from an ordinary material on a hidden shelf mesh. Unknown passes are labeled rather than accepted as beauty. Each accepted row is marked completed only after the unchanged original renderer returns.

The desktop asserts packed source counts24/24/24 immediately before the unchanged natural interval and23/23/23 at its first actual pickup snapshot; an available natural pre-debit snapshot is checked too. The phone asserts the same counts at its existing frozen eye1.4s and2.001s checkpoints. The latter views already rendered for their PNGs; this observer adds no render, step, camera change, fixture mutation or natural-interval action. Both cases require the same camera/source UUIDs and exact prepared three-part unit UUIDs, then held counts1/1/1 on the actual bill. Original slot23 zero matrices, live/save24→23 and fixed-camera images remain separately required.

Shelf count assertions apply at eligible shelf/contact views. Later flight/roof views can legitimately cull the shop; their raw observations are retained without imposing a false whole-island shelf-visibility requirement. `drawEligible` establishes scene membership, ancestor/material visibility and camera layers only. It does not establish frustum submission, opaque-pixel visibility or readable artwork: root must inspect the images and movie.

## Passive trajectory and observer restoration

The explicitly authorized `gulls.update` observer delegates the identical original receiver, arguments, result and original exception. It records only Shio, only after the declared fixture, for every advancing actual simulation-time callback. It is bounded at24000 rows and fails on overflow/reader errors. Nonadvancing callbacks are counted separately. No controller logic, adapter callback or authored pose is substituted.

Rows contain simulation time/delta, stepped versus natural mode, phase/u, actual root/joint/bill/eye world points, **visible head centre from the actual cached Gull head geometry bounding-box centre transformed by its real mesh matrix**, root/head and local/world wing quaternions, held/inside/reserving state, stock and held object identity. These are actual simulation samples, not a claim that each was rendered on screen. Use the raw data to review anticipation, head/bill arcs, overlap and settle before any motion polish.

The same passive renderer observer retains the real perspective camera for projection/posed-view restoration and compact draw-time evidence. Both observers restore the exact original methods in `finally`; unexpected replacement is not overwritten and fails acceptance. An interrupted posed view is also restored during cleanup.

## Video and limits

The context closes before its raw Playwright recording is renamed/hashed, ensuring a finalized file. If `ffprobe`/`ffmpeg` are available, the desktop also produces `natural-peck-retreat-unpaused.webm` from that finalized recording with no speed change or pose-image stitching. Video onset is estimated from page creation; conservative margins exceed observed video-duration/wall-duration drift. If both contact and retreat cannot safely be isolated, the report requires manual boundary review and preserves the full raw video instead of presenting a misleading short clip. The report gives exact natural wall/simulation timestamps. Playwright encoding can repeat compositor frames; encoded frame rate does not establish actual device FPS.

LIVE-BEFORE uses normal Chromium TLS verification against the real public URL, actually clicks Start, and requires the expected published `boot-BCHZBtF8.js`, running/nonblank canvas and no errors. Its expected published head is298b027 and root separately verified Pages run46120207308. A TLS/network failure is retained and **does not stop the local feature capture**. Overall `passed` remains false while `localRuntimePassed` can identify an independently green local run. No certificate validation is disabled.

Optional explicit switches:

- `GULL_CAPTURE_OUT=/absolute/output/path`
- `GULL_TIMED_FRAME_MS=50..1000` (default1000; smaller means more expensive real renders)
- `GULL_NATURAL_TIMEOUT_MS=240000` remains the unchanged script default. Root's explicitly declared next run uses480000 after measuring roughly37.5wall seconds per simulation second under software rendering; the action duration, retreat target and acceptance criteria are unchanged.
- `GULL_FIXTURE_MINUTES=<explicit open absolute town minute>` (default600)
- `GULL_CAPTURE_PHONE=0` or `GULL_CAPTURE_LIVE_BEFORE=0` to request a smaller, explicitly scoped pass
- `GULL_CAPTURE_EXCERPT=0` to retain only the finalized raw video and natural interval timestamps

Do not publish or declare animation acceptance from a script pass alone. Root still needs to inspect fixed source-slot images, actual eye POV, posed bird/neck/wing/package silhouettes, the genuinely unpaused video and head/bill trajectory. No physical-device/FPS, complete natural278-second creature cycle, full guard or publication claim is made by this harness.
