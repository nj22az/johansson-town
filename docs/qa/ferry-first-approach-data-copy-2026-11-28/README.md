# First shore approach v09: data-copy failure retained

**The sole v09 take failed at moving tick21. It is not a pass.** Root session88796 closed1 after10.414289474487305s, recording42 successful preparation rows and21 actual moving rows:63 of the intended181. The initial whole-action prediction admitted139 future solves and the body channel, but its later predictions were not executed.

| Saved observation | Result |
| --- | ---: |
| Inputs archived / prior protected inputs | 434 / 361; unchanged |
| Actual preparation / moving / stopped-tail rows | 42 / 21 / 0 |
| Original physical-guard violations on the recorded prefix | 0 |
| Diagnostic violations | 1, global frame62 / moving tick21 |
| Preparation / moving maximum adjacent joint step | .056720311268093696 / .0535011455207312rad |
| Preparation / moving maximum hip velocity-step displacement | .41593363480074697 / .17159829606672172mm |

The bounded moving prefix keeps the original R shoe supporting while L is in its first flight. Its lowest measured drawn-shoe gap is−7.521760991835436e-15m and maximum recorded anatomical length error4.579669976578771e-15m; all leg scales remain unit. The last actual phase is.6510537407109543, at root[.3,.098,−72.74835526315789]. These recorded-prefix metrics do not prove the remainder of the action.

## First failure: exact diagnostic copy lost a zero sign

The first assertion in `moving ordinary/raw/coupled conformance` failed with this retained text:

```text
moving ordinary forecast uses actual private filters
+ actual - expected
...
        0.32898014783859253,
-       -0,
        0,
+       0
```

The archived v09b call passes `diagnostic.nativeOrdinaryForecast.native` as Node’s actual argument and the independent ordinary actor’s `nativeReference` as expected. The diagnostic therefore has+0 where the reference retains−0 in `baseNow.thighR[1]`. The earlier actual-native/reference deep equality passed on that same row. **Numeric JSON cannot recover either zero sign.** The raw console and assertion-message text preserve the sign evidence; no interpretation here infers signs from parsed numeric fields.

The immutable source defines its plain clone as `JSON.parse(JSON.stringify(value))`. `plainNative` uses it on the forecast state before exposing the diagnostic, erasing−0. Source operators and the stand-to-walk fade timing explain why this first becomes visible at tick21. This is a demonstrated faithful-data-copy defect; it does not demonstrate a walking-target arithmetic defect. The raw forecast’s pre-clone sign was not separately archived, so faithful conformance still requires a new separately reviewed case.

The same JSON clone also copies preparation snapshots, native history, ready state and consume packets; the approach helper uses it for native history and K/N replay/export snapshots. The evidence does not reduce this to a cosmetic display issue. No replacement clone or subsequent v10 source is included in this failed case.

The frame barrier stops before tick22. Other original physical guards and capture on tick21 completed, but **later assertions inside that same failed conformance callback were skipped** after its first `deepEqual`. They must not be described as passed. Internal `completeFrame` had checked actual raw/joint/knee/hip conformance before returning that update; this does not make the failed diagnostic a pass.

## Initial admission is prediction, not completed motion

The body planner selected one amplitude **A=.007850717510278493m**, from the common interval[.007850717510278493,.00950637562754613]m. R/tick46 set the active lower bound. Effective posture stayed[.04049767009459971,.04834838760488098]m within the unchanged authoring budget[.026910790460764555,.050004045722148616]m. The full140 raw/native/body rows0–139 and139 predicted joint solves passed initial admission. Measured entry-jet residuals, tiny floating-point terms, fixed clock and raw foot curves remain recorded without snapping.

Actual approach K36 L landing, R launch/history confirmation, N97 terminal, terminal readmission and42 stopped-tail updates were **not reached**. There is one actual admission event, before the first moving update. The controller stops at tick21, consumedtrue/donefalse/approachCompleteReadyForNextActionfalse. No completed approach flight, full approach, turn or ferry crossing follows from initial admission.

## Preserved records and source history

- Full [parsed report](evidence/first-approach-report.json.gz), [raw console](evidence/first-approach.log.gz), [integrity receipt](evidence/integrity.json.gz), [before-input ledger](evidence/inputs-before.json.gz) and [actual root tool results](evidence/root-v09-tool-result.json) are exact original bytes, losslessly compressed where large. The raw report/log retain all first-failure context and assertion text.
- [Original saved result/source-cause note](analysis/FIRST-APPROACH-V09-SAVED-RESULT.md), SHA256 `8fab617df5ee3ca330b434d9d314e54145ab1f67b62d6453906f48923bc2385a`, and [independent saved-only receipt](analysis/first-approach-v09-SAVED-ONLY-independent-audit-01.json), SHA256 `285b9e64259189043673f8296d0fa7157de8b0d922c1b76e09c8fe6e0b043252`, preserve actual metrics, prediction/actual separation, argument direction and raw-text provenance. No separately retained original audit producer was located or supplied; the JSON is a receipt, not a standalone reproduction tool.
- `frozen/` retains all63 v09 files from the actual archived inputs: final nine-module source, core01/core02 complete snapshots, notes/provenance/patches/pins, harness01 checkpoint and original/a/b entries and deltas, final protocol, graph, guard audit, runner and freezer. It also retains the three frozen body-design proposal/addenda. Large checkpoint modules and patches are compressed losslessly. **Only final v09b was executed in this sole take**; prior harness/core checkpoints are source history, not extra physical trials.
- The original [protocol](frozen/FIRST-APPROACH-V09-PROTOCOL.md) and source provenance retain their pre-execution wording; actual result/tool receipts establish this subsequent failed run. The earlier [v08 admission failure](../ferry-first-approach-2026-11-28/README.md) remains separate and unchanged.

[copy-manifest.json](copy-manifest.json) records every original/archived/stored path, raw/stored size and SHA256. [SHA256SUMS](SHA256SUMS) covers every retained file except itself. All gzip timestamps are zero and all decoded bytes match their originals. The [collector](collection/collect-v09-qa.py) independently rehashes all434 archived input copies and checks saved counts/failure text; it performs no model import, forecast, replay or numeric variant.

[EXTERNALS.json](EXTERNALS.json) identifies the complete archive at `/workspace/johansson-onsen-clearance/first-approach-v09-run-01/inputs/`. This compact bundle is **not a standalone reproduction package**: original absolute paths and remaining protected dependencies stay external. Preserve the closed output; do not repeat the original command or overwrite this take. New v10 source preparation is a separate case. Global C2, anatomy/skin, visual quality, gangway/turn/lifecycle, other bodies/ports/manual speeds, Town integration and publication remain unaccepted. No shared handover, Town source, staging, commit or publication was changed by this curation.
