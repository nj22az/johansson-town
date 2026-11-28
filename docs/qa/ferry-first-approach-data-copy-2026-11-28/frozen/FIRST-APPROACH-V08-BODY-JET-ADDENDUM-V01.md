# Body-action endpoint jet: exact recipe and floating-point policy

This source-only addendum preserves proposal `FIRST-APPROACH-V08-BODY-ACTION-PROPOSAL-V01.md` SHA256 `c52a94c7b817a4f16645b0e35ce647941fd4cc408692735df75c9a74cac908ff` unchanged. No implementation, import, forecast or trial has been performed. It defines the proposed consume splice; it does not grant C2 or physical acceptance.

## Endpoint derivatives come from the retained clock, not row differences

The archived clock's continuous distance definition already exists at `surface-first-approach-clock-v08-runtime.mjs:23`. For the entry interval, with its existing tau=.35 and fixed peakV:

```
u=t/tau
d(t)=peakV*tau*(2.5u^4-3u^5+u^6)
d'(t)=peakV*(10u^3-15u^4+6u^5)
d''(t)=(peakV/tau)*(30u^2-60u^3+30u^4)
```

Hence d(0)=d'(0)=d''(0)=0 exactly as analytic endpoint conditions. The retained route is straight and flat, so baseY is constant. In a right neighborhood of0 the speed is below the positive nominal cadence ceiling. Therefore phi(t)=phi0+pi*d(t)/D there, and phi'(0)=phi''(0)=0. This uses the existing capped phase rule's local branch, not a new phase clock.

The existing periodic cubic body-height reconstruction is C2 (`surface-gait-plan-fixed-v05b-runtime.mjs:45–50`), so by the chain rule both derivatives of hipHeight(phi(t)) at0 are zero. The genuine original R contact is held fixed on the real flat shore throughout entry, and the admitted L path cannot pass below it. The exact geometric final support projection is therefore the constant0, with zero first/second derivatives. Thus the **nominal central-body right jet is h0'(0)=0 and h0''(0)=0**. No finite difference of h0 or arbitrary interpolation of discrete height rows is used.

This analytic derivation is only an endpoint-jet recipe. All future execution/admission phases remain the original accumulated discrete clock rows. Do not substitute phi0+pi*d(t)/D for those stored phases or resample the clock. All future native/private/filter evaluations remain at their frozen actual tick/time inputs. No claim that a new continuous interpolant reproduces every floating-point row is made.

## Value and actual-history residual

At consume, read the already-recorded actual ticks40/41/42, without another native or geometry update. Set y0=actual hipY at42, yMinus1=at41, yMinus2=at40 and dt=1/60. Define the measured backward jet:

```
v0=(3*y0-4*yMinus1+yMinus2)/(2*dt)
a0=(y0-2*yMinus1+yMinus2)/(dt*dt)
```

These are declared finite-history derivative estimates from actual observations. They are not evidence about unknown derivatives before the cold fixture or exact derivatives of a continuously observed original motion.

Compute the nominal entry **value** in the same order proposed for the real body solver: `ordinaryNativeHipY + wanted + plannedSupportY`, with wanted from the existing plan/native subtraction and the recorded raw-foot support projection. Require the wanted/min-loaded branch condition separately. Record that value, its algebraically simplified `baseY+hipHeight(phi0)-P` counterpart and their difference; do not use algebraic cancellation to hide floating-point residue. Let e0=y0−computedNominalEntryY. The nominal derivative references are the analytically established zeros above, so the residual's initial jet is(e0,v0,a0).

On the fixed interval H=K*dt, s=t/H, use exactly this scalar quintic Hermite residual:

```
e(t)=e0*(1-10s^3+15s^4-6s^5)
    +H*v0*(s-6s^3+8s^4-3s^5)
    +(H*H*a0/2)*(s^2-3s^3+3s^4-s^5)
```

AfterH, e=0. This matches the measured initial value/velocity/acceleration and has all three residual endpoint quantities zero atH. The extra `-A*B(t)` channel has a zero jet at entry too. The body spline therefore starts from the actual ready packet, rather than an invented stationary/native hip or a recaptured shoe.

## Tiny floating-point residuals remain evidence

- Do not zero e0, v0 or a0 based on magnitude. A tiny nonzero measured quantity enters this fixed residual as recorded.
- The analytic zero derivatives follow the route polynomial and real held support. Do not estimate them from changing floating-point `min` witnesses or divide tiny `supportY` differences by dt.
- Keep each row's actually computed raw gap, supportY, wanted, limit and final body value, including roundoff. The ideal support projection0 is used only for the analytic derivative argument. Its floating-point evaluation is not overwritten or silently snapped to0.
- Apply the identical explicit e/A/B offset before both forecast and actual support-solver min expressions. Retain the original actual body/joint/contact/native conformance guards against the computed rows. If tiny arithmetic residue violates an existing guard, preserve that refusal; this proposal introduces no residual allowance.
- The splice's analytic endpoint condition is distinct from full discrete action admission, skin/visual acceptance and cold-entry C2. Every original full-row guard and actual-history check remains mandatory.

For the amplitude root, select the single least representable member of the common interval, using only directed rounding of its computed lower endpoint where necessary. Recheck all original geometry, both reach roots, min-branch conditions and the unchanged authoring budget. If the candidate fails because of cancellation or a boundary mismatch, refuse the family. **There is no automatic nextUp increment loop, amplitude scan or tolerance widening.**
