# Kitano-jima, compact coastline
The playable shoreline decreases from 17,447 m² to 12,772 m² (27%). The empty
eastern lobe is gone. Hinata and Turtle Cove move inland toward the market
and form a shorter walk over a lower ridge into a sheltered inlet. The original
Coral Bay, Last Lantern, shops, hamlet, utility connection and ferry datum remain.
The airport and Naha service are still on Shiosaki mainland.

The Blender master contains the exact playable triangle surface and vertex
pigment. The two square cutouts are intentional openings for Johansson's
sunken garden and lightwell, lined by the game meshes. The render camera and
ocean reference are not game assets. The game uses the same survey geometry
directly so shoreline distance, elevation, trails and walk physics agree.

Regenerate from the repo root:
```sh
node tools/blender/kitano-compact-survey.mjs /tmp/kitano-survey.json
blender -b --factory-startup --python-exit-code 1 \
  --python tools/blender/build-kitano-compact.py -- \
  /tmp/kitano-survey.json "$PWD/art/kitano-compact/Kitano-Compact-Terrain.blend" /tmp/kitano-preview.png
```
