# Body action: side-specific hips, both authoring bounds and clock-derived knots

Source-only correction/addendum; no implementation, import, forecast or trial. It preserves the base proposal SHA256 `c52a94c7b817a4f16645b0e35ce647941fd4cc408692735df75c9a74cac908ff` and endpoint-jet addendum SHA256 `ff7dfb9eeb5edd8ad2b2ac0b168e2985ffc3cb34fb1c9763a2e7beefb5408cea` unchanged. These explicit constraints take precedence over any ambiguity in the earlier shorthand.

**Clock knots are data, not literals.** Set `K=clock.firstLanding`, `N=clock.count`, `M=clock.totalTicks`, `dt=clock.dt`, with entry0, H=K*dt, J=N*dt and T=M*dt. The envelope is Q(t/H), then1 on[H,J], then1−Q((t−J)/(T−J)). Require0<K<N<M and the already-declared fixed dt/route/tail contract. The values36/97/139 and.600s are facts of the failed frozen take only. Recompute no clock or phase to make the body fit.

**Every radial constraint uses that side's actual forecast hip.** At row i and side s:

```
nCenterY = natives[i].hipCenter.y
nSideY   = natives[i].feet[s].thigh.position.y
w_i      = plan.hipHeight(clock.rows[i].phase)
           -(nCenterY-clock.rows[i].base.y)-P
v_is     = nSideY+w_i+e_i-rawAnkle_is.y
r_is^2   = (nSideX-rawAnkleX)^2+(nSideZ-rawAnkleZ)^2
```

Use nSideY, never nCenterY, for v_is and both radial roots. The center determines the desired shared pelvis displacement only; it cannot replace either hip's sway/tilt offset. Row42 of the failed take has R about3.088647mm below the center and L about3.088647mm above it. The two per-side lengths, inner solver range,15° reserve and loaded-limit equations likewise use that side's actual native thigh/knee/ankle geometry. The final common support translation does not alter those hip-to-ankle lengths; retain its separately computed contribution in world-position/body conformance.

**Keep both existing authoring bounds.** For every row, require:

```
P40 <= P_eff(i) = P+A*B_i-e_i <= Pmax
Pmax = P40+(L15-L40)
```

This preserves the lower as well as upper prototype posture domain already enforced at planner line98. For B_i>0 intersect the amplitude interval with both `(P40-P+e_i)/B_i <= A` and `A <= (Pmax-P+e_i)/B_i`. For B_i=0 independently require P40<=P−e_i<=Pmax; do not divide by zero or exempt entry/tail. This remains an authoring budget, not an anatomical acceptance bound. The envelope fit also retains A>=0 and every side/row radial, inner-solver and wanted/min-loaded condition from the base proposal. Any empty intersection refuses the family.

**Endpoint jets and numerical policy remain explicit.** Use the archived distanceAt entry polynomial and flat retained route to derive the right endpoint phase/base derivatives, not finite differences of h0 or a new continuous phase evaluator. Use the actual three-row ready hip history only for its declared measured backward jet and the fixed Hermite residual. Keep every tiny measured residual and every raw computed supportY in the proposed forecast/actual conformance; analytic geometric support projection0 is not a command to overwrite floating-point values. The native/side hip histories are still replayed and tested exactly. Unknown cold-entry derivatives, or a final computed support/min effect not established by the complete conformance proof, remain unproved rather than inferred from the analytic C2 envelope.

The least representable common amplitude receives one strict full arithmetic recheck only. Conservative rejection on a numeric boundary is allowed. No automatic nextUp loop, alternate amplitude, cap expansion, threshold change, timing scan or moving retry is part of this proposal. All source remains unapplied.
