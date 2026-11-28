# Corrected V11 geometry scope: default World cartoon family

This additive correction supersedes the **default-runtime inference** in V11-GEOMETRY-SCOPE-ADDENDUM.md. It preserves the original source/results/181-row PASS and earlier notes unchanged; it adds no motion or visual acceptance.

Current `src/boot.js:5–11` explicitly implements the owner's25 November decision that every default online World resident, including Johansson and Thuan, uses the generated cartoon body. It preloads Pixar bodies only when the page supplies a nonempty/nonzero `?pixar` option, awaiting that request before importing the game at23–25. Older pixar.js wording that a body is used “unless cartoon is requested” describes selection after loading and does not override this current boot gate.

The V11 Node harness loads/provides no Pixar body. Its body is `buildAvatar(recipeFor('Thuan'),{shadows:true,faceSize:512})` with default3D eyes; an empty loaded-body Map makes pixarBody return null. Therefore V11 tests the generated/fallback **cartoon Thuan body family used by the current default World**, not the opt-in Pixar mesh. My earlier inference that default live Thuan must use Pixar was incorrect and is withdrawn.

That family match does not make the external numeric harness a live World test: real preset/recipe/constructor loading, fixed-tick/render bridge, all actual callers, gangway/moving support, other characters and appearance still need genuine runtime validation. The exact saved-pose fixture should explicitly force pixar:null and should never load an opt-in asset behind the reviewer’s back.

Opt-in Pixar remains a separate geometry case if that mode is to be supported. Its source/card reports different unequal leg lengths/rest positions and a different GLB/bind/sole, so no fallback proof covers it. Required input bytes/provenance must be pinned before any such load; none has been decoded or rendered in this scope analysis.

Saved rig locals cover the fallback skeleton’s main/spring bones but not every appearance mutation (face/blink/expression state, visibility, morph weights, nonbone/private deformation or material/geometry writes). Four saved ferry support matrices also omit decorative gate/door/light/mooring state. The visual must label those constructor-default/unavailable states rather than claim a complete archived live-world frame.

QA must retain any already-frozen original bundle/README and add this correction separately or regenerate a new collector version. Do not hand-edit generated evidence or silently replace the earlier source-scope note.
