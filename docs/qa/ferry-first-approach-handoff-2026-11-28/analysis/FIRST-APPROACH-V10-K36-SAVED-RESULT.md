# ONE V10 result: strict actual-history readmission refused at K36

Root's sole take was session91973, chunksdad87b/b2b074/027be1: exit1 after12.889431953s. It retained476 unchanged inputs, including434 previously protected identities. No replay or physical variant was used for this saved-data/source analysis. Root's actual execution receipt is `root-v10-tool-result.json`.

The run completed42 actual preparation updates and35 actual moving updates. The next update reached K36 internally and threw, leaving a partial snapshot at global frame77:78 total report rows versus181 intended, with0 harness violations. This is an update exception, not a completed harness-checked K frame. No actual R flight, N97 queue/terminal or stopped tail ran.

Initial whole admission had passed using the least common amplitude A=.007850717510278493m from interval[.007850717510278493,.00950637562754613]m. The only refused frozen readmission constraint is future tick46/R:

| Saved radial check | Initial prediction | Actual-K-history prediction |
|---|---:|---:|
| Distance | .4424096232588088m | .4424096232596038m |
| Unchanged15° reserve | .4424096232588088m | .4424096232588088m |
| Excess | 0 | 7.950307079e-13m |

The exact inequality correctly refuses. No tolerance, target projection, history normalization or K-time amplitude change is justified by the tiny excess.

## Exact causal comparison

The whole clock rows, A and entry e/B metadata are unchanged. At46, both native hip positions, shifted hip positions, segment lengths and reserve are identical. The saved native private state is numerically equal after JSON serialization; current actual K native state also equals the uncommitted K prediction in JSON and all44 retained zero-bit paths. Future46 zero signs were not separately captured, so exact future signed-zero identity is not inferred from JSON alone.

The R raw target changes only by:

```
[-2.7755575616e-16, -3.6062819397e-13, +1.2789769244e-12] metres
```

That is the source of the radial difference. Its first-order radial projection is7.95098e-13m, agreeing with the retained exact distance increase7.95031e-13m. The raw R sole gap remains positive, about2.232076596mm. The L actual landing differs by[4.16e-16,5.33e-15,0]m; its limit remains inactive. Wanted/pelvis are exactly unchanged at−.05288850359317849m. Final support projection changes by−5.3290705182e-15m after the relative-leg solve and does not cause the radial refusal.

The initial R curve deliberately assumed an exactly held starting frame with zero derivatives. At K it is correctly rebuilt from the three **actual** held observations34/35/36. R's measured Z values are−72.7,−72.70000000000002,−72.7m; maximum full-frame difference from original R is1.4210854715e-14. The unchanged world-coordinate three-point derivative arithmetic yields honest retained estimates:

```
position [ .3804391902074268, .17764488940721146, -72.7 ]
velocity [ -1.77635684e-15, -7.18536342e-13, +2.27373675e-12 ] m/s
accel    [ 0, -3.13775672e-11, +1.16415322e-10 ] m/s²
```

The actual-history Hermite transfer retains those estimates. Height32.731190311mm, peak47/61, duration61 ticks and zero added clearance lift remain unchanged. The small history-derived target perturbation meets a deliberately zero-margin initial radial constraint: A was selected exactly at the lower common boundary. This is a robustness failure of that selection policy, not evidence that actual history should be snapped to its prediction.

## Partial K and skipped scope

Core completeFrame had checked the current raw foot matrices, local joints, knees, hip and held R; captured the actual L terminal material/frame; advanced internal history to36; and stored the actual34–36 observations. The controller also reached36. It then regenerated the same frozen future native/foot/body controls and refused their body-only radial recheck. The public completed diagnostic still reports35; its uncommitted/actual-conformance record is36.

The source refusal is `surface-first-approach-body-v09-runtime.mjs:131`, called from `surface-first-approach-v10-runtime.mjs:135`, under the sole take's archived inputs. It occurs before full coupled future joint/body verifyRows and before RActualConfirmation is installed. The harness's normal render-equivalent pass, drawn-sole oracle and original per-frame guards for K36 were never reached. No completed L-flight/harness K acceptance, actual R launch, generic safe abort, full approach, turn, gangway traversal, other-body/port or visual/Town acceptance follows.

Compact exact saved comparison: `first-approach-v10-k36-saved-comparison.json`, SHA256 `50a454bd216bb579ce7298bbe4e2dd6f18e57dee22bc18d3dfed09ef1bf98e02`. This comparison only subtracts retained quantities; it imports no model and evaluates no new trajectory. All V10 source and the sole failed take remain immutable.
