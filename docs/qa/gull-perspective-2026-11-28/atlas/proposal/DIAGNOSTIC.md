# Minimal Canvas2D source comparison — prepared, unrun

Run only after root releases the current GPU capture. The script has been written and source-reviewed but has not been parsed, imported or executed. No browser was launched in preparing it.

Exact command, before applying the proposal to the product checkout:

```sh
TOWN_CHROMIUM_PATH=/usr/bin/chromium node /workspace/johansson-label-review/atlas-diagnostic.mjs
```

Harness SHA256: `4182e7a77353edaacb9d845e2d6967c0dd5f8a7bcff73bfbaafa8813920bc1d8`.
Patch SHA256: `cb16b7d4924e75945a100b7f98cfa6f064966e58413c8d8aa58cd83026ecf122`.
`manifest.json` pins all three original and candidate authored files. Frozen copies are in `baseline/` and `candidate/`. The command requires the product files still to match their original base digests; if root applies first, stop and review the changed provenance contract rather than relabel the source.

The command creates one new external timestamped output directory here; `SANDWICH_LABEL_OUT` may select another fresh external directory. It refuses an output directory in the Town checkout and refuses an existing output directory.

The local server exposes two deliberately isolated source graphs, overriding exactly the three pinned authored files from the frozen copies. Every other requested module is the actual product module, retained and hash checked afterward. The baseline and candidate execute sequentially in fresh browser contexts. Neither page starts the town, loads the built runtime, creates WebGL, calls `getLabelMaterial` (which starts painted-image loading), registers a service worker, or writes product files. External network requests are rejected.

The actual `createLabelAtlas` and `paintFlavourCell` functions create the pixels. Japanese word checks capture actual Canvas2D `fillText` calls plus real `getImageData`/`putImageData` copy provenance; a fillText-only spy would miss the old egg words copied into Ham/Tuna. This is explicitly **not OCR**. All three observers are restored immediately after initial atlas creation.

The report and assertions cover:

- Actual base/Ham/Tuna product records, fixed cells33/40/41, exact atlas dimensions and unchanged `flavourShift` UV offsets.
- Original egg words, brand KOMUGI and ¥230; candidate Japanese Ham/Tuna words and English ribbon; old copied egg words exposed by the baseline negative control.
- Generic fallback for `toString`, with no inherited/undefined wording or egg claim.
- Pixel-identical original label; every pixel outside the two sandwich variant cells unchanged.
- Real repaint after redrawing the original cell, followed by repeated repaint, both pixel-identical to their initial respective cells.
- A real tea variant repaint and full before/after equality control across the two source graphs.
- Stable harness, manifest, patch, frozen copies, original product files and all requested dependency bytes, plus browser/server/HTTP errors.

Outputs include complete initial atlases, native 256×128 original/Ham/Tuna PNG crops per source graph, a separately labelled 3× reading panel, report.json with text provenance, mappings, pixel hashes, requested source identities and final integrity. Human inspection of the native PNGs/panel is still required. This diagnostic cannot accept the compiled delivery or any gull motion; the official runtime rebuild remains a later step after applying the reviewed change.
