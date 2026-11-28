# FIRST rest-offset measurement r2 — PREPARED ONLY, UNAUTHORIZED, NO COMMAND RUN

Root must review/authorize this readout before any import or numeric operation.
It is not the new generator/runtime implementation's acceptance run. Keep the
closed1f440/ed4f/cca730 source/motion/verify and incremental runtime7936 as bases.
No altered source is loaded by these scripts.
The r1 chain stays frozen and unrun. These commands/readout changes refer only
to the new r2 chain; this document supplies no execution authorization.

1. Inspect exact source/hash pins. `read-authored-rest.py` opens ONLY the closed
   selected native blend with `use_scripts=False,load_ui=False`. It reads actual
   armature data rest matrices/origins and original pinned kit lip, plus current
   pose location/scale separately from required-bone location/scale ACTION
   FCurves and DRIVERS. Channels retain path/index, stored keys/handles/sample
   points and modifier types; drivers additionally retain type/expression/useSelf,
   variable names/types and target IDs/available target fields. Rig/ancestor
   scale channels and drivers are likewise separate. It records rig-world
   orthogonality and explicit root/hips source-code assumptions separately from
   current Blender RNA channels and stored rotation channels/drivers. It never
   sets a frame, updates a simulation, generates, exports, saves or renders.

   ```sh
   PYTHONDONTWRITEBYTECODE=1 /usr/bin/blender --background --factory-startup --python-exit-code 1 --python /tmp/can-reference-fk-source-r2/measurement/read-authored-rest.py -- --out /tmp/can-reference-fk-source-r2/measurement/results/authored-rest.json
   ```

2. A SEPARATE actual rest build uses the frozen terminal-bias manifest6457 and its
   exact candidate7936 graph. `read-runtime-rest.mjs` installs the existing DOM
   fixture, seeds host entropy7, calls actual `buildAvatar(recipeFor('Johansson'))`
   and its uncorrected physical `lowerLip`, and records full-precision local rest
   transforms/actual world origins. It zeros only the ordinary groupπ rotation,
   matching the export/kit game frame. No animator, play/seek, reference-FK helper,
   pose substitution, body-dimension reconstruction or contact fitting is used.
   Local/cached state is measured only after the fresh explicit rest matrix
   update; this is not a live animation observer requiring cache neutrality.

   ```sh
   node /tmp/can-reference-fk-source-r2/measurement/read-runtime-rest.mjs /tmp/can-reference-fk-source-r2/measurement/results/runtime-rest.json
   ```

3. Only after both close successfully and pins remain exact, compare the TWO
   saved rest JSON files. The comparison reports every parent/offset/lip/k delta
   and unsupported source transforms. It invents no tolerance to label unequal
   authored/runtime representations “the same”. No animation/solver is run.

   ```sh
   python3 /tmp/can-reference-fk-source-r2/measurement/compare-rest.py --authored /tmp/can-reference-fk-source-r2/measurement/results/authored-rest.json --runtime /tmp/can-reference-fk-source-r2/measurement/results/runtime-rest.json --out /tmp/can-reference-fk-source-r2/measurement/results/rest-comparison.json
   ```

Use one command at a time, preserving the first error/output. Every output path
must be fresh. The authoring read pins blend97ac, kit15aec and generator1f440;
the runtime read rejects unlisted imports and pins all194 frozen candidate
sources plus its manifest/self before/after. These inputs differ intentionally
from current live files; no live source is substituted. Root chooses resource
and IPC permissions; no browser/GPU or Blender run is started by this document.
The authoring read and candidate generator reject an encountered non-null action
without the supported `fcurves` API; the rig's required action must exist. A
missing/unsupported API is never reported as an empty/no-channel observation.
The known source environment is Blender4.3; future action APIs require review.

Review gates, not claimed results:

- Confirm B2G maps actual rest origins into the declared +Y/+Z game frame, actual
  parent graph matches, rig-world scale is exactly supported, no animated source
  bone translations/scales were omitted, and source fixed root/hips defaults
  have not been replaced by the runtime target's ordinary pose.
- Read `sourceFixedDefaults.declaredSourceAssumptions` as declarations tied to
  pinned1f440 source (root initialization and hips0/end keys), not a measured
  whole-clip result. `observedCurrentChannels` contains raw saved RNA location,
  scale and rotation channels in Blender's declared modes, including WXYZ for
  quaternions; it is not evaluated game-world/game-local pose. Stored root/hips
  rotation FCurves/drivers remain distinct supporting readouts. No frame_set,
  FCurve.evaluate, dependency update or driver-expression evaluation is used.
- A required-bone location/scale driver is just as unsupported by referencev1 as
  an action channel, regardless of current observed location/scale. Inspect the
  separate driver path/index/expression/variable/target records. Modifier types
  are presence diagnostics, not a complete modifier-parameter reconstruction.
- Inspect actual authored-vs-runtime rest/lip differences, including existing
  source kit5dp versus fresh actual runtime precision. No body-name/currentrecipe
  reconstruction can replace the actual authored origins. A nonzero difference
  is retained and reviewed before any exact made-body identity claim.
- Rest equality does not establish sampled-FK/pose equality. Next, separately
  validate exact normalized-input/Float32-output sampled components, Matrix4
  composition/inversion, native knots/half-knots/off-grid references and contacts.
- No underlying selected CANKEY/old array,7936 history/contact behavior, baseline,
  threshold, filter or generated asset is changed by this readout. No full
  principles/current actor/visual/guard acceptance or publication follows.
