# Independent native stencil check — source candidate1f440

The saved-array extraction exited0 in0.10s. No Node, product import, player,
actor, audit, test, renderer or further Blender run was used. `report.json`
retains all native joint extrema, sparse ranges, exact Q/omega stencils,
published→fresh-control differences and measured input hashes.

Candidate native motioned4f734f…fe534c /verifycca730ea…a29780f and the CLOSED
control435b133f…32d117 /8b79481a…829083 match their manifest pins. The live old
73945f0b…cf1e59 /14d66f7f…49f9 pair is kept separately. Inputs were unchanged
during this analysis. Parent's completed source/native/GLB/kit identity checks
remain a separate receipt; GLBs are not literally byte-identical.

All tested choreography fields and verification cue/time arrays are exactly
equal between control and candidate. Both rounded native wrist tracks have zero
excess against the existing mirrored XYZ limits and identical global axis
ranges. This does not run the all-body runtime anatomy test.

## Native30fps release stencil

Values are vector angular-velocity change magnitudes in the joint's parent-local
chart, rad/s. Raw8.55 is between nativeframes257 and258; no interpolated frame
was created.

|Native frame /time|HandR control→candidate|ElbowR control→candidate|
|---|---:|---:|
|257 /8.533333|.150325628→.101458854|.233015871→.233052927|
|258 /8.566667|.289914895→.148183460|.821415017→.498822406|
|259 /8.6|.296405871→.153665166|1.025591781→.549272626|
|260 /8.633333|.310429844→.243594874|.394158727→.536708784|
|261 /8.666667|.425676858→.304049206|.727258010→.435028387|
|262 /8.7|.352918934→.222220757|.411072733→.148449613|

The early release hand/forearm step reduces substantially, but elbow frame260
becomes steeper. Do not call this a uniformly smaller stencil.

Across raw8.25–8.95, shoulder peak speed2.612945→2.049500rad/s; elbow
2.330534→1.992569; hand.892705→.821102. Peak vector step becomes shoulder
1.435999947→.818986505 (new peak8.766667s), elbow1.025591781→.957740000
(new peak8.766667s), hand.425676858→.310521306 (new peak8.8s). Thus later peaks
remain and shift in time. Whole-clip angular-speed, vector-step and scalar-turn-
step maxima do not increase on ANY exported joint; those maxima occur elsewhere.
This is no official ease/segmentation or runtime pass.

## Support and pole-history confound

Only the three right-arm joint arrays differ from the closed control. Every
spine/chest/neck/head/left-arm joint array is exact. Changed native frames:

- shoulderR248;253–274;276. Largest orientation delta.090352165rad at8.633333s.
- elbowR251–252;254–276. Largest delta.071578925rad at8.633333s.
- handR247;253–275. Largest delta.051505678rad at8.7s.

The change therefore reaches back to8.2 and through9.166667s; no narrow8.57–8.82
support assumption is made. Cues/head yaw are unchanged and no later joint
array difference is present after276 in this closed native comparison.

The new8.70 CANKEY introduces a SECOND pole-history time at the SAME native
frame. Unchanged generator code calls:

```python
sorted(set([round(t, 3) for t, _ in CANKEYS] + every(0, duration, .1)))
```

The new rounded time is8.7; the existing regular sample is8.700000000000001.
They are unequal floats, both survive set(), and both map through F to262.
Consequently the bake includes an additional same-frame R search/history entry
and an additional neighbour-index smoothing entry, not merely a new desired
target pose. The eventual duplicate key insert can overwrite an earlier value.
Native outputs alone cannot isolate how much comes from this versus the altered
target path. No deduplication/source edit or extra bake was performed here.

## Historical and practical limits

Published→fresh-control remains a separate sparse comparison: shoulderL1,
elbowL2,handL7,elbowR1,handR1 native samples differ, as retained previously. Do
not label the regenerated control a byte/pose-exact historical reproduction.

All measurements here use normalized final rounded30fps quaternion samples and
the generated verification angles. They do not establish C2,60fps SLERP behavior,
actual actor contact correction, mesh clearance, official ratchet improvement,
visible motion acceptance or permission to promote a candidate.
