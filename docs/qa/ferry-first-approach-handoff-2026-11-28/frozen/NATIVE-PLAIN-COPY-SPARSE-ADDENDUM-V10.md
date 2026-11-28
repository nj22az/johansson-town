# V10 plain-copy domain correction

The proposal451ef8b0 remains unchanged. Native snapshots use dense arrays, but the accepted whole admission audit includes `initialWholePrediction=a.rows.map(...)` where index0 is a hole. The new plain copier must preserve that array's length and absent property0, and must preserve explicit undefined as a different own data property. It must neither fill the hole with null/undefined nor reject the existing audit.

The v10 implementation will inspect own property descriptors without reading accessor values. Standard Object/Array prototypes only; reject getters/setters, symbols/functions/bigints/class instances and custom prototypes rather than invoking/coercing them. Arrays copy their existing own index data descriptors into a new array of the same length, leaving holes absent. Objects copy their own string-keyed data values. Number primitives are returned unchanged, including−0. Dedicated matrices/quaternions/material/owner paths are not redirected through this copier.

Both local prep/approach JSON clone helpers and the two accepted harness audit/entry roundtrips change to this plain copier. Arithmetic, sparse source arrays, all equality guards, route/filter/phase/curve/body e/A/B calculations, budgets, compaction/barriers and actual contact ownership stay unchanged. Passive zero-bit witnesses read existing stored native data only; no new native getter, FK, update, forecast or sampler call is introduced.

All v09 source/checkpoints/434-input receipt/results are preserved. Source implementation and node --check parsing are authorized; copier tests, module import, forecasts and physical retries remain unrun pending the new source review.
