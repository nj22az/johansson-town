// Render-time fixed-timestep interpolation for moving residents (people & neighbours).
// Eliminates SIM_STEP (1/60s) quantization stutter in world-space horizontal motion without
// touching physics, colliders, schedules, or deterministic Node tests.
import * as THREE from '../../vendor/three.module.js';

const SNAP_DIST_SQ = 1.5 * 1.5;

export function createResidentInterpolator() {
  const prev = new WeakMap();
  const saved = [];

  function snapshot(entities) {
    for (const g of entities) {
      if (!g) continue;
      let p = prev.get(g);
      if (!p) {
        p = { x: g.position.x, y: g.position.y, z: g.position.z, ry: g.rotation.y };
        prev.set(g, p);
      } else {
        p.x = g.position.x;
        p.y = g.position.y;
        p.z = g.position.z;
        p.ry = g.rotation.y;
      }
    }
  }

  function apply(entities, alpha) {
    saved.length = 0;
    const a = THREE.MathUtils.clamp(alpha, 0, 1);
    for (const g of entities) {
      if (!g || !g.visible) continue;
      const p = prev.get(g);
      if (!p) continue;
      const dx = g.position.x - p.x;
      const dy = g.position.y - p.y;
      const dz = g.position.z - p.z;
      if (dx * dx + dy * dy + dz * dz > SNAP_DIST_SQ) continue;
      saved.push([g, g.position.x, g.position.y, g.position.z, g.rotation.y]);
      g.position.set(p.x + dx * a, p.y + dy * a, p.z + dz * a);
      let dr = g.rotation.y - p.ry;
      while (dr > Math.PI) dr -= Math.PI * 2;
      while (dr < -Math.PI) dr += Math.PI * 2;
      g.rotation.y = p.ry + dr * a;
    }
  }

  function restore() {
    for (let i = 0; i < saved.length; i++) {
      const [g, x, y, z, ry] = saved[i];
      g.position.set(x, y, z);
      g.rotation.y = ry;
    }
    saved.length = 0;
  }

  return { snapshot, apply, restore };
}
