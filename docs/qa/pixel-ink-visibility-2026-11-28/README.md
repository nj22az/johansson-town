# Pixel animals with whole-World ink · 28 November 2026

The published `056584e` enables Kikkou everywhere. Its beauty pass hides extruded hull outlines. The shared pixel-sprite builder incorrectly tagged its entire animal picture as `userData.outline`, hiding Tama and all four gulls from the rendered World even though their object visibility flags remained true.

The repair removes that hull tag and uses the sprite material’s existing `noInk` contract for the ID pass. Its own shader still supplies the one-dot contour; the picture stays visible and never contributes a rectangular object ID. No animal geometry, motion or auxiliary lens changed.

The focused Kikkou suite passes 7/7, including the actual shared sprite’s visibility through the beauty callback, ID exclusion and restoration. The source render tool then passed all eight pairs: actual Tama/gull builders, desktop 1280×800 and mobile 390×844, each alone and with ground. It checked visible colour pixels against hidden-card renders, native target alpha, raw pixel-ink colour, unchanged ID bytes with/without the card, and no WebGL/page errors. `manifest.json` records the run and 101 source/dependency hashes; all source hashes were unchanged across capture.

Root inspected all eight OFF/ON strips: both creatures remain visible, with their own pixel contour and no rectangular border. Tama’s existing stiff sitting legs are plainly still a later polish item. These are isolated source scenes rendered in software Chromium at the actual 65° gameplay perspective, not a published/full-World or physical-phone verification. This report is a custom visibility diagnostic, not the vendored canvas inspector.

Reproduce from the Town with a fresh output directory:

```sh
TOWN_CHROMIUM_PATH=/usr/bin/chromium node tools/animal-render-check.mjs --render
```

Full-World verification follows the final runtime rebuild. No local repair has been published yet.
