# Proposed source-only correction: preserve native Number identity when copying

No implementation, import, model evaluation, replay or trial is authorized by this proposal. Preserve the entire v09 source/pin/checkpoint/run family and its failed result. Do not change actual/native target operators, phase/filter/fade clocks, body e/A/B/fit, budgets, curves, materials, ownership, solver or any original guard.

Replace the two existing plain-data JSON-roundtrip helper definitions in NEW external files only. Use one small explicit copier (shared or identically inlined) for the already-declared data domain:

```
copyPlain(value):
  null, Number, String, Boolean or undefined -> return the same primitive
  dense Array -> recursively copy its elements
  ordinary Object literal -> recursively copy its own string-keyed values
  unexpected function/symbol/bigint/class instance -> refuse this declared domain
```

Returning a Number directly preserves−0; it does not normalize any zero or apply numerical tolerance. No arithmetic, JSON stringify or model callback belongs in this copier. Preserve undefined values if encountered; do not silently turn them into null or drop fields. Native snapshot arrays are already dense and schema-shaped. A non-plain unexpected value is a source/domain error, not permission to coerce it or invoke custom JSON hooks/getters.

The current callers are bounded plain trees and should be checked explicitly in the source revision:

| Existing helper | Callers/data |
|---|---|
| Prep `clone` at6 | nativeSnapshot/initialNative; forecast frame.state diagnostics; actualHistory native snapshots; exported row.native; packet native and ordinaryReady.state |
| Approach `json` at10 | frame.state in plainNative; native failure snapshots; actual meta.nativeSnapshot and row.native history/export; curve.initial's numeric position/rotation derivative arrays |

Actual foot matrices, vectors, quaternions, material/support references, owner/callback objects and the model are **not** inputs to these two clone helpers and must not be routed through the new copier. Keep their existing dedicated clone/copy paths. The correction is about native/plain derivative data, not copying the whole physical action.

Audit any additional plain-data JSON roundtrip in the NEW conformance harness too: admissionEvent's stored audit copy and the retained entry copy should preserve numeric identity before any subsequent exact comparisons. The admitted event object contains serialized arrays/plain records, not a live action/model. Keep its separate report event ownership and reporting-compaction references. Wire output may remain JSON, but must no longer be used as an in-memory deep copier where an exact Number comparison follows.

## Passive signed-zero evidence

Before JSON output, retain a zero-sign witness for already-computed native snapshots: actual actor, independent reference, exposed forecast and actual K/N history/event snapshots if reached. Walk those stored plain trees without invoking any new nativeSnapshot getter, FK, forecast, sampler or animation update. For each Number equal to0 record its escaped JSON path and exact float64 sign-bit spelling (`0000000000000000` or `8000000000000000`), obtained from the value itself. Keep the native data unchanged. The JSON numeric field plus this witness can then distinguish +0/−0 offline even though JSON alone cannot.

The existing exact deepEqual guard must stay exact, including signedzero; do not compare normalized JSON forms, round values or replace it with an epsilon. Existing JSON.stringify equality checks elsewhere are not strengthened or weakened by this minimal correction; any proposed exact Object.is native-tree gate would require explicit separate source review. Preserve current raw assertion logging and complete failed-frame evidence.

Before another physical case, review the exact tiny helper/harness/provenance delta and validate its caller domain and faithful sign evidence. If root chooses a bounded copier-only or native-conformance diagnostic, keep it separate from physical acceptance and protect the same v09 inputs. A future movement proof must still repeat all original admission, actual physical, ordinary/native, K/N ownership and stopped-tail guards with the same numerical path. The21-row stopped take remains a failed take, not a substitute for that proof.
