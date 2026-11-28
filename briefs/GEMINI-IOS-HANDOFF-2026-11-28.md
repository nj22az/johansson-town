# Johansson World → existing iOS port · 28 November 2026

This is a **source handoff of work in progress**, not a finished or released game. Continue the existing iOS project;
preserve its code, project settings, navigation, saves and platform work. Reconcile this source into it rather than
resetting, replacing or restarting the port.

## Authoritative source and layout

- Game: [nj22az/johansson-town](https://github.com/nj22az/johansson-town), branch
  [`claude/dreamy-ritchie-cxufpl`](https://github.com/nj22az/johansson-town/tree/claude/dreamy-ritchie-cxufpl).
- Office/tools: [nj22az/nj22az.github.io](https://github.com/nj22az/nj22az.github.io). For source builds and tools, put the
  Town checkout at `nj22az.github.io/johansson-town/`. These are separate repositories; retain that layout.
- The owner's delivery message supplies the exact **commit containing this handoff**. Pin that commit for the transfer;
  branch tips can advance. Compare **every change from `298b027` to that commit**, including source, assets, data,
  generators, tests and build configuration. This document's inventory is a review aid, not a substitute for the diff.
- Use a separate reference checkout beside the existing iOS project if needed. Merge/reimplement changes deliberately
  in the port, record conflicts and preserve its existing functionality. Do not assume GitHub `main` alone contains
  this work. This handoff does not instruct publication or deployment.

Start with [AGENTS.md](../AGENTS.md), [CLAUDE.md](../CLAUDE.md),
[the takeover handover](HANDOFF-CODEX-2026-11-27.md),
[the current continuation](../artifacts/continuation-2026-11-28-gulls.md) and
[the animation standard](../docs/ANIMATION-STANDARD.md). Read the newest dated decisions first. Older entries retain
rejected attempts and superseded status; do not turn those into accepted fixes. The experimental status below updates
the older handover's can-research cursor, without changing its historical evidence.

## Product work to preserve

| Area | Required behaviour and identity |
|---|---|
| Studio identity and UI | Approved Johansson Animation Studios sailor SVG on the title screen and beside the existing electrical workshop entrance; retain the World wordmark and workshop identity. Warm hand-drawn paper/teal/coral/honey screens and menus replace the old LINE presentation. Retain self-hosted Figtree, accessibility, small HUD and reduced-motion behaviour. Legacy `line-*` names are compatibility names. |
| Loading and sound | Genuine loading progress, no artificial wait; original generated 2.2-second CC0 studio jingle, shared audio/mute state and user-gesture activation. Never substitute the owner's linked film recording. See `assets/audio/studio/README.md` and `tools/render-studio-jingle.py`. |
| Sakura vending | Only the machine outside Sakura sells beer; its cabinet/lower face are black. Other machines stay red and sell soft drinks. Visible cans, buttons, posters, menus, residents and saved stock agree. Retain age rules and Sakura's 23:00–05:00 beer stop. |
| Warehouse clearance | Harbour Warehouse, door, signs and their real mounts, lamp, advertising, collision, entrance/delivery destinations and affected path move together: 1.6 m west/0.4 m inland, to `(−15.2, −41.0)`. Do not restore the old floating signs or route. See [warehouse brief](WAREHOUSE-RAMP-SETBACK-2026-11-28.md). |
| Pixel animals | Tama and gulls retain square dots, existing sprite resolution/cadence, one-dot silhouette ink and the shared perspective/physical-point projection fix. Their cards stay visible under whole-World ink: material `noInk` must not hide the entire card as an outline. People, buildings and props stay cartoon. Sitting-pose polish remains open. |
| Whole-World Kikkou | Preserve per-object IDs and the ink pipeline in streets, islands, interiors, izakaya and ferry decks, including the existing comparison switch. Avoid replacing it with inverted-hull outlines or a new unverified visual style. |
| Gull life and camera | Follow an actual gull through harbour flight, fishing, walking, supported roof/pier landings and market activity. Preserve the real bird/eye frame, stable horizon, Hold/Back/Escape, touch/controller controls, reduced-motion startup and exact return to the saved player view. Observation keeps the player parked while ordinary world life continues. |
| Sakura roof home/nest | Home is on Sakura Konbini's actual upper roof, not its upstairs-floor slab. Retain the original low grass/twig/seaweed nest and the reproducible **CAD first, then Blender** chain: `art/props/gull-nest/design.json`, `tools/cad/draw-gull-nest.py`, `tools/blender/build-gull-nest.py`. Props remain cartoon. |
| Real sandwich theft | Gull uses the continuous shop, actual doors/shutter and real bill contact to take **one counted shelf unit**. Move that exact food, flavour label/UV/tint and wrapper; remove its original shelf geometry and debit matching saved stock exactly once. Keep closed/empty/stale/customer-race refusal, retained exit, bounded rooftop reserve and no player charge/reward. No decorative replacement or counter-only depletion. Preserve truthful Ham/Tuna Japanese labels and sandwich activity wording. |
| Other merged source | Retain Look viewer/activities integration, actual room/occupancy and camera guards; fictional-brand repairs; common face/body lighting; body/clothes/pose and generic-drink fixes; workbook-derived role corrections; and stricter audit/error handling. Reconcile every remaining source diff even when it is not listed here. |

Relevant gull detail is in [the camera/nest brief](SEAGULL-CAMERA-NEST-2026-11-28.md),
[camera brief](SEAGULL-CAMERA-2026-11-28.md), source/tests and the newer continuation. Earlier “review pending” notes do
not erase later inspected compiled desktop/phone shelf-removal and stock-depletion evidence. Conversely, that evidence
does not establish every animal action, target-device performance or universal animation compliance. The last recorded
compiled product source identity is `945b3c4a…`; it is not the commit identity of this source handoff.

## Ferry: retain integrated fixes; completion is still open

Preserve existing source fixes to retained approaches, access reservation, actual finite plank selection, upright
world/local heading, final-hull carry, crew identity ownership, manual boundary clearance, stairs and real drawn raised
cross-cleat sampling. Do not regress them while porting or declare the optional shoe solver accepted from controller
tests. Thuan's stopped crouch/appearance and complete boarding remain unproved.

The requirement covers **everyone**: scheduled residents, crew/master, player menu boarding/alighting, manual walking
and emergency access clearing, at both ports/directions. Walk across the real finite gangway with the existing radius,
step, solid and access checks; no teleport, direct shore/deck shortcut or invented flat floor. Different callers retain
their real routes, dimensions and speeds. See [ferry brief](FERRY-GANGWAY-2026-11-28.md) and
[all-caller source inventory](FERRY-CALLER-INTEGRATION-PREPARATION-2026-11-28.md).

## Experimental research is not installed product motion

[The experimental capsule](ios-handoff/EXPERIMENTAL-NOT-PROMOTED/) retains scoped source/evidence for continuation.
Its files must not enter the iOS runtime just because they are in this repository. Follow its manifest/README and
preserve failed receipts and exact identities; local `/workspace` or `/tmp` paths in historical logs are not portable
dependencies.

The copied capsule's [manifest](ios-handoff/MANIFEST.json) pins exact research files. Its additional quiet-standing
proposal explains why simply raising V11's staggered stance would overextend the legs, and proposes supported foot
recovery before rising. This is unselected source planning, not a new simulation or implemented live-boarding fix.

- **Can R3:** the selected external candidate has passed its native generation/identity gates and nine can checks.
  Handoff, grip and the 42-case animation audit remain pending. This is not accepted replacement product motion or a
  completed beer-drinking fix. Do not merge `wip/beer-booth` on that basis.
- **Ferry V11:** one default-cartoon Thuan/static-Minato case passed 181 actual rows: 42 preparation, both first foot
  flights, actual K36/N97 readmission and 42 stopped-tail rows, zero numerical violations. This is bounded prefix
  evidence, not a complete ferry. Genuine foot-shuffle turning, full gangway/moving-support traversal, anatomy/visual
  acceptance, other bodies/ports/manual speeds and actual Town/all-caller integration remain open. A selected saved
  pose is not a fresh simulation. Default online World is currently all cartoon; optional Pixar is a separate case.

Do not promote experiments by relaxing old guards, snapping anchors, relabelling a free foot as support or resetting
actual histories. Stage 5, remaining animal polish and unfinished drink work remain queued. **Ask the owner before new
creatures** (confirm pixel animals/cartoon people and props) **or the queued opengame audit**.

## iOS integration and validation contract

- Preserve resource identities, ES-module/relative URL behaviour, texture colour space/filtering, device-pixel-ratio
  handling, perspective, skin/rest/bind transforms and finite geometry. Include referenced binaries, self-hosted fonts,
  audio and licences in the app/package; retain generator inputs and tools in source. Do not bundle QA archives or
  research capsules as game content, or silently load a different body or asset fallback.
- An owned physical action needs one native/body update per accepted full fixed tick, actual self-distance excluding
  support carry, and the final support frame. Render frames must not tick it again; `update(0)` is not a presentation
  API. The optional fixed-tick bridge is still research, not an installed interface. Preserve legacy no-hook clocks and
  ordering. Await real settled ownership before hide/reparent/cancel/body refresh or identity transfer.
- Handle pause/resume, backgrounding, clock discontinuities, orientation/safe areas, touch/controller focus and audio
  interruption/unlock explicitly. Avoid giant catch-up steps, double stock commits or an abandoned camera/owner.
- Never weaken a test or increase an animation baseline to accept a regression. Run official generators rather than
  hand-edit generated files. Read the binding standard and applicable vendored Three.js/animation skills before work.
  Fictional brands only; never put the owner or family's photographs in the repository or port.
- The mandatory `node tools/ci-guard.mjs --test-concurrency=2` completed with exit1: **206 passed files, nine failed
  files, zero cancelled/skipped/TODO**, 1,534.607 seconds. See [the exact receipt](ios-handoff/checks/ci-guard-receipt.json)
  and [full raw log](ios-handoff/checks/ci-guard.log). The reporter gave file-level failures only; detailed causes remain
  to be diagnosed. This is an owner-requested WIP source-branch transfer, not a green release or main publication.
- Run relevant web checks and meaningful iOS device/simulator validation. Keep exact test commands/results and inspect
  complete moving actions, real pickup/shelf depletion/save reload, gull POV/return, full finite boarding/alighting and
  background/resume. Still images or a single body's prefix cannot establish all-caller motion or hardware performance.

Deliver a concise feature-to-iOS mapping: implemented files, validation evidence, unresolved conflicts and remaining
work. Distinguish **transferred source**, **integrated behaviour**, **verified behaviour** and **experimental research**.

## Current failed guard files

- `tests/animation-principles.test.mjs`
- `tests/boot.test.mjs`
- `tests/english-language.test.mjs`
- `tests/enterable-sites.test.mjs`
- `tests/ferry-engine-room-access.test.mjs`
- `tests/ferry-fixed-camera.test.mjs`
- `tests/resident-guide-catalogue.test.mjs`
- `tests/studio-mcp.test.mjs`
- `tests/visual-audit-freeze.test.mjs`

The source-only triage and held boot-double patch are provisional and unapplied. Do not treat them as verified fixes.
