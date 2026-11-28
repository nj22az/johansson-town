# Stored baked quaternion curves — Action-only inspection, UNRUN

The initial open-mainfile source preparation in sibling r1 remains unrun and immutable. This narrower revision reads only Action datablocks from the existing metadata-attempt2 native blend5d8c4918. It never loads its scenes, objects, meshes or armatures. This is existing data inspection, not a motion trial.

Exact proposed command, pending root review, cwd `/workspace/nj22az.github.io/johansson-town`:

```sh
PYTHONDONTWRITEBYTECODE=1 /usr/bin/blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python /tmp/can-reference-baked-curve-inspection-r2/read-baked-curves.py
```

Use `bpy.data.libraries.load(...,link=False)` and request only its Action list. Record available/appended/all Action identities and curve counts; select exactly one containing all three required baked bone paths. Record and require unchanged object/mesh/scene/armature datablock counts across append. Normal Blender factory startup occurs, but no native model/scene is loaded. No frame_set, dependency/view-layer update, FCurve.evaluate, pose/solver sampling, save, bake, export or render. Autoexec is disabled externally; no Text or native Scene datablock is requested.

Read stored shoulderR/elbowR/handR quaternion key values, interpolation, handle types/coordinates around raw.4–1.15 plus one stored bracketing key each side. Components remain Blender local RNA WXYZ, with no conversion/normalization. Complete selected-action curve/count/frame/interpolation/handle summaries are retained. FPS30 is explicitly pinned source/provenance evidence, not claimed as a native-scene observation. Strictly reject unsupported FCurve APIs/missing or duplicate required channels.

Eight original inputs (blend, executable and protected selected source/data/baseline) plus script/protocol/preflight are hashed before and after. Preserve fresh result.json and first error without retry; root externally rehashes sealed inputs after any startup failure before Python can close. No execution or subsequent sample/variant is authorized by this document.
