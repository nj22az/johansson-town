// Dev-only precise-3d per-frame CSV trace recorder and 4-view character framing helper.
// Outputs CSV directly consumable by precise-3d/tools/trace_check.py (jerk, rough, slide, calm, sync).
import * as THREE from '../../vendor/three.module.js';

const TRACE_BONES = Object.freeze([
  ['hips', 'hips'],
  ['chest', 'chest'],
  ['head', 'head'],
  ['kneeL', 'kneeL'],
  ['kneeR', 'kneeR'],
  ['toeL', 'footL'],
  ['toeR', 'footR'],
  ['handL', 'handL'],
  ['handR', 'handR'],
]);

const HEADER = ['t', ...TRACE_BONES.flatMap(([col]) => [`${col}_x`, `${col}_y`, `${col}_z`])].join(',');

function findAvatarBones(entity) {
  const byName = new Map();
  entity?.traverse?.((o) => {
    if (o.isBone && !byName.has(o.name)) byName.set(o.name, o);
  });
  return byName;
}

export function createCharacterTrace({ getPeople, getPlayer, getJohanssonRoot }) {
  const v = new THREE.Vector3();
  let active = false;
  let elapsed = 0;
  let targets = [];

  function resolveEntity(name) {
    if (name === 'Johansson') return getJohanssonRoot?.() || getPlayer?.() || null;
    const people = getPeople?.() || [];
    const hit = people.find((p) => p?.profile?.name === name || p?.name === name);
    return hit?.g || hit?.entity || null;
  }

  function start(names = []) {
    elapsed = 0;
    targets = names.map((name) => {
      const entity = resolveEntity(name);
      return { name, entity, bones: findAvatarBones(entity), rows: [HEADER] };
    });
    active = targets.length > 0;
    return targets.map((t) => ({ name: t.name, found: !!t.entity, boneCount: t.bones.size }));
  }

  function tick(dt = 1 / 60) {
    if (!active) return;
    elapsed += dt;
    for (const t of targets) {
      if (!t.entity) continue;
      t.entity.updateWorldMatrix(true, true);
      if (t.bones.size === 0) t.bones = findAvatarBones(t.entity);
      const vals = [elapsed.toFixed(5)];
      for (const [, boneName] of TRACE_BONES) {
        const b = t.bones.get(boneName);
        if (b) {
          b.getWorldPosition(v);
          vals.push(v.x.toFixed(5), v.y.toFixed(5), v.z.toFixed(5));
        } else {
          vals.push('0', '0', '0');
        }
      }
      t.rows.push(vals.join(','));
    }
  }

  function stop() {
    active = false;
    const out = {};
    for (const t of targets) out[t.name] = t.rows.join('\n') + '\n';
    targets = [];
    return out;
  }

  function listCast() {
    const people = getPeople?.() || [];
    return people.map((p) => {
      const g = p?.g;
      const bones = findAvatarBones(g);
      return {
        name: p?.profile?.name || p?.name || 'unknown',
        visible: !!g?.visible,
        visualReady: !!g?.userData?.visualReady,
        pos: g ? [+g.position.x.toFixed(2), +g.position.y.toFixed(2), +g.position.z.toFixed(2)] : null,
        boneCount: bones.size,
      };
    });
  }

  return { start, tick, stop, resolveEntity, listCast, isActive: () => active };
}
