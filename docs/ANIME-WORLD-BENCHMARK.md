# Johansson World · Interactive anime benchmark

Shenmue is the minimum for spatial credibility and everyday life. The target is original, authored interactive anime, not a filter or a more detailed blockout. Keep the 1997 coastal setting, existing cast, quiet interface and opt-in interactions. Do not copy another game's art, characters or layout.

## GitHub references and decisions

- [Blender lightmap/KTX2 study](https://github.com/0beqz/lightmap_interior_test): bake static contact and indirect light under eaves, inside rooms and at thresholds. Keep sunlight, weather and characters separately dynamic. Prototype the workflow on the station canopy and Sakura threshold, not a world-wide noon bake.
- [three-anime-style](https://github.com/xymeow/three-anime-style): separate broad painted environment values from cleaner character tones. Do not add a competing default ink pass, extra grain, or a wholesale material replacement. Johansson World already has cel shading, Kikkou ink, grading and antialiasing.
- [Summer Festival](https://github.com/StarKnightt/summer-festival): reference for a coherent seaside walk and for blending stride phase and small additive glances in the existing cast. Do not adopt its WebGPU dependency without physical iOS proof.
- [glTF Transform](https://github.com/donmccurdy/glTF-Transform): inspect and pack Blender-exported assets offline, then choose compression per asset. Preserve sign lettering and baked gradients; smaller download is not a guarantee of higher frame rate.
- [Aetherfall](https://github.com/NT9712/aetherfall): use fixed review sights and automated diagnostics for breakage. Reject an automated “AAA” score; noise and extra detail are not inherently better.

## Priorities

1. **Shared art workflow:** stay on WebGL. Use Blender-built silhouettes with physically joined corners, actual reveals and thresholds, mounted signs and purposeful trim. Paint from large value shapes down. Use static contact and indirect light for integration, not stronger ink or dirt everywhere. Share scene conventions, not identical palettes.
2. **Prove one continuous route:** Shiosaki berth → real fish counter → station → train. Rebuild the fish counter's lane-facing opening, fix harbour and fish-lane panel proportions, and make the shaded station reveal work from the normal gameplay camera. Keep ticket and boarding behavior. Apply the same workflow to a Minato shop threshold as a check that it transfers.
3. **Lift the rest of the World:** Minato streets and Sakura interiors, Kitano arrival and Coral Bay, Shiosaki beyond the first route, ferry and open sea. On water, horizon continuity, distance layers and hull-to-water contact matter before shiny reflections.

## Run the candidate capture

Start npm run audit:serve from a checkout named johansson-town. Then run one of these commands:

    node tools/anime-benchmark.mjs --expect-mainland --output ../output/anime-desktop
    node tools/anime-benchmark.mjs --expect-mainland --viewport phone --output ../output/anime-phone
    node tools/anime-benchmark.mjs --expect-mainland --viewport phone --safe --output ../output/anime-phone-safe

Omit --expect-mainland for current live builds without Shiosaki. --region minato|kitano|mainland|sea isolates a route; the default is all. --full asserts the full ink pipeline is active. --swiftshader and ANIME_BENCH_CHROMIUM support a headless software renderer, which is not evidence of physical device performance. Report records actual gameplay screenshots, player/camera positions, draw calls, triangles, active ink status and errors. Walk checkpoints use actual movement input. Existing exact-pixel regression remains separate and these commands never replace golden images.

## Required before release

- Composition and readability: depth at running speed; clear silhouettes; no stretched type; read a sign at its actual decision point; no intrusive HUD in lieu of wayfinding.
- Construction and contact: nothing floats; palms, rails and doors do not intersect; hands, feet and hulls meet surfaces; new objects have a purpose.
- Lighting and material: warm/cool contrast and believable occlusion from daylight into dusk and rain; do not make safe mode depend on effects it does not draw. Compare the same camera in fresh default and safe contexts, and record actual ink state.
- Behavior: preserve schedules, controls and interaction gates. Inspect under movement; never substitute a posed image for in-game evidence.
- Physical iPhone 17 and iPad mini Safari: provisional floor of p95 frame interval ≤33.3 ms after warming, zero graphics errors or context loss, three 30-second trials of each release-critical route. Record cold-to-control time and longest hitch against the previous build. A phone-sized viewport or software renderer cannot pass this gate.

Sign off each route's art separately from runtime correctness. Keep a visually rejected or device-unverified candidate off main.

## Confirmed engineering gaps on the starting draft

- Shiosaki station architecture batches do not opt into shadow casting/receiving. Test that actual roof and primary structural elements cast selectively, surfaces receive correctly, and the same canopy has authored contact shading in fallback.
- The station's 128×128 swatches reuse a unit cube UV across differently scaled walls and beams. Use metre-scaled coordinates for physical material grain; keep signage decals on their existing independent aspect-ratio mapping.
- Shiosaki lies outside the existing near-shore field used around Minato and Kitano. Add a sector-aware shore mask only where there is exposed shallow shoreline; the dredged passenger quay should stay visually deep. Do not blanket the ocean or ship a new global water shader without a paired comparison.
- A manual safe-mode choice can persist between visits. Review presets in clean contexts, and record active ink instead of inferring the renderer from the requested preset.

## First candidate

Shiosaki's approach is the first place the workflow is applied: the harbour and fish-lane signs use metre-proportioned panels and uniform text fitting, the fish counter has a real lane-facing recess, the station materials tile in world metres, and the station's major members cast or receive sun shadows in full graphics. Sign mounts, pedestrian collision, schedules, ticket actions, and the cast were retained. This is not a redesign of every district; full World art remains unapproved.

### Shiosaki playable art slice: roof and ground contact

The central concourse now has fitted cedar lining, curved exposed ribs and
recessed strip fixtures. The existing route, fare, gate and tracks are unchanged.
The paving has two UV sets: repeating aggregate at walking scale and one unique
contact atlas across the whole stone apron. The small-scale occlusion is baked
headless in Blender; time-of-day lighting remains in the game's renderer.
Rebuild the atlas from the repo root with:
`blender -b -t 6 --python tools/blender/bake-shiosaki-apron.py`.
The measurement geometry in that script must follow the station layout when
its columns or walls move.

Add `--inspect-atlas` to the mainland benchmark to verify the real texture
arrives in the normal game, and to capture the same camera with and without
the bake, plus a dusk shot. This is a local art slice, not a graphics upgrade to
the entire World or a physical-device performance certification.
