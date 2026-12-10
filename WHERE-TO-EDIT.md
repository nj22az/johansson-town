# Where to edit this folder

This repository is Johansson Town since 7 November 2026 (it was the folder `johansson-town/` of
`nj22az/nj22az.github.io`). A push to `main` publishes it: `.github/workflows/pages.yml` copies the site, without
`docs/`, `tests/` and `output/`, to <https://nj22az.github.io/johansson-town/>. Work on a branch; `main` is the
published result. (Before the move it was published from a work branch of the Office repository by
`johansson-town-live.yml`; that route is gone.)

Johansson World (the game) is `johansson-town/`; Johansson Studio (the web studio) is `avatar-creator/` and runs on
World's own code.

## The title screen and the brand

- **What the World looks like** (ink, green, cream, typeface, the wordmark's setting): [`brand/`](brand/README.md).
  `tests/brand.test.mjs` fails when `brand/brand.json` and the stylesheets disagree; change both together.
- **The title's look** is `title-screen.css` and `line-ui.css`, the last stylesheets of `index.html`. `landing.css`
  and `base.css` come first and still hold an older title's layout; where the two disagree the later sheet wins. Do
  not read the look out of the earlier sheets (Pocket Camera's brand was copied from them once, wrongly).
- **Before deleting a title rule**, ask the browser whether it still decides anything:
  `node tools/title-style-proof.mjs --dead landing.css base.css` lists declarations that move no computed value, and
  `node tools/title-style-proof.mjs` compares every computed style of the title with `origin/main`.
- **Which typeface really draws a word**: `node tools/font-audit.mjs`.
- A stylesheet's `?h=` stamp in `index.html` is the first eight hex digits of the file's SHA-256
  (`scripts/build-runtime.mjs` sets it; set it by hand when only a stylesheet changed).

## The dock workshop (Chin & Tetsuo's electrical workshop, DW-2)

- **Walls, door, window, name board**: one plan, [`src/workshop/dock-workshop-plan.js`](src/workshop/dock-workshop-plan.js);
  the shell and board are built from it by `src/workshop/dock-workshop-shell.js`, the shed's street front by
  `src/world/dock-workshop.js`. Move the window or the board there, never in the builders.
- **Nothing in front of a window, in the door's swing or across the board**: `tests/dock-workshop-dw2.test.mjs` checks
  every fitting (library models, the Blender details, the code-built pieces; `tools/dock-workshop-items.mjs`) against
  the plan's clear zones. After moving anything: `node tools/export-dock-workshop-plan.mjs` and
  `python tools/dock-workshop-cad-dw2.py` redraw the CAD sheet (`art/dock-workshop/cad/DW-2.pdf/.dxf`).
- **The Blender details** (console bench, cork board, kettle on the sill, poster, exit sign):
  `python tools/blender/workshop_lived_in.py` (PyPI bpy), authored in room coordinates.
- **Pictures in the running game**: `node tools/dock-workshop-shots.mjs [--source] [out-dir]`.
