# Saved-comparison producer provenance

The comparison was produced once by inline Python in toolchunk78440b. It read only the saved V10 report/log/integrity and subtracted retained quantities; no model, FK, forecast or replay was imported/evaluated. There was no standalone producer file at that execution.

`produce-first-approach-v10-k36-saved-comparison.py` now retains the exact Python body of that inline producer. It has not been executed as a standalone file. Its existing-output assertion intentionally refuses overwriting the immutable comparison. A reproduction must choose a fresh destination explicitly; do not treat retaining this source as a second execution.

Produced artifact: `first-approach-v10-k36-saved-comparison.json`, SHA256 `50a454bd216bb579ce7298bbe4e2dd6f18e57dee22bc18d3dfed09ef1bf98e02`. Input hashes are recorded inside that artifact. The sole inline tool output recorded that same path/hash, savedOnlytrue and distanceExcessM7.950307079340746e-13.
