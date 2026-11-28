# Stored baked quaternion curves — read-only inspection, UNRUN

Read the already-exported metadata-attempt2 native blend5d8c4918, using the pinned Blender executable. This is inspection of existing data, not a proposed motion trial. The selected base and every existing source/native output remain unchanged.

Exact proposed command (pending root review), cwd `/workspace/nj22az.github.io/johansson-town`:

```sh
PYTHONDONTWRITEBYTECODE=1 /usr/bin/blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python /tmp/can-reference-baked-curve-inspection-r1/read-baked-curves.py
```

The script additionally opens the pinned blend with `load_ui=False,use_scripts=False`. Blender may initialize/evaluate internal scene/dependency state when loading it; this unavoidable loading scope is explicitly recorded. The inspector never calls `scene.frame_set`, dependency/view-layer update, `FCurve.evaluate`, pose/solver sampling, save, bake, export or render. It invokes no Town or generator script and changes no Blender datum deliberately.

Read only stored `shoulderR/elbowR/handR` quaternion FCurve keys/handles/interpolation around native raw.4–1.15, including one already-stored bracketing key each side. Stored components are Blender local RNA WXYZ, not converted game XYZW or new quaternion samples. Retain complete active-action curve/count/frame/interpolation/handle-type summaries and scene FPS/current stored frame. Strictly reject unsupported action APIs or missing/duplicate required channels.

`preflight.json` pins native blend, executable and protected selected generator/runtime/normalizer/motion/verify/baseline; the script also hashes its own bytes, this protocol and preflight before/after. On Python failure it retains a fresh `result.json` with error and after-pins; root preserves the first process failure without retry. Root must independently rehash the sealed original inputs after any startup failure before Python can close. No source repair proposal implementation, new sample, curve variant or later gate follows automatically.
