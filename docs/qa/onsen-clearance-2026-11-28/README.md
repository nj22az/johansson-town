# Onsen massage-chair clearance — 28 November 2026

**Fixed locally; unpublished.** Sverker in clothes previously escaped the old v1 clearance at chair-local `[0.110, 0.626, 0.091]`. Studio now generates v5 clearance from the current residents, and the strict World suite passes. No generated bounds, check tolerances or assertions were relaxed.

The actual Studio tool measured **161 bodies / 14,117,406 posed vertices** into **59 five-centimetre bands**, with its original five-millimetre spare. Every legacy recipe is retained and all canonical residents are added. The before/after SHA256 manifests match; [measurement-inputs.json](measurement-inputs.json) records their exact inputs.

Sverker asleep in his jacket sets the widest elbow reservation. The authored model now uses narrower vinyl arm pads and an outer-set, narrower coin housing. The chair’s seat, colliders, footprint and **all seven existing World point anchors** remain unchanged. Studio’s newer box-shaped roller-track source anchor was restored to World’s existing point `[0, 0.76, -0.125]` before the final export.

All **12 Studio checks pass**: card, purpose, brands, id, build, roles, floor, size, budget, collider, seats and room. The export uses **6,574/7,000 triangles, 6/6 materials and 13 draw calls**. An independent stricter check also passes every reservation with a clearance tolerance of one micrometre; the official rules are unchanged. An inclusive zero-tolerance check sees only exact seat-front boundary contact, with no penetration depth.

The actual exported hero and [six-panel clearance sheet](onsen-clearance-sheet.png) were inspected by the repairing agent; root also inspected the sheet. Sitters clear the chair, and controls and price labels remain readable. Every copied asset file is byte-identical to the official Studio export.

The existing `catalog`, `onsen-seats`, `onsen-chair`, `onsen-props`, `onsen-electrics` and `onsen-massage-coin` test files all pass. The strict seat suite retains every prior case, adds canonical cast members and explicitly checks Sverker asleep in clothes. Exact commands, durations, all check results and source hashes are in [proof.json](proof.json); the two test logs are beside it. Root owns the full guard and publication.

Reproduction uses `nj22az/jojo` at `/workspace/jojo/town-studio`: `modeller/tools/keep-clear.mjs`, authored `assets/massage-chair/asset.json` and `model.js`. Run the measurement command, Studio checked export, its local catalogue copier, then Town’s `node tools/catalog/build-catalog.mjs`, as recorded in `proof.json`. The CLI’s older browser runner stalled here; a diagnostic wrapper ran the same official `modeller/headless.html` page with browser error reporting. It did not replace Studio’s model/check/export logic.

Studio’s three source files and three generated exports remain uncommitted in `/workspace/jojo`. The [authored-source patch](studio-source.patch) is preserved here against Studio base `3ebaaa664c4b74ec2dabb35bb9cce0b5f1f6a8d6`; apply it before repeating the generator. No remote push occurred.
