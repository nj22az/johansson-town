# Shiosaki east breakwater

The old display geometry scattered 102 subdivided sphere-like limestone meshes around the two shoulders of the headland, including where they read as floating rocks from the ferry. This change replaces that decoration with the landscape ridge itself and a purposeful, shore-attached rubble arm on the east side of the working harbour. The inland ridge remains landscape, not a row of concrete blocks. The fukugi belt has irregular crowns and rooted trunks rather than repeated balls.

## Construction and game fit

- Original tapered four-arm concrete armour in three Blender arrangements: crest, shoulder and toe. The arms are a watertight mesh on each unit. A single packed concrete texture and three instanced batches, 36 pieces / 30,960 triangles across the art pass. The game positions the pieces separately and seats the bottom of their meshes into two sloped bedding courses. The outer roundhead tapers to reduce visual bulk.
- `SHIOSAKI_BREAKWATER.spine` is the shared source for geometry, skiff exclusion, and the water shader's local shoreline response. There is no separate floating foam plane. The tide shading is visual, not a validated wave simulation.
- The player skiff's existing land mask includes the arm and armour envelope. The scheduled ferry path, shore circulation, gangway and gates do not change. The closest surveyed launch-to-arm clearance in the game fixture is approximately 10.76 m after subtracting both the conservative armour and launch envelopes. This is a fictional game layout, not a real port design or navigation specification.
- The fish-landing quay follows the existing coast curve, with the coping entirely on the water side. The covered wash bay's rear posts/header now carry the roof visually, with screened ventilation over the back wall. Lime, concrete and sandstone maps now repeat at metre scale; the previously rebuilt front structure stays in place.

Japanese coastal reference: [JICA port facility guidance on armour stone and wave-dissipating work](https://openjicareport.jica.go.jp/pdf/12394144_06.pdf#page=54). All meshes and textures are newly authored.

Regenerate the packed asset:
```sh
blender -b --factory-startup --python-exit-code 1 \
  --python tools/blender/build-shiosaki-armour.py -- /path/to/output
```
The script requires NumPy and Pillow. Check with `node --test tests/shiosaki-breakwater.test.mjs tests/shiosaki-berth.test.mjs tests/mainland-depth.test.mjs`.
