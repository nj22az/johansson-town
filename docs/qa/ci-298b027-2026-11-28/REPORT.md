# CI triage: published main 298b027

Read-only investigation, 28 November 2026. Repository checkout: `/workspace/nj22az.github.io/johansson-town`; inspected current HEAD `1f8634111718319ff77ade77bae92d976e558a8e`. No repository edits, Node/browser/GPU runs, GitHub reruns, messages, pushes or publication were performed. This directory is outside the repository.

## Finding

The four failed browser jobs have one common cause: the shared ferry check expects an obsolete exact triangle count. It observes **84,864** triangles in the shipped H1-F2 GLB but published main's `tools/ferry-exploration-check.mjs:34` still expects **80,376**.

This is an exact model expectation out of date, not a runner installation problem, startup timeout, asset decode failure, or demonstrated room-entry defect. The existing branch already corrects the expectation to exactly 84,864; no assertion needs removing or loosening.

- [Guard workflow run 46120207295](https://github.com/nj22az/johansson-town/actions/runs/46120207295): push of `298b027816502c47033d3c3e076cffa75e36b664`, failure, 07:13:33–07:28:27 UTC.
- Its **guard job 140902837495 succeeded**: 185 files, 1,049 tests; 1,046 pass, 0 fail, 1 skipped, 2 todo; 845 seconds. Raw totals are in `job-140902837495.log`.
- [Pages run 46120207308](https://github.com/nj22az/johansson-town/actions/runs/46120207308): same commit, success, completed 07:14:37 UTC. Pages success does not establish browser-suite success.

## Exact failures and observed coverage

| Job | Observations before failure | Failure |
|---|---|---|
| iphone-startup 140902837279 | Cold portrait started at 52.03 s; live frame loop advances at 57.68 s; landscape at 60.41 s; warm reload at 94.79 s; final ordinary-lens restoration at 124.28 s. Running=true, loading 100%, no loading error. | `Expected values to be strictly equal: 84864 !== 80376`, from its call to the shared ferry check. |
| ferry-exploration desktop 140902837437 | Fresh full-graphics viewport, 58.81 s; ordinary-lens restoration, 76.58 s. Total report duration 80.32 s. | Shared check `ferry-exploration-check.mjs:34:136`; caller `ferry-exploration-smoke.mjs:33:4`. |
| ferry-exploration ipad-landscape 140902837517 | Fresh full-graphics viewport, 66.29 s; restoration, 86.76 s. Total 91.12 s. | Same count and stack. |
| ferry-exploration ipad-portrait 140902837579 | Fresh full-graphics viewport, 63.43 s; restoration, 83.36 s. Total 87.83 s. | Same count and stack. |

All installations, both checkouts and artifact uploads succeeded. These are normal exit-code-1 assertion failures, not 25-minute workflow cancellations. All three ferry reports have `errors: []`. The iPhone report has `errors: []`, `failedRequests: []` and only two console notices that the viewport key `interactive-widget` is unrecognized.

The shared check had already asserted loaded=true, error=null, mesh count=2 and total group mesh count=2 before reaching the triangle assertion. Its render call returned. The following GPU-error assertion and the successful asset step were **not reached**, so neither can be reported as passed. Its finally block did run and restored the ordinary lens, previous view, field of view and zoom.

## Independent model and branch-fix proof

The Python-only metadata observer `glb-metadata-proof.py` reads the GLB JSON accessors without loading three.js or rendering. Its saved output `glb-metadata-proof.json` proves:

- `assets/models/ferry-engine-room/minato-engine-room-h1-f2.glb`: 3,745,628 bytes; SHA-256 `2e36d9e9e2e29b826d6c162218356c783ab8965ff9c5e107d28be0f410867b1b`.
- The two primitives of mesh `Cube.883` have **35,456 + 49,408 = 84,864** triangles.
- The asset in published `298b027` is byte-identical to the current branch's asset.
- Current line 34 already expects exactly 84,864. `git blame -L 34,34` attributes the correction to **ef04a77b4327cb8ee3799936477cede0fc6aa44e**, 28 November 2026 01:35:20 UTC, “Give Johansson World its hand-drawn studio identity.” Its commit description explicitly says “update the exact ferry asset check to the shipped H1-F2 geometry.”
- `exact-count-fix-ef04a77.patch` preserves that exact one-number change. The complete published and current check files are saved alongside it.
- Relevant asset history: H1-F2 side frames `53782b3`, main-engine castings `399eaf3`, generator castings `4397257` (25 November). The last of these produced the current-size GLB. The applicable running handover also records these model revisions.

## Everything blocked after the assertion

The run must not be described as “WebKit passes.” The following acceptance remained unexecuted:

**Shared ferry, all four profiles:** GPU-error equality check; 600 ms ordinary walking and its bounds; free-look lens rotation; relative standing jitter; precision walking; real visible-machinery touch/click and thumb-zone release; actual drag orbit and zoom; returning to original feet; guide SVG map; overview cycling and all eight manual camera views; five machinery-room transitions; 12-frame pacing observation. Cleanup/restoration alone ran.

**iPhone after the ferry call at tools/iphone-startup-smoke.mjs:240:** Izakaya entry; live authored dining-door hit targets and exits; Sato Ramen entry, then Izakaya re-entry and frame progress; Sakura upstairs office and its two selected poster prompts/close-ups; complete room-resource lifetime loop (two warmups per venue, venue baselines, three checked cycles per venue, released room/window buffers and bounded retained resources); saved room discovery across reload; real graphics-context loss during startup and full HDR/ink restoration; ordinary URL after a simulated twelve-hour absence and its bounded START time; final uncaught-error/crash and graphics-console assertions.

The iPhone's recorded startup/reload/rotation observations remain useful evidence, but room/resource/recovery acceptance must be scheduled later. This historical failure supplies no evidence about the current gull, gangway or can-motion changes.

## Workflow requirements and minimal future reproduction

`.github/workflows/johansson-world.yml` runs these scripts from the Town checkout inside the Office site's checkout, because each script serves its parent site directory and expects the URL `/johansson-town/`. The workflow checks out `nj22az/nj22az.github.io` at the workspace root, then `nj22az/johansson-town` into `johansson-town/`.

Requirements: Node **24**, package-lock dependencies (`playwright 1.61.0`), the matching WebKit browser and Linux native dependencies, Xvfb, Mesa/software graphics. Both smoke scripts launch WebKit with `headless:false`; the workflow wraps them in `xvfb-run -a` and supplies `LIBGL_ALWAYS_SOFTWARE=1`. Each script creates its own HTTP server, so no separate server is needed. Service workers are blocked.

The phone uses the iPhone 13 Playwright profile. Ferry contexts are separately created iPad Mini portrait 744×1133, landscape 1133×744, and desktop 1280×800. None is physical iOS/Safari or evidence about Apple GPU/process limits.

After the current gull movie releases the GPU/CPU, use the already-built current branch runtime and schedule **one browser job at a time** from `/workspace/nj22az.github.io/johansson-town`:

```bash
LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a node tools/ferry-exploration-smoke.mjs desktop
LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a node tools/ferry-exploration-smoke.mjs ipad-portrait
LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a node tools/ferry-exploration-smoke.mjs ipad-landscape
LIBGL_ALWAYS_SOFTWARE=1 xvfb-run -a node tools/iphone-startup-smoke.mjs
```

Install requirements only if absent: `npm ci --no-audit --no-fund`, then `npx playwright install --with-deps webkit`. Those commands and the reproduction commands were **not run here**. Do not rerun old main merely to observe the same stale assertion. Keep the exact corrected count and let later real behavior assertions expose any further issues.

## Preserved evidence

- Five raw job logs: `job-<job-id>.log` (four failures and successful guard).
- Workflow/job/artifact metadata: `workflow-metadata.json`, `guard-run-metadata.json`, `pages-run-metadata.json`.
- Four original artifact ZIPs plus extracted directories, each containing report.json, failure.png and recording; the iPhone archive also contains portrait.png and landscape.png. All four ZIP SHA-256 values match GitHub's reported artifact digests.
- Failure screenshots were inspected. They show a live rendered street after the shared check's finally block restored the original camera, not the failing engine-room assertion point. Videos are preserved but were not watched.
- Artifact IDs: iPhone **15253980994**; desktop **15253562052**; iPad landscape **15253811145**; iPad portrait **15253871100**.

## Pending handover text for root

“Read-only CI triage at 1f86341 inspected published main 298b027: Pages run 46120207308 succeeded; guard run 46120207295 is red solely because iPhone startup and all three ferry profiles stop at the shared obsolete exact GLB count 80,376 versus actual 84,864. The standalone guard job passed 185 files / 1,046 pass / 0 fail / 1 skipped / 2 todo. Current branch already retains ef04a77's exact-count correction. Python metadata independently proves the published and branch GLB are byte-identical and total 84,864 triangles. Raw logs, all four verified artifact archives and full skipped-behavior list: /workspace/ci-triage-298b027/REPORT.md. No Node/GPU/browser test or GitHub rerun was performed. Schedule all four browser smoke profiles one at a time after the current gull movie; startup observations alone do not establish ferry exploration, room lifetime or recovery acceptance.”

No repository handover was edited because root explicitly assigned read-only work with an outside report; this paragraph is ready for root to integrate into its concurrent handover.
