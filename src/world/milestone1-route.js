// Milestone 1 Route Dressing: Minato Market -> Rosie's Laundry -> Ferry Quay.
// Modular, lightweight (< 1 MB) physical wayfinding signs, uneven wet-kerb sheen,
// rain-streak wall weathering, waterfront iron salt/rust collars, and night-readable kerb lamps.
import * as THREE from '../../vendor/three.module.js';

function makeJunctionSignTex(title, lines, accent = '#1e5b48') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  // Enamel signboard with subtle salt-air weathering
  g.fillStyle = '#f2ede0';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = accent;
  g.fillRect(0, 0, 512, 54);
  g.strokeStyle = '#25332f';
  g.lineWidth = 8;
  g.strokeRect(4, 4, 504, 248);
  // Subtle coastal patina along top/bottom edges
  const patina = g.createLinearGradient(0, 210, 0, 256);
  patina.addColorStop(0, 'rgba(92,68,46,0)');
  patina.addColorStop(1, 'rgba(92,68,46,0.22)');
  g.fillStyle = patina;
  g.fillRect(8, 210, 496, 42);

  g.fillStyle = '#fff9ec';
  g.font = '700 26px system-ui, -apple-system, sans-serif';
  g.textBaseline = 'middle';
  g.fillText(title, 22, 28);

  g.fillStyle = '#1d2b27';
  lines.forEach((ln, i) => {
    const y = 96 + i * 74;
    g.font = '700 28px system-ui, -apple-system, sans-serif';
    g.fillText(ln.en, 24, y);
    g.fillStyle = '#475953';
    g.font = '600 20px system-ui, -apple-system, sans-serif';
    g.fillText(ln.jp, 24, y + 30);
    g.fillStyle = '#1d2b27';
    if (i < lines.length - 1) {
      g.fillStyle = 'rgba(37,51,47,0.18)';
      g.fillRect(22, y + 48, 468, 2);
      g.fillStyle = '#1d2b27';
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeWetSheenTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(0,0,0,0)';
  g.clearRect(0, 0, 256, 512);
  // Uneven rain-slicked cobble/gutter puddles along the kerb
  for (let i = 0; i < 36; i++) {
    const x = 40 + ((i * 73) % 176);
    const y = (i * 137) % 512;
    const rx = 22 + (i % 5) * 14;
    const ry = 36 + (i % 4) * 26;
    const gr = g.createRadialGradient(x, y, 4, x, y, ry);
    gr.addColorStop(0, 'rgba(175, 205, 225, 0.28)');
    gr.addColorStop(0.6, 'rgba(130, 165, 190, 0.14)');
    gr.addColorStop(1, 'rgba(130, 165, 190, 0)');
    g.fillStyle = gr;
    g.save();
    g.translate(x, y);
    g.scale(rx / ry, 1);
    g.beginPath();
    g.arc(0, 0, ry, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 5);
  return t;
}

function makeRainStreakTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    const x = (i * 23) % 250;
    const w = 2 + (i % 4);
    const h = 70 + ((i * 41) % 165);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(38, 46, 44, 0.26)');
    gr.addColorStop(0.55, 'rgba(48, 56, 52, 0.12)');
    gr.addColorStop(1, 'rgba(48, 56, 52, 0)');
    g.fillStyle = gr;
    g.fillRect(x, 0, w, h);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

function makeRustSaltTex() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#383d42';
  g.fillRect(0, 0, 128, 128);
  // Lower rust band + whitish sea-salt crust where water collects
  const rust = g.createLinearGradient(0, 48, 0, 128);
  rust.addColorStop(0, 'rgba(122, 62, 34, 0)');
  rust.addColorStop(0.45, 'rgba(128, 60, 28, 0.72)');
  rust.addColorStop(1, 'rgba(92, 42, 20, 0.92)');
  g.fillStyle = rust;
  g.fillRect(0, 48, 128, 80);
  g.fillStyle = 'rgba(225, 228, 222, 0.28)';
  for (let i = 0; i < 28; i++) {
    g.fillRect((i * 19) % 120, 88 + (i % 7) * 5, 6 + (i % 5), 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function buildMilestone1Route({ parent, groundHeight }) {
  const root = new THREE.Group();
  root.name = 'Milestone 1 Route Dressing (Market -> Rosie -> Quay)';
  parent.add(root);

  const postMat = new THREE.MeshStandardMaterial({
    color: 0x4b5558, roughness: 0.68, metalness: 0.45, map: makeRustSaltTex(),
  });
  const backMat = new THREE.MeshStandardMaterial({ color: 0x2c3834, roughness: 0.78, metalness: 0.15 });
  const signGeo = new THREE.BoxGeometry(1.18, 0.58, 0.044);
  const postGeo = new THREE.CylinderGeometry(0.036, 0.044, 1.64, 10);
  const baseGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.12, 10);

  function addSignpost({ x, z, yaw, title, lines, accent, name }) {
    const y = groundHeight(x, z);
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.y = 0.82;
    const base = new THREE.Mesh(baseGeo, postMat);
    base.position.y = 0.06;
    const tex = makeJunctionSignTex(title, lines, accent);
    const faceMat = new THREE.MeshStandardMaterial({
      map: tex, roughness: 0.42, metalness: 0.05,
      emissive: new THREE.Color(0xfff1d6), emissiveMap: tex, emissiveIntensity: 0.26,
    });
    faceMat.userData.keepPhysical = faceMat.userData.keepPhysicalStrict = true;
    const board = new THREE.Mesh(signGeo, [backMat, backMat, backMat, backMat, faceMat, faceMat]);
    board.position.y = 1.92;
    g.add(post, base, board);
    root.add(g);
  }

  // 1. Market junction signpost (outside Sakura Shōten / Minato Market, clear of the produce table)
  addSignpost({
    x: -6.15, z: -22.2, yaw: Math.PI / 2,
    title: 'MINATO MAIN STREET · 港通り',
    accent: '#8a485e',
    name: 'Route Sign · Market Junction',
    lines: [
      { en: '← Ferry Quay (20 m)', jp: 'フェリーのりば・みなと丸' },
      { en: "Rosie's Laundry (44 m) →", jp: 'ロージーズ コインランドリー' },
    ],
  });

  // 2. Mid-street crossing junction signpost
  addSignpost({
    x: -6.15, z: 0.6, yaw: Math.PI / 2,
    title: 'HARBOUR CROSSING · 港交差点',
    accent: '#1e5b48',
    name: 'Route Sign · Mid-Street Crossing',
    lines: [
      { en: '← Market & Ferry Quay', jp: 'さくら商店・フェリーのりば' },
      { en: "Rosie's Laundry (19 m) →", jp: 'ロージーズ コインランドリー' },
    ],
  });

  // 3. Rosie's Laundry frontage junction signpost
  addSignpost({
    x: -6.15, z: 16.4, yaw: Math.PI / 2,
    title: "ROSIE'S LAUNDRY · 24H",
    accent: '#345e88',
    name: "Route Sign · Rosie's Laundry Junction",
    lines: [
      { en: '← Minato Market & Quay', jp: 'さくら商店・フェリーのりば' },
      { en: "Rosie's Laundry Ahead →", jp: 'ロージーズ 入口（洗濯・乾燥）' },
    ],
  });

  // 4. Uneven wet-cobble / gutter sheen strips along both kerbs of Main Street (zero z-fighting via polygonOffset)
  const wetMat = new THREE.MeshStandardMaterial({
    map: makeWetSheenTex(),
    transparent: true,
    opacity: 0.72,
    roughness: 0.14,
    metalness: 0.22,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  wetMat.userData.keepPhysical = wetMat.userData.keepPhysicalStrict = true;
  const wetGeo = new THREE.PlaneGeometry(1.35, 58);
  wetGeo.rotateX(-Math.PI / 2);
  for (const gx of [-5.25, 5.25]) {
    const strip = new THREE.Mesh(wetGeo, wetMat);
    strip.position.set(gx, groundHeight(gx, -8) + 0.008, -8);
    strip.name = `Wet Kerb Sheen (${gx < 0 ? 'west' : 'east'})`;
    root.add(strip);
  }

  // 5. Rain-streak wall patina flush against the quay sea-spray concrete wall (zero floating planes)
  const streakMat = new THREE.MeshBasicMaterial({
    map: makeRainStreakTex(),
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const quayStreak = new THREE.Mesh(new THREE.PlaneGeometry(14.0, 0.62), streakMat);
  quayStreak.position.set(0.0, 0.30, -46.8);
  root.add(quayStreak);

  // 6. Waterfront iron salt-wear & rust collars around Quay edge bollards + warm kerb guide glow for night legibility
  const collarGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.16, 12);
  const collarMat = new THREE.MeshStandardMaterial({
    map: makeRustSaltTex(), roughness: 0.88, metalness: 0.32,
  });
  for (const [bx, bz] of [[-4.8, -46.2], [4.8, -46.2], [11.2, -46.2]]) {
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.position.set(bx, groundHeight(bx, bz) + 0.08, bz);
    collar.name = 'Quay Bollard Salt-Rust Collar';
    root.add(collar);
  }

  // Subtle night-readable warm guide bollards along the route kerb (no floating UI cards!)
  const lampHeadMat = new THREE.MeshStandardMaterial({
    color: 0xffe4ad, emissive: new THREE.Color(0xffc978), emissiveIntensity: 0.9, roughness: 0.3,
  });
  lampHeadMat.userData.keepPhysical = lampHeadMat.userData.keepPhysicalStrict = true;
  const bollardBodyGeo = new THREE.CylinderGeometry(0.055, 0.068, 0.72, 10);
  const bollardCapGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.11, 10);
  for (const bz of [-36.5, -23.0, -12.0, 1.5, 17.3]) {
    const bx = -6.02;
    const by = groundHeight(bx, bz);
    const b = new THREE.Group();
    b.position.set(bx, by, bz);
    const body = new THREE.Mesh(bollardBodyGeo, collarMat);
    body.position.y = 0.36;
    const cap = new THREE.Mesh(bollardCapGeo, lampHeadMat);
    cap.position.y = 0.75;
    b.add(body, cap);
    root.add(b);
  }

  return root;
}
