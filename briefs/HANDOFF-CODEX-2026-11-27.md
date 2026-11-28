# Handover to Codex · Johansson World · 27 November 2026, night

**Read this first. It's self-contained and points to everything else.** Claude's session ended here, at the owner's word:
"prepare to handover to codex now your usage is almost up". The long running record of the day, a section per piece of
work with every number, is `briefs/HANDOFF-SAKURA-RESTROOM-2026-11-26.md`. Look things up there; this file says what to
do next.

## 1. Where things stand

| | Commit | State |
|---|---|---|
| `main` (live at nj22az.github.io/johansson-town/) | `90430d9`: the gulls too, on the owner's "Push to main" (guard green at `8d86c51`) | before it `f429ab8` (Tama) | Tama published on the owner's "Push it" after a green guard (1,041 of 1,044); before it `0643dfc`, `00e0c0c` |
| `claude/dreamy-ritchie-cxufpl` (the work branch) | its head | the gulls (`5daf24f`, runtime `8d86c51`): guard green at `8d86c51` (1,043 of 1,046, none failing); published |
| `wip/beer-booth` | `147baae` | the beer drink's unfinished work (section 5); not merged |

**The owner said "Yes" to publishing the branch to `main`** once the full guard passes (27 Nov, night, to "Do you want this
pushed to main when the tests are done?"). The guard was running at handover; its result is in section 2. If it was not
published by Claude:
1. `node tools/ci-guard.mjs --test-concurrency=2` on the branch head: about 25 to 30 minutes, 155+ files. Every file must
   pass (the runtime package passes once `npm run -s build:runtime` has been run on the head; it was, at `e212b54`).
2. If it is green: `git push origin claude/dreamy-ritchie-cxufpl:main` (a fast-forward; check with
   `git merge-base --is-ancestor origin/main HEAD`). The Pages run publishes it.
3. If anything fails: fix it, or leave `main` alone and tell the owner what failed.

**What the branch carries beyond `main`:**
- The real Hawaii shirt: boxy, straight hem with vents, an all-over print, the camp collar and the tank top under it.
- Stage 4 of the animation standard.
- The Chura Stars: the radio's singer, now fictional.
- The data and ferry test fixes, and the places and residents fixes.
- Tetsuo's bath boiler at Umi-no-yu.
- The bodies, poses and clothes fixes.
- The Blender beer drink at Minato's counter for every body.
- One skin colour for face and body.

## 2. The last guard

At `e212b54`, `node tools/ci-guard.mjs --test-concurrency=2`: **1,041 tests, 1,038 pass, 0 fail**, 1 skipped (east-lawn's
gateball court, switched off), 2 todo (notes already there); 1,447 s. The animation audit: ease 124/154, anticipation
24/141, arcs 71/145, overlap 56/146, twins 64/129, squash 14/14, volume 155/155; every check 8/155. After it, only the
handover's own documents changed. **Published to `main` on the owner's "Yes"** (this file's commit is `main`'s head): the
first job of section 1 is done; check the Pages run and the live page.

## 3. The owner's open requests, in order

1. **"Fix all outstanding errors"** (27 Nov). Done for most; five files still fail outside the guard, and each needs a decision
   or a tool rather than a code fix:
   - `tests/onsen-seats.test.mjs` test 2: the massage chair's clear space was measured in Studio on 14 Oct. Sverker's redrawn
     body leaves it by up to 38 mm, though it touches none of the chair's geometry. Re-measure with Studio's
     `town-studio/modeller/tools/keep-clear.mjs` in `nj22az/jojo` (located by Codex on 27 Nov; it is absent from the Office
     site's `main`). It takes `TOWN` pointing to this checkout.
   - `tests/fujitas-back-moves.test.mjs`, the plank carry. Thuan carries at her knees with her forearms level. The kit's forearm
     is thicker than its flat hand, so his thigh sits 34 mm into her forearm. A choreography decision: either the load rests
     on the forearms, or the forearms slope up to the hands.
   - `tests/fun-poses.test.mjs`, HideFace on Mr Fujita: his right hand stays 52 mm from his face (the test asks for 50). His
     arm can't reach further. The pose's description says "the shoulders up", which it doesn't do yet.
   - `tests/drink-grip.test.mjs`: after a can, the next drink's first sip is 41 mm off the lips (`consumeW` reset to 0 by the
     can's drink in `src/avatars/animate.js`). Given to the beer work (item 2).
   - `tests/office-workbooks.test.mjs`: needs Codex's builder (`@oai/artifact-tool`). `service-work-log.xlsx`'s cached cell
     still reads "Harbour master"; he is Sverker since 26 Nov (`9ca68be`). Codex can rebuild it.
2. **The beer drink** ("Remake it follow Disney principles how should it look when anyone drinks beer"). Done: every body
   drinks the Blender-keyed mug, pint or small glass at Minato's counter (`src/avatars/drink-beer.js`,
   `tools/blender/drink-beer.py`, `drink-beer-keys.py`), and residents at the counter stools drink it too. Left, in this
   order (the beer section of the running handover has the numbers):
   - booths and standing drinkers still use the old drink, which steps 0.13 rad and 32 mm a frame;
   - wrists go up to 0.058 rad past their limits on a later sip, and one 0.062 rad step on Thao's small glass;
   - the mug's handle hand: fingers through, thumb on top (it is a fist round the bar now);
   - Johansson's small glass poured from the bottle;
   - a kanpai clink;
   - the can's audit leftovers;
   - the 41 mm sip after a can.

   Booths, standing and later sips are half done on the branch `wip/beer-booth`: section 5 says what is there and what
   fails.
3. **The animation standard** (the owner, 27 Nov: strict adherence to dylantarre/animation-principles):
   `docs/ANIMATION-STANDARD.md`, `.claude/skills/animation-standard/SKILL.md`, `tools/animation-audit.mjs` with
   `tests/animation-principles.test.mjs` and its baseline. The baseline is a ratchet: it only ever shrinks.
   - Stage 5 is next: the remaining anticipation (Laugh, Bow, HairTuck, HeelRock, DramaFinish, CollarTug, the 13 moves,
     SitDown and StandUp, Kachashi and Shrug on Sverker), the twins, the arcs (`ARCS_WITHOUT_DRAG`), micro-overshoot and
     velocity steps.
   - Stomp has no squash.
   - HoldOn's fists pass through the jaw on the way in (12.7 mm).
   - Vy's kneeling toes stay 16.6 mm off the floor.
4. **Queued by the owner, for when the animation is "truly spotless":** "audit this repo add it to our toolbox as well and
   give suggestions on how Johansson world can become a fun game https://github.com/nexu-io/opengame that someone would like
   to buy". Not started.
5. **Answered after takeover:** beer only in the machine by Sakura, its cabinet black so it is recognisable. Section 8
   records the local implementation; beer still stops 23:00 to 05:00.

## 3a. New from the owner, at handover: the cat and the seagull in the Kikkou technique

The owner (27 Nov, night): "can you make the cat and the seagull in the blahaj sprite stacked kikkou technique?
https://kuraneko1.github.io/blahaj-kikkou-3d/". Not started.

**Who they are:**
- **The cat is Tama, the cat from the quay.** So far Tama lives only in the storyteller:
  - `src/feed/evening-news.js` line 26: Tama left the market with a whole squid;
  - `src/feed/places.js` lines 45-46: "Tama the cat" by the window seat, the town paper and the poetry shelf, and
    "negotiating with Tama the cat".

  There is no cat in the 3D town.
- **The seagull is the harbour gull.** Four circle over the harbour in `src/world/quiet-life.js`, built from a sphere and
  two flat planes, without the World's ink. The feed also has "a gull stood on the roof of the harbour office"
  (`evening-news.js` line 28) and "feeding a gull" on the pier (`places.js` line 115).

**What the technique is,** read from the page's source on 27 Nov. Its badge still says "2-pass sprite stack engine", but it
no longer stacks pixel slices:
- Pass 1 draws an articulated 3D mesh with real depth and three flat, camera-aligned cel steps. There is no inverted-hull
  outline, so no false lines in creases.
- Pass 2 lays it over the backdrop and draws one even ink line, from 16 directions in screen space, round the true
  silhouette and where two objects meet. Each object's ID rides in alpha.

The World already took this look: AGENTS.md, "25 November 2026: cartoon cast online, Kikkou ink for the World",
`briefs/HANDOFF-CARTOON-CAST-KIKKOU-2026-11-25.md`, and `src/render/ink-pipeline.js`.

**Ask the owner first:** the page's real-mesh look, or true sprite stacking (pixel slices drawn one above another). Then:
- Build Tama and the gull as small articulated figures in that look.
- Give each a place and a reason, as the town requires ("nothing random"):
  - Tama: the quay and the fish market, and the window seat and print room the feed names;
  - the gull: over the harbour, on the harbour office's roof, and at the pier where people feed it.
- Make both usable by the storyteller (`src/feed/`), not only the game.
- Animate them to `docs/ANIMATION-STANDARD.md`:
  - the gull: a flap and glide with overlapping wingtips; a landing with anticipation and squash;
  - Tama: walk, sit, wash, and the tail following through.
- Keep them free of z-fighting, with tests, and show the owner software renders.

## 3b. Tama, made by Claude at the very end (the owner: "I think you can make the cat Claude", "I want the same style as the shark")

`src/world/tama.js`, built with the town (`town.js`, `world.tama`), ticked with its clock.
- **Her day:** the fish counter 06:30, the sun on the quay 09:30, the boats by the bollard 15:30, under the auction roof
  19:00 (`TAMA_SPOTS`, each with its reason; `TAMA_ROUTES` round the auction's tables and past the ice plant).
- **Her look is the shark's:** her 3D body on layer 30 is drawn 24 times a second into a 72-dot picture (`pixelSprite`),
  lit by the town's lights. A card facing the camera shows it, with square dots and a one-dot ink line. A soft oval
  shadow lies under her.
- **Her test:** `tests/tama.test.mjs` is in the guard. Her places and ways are clear of the quay's fittings, and her walk
  has no jumps. Sheet: `docs/qa/tama/pixel-sprite-2026-11-27.jpg`. Software renders only.
- **Left to do:**
  - Her sitting pose: the hind legs read stiff; fold them under her as a cat does.
  - The picture's camera is orthographic: from very close, her paws can sit a little off her shadow. Match the game
    camera's perspective.
  - ~~The harbour gull in the same look~~: done (`src/world/gulls.js`, branch `gull` then the work branch; see below).
  - Give her to the storyteller: the feed's places, and the gull's.
  - The owner has not seen her in the game.

## 3c. The gulls, made by Claude at the very end (the owner: "Then make the seagull")

`src/world/gulls.js`, built by `quiet-life.js` in place of the old sphere-and-plane gulls.
- **What they are:** four umineko (black-tailed gulls) circling the east quay, with their reason recorded in `GULLS.why`.
- **How they're drawn:** each is a small 3D bird drawn as a pixel sprite. The drawing is shared with Tama now, in
  `src/render/pixel-sprite.js`. Each gull has its own picture layer (26 to 29; Tama has 30).
- **How they move:** they flap in bursts and glide between them, the outer wing a beat behind the inner. They bank and
  pitch with their way.
- **Tests:** `tests/gulls.test.mjs` is in the guard. `tests/town-renewal.test.mjs` now finds the gull by its new name.
- **Sheet:** `docs/qa/gulls/pixel-sprite-2026-11-27.jpg`.
- **Not done:**
  - a gull standing on the harbour office roof, or on the pier being fed (the feed's stories);
  - their call;
  - the owner has not seen them in the game.

## 3d. Next creatures in the same look (the owner, 28 Nov: "Is there anything else that would look good in this style? Maybe fish?", then "Hand over to codex")

**The rule** (proposed by Claude, not yet ruled by the owner): animals are pixel sprites (`src/render/pixel-sprite.js`);
people, buildings and props stay in the town's cartoon style, so the fish on the auction's ice stay as they are.

For a crowd (a shoal, the crabs), draw a few poses into one shared picture rather than one picture per animal, so it costs
little on a phone. Each animal needs its reason in its data, a test and software-render sheets shown to the owner. In this
order:
1. **Koi in the Harbour Park pond.** Their keeper and why are already data: `HARBOUR_POND_KEEPER` in
   `src/world/harbour-park-garden.js`. Christina feeds them fu at 10:00, on her way to open the bath, and leaves the tin out
   for the children. They crowd to her side and break the surface. Seen from above, through the water: white with red, and
   orange with black.
2. **A shoal of small fish off the pier**, where residents fish and someone feeds a gull (`src/feed/places.js` line 115).
   It scatters when a line goes in; a gull from `src/world/gulls.js` can dive at it.
3. **Hermit crabs (yadokari) on the beach**, between their shells at low tide.
4. **Geckos (yamori) on the walls by the lamps at night**, waiting for moths.

Ask the owner before starting, and confirm the rule above.

## 3e. The Kikkou line on the whole World (the owner, 28 Nov: "I want it one the whole world")

Done by Claude on the work branch: `kikkouWanted` (`src/render/kikkou-ids.js`) is now on everywhere. Before, only Sakura,
its office, the izakaya, the ramen shop and the ferry's indoor floors had it. `?kikkou=0` turns it off to compare.
`tests/kikkou-ink.test.mjs` was updated to the ruling, and the runtime rebuilt. Off and on, from the same lenses:
`docs/qa/kikkou-world/off-on-2026-11-28.jpg`.

**Check before or right after publishing:**
- **The frame rate on the owner's iPad outdoors.** The ID pass draws the whole town once more each frame. If it is slow,
  draw the ID target at a lower resolution outdoors, or leave the far scenery out of the IDs.
- **Flicker where two faces share a plane outdoors.** Run `tools/near-coplanar.mjs` over the street, as was done for the
  rooms.
- **Clutter in the distance.** Far buildings and power lines get busy with lines; thin it further with distance if the
  owner finds it too much.

**Published to `main` at `056584e`** on the owner's "Proceed", after a green guard (1,043 of 1,046, none failing).

## 3f. Look shows the thing itself, and Johansson's shorter neck (28 Nov)

- **The Look viewer** (`src/ui/look-viewer.js`). The owner: "When looking at something it should show an enlarged view like
  the item viewer in Sakura ... I want to be able to enjoy the graphics".
  - **What it does:** every "Look at …" that has something to show opens it big, on its own stage, framed above its words.
    Drag to turn it; pinch or scroll to come closer.
  - **How it finds the thing:** the meshes at the prompt and the rest of their thing-sized group. In a room merged after it
    is built (the workshop's wall), it cuts out the part at the prompt (`nearPart`).
  - **Tested:** `tests/look-viewer.test.mjs`. Seen in the game on the workshop's Jonsson poster:
    `docs/qa/look-viewer/workshop-poster-2026-11-28.jpg`.
  - **Not yet looked at, one by one:** every other Look in the town and the rooms. Some may show too much or too little
    (tune `LOOK_PICK`, or give a prompt its thing explicitly), and the drawing pins on a merged wall are not cut out with
    the print.
- **Johansson's neck: NOT DONE, reverted.** The owner, with two pictures: "Johansson's neck is too long can you make him
  look more as the second picture". In the second picture his head sits down on the shirt's collar.
  - **What was tried** (commit `c419467`): `src/avatars/build.js`, the sturdy frame's neck from 1.9 to 1.2 times standard,
    with 28 mm of neck between collar and jaw. The guard then failed in four places, and it was reverted to publish the
    Look viewer:
    - `tests/animation-principles.test.mjs`. New failures: DrinkCan and DrinkCanOpened ease on Johansson (the Blender-baked
      can drink, `tools/blender/drink-can.py`, needs re-baking for the new proportions), Huff arcs and CarriedPlank twins.
      New passes, to take off the baseline: HideFace twins, Salute overlap.
    - `tests/pair-poses.test.mjs`: Fight, his chest 7 mm into Thuan; BackToBack, the backs 42 mm apart.
    - `tests/rugged-head.test.mjs`: "a neck". It enforces the 26 Nov ruling "he should have a neck"; update it to the new
      ruling (a short neck, about 15 to 45 mm showing).
    - `tests/avatar-polish.test.mjs`: the collar test's "at least 60 mm" becomes 15 to 45 mm (as in `c419467`).
  - **To do:** apply `c419467` again, then re-bake the can drink and re-pose Fight and BackToBack for his new height. Shrink
    the animation baseline, run the guard, show the owner, publish on the owner's word.

The Look viewer is **published to `main` at `298b027`** on the owner's "Push", after a green guard (1,046 of 1,049, none failing); the neck is not.

## 4. Seen and not fixed (smaller)

- Clothes still laid on the generic neck radius:
  - the hair clip is 22 mm into the perm's curls and 8 mm into the swept ponytail, and floats 9 mm over a bald head;
  - a pendant sits 4 mm inside Johansson's neck;
  - the tee's neck rib and the contrast polo's collar band are laid the same way;
  - the one-piece swimsuit's straps sit 0.5 mm from Thuan's neck.

  The fix is the one `afterbath-outfit` took: use `m.neckR`.
- The seated shirt's hem goes into the lap (`src/avatars/springs.js`, `hemSpec`), and there are ink specks on the shirt close
  up.
- Two comic backdrops (sato-ramen, minato) are stale on purpose: their capture (`tools/render-feed-backdrops.mjs`,
  `views.json`) no longer frames the moved rooms. A re-capture moved the feed's cameras and seats and failed
  `feed-seating`, so it was reverted.
- On days Sakura's errand rota gives Tetsuo the last shopping slot (17:10 to 17:33), what's after 18:00 is now the boiler.
- A hat added to a resident outside `wear()` would miss the figure's light (`src/avatars/figure-light.js`); none found.

## 5. Merged at the very end

**The beer drink's unfinished work is on the branch `wip/beer-booth`** (`147baae`; pushed on the owner's word, 27 Nov:
"Push wip/beer-booth"). It is two WIP commits on top of `4b180a5` and is **not** merged into the work branch, because its
new tests fail. Its own notes are in that branch's `briefs/HANDOFF-SAKURA-RESTROOM-2026-11-26.md`, "27 November, late
night".

**What it has:**
- Blender bakes for any table: `drink-beer.py --table counter|booth|held`, `drink-beer-kit.mjs --seat …|--standing`, the
  new `drink-beer-held-keys.py`. Each bake needs its own `--out`.
- The last of the glass: the LAST part, blended into a later sip by how much is left (`beerLastBlend`).
- Booth keys, and a glass on the left at half the booth seats, drunk with the left hand (`mirrorMotion`, `BASIS_L`,
  `glassYawAt`).
- The held drink for 'Drink' and 'DrinkStanding'.
- The drink after a can starts from where the can left the arm (`animate.js` `ownArmLast`, `handoffFrom`; rim 16.2 mm off
  the lips → 0.0).

**Its tests at `66c3082`:**
- Passing: drink-beer 11 of 11, izakaya-beer and izakaya-bar 15 of 15.
- `drink-beer-sips` fails 3 of 3: on the 60% to 45% sip, Johansson's mug goes 24.2 mm into his face, not diagnosed; and a
  hand is 12–20 mm inside the table at the counter.
- `drink-beer-tables` passes 1 of 14:
  - Every booth run fails only the hand-in-table check, by 24–25 mm. Its own guess: the resting hand on the thigh is under
    the booth table's top, or the check's box is wrong.
  - Test 1 compares samples half a frame apart: fix the check to compare at equal times.
- `drink-grip` fails 3 of 4, as expected until the beer glasses leave `SIPPED`.

**To continue:**
1. Merge `claude/dreamy-ritchie-cxufpl` into it. It touches `animate.js` and `drink-grip`.
2. Make the tests pass without loosening them.
3. Render and look at the game sheets (`tools/hand-shots.mjs --beer …`).
4. Then merge it into the work branch.

Seen there and not fixed: a resident's can sip has no blend in or out; the ordinary drink from the hand (tea, coffee) jumps
the hand 80 mm in one frame at 1.7 s.

Not started: the mug's handle hand, the small glass from the bottle, kanpai, the can's audit leftovers.

## 6. Working here

- **Rules:** `AGENTS.md` (the owner's decisions, newest first, take precedence), `CLAUDE.md`, and the Office site's
  `AGENTS.md`/`CLAUDE.md`.
  - Nothing random: every item has a who and why in its data.
  - No glitches: clipping, pops and floating are bugs.
  - No z-fighting (`ferry/yard/standards/JSY-STD-403-no-z-fighting.md` in the site).
  - Fictional brands only.
  - The owner's and family's photographs never go in this public repository.
  - Never weaken a test to pass it.
  - Never hand-edit generated files (motions, products data, workbooks, the design book, the runtime): run their tools.
  - Docs refer to "the owner", never "him".
  - Publish to `main` only on the owner's word, one push per word.
- **Layout:** clone the Office site (`nj22az/nj22az.github.io`) and put this repository at its `johansson-town/` (a clone or a
  symlink). The runtime build (`npm run -s build:runtime`) follows into the site's avatar creator and fails without it; the
  site ignores `/johansson-town`.
- **Tools that worked in a Linux container:**
  - The guard: `node tools/ci-guard.mjs --test-concurrency=2`. Higher concurrency timed out and ran out of memory on 4 cores
    and 15 GB.
  - Resident portraits, after any change to `build.js` (its hash is in `guide/portraits.json`):
    `TOWN_CHROMIUM_PATH=<chromium> node tools/render-resident-guide.mjs`.
  - Hand and move sheets (`--beer pint|mug[:resident]`, `--can`, `--moves … --wind --fixed`, `--hold`, `--set`):
    `node tools/hand-shots.mjs …`.
  - The game itself, in software WebGL: load `/johansson-town/?audit&visual-audit` and use `window.__JOHANSSON_AUDIT__`:
    `setTime(minutes,{rain})`, `teleport`, `stand`, `face`, `enter(room)`, `camera={pos,at}`, `render()`, `step(ms)`.
    `tools/tv-overlay-shots.mjs` is a working example.
  - Blender work runs on `bpy` from PyPI in a venv (Python 3.11). `tools/blender/drink-can.py` and `drink-beer.py` build and
    render the drinks.

  All of these renders are software renders, not a phone: say so when showing the owner.
- **Workflow** (the owner, 24 Oct): Codex prototypes detailed three.js rooms and characters on `development`; Claude takes
  them to Pixar standard in Blender (`nj22az/jojo`, branch `pixar`); `main` keeps the simplified cartoon World. This
  handover carries the work branch's state so Codex can continue it.

## 7. Codex takeover assessment · 27 November 2026, 18:46 UTC

The owner additionally asked: "Identify if anything else needs to be taken care of now". This is the assessment before
the implementation queue above. **No gameplay code changed, no beer branch merge, no publication and no opengame audit.**
The old publication permission in section 1 was used by Claude; it is not permission for another push to `main`.

### Verified state and checks

- Cloned the Office site at `/workspace/nj22az.github.io` (`main`, `e851a0d`) and the Town inside its `johansson-town/`.
  Town `main` and `origin/claude/dreamy-ritchie-cxufpl` are both `0643dfca8ae24d8b9711ecb3692bf6b25952f1cb`;
  `origin/wip/beer-booth` is `147baae881dd5696b28b502b4e5e1c494d814f5b`. Local Town work now uses
  `claude/dreamy-ritchie-cxufpl`; these handover edits are uncommitted and unpublished.
- **Pages succeeded:** [Publish Johansson Town, run 46050903077](https://github.com/nj22az/johansson-town/actions/runs/46050903077),
  exact `0643dfc` head, completed successfully at 18:38:54 UTC.
- **The live game loads:** a fresh Chromium/SwiftShader context at
  `https://nj22az.github.io/johansson-town/?audit&visual-audit` reached "Island ready" and entered gameplay, all 37 loading
  assets succeeded, no page errors or failed requests. Opened and inspected the street screenshot. Local evidence:
  `/workspace/johansson-checks/live-report.json`, `live-street.png`; runner `/workspace/check-johansson-live.mjs`.
  This was software rendering at a 390×844 viewport, **not a physical phone test**. The interactive Cloud Browser alone
  could show only the title and recovery screen because its graphics renderer reports WebGL disabled, including on retry.
- `tests/runtime-package.test.mjs` passed on the unchanged published checkout; no runtime regeneration needed for this
  assessment. `node tests/office-workbooks.test.mjs` reproduced exactly the stale service-work-log cached cell:
  `Harbour master` versus `Sverker` (2 pass, 1 fail). The installed `@oai/artifact-tool` is available in the environment;
  the existing workbook builder has not yet been run. Locked npm dependencies installed successfully.
- Full local guard and the other outstanding test files **not rerun** in this assessment. The earlier 1,038/1,041 result
  remains Claude's recorded run, not a claim about a new full-suite run.

### Additional immediate work

1. **Repair and rerun the browser smoke checks before the next release.**
   [Guard workflow run 46050903137](https://github.com/nj22az/johansson-town/actions/runs/46050903137) already has failures
   in `iphone-startup` and all three ferry-exploration profiles (iPad portrait, iPad landscape, desktop). All four stop at
   the same stale assertion in `tools/ferry-exploration-check.mjs:34`: 84,864 actual versus 80,376 expected triangles.
   The loader uses `minato-engine-room-h1-f2.glb`; its GLB JSON was independently counted (84,864 triangles,
   two primitives, 3,745,628 bytes), and `docs/qa/ferry-engine-room-h1/blender-finish-audit.json` agrees. The generator
   detail commit `4397257` records that asset change. This is evidence for correcting the exact expected asset count,
   **not removing or loosening the check**. All subsequent ferry interaction assertions still need to run. The phone job
   did pass cold startup, advancing frames, rotation and warm reload before this assertion.
   The Node `guard` job was still running when last checked; do not call the overall GitHub workflow green.
2. **Complete the testing inventory.** `tests/ci-guard.txt` has 182 files, while `tests/` has 491 `*.test.mjs` files.
   A green guard does not establish that every test in the repository passes. Preserve the existing rule: add each
   repaired known-failing file to the guard. Review CI resource limits when adding more: its Node job has 15 minutes
   and uses the tool's default concurrency 4, while the handover's reliable local command is concurrency 2 and took
   1,447 seconds. This is a configuration concern to measure, not a confirmed timeout in the current run.
3. **Correct the chair-tool dependency.** The tool is in `nj22az/jojo/town-studio/modeller/tools/keep-clear.mjs`, verified
   through GitHub. Obtain its applicable instructions and asset source before running its measurement/check/export
   workflow; never enlarge the published card's generated boxes by hand. The Office+Town layout alone does not supply it.

After these checks, keep section 3's repair → beer → animation order. The handover's clipping/floating issues remain
bugs, including HoldOn's jaw crossing, Vy's toes and the seated shirt hem. The detailed record also leaves a visual
brand review of magazine bitmaps and synchronising jojo's brand rules open; the source-string brand test cannot verify
bitmap lettering. The owner's vending-machine scope decision was subsequently answered and implemented in section 8.
Kikkou phone validation, further standalone-web simulation stages and the rest of the Blender cast are longer-term
work recorded in AGENTS.md; this assessment did not start them. Ask the owner before the queued opengame audit, as requested.

## 8. Owner steering after takeover · Sakura's machine and the studio logo

The owner: "Only by Sakura , repaint it to be black so we can see that it’s different"; then "Can you bring my Johansson
Animation Studios logo into the Johansson World". The owner chose both the title screen and an in-world sign, and put
the sign **outside the existing workshop**. These choices are now recorded at the top of AGENTS.md.

Implemented locally on `claude/dreamy-ritchie-cxufpl`, based on `0643dfc`, not committed or published yet:

- `vending-catalogue.js` separates Sakura stock from soft-drinks-only stock. Player menus and their purchase callbacks
  carry the machine's stock; resident purchases read the same stock from their interaction anchor. Missing and unknown
  stock default to soft drinks. Existing saved cans, age rules and the night stop remain supported.
- `vending.js` builds matching displays, buttons, side posters, maker capacity plates and liveries. Only Sakura has
  the three beers, beer lamps and alcohol notice; its cabinet and lower face are black. Other street machines and the
  Port Terminal's remain red with soft drinks. The Studio catalogue's Sakura-machine prop uses that same black variant.
- Copied the approved sailor vector unchanged from the Office site's `animation-studio/johansson-logo.svg` to
  `assets/graphics/brand/johansson-animation-studios.svg`. A small static title credit keeps the existing World wordmark
  and avatar Studio link. A cream enamel logo plaque sits left of the electrical workshop entrance, clear of its meter,
  door and canopy. The existing electrical workshop name and purpose remain. The plaque clears the wall corrugation
  by 20 mm; the logo is offset paint, following JSY-STD-403.
- Added `tools/update-title-capture.mjs` so the title/Guide image can be refreshed from a clean real-game PNG rather than
  retouching the old red machine in a picture. It records hashes/provenance and retains older images for cached CSS.

Checks completed:

- Direct Node files: vending-beer **11/11**, vending **4/4**, vending-loop **3/3**, vending-placement **3/3**, systems
  **8/8**, no-real-brands **6/6**, brand **5/5**. Regressions exercise actual cabinet vertices, exactly one beer machine,
  real player callbacks and resident purchases, no beer at the terminal, and safe defaults. No thresholds loosened.
- Final runtime build and runtime-package checks succeeded for the new stock, logo, refreshed title image, original
  cue and hand-drawn UI. Runtime outputs, stylesheet hashes and service-worker version were generated by the tools.
- Current compiled game entered gameplay with no page errors or failed requests. Six street machines were inspected
  through the harness: exactly one black/Sakura/beer at `[-6.81,0.04,-32.73]`, five red/soft-only. Inspected real-game
  screenshots of the black machine, soft machine and workshop plaque. Full title screenshots at 320×568, 390×844 and
  1280×900 have no horizontal overflow. This is **Chromium/SwiftShader software rendering, not physical-device testing**.
  Local review: `/workspace/johansson-checks/current-request/report.json` and PNGs.
- Clean Sakura hero recaptured using `TOWN_CHROMIUM_PATH=/usr/bin/chromium node tools/cloud-boot-smoke.mjs --world-hero
  /workspace/johansson-checks/clean-hero`: four steps, no errors, clean photograph at 86.7 seconds. This is the input for
  the title-image generator; the earlier review capture had interface overlays and is not the title image.
- The first town-wide z-fighting scan was interrupted deliberately so it did not compete with the software browser;
  its separate rerun passed **13/13** in 69 seconds, including the workshop plaque. Local log: `/workspace/no-z-current.log`.
- No full local guard on these changes; no publication permission requested or used. Original section 3's test repair,
  beer work and animation stage 5 remain queued after the owner's new steering. `wip/beer-booth` is untouched.

## 9. Original free studio jingle and hand-drawn game interface

The owner asked for a more sophisticated loading screen like the video jingle, supplied `https://youtu.be/RNQ7FRAx0cI`,
then requested **"Make your own jingle public domain and free"**. After seeing the screens, the owner rejected LINE UI
and chose **"Hand-drawn cartoon: warmer colour and playful shapes"**. These are the current instructions in AGENTS.md.

- The reference film's current two-second warm-paper badge source was located in `nj22az/Animation`, branch
  `fog-film-2026-11-17`, `Badge.tsx`. Its audio master and image sequence are not in that repository; direct video
  retrieval was blocked by the proxy. No film recording, sample or melody was copied.
- `tools/render-studio-jingle.py` composes and synthesises the original 2.2-second D–F♯–E–B–A–D cue: soft reed,
  plucked bass, quiet bell and room tail. MP3, generated cue/hash JSON and dedication are in `assets/audio/studio/`;
  the WAV is reproducible in ignored `output/studio-jingle/`. Melody, arrangement, master, MP3 and generator are
  **CC0-1.0**, free for commercial reuse without payment or attribution; logo rights remain separate. Deterministic
  MP3 SHA-256: `b90a9244bddc65cfbaab957ce0119ed2ed26af46d125a891963297368594b18a`.
- Measurements: 36,253 bytes, 48 kHz stereo, 128 kb/s MP3, decoded 2.199977 seconds, −16.9 LUFS, −9.4 dBFS encoded
  true peak and silence by 2.16 seconds. See `assets/audio/studio/README.md`.
- Badge tap or Start plays through the shared town audio context and mute control. Importing the title is silent.
  Muting during decode prevents deferred playback; saved mute is read before an early badge tap. Ownership remains
  with the source until onended, preventing overlap after a hidden tab resumes. Start does not repeat a cue heard.
  The old title-only AudioContext chime is removed. `tests/studio-ident-audio.test.mjs` passes 2/2 and is in the guard.
- `studio-loading.css`, `title-screen.css` and the global game skin use original warm paper, marine ink, sea teal,
  coral and honey, uneven static inked outlines and soft tactile controls. The approved sailor SVG is unchanged.
  Genuine progress/readiness and error recovery remain in control: no artificial hold or wait for the ident.
  Finite opacity reveals are static for reduced motion; the old delayed title-menu reveal is removed.
- The complete self-hosted Figtree Variable replaces LINE Seed JP. Fonts and OFL licence are in `assets/fonts/`.
  `tools/render-world-wordmark.py` regenerates the SVG from `brand/brand.json` and writes measured font cmap/hash data.
  Exact brand assertions were updated for the owner's new visual choice; long-vowel regressions now bind actual font
  hashes and cmap coverage, rather than requiring the rejected LINE family. No tolerance was relaxed.

The separate town-wide z-fighting rerun passed **13/13**. Six startup-focused files passed, including heavy boot.
After the final UI/audio build, eight files passed together: runtime-package, brand, studio-ident-audio,
loading-progress, startup-failure, startup-recovery, title-preview-save and start-order. A separate UI regression run
passed nine files: brand, comic-effects-mcp, home-directory, no-real-brands, okinawa-fish, quiet-hud, studio-ident-audio,
town-directory and ui-icons. The strict quiet-HUD contrast tests pass; its stylesheet was placed last as required by
the existing order assertion. No input/layout mechanics or contrast thresholds were loosened.

The compiled-game browser review passed genuine delayed loading, actual gesture-only MP3 playback, one shared audio
context, saved mute before activities initialise, prevention of overlap after suspended-tab resume, immediate ready
controls, gameplay entry without repeated cue, static reduced motion and injected startup failure/retry. Saved games,
the Town book and Field book opened and closed. The menu fits a 390×844 viewport; it computes the new paper and Figtree
styles. No page errors. Inspected the loading/title/menu/Field book phone screenshots and reduced-motion 320×568 and
844×390 loading screenshots. Static layout checks cover 320×568, 390×844, 844×390 and 1280×900; the offline real-glyph
font audit passed. These are **Chromium/SwiftShader software renders, not physical phone tests**.

Durable evidence: `docs/qa/sakura-machine-logo-2026-11-27/loading-review.json` and `font-review.json`; local screenshots
and runner report: `/workspace/johansson-checks/loading-final/` and `/workspace/johansson-checks/cartoon-ui/`. The detailed
timed brief is `briefs/LOADING-STUDIO-IDENT-2026-11-27.md`.

No push, beer merge, animation stage 5 or opengame audit was performed. The original repair → beer → animation queue
remains in section 3, and the full publication guard has not been run on this unpublished local work.

## 10. Publication authorised · 28 November 2026

The owner now said **"Push to main"**, authorising one publication of the studio/UI/Sakura changes after the required
guard. The previous sections record the work before that authorisation.

The fresh remote check found `origin/main` advanced from `0643dfc` to `90430d9`, including Tama and the harbour gulls.
They are preserved by merging that actual remote head into the local studio/UI branch; section 1's older table and
"gulls not on main" note describe the earlier Claude handover, not this verified remote state. Runtime conflicts are
resolved by rebuilding from the merged sources, retaining the currently published manifest's chunks for cached pages;
no generated chunk is merged or edited by hand. `wip/beer-booth` remains unmerged.

The release review also corrects `tools/ferry-exploration-check.mjs`'s **exact** count, 80,376 → 84,864, to match the
shipped H1-F2 GLB (2 primitives, 3,745,628 bytes), its Blender finish audit and generator detail commit `4397257`.
No mesh/GPU/movement/camera assertion is relaxed. Browser checks must now continue past the formerly stale count.
The Actions Node guard is aligned with the required local command: concurrency 2 and 45 minutes including setup;
its old 15-minute budget could not accommodate the recorded 1,447-second run.

The initial local guard was stopped after the newer remote head was discovered. A new complete
`node tools/ci-guard.mjs --test-concurrency=2` will test the merged publication candidate (185 files, with Tama, gulls
and the studio-audio regression). Do not call the interrupted run a pass. Publication and live deployment verification
remain pending until that new run succeeds. Local log: `/workspace/johansson-publication-guard-2026-11-28.log`.

The merged-game touch review passed the corrected 84,864-triangle check, movement, free look, stationary stability and
precision speed, then exposed a real input race: machinery inspection changed mode between frames while the walking
thumb zone still owned the view. `resetFerryInput()` now synchronously updates the existing ferry UI, so the existing
`ferry-viewing` class releases the thumb zone immediately and restores walking ownership on return. No camera motion,
walking behaviour, CSS hit-test rule or test tolerance is relaxed. The existing between-frame regression now exercises
the real explorer/UI and asserts both class transitions inside the panel throttle; its focused run passed. The complete
rendered helper and full guard are being rerun on this fix before publication.

## 11. Updated handover and gangway priority · 28 November 2026

The owner supplied the newer self-contained handover and reported: **"I saw Thuan doesn’t walk properly onto the ferry,
how about the other characters? Everyone needs to walk on the ferry properly via the gangway."** Publication is held
while this is investigated and fixed for passengers and crew, with boarding/alighting continuity and proper walking
surfaces checked. Nothing from the local studio/UI branch has been pushed to `main`.

- Fetched and merged the remote work-branch notes through `2088d3b`, preserving sections 3b–3d and the local work.
  The new-creature rule in section 3d remains proposed: ask before starting koi and confirm animals as pixel sprites,
  with people, buildings and props staying cartoon. No new creature or opengame audit has been started.
- **Published `90430d9` verified:** Pages [run 46063569467](https://github.com/nj22az/johansson-town/actions/runs/46063569467)
  succeeded. A fresh live Chromium/SwiftShader context loaded that exact boot entry, entered gameplay, found Tama's
  pixel card at `[24.4, 0.06, -39.85]` on the east quay and four visible gull cards above it. No page errors. Looked at
  the live Tama and gull screenshots. This is software rendering, not a physical device. Evidence:
  `/workspace/johansson-checks/live-90430d9/`.
- The full guard on `d42a53d` was stopped for the new boarding priority. It had exposed one actual test failure: the
  resident-guide title check required the old literal `<section id="start">`. The replacement requires the exact new
  initial `loading-island` state, disabled Start and title-before-guide order, preserving the launch and guide checks.
  Its focused suite passes 2/2. Do not call this interrupted guard green; complete it again after the new fixes.
  Preserved log: `/workspace/johansson-publication-guard-pre-boarding-2026-11-28.log`.
- **Office workbooks repaired:** the existing builder regenerated all three XLSX files and the catalogue. It now writes
  native Excel date serials so the current artifact-tool exporter preserves the strict cached-cell contract. The
  service log's SV-005 cache says Sverker; source-canonical Chin assignments also refresh. Unchanged tests pass 3/3,
  all three rendered sheets were inspected and formula-error inspection found none. Added `office-workbooks.test.mjs`
  to the guard. Evidence: `/workspace/johansson-checks/office-workbooks-2026-11-28/`. Regenerate runtime after the source
  repairs settle, since the builder is included in its source hash.

Work continues on gangway routing first, then the outstanding strict pose/chair tests, beer branch, Tama/gull polish,
and the approved next item in the owner's new ordering. Each motion change still requires its rendered sheets and
the animation standard; generated data is only rewritten by its tool. The latest instruction does not authorise
merging failing beer work or starting the proposed new creatures without asking.

## 12. Strict repairs and Three.js skills · 28 November 2026

The owner added **"https://github.com/majidmanzarpour/threejs-game-skills use these skills"**. All ten are copied
unchanged into `.agents/skills`, pinned to `8cbda8bbfeb9b47b4c683bc32edb9bf04e3e16e2`, with MIT licence and provenance.
Commit `dcfc333` records that decision in `AGENTS.md`; developer skills and internal evidence stay out of Pages.
Root has loaded director, gameplay, debug, QA and relevant graphics guidance. Existing owner decisions and the binding
animation standard remain authoritative. Concise continuity state is `artifacts/game-progress.md`.

- The chair is genuinely repaired in local commit `ec923d5`: Studio measured 161 bodies / 14,117,406 vertices into 59
  clearance bands, retaining every old recipe plus the actual cast. Narrower authored padding and an outer-set narrower
  coin housing make real space; no clearance box or tolerance was trimmed. All 12 official Studio checks and six
  affected Town suites pass. All seven old anchors, seat, colliders and footprint remain. Official tools produced every
  generated file. Root inspected the sheet. Reproduction, hashes and Studio source patch:
  `docs/qa/onsen-clearance-2026-11-28/`.
- Actual Thuận, crew/master and player now share supported gangway routes. Room controllers release crew normally;
  actor identity persists throughout shore/queue/plank/deck. Kitano has drawn pedestrian concrete, connector, rail
  opening and piles. Its departure backs 24 m before swinging, leaving at least 1.900 m actual hull clearance. The
  22-minute advertised crossing and vehicle bow ramp remain.
- Independent review found and regressions closed clock jumps replacing an occupied floor, held machinery removing
  a deployed floor, and boarders meeting alighters at one deck endpoint. Both approach directions reserve access before
  leaving distinct waiting locations. Alighters continue 0.70 m beyond the physical foot on actual shore before access
  is released, so the last heel clears too.
- Full-game CPU execution found defects missed at a coarse step: a real stair threshold could not be crossed at 60 Hz,
  and `floorBelow` ignored the lobby's cut-away stairwell. Radius-valid nearest standing support now agrees with walking;
  airborne support remains the valid floor below. Actual-game action→plank→stairs→upper deck→ashore passes. Both ports
  pass strict real-physics 10/60 Hz tests. The latest five-file controller verification is green; rendered route review
  and the complete publication guard remain pending.
- Actual shoes still needed correction: flat grounding sinks up to 8.20 cm into Minato's 22.17° gangway despite exact
  root support. An optional finite-floor leg/sole solver is being verified. It samples real adjoining shore/deck, keeps
  the entity upright, and must preserve swing, knee continuity, anatomical lengths and all default no-sampler paths.
  Do not call the ferry visually complete before contact tests and moving sheets pass.
- HideFace and the plank knee carrier pass the original suites (5/5 and 19/19). Sheets and complete moving-cycle strips
  were inspected. Official baseline generation proves 1,010→1,009 failure tuples, zero additions;
  HideFace/Johansson/twins is the only removal. Durable evidence is being preserved before source commit.
- The remaining can→next-drink lip fault is being repaired as an actual rendered-pose ownership handoff. Beer WIP,
  Tama/gull polish, new creatures and animation stage 5 have not been marked complete. No creature/opengame audit has
  started. No local work is published, and no full guard on these changes has passed yet.

### New published source preserved · `056584e`

Remote `main` advanced to `056584e` while repairs were in progress. Pages
[run 46099720756](https://github.com/nj22az/johansson-town/actions/runs/46099720756) succeeded. Its Node guard job also
succeeded; the browser jobs still stop at the stale 80,376-triangle helper assertion described above, already corrected
locally to the actual 84,864. This is not a passing overall upstream workflow or a passing local publication guard.
Local merge `5729c8e` preserves the published whole-World Kikkou source, tests and work-branch notes through `1f87f40`.
Fresh live verification of that exact boot graph entered gameplay without page errors and confirmed actual Tama/four-gull
objects and ink enabled. The inspected stills exposed a real regression: `pixelSprite` marked the **entire picture** as an
outline, so `drawWithoutHulls` hid the animals when Kikkou became world-wide. Local code now marks only their material
`noInk`, retaining the shader's one-dot contour and keeping the card in the picture. A new real render-selection
regression passes. Rendered proof remains pending; object visibility flags alone did not establish visible animals.
Evidence and this limitation: `docs/qa/takeover-056584e-2026-11-28/`.

Generated runtime conflicts were resolved by retaining a complete existing graph, not merging chunks. Before final
generation, restore the **current published `origin/main` runtime graph** as the cache-retention input, then run
`npm run -s build:runtime` from the finished sources. The current local runtime is still the older graph; source-only
capture tools bypass it. Nothing local has been published.

A second ferry review reproduced a **160.70°** crew-body tip after ship→shore XYZ decomposition and **28.066 mm** support
lag when NPC controllers step before the final world swell. The shared walker now steers with projected world heading
and parent-relative quaternions; the run carries active support after its final hull/access pose without stepping gait
twice. The reproducer now finishes upright at **0°**; the full production-order active-crossing regression passes at both
ports/directions within **1 mm** support. Crew duty/master Euler handling and canonical NPC ownership while playing as
a crew member are being repaired with their own regressions. The complete visual/guard review remains pending.

### Latest focused integration · 28 November

Source checks now pass player **11/11**, shared gangway **10/10**, carry **3/3**, heading **5/5**, crew turns **3/3**,
crew ownership **20/20** and crew tasks **11/11**. Turns use the actual world/local quaternion and a shared quintic curve;
station work receives only time remaining after travel and final facing. The shore-clear target freezes in the pier frame,
waypoints advance in the arriving footfall, and an alighter steps to a real point 6 cm beyond the head onto the plank.
The explicit plank preference retains the existing 0.24 m step, radius and solid checks; default floor queries are unchanged.
Reserved shore approaches bind the real foot sampler early and preserve its prior owner on start/cancel/completion.

The life selector’s land-only checkpoints also needed a conservative correction: actual ferry-supported NPCs use the
existing safe home/land fallback, and aboard checkpoints retain the prior safe land record. Parented land heading uses
the world quaternion. The real ferry/life suite passes **8/8**; this does not add aboard possession or a new save format.

The generic drink’s strict handoff suite **7/7** and original grip suite **4/4** are green, including head-rest/contact and
strengthened wrist bounds. The official three-move/three-body audit now has **zero added failure tuples and nine removals**
against the unchanged 1,009 baseline. Final actual-geometry sheets, complete moving cycles and the full audit remain pending;
do not promote the baseline or call all animation compliant from that targeted result.

The optional gangway shoe solver is still **not accepted**. Current strict checks have rejected real knee/body pops at
the 3 cm head lip, including support loss between shoe mesh vertices. Signed heel/foretoe support and finite edge contacts
are under verification. The default animator remains unchanged without a sampler. Actual-game crew/passenger capture
tools are prepared but unrun. No complete current guard, final runtime rebuild or local publication has occurred.

Erik’s remaining real engine-maker references are fixed in local `b89d3a1`: cast, crew and authored guide now say
Johansson Marine. Official article/catalogue tools regenerated the derived guide, retaining all 23 portraits without
rendering. The strengthened brand suite passes **7/7**. Pixel-animal visibility fix `609ed7d` has eight inspected current-ink
desktop/mobile source-scene pairs in `docs/qa/pixel-ink-visibility-2026-11-28/`; full-World confirmation awaits the final runtime.

### Manual ferry boundary checks · 28 November

Final review found two additional manual-player gaps. `ferryContactSample` now starts real shoe support before the
root reaches the finite plank and keeps it through the same 0.95 m inboard / 0.70 m shore clearance endpoints as the
scripted crossing. It excludes upper decks, stairs, unrelated shore, rail exterior and closed/hidden access. A person
in the plank's first 5 cm can stand on the lower overlapping car deck: mid-crossing admission now validates the real
plank with existing radius/step/solid checks, then walks to the safe end rather than waiting for an impossible floor-id
change. The production access guard also protects manual feet against berth replacement and clock jumps, and ignores
stowed vertical access when checking occupancy.

Integrated focused results are selector **14/14**, shared **10/10**, player **14/14**, all sequential and green. The new
selection suite is in the guard. These cover actual controller/floor selection; the still-unfinished shoe solver,
rendered complete routes, final runtime and complete guard remain required. The normal animator exposes private
authored stride timing to the optional contact overlay, and resets its internal history when seated/riding/sleeping/lying
branches bypass standing contact. No ordinary gait key, phase equation, pose or no-sampler geometry was changed for that
metadata. See `briefs/FERRY-GANGWAY-2026-11-28.md` for exact limits and pending motion review.

### Full-World source visibility preflight · 28 November

The pixel-card correction is also confirmed in the actual full World on desktop 1280×800 and mobile 390×844, with
Kikkou enabled. Hidden/restored/hidden pairs have identical hidden backgrounds; actual Tama contributes 11,385 / 12,908
changed pixels and gulls 290 / 266. Both contexts recorded zero errors and unchanged source identities. Root inspected
the titles, ordinary-camera views and all four restored animal views. The warm paper/teal UI, full Figtree and unchanged
studio logos fit both sizes. Unaltered generated proof and detailed limits: `docs/qa/world-source-preflight-2026-11-28/`.

This pass uses frozen source views, not unpaused gameplay, the final runtime, animal pose/lens polish or completed ferry
and drinking motion. The posed Tama view is partly occluded; raw render counters accumulate across audit draws. Do not
claim final publication, presented FPS or a clean animal turnaround from it. Product writers resumed their two CPU slots
after the browser closed; no full current guard or local publication has occurred.

### Strict audit robustness and actual gangway tops · 28 November

Local `938149c` makes an unresolvable significant anticipation stroke an explicit **failure**, with travel/frame-travel
metrics, instead of crashing on a missing stroke. A new synthetic one-frame-jump check passes on all three real audit
bodies. Thresholds, exclusions and the generated baseline are unchanged. Separate recorder fidelity work is still being
measured: its generic held prop must use the same post-update fitter gate as the real actor, with old/current comparisons
against the existing baseline; no rebase is authorised to accept newly exposed failures.

The drawn passenger gangway also has real raised cross-cleats: the plate's top is local 0.03 m, but the 16 H1 metal strips
reach 0.06 m. A floor-outline-only shoe check misses those 3 cm solids. Actual finite shoe support and independent merged
mesh/raycast checks are being added while retaining the exact drawing and the existing capsule movement floor. No
plate-only leg posture is accepted. The contact helper must also invalidate its four-corner plane fast path wherever a
raised interior feature crosses the shoe. Full contact, continuity, complete rendered routes and the final guard remain
pending; no local publication has occurred.

### Warehouse setback and actual raised supports · 28 November

The owner's latest steering was that the warehouse beside the ferry ramp was too close. The complete Harbour Warehouse
now moves 1.6 m west and 0.4 m inland, to (−15.2, −41.0), with its door, sign, lamp, advertising, entrance and delivery
destinations. Collision coverage includes the real projecting tin and closed door. The building circuits retain their
widths; the coastal path turns inland earlier to miss the moved shed. Actual H1 mesh sweep clearance to its footing is
1.609 m; even the full fixed landing envelope clears by 1.102 m. Warehouse 6/6, affected delivery/interior/walking suites,
architecture and ground-standard pass. The warehouse suite joins the guard. Exact details are in
`briefs/WAREHOUSE-RAMP-SETBACK-2026-11-28.md`.

Root inspected the static full-World desktop and phone views in `docs/qa/warehouse-setback-2026-11-28/`. The two local
cases pass with zero errors and stable source. The first live-before navigation had a certificate error; a separate
TLS-verified live-only retry passed with the expected published boot. Both raw reports are preserved unchanged. These
posed views establish placement, not unpaused ferry routes, final runtime or hardware performance. Browser is closed.

Independent review then caught two active old-town signs still at the old coordinates. The big fascia visibly floats in
the ramp-level capture. The static candidate is rejected pending both sign fixes, a full-World regression and fresh local
views; the raw earlier captures/reports stay unchanged. The warehouse author owns that narrow correction.

That correction is now complete: both signs follow the same warehouse layout, with real fascia brackets and enamel
mounting studs. The full-World warehouse suite passes 7/7, including independent rays against wall/panel mounting faces.
Fresh local desktop/phone cases pass with zero errors and stable source; root inspected all four corrected views in
`docs/qa/warehouse-setback-2026-11-28/corrected-source-after/`. The old rejected captures remain. No publication occurred.

The actual raised gangway support reader and independent merged-mesh/raycast suite now pass 19/19. All 56 drawn ferry
mesh buffers remain byte-identical before/after the descriptor extraction. Selector 14/14, shared crossing 10/10 and carry
3/3 pass against the new shoe sampler. Capsule movement retains its existing floor; shoe contact sees the plate, all
16 raised cross-cleats and pitched riser faces, with finite shore support taking precedence where appropriate. New drawn
surface tests join the guard. The optional gait solver and clean complete-motion review remain blocking.

### Owner's new seagull scope · 28 November, active source work

The warehouse correction and inspected evidence are committed locally as **14ac821**, not published. The owner added a
real seagull POV and life around the island, Sakura's roof as home, a nest **CAD first then Blender**, and actual Sakura
sandwich theft with physical shelf removal and saved stock depletion. See `briefs/SEAGULL-CAMERA-NEST-2026-11-28.md` and
the newest exact continuation `artifacts/continuation-2026-11-28-gulls.md`. Root completed and inspected native CAD then
Blender nest outputs; camera4/4, nest2/2 and actual stock/display adapter5/5 focused checks pass. Full gull/raid geometry,
real game input/moving review, ferry foot solve, remaining four can audit additions, runtime and full guard are pending.
No source-only or frozen view is final gameplay acceptance. No local publication, WIP beer merge, koi or opengame audit.

### Newer Look viewer integrated locally · 28 November, unpublished

Fresh fetch found `main` at **298b027** and the work branch at **ef9e80d**. Root preserved the current authored changes
in local WIP checkpoint **5bb7e1b**, then integrated the newer work branch. The Look viewer/activities integration, test,
poster screenshot and one-repository plan are preserved. The seagull mode and viewer both retain their pause/input guards.
The shorter-neck experiment remains reverted; no repository consolidation was started.

Generated runtime conflicts were resolved using the **complete 298b027 runtime tree** as the retained published input,
then `npm run -s build:runtime` regenerated the merged runtime, page references and service-worker version. No generated
file was hand-edited. This is an unpublished integration build; it is not a publication guard pass. Before the eventual
final build, restore the then-current complete `origin/main runtime/` retention input again so cached live pages keep
their graph. Never restore main's page over the authored seagull/UI changes.

The source Look-viewer/camera/shop-occupancy focused files pass3/3. Runtime package, Look viewer, camera, exact stock and
shop-occupancy files also pass5/5 on the merged build. Ferry-foot body acceptance and three can-audit regressions, actual rendered shop pickup/removal/motion,
the full guard and later ordered handover tasks remain pending. Main is unchanged.

The local merge is **a0c065a**, with parents **5bb7e1b** and **ef9e80d**. The official runtime build also refreshed
`src/office/town-papers.js` from the already repaired workbooks: the launch, trolley and hand-pump service rows name
Chin, while the vessel records name Sverker. That generated refresh is preserved as its own follow-up commit; it was
already included in the verified runtime source hash.

### Current continuation · 28 November, 17:25 UTC · unpublished

The exact ongoing cursor is [artifacts/continuation-2026-11-28-gulls.md](../artifacts/continuation-2026-11-28-gulls.md),
newest entries first by timestamp near its end. Sakura sandwich theft, physical shelf removal, actual package transfer
and saved stock depletion are implemented and inspected in the compiled desktop/phone game. The gull camera, CAD-first
Blender nest and warehouse move are also local; none of these later changes has been published. The current compiled
product remains945b3c4a; work continues on `claude/dreamy-ritchie-cxufpl`. Publication needs the owner's new word and the
mandatory full guard.

Ferry V11 passed ONE bounded cold Thuan/static-Minato case:181/181 actual rows, including42 preparation and42 stopped
tail rows, both first foot flights and separate actual K36/N97 readmission, zero violations and final readiness true.
Whole-ferry completion is explicitly false. Its actual receipt is external at
`/workspace/johansson-onsen-clearance/root-v11-tool-result.json`; saved-only audit/compact QA are being prepared.
The new policy chooses one strict common-interval midpoint before consume, keeping A/e/B frozen through K/N and all
original physical guards unchanged. Earlier failures remain immutable in [V08 QA](../docs/qa/ferry-first-approach-2026-11-28/README.md),
[V09 data-copy QA](../docs/qa/ferry-first-approach-data-copy-2026-11-28/README.md) and
[V10 handoff QA](../docs/qa/ferry-first-approach-handoff-2026-11-28/README.md). Genuine supported foot-shuffle turning,
gangway traversal, moving support, other bodies/ports/manual speeds and the real Town one-owned-tick/all-caller bridge
remain unfinished. Next source proposals are being prepared; do not treat this bounded pass as the ferry fix.

The selected external can base passes strict reference math, exact absent-metadata real-caller compatibility and all24
focused contact tests. Six principle failures remain, including two additions that still block promotion. Passive
canonical traces reproduce every original recording byte and all42 payloads; saved analysis attributes the early corner
to native30Hz output and retargeting. An Action-only inspection confirms394 Bezier keys on each of12 right-arm channels.
ONE dense60Hz export ran externally: exact recovery of all old motion bytes passed, but verification recovery failed
solely on318 inactive hidden-ring rows whose cached matrix depends on the last visited visible half frame.
[Failed export QA](../docs/qa/drink-can-dense-export-2026-11-28/README.md) preserves the original failed gate; no actor
test/official audit/Action identity reader followed it. A fresh EXTERNAL SOURCE-ONLY r2 readout correction is being
prepared; it must retain the same strict every-even motion+verification checker and add full-dense identity against r1.
No second native export has run. These candidates are not in the product. WIP147baae, remaining Tama polish and stage5
remain queued in order. Ask before new creatures or the opengame audit.

### GitHub source handoff for Gemini iOS · 28 November, 18:20 UTC

The owner asked for a prompt for Gemini's existing iOS port, then explicitly asked to push the source to GitHub and
update that prompt. This authorizes a source handoff on `claude/dreamy-ritchie-cxufpl`; it does not declare the game
finished or publish the live `main` site. See [the iOS handoff](GEMINI-IOS-HANDOFF-2026-11-28.md) and
[the copyable prompt](GEMINI-IOS-PROMPT-2026-11-28.txt). Reconcile all source changes against base
`298b027816502c47033d3c3e076cffa75e36b664`, preserving Gemini's existing project. The product snapshot before these
handoff-only files is `bc2f1290796fe23c9f1472c3713ba3c141cd685a`; compiled product source remains `945b3c4a…`.

This section supersedes the stale R2/R3 status above. External R3's actual stored quaternion hemisphere continuity
repair passed native export, strict old integer motion/verification byte recovery, dense scalar metadata identity and
all104 Action-curve policy checks. The unchanged can child passed9/9, with zero failures/skips/TODOs. Its original
collector is retained FAILED because it expected TAP while Node emitted SPEC. R4 saved-log reconciliation is prepared
but UNRUN; handoff11, grip4, official42 comparison, actual-caller/visual acceptance and promotion remain pending.
An exact copied source/Blender/kit/test capsule is under [ios-handoff](ios-handoff/MANIFEST.json), explicitly
`EXPERIMENTAL-NOT-PROMOTED`; none of its candidate motion/runtime files replaces the product.

V11's saved-pose renderer completed181 frames at60fps; the independent saved-only audit found exact pose projections,
unchanged inputs and no rendering errors. Sampled saved pixels show grounded/readable shoes and progressive launch,
but its stopped tail remains visibly crouched. Quiet upright standing is NOT accepted. This remains one bounded
default-cartoon Thuan/static-Minato approach, not real-time/all-frame subjective motion acceptance or finished live
boarding. Supported recovery/turning, finite gangway crossing, moving supports, all callers/bodies/ports and iOS remain
unproved. The capsule includes scoped numeric/visual review notes; external clips/frame archives are not included.

The mandatory `node tools/ci-guard.mjs --test-concurrency=2` CLOSED exit1 after1,535s: 215 files,206 passed/nine failed,
zero cancelled/skipped/TODO. [Receipt](ios-handoff/checks/ci-guard-receipt.json) and full raw log are retained with the
handoff. The reporter exposed file-level failures only; detailed causes remain unconfirmed. This is the owner-requested
WIP source handoff on the work branch, not a green release or main publication. WIP147baae remains unmerged; remaining Tama/gull polish, beer work and stage5 retain their order.
Ask before new creatures or the opengame audit. Main still requires the owner's explicit publication instruction.
