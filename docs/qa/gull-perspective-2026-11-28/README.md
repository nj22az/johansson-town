# Shared animal perspective and sandwich wording · 28 November 2026

**Source evidence only.** The shared pixel lens maps actual body/bill points through the same perspective as nearby real food. Tama and the gulls retain their existing pixel resolution, frame rate and ink. Animals stay pixel sprites; people, buildings and props keep the cartoon look. This bundle does not accept mouth motion, a full World trip, the later compiled delivery, physical devices or publication.

## Projection checks and isolated renders

[Source checks](projection/source-checks-27-pass.log): 27/27 passed, including the real physical-point mapping, shared-room parent transforms, product/brand checks, gull checks and Tama's existing route/contact checks. The meaningful [old-source negative control](projection/baseline-negative-control-r2.log) fails the actual physical-point mapping at **1.1m**, with scale1 and a perspective view. Its exact [old source](projection/baseline-pixel-sprite.js) and [loader](projection/baseline-loader.mjs) are retained. The earlier attempt failed a camera-type assertion; it is pinned externally, not presented as this mapping control.

The [fixture manifest](fixture/manifest.json) and [log](fixture/animal-perspective-r1.log) retain all eight source-render rows: two animals × near/off-axis × desktop/phone. Every row passed its seven limited visibility, native-target, ink, ID-rectangle, camera and error checks. Eight unchanged metadata JSON files accompany four representative Kikkou-ON images:

- [Tama near, phone](fixture/tama-sit-near-mobile-ground-on.png): the extreme near framing clips her at the viewport edge.
- [Tama off-axis, desktop](fixture/tama-sit-offaxis-desktop-ground-on.png).
- [Gull near, desktop](fixture/gull-glide-near-desktop-ground-on.png).
- [Gull off-axis, phone](fixture/gull-glide-offaxis-mobile-ground-on.png): a distant, small sprite.

These are isolated source scenes rendered by software Chromium, not the full island or continuous action. The sitting pose remains stiff and queued for polish. Visibility checks do not provide aesthetic or motion acceptance.

**Keep the identities distinct.** The completed fixture's 128-file graph hash is `52d71741e71fddd1e501327fd4a31697e668b3e35e97323389b224c708295d50`; its pixel-sprite input is `6f07a1495a0a9b395a51380ae153caa44d9914db7077a7286ce6d0c7acec798f`. Afterward, an explanatory JSDoc header was added, without a functional edit. Both exact source byte versions and the [compressed header-only diff](projection/header-only-change.diff.gz) are retained under `projection/`; the fixture version was reconstructed by reversing that header addition and verified against the manifest's exact size/hash. The later official build uses canonical source hash `945b3c4aa55cc36ca00c64a5079a82d834fd61db41d07a7db9a70f3a128af251` and `boot-DRf7QIYq.js`. Its broader source-hash contract differs from the fixture's. This bundle does not turn the earlier source render into compiled-runtime verification. [Detailed provenance](source-provenance.json).

## Sandwich wording

The unchanged [paired Canvas2D report](atlas/report.json), [reading panel](atlas/comparison-readable-3x.png), six native256×128 crops and [results](atlas/RESULTS.md) retain the single successful baseline/candidate run. Ham reads **ハムサンド / ハム入り**; Tuna reads **ツナサンド / ツナ入り**. The original remains egg. Cells33/40/41, UVs, original pixels, all pixels outside the two variants, the tea equality control and repeated repaint remain unchanged. `toString` receives generic wording through the hardened own-property lookup.

The exact [patch](atlas/proposal/sandwich-flavour-words.patch.gz), [harness](atlas/proposal/atlas-diagnostic.mjs), [manifest](atlas/proposal/manifest.json), baseline/candidate authored copies and original command note are archived unchanged. Word assertions track real Canvas2D text draws and ImageData copies, not OCR; retained pixels were separately inspected. Existing English ribbons still cover part of the price/storage note in both versions. The existing illustrated fillings and hue turns are unchanged. No committed test suite was added for this wording correction.

[Retained-copy digests](retained-copy-digests.json) identify exact originals; [bundle digests](bundle-digests.json) cover retained files. [External artifact digests](external-artifact-digests.json) pin complete raw captures, full atlases and the 18-input atlas snapshot kept outside the repository. Large raw captures are deliberately not duplicated here. Archived `.patch`/`.diff` snapshots are stored as `.gz` so their exact blank context lines remain intact without creating repository whitespace errors. Decompression reproduces the original bytes; [gzip snapshot digests](gzip-snapshots.json) retain compressed and original/decompressed sizes and SHA-256 values. The immutable harness/command note still names the original external uncompressed files. Tool-output contents have not been reformatted or edited.
