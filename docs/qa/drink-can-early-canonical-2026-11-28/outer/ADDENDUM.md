# Outer integrity closure — source prepared, UNRUN

The original canonical package, six-file seal1566818a and all1,420 guard inputs remain immutable. This procedural addition addresses the original harness/comparator failure paths: their internal after-check is not guaranteed after an exception. It changes none of those frozen files and does not authorize a source variant.

Root runs this separate read-only verifier **before and immediately after each control, observer and saved comparator command, regardless of that command’s exit**:

```sh
python /tmp/can-reference-early-integrity-r1/root-verify-inputs.py <UNIQUE_RECEIPT_LABEL>
```

Use fresh labels such as `before-control`, `after-control`, `before-observe`, `after-observe`, `before-comparison`, `after-comparison`. Each invocation preserves a fresh receipt. A bad/reused label produces a separate fresh failure receipt rather than replacing evidence. Missing, malformed or changed pinned input and unexpected exceptions are retained in a receipt with exit1. When a pinned inventory itself is invalid, unavailable checks are explicitly failures; altered expected hashes are not trusted.

The verifier hashes the original seal and six exact members, all1,420 original guard records, the manifest’s explicit1,022 active-source records and195 original/two copied module graphs, closed report037cb and fixed baseline47fd. It also records the actual Town/node_modules literal link and strict resolved target, requiring the existing private contact-isolate dependency directory, and hashes its original manifest408938 and168 private files. It reads files/JSON only and launches/imports no Node, Blender, Town module, solver, test, model or renderer.

Root owns process logs and the external sequence. There is **no next take unless the prior command exits0 and its outer after-verifier passes**. On failure, run the outer after-verifier anyway, retain both outcomes, stop without retry or causal reading. The existing full-record/all42-payload neutrality gate remains mandatory. This text grants no execution by itself; root still reviews the new exact helper/seal before the first control.
