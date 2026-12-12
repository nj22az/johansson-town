# Shiosaki Net Loft
A reusable three-part street kit: salt-weathered workshop envelope, covered wash apron, and net-repair equipment. The game places it beside Morning Fish on Shiosaki’s Harbour Lane, replacing the old approximation without moving the signs, colliders or other mainland sites.

## Reference and provenance
[New Yokosuka](https://www.newyokosuka.com/) is the reference for eye-level street scale, layered shopfronts and meaningful objects along the walking route, not a source of meshes or bitmaps. These are original Blender objects in Shiosaki's own layout and fishing-town palette. No Sega meshes, signage, images, scene data, or code are included.

## What the parts are for
- The salt-splash plinth keeps lime plaster off standing water; clay tile courses and rafter heels show how the roof is supported. Sash rails, sills and storm louvers are distinct pieces. The loading door has a threshold and latch but stays staff-only.
- The braced zinc canopy shelters repairs. A continuous front gutter drops into a pipe at the north post, discharging onto the slotted wash channel rather than across the footpath.
- Corks hold up the sagging headrope; weights lower the footrope. The diamond strands are geometry. A separate bench carries twine, a netting shuttle, and a mesh gauge used to keep repaired openings even.
- The real mending notice stays on its post, with the original deliberate nearby interaction. No extra residents, quests or walk-by progress.

## Regenerate
```sh
python tools/blender/paint-morning-fish.py /tmp/shiosaki-maps
blender -b --python tools/blender/build-net-loft.py -- /tmp/shiosaki-maps /tmp/Shiosaki-Net-Loft.blend assets/models/shiosaki/net-loft.glb
blender -b /tmp/Shiosaki-Net-Loft.blend --python tools/blender/render-net-loft.py -- /tmp/net-loft-renders
npm run build:runtime
node --test tests/{net-loft-asset,mainland-fishing-town,morning-fish-asset}.test.mjs
```
The editable Blender file retains named components grouped by job. The web export batches by material and embeds the colour and normal maps. The old wet-side geometry is a working visual fallback if the model fails to load.
