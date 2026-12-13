# Shiosaki passenger launch · 8.25 m

Open **launch.blend** (Blender 4.3.2). Metric, bow toward −Y in Blender,
+Z in the game. The vessel origin sits 105 mm above the nominal waterline.
The exposed deck meets the brow at +0.350 m world. The passenger sole adds
10 mm of timber inboard of the landing. The after seat meets Vy at +0.696 m.
The full beam including the soft fenders is 3.484 m. This is a stylised game
asset, not a naval construction drawing.

The original station lines and stock sizes live in
`src/world/shiosaki-launch.js`. They also make a synchronous web fallback
so the gangway always meets a boat, even before the GLB loads. The builder
takes those same pieces into Blender, welds the plating, machines the bench
edges, helm, door and roof, and saves the editable scene **before** joining
the evaluated meshes into three web finishes. Pigment is per-corner colour;
the game supplies the tinted glass, lamps and wave-following wash. The
Blender file does not contain a baked wake or a second set of characters.

Rebuild from the repository root (overwrites the generated Blender file
and GLB, so save manual edits separately first):

    blender -b -t 2 -noaudio -P tools/blender/build-shiosaki-launch.py
    node --test tests/shiosaki-launch-art.test.mjs

The berth, gangway and passenger choreography belong to
`src/world/mainland-plan.js` and `src/island/mainland-crossing.js`.
