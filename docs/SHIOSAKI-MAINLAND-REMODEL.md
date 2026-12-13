# Shiosaki mainland remodel

Original architecture at the existing playable coordinates. Use [New Yokosuka](https://www.newyokosuka.com/) and [Yokosuka’s map of the harbour and Dobuita locations](https://www.cocoyoko.net/docs/shenmue_yokosuka_map2024_EN.pdf) for scale, access and working edges, not for shipping extracted assets. The red roofs, plaster joints, deep verandas and windbreaks take cues from [Okinawan building traditions](https://visitokinawajapan.com/discover/traditional-culture/traditional-okinawan-houses/). None of the source game’s model, texture, animation, audio or signage files are used.

| Zone | Rebuilt | Continuity |
| --- | --- | --- |
| Ferry landing | Original hipped passenger pavilion, slatted windbreak and stepped ventilated auction roof; supported rafters and real roof openings | Pier, gates, gangway, breakwater, ferry timetable, tally and washdown anchors |
| Market Street | Original cold co-operative building, two insulated dispatch bays, canopy and condensers, and path to the working-yard board | Existing shop doors, counters, residents and Morning Fish and Net Loft artwork |
| Fukugi Terrace | Eight measured exterior shells in three types: roof tile, standing seam and cyclone-era concrete | Home IDs, approach locations, story details, coral yards and the existing playable interiors |
| Headland | Sculpted edge, battered stone terrace banks, new planted site boundaries and connecting footpaths | Airport cut, road clearances, limited player bounds and existing routes |
| Coastal Line | Sculpted steel roof wings and supported hall structure, refreshed façade, shelters and coach detail | Schedule, ticketing, train boarding, platform and power branches |
| School and airport | Ventilated hipped school roof and veranda, swept twin-wing terminal with exposed portals, glazed bays and secure airside | School commute/clock, airport counter, public access, flight and runway barrier |

Cold-store dispatch can be read from Market Street; the insulated yard doors are staff-only. No reward, new cast or automatic progress is attached. Loading artwork never changes the house IDs or creates a second door. Packed home and co-op art is used only when its surveyed placement checks pass; offline shell geometry is kept otherwise. The older shared interiors and airport flight mechanics are deliberately retained.

Build the repeatable home and co-op source with:
```sh
blender -b --factory-startup --python-exit-code 1 \
  --python tools/blender/build-shiosaki-homes.py -- \
  tools/blender/shiosaki-home-plots.json /absolute/output-dir
```
The Python source requires Blender, Pillow and NumPy and writes an editable master plus packed glTF. The measurement JSON comes directly from `MAINLAND_HOME_PLOTS`. Other building generators are under `tools/blender`.
