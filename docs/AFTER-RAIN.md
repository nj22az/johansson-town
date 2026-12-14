# Minato • After the rain
Open the Town book → Map → Minato · After the rain, or navigate to `./rain-alley/` on a local server. Arrow keys to move/turn, WASD to move/strafe, drag to look, left thumb + right drag on touch screens. Escape or Minato returns to the game. This small standalone first-person lane uses the game's vendored Three.js; it doesn't import the main scene or modify player saves. It isn't a seamless walk from the other streets and doesn't add NPC pathfinding. Ensure your game has saved before leaving.

## Art and rendering
- A curved 4.1 m residential access road with parallel drains, 22 varied house fronts, planting, wires, service boxes and a parked compact with working lights. Deterministic scene; instanced structure and details.
- Ray-marched cumulus baked once to the HDR cube at start; PMREM-based environment lighting, spatial warm diffuse bounce approximations, pooled local lights, spot headlamps, distance haze. Not path-traced GI.
- Actual mirrored camera render (60% scale) on the asphalt. Procedural wet/dry masks and noise drive reflection mip, fracture and aggregate. HDR colour buffer and exposure from its smallest mip, soft bloom, lens distortion, vignette and grain. Falls back to 8-bit targets without floating-point support. Camera bob disabled for reduced motion.
- Inspiration only: https://mirainolab.co.jp/tokyo/sumida/691/ and https://note.com/azabu_mamiana/n/nd1475c42a60f and https://note.com/azabu_mamiana/n/na621dab54844 . All scene geometry, sky and textures generated locally, no copied photos.
Visual lighting/utility cover study: https://medium.com/tourist-in-my-own-country/undiscovered-tokyo-9117d21694b3 (Masa Yamada).

## Native island integration
The playable version dresses the existing Kitahama spine, in Minato. From the shore approach at x 43.5, z 73.5, walk west toward x 18, following the original lane. Two cleared residential parcels on the south side hold the house fronts; the paved coastal walk on the north side stays open. The town's own time, weather, controls, saves and collision stay in charge. The road's wetness is a localized real-time material (not the standalone planar mirror). The original standalone URL is retained only as an archived look-development preview, not linked from the Town Book.
