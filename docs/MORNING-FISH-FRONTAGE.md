# Morning Fish: Shiosaki's Blender-built frontage

One storefront built at the existing Shiosaki site, not a reskin or a copy of a Shenmue asset. Study the rhythm of [Dobuita's operational shutters](https://github.com/brynnb/new-yokosuka/blob/main/docs/research/shenmue1/scheduled-actors.md); use original geometry, materials and Johansson World's signage.

- The zinc canopy has corrugations and rafters held by the existing two columns. Bolted shoes sit on the apron. The street-edge gutter drains down behind the north column rather than through the customer path.
- Recessed timber frames and deep glass create actual shadow lines. Salt wear, mineral marks and grain are packed color and normal maps. The tiled roof has overlaps, rounded caps, an eave fascia and a ridge.
- The slatted steel shutter runs between rails under the roller box. The existing Shiosaki clock drives its visual position. The moving root has its origin at the measured 2.151 m hatch head. No change to public collision, hours, player affordances or saving.
- The sheltered service area, washable edged counter, restored display and staff-scale area use the established original positions. Washdown sits at the counter edge; the pedestrian lane and the readable noticeboard remain clear.
- The selected model ships as one GLB with seven normal maps and nine color maps, 11 drawn meshes and 17,546 triangles. The fish, scale, covers, signage and existing prompts remain in the world. The previous working frontage stays as an offline/loading fallback and is hidden when the model is mounted.

## Rebuild and verify
From the repository root, `python tools/blender/paint-morning-fish.py /path/to/maps`, then:
`blender -b --python tools/blender/build-morning-fish.py -- /path/to/maps /path/to/Morning-Fish.blend "$PWD/assets/models/shiosaki/morning-fish.glb"`
The .blend contains the named individual meshes and packed maps. The web file batches only fixed pieces by material and retains one separate shutter root. Use the usual runtime build, then `tools/anime-benchmark.mjs --region mainland --fish-detail --shiosaki-rhythm` with the review URL. Add `--safe --viewport phone` for the phone-sized viewport; this is not physical Safari.
