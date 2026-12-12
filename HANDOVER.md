# Minato cast review · Second pass · 12 December 2026

Local branch `minato-character-acting`, game commit `be91288` on top of `b1fba32`. No push, pull request or publication. Sakura Shōten is unchanged.

## Current drawings

The viewer includes the 23 town residents and ten further character recipes. Eight existing Blender head sculpts keep their contours. The other 25 get individually tuned head profiles on the shared rig. Four designs use their own sculpt data for eyes, 28 use individually drawn eyelid curves and Mr Fujita retains his crescent squint. The 33 smiles, gasps and speech settings are separately specified. The characters share animation code, some symbolic expressions and accessories. The viewer's Face study mode hides skinned clothing and hair. It can also hide attached parts such as noses. Use the normal view to review the finished face.

## Verification

The build passed with a chunk size warning. Nineteen focused test files passed. After the last mouth edits, twelve affected test files passed again along with four runtime checks. The new test compares seven head widths at equal scale, lid curves through reactions, smiles, gasps and delivery settings. All 33 characters were rendered with local software WebGL in portrait, face study and surprise views. The standalone viewer controls were exercised through a local HTTP test before the last mouth edits. Mobile performance, every costume and a walk through the full town with the outdoor ink pass remain unverified. Next review the cast in dialogue under town lighting and check hat clearance on a phone.

## Delivery

The three patches are alternatives. From the original game revision `83f65d1`, use `game.patch` for both passes and their built runtime or `source.patch` for both passes without the generated build. From the first character pass use `second-pass.patch` alone. All three passed reverse application checks on the final tree. The standalone Cast.html uses WebGL 2 and contains the review code and assets. The previous video belongs to the first pass only.

---

# Minato cast review · 12 December 2026

Local branch `minato-character-acting` in nj22az/johansson-town, based on `83f65d1`. The game changes and compiled runtime are in `3b8b57fc9cc54194e2786a7d4e8070991ece6e64`. No push, pull request or deployment. The Sakura Shōten spin-off is unchanged.

## Changes

The cartoon renderer adjusts feature proportions while leaving saved recipes intact. Ten residents have individual settings, including Johansson, Thuận and Thảo. Other named residents use shared adjustments. Tetsuo keeps his original eye fit for his deep sockets. Thảo has two new curved locks on her head bone. The speech controller alternates two timed phrases with three open mouth drawings and a rest. Eye motion leads a turn, and the head settles after a speaking beat. Timing is procedural and silent. The existing walking and action clips remain.

## Review and verification

The runtime build completed with the large chunk warning. The final focused run passed 22 test files, including the runtime checks and the new face tests. A wider run also passed animation principles, grounding and wardrobe tests. Its missing guide fixture was restored and the cast tests passed on rerun. A failed eye placement check during development led to the Tetsuo adjustment. Both painted and rigged eye checks passed afterward.

The separate viewer uses the actual cartoon builders with studio lighting. A local Chromium test rendered portraits and exercised cast selection, expressions, speech and the full-body control with software WebGL. Direct file navigation was restricted here, so the test served the single HTML file through a local test route. The video is a silent staged performance. The main town was not playtested end to end. Review outdoor dialogue and low-light close-ups with the town's ink pass, the new locks under hats and mobile frame time before publication.

## Package

The two patches are alternatives. On a clean checkout of the base revision, use `git apply --check game.patch` and `git apply game.patch` for the ready-built changes. The smaller `source.patch` includes the source and tests only. It needs the project's normal runtime build and the sibling avatar-creator stage modules. Neither patch modifies the separate spin-off. Open Minato.html in a WebGL 2 browser for a standalone preview.
