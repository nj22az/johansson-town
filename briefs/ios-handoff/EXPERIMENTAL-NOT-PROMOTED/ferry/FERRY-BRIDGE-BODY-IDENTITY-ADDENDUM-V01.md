# Bridge body identity: default cartoon and optional loaded bodies

Source-only scope/provenance addendum to `FERRY-OWNED-FIXED-TICK-BRIDGE-PROPOSAL-V01.md` SHA256 `f68115909cd42b3e5e90c68e0e10f8c49156f8671ca8a8d702faef6d65a2f88e`. The original proposal and its 15-file pins stay unchanged. No body, model, renderer, native update, forecast or trial is loaded/executed here.

## Current default is the cartoon family

`src/boot.js:5–11` explicitly loads Pixar bodies only after an explicit nonempty, nonzero `?pixar` request; `:23–25` waits for that optional load before importing the game. Without that request the default online World uses the cartoon family for every resident, including Thuan and Johansson. The older default-Pixar prose in `pixar.js` is not evidence of the current boot path.

`buildAvatar` accepts `pixar=pixarBody(input)`; `pixarBody` needs both a matching loaded body and `pixarWanted`. The latter's permissive standalone default cannot create an asset absent from its loaded Map. The Node V11 fixture's empty Map produced cartoon Thuan. This matches the current default World's construction family; it is not an identified default-body mismatch. V11 still does not prove the real World update/caller path, every recipe/outfit or missing appearance state. An opt-in Pixar page is a distinct geometry/adapter case.

## Bind actual physical identity as well as generation

Extend the proposed lease binding with a cached physical identity supplied/verified when the actual body is built or acquired, rather than inferring it from a name, query string or asset availability:

- Logical entity, exact avatar and animator object/generation; actual body kind (cartoon or named loaded variant).
- Recipe/measurement and scale identity; skeleton hierarchy, bone order and actual rest/bind transforms used by this body.
- Actual skinned mesh/geometry identities and revisions, bind matrices/inverses, skin indices/weights and visible physical shoe/sole geometry used by contact extraction.
- For a loaded variant, asset/kit manifest version or content digest and the actual loaded skin/rest identity; source/recipe version for the generated cartoon.

These are registration/provenance data. Do not hash every vertex or sample native FK at each tick. A factory can cache a stable identity/manifest and associate geometry revisions with it; the runtime fast check compares that identity and generation. Record enough content provenance in the integration fixture to reconstruct the exact tested mesh/rest/skin. Do not use an IK-modified pose as the rest or private-filter identity.

`models.refresh` can replace avatar/animator through the same actor object; player `setRecipe`, optional body loading/refresh, and shoe/skin/rig replacement likewise invalidate the old physical binding. Defer those operations until actual settled release, then create a new generation and independently acquire/admit its real contacts and native history. Never keep the old sole samples, limits, histories or forecaster under a new skin. Ordinary face texture updates do not themselves invent a new skeletal generation; distinguish presentation state from physical geometry revisions.

Optional Pixar support requires a forecaster, sampler and full-body/native proof for its actual measures/rest/skin, including sole extraction and adapter context. The cartoon family's pass cannot be transferred by bone names alone. Conversely, do not silently load Pixar into a saved V11 pose projection or call the default cartoon a mismatched fallback. Record the explicit constructor/model choice and keep the two cases separate.

Pin extension: `ferry-bridge-body-identity-source-pins-v01.json` records current `boot.js`, `build.js` and `pixar.js` in addition to the original proposal/pins identities. This is no implementation or promotion authorization.
