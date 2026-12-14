# Minato seasonal life · 14 December 2026

The original Harbour Park cicada and Sakura Shōten indigo carp streamer are integrated in the web runtime. The [seasonal asset notes](docs/MINATO-SEASONAL-LIFE.md) record placement and provenance. The existing soundscape and shop calendar are unchanged. The production runtime rebuilt successfully; the local focused browser fixture verified both models, dry/rain visibility and May refresh. Physical iPad/Safari testing was not performed.

# Barefoot heights · 13 December 2026

Use the distance from the bare sole to the top of the skull in the standing rest pose. Hair and shoes are excluded. Scale the skeleton, hands and garments together. Keep human leg and torso proportions.

| Character | Height | Review |
| --- | --- | --- |
| Thao | 150 cm | Approved. Height applied to the island rig and the conversation profile. |
| Johansson | 180 cm | Revision 02 for inspection. Shorter legs, lower knees and longer shorts. |
| Vy | 140 cm | After Johansson. Retain the school satchel attachment when fitting the new rig. |
| Thuan | 146 cm | After Vy. Side parting, twin braids and yellow top. |

Only Thao has been approved for replacement. Keep the others' live models unchanged until each review is approved.

# Thao · Approved 13 December 2026

The owner approved Thao's first model review. Only Thao is being replaced in this change, based on main at 687dd4a. Johansson and the rest of the cast still await their own reviews. Keep their game models unchanged until each is approved.

## Character workflow

1. Build the complete stylised, barefoot fitting body and test the skeleton, fingers and facial controls. Keep the unclothed source private.
2. Fit separate tops, bottoms, shoes and full outfits to the same skeleton. Check that the underlying body is complete when masks are off. Keep outfits editable in Blender.
3. Review the model from all sides, at portrait distance and in motion. Provide wardrobe changes, a base view, skeleton and an export for inspection. Keep track of the exact revision and outfit.
4. Test the chosen clothed model locally with the town's movement, dialogue, item grips, seating and clothing changes. Obtain the owner's individual approval before release. Leave all other residents in place.

## Thao in the game

Town Book → People → Thao → Wardrobe. Her everyday look is T1-B2-S1, the camisole, denim shorts and trainers. The previous wardrobe revision is refreshed once. The new choice is saved locally under johansson-town-thao-outfit. The automatic swim, bath and after-bath clothes temporarily override that choice. The game keeps the same actor and skeleton throughout. Custom faces from Studio and the optional comparison mode retain their own renderers.

The wardrobe pack contains the 84 dressed exports from review 01 and three barefoot activity adaptations. No full fitting body or source photos are shipped. tools/pack-thao-outfits.py rebuilds the binary from two private export directories. After a rebuild, update THAO_PACK_VERSION with the first ten SHA-256 digits, regenerate portraits and run npm run build:runtime. The standalone everyday GLB is the fallback without gzip stream support. Use ?islandCast=0 for a comparison.

The local Chromium phone viewport showed Thao at the izakaya, with costume changes and the wardrobe preview. The wardrobe and runtime tests passed. Physical iOS verification remains outstanding. The preceding main commit had 26 failures in its general guard check, independent of this work.

---

# Minato street life and character studies

Johansson Town · 12 December 2026

The interiors and the separate Sakura Shōten game were left alone. Kitahama’s gate stories and two-part park conversation were published at 293de19. This second pass is on the local branch minato-street-life at 065477a.

## Review route

Start by Sato Ramen and walk along the shop side of Main Street. Look up from both directions for the two printed pennants. At dusk, follow the seawall to see the shorter marine fittings. From the beach, walk north toward Johansson Mart and take the turn at the blue Kitahama sign. The illustrated sign is at Kitahama Pocket Park.

## Portraits

The photographs use the game’s WebGL renderer and three posed characters. They include an alternate cuffed shirt, name badge and finger pose for Vy, a head tilt for Thuan and a 3D mitarashi skewer held by Thao. The helper outfit and dango are portrait assets. They do not replace the default clothes or create a new restaurant order. The three portrait helpers in tools/minato-portraits.js use game modules and local coordinates. Place their root or group in a scene looking from positive Z. The posed portraits use a daylight setup with character shadow reception reduced for close-ups.

## Files

Choose one patch against commit 293de19. Minato.patch contains the rebuilt game and the source. Minato-source.patch contains the editable files and guide images. Run npm run build:runtime after applying the source patch. The images in the gallery and Photos.zip are real local renders with the HUD hidden. The gallery runs offline.

## Verification

The public site’s source digest matched the 293de19 build. Publication, iPhone startup, all three ferry checks and the island tree review passed. The published guard reported six failures. Local changes in 065477a passed the six previously failing checks covering Mr Fujita’s towel, chair and hand contacts, glass and wrist motion, the animation baseline and the resident guide. No thresholds or baselines were relaxed. The complete remote guard has not run on the local revision. The runtime package, street lighting, signage, park, residential layout, rigged eyes, face lighting, wardrobe and posed skewer checks passed locally. The runtime build still warns about large chunks.
# Kitano’s trail benches · 12 December 2026

[Three bench designs and their checks](docs/KITANO-TRAIL-BENCHES.md). Four public seats rebuilt in the Kitano review draft; no publication.

---

# Kitano’s painted arrival · 12 December 2026

[Art direction and verification](docs/KITANO-PAINTED-ARRIVAL.md). This is a local interactive-anime art pass in Kitano’s review draft, not a town-wide filter or a published release.

---

# Kitano's working day and quieter play · 12 December 2026

[Kitano review notes and test walk](docs/KITANO-QUIET-LIFE.md). The working day and deliberate-only progress sit in the Kitano cleanup draft, not on the published main branch.

---

# Minato publication and Kitahama follow-up · 12 December 2026

The cast update is live at https://nj22az.github.io/johansson-town/ from main at 47b2c11. GitHub Pages published successfully and the public boot asset and source hash matched. The thirteen gallery photographs use that build in local Chromium with staged poses, camera and placement. They show Johansson and sixteen residents. The Sakura Shōten spinoff is unchanged.

## Local neighbourhood build

Branch minato-neighbourhood, game commit 3c9c476. The patch alternatives start at 47b2c11. Kitahama-game.patch includes the rebuilt runtime. Kitahama-source.patch needs npm run build:runtime. Apply only one.

On a dry day, visit Harbour Park between 17:00 and 18:30. Stay near Vy and Riku through the whole conversation. Read the page on the left wall at 1 Kitahama, return to the park on a later dry afternoon and check the page again. The text changes with completed conversations. The drawing stays the same. The other three gates have spoons, floats and a glass chime that sounds outdoors within nine metres on dry days from 06:00 to 19:00.

The build passed with a chunk-size warning. Ten distinct test files passed covering routines, conversations, the residential quarter, pedestrian access, soundscape and packaging. The new gate test checks all four actions and the position of the sound. Chime balance on real speakers and the complete two-day sequence in live play remain unverified.
Local Chromium also loaded the rebuilt game, found the homework prompt at 1.22 metres and opened the expected text.

---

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
