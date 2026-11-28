# World interface typography

The owner rejected the LINE interface on 27 November 2026 and chose a warmer hand-drawn cartoon direction. The complete
Figtree Variable normal Latin and Latin-ext faces draw the interface at weights 300–900, including ā ē ī ō ū and the
Vietnamese names. Japanese uses the system Japanese font. No external font service is required.

The two `figtree-*-wght-normal.woff2` files are unmodified from
[`@fontsource-variable/figtree@5.3.0`](https://www.npmjs.com/package/@fontsource-variable/figtree/v/5.3.0), npm tarball
SHA-1 `df8e3e467d3cceb1eb982ae2ed04a4accb284f65`. The package's licence is copied unchanged as `OFL-Figtree.txt`.
File SHA-256 hashes and measured character maps are generated in `figtree-coverage.json` by
`python3 tools/render-world-wordmark.py`; do not edit that generated file. `tools/font-audit.mjs` verifies the browser
actually uses these local glyphs across weights and long vowels with external requests blocked.

`figtree-macrons.woff2` is the retired ten-letter patch, retained for older cached pages. New styles do not use it.
