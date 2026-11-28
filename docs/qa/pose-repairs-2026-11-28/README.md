# Procedural pose repairs — 28 November 2026

**Passed:** all 19 Fujita checks and all 5 fun-pose checks. Existing contact tolerances were preserved. The full 155-move audit is a strict shrink of the committed baseline: 1,010 failure tuples become 1,009, with no additions. Only `HideFace / Johansson / twins` is removed, measured passing with 18.1% difference. Other pre-existing animation failures remain for stage 5.

The authored movement brief is [POSE-REPAIRS-2026-11-28.md](../../../briefs/POSE-REPAIRS-2026-11-28.md).

| Check | Original fault | Final evidence |
| --- | --- | --- |
| Knee carrier into Fujita | 7.07 mm | 0 mm at the posed still |
| Fujita into knee carrier | 34.44 mm | 3.468 mm; existing limit is under 5 mm |
| Knee-support hand gaps | Forearms intersected the legs | Left 11.049 mm, right 3.595 mm; existing interval is −8 to +12 mm |
| Held effort | One still missed the motion through time | 72 frames, sampled every fourth frame: contact and actual wrist bounds pass |
| Thuan’s own torso while walking | Contact must remain within the town-reference comparison | Maximum 25.179 mm; reference 25.613 mm, unchanged cap 29.666 mm |
| Fujita’s HideFace hand | Right gap 51.96 mm, over 50 mm | Standing left/right 42.07/36.98 mm; seated 43.06/32.98 mm |
| Shoulder movement | No actual shrug | 20 mm × body scale, matching the reach solver; full, repeated and interrupted plays tested on 25 body/context cases |
| Held knee-carrier wrist | Soft IK could slightly exceed its bound | Actual x ≈ −0.3500, y within ±0.3289, z within ±0.2523 rad, inside the original anatomical ranges |

## Viewed evidence

- [HideFace: front, three-quarter, side and silhouette](hideface.png), on Vy, Fujita and Sverker.
- [Full loaded group: front, three-quarter, side and silhouette](plank.png).
- [Game shader / 65° perspective: small and large, standing and seated; load support close-up](perspective.png).
- [Fujita seated cycle](hideface-fujita-seated-strip.png) and [Sverker seated cycle](hideface-sverker-seated-strip.png).
- [Thuan’s standing entry / hold / release](carry-thuan-standing-strip.png), [walking / stopping / release](carry-thuan-walking-strip.png), and [the game camera boom](carry-thuan-game-camera-strip.png).

The complete [recording](/workspace/pose-review/pose-repairs-20261128-r2/complete-motion-cycles.webm) is 3.86 MB and remains outside git. [Motion manifest](motion-manifest.json) records all nine keyboard-triggered, unpaused cycles, including Vy’s standing/seated actions and interruption. All transforms stayed finite; maximum 60 Hz joint step was 0.14934 rad. No page, console or network errors were recorded.

**Scope:** the individual CarryLegs cycles have no load; they verify arm/gait transitions. The loaded group has viewed stills and strict contact samples through held effort. An animated loaded-group pickup/walk was not captured. These are actual shared avatar/animator/ink-pipeline previews in software Chromium, with the 65° game lens and an indoor 2.2 m camera-boom case. Full-town gameplay, mobile integration and physical-device performance are outside this isolated rig pass.

Visual review: hands follow curved approaches, the shrug/eye cover reads on small and large bodies, release and interruption return without a visible snap, the torso and limbs retain their shape, and the knee support stays below the legs. The held group reads as a rigid, supported load. Alive: restrained effort and a following hand. Weight: braced elbows and supported fingers. Thought: withdrawn face-cover acting. Appeal: clear cartoon silhouettes.

## Verification and provenance

```sh
node --test --test-isolation=none tests/fujitas-back-moves.test.mjs
node --test --test-isolation=none tests/fun-poses.test.mjs
node tools/animation-audit.mjs --write-baseline --out /workspace/pose-audit-full-final --quiet
node docs/qa/pose-repairs-2026-11-28/verify-baseline.mjs
python3 .agents/skills/threejs-game-director/scripts/check_evidence.py . --manifest docs/qa/pose-repairs-2026-11-28/evidence.json
```

[Subset proof](baseline-subset-proof.json) independently compares every measured failure in the [compressed official full report](animation-audit.json.gz) with the exact before/after baseline snapshots. It rejects additions and requires every removed failure to be measured passing. [Audit table](animation-audit.txt) and [generation identity](baseline-generation-identity.json) are preserved.

[Capture identity](source-identity.json) records fresh run `pose-repairs-20261128-r2` and the as-run hashes. The captured pose dependencies stayed unchanged. A concurrent `actors.js` change was outside this renderer’s import graph. Capture preceded the optional ferry foot-sampler import; the full audit used the final `de53c818…` animator hook with no sampler supplied. The optional sampler implementation changed during that audit in its enabled path; the no-sampler early return stayed a strict no-op. The parent’s complete guard verifies the final integration.

The [archived capture sources](capture-source/) retain the exact workspace paths and bytes used for this run. The [current-run manifest](evidence.json) explicitly uses `state:null` for an isolated live rig frame and makes no full-world active-play hook claim. Permanent protection is provided by exact contact/continuity tests and the principles ratchet; no new pixel golden was added. The existing [animation standard](../../ANIMATION-STANDARD.md) and [Three.js QA skill](../../../.agents/skills/threejs-qa-release/SKILL.md) governed review.
