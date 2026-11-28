# Genuine Vy sealed-can pocket: saved-data decomposition

The missing individual terms are now observed in the normal bought-can player path. On the unchanged inherited stroke, the raw wrist guide's share is **.492298**, after hook **.496447**, after retained ring **.511212**, and after own-pocket **.613435**. The early ring tail changes the start anchor; the later pocket correction then supplies most endpoint compression. The main wrist follows the finished guide within **1.58e-8 m**. Its positional miss does not explain the larger hand-middle bow.

This is saved-data analysis only. No replay, product/model import, new source variant, tuning, bake, test, renderer, new reference-FK activation or Town edit occurred. The scope is the genuine standing **Vy-recipe player adapter + Shikuwasa soda factory**, not resident AI or the whole game. Read `report.json`, authoritative `contacts-r2.json`, and their copied Python scripts for exact data and calculations.

## Evidence and unchanged measurement

Both 810-frame cores are byte-identical at `b3105e2ba4a354b4e3f6d02fce0e614f260a875b61641140da44e100d09237dc`. The closed neutrality result retains 806 equal RNG draws, 202 equal canonical loaded URLs and 464 observer events across 34 actual-clock frames. Input hashes are retained and checked unchanged after each analysis.

Keep the old audit's fixed **frames115–142**, now **play116–143** in this new API fixture: all **28 samples**, from actual source **1.9333333333333313** through **2.3833333333333298**. Do not resegment each stage or replace the full path with three points. The common peak remains play128, actual **2.1333333333333306**. These fixed-window stage paths are not a new canonical audit or acceptance verdict.

Physical FK composes every recorded local transform through its **per-frame parent**, using the actual stored manual matrix when `matrixAutoUpdate=false`. It includes actual tab reparenting/disposal and the ordinary detached-can tail. Cached matrixWorld values are kept separate. The source's existing raw-wrist point agrees with reconstructed FK within `1.19e-16 m`; final cached wrist/middle and physical FK agree within `2.24e-16 m` in this narrow window. Pre-grounding paths receive the measured final-root translation; the common-translation residual over both arm chains and torso is at most `1.74e-16 m`.

The actual frozen official marker is `[0,-.01725633,0] = [0,m.hand*handShape(m).middle[1],0]`, transformed by the real hand matrix. The historical archived note used a local marker lower by **3.7926 µm**; that old numeric constant is not substituted into the new fixture. Wrist-guide shares must never be presented as hand-middle acceptance.

| Observed point/stage | Chord, mm | Max deviation, mm | Share |
|---|---:|---:|---:|
| Sampled physical hand middle, before reach | 192.862 | 102.648 | .532234153 |
| Raw wrist guide | 206.887 | 101.850 | .492297580 |
| Guide after original hook add | 206.929 | 102.729 | .496446539 |
| Guide after original retained-ring add | 206.466 | 105.548 | .511211638 |
| Guide after original own-pocket add | 181.002 | 111.033 | .613434948 |
| Main solved wrist | 181.002 | 111.033 | .613434976 |
| Main solved hand middle | 189.212 | 121.890 | .644198170 |
| After steady, hand middle | 188.736 | 124.210 | .658115415 |
| After terminal pocket, hand middle | 200.819 | 125.067 | .622784571 |
| Final public-update hand middle | 200.819 | 125.067 | .622784571 |

The sampled hand-middle bow already exceeds .5 before runtime adaptation. After main, actual hand orientation/scale makes the hand-middle path differ from the accurately followed wrist path. `steady` raises the measured share; the existing terminal pocket pass lowers it. These are observed original stages, not alternate replays with earlier operations removed.

## Three original additions, in their actual bases

Each delta below is **after goals.L minus before goals.L**, copied immediately around the original add. Independently rotating the existing local vectors in their recorded original bases reproduces every add within `1.57e-17 m`, and their observed sum reproduces the sized goal **exactly**. The analysis uses fresh lists, never subtracts from a normalised/aliased vector, and never adds vectors from different local bases.

- Hook: `-existingWorldHook * max(sizeRing,sizePocket)`, with the existing handL rotation.
- Retained ring: `R_handR * rings.v * sizeRing`; the real retained `rings.v` is `[.008116865238194005,.0016444543150370408,.021711326452631376]` in handR coordinates.
- Own pocket: `R_chest * (own - f*madePocket) * sizePocket`. The measured chest-local delta is `[-.06420814405786707,.0021673374099971804,-.01751935328626504]` m. This is the actual own-shirt endpoint adaptation, not the ring/socket term.

| Fixed sample | Hook add norm, mm | Ring add norm, mm | Own-pocket add norm, mm | Total vector norm, mm |
|---|---:|---:|---:|---:|
| Start play116 / actual1.9333333333333313 | 1.807115 | 8.428618 | .032476 | 8.189911 |
| Peak play128 / actual2.1333333333333306 | .980446 | 6.94e-15 | 13.104568 | 13.806589 |
| End play143 / actual2.3833333333333298 | 4.681987 | 0, branch skipped | 62.579109 | 66.566081 |

Norms do not add; the exact world vectors and original local vectors/quaternions are in every row of `report.json`. The retained ring raises the fixed-window guide share even though it is effectively gone at the peak: it has already moved the start anchor by **8.429 mm**. Own-pocket then moves the end by **62.579 mm**, shortening the guide chord from **206.466 to181.002 mm** and raising deviation from **105.548 to111.033 mm**. Neither statement depends on a hypothetical new solver.

## Unrounded boundaries and actual contacts

Do not round the size-ring tail to zero early. At play127/actual2.116666666666664 its add is **.046651 mm**. At play128/actual2.1333333333333306, size-ring is still strictly positive (`3.139849491518021e-16`), its branch executes, and the actual stored goal changes by `6.938893903907228e-18 m`. The first **exact** size-ring zero/skipped ring add is play129/actual**2.1499999999999972**. Main-L's separately sampled ring-near is already exactly zero at play128. These two sampling paths must remain distinct.

Throughout the narrow window, actual ring cue is zero, hookL is one, the can is really open, and the factory's real torn tab remains parented to handL. Inverting each saved physical hand matrix at the source's existing hook observation recovers one fixed local hook point; spread is only `1.90e-16 m`, and reconstructed existing hooks agree within `2.29e-16 m`. The real tab-ring marker stays on that hook within **1.26e-10 m**. The size-ring tail is therefore a retained socket compensation, not continuing ring contact with the can.

Pocket contact is absent through play133. The original terminal branch first runs at play134/actual**2.2333333333333303**, pocket cue `7.408518289480192e-6`, while size-pocket nearness is already `.500098526477805`. At the inherited endpoint play143, cue is `.8332907390738876`; the observed hook-to-own-pocket gap falls from **18.723950 to3.147507 mm**. At play146/actual2.4333333333333296, cue is one and the final gap is **.147651 mm**; at play147 it is **.106883 mm**. These are actual saved marker distances, not a mesh-clearance or grasp-quality verdict and not a claim of mathematically exact contact.

The normal lifecycle remains intact: tab tears at play100, is still in handL at play150/independent nominal2.499999999999996, and is naturally removed at play151/nominal2.5166666666666626. The public adapter disposes the empty can at play605; move clears at606; the can remains detached through720 (116 disposed frames including605). Outside the observer window these times are independent repeated-dt/public-state bookkeeping, not direct private-clock samples.

Use **contacts-r2.json**. The retained first `contacts.json` also calculated an inappropriate affine-distance expectation for a quaternion-blended solver. Those reference fields are removed in r2 and are not used as evidence of solver error; the actual marker distances were unaffected.

The new evidence supports preserving the real hook/ring/pocket endpoints while addressing the authored hand-middle flight and its late endpoint adaptation in a later, separately reviewed change. It does not support deleting physical pocket alignment, weakening an audit, changing a global solver, or selecting an unmeasured replacement curve here.
