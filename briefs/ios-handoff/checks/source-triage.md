# Source-only triage while the publication guard runs

Scope: product snapshot `bc2f129`; no test, model, native, renderer or product-module execution was performed for this
review. No product or test file was changed. The running guard's `ci-guard.log` has emitted failed-file markers for all
six files below. Its final detailed stacks and completion result were **not yet available** when this note was written.
These are source findings and hypotheses, not fixes or six proven root causes. Root must reconcile the final raw log.

| Failed file observed in guard | Observed source/evidence and next diagnostic scope |
|---|---|
| `tests/animation-principles.test.mjs` | The ratchet at lines135–140 rejects any new body/check failure; lines143–148 also reject stale baseline entries. Prior continuation documents unfinished can-principles regressions, including Vy arcs and Johansson ease. **The current failing assertion and exact additions have not been observed.** Do not conflate product results with the separate external R3 report or expand the baseline. Read the final stack/actual additions before deciding a repair. |
| `tests/boot.test.mjs` | Strong source-derived early-boot suspect: `tests/fixtures.mjs:24` makes a separate `window={}`, while boot line79 stubs only `globalThis.addEventListener`. New `src/game.js:674` creates the gull camera, whose `src/input/seagull-camera.js:50,62` calls `win?.addEventListener` with `win=globalThis.window`; the method itself is not optional. Real browsers provide this API. **No current TypeError stack has yet been observed.** Held boot-local patch below repairs the double without weakening assertions, but is unapplied/unrun. |
| `tests/english-language.test.mjs` | Existing saved artifact `/tmp/town-english-inventory.json`, observed mtime `2026-11-28 18:25:55.742760547 UTC`, contains exactly one finding: `src/world/warehouse-layout.js`, character offsets640–645, value `港倉庫`. The test's child writes that path; this review only read/copied it, did not rerun the inventory. Source confirms `WAREHOUSE_PLACE.jp` moved from scenery-classified `warehouse.js` into new `warehouse-layout.js`, outside the script's scenery set. **This is observed saved data plus a concrete classification mismatch, not a final stack or independent child-provenance receipt.** Preserve the physical Japanese sign and English UI policy; review the classification deliberately rather than deleting the label or broadly disabling scanning. |
| `tests/enterable-sites.test.mjs` | This reads game source, imports builders used by its extracted `roomShell`, builds Town and flood-checks interiors/exits/outdoor arrivals. It does **not** import the complete game or construct its gull camera, so boot's Window suspect does not explain it. Source changes affecting this test include warehouse placement/exit/colliders and the separate Kitano passenger-pier landing. Those are inspection surfaces only: **the actual failing subtest, place, path and assertion remain unknown** until final output. Keep its functional-interior, street-route, finite-support and clearance assertions intact. |
| `tests/ferry-engine-room-access.test.mjs` | No full-game/gull-camera import. A strong separate lifecycle suspect exists: test lines54–57 call `crew.place(720)` and immediately assert ear protection in the snapshot. New crew bodies default `earDefenders:false` (`ferry-crew-aboard.js:119`); `initialise():162–170` places them below without the old initial equipment setup, while protection is now updated only in `update():295–296`. That can leave a newly placed below-deck crew member unprotected until the next update. **The current failing assertion is still unobserved**; also retain the other geometry/head-fit checks. |
| `tests/ferry-fixed-camera.test.mjs` | Imports neither the shared DOM fixture nor full game/gull camera. It tests lenses, framing, finite ferry walkthrough/access and GLB/source geometry, including standalone Node child processes. The Window event patch cannot fix this file. **No concrete cause or failed subtest is established.** Inspect final output to distinguish a child/setup failure from a real geometry/access/framing regression; do not alter placements, clearances or expected data based on this source-only review. |

## Held browser-double proposal

`boot-window-events.patch` SHA256 `625272b60642c4af77789543e51926ac7981dffb3355603877984dd38f7ba256` targets boot source
SHA256 `b16c927b855d78cf05669bee2fd829b0b03c3e18ff53b8b93b4034f044bcf9ba`. It adds boot-local EventTarget-backed Window
add/remove/dispatch methods, preserves the existing separate global-input no-op and deletes only those fresh bindings
through `t.after` on success/failure. Read-only `git apply --check` passed. It is **not applied or executed** and must
first be checked against the actual stack. No shared-fixture patch is justified by the two ferry failures: neither
uses the affected full-game constructor, while shared `installDOM` is referenced by305 test files.

## Publication meaning

This source-branch transfer remains work in progress. Failed markers, unverified hypotheses and the unapplied proposal
must stay visible. Nothing here establishes a green guard, a released game, completed ferry boarding or accepted new
animation. Root owns the final raw guard log, process receipt, exact pushed commit and honest updated handoff.
