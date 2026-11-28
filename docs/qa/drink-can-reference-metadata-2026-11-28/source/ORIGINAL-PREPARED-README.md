# Reference FK source proposal r2 — PREPARED, UNRUN, NOT PROMOTED

This is a new external source chain only. No candidate import, parse, numeric trial,
runtime replay, generator/bake, test or product write was performed. All existing
generated assets remain untouched. Root must review the exact source/diffs and
the first rest-offset measurement protocol before authorizing any execution.
The entire r1 chain is preserved unchanged and unrun. This r2 chain is a new
source-only response to its review; no r1 evidence or pending status is replaced.

## Narrow r2 corrections

The authored-rest reader now records required-bone location/scale action
FCurves and DRIVERS separately, including driver type/expression/variables,
target IDs and available target fields. Rig/ancestor scale action channels and
drivers are likewise distinct. Stored root/hips rotation channels and raw
current Blender RNA values are separate from the source-code declaration that
those game defaults are identity. No current saved value is labelled a proved
whole-clip default. Modifier types are presence diagnostics, not a full modifier
parameter reconstruction.

Both the metadata generator and authored reader reject unsupported non-null
action FCurve APIs; the rig's required action must exist. Neither interprets an
unknown API as an empty list of channels. Missing animation on a plain ancestor
is still allowed and reported as actually absent.

Runtime reference preflight now checks finite composed local/world matrices,
finite nonzero determinants BEFORE Matrix4.invert, finite inverses, a finite
source-k reciprocal, and finite produced/scaled R/L/mouth vectors and squared
lengths used by the existing Vector3 goal operations. These are exact arithmetic
representability checks, not animation tolerances or a new metre bound. They
introduce no post-SLERP normalization. Preflight precedes the can function's
bone/prop/pole-history mutation, including played/chosen updates; restCan also
checks before posing its arm. The FK remains source-only; target k is used only
for a subsequent operation-domain check, not to construct source references.

This does not prove numerical conditioning or validate arbitrary later target
world/lip/socket transforms. Real rest/sample/contact/motion gates remain open.
`r1-to-r2/` provides the narrow review delta; root-level diffs remain complete
selected-base-to-r2 changes. The first rest-only read remains UNAUTHORIZED.

Bases are the SELECTED generator1f440, selected nativeed4f, incremental runtime7936
and frozen normalizer85cc. `originals/` preserves the exact three source files.
`candidate/` contains the concrete generator/runtime/schema proposal; the three
root-level `.diff` files are exact textual differences. `source-pins.json` pins
the raw sources and the selected external motion/verify references. This is not
a rebase onto old0dd/d31 or the rejected2ff guide.

7936 is itself only incrementally selected: its focused9/11/4 tests and two-move
official command closed0. Johansson's old6.633/3.433 hand-step criteria clear and
Sverker Opened ease becomes PASS, but Johansson Opened still FAILs with a different
rounded.500/by.4 criterion at reported3.967 (raw7.18333 after the first-posttick
offset). Those diagnostics are context, never source exemptions or acceptance
of this NEW unexecuted reference-FK proposal. Full principles/current-motion
actor/visual/guard/publication gates remain separate.

## Exact representation

The generator adds only read-only metadata construction and the optional
`props.can.made.referenceFK` value. Existing CANKEYS, joints, pose/cue/contact
tracks, events, times, native filters and verification generation code remain
literal. A later output comparison must prove every old selected array unchanged;
no generated data has been edited or produced here.

Version1 reference metadata declares:

- `frame: johansson-game-y-up-z-forward`, `units: metres`, actual source `k`;
- explicit12-bone parent graph and parent-local game-axis rest translations;
- identity game-rest quaternions and unit scale, as this rotation-only schema;
- the ORIGINAL authored physical lower-lip point from the pinned input kit;
- source body/generator/kit provenance and actual-armature origin convention.

The offsets come from ACTUAL `rig.data.bones[n].matrix_local` rest origins, mapped
through the generator's B2G basis and differenced against actual parents. They
are not reconstructed from K's rounded bone table, a current recipe, body name,
or measure formula. The original kit lip is already5dp; that precision remains
declared. Game-local exported rotations already remove Blender rest orientation;
no Blender rest rotation is multiplied into runtime FK again. A unit rig-world
scale/no shear, no rig/ancestor scale channels or drivers, exact parent graph,
zero pose translation/unit scale and no required-bone translation/scale channels
are checked before metadata emission. An unsupported
source transform fails rather than silently coercing its geometry.

## Runtime seam

With metadata present, `samplePose(t)` copies each existing track interpolant's
raw Float32 OUTPUT into a distinct Quaternion exactly once for that pose call.
The track INPUT was normalized by the existing normalizer and cast to Float32 by
Three; the output is NOT normalized again. `poseAt` copies/slerps those exact
components, and reference FK composes actual Matrix4 local transforms and uses
Matrix4 inverses. It does not assume a raw non-unit quaternion's conjugate is an
exact inverse. Neither FK nor pose application mutates the sampled bundle.

The pure source tree uses metadata rest translations/fixed source defaults and
full authored sampled Qs. It reads no target avatar matrix, ordinary hips pose,
retarget/steady/contact result or private solver history. Root/hips are declared
source defaults (the selected generator keys hips/legs to zero at0/end); common
ancestor cancellation is not a license to borrow the target actor's stance.

One lookup serves R/L chest-relative wrist references and head-relative mouth
reference in main reach, `restCan` and `madeRimOff`. Every returned vector is a
clone, so goal-side `multiplyScalar/add/lerp` cannot corrupt the cached reference.
`restCan` samples its OWN declared raw time through the same sampler; it never
reuses a preceding avatar pose or stale time. Partial-ownership poses reuse the
same full sampled bundle for their second pose application.

`madeRimOff` otherwise retains its existing hybrid: made socket geometry plus
the corrected TARGET hand world orientation and existing contact law. Its hand
orientation term, source socket measure, weight, chosen history and pole/bias
code are unchanged from7936. New FK uses its declared sourcek/rest/lip; existing
named-measure contact dimensions remain their old separate contract. A later
cast/measure drift is an explicit compatibility limit, not silently substituted
into the FK metadata.

## Compatibility and pending proof

Absent metadata follows the literal old `poseAt` evaluation/application loop,
old restCan track evaluations and old `pathAt` position lookup. The proposed
metadata branch is not invoked. Later bit-exact legacy A/B proof is still
required; algebra or source similarity is not claimed as an executed proof.
Present invalid/incomplete/version-mismatched/nonfinite/cyclic/non-unit-scale or
nonidentity-rest data rejects. Finite-but-unrepresentable reference arithmetic
also rejects before the can pose is changed. No arbitrary acceptance tolerance
has been added. The complete old R/L/mouth paths remain mandatory
as the backward fallback; no malformed reference is partly mixed with them.

Full-precision Blender reach knots were rounded independently from exported4dp
Q components; normalizeMotion plus Float32 track construction further changes
their representation. New source FK is therefore not promised to preserve old
rounded XYZ knots exactly, even at30Hz. Cue/contact arrays and existing actual
contact bounds are a separate requirement. No residual, Hermite, extra filter,
name-based exemption or bias guard is included.

The FIRST pending measurement is in `measurement/PROTOCOL.md`: read the already
closed selected native blend/kit and separately build the actual frozen7936
runtime body at rest; compare actual parent-local offsets and source/runtime lip
frames. All scripts are unrun. That gate must establish actual frame/basis/rest
differences before root selects an activation/bake plan. Do not start with a
generator run that would conflate rest metadata with regeneration differences.

After that gate, later separate checks must cover exact Float32 sample sharing,
legacy absence/invalid schema behavior, preserved old selected arrays, source
knots/half-knots/off-grid times, unchanged strict contacts/ownership/anatomy,
whole actual actor chronology including selected release/expiry, fixed audit,
full principles and rendered review. This proposal claims none of them passed.
