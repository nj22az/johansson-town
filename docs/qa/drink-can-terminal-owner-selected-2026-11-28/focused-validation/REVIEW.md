# Terminal-bias candidate: measured improvement with one new criterion

Candidate runtime `7936aa29…5f308` retains selected generator `1f440` and
native motion `ed4f`. It has not been promoted. The four unchanged commands
closed normally in the fresh isolated Office/Town layout:

| Command | Session | Result |
|---|---:|---|
| drink-can | 35086 | 9/9, 187.39 s |
| drink-handoff | 67232 | 11/11, 25.39 s |
| drink-grip | 88923 | 4/4, 59.90 s |
| official DrinkCan,DrinkCanOpened | 73549 | Report generated; still failing |

Every closure verifies all 1,022 candidate source/verify files, 168 dependency
files, unchanged tests/recorder/baseline, closed selected outputs, actual actor
snapshots and protected live source. The closed selected control was reused.
All 24 independent ownership pairs/strict actual-source contacts pass. Handoff
wrist excess rises **.038773839544 → .039573524678 rad**, under the unchanged
.05 bound. The other raw handoff maxima are unchanged, including
.056945976789 rad angular step change under the existing .06 bound. No
head-rest or anatomical limit changed.

The official result is **42 statuses, eight → seven FAIL tuples, zero new
tuples**. Sverker's opened ease changes FAIL → PASS. The fixed 1,009-tuple
baseline remains untouched; this two-move scope is now **+3/−6**, compared with
selected control's +3/−5. This is not full-audit acceptance.

All failure criteria, rather than only tuple statuses, are compared:

| Action/body | Removed criterion | New or retained criterion |
|---|---|---|
| Sealed Johansson | handR step .651/by .69 at 6.633 | early elbow end .653 retained |
| Opened Johansson | handR step .666/by .71 at 3.433 | **NEW handR step .500/by .40 at 3.967** |
| Sealed Sverker | handR step .730/by .74 at 4.483 | early elbow end .524 and step .682 retained |
| Opened Sverker | handR step .730/by .74 at 1.283 | none; ease now passes |
| Sealed Vy | none | left-pocket arc .623 retained exactly |
| Opened all three | none | inherited overlap gaps retained exactly |

Numbers in this table have the official payload's printed precision. The
new .500 is a reported failure despite rounding; no epsilon or relaxed bound
is applied. The exact unrounded official ratio and containing stroke bounds
are not serialized. It is a different criterion from the repaired first-pull
impulse. Johansson opened ease is **not fixed**.

The source recorder labels its first post-play sample zero while that sample
has already advanced the gesture by 1/60 s. Reported 3.967 is frame 238/60;
its normal raw clip clock is approximately **7.183333 s**, not simply
3.967 + 3.2. The saved actual actor slice includes both 7.166667 and 7.183333.
It remains separate from the official phase-zero recorder:

| Actual actor quantity at raw 7.183333 | Control | Candidate |
|---|---:|---:|
| handR velocity-vector change, rad/s | .384625673 | .399870800 |
| same 18-frame stroke peak, rad/s | .799817544 | .799817544 |
| actual saved ratio | .480891768 | .499952523 |

That actual stroke spans raw **7.083333–7.366667** and the candidate approaches
.5 from below. These actual-actor ratios are not relabelled as unrounded
official measurements. The official failure remains blocking.

All continuous numeric changes in all 42 full payloads are retained in
`report.json`: 21 common numeric fields change across nine rows. Relevant
tradeoffs include Sverker opened edge .358 → .380 (still passes), Vy ease
edges/steps improving slightly, and twins at-zero changes of ±.001. Every arc,
anticipation, overlap, squash and volume payload is unchanged. No stroke-list
or segment-count changes occur in this runtime comparison. The full action
and body records remain in the original official reports.

The independent genuine actor A/B passes all 110,498 gates. Its first-pull
hand changes at raw 6.633/6.65 improve .594992/.702055 → .013274/.195607 rad/s;
173 full-contact poses are bit-identical through actual history. Whole-clip
hand/elbow maxima are unchanged, while selected-release raw 8.55 hand change
slightly worsens .461890 → .469721 rad/s. Those scopes are retained separately
in `/tmp/can-terminal-bias-owner-r1/offline-comparison/REVIEW.md`.

Evidence:

- `report.json`: exact reused-control/new-candidate pins, all 42 complete check
  payload pairs, discrete criterion changes and all common numeric changes.
- `new-hand-step-saved-actor-history.json`: exact saved actual rows, all joint
  velocities, cues, physical points and anatomy around the new criterion.
- `actual-local-stroke.json`: actual saved-array stroke context and explicit
  official/actor precision distinction.
- `../logs/`: exact commands, actual sessions, exit codes, test outputs and
  post-run source/dependency/protected identity checks.

The root selected `7936` as incremental terminal-owner work on `1f440/ed4f`
after reading these complete results. Historical closure files retain their
original pending-selection status. This selection is not broad acceptance:
no full principles, guard, rendered motion review, baseline update or live
promotion is claimed.
