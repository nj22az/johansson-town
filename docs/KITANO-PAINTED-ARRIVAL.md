# Kitano-jima: a painted arrival

First in-game art pass for the interactive-anime direction. This is the Kitano arrival and Coral Bay, not a town-wide filter. The unchanged cel lighting and ink still handle characters and world objects at every hour.

- The ferry arrival sign is a solid timber-framed board. Its printed coastline and dashed trail routes come from the playable terrain; its legend names the three walks, and the same interaction reads the next scheduled boat.
- Broad mineral washes are baked into the pier, apron and lime plaster. Sandy terrain and the courtyard carry a different, lighter brush texture. The ground palette separates dune sand, footpath and vegetation even in the evening.
- The quay sees the back of Kai’s house. It now has rain lips, high privacy louvres and a roof downpipe instead of a featureless wall. These treatments are local to the existing house; no new entry or affordance was added.
- The quiet HUD, walking surfaces, explicit progress interactions and ferry logic are unchanged. The finishes use small local canvas textures, with no external requests or extra post-processing pass.

## Review

Stacked on the existing Kitano cleanup draft at `82ea889ce3257b24518d0f81b54c0499559eeb14` ([PR #10](https://github.com/nj22az/johansson-town/pull/10)). No merge or publication. Runtime rebuild and 30 focused tests passed. These cover the map’s art data, baked texture coordinates, the pier and trail’s real routes, on-demand geometry, Kai’s routine, the Last Lantern and runtime packaging.

At 390 × 844 in software Chromium, the compiled game loaded the materials, advanced Kai’s round, accepted real walking input and opened the board interaction with the correct 14:08 sailing; no browser or shader errors. Desktop stills use fixed, matched cameras for fair comparison, in daylight and in evening light. No physical iPhone test, performance sign-off, or art changes to Minato. Next review the walk at normal handheld scale before extending the look to a second district.
