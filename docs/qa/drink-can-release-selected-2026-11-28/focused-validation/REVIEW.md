# CANKEYS1f440 focused validation — read-only comparison

`official-audit-comparison.json` retains every one of the42 body/check payloads,
metadata, log/status files and source/baseline hashes. Extraction exited0 with
sourceStable=true. The old0dd control audit SHA84a8d2a6…eef7ccc and its original
9/11/4 test logs were REUSED, not rerun. No earlier comparison was overwritten.

The three new candidate suites pass unchanged: drink-can9/9, handoff11/11,
drink-grip4/4; no skipped/cancelled/todo cases. All official/test argv/cwd/exit
records are retained, including the old control's missing first test cwd field.
Full principles/game/visual validation remains unexecuted here.

## Reported release failure clears, while tuple failures remain

All42 statuses are unchanged: eight FAIL tuples, no added or removed candidate-
versus-control FAIL tuple. Nevertheless, Johansson's specific release-start
failure disappears from each unchanged ease report:

|Move|Control failing criteria|Candidate failing criteria|
|---|---|---|
|DrinkCan|3: early elbow end; release hand start.523 at8.533–8.717s; hand step6.633s|2: early elbow end and6.633s hand step remain|
|DrinkCanOpened|2: release hand start.574 at5.333–5.55s; hand step3.433s|1:3.433s hand step remains|

The opened clock starts at raw3.2s, so these refer to the same release. The
candidate's opened worstEdge.377 now refers to elbowR, not a newly reported
handR start ratio. Do not substitute it for the missing old hand criterion.
The audit's reported release criterion improves; this is not by itself a full
physical-motion, real-actor or visual signoff.

Unchanged Johansson failures are sealed elbow end ratio.653 at.783s, hand step
.651 at6.633s, and opened hand step.666 at3.433s. Sverker's failures remain
unchanged. Vy sealed left-hand pocket arc remains.623 and FAIL.

## Fixed baseline is unchanged and still blocks

Both reports have these three additions against the original47fd…8bef96 fixed
baseline: DrinkCan/Vy/arcs, DrinkCan/Johansson/ease, and
DrinkCanOpened/Johansson/ease. Both retain five inherited fixed failures:
Sverker ease in each move, and opened overlap onVy/Johansson/Sverker.

Both clear the same five scoped fixed tuples to actual PASS: Vy ease in each
move and sealed overlap on all three bodies. Thus the two-move scope remains
+3/−5 against fixed, with no baseline rewrite or full1,009-tuple audit implied.

## Tradeoffs and changing spatial strokes

Vy ease remains PASS, but sealed worstEdge/worstStep rise
.466/.465→.483/.477, and opened.482/.463→.488/.473. The new worst steps occur
in the release (sealed8.733s, opened5.533s). No new failure criterion is reported.

The release spatial arcs change without a new arc FAIL. Sealed Johansson's
8.467–8.85s arc decreases.165→.127; Sverker.167→.129. Opened Johansson and
Sverker change from five spatial strokes to four: release and lowering connect
into a last5.233–6.617s stroke, arc ratios.432/.438 respectively, still inside
the existing.1–.5 band. Vy keeps five strokes and its release arc decreases
.174→.138. The changed segmentation is retained, not represented as exact
preservation of the old stroke boundary.

The handoff's exact shared angularStepChange rises
.05608910462219844→.05694597678857519rad, under the unchanged.06 bound. Other
exact observed maxima match: wristStep.02744227448031495m,
jointTurn.2283298164166466rad, wristExcess.03877383954395763rad,
headTranslation0 and clavicleStep0. Printed named diagnostics also match,
including whole keyed wrist27.406mm and interrupted/restarted wrist29.488mm.
Printed0.000mm contacts are rounded strings, not literal-zero proof. Full24
ownership pairs/strict source contacts and8 finger/ring pairs remain exercised.

The native report separately records an added same-frame pole-history sample:
new rounded8.7 and regular8.700000000000001 both map to nativeframe262. This
candidate therefore includes its target-path change AND that history/smoothing
effect. No deduplication or separate attribution was tested.

Original thresholds, exclusions, baseline, official recorder/caller order,
runtime solver and live outputs remain unchanged by this analysis. Remaining
fixed-baseline additions still require repair. No full-suite or promotion
conclusion follows from the focused passes and repaired release criterion.
