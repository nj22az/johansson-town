# V11 geometry scope correction: fallback Thuan only

This additive note preserves the original V11 source/results,181-row numeric PASS and saved result note unchanged. It narrows the geometry claim; it does not invalidate or extend the recorded checks.

The V11 Node harness does **not** load or provide a Pixar body. `src/avatars/pixar.js` initializes an empty loaded-body Map (line55), and `pixarBody` returns null when that character has not been explicitly loaded (lines115–117). The archived V11 harness imports/setup contain no such load. Its `createAvatarJohansson` constructor builds the supplied `recipeFor('Thuan')` with `buildAvatar(...,{shadows:true,faceSize:512})` (archived actors-v11 lines181–184), then creates its animator. Consequently the actual tested mesh is the generated fallback cartoon Thuan, with the default3D eyes, not the loaded World/Pixar Thuan mesh.

The source-pinned saved-pose fixture must reproduce that fallback geometry explicitly and must not await/load a Pixar asset. Apply only the181 saved rig/root/wrapper records; do not run animation/contact logic to make another mesh resemble them. Such images will be labelled **saved V11 fallback-pose projection**, not live/runtime motion or World/Pixar acceptance.

The recorded rig locals and four static support matrices do not archive all material/morph/nonbone/ferry presentation state. Any reconstructed contextual geometry/default appearance must be declared separately; no exact live-world-appearance claim follows from those records alone.

Before full-ferry/all-character claims or production promotion, a separate genuine World/Pixar Thuan case is required, with the actual runtime asset/recipe/bone/rest/sole provenance, asset bytes and constructor loading pinned. Then other actual runtime character geometries must be covered. A fallback-only pass cannot stand in for these cases.

Root explicitly acknowledged this scope correction before next motion implementation. QA curation should preserve any already-frozen original bundle/README and add this note separately or regenerate its collector under a new version; do not hand-edit generated evidence.
