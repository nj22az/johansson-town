# Johansson World's brand

One place that says what the World looks like, so nobody has to work it out from the stylesheets again.

| | |
|---|---|
| Ink | `#33434a`: JOHANSSON, outlines and words |
| Sea teal | `#397e83`: WORLD and accents; `#2d686d` for small light text on buttons |
| Paper | `#fff5df`: warm interface surfaces |
| Coral and honey | `#c76c51`, `#d9ad57`: quiet playful accents |
| Typeface | Full self-hosted Figtree Variable, 300–900 (SIL OFL 1.1); plain and long vowels use the same family |
| Wordmark | JOHANSSON, ExtraBold, tracked .025 em, over WORLD, ExtraBold, tracked .2 em, 5 px between; at the smallest size 30 px over 24 px |

On 27 November 2026 the owner rejected LINE UI and chose "Hand-drawn cartoon: warmer colour and playful shapes".
The title, loading presentation and game menus use paper, inked edges and soft tactile controls. The live town remains
the scenery. `line-ui.css` and its old token names are compatibility names, not the design reference.

- [`brand.json`](brand.json): the same, for programs.
- [`wordmark.svg`](wordmark.svg): Figtree ExtraBold outlines, shaped and kerned at the smallest setting. Regenerate with
  `python3 tools/render-world-wordmark.py` (fontTools, brotli, uharfbuzz). The tool also measures the shipped font cmap
  and hashes. Other projects, including the Office's older Pocket Camera title, are not updated by this generator.

## Where the game reads these

The game does not load this folder. Its title is drawn by `title-screen.css` (`--title-text`, `--title-green`,
`--title-surface`, the `.logo-main` and `.logo-town` rules) and `line-ui.css` (`--world-font`, `--world-teal`), and
`tests/brand.test.mjs` fails when either of them and `brand.json` disagree. Change the look in the stylesheet and
here together.

## Why this folder exists

On 9 November 2026 Pocket Camera's brand was copied from `landing.css` and `base.css`: yellow and orange letters with
a green outline, WORLD in a tilted red box, a gold and a navy. None of it was what the World showed. Those were the
rules of an older title, still in the files and overridden by the two stylesheets above; in the running game
`--gold` and `--rust` both resolve to the interface green. The owner saw the result at once ("the landing page …
doesn't look quite right"). The lesson was to look at the drawn screen and ask the browser which rule wins, never to
read a look out of a stylesheet. On 10 November the overridden title rules were deleted
(`tools/title-style-proof.mjs` shows the title computes the same styles without them) and this folder was written.

The dated history above describes the old presentation. Today `--line-*` aliases select the World's new palette and
full local Figtree; `--gold` and `--rust` select warm brass and muted coral. Typography regressions preserve the original
requirement that plain and long vowels draw consistently, with actual cmap/hash checks and a browser glyph audit.
