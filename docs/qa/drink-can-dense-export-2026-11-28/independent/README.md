# Dense export: saved even-row verify discrepancy

This is a saved-JSON diagnosis only. The native process is not rerun, the original postchecker is not rerun or imported, and its failed receipt remains unchanged. The independent script uses the standard JSON decoder's numeric-token hooks and compares the old394 rows to every even row of the new787 rows.

All **954 differing numeric leaves** are in **318 `ringAt` rows**, beginning old row76 / new row152 at2.53333 seconds. The first and largest row difference is:

- Old: `[0.12489, 0.93278, 0.13661]` metres.
- New even row: `[0.12442, 0.93433, 0.13753]` metres.
- Exact decimal delta: `[-0.00047, 0.00155, 0.00092]` metres; vector magnitude **1.8627399174334083 mm**.

There are **zero signed-zero-only differences** and **zero formatting-only differences**. Every even row of `times`, `lipWeight`, `ringWeight`, `rim`, `lip`, `canUp`, `hook`, `pocket`, and both wrist Euler arrays has identical original numeric lexemes. Root keys and all nonnumeric values match.

Inputs are old verify **cca730…**, dense verify **6b854d15…** and failed postcheck **7f0aea72…**. All input bytes remain stable. The original receipt records that the exact motion266 projection passed and exact verificationcca projection failed; this diagnosis does not change either outcome or waive that failure. `receipt.json` retains every differing leaf, exact decimal deltas and IEEE754 bytes. No source edit, new sample, test, native run or repair was performed.
