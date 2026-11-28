# Independent saved canonical elbow check

No replay, product import, test, audit generation, source change, tuning or repair proposal was performed. The two analysis scripts only read retained JSON/raw Float64 bytes and the original audit source.

`q-byte-verification.json` first proves all **672 quaternion component bytes** for sealed Johansson and Sverker, shoulderR/elbowR/handR, at canonical record indices **62–89**. Each observed can-return quaternion was packed as IEEE754 Float64 and compared to the original base64-decoded recording bytes. Negative-zero tags decode as negative zero; none occur in these selected components. The 10,273-gate neutrality receipt and all input hashes were checked. No mismatch occurred.

Only after that gate, `ease-receipt.json` independently reproduces the original audit's qMul/conjugate qInv/qLog, angular velocity, full-clip peak/rest, moving-runs and checkEase formulas. Quaternions are not normalized. Both bodies' complete rounded structured ease payloads match the original official output exactly. Python libm and JS/V8 may differ at final unrounded bits; raw quaternion bit identity is a separate stronger gate, not inferred from the derived numbers.

Johansson's failing elbow stroke is record **64–77**, audit labels **0.566667–0.783333 s**, actual repeated-add raw clocks approximately **0.583333–0.800000 s**. Its start ratio is **0.0097973179229306**, end ratio **0.5937523829407513**, stroke peak **1.7849040384469614 rad/s**, and full-clip rest **0.5143113337714958 rad/s**. At index78, raw **0.8166666666666675 s** (audit0.8), elbow vector-velocity change is **0.884806483215901 rad/s**, ratio **0.49571655627255345**: the end criterion fails while this step remains below0.5.

Sverker has the same record-index stroke, end ratio **0.45433724761936184**. At record **78**, raw **0.8166666666666675 s** (audit0.8), elbow vector-velocity change is **1.0158030332116117 rad/s** against stroke peak **1.914399231876384 rad/s**: ratio **0.5306119101479058**, over the existing0.5 limit. Its full-clip rest is **0.4995470826253643 rad/s**.

The receipt retains all window rows and endpoint stencils, exact raw/canonical clocks, original payloads, reference-peak/allow arrays' selected values and the precise source-formula excerpt. It preserves source checkEase's distinction between a reported worst step and whether the corresponding permitted short-run threshold is exceeded. These are canonical direct-animator recordings, not genuine resident/player adapter evidence. All pinned inputs remained unchanged before/after the calculations.
