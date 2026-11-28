# Retained superseded contact reference fields

`contacts-r1.json.gz` and `contacts-analysis-r1.py` are exact copies of the first saved-data contact addendum. Its **actual reconstructed hook/tab-ring/pocket positions and distances remain valid**. Its extra `linearRemainingDistanceExpected`, `terminalDistanceMinusLinearExpected` and `terminalWeightedDistanceResidualMax` fields imposed an inappropriate affine-distance expectation on a quaternion-blended point solve. They are not evidence of a solver error and are not used for acceptance or a repair.

Use `../analysis/contacts-r2.json` and `contacts-analysis-r2.py`, which remove those reference fields and retain the same actual marker geometry. No original evidence was overwritten.
