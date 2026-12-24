// Dev-only route debug & verification hook for Milestone 1 (Minato Market -> Rosie's Laundry -> Ferry Quay).
// Activated only when ?debug=1, ?audit=1, or localhost/127.0.0.1 is used.
import * as THREE from '../../vendor/three.module.js';
import { createCharacterTrace } from './character-trace.js';

export const ROUTE_VIEWS = Object.freeze({
  marketThreshold: Object.freeze({ x: -2.2, z: -28.0, yaw: Math.PI / 2, pitch: -0.02, label: 'Minato Market (Sakura Shōten) threshold' }),
  marketExit: Object.freeze({ x: -3.2, z: -25.2, yaw: Math.PI, pitch: -0.02, label: 'Market exit looking south toward Rosie’s Laundry' }),
  laundryFrontage: Object.freeze({ x: -1.6, z: 19.3, yaw: Math.PI / 2, pitch: -0.02, label: "Rosie's Laundry frontage" }),
  quay: Object.freeze({ x: 0.5, z: -41.5, yaw: 0.0, pitch: -0.02, label: 'Ferry Quay & Minato Maru' }),
  overheadRoute: Object.freeze({ pos: [28, 52, -4], at: [-2, 0, -6], overhead: true, label: 'Overhead route: Market -> Laundry -> Quay' }),
});

export function isDevDebugEnabled() {
  const q = new URLSearchParams(location.search);
  return q.has('debug') || q.has('audit') || location.hostname === '127.0.0.1' || location.hostname === 'localhost';
}

export function installRouteDebug({
  renderer, camera, player, groundHeight, standUpAt, setYawPitch,
  getYawPitch, getZone, getRoom, getJumping, setTimeMinutes, setWeatherKind,
  setThirdPerson, getStartup, getStarted, cancelSpawn, getPeople, getJohanssonRoot,
}) {
  if (!isDevDebugEnabled()) return { tick() {} };

  let frames = 0;
  let firstPlayableAt = null;
  let overheadSpec = null;
  const assetErrors = [];
  const trace = createCharacterTrace({ getPeople, getPlayer: () => player, getJohanssonRoot });
  const prevOnError = THREE.DefaultLoadingManager.onError;
  THREE.DefaultLoadingManager.onError = (url) => {
    assetErrors.push(String(url));
    prevOnError?.(url);
  };

  function tick(dt = 1 / 60) {
    frames++;
    trace.tick(dt);
    if (firstPlayableAt === null && getStarted?.()) {
      firstPlayableAt = Math.round(performance.now());
    }
    if (overheadSpec) {
      camera.position.set(...overheadSpec.pos);
      camera.lookAt(...overheadSpec.at);
      camera.updateMatrixWorld();
    }
  }

  function metrics() {
    const p = player.position;
    const floorY = groundHeight(p.x, p.z);
    const { yaw, pitch } = getYawPitch();
    const st = getStartup?.() || window.__JOHANSSON_STARTUP__ || {};
    return {
      frames,
      drawCalls: renderer.info?.render?.calls ?? 0,
      triangles: renderer.info?.render?.triangles ?? 0,
      textures: renderer.info?.memory?.textures ?? 0,
      geometries: renderer.info?.memory?.geometries ?? 0,
      player: { x: +p.x.toFixed(3), y: +p.y.toFixed(3), z: +p.z.toFixed(3), yaw: +yaw.toFixed(3), pitch: +pitch.toFixed(3) },
      floorY: +floorY.toFixed(3),
      grounded: !getJumping?.() && Math.abs(p.y - floorY) < 0.08,
      activeZone: getZone?.() || '',
      room: getRoom?.() || null,
      assetErrors: [...assetErrors],
      loadingTimings: {
        codeMs: Math.round(st.codeMs || 0),
        modelsMs: Math.round(st.modelsMs || 0),
        firstPlayableMs: firstPlayableAt,
      },
      dpr: renderer.getPixelRatio(),
      jsHeapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
    };
  }

  function go(name) {
    const v = ROUTE_VIEWS[name];
    if (!v) return false;
    cancelSpawn?.();
    if (v.overhead) {
      overheadSpec = { pos: [...v.pos], at: [...v.at] };
      return true;
    }
    overheadSpec = null;
    setThirdPerson?.(false, false);
    standUpAt(v.x, v.z, v.yaw);
    setYawPitch(v.yaw, v.pitch ?? 0);
    return true;
  }

  function framePortrait() {
    cancelSpawn?.();
    // Place the player avatar cleanly at the sunlit Market apron in third-person and frame a close portrait with zero text over face
    standUpAt(-3.6, -26.8, 0.25);
    setThirdPerson?.(true, false);
    player.visible = true;
    const pos = player.position;
    const camPos = [pos.x + 0.38, pos.y + 1.58, pos.z + 1.15];
    const lookAt = [pos.x, pos.y + 1.48, pos.z];
    overheadSpec = { pos: camPos, at: lookAt };
    return { name: 'Johansson', pos: camPos };
  }

  function teleport(x, z, yaw = 0, pitch = 0) {
    cancelSpawn?.();
    overheadSpec = null;
    setThirdPerson?.(false, false);
    standUpAt(x, z, yaw);
    setYawPitch(yaw, pitch);
    return true;
  }

  function cameraAt(pos, at) {
    cancelSpawn?.();
    overheadSpec = { pos: [...pos], at: [...at] };
    return true;
  }

  function clearOverhead() {
    overheadSpec = null;
  }

  const api = {
    views: ROUTE_VIEWS,
    metrics,
    go,
    teleport,
    cameraAt,
    framePortrait,
    clearOverhead,
    trace,
    setTime: (m) => setTimeMinutes?.(m),
    setWeather: (k) => setWeatherKind?.(k),
    isOverhead: () => !!overheadSpec,
  };
  window.__JOHANSSON_ROUTE_DEBUG__ = api;
  return { tick, api };
}
