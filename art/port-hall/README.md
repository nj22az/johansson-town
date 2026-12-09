# Minato Port Terminal waiting hall — W1, drawn in CAD and rebuilt in Blender

The owner, 9 December 2026: "draw in cad the ferry waiting hall, and rebuild it in Blender, dont just resculpt it
needs to be rebuilt". W1 is a new build of the hall, not a touch-up of the old procedural room: the hall was redrawn
to measure first, then modelled in Blender from those drawings, and the game now shows the Blender model.

## One plan, three readers

`src/world/interiors/port-hall-plan.js` holds every dimension (metres, room frame: origin at the floor's centre, x pier
→ stair wall, z counter → street doors, y up). `tools/export-port-hall-plan.mjs` writes it to `cad/design-w1.json`,
which the CAD set and the Blender build read; the game imports the same module for its seats, colliders, live signs
and the clock. `tests/port-hall-w1.test.mjs` fails when the three drift apart.

## CAD (`cad/`)

- `PH-W1.pdf`: three A2 sheets. PH-W1-01 ground plan cut at +1,200 and reflected ceiling plan, 1:50; PH-W1-02
  interior elevations A (pier), B (counter), C (stair, as section C-C) and D (doors), 1:50; PH-W1-03 counter section
  S-S and seat detail, 1:20, with the finish schedule.
- `PH-W1.dxf`: the same drawings in model space at 1:1 mm with native dimensions, layers CUT / VISIBLE / OVERHEAD /
  GLAZING / FURNITURE / STAIR / DIMENSIONS / TEXT, and one paper layout per sheet.
- `finish-w1.json`: the finish schedule (colour, roughness, metalness, where), edge rule and budget the build obeys.
- `audit-w1.json`: the DXF audit (0 errors) and the key numbers.

The hall: 9,000 × 7,000 × 3,200 clear, floor to floor 3,500; a concrete frame (corner columns, pilasters between
three pier windows of three lights and a fanlight band, two 300 × 400 downstand beams over the hall's depth); a
glazed-tile dado to 1,000; terrazzo with brass strips at 1,000; a 6.6 m ticket counter with three windows behind a
glass screen, a sign band and a bulkhead carrying the departures board; two rows of five moulded seats on steel beams;
a straight stair of 20 risers × 175 over 250 goings up the east wall into an enclosed stair hall and the Harbour
Office door, a plaster spandrel and cupboard under it; a working clock over the street doors.

## Blender

- `Minato_Port_Hall_W1.blend`: 418 named, editable objects in collections (structure, windows, doors, clock,
  counter, seating, stair, ceiling, fittings, finishes, floor), bevelled inside their drawn envelopes; four review
  cameras; Cycles settings kept for further renders.
- `renders/`: Cycles previews from the four cameras (960 × 720, AgX).
- `textures/`: the generated terrazzo, dado-tile and plywood maps (deterministic).
- Runtime: `assets/models/port-hall/minato-port-hall-w1.glb`, modifiers applied and joined by material (17
  primitives). Numbers in `docs/qa/port-hall-w1/blender-audit.json`.

## In the game

`interiors/port-hall.js` loads the GLB when you walk in; a plain blockout of the plan stands in until it arrives (and
in the Node tests, which have no WebGL). What lives stays the game's own: the departures board and window signs, the
glass, the pier view, the fans, Ms Ganaha, the drinks machine and the clock's hands, which turn with the town's
minutes (`portHallClock`).

## Rebuild

```sh
node tools/export-port-hall-plan.mjs
python tools/port-hall-cad-w1.py                      # ezdxf, reportlab
python tools/blender/build-port-hall-w1.py -- --render # bpy 5.3 from pip, or blender -b --python ... -- --render
node --test tests/port-hall-w1.test.mjs tests/port-hall-finish.test.mjs tests/ganaha.test.mjs
```

The exterior of the Port Building (`src/world/port-building.js`, the clock tower) is not part of W1.
