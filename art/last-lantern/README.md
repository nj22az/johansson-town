# The Last Lantern · Kitano-jima K1

The existing Coral Bay Bar becomes The Last Lantern. This is the same business and ferry supply
account, not another island/shop. Keep the two existing purchases, the rental beach and the
airport and ferry layout. The board sign, reclaimed timber, and lamps carry the character of
the original cabana without importing its diorama, water, sky, or palms.

The game uses the revised dusk Blender cabana. Its original 27 bottles and original labels are
carried over, with painted wood grain and Minato's cel lighting. The production set is untouched.
The studio stair and approach were replaced by four floor surfaces built to the island's real
terrain. The left table group was removed so a delivery can go around the left end of the bar
without taking the seat aisle. The right table and four counter stools are still there. The entry
lamp has a real job: mark the first tread. The world clock fades its light; no point lights are
added. The headland and vegetation come from Kitano's own scene, with crown space around the roof.

## Rebuild

From the repository root, using the editable **The Last Lantern - Revised Dusk.blend**:

```sh
blender -b "/path/to/The Last Lantern - Revised Dusk.blend" --python-exit-code 1 \
  --python tools/blender/export-last-lantern.py -- /tmp/last-lantern-full.glb
gltfpack -i /tmp/last-lantern-full.glb \
  -o assets/models/last-lantern/last-lantern-k1.glb -kn -ke -km -cc -vt 16
node --test tests/last-lantern.test.mjs tests/kitano-on-demand.test.mjs tests/island-guide.test.mjs
npm run build:runtime
```

The existing Office repository must be alongside the Town for the normal runtime build.
`last-lantern-plan.js` is the game placement/floor/clearance record; the export recipe is
separate. If the GLB changes after publication, use a new versioned filename in
`last-lantern.js` so clients don't reuse the old file.
