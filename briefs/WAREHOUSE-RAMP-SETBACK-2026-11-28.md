# Harbour Warehouse setback · 28 November 2026

The owner reported that the warehouse beside the ferry ramp was too close and should move. This is the Minato Harbour Warehouse, not Kitano's terminal or hangar. `docs/FERRY-AUDIT.md` records the earlier ramp/warehouse problem, but its old clearance figures are not the current H1 ferry's dimensions.

The complete building moves **1.6 m west and 0.4 m inland/north**, from (−13.6, −41.4) to **(−15.2, −41.0)**. Its 6.14 × 8.2 m shell, roof, shutter and person door retain their dimensions and relative positions. No quay extension, neighbouring building relocation or further shortening is involved.

`src/world/warehouse-layout.js` is the authored placement source. The shell, footing, collider, street door, entrance label, interaction marker, landmark/exit approach, shutter, J-Coffee wall banner, lamp and light pool follow it. Kōji's daily warehouse destination and Sakura Trading's loading point use the same authored frontage point. The private warehouse interior and its entry/exit handling remain separate rooms.

Independent review of the live World caught two additional signs built by `okinawa/old-town.js`, outside `buildWarehouse`: the large 港倉庫 fascia and the fisheries co-op enamel plate. Both now read the same placement source and keep their original building-relative offsets, dimensions and facing. A full-World regression includes active `dressOldTown` so the base-harbour fixture cannot miss these signs again.

The original fascia also projected 0.51 m beyond the bare wall without visible support. Two steel cantilever brackets now carry it above the canopy, with plates on actual corrugation ribs and uprights touching the sign's rear face. The co-op plate has four mounting studs and keeps its rear face 10 mm clear of the rib tops. Actual rendered geometry rays check both fascia supports against the wall and panel, and the enamel studs against its panel.

The old collision envelope missed projecting corrugations/shutter ribs by 7–13 cm at the front and 2.5 cm on the end walls. It now covers those projections, with a separate solid for the closed person door's recess, jambs and handle. No existing boundary is reduced. The low footing and 10 cm door threshold are stepable; the shutter canopy at 3.8 m is overhead. A regression checks actual rendered wall/door vertices at standing height against these solids.

The moved footing occupies x [−18.4, −12.0], z [−45.265, −36.735]. Between warehouse and workshop, the existing wall envelopes leave 2.29 m; both circuits share the centreline x −19.455. The warehouse's actual north corrugation reaches z −36.87. Its north circuit and Sakura's south circuit share z −35.65, leaving 1.22 m to that metal and retaining the full existing 0.95 m collision test radius. No narrow-lane waiver is introduced.

The coastal circuit keeps its full 2.4 m width. It turns inland at x −21.6 before the warehouse and shares the same north return; its former diagonal would cut through the relocated shed. The route changes on existing ground and does not use the narrower warehouse/workshop gap.

The person-door approach is (−10.2, −38.25), the loading point is (−11.3, −41.0), and the shutter centre is z −42.6. Both approaches remain on the existing quay/yard ground and connect to Main Street.

## Verification

The focused warehouse regression builds the actual H1 ferry and actual concrete footing. It samples the entire leaf/flap raise/lower cycle in 1% increments at six harbour-motion times, including the rested pose on the landing. Clearance is measured against the actual moving ramp mesh's conservative world projection, rather than the historical nominal dimensions. It also checks the complete fixed landing envelope, doorway/label/light/banner placement, delivery consistency, actual wall collision coverage and shared circulation geometry.

The drawn ramp sweep reached west x −10.973 and north z −46.502. Its conservative projection stayed **1.609 m** clear of the actual concrete footing. The full rectangular envelope of the fixed landing stayed **1.102 m** clear (the actual north landing is narrower). These are current H1 measurements, not the old ferry's nominal reach.

Passed checks, run sequentially in the allocated CPU slot:

- `node tests/warehouse.test.mjs`: **7/7**, including the physical geometry, frontage, route-width, ramp-sweep and full-World old-town sign/mounting regressions. The final sign-fix pass completed in 3.86 seconds with no failures.
- `warehouse-port.test.mjs`, `higa-liquor-laundry.test.mjs`, `minato-walking-routes.test.mjs`: all passed in the selected serial run.
- `node --test --test-concurrency=1 tests/architect-masterplan.test.mjs tests/ground-standard.test.mjs`: **2/2 files passed**, after the coastal route correction. The first architecture run correctly caught the former coastal diagonal cutting the relocated shed; its widths and checks were retained.

The lead completed the reserved static browser review: matching live/local desktop overviews, local ramp-level and apron views, and a local phone overview. The approach is visibly wider and the door, signs and advertisement follow the shed. Local cases recorded zero errors and stable source; the live case passed on a separate TLS-verified retry after an initial certificate error. Both raw reports, exact harnesses and inspected captures are preserved in [the review evidence](../docs/qa/warehouse-setback-2026-11-28/README.md), including that initial failure. These are frozen views, not ferry motion or hardware-performance acceptance.

`warehouse.test.mjs` is now in the CI guard. No publication is authorised by this brief; the owner requires the full CI guard before a publication to `main`.
