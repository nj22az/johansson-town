# Independent saved canonical elbow stencil

The original recorded data reproduces both published sealed-can ease failures. This audit imports no Town JavaScript and performs no replay or new motion trial. Its Python equations follow the original audit's parent-frame quaternion multiplication, conjugate, hemisphere/log rule, 60 fps multiplier, rest/run selection and local peak reference, without normalizing a quaternion.

The [receipt](receipt.json) records 125 passing checks over 12 pinned inputs. It requires the closed 10,273-check neutrality gate and six successful outer integrity receipts, verifies every decoded right-arm joint array's bytes, reproduces both complete published ease numeric/status payloads, and rehashes its inputs afterward. `audit-saved.py` is the saved-data-only producer. Python `hypot`/`atan2` can differ from JavaScript at an ulp; the original rounded payloads match exactly, while the full-precision numbers below are independently derived values.

## Exact clock mapping

The recorder plays before updating. Record index30 is actual raw time1/60 but is labelled analysis time0. Consequently, analysis time and raw gesture time differ by one update. The source raw time remains the original repeated-add double; it is not reconstructed from a rounded report time.

| Quantity | Record index | Analysis time | Actual raw time |
|---|---:|---:|---:|
| First traced source call | 62 | 0.5333333333333333 | 0.55 |
| Early elbow run starts, both bodies | 64 | 0.5666666666666667 | 0.5833333333333335 |
| Johansson run peak | 72 | 0.7 | 0.7166666666666672 |
| Sverker run peak | 73 | 0.7166666666666667 | 0.733333333333334 |
| Early run ends, both bodies | 77 | 0.7833333333333333 | 0.8000000000000008 |
| Sverker failing velocity step | 78 | 0.8 | 0.8166666666666675 |
| Next qualifying elbow run starts | 80 | 0.8333333333333334 | 0.850000000000001 |

Using report time0.800 as raw time0.800 would select index77 rather than the failing step at78. The saved observer covers indices62–89, so the full required neighbouring quaternion/velocity stencil is available.

## Recovered thresholds and stencil

Both early runs are indices64–77, 14 frames, so the ordinary 0.5 edge/step limits apply. The per-joint global peak establishes the rest cutoff; each qualifying run supplies its own step denominator. Original neighbouring-run assignments are retained, including the later run replacing the denominator at index79.

| Measurement | Johansson | Sverker |
|---|---:|---:|
| Elbow global peak, rad/s | 5.143113337714959 | 4.9954708262536425 |
| Rest cutoff, rad/s | 0.5143113337714958 | 0.4995470826253643 |
| Early run peak, rad/s | 1.7849040384469614 | 1.914399231876384 |
| Early run start share | 0.0097973179229306 | 0.09943122052081815 |
| Early run end share | **0.5937523829407513** | 0.45433724761936184 |
| Index78 velocity-vector step, rad/s | 0.884806483215901 | **1.0158030332116117** |
| Index78 step/run-peak share | 0.49571655627255345 | **0.5306119101479058** |

Johansson's published end failure `.594` is recovered. His index78 elbow step stays below0.5. Sverker's end share stays below0.5, while his index78 step reproduces the published `.531`, `by1.02`. Sverker's larger overall `worstStep .707` belongs to a different handR movement with the original short-run allowance; it is not this failing elbow criterion.

At the critical indices76/77/78, authored sampled elbow speeds are1.2669105848639808,1.2668077892177365 and0.41124415692046rad/s for both target bodies. Their source-sampled velocity step at78 is0.8815881613258346rad/s. The receipt keeps these separately from each target body's final retargeted data; this comparison alone makes no stage-causality claim.

## Observer endpoint coverage

For all28 traced calls per body, **shoulderR, elbowR and handR return quaternion components are bit-identical to the completed canonical recording**. Maximum absolute difference is0. Thus no later unobserved animator change separates the observed right-arm return from the saved audit stencil. Authored sampled quaternions are distinct data and are not relabelled as final target-body poses.

This is a stencil and coverage result only. It does not choose a repair, establish which solver stage amplifies the feature, validate an active-metadata resident/player lifecycle, prove physical anatomy or approve rendered motion.
