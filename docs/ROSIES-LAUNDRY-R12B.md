# Rosie’s Laundry R12b — web integration

The existing coin laundry storefront on the west side of Minato Main Street uses
the actual modern R12b set: architecture, dryer bank, glazed wall, folded towels,
clock and flat printed Japanese signage. The room remains in the walking world,
not a teleported instance. The metre-scale entrance lines up with the original
building’s open doorway. The service door and glazed wall are solid.

- Source: `/Volumes/Development/Builds/Animation/Rosies-Late-Night-Laundry/Rosies-Laundry-12b-After-Hours.blend`.
- Game-asset handoff: same build folder → `R12b-Game-Asset/`. The runtime GLB is
  105,704 triangles with 55 mesh/material groups and only embedded textures.
- Packaged copy: `assets/models/laundry/rosies-laundry-r12b-johansson.glb`.
- Johansson cabinet atlas is baked into the existing print material, without new geometry. Use **Do a wash at Rosie’s Laundry → Johansson Equipment manual** to see canon model numbers, dimensions and nominal ratings. The manual's posted showroom data does not alter playable prices, timers or saves. The iron is catalogued as a separate prop.
- Integration: `src/world/okinawa/rosies-laundry.js` and the existing Okinawan
  quarter. The old building remains the fallback if the model fails to load.
  Visual and collision sets switch together when the player is clear of the old
  room. Current wash state and the existing bench, notices and washing prompts
  remain interactive. The exact film sweep/character and cloth simulation are
  not part of this environment package.
- Tests: `node --test tests/rosies-laundry.test.mjs tests/higa-liquor-laundry.test.mjs tests/okinawa-quarters.test.mjs`.
- Build in the established Office-and-Town structure, not the separate
  legacy World demo. The Town needs sibling Studio stage modules from
  `avatar-creator/` for the runtime build. This local work is not published.
