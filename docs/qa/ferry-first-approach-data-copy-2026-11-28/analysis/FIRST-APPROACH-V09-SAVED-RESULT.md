# ONE v09 result: body admission passed; actual run stopped at diagnostic fidelity guard

The sole root take, session88796, exited1 after10.414289474s. Its434 input digests and361 previously protected inputs are unchanged. All434 archived copies match the saved before/after map; the raw console's report JSON equals the parsed report. No replay or second take was performed for this analysis.

It recorded42 successful actual preparation rows followed by21 actual moving rows,63 total instead of the intended181. Initial whole-schedule admission succeeded. It selected A=.007850717510278493m from the common interval[.007850717510278493,.00950637562754613]m, with R/tick46 setting the lower bound. The effective posture remained[.04049767009459971,.04834838760488098]m within the unchanged authoring budget[.026910790460764555,.050004045722148616]m. The140 raw/native/body rows0–139 and139 predicted solves passed initial admission. These are predictions, not actual K/N/tail observations.

| Actual recorded measurements | Preparation | Moving prefix |
|---|---:|---:|
| Rows | 42 | 21 |
| Maximum adjacent joint rotation | .0567203113rad | .0535011455rad |
| Maximum hip velocity-step displacement | .415933635mm | .171598296mm |
| Original physical-guard violations | 0 | 0 |

The moving prefix's lowest measured drawn-shoe gap was−7.52176e-15m and maximum measured anatomical length error4.57967e-15m; all leg scales remained unit. Original R remained the supporting shoe while L was in its first flight. The run stopped at phase.6510537407109543 and root[.3,.098,−72.74835526315789], before K36. No actual approach L landing, R launch/history confirmation, N97 terminal, queue tail or turn occurred.

## First failure and its argument direction

At global frame62/moving tick21, the first assertion inside `moving ordinary/raw/coupled conformance` failed:

```
moving ordinary forecast uses actual private filters
+ actual - expected
...
        0.32898014783859253,
-       -0,
        0,
+       0
```

The call at the archived v09b harness line328 passes `diagnostic.nativeOrdinaryForecast.native` as Node's actual argument and the independent ordinary actor's `nativeReference` as expected. Thus the diagnostic contains +0 where the reference retains−0 in `baseNow.thighR[1]`. The actual actor/native-reference deep equality in the earlier route/clock guard passed on this same row. The full report's numeric JSON cannot establish any zero sign: serialization has already erased it. The raw assertion text is the retained sign evidence.

## Source cause: JSON used as an in-memory clone

All source references below are the immutable copies under `first-approach-v09-run-01/inputs/johansson-onsen-clearance/`.

- `surface-first-approach-v09-runtime.mjs:10` defines `json=value=>JSON.parse(JSON.stringify(value))`.
- Its `plainNative` at13 applies that roundtrip to `frame.state` before exposing `diagnostic.nativeOrdinaryForecast.native`. This replaces−0 with+0 before the exact diagnostic guard.
- The real animator at1425 writes R toe yaw with `-G.toe`; the forecast's `surface-native-first-approach-v09-runtime.mjs:19` uses `sign*meta.toe`, with R sign−1. For this case's +0 toe, both produce−0. Vector3.set/constructor preserve that number; actual Float32 storage and forecast Math.fround preserve−0 too.
- The real modeFade at989–992 and forecast fade at21–24 both still interpolate on the tick where fadeT first reaches1. That interpolation combines +0 with−0 and yields+0. Retained ticks19/20/21 have fadeT below1/1/1 respectively. At21 the fade branch is skipped and the raw−0 target is retained, exposing the diagnostic clone's loss for the first time.

This identifies a faithful-data-copy defect, not a demonstrated walking-target arithmetic defect. The source operators and timing explain the raw error; no model was imported to test a replacement. Raw forecast signed zero was not independently archived before its lossy observer clone, so a new faithful conformance run remains necessary.

The same problem also exists in `surface-preparation-transfer-v09-runtime.mjs:6`, whose clone helper is the same JSON roundtrip. It copies snapshots, ordinary-ready state, actual native history and consume packet state. The approach helper also copies actual native history and K/N replay/export snapshots. Fixing only the failing display would leave that history/data fidelity gap.

## Limits retained

The frame barrier stopped before moving tick22. All original physical guards on the recorded prefix passed. At21, later assertions within the failing ordinary/raw/coupled guard callback were skipped after its first deepEqual; they must not be described as passed. Core completeFrame had already checked actual raw/joint/knee/hip conformance before returning that update, but that does not make this failed diagnostic a pass. No completed flight, full approach, C2, anatomy/skin, visual, turn, ferry crossing, other-body/port/manual or Town integration acceptance follows.

Detailed independent saved-only audit: `first-approach-v09-SAVED-ONLY-independent-audit-01.json`, SHA256 `285b9e64259189043673f8296d0fa7157de8b0d922c1b76e09c8fe6e0b043252`. All v09 source, checkpoints and sole-run outputs remain unchanged.
