# Vy sealed-can pocket path: retained-source decomposition

The sampled authored hand-middle path already has arc share **0.534706800** on the final audit-selected stroke. The first large observed runtime deformation is then `sizeContacts`: its wrist guide changes from **0.495122939** to **0.614878110**. Main-L follows that wrist guide essentially exactly. These are different points; 0.495 is not a passing hand-middle baseline, and 0.614878→0.645073 is not evidence of wrist-position error in the solver.

This is a read-only analysis of retained JSON/source. No replay, actor import, bake, generated edit, solver variant, test, baseline edit or publication was performed. The only new artifact is this note under `/tmp`.

## Provenance and scope

Primary stage report:

`/workspace/nj22az.github.io/johansson-town/output/drink-audit-caller-comparison/review-3/pole-stage-trace-lip-owner-2/lip-owner/report.json`

SHA256 `a1111d25de8527de8252a223722c6d97d7f610ebe68f571bf0814054a0c462e4`.

Parent verified this phase against all 15 review-4 recording hashes, including sealed Vy. Its current lip-owner core is relevant to production. It remains an **emulated actor-order recording**, not a run of normal `createAvatarActor`/`updateAvatarActor`. The new genuine actor oracle covers Johansson Opened only; it supplies no new Vy evidence. Rejected no-bias/single-target variants are not used as production evidence here.

Exact existing numeric readouts:

| Artifact | SHA256 |
|---|---|
| `/tmp/vy-pocket-runtime-stage-analysis.json` | `a8c6b8eb0f396e5f46142ab3535a89150d727a8c0ac10316f8b2d7f105a760f8` |
| `/tmp/vy-pocket-frame-decomposition.json` | `800bbc3684909b3225c5aff07362534f8411863f7b2a1b496d004be2bac819ee` |
| `/tmp/pocket-similarity-prototype.json` — inference only, rejected prototype | `b926760e4753343a34a750d056e291c7d81a70915c3c88b6fdf6609ce95a64a6` |
| `/tmp/CAN-ACTOR-CAUSAL-COVERAGE-2026-11-28.md` | `f42495c50988348db779f1dcefc201b8d06284bf7d5f1641d0ebcfd821ff8947` |

Current source identities read during this review:

| Source | SHA256 |
|---|---|
| `src/avatars/drink-can.js` | `d31a13b8babdfb74b25927a7da039c368d9585b00809032ebbd31df3a8876159` |
| `src/avatars/motions/drink-can.js` | `73945f0be1dc72a62ebac0eda0c17d8bd7128629b3490d568489f7da0ecf1e59` |
| `tools/blender/drink-can.py` | `0dd9d2db7e933752c534a5ca42bde4c43ab58d57cf4121f3a574c3d55cb59da2` |

Retained trace spans audit frames114..143, raw clip time1.916667..2.4. The compared stroke stays **frames115..142**, raw1.933333..2.383333, with the original middle-of-hand point and chord. All stage peaks occur at frame127/raw2.133333. Pre-grounding points receive the frame's measured common final root translation; the retained common-translation residual is at most1.11e-16m. Stage paths are observed sequences, not counterfactual replays with earlier stages removed. The pre-reach sampled bone path uses the actual Vy skeleton with baked joint rotations; its fixed-window 0.534707 is not an independently resegmented canonical/native-world audit result.

## Observed pipeline and unchanged point definitions

| Stage and point | Chord (m) | Maximum deviation (m) | Share |
|---|---:|---:|---:|
| Sampled baked pose, wrist | .185864586 | .094469735 | .508271842 |
| Sampled baked pose, **hand middle** | .191992313 | .102659595 | **.534706800** |
| Raw reach wrist-world guide | .205679410 | .101836594 | .495122939 |
| Size-adjusted wrist-world guide | .180318358 | .110873811 | .614878110 |
| Main-L solved wrist | .180318353 | .110873815 | .614878152 |
| Main-L solved **hand middle** | .188668264 | .121704866 | **.645073333** |
| After `steady`, wrist | .179945956 | .112562974 | .625537667 |
| After `steady`, **hand middle** | .188181737 | .124014450 | **.659014273** |
| After terminal pocket, wrist | .190810932 | .113469775 | .594671250 |
| After terminal pocket, **hand middle** | .200345528 | .124829446 | **.623070791** |
| After pocket softness / all keyed / adapter, **hand middle** | .200345528 | .124829446 | **.623070791** |

Consequently, neither removing terminal pocket alignment nor changing adapter ownership is supported by this evidence. The terminal correction reduces the share; pocket softness changes the endpoint hand middle by only4.34e-11m, and later recorded paths are identical. `steady` adds deformation but is not where the initial runtime guide change enters.

## Separate source terms and what the captures establish

Current `src/avatars/drink-can.js:365–387` adds three distinct left-goal terms. In a common world basis:

`deltaGoalL = -R_handL * deltaHook * max(ringNear,pocketNear)`

`             + R_handR * retainedRingSocketDelta * ringNear`

`             + R_chest * (ownPocket - scaledMadePocket) * pocketNear`.

Each rotation is distinct. Their local components cannot simply be added. The ring/socket term includes the measured fixed-size can socket and stored ring displacement; it is not the clothing-pocket term. The small hook-size term places the actual finger hook on its contact despite the body's hand proportions.

`RING_NEAR` widens ring contact by.45s, and `POCKET_NEAR` widens pocket contact by.35s (`drink-can.js:40–48`). `sizeContacts` samples those Float32 arrays at `t*M.fps`. The observer's displayed near values are sampled against rounded `M.times`, so retain the tiny sampling distinction when inferring an individual vector. The main-L keep-world/firm input is based on ring-nearness, not pocket-nearness (`:290`); the follower is separately faded by pocket-nearness (`:313`).

| Retained sample | Ring near | Pocket near | Pocket cue | Total size-goal displacement | Meaning |
|---|---:|---:|---:|---:|---|
| Start115 / raw1.933333 | .362709877 | .000488057 | 0 | 8.189911mm | Ring/socket tail plus hook correction remain; pocket term almost zero. |
| Peak127 / raw2.133333 | **0** | .196802477 | **0** | **13.806589mm** | Ring/socket term is absent. Pocket-flight adaptation is active before terminal contact. |
| End142 / raw2.383333 | **0** | .939755122 | .833290739 | **66.566081mm** | Ring/socket term is absent. Actual pocket endpoint adaptation is nearly full. |

The peak size delta is `[.013574327645,-.000172253678,.002515921039]`m; endpoint delta is `[.065001347859,-.002101768327,.014193325007]`m. The endpoint moves far more than the peak, changing the chord from205.679mm to180.318mm while increasing maximum deviation from101.837mm to110.874mm. This explains the guide's observed share increase without attributing it to a solver miss.

Existing source-algebra inference in the **rejected** geometry prototype, not a new observation, reconstructs the chest-local pocket delta as `[-.064208144060,.002167337391,-.017519353265]`m across17 ring-zero samples, maximum residual5.75e-9m. The corresponding hook-size vector before its current hand rotation is `[.0007109018,.0042658322,-.0024736180]`m. Its unweighted norm is about5mm, so the weighted hook contribution is about1mm at the peak and4.7mm at the end. Thus the own-pocket term dominates the observed13.8/66.6mm aggregate at these samples. These are algebraic bounds/inference; no private per-operation vector snapshot exists.

The retained aggregate pre/post-size captures do **not** establish the unique arc share after only the first or second add, nor an exact first individual-term threshold crossing across the whole chord. In particular the early ring tail moves the start anchor; it cannot be declared irrelevant because it is zero later. A source-faithful per-term attribution would need the existing hook term, the existing retained `rings.v`, the chest delta, and goal clones immediately before/after the three original additions, at unchanged call counts/order. No helper, solver or private history should be called again for that observation.

`steady` (`:108–115,:313`) then filters the actual arm's quaternion correction; it is not a filter of the target points. At the peak it moves wrist/middle4.910/4.953mm and raises the measured middle share .645073→.659014. At the end it moves wrist/middle.707/.809mm. Terminal pocket (`:342–352`) is inactive at the peak because pocket cue0; at the end it moves wrist/middle13.259/14.138mm, lowering middle share to.623071. Its actual own-pocket target must remain physically aligned.

## Concrete retained three-point stencil

These world points include the measured final root translation equally. The full28-frame arrays and exact same-frame deltas remain in the pinned runtime-stage JSON above; these three points identify the unchanged start, common peak and end, not a replacement three-sample audit.

| Path | Start115 | Peak127 | End142 |
|---|---|---|---|
| Raw wrist guide | `[.021551294,.838568910,-.253890748]` | `[-.077938612,.759906434,-.274081478]` | `[-.122785073,.781843268,-.118786217]` |
| Size-adjusted wrist guide | `[.020875287,.846600072,-.252435380]` | `[-.064364285,.759734180,-.271565557]` | `[-.057783726,.779741499,-.104592892]` |
| Sampled baked hand middle | `[.079770880,.796850699,-.241567875]` | `[-.015283628,.715629824,-.267762638]` | `[-.051619108,.731062779,-.117997374]` |
| Main-L hand middle | `[.029602011,.854889821,-.264800874]` | `[-.060957706,.760033858,-.288479642]` | `[-.041526437,.775904042,-.108923664]` |
| After steady hand middle | `[.030209451,.857886794,-.262565483]` | `[-.063324487,.763986097,-.290299786]` | `[-.042095922,.775743188,-.109474898]` |
| Final audited hand middle | `[.030209451,.857886794,-.262565483]` | `[-.063324487,.763986097,-.290299786]` | `[-.040103940,.767439048,-.098207450]` |

## Smallest justified physical proposal, not an accepted patch

There are two coupled trajectory problems: the authored hand-middle bow is already excessive on this stroke, and late body-pocket adaptation further compresses/distorts the flight. A one-line deletion of actual-pocket alignment, a wrist-only arc acceptance, a global `bring`/pole/wrist-limit change, or a body-specific multiplier would not address both physical causes.

The narrow source work should be confined to the **left tab flight from the existing ring-release/anticipation pose into the existing real pocket approach**, retaining the actual hook, ring and shirt-pocket endpoints and their tangents/contact timing. Official generator controls are `LEFT` at1.97 (ring-relative anticipation offset),2.33 (over-pocket),2.43 (pocket mouth), with the associated `BEND` progression .1→.85→1.0 (`tools/blender/drink-can.py:690–707`). Existing `POCKETW` remains0 through2.22 and reaches1 at2.43; events remain tabOff1.65 and tabPocketed2.5. Any authored polish must run through that generator; do not hand-edit motion arrays.

First select a modest actual-hook/hand-middle free-flight curve at those existing story poses, checking its complete generated path before runtime acceptance. Separately make the body's **actual pocket a geometric destination of that same flight**, instead of relying only on a late weighted translation of the made-body wrist path. The implementation must account for hand orientation: for hook point `h` and middle point `m`, `middle = wrist + R_hand*m` and `hook = wrist + R_hand*h`; preserving a wrist-only arc does not preserve the audited middle or the tab contact. Preserve the small genuine hook/ring-size compensation and exact terminal own-pocket alignment. Do not select an unmeasured replacement weight/curve in this report.

The earlier constant two-anchor similarity is explicitly **not** the selected remedy: its geometry-only compensated wrist share was still.531117, its boundary tangents were not preserved, and it never established actual IK/middle/anatomy/contact acceptance. It remains rejected evidence.

Before selecting a concrete adaptation patch, retain the three individual existing size terms and hand-middle rotation contribution from the unmodified pipeline; that is the smallest missing causal observation. A later genuine Vy sealed actor run must validate the ordinary factory/tab lifecycle separately. Any candidate must improve the unchanged actual hand-middle audit while preserving ring/pocket contacts, anatomical and continuity bounds, authored anticipation/overlap/events/duration, and all-body checks. No baseline or threshold reinterpretation is proposed.
