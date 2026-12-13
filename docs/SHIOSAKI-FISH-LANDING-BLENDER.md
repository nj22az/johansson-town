# Shiosaki fish landing: seaward joinery

An original timber and rainwater kit for the existing east landing, not a second building. New Yokosuka is a reference for the distinction between public and working harbour space; none of its meshes, materials, logos or signage are included.

- Existing port plan: local metres, X east, Y up, Z inland. The four column centres are X = 4.16, 8.14, 12.06 and 16.04 m at Z = −8.67 m. The outer shoes sit on the side wall; the inner two bear at the slab. The knee braces keep the handling openings clear below.
- The replacement covers the visible columns, header, seaward fascia and sign backing. It adds rainwater hardware, fasteners, surface conduits and lamp mounts. The printed sign face, lamps and their game-time behaviour, roof tiles, wall, gates, deck, colliders and interactions stay in the game. The visible conduits are modelled details, not a simulated electrical supply.
- Indigo bay cloth shades the work edge and marks rinse and dispatch. The gutter falls to the east corner leader, kept away from the public circulation strip. Finishes are original packed images with directional timber grain at a consistent scale.
- The editable master keeps separate Blender parts; the web export groups these by finish. The procedural visual remains on screen until the full GLB passes loading and placement checks, then is hidden. There is no overlap or gameplay change during the swap.

Rebuild headless, in a writable output directory:
```sh
blender -b --factory-startup --python-exit-code 1 \
  --python tools/blender/build-shiosaki-fish-landing.py -- /path/to/output
```
The script requires NumPy, Pillow, and installed Noto Sans CJK and DejaVu Sans fonts. Check the packed asset and the retained harbour with `node --test tests/shiosaki-quay-front.test.mjs tests/mainland-port.test.mjs tests/shiosaki-berth.test.mjs`.
