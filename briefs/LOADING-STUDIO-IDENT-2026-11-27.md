# Johansson Animation Studios loading ident · 27 November 2026

The owner asked for a more sophisticated loading screen using the studio's animated logo and jingle. The supplied video
reference is `https://youtu.be/RNQ7FRAx0cI`. The verified newer implementation is `nj22az/Animation`, branch
`fog-film-2026-11-17`, `Badge.tsx` (local read-only reference `/workspace/johansson-loading-reference/Badge.tsx`): 48 frames
at 24 fps, two seconds of the approved r08 sailor badge revealing in four layers on warm paper, followed by a half-second
hold/fade. Its comment quotes the owner's 16 November request to apply their animated logo with its jingle. The music is
that production's own synthesized arrangement of the traditional Sailor's Hornpipe. The repository does not carry its
original picture sequence or audio master; they were on the owner's Development drive. An older six-second sepia ident
is superseded by this source.

## Timed brief · everyday register

One calm studio presentation while the real island work proceeds, then the existing ready title and scenery. The
studio's sailor badge is the primary; the progress reading is the supporting action. Warm paper, a ruled frame, generous
space and a cream medallion carry the film's identity without artificial film wear, moving backgrounds or camera weave.
The owner subsequently rejected LINE UI and chose **"Hand-drawn cartoon: warmer colour and playful shapes"**. The
final presentation uses the World's own paper (#fff5df), marine ink (#33434a), sea teal (#397e83), coral (#c76c51) and
honey (#d9ad57), with a subtly uneven static ink contour and a shallow offset shadow. The logo artwork is unchanged.
Full local Figtree replaces LINE typography across the interface; this is the new visual direction for the title and
game menus too. The HUD stays compact so it leaves the town visible.

| Time from loading display | Beat |
|---|---|
| 0–0.2 s | Warm paper and fine frame appear; status/progress are present immediately. |
| 0.2–0.6 s | The approved sailor image settles into the cream medallion by opacity only. Its drawing never deforms. |
| 0.7–1.0 s | PRESENTS appears softly below the badge. |
| 1.1–1.4 s | Johansson World appears, subordinate to the studio mark, retaining the World's existing ink and green. |
| After 1.4 s | Hold still while loading. No repeated motion or invented progress. |
| Whenever ready | Existing Start becomes available immediately; the loading presentation fades out over 0.2 s with no pointer interception. Nothing waits for the ident to finish. |

This is a web adaptation of the verified identity, not a claim to reproduce the unavailable four original animation
layers. The approved sailor SVG is the visual. Loading never waits for audio, video decode or a completed performance.

**The owner's audio decision:** "Make your own jingle public domain and free".
An original 2.2-second cue was composed and synthesised with `tools/render-studio-jingle.py`: D–F♯–E–B–A–D, soft reed,
plucked bass and a quiet bell. No recording, sample or existing melody is used. The music, arrangement, master,
encoded MP3 and generator carry a CC0-1.0 dedication (`assets/audio/studio/README.md`). The master is generated in
ignored `output/studio-jingle/`; the 36 KB MP3 and generated cue/hash JSON are tracked. Measurements: −16.9 LUFS,
−9.4 dBFS encoded true peak, silence in the last 40 ms, deterministic rebuild.

The badge is a keyboard-accessible sound button. Its tap unlocks the existing town audio context, decodes the small
local cue and restarts the finite visual reveal with playback. A source-ownership guard prevents overlapping taps,
including after a suspended hidden tab resumes; it releases only on the actual source's ended event. The active
player's saved mute is read before a badge gesture, before the game has finished restoring activities. Start plays
the cue if it has not already played, and immediately continues into the game; it does not repeat a cue already heard.
No sound or AudioContext is started by importing the title. Mute during decoding prevents deferred playback. The old
separate-context inline title chime was removed. The recording from the supplied video remains unused: retrieval was
blocked by the environment proxy, and the owner authorised this original alternative.

For reduced motion the composition is static and changes state immediately; no stagger, scale, spin, parallax, flash,
shimmer or camera effect remains. Progress and errors stay readable. All identity stages are opacity-only (no living
body, impact or spatial action to anticipate), with independent 0.2–0.4 s eased UI reveals. The whole staged presentation
is optional decoration behind real work, not a mandatory two-second UI transition.

## Binding references and acceptance

Read before implementation: `docs/ANIMATION-STANDARD.md`; all twelve
`docs/animation-principles/skills/11-by-principle-focus/*/SKILL.md`; `game-development`, `gaming-entertainment`,
`loaders-spinners`, `timing-calibration` and `accessible-motion`. The existing loading progress/recovery modules, saves,
New Game, keyboard controls and 100 ms input response rule are retained. No animation baseline change is needed for a
DOM opacity presentation; none is relaxed.

Required review: real loading, early-ready/cached loading, failure/retry, entering the game, narrow/short and desktop
viewports, normal/reduced motion, screen overflow and visible controls. Software rendering is not a phone test. The
original film's badge master/jingle provenance and any remaining limitations must be reported with the completed work.

## Implemented visual and checks

`index.html` now carries the warm-paper loading presentation and the original progress nodes within it;
`studio-loading.css` defines its finite, opacity-only identity reveal. The existing progress callback toggles
`loading-island` directly from readiness/error state. No new timer, minimum duration, wait or progress calculation is
introduced. The page's original Start, progress, retry, saved-game and keyboard handlers remain in place. The ready title
keeps its smaller studio credit and existing World wordmark. Island facts remain in the DOM and loading controller;
the focused studio composition hides their decorative card.

Static Chromium reviews (scripts removed to isolate layout) at 320×568, 390×844, 844×390 and 1280×900: logo loaded,
no horizontal overflow, identity and progress within the viewport, and all identity animations stopped after the
one-shot reveal. Inspected both phone views and the short landscape view. The first landscape pass exposed the ready
title's taller layout stretching the overlay; fixing it to the viewport corrected the frame and centring. Reduced
motion has zero identity animations and all content visible immediately. Simulated readiness makes the existing center
visible immediately, leaves Start enabled, and the fading overlay has `pointer-events:none`. All inline scripts parse;
`git diff --check` passes. Evidence is in `/workspace/johansson-checks/studio-loading/`, including `static-report.json`.
Those early static checks were followed by a running compiled-game review: no autoplay, actual MP3 decode at
2.199977 seconds, one shared audio context, immediate ready controls, gameplay entry without a repeated ident, static
reduced motion and injected startup failure/retry, with no page errors. Eight final test files passed together at that
point (runtime-package, brand, studio-ident-audio, loading-progress, startup-failure, startup-recovery,
title-preview-save, start-order). The separate six-file startup run included the heavy boot test. The audio regression
was then expanded to cover saved mute and the suspended-source overlap found in review; its two tests pass.

After the owner's hand-drawn UI direction, static title/loading layouts at 320×568, 390×844, 844×390 and 1280×900
passed: no horizontal overflow, Start and the footer within the viewport. The offline browser glyph audit passed:
one custom Figtree family draws plain Latin and all ten macrons across weights 300–900, with both local font files
actually loaded. Its report explicitly holds game boot and does not claim a gameplay test.

The final runtime build and eight-file startup/runtime check passed again. The separate nine-file UI suite passed
(brand, comic-effects-mcp, home-directory, no-real-brands, okinawa-fish, quiet-hud, studio-ident-audio, town-directory,
ui-icons). The final compiled-game browser review passed the new screens, actual gesture-only jingle, saved mute before
game initialisation, non-overlap after audio suspension, gameplay entry and error/retry; no page errors. The actual
saved-game dialog, Town book and Field book opened and closed. Their phone screenshots and the revised title/loading
views were inspected. Durable reports: `docs/qa/sakura-machine-logo-2026-11-27/loading-review.json` and `font-review.json`.
Local screenshots: `/workspace/johansson-checks/loading-final/` and `/workspace/johansson-checks/cartoon-ui/`.
None of these checks is physical-device validation. The full publication guard remains required before any
owner-authorised publication; no publication has occurred.
