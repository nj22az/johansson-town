# Proposed source-only correction: one admitted anticipatory body action

Status: proposal only. No implementation, Town change, import, forecast, trial or acceptance is authorized by this document. ONE v08, its42-row preparation pass and initial admission failure stay immutable. The1.780779845mm single-row necessary drop is context only, not a chosen amplitude.

Keep the actual ready contacts/materials and last three actual body/joint/native rows, both raw L/R foot curves, goal placements, support roles, D/P, retained route,97 travel ticks, K36 support transfer, N97 arrival, public self-distance phase and42 stopped ticks. The candidate changes only a declared vertical body channel, planned before consume and used identically by forecast and execution. It does not move either contact, project a target, adjust the raw arc/peak, slow the clock or change a guard.

## Fixed curve and actual-history splice

Let t=0 be the real consume boundary after42 actual preparation updates. Define Kdt=.600s, Ndt=97/60s and T=139/60s from the existing clock. With Q(u)=10u³−15u⁴+6u⁵ on[0,1], fix a C2 envelope:

```
B(t) = Q(t/(Kdt))                    0 <= t <= Kdt
       1                            Kdt <= t <= Ndt
       1-Q((t-Ndt)/((T-Ndt)))        Ndt <= t <= T
```

This is one deliberate lowering before the real R-free transfer, a held posture during that flight, and a return while both earned contacts are held. Knots come only from the frozen support/arrival clock. There is no peak-time scan or new contact event. Whether this family is feasible remains unproved.

Let h0(t)=baseY(t)+plan.hipHeight(phase(t))−P+s(t), where s is the unchanged planned final sole projection, independent of body height because raw feet are fixed. Use the real ready three-row central hip history to define p0, v0=(3y0−4y−1+y−2)/(2dt), a0=(y0−2y−1+y−2)/dt². Preserve these as measured backward-difference history, not proof of unknown pre-cold-entry derivatives. Form one fixed scalar quintic Hermite residual e(t) on[0,Kdt] whose initial position/velocity/acceleration equal the differences between this actual history and h0's endpoint jet, and whose value/first/second derivatives are all zero atKdt; e=0 thereafter. No native update is added or replayed in place of a real tick.

The single proposed central body curve is **h(t)=h0(t)+e(t)−A B(t)**. Its extra channel has zero entry/exit value and derivatives; the independently recorded e establishes the actual consume splice. Its complete actual/forecast sampled body and joint histories still require all original guards; the analytic C2 envelope alone grants no C2 or calm-motion acceptance. If the existing body profile has a derivative defect, or the actual-history splice cannot be represented within the declared finite budget, refuse this family.

## Deterministic whole-row amplitude fit

Compute the entire already-declared native/raw horizon, without early truncation of the diagnostic record. For each real foot and every tick, including landed/held feet and stopped tail, retain its raw ankle and actual native hip offset/lengths. Let w be the existing wanted pelvis, l the original loaded-foot limit, v=ordinaryHipY+w+e−rawAnkleY, r²=horizontal hip/ankle distance squared, and R the unchanged15° reserve length.

The existing nominal body expression is piecewise `min(w+e−A B,l)`. The proposed family deliberately admits only its wanted branch. For B>0 it therefore also requires `A >= (w+e−l)/B`; for B=0 require w+e<=l already. Thus a loaded-support clamp cannot silently create the proposed body curve. After selection, require the original arithmetic min to equal the admitted wanted branch on every row; otherwise reject rather than project the body later.

For each B>0 row, reject if r²>R². The outer reach sphere gives **both** roots:

```
(v-sqrt(R²-r²))/B <= A <= (v+sqrt(R²-r²))/B
```

Intersect the hips-above-ankle branch with the unchanged numeric solver inner-distance condition too: when r²<dmin², also require v−A B >= sqrt(dmin²−r²), where dmin=|thigh−shin|+1e−5; otherwise require the declared nonnegative vertical branch. Check d<=thigh+shin−1e−5 directly as well. For B=0 all unmodified constraints must already hold; no amplitude can repair that row. No roots, invalid support/geometry, or disjoint intervals cause an explicit pre-consume refusal.

Intersect all row/side intervals with A>=0 and the **existing planner authoring budget**, not a new anatomy bound. That budget is `Pmax=P40+(L15−L40)` from `surface-gait-plan-fixed-v05b-runtime.mjs:54–56`; require the effective posture P+A B−e<=Pmax at every row, not just P+A<=Pmax while ignoring the splice. P40 and lengths are the existing measured bone-derived authoring choices. Do not enlarge the budget to make this case pass.

Choose the least representable A in the common interval. Use directed upward rounding only when needed to enter the lower bound, then require it still lies below every upper/budget bound. Re-evaluate **all original squared geometry, actual lengths and unchanged min/solver/reserve predicates** using the final floating-point arithmetic. If cancellation or rounding still violates a15° constraint, conservatively reject; do not widen its length, add a reach epsilon or clamp. This is a finite constraint intersection, not an amplitude/time scan. It may yield no acceptable candidate.

## Mandatory full admission and narrow source seam

With that one A frozen, solve the entire two-leg schedule from the actual ready joint/body histories. Require unchanged .12/.30 joint deltas, original body velocity-step guard, exact lengths/forward-knee checks, finite actual solids, loaded material/frame invariance, zero fitted/target/reach/numeric correction and terminal contact/held-tail rules. Require full raw/solved/native/audit records even on first failure. A feasible radial interval is necessary only; if these full guards fail, reject this body family without another parameter search.

In a NEW external revision only, add this small fit after existing goal/flight construction and before verifyRows in `surface-first-approach-v08-runtime.mjs:86–87`. Coupled:60 consumes the frozen e/A/B body offset. The actual owned branch at `surface-foot-material-first-approach-v08-runtime.mjs:311` uses that exact stored body offset before its existing min and checks that the admitted wanted branch remains active. Ordinary/unowned behavior stays unchanged. No new generic action/planner framework is needed.

Retain the existing consume ordering: complete admission first, then install actual contacts/full history/action, then acknowledgment. Until success the preparer keeps both real contacts and callback. AtK, confirm the three actual held-R rows and exact native/root schedule; reverify only the already-frozen remaining foot/body action with the same A, e, B and controls. AtN promote actual R landing once and reverify the existing stopped tail from actual contacts/history, again without a new amplitude/splice. A mismatch refuses/holds the declared owner and records the failure; it must not fall through to ordinary gait or recapture a predicted contact.

Before any moving proof, review and pin a bounded pure whole-horizon admission/conformance diagnostic for this exact family. It must disclose the fitted interval, active constraints, amplitude/budget, every raw body/foot row and any first full-guard failure. Only a separately reviewed execution could show whether it is physically feasible. Turns, other bodies/ports, manual speeds, moving support and the real Town fixed-tick bridge remain separate.
