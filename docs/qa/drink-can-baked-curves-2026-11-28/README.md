# Stored baked curves: one Action-only inspection

**The existing native Action data was inspected once, without evaluating a pose.** Root’s Blender session54553 closed0 with22 passing original input checks. Only Action datablocks were appended from the already exported metadata-attempt2 blend. The factory object/mesh/scene/armature counts stayed **3/1/1/0** before and after; the native scene and model were not loaded.

| Retained observation | Saved result |
| --- | --- |
| Blender / selected Action | 4.3.2 / `Shimanchu · JohanssonAction` |
| Selected Action curves / total stored keys | 104 / 17,406 |
| Right shoulder/elbow/hand quaternion channels | 12; **394 stored keys per channel** |
| Interpolation / handles / smoothing | BEZIER / AUTO_CLAMPED / CONT_ACCEL |
| Curve modifiers | None on the selected Action’s104 curves |
| Retained target-window data | 25 keys per channel, including one stored bracketing key on each side |

All four native Actions were appended as Action datablocks. The selected Action was the only one containing the three required right-arm quaternion paths. Its complete104-curve summaries remain in the result. For shoulderR, elbowR and handR, the result preserves stored quaternion values, interpolation, handle types/coordinates and other channel metadata around the requested source-time window.4–1.15s. Components remain **Blender local RNA WXYZ**, without axis conversion or quaternion normalization.

The source30fps mapping gives stored frame window13–35.5; the actual retained key range includes bracketing frames12 and36. **30fps is pinned generator/provenance evidence. It was not read from a native Scene**, because no native Scene was loaded. Stored key/handle coordinates are data observations, not subframe samples or evaluated animation.

## Exact execution and integrity records

- [Original result](evidence/result.json.gz), SHA256 `09c82eb73f60155167f99c7b89eb5af821f607aba5ecfb6c9d575aed311ce474`, retains every stored key/handle, curve summary, Action identity, datablock count, argv and22 before/after checks. These comprise11 inputs checked before and11 after.
- [Actual root tool result](evidence/root-tool-result.json) preserves session54553, its two actual chunks, Blender’s output and final exit0. The exact original command used factory startup, `--disable-autoexec` and the inspected r2 Python script.
- [Additional root postcheck](evidence/root-postcheck.json), SHA256 `cbea8c00b05cc1ff8d0eeaa60db6729d0970d27c02f669a4b837d9d8bda858c9`, records12 saved-file hash checks at **2026-11-28T16:50:17.686490+00:00**, all passing. It is a separate later closure with no Blender invocation, not a reconstructed original transcript.
- `executed-r2/` retains the exact script, protocol, preflight, Action-only diff and source-review seal `b821d23a291c2194eed549e1b1190d22bcfe2694075cabea79ecef9cce9b4113`. Their original “prepared/unrun” wording is historical; the result/tool receipt establish the sole subsequent execution.

The earlier `unrun-r1/` package is preserved separately, with seal `1832a7f34d18e364ddca59c242e52c78d7800e34734a2c4dff58d224a27a0840`. It proposed `open_mainfile`; **it was not run and has no result**. R2 narrowed the operation to `bpy.data.libraries.load(..., link=False)` requesting Actions only. No native objects, meshes, scenes, armatures or Text datablocks were requested.

## Limits and preservation

This inspection called no `frame_set`, dependency/view-layer update, `FCurve.evaluate`, pose/solver sampling, save, bake, export or render. Normal Blender factory startup occurred. The inspection did not determine subframe motion, velocities, contacts, anatomy, rendering quality or a repair. It changes no Action, model, generated motion, source, test, threshold or baseline and does not clear an animation failure.

[EXTERNALS.json](EXTERNALS.json) pins all eight original inputs: native blend5d8c4918, Blender executable, selected generatora80/runtimefdca/normalizer656/motion266/verifycca and fixed baseline47fd. Those large/native inputs remain external and are not duplicated. The earlier [normal metadata export evidence](../drink-can-reference-metadata-2026-11-28/README.md) remains separately bounded.

[copy-manifest.json](copy-manifest.json) gives every original/stored path, size and SHA256. [SHA256SUMS](SHA256SUMS) covers all retained files except itself. The result is compressed losslessly with zero gzip timestamp. The [collector](collection/collect-baked-curve-qa.py) only reads saved files, validates recorded fields, hashes and copies/compresses bytes; it never runs Blender or either inspection script.

This is **not a standalone reproduction package**: the original absolute paths, native blend and executable stay external. Preserve the closed r2 output. No inspection retry, model evaluation, numeric variant, Town source edit, shared handover edit, staging, commit or publication was performed by this curation.
