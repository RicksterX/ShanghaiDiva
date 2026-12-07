import * as THREE from 'three';
import {
  GROUND_Y,
  WATER_Y,
  LUJIAZUI_BEACH,
  getRiverBanks,
  registerCollider
} from './config.js';
import { createRealisticHuman } from './humanFactory.js';

/**
 * Lujiazui North Waterfront Public Naturist Beach & Tropical Miami Beach Club
 * (陆家嘴北滨江 · 缤纷热带迈阿密风公共天体沙滩 & Beach Club)
 *
 * Zones along the East Bank curve (z in [-412 .. -242], dx from east-6 to east+74):
 *   1. Golden Sandy Sunbathing Beach: 18 swaying striped umbrellas, 26 loungers, 18 artistic sunbathers
 *   2. Tropical Palm Hammock Grove: 7 swaying woven/striped hammocks + 32 lush coconut palms
 *   3. Miami Beach Club Exclusive Deck: 4 draped VIP cabanas, infinity turquoise plunge pool + flamingo float,
 *      neon DJ booth & cocktail bar, warm string lights & fire bowls
 *   4. Open-Air Rinse Showers: 5 teak/bamboo pebble-floor stalls with animated brass rain showers
 *   5. Miami Beach Kiosk & Gelato Bar: pastel retro shack, chalkboard menu, bar stools & surfboard photo wall
 *   6. E-Key Interactive System: Sunbathe on empty loungers, sway in hammocks, or rinse under outdoor showers!
 */

function makeSandTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#efd29b';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle wind ripples
  for (let y = 0; y < 512; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(255,244,218,0.16)' : 'rgba(205,168,110,0.11)';
    ctx.fillRect(0, y, 512, 4);
  }
  // Fine golden sand grain
  let s = 4219;
  for (let i = 0; i < 9000; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = s % 512;
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = s % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,249,232,0.32)' : 'rgba(186,144,86,0.22)';
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStripeCanvas(colA, colB, stripes = 12) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  const w = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colA : colB;
    ctx.fillRect(i * w, 0, w + 1, c.height);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSignTexture(title, subtitle, bgCol, accentCol, textCol = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgCol;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = accentCol;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.fillStyle = textCol;
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.fillText(title, 256, 86);
  ctx.fillStyle = accentCol;
  ctx.font = '600 24px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.fillText(subtitle, 256, 140);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeChalkboardTexture() {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b2826';
  ctx.fillRect(0, 0, 384, 256);
  ctx.strokeStyle = '#ff7eb6';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 368, 240);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 28px "PingFang SC", sans-serif';
  ctx.fillText('MIAMI BEACH KIOSK', 192, 46);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = '21px "PingFang SC", sans-serif';
  ctx.fillText('🥥 冰镇鲜椰青        ¥28', 36, 94);
  ctx.fillText('🍨 意式手工Gelato    ¥35', 36, 130);
  ctx.fillText('🍹 迈阿密莫吉托      ¥48', 36, 166);
  ctx.fillText('🧴 防晒喷雾 / 沙滩巾 ¥38', 36, 202);
  ctx.fillStyle = '#5ce1e6';
  ctx.font = 'bold 18px "PingFang SC", sans-serif';
  ctx.fillText('OPEN DAILY · 09:00 - 23:00', 70, 236);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: convert beach local coordinates (z along shore, dx inward from river east bank) to world (x, z)
function beachXY(z, dx) {
  const { east } = getRiverBanks(z);
  return { x: east + dx, z };
}

// Artistic, tasteful sunbathing figure (supine or prone on a lounger/towel, consistent with Qu Shui spa aesthetic)
function createSunbather({ skinTone, hairColor, pose = 'supine', gender = 'male', sunglasses = true }) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinTone, roughness: 0.56, metalness: 0.04 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x11151c, roughness: 0.12, metalness: 0.85 });

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), skinMat);
  head.position.set(0, 0.14, -0.72);
  g.add(head);

  // Hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.122, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.position.set(0, 0.148, -0.735);
  hair.rotation.x = -0.35;
  g.add(hair);

  if (sunglasses && pose === 'supine') {
    const shade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.042, 0.05), glassMat);
    shade.position.set(0, 0.23, -0.70);
    g.add(shade);
  }

  // Sculpted torso
  const torsoW = gender === 'male' ? 0.34 : 0.28;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(torsoW * 0.44, 0.44, 6, 12), skinMat);
  torso.rotation.x = Math.PI * 0.5;
  torso.scale.set(1.12, 1.0, 0.72);
  torso.position.set(0, 0.11, -0.26);
  g.add(torso);

  // Hips / pelvis
  const hips = new THREE.Mesh(
    new THREE.SphereGeometry(gender === 'male' ? 0.145 : 0.16, 12, 10),
    skinMat
  );
  hips.scale.set(1.18, 0.76, 1.05);
  hips.position.set(0, 0.10, 0.10);
  g.add(hips);

  // Legs
  for (const s of [-1, 1]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.34, 6, 10), skinMat);
    thigh.rotation.x = Math.PI * 0.5;
    thigh.position.set(s * 0.095, 0.085, 0.36);
    g.add(thigh);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.34, 6, 10), skinMat);
    calf.rotation.x = Math.PI * 0.5;
    calf.position.set(s * 0.098, 0.072, 0.72);
    g.add(calf);

    // Arms relaxed at sides or behind head
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.44, 6, 8), skinMat);
    if (pose === 'supine' && s === 1) {
      arm.rotation.x = Math.PI * 0.5;
      arm.rotation.z = 0.22;
      arm.position.set(s * 0.23, 0.09, -0.24);
    } else {
      arm.rotation.x = Math.PI * 0.5;
      arm.rotation.z = -s * 0.16;
      arm.position.set(s * 0.23, 0.09, -0.22);
    }
    g.add(arm);
  }

  if (pose === 'prone') {
    g.rotation.z = Math.PI;
    g.position.y += 0.22;
  }
  return g;
}

// Build a lush curving Tropical Miami Coconut Palm
function createTropicalPalm(height = 8.5, lean = 0.22) {
  const palm = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8b6b4a, roughness: 0.92 });
  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x2e8b47,
    roughness: 0.65,
    side: THREE.DoubleSide
  });
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x5c3d22, roughness: 0.85 });

  const segs = 7;
  let curX = 0;
  let curY = 0;
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const segH = height / segs;
    const rBot = 0.24 * (1 - t * 0.42);
    const rTop = 0.24 * (1 - (t + 1 / segs) * 0.42);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.08, 7), trunkMat);
    const tilt = lean * (0.4 + t * 1.1);
    seg.position.set(curX + Math.sin(tilt) * segH * 0.5, curY + Math.cos(tilt) * segH * 0.5, 0);
    seg.rotation.z = -tilt;
    palm.add(seg);
    curX += Math.sin(tilt) * segH;
    curY += Math.cos(tilt) * segH;
  }

  const crown = new THREE.Group();
  crown.position.set(curX, curY, 0);
  // Coconuts
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), coconutMat);
    nut.position.set(Math.cos(a) * 0.2, -0.15, Math.sin(a) * 0.2);
    crown.add(nut);
  }
  // 9 arching tropical palm fronds
  const frondGeo = new THREE.ConeGeometry(0.42, 3.2, 4);
  frondGeo.scale(1.0, 1.0, 0.14);
  frondGeo.translate(0, 1.55, 0);
  for (let f = 0; f < 9; f++) {
    const a = (f / 9) * Math.PI * 2 + (f % 2) * 0.18;
    const frond = new THREE.Mesh(frondGeo, frondMat);
    frond.rotation.y = a;
    frond.rotation.z = 1.08 + (f % 3) * 0.16;
    crown.add(frond);
  }
  palm.add(crown);
  return { palm, crown };
}

export function buildLujiazuiBeach(scene, soundEngine = null) {
  const group = new THREE.Group();
  group.name = 'LujiazuiMiamiBeach';

  const zMin = LUJIAZUI_BEACH.zMin;
  const zMax = LUJIAZUI_BEACH.zMax;
  const sandTex = makeSandTexture();

  // =========================================================================
  // 1. CURVED GOLDEN SANDY BEACH RIBBON & LAPPING SURF FOAM
  // =========================================================================
  const zSteps = 44;
  const xCols = [
    { dx: -5.5, y: WATER_Y + 0.06 },
    { dx: -1.0, y: WATER_Y + 0.45 },
    { dx: 1.5, y: GROUND_Y + 0.16 },
    { dx: 16.0, y: GROUND_Y + 0.17 },
    { dx: 44.0, y: GROUND_Y + 0.17 },
    { dx: 74.0, y: GROUND_Y + 0.17 }
  ];
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iz = 0; iz <= zSteps; iz++) {
    const tz = iz / zSteps;
    const z = zMin + tz * (zMax - zMin);
    const { east } = getRiverBanks(z);
    for (let ix = 0; ix < xCols.length; ix++) {
      const col = xCols[ix];
      positions.push(east + col.dx, col.y, z);
      uvs.push(ix / (xCols.length - 1), tz);
    }
  }
  const stride = xCols.length;
  for (let iz = 0; iz < zSteps; iz++) {
    for (let ix = 0; ix < stride - 1; ix++) {
      const a = iz * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const sandGeo = new THREE.BufferGeometry();
  sandGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  sandGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  sandGeo.setIndex(indices);
  sandGeo.computeVertexNormals();

  const sandMat = new THREE.MeshStandardMaterial({
    map: sandTex,
    roughness: 0.92,
    metalness: 0.02
  });
  const sandMesh = new THREE.Mesh(sandGeo, sandMat);
  sandMesh.receiveShadow = true;
  group.add(sandMesh);

  // Animated translucent turquoise-white surf foam ribbon along the shoreline
  const foamPos = [];
  const foamIdx = [];
  for (let iz = 0; iz <= zSteps; iz++) {
    const tz = iz / zSteps;
    const z = zMin + tz * (zMax - zMin);
    const { east } = getRiverBanks(z);
    foamPos.push(east - 6.8, WATER_Y + 0.11, z);
    foamPos.push(east - 2.4, WATER_Y + 0.18, z);
  }
  for (let iz = 0; iz < zSteps; iz++) {
    const a = iz * 2;
    foamIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const foamGeo = new THREE.BufferGeometry();
  foamGeo.setAttribute('position', new THREE.Float32BufferAttribute(foamPos, 3));
  foamGeo.setIndex(foamIdx);
  foamGeo.computeVertexNormals();
  const foamMat = new THREE.MeshBasicMaterial({
    color: 0xe6fbff,
    transparent: true,
    opacity: 0.56,
    depthWrite: false
  });
  const foamMesh = new THREE.Mesh(foamGeo, foamMat);
  group.add(foamMesh);

  // =========================================================================
  // 2. MIAMI PASTEL PRIVACY FENCING, ENTRY ARCH & TROPICAL PALM GROVE
  // =========================================================================
  const whiteWoodMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.72 });
  const coralMat = new THREE.MeshStandardMaterial({ color: 0xff6b81, roughness: 0.45 });
  const aquaMat = new THREE.MeshStandardMaterial({ color: 0x2ed8c3, roughness: 0.45 });
  const mangoMat = new THREE.MeshStandardMaterial({ color: 0xffbe3b, roughness: 0.48 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x9b6b43, roughness: 0.76 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x267a44, roughness: 0.86 });
  const flowerColors = [0xff4d94, 0xff8552, 0xffe066, 0xd946ef];
  const flowerMats = flowerColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 })
  );

  // Rear perimeter slatted privacy fence + hibiscus hedge along dx = 72.5 (leaving wide entry opening at z in [-330..-318])
  for (let z = zMin + 4; z <= zMax - 4; z += 6) {
    if (z > -331 && z < -317) continue; // Wide Miami Beach Entrance Opening!
    const p = beachXY(z, 72.5);
    const nextP = beachXY(z + 6, 72.5);
    const angle = Math.atan2(nextP.x - p.x, nextP.z - p.z);

    const fence = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.9, 5.7), whiteWoodMat);
    fence.position.set(p.x, GROUND_Y + 0.95, p.z);
    fence.rotation.y = angle;
    group.add(fence);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.22, 5.7),
      Math.abs(Math.round(z)) % 12 === 0 ? coralMat : aquaMat
    );
    trim.position.set(p.x, GROUND_Y + 1.85, p.z);
    trim.rotation.y = angle;
    group.add(trim);

    // Tropical hedge + colorful hibiscus blooms in front of fence
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), hedgeMat);
    bush.scale.set(1.0, 0.82, 2.2);
    bush.position.set(p.x - 1.3, GROUND_Y + 0.75, p.z);
    bush.rotation.y = angle;
    group.add(bush);

    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 6, 5),
      flowerMats[Math.abs(Math.round(z)) % flowerMats.length]
    );
    bloom.position.set(p.x - 1.95, GROUND_Y + 1.12, p.z + ((z % 3) - 1) * 0.8);
    group.add(bloom);
  }

  // Iconic Miami Beach Entrance Archway at z = -324, dx = 71.5
  const archPos = beachXY(-324, 71.5);
  const archGroup = new THREE.Group();
  archGroup.position.set(archPos.x, GROUND_Y, archPos.z);
  archGroup.rotation.y = -Math.PI * 0.5;
  for (const sx of [-4.6, 4.6]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 5.2, 10), whiteWoodMat);
    col.position.set(sx, 2.6, 0);
    archGroup.add(col);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.5, 10), coralMat);
    band.position.set(sx, 4.2, 0);
    archGroup.add(band);
  }
  const archSignMat = new THREE.MeshStandardMaterial({
    map: makeSignTexture('LUJIAZUI MIAMI BEACH', '陆家嘴北滨江 · 公共天体日光浴沙滩', '#16213e', '#ff6b81'),
    emissive: 0xff6b81,
    emissiveIntensity: 0.38,
    roughness: 0.35
  });
  const archSign = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.9, 0.45), archSignMat);
  archSign.position.set(0, 5.2, 0);
  archGroup.add(archSign);
  group.add(archGroup);

  // 32 Lush Tropical Coconut Palms (animated gentle frond sway!)
  const palmCrowns = [];
  const palmSpots = [
    // Rear palm avenue
    ...Array.from({ length: 16 }, (_, i) => ({
      z: zMin + 8 + i * 10.2,
      dx: 67.5 + (i % 2) * 2.5,
      h: 7.8 + (i % 4) * 1.15
    })),
    // North & South Beach hammock palm clusters
    { z: -404, dx: 52, h: 8.4 }, { z: -396, dx: 48, h: 9.2 }, { z: -389, dx: 55, h: 7.9 },
    { z: -398, dx: 36, h: 8.8 }, { z: -388, dx: 24, h: 7.6 },
    { z: -252, dx: 52, h: 8.6 }, { z: -246, dx: 44, h: 9.0 }, { z: -254, dx: 34, h: 8.1 },
    // Flanking Beach Club & Kiosk
    { z: -354, dx: 28, h: 9.4 }, { z: -290, dx: 28, h: 9.1 },
    { z: -322, dx: 67, h: 9.8 }, { z: -346, dx: 66, h: 8.7 }, { z: -298, dx: 66, h: 8.5 },
    { z: -272, dx: 31, h: 8.2 }, { z: -372, dx: 29, h: 8.5 }, { z: -310, dx: 25, h: 7.4 }
  ];
  palmSpots.forEach((ps, idx) => {
    const p = beachXY(ps.z, ps.dx);
    const { palm, crown } = createTropicalPalm(ps.h, 0.16 + (idx % 3) * 0.05);
    palm.position.set(p.x, GROUND_Y + 0.05, p.z);
    palm.rotation.y = idx * 1.17;
    group.add(palm);
    palmCrowns.push({ crown, phase: idx * 0.73 });
  });

  // =========================================================================
  // 3. PUBLIC NATURIST SUNBATHING ZONE: 18 MOVABLE UMBRELLAS, 26 LOUNGERS & GUESTS
  // =========================================================================
  const interactables = []; // { id, type, label, pos, yaw, sitY, obj }
  const swayingUmbrellas = [];

  const umbrellaPalettes = [
    ['#ff5e7e', '#ffffff'], // Miami Flamingo Pink & White
    ['#20d9c2', '#ffffff'], // Tropical Turquoise & White
    ['#ffb703', '#ffffff'], // Sunny Mango & White
    ['#ff7b54', '#fff5e4'], // Coral Sunset & Cream
    ['#a855f7', '#ffffff']  // Neon Orchid & White
  ];
  const umbrellaMats = umbrellaPalettes.map(
    ([a, b]) =>
      new THREE.MeshStandardMaterial({
        map: makeStripeCanvas(a, b, 12),
        roughness: 0.68,
        side: THREE.DoubleSide
      })
  );
  const towelColors = [0xff5e7e, 0x20d9c2, 0xffd166, 0x72efdd, 0xff8fab, 0xa855f7, 0xff9f1c];
  const towelMats = towelColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  const skinTones = [0xf2c29b, 0xe4ad80, 0xd49464, 0xf7cfa9, 0xc38052, 0xdeb089];
  const hairColors = [0x1c1917, 0x452b18, 0xc89d54, 0x6b3a22, 0x292524];

  function buildLounger(x, z, yaw, towelIdx, sunbatherCfg = null, interactId = null) {
    const lg = new THREE.Group();
    lg.position.set(x, GROUND_Y + 0.17, z);
    lg.rotation.y = yaw;

    // Teak slatted frame
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 2.08), teakMat);
    frame.position.set(0, 0.24, 0);
    lg.add(frame);
    // Angled backrest
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.1, 0.78), teakMat);
    back.position.set(0, 0.48, -0.78);
    back.rotation.x = 0.56;
    lg.add(back);
    // Legs
    for (const sx of [-0.36, 0.36]) {
      for (const sz of [-0.82, 0.82]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.07), teakMat);
        leg.position.set(sx, 0.12, sz);
        lg.add(leg);
      }
    }
    // Plush colorful Miami beach towel
    const mat = towelMats[towelIdx % towelMats.length];
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.56), mat);
    pad.position.set(0, 0.32, 0.22);
    lg.add(pad);
    const backPad = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.72), mat);
    backPad.position.set(0, 0.52, -0.75);
    backPad.rotation.x = 0.56;
    lg.add(backPad);

    if (sunbatherCfg) {
      const bather = createSunbather(sunbatherCfg);
      bather.position.set(0, 0.34, 0.06);
      lg.add(bather);
    } else if (interactId) {
      interactables.push({
        id: interactId,
        type: 'lounger',
        label: '按 E 躺下晒日光浴 ☀️',
        pos: new THREE.Vector3(x, GROUND_Y + 0.11, z),
        yaw,
        sitY: GROUND_Y + 0.52
      });
    }

    group.add(lg);
  }

  function buildMovableUmbrella(x, z, styleIdx, tilt = 0.12) {
    const base = new THREE.Group();
    base.position.set(x, GROUND_Y + 0.16, z);

    // Weighted sand anchor base (movable!)
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.14, 12), whiteWoodMat);
    foot.position.y = 0.07;
    base.add(foot);

    const poleGroup = new THREE.Group();
    poleGroup.rotation.z = tilt;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.75, 8), teakMat);
    pole.position.y = 1.38;
    poleGroup.add(pole);

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(2.15, 0.68, 12, 1, true),
      umbrellaMats[styleIdx % umbrellaMats.length]
    );
    canopy.position.y = 2.55;
    poleGroup.add(canopy);

    // Scalloped fringe trim
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.18, 0.16, 12, 1, true),
      umbrellaMats[styleIdx % umbrellaMats.length]
    );
    rim.position.y = 2.14;
    poleGroup.add(rim);

    // Wooden finial
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mangoMat);
    finial.position.y = 2.92;
    poleGroup.add(finial);

    base.add(poleGroup);
    group.add(base);
    swayingUmbrellas.push({ poleGroup, baseTilt: tilt, phase: styleIdx * 1.13 });
  }

  // Helper: exact yaw facing perpendicularly WEST toward the curved Huangpu River bank!
  function riverFacingYaw(z) {
    const dxEast = getRiverBanks(z + 4).east - getRiverBanks(z - 4).east;
    return Math.atan2(-8, dxEast);
  }

  // Arrange 3 lush Miami beachfront rows: 34 swaying umbrellas + 68 sun loungers, ALL facing the Huangpu River!
  let loungerIdx = 0;
  function placeUmbrellaPair(z, dx, styleIdx, sideTilt) {
    const uPos = beachXY(z, dx);
    buildMovableUmbrella(uPos.x, uPos.z, styleIdx, sideTilt);

    const baseYaw = riverFacingYaw(z);
    for (const dz of [-1.65, 1.65]) {
      const lp = beachXY(z + dz, dx - 0.6);
      const isEmpty = loungerIdx % 4 === 1;
      buildLounger(
        lp.x,
        lp.z,
        baseYaw,
        loungerIdx,
        isEmpty
          ? null
          : {
              skinTone: skinTones[loungerIdx % skinTones.length],
              hairColor: hairColors[loungerIdx % hairColors.length],
              pose: loungerIdx % 3 === 0 ? 'prone' : 'supine',
              gender: loungerIdx % 2 === 0 ? 'male' : 'female',
              sunglasses: true
            },
        isEmpty ? `lounger_${loungerIdx}` : null
      );
      loungerIdx++;
    }

    // Small beach side table with iced tropical cocktail between paired loungers
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.42, 8), whiteWoodMat);
    tbl.position.set(uPos.x - 0.6, GROUND_Y + 0.37, uPos.z);
    group.add(tbl);
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.045, 0.18, 8),
      styleIdx % 2 === 0 ? coralMat : aquaMat
    );
    cup.position.set(uPos.x - 0.6, GROUND_Y + 0.67, uPos.z);
    group.add(cup);
  }

  // Row 1: Front Waterline Row (20 umbrellas, 40 loungers @ dx = 6.5)
  for (let i = 0; i < 20; i++) {
    const z = -404 + i * 8.2;
    placeUmbrellaPair(z, 6.5, i, (i % 2 === 0 ? 1 : -1) * 0.1);
  }

  // Row 2: Mid-Front Golden Sand Row (19 umbrellas, 38 loungers @ dx = 14.2)
  for (let i = 0; i < 19; i++) {
    const z = -400 + i * 8.2;
    placeUmbrellaPair(z, 14.2, i + 2, (i % 2 === 0 ? -1 : 1) * 0.09);
  }

  // Row 3: Mid-Back Golden Sand Row (18 umbrellas, 36 loungers @ dx = 21.8)
  for (let i = 0; i < 18; i++) {
    const z = -396 + i * 8.2;
    placeUmbrellaPair(z, 21.8, i + 4, (i % 2 === 0 ? 1 : -1) * 0.085);
  }

  // Row 4: North & South Open Sunlit Bay Row (8 umbrellas, 16 loungers @ dx = 29.0, clear of Beach Club deck!)
  const row4Zs = [-402, -392, -382, -372, -362, -280, -270, -260];
  row4Zs.forEach((z, idx) => {
    placeUmbrellaPair(z, 29.0, idx + 3, (idx % 2 === 0 ? -1 : 1) * 0.08);
  });

  // =========================================================================
  // 4. TROPICAL PALM HAMMOCK GROVE (7 SWAYING BEACH HAMMOCKS)
  // =========================================================================
  const swayingHammocks = [];
  const hammockCoords = [
    { z: -402, dx: 48, yaw: 0.35, empty: true },
    { z: -395, dx: 56, yaw: -0.25, empty: false },
    { z: -388, dx: 49, yaw: 0.18, empty: true },
    { z: -378, dx: 63, yaw: 0.05, empty: false },
    { z: -256, dx: 48, yaw: -0.32, empty: true },
    { z: -249, dx: 56, yaw: 0.22, empty: false },
    { z: -268, dx: 64, yaw: -0.1, empty: true }
  ];

  hammockCoords.forEach((hc, idx) => {
    const p = beachXY(hc.z, hc.dx);
    const hg = new THREE.Group();
    hg.position.set(p.x, GROUND_Y + 0.1, p.z);
    hg.rotation.y = hc.yaw;

    // Two sturdy driftwood timber posts
    for (const sz of [-1.85, 1.85]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.25, 8), teakMat);
      post.position.set(0, 1.12, sz);
      post.rotation.x = sz < 0 ? -0.1 : 0.1;
      hg.add(post);
    }

    // Swaying hammock sling pivot
    const sling = new THREE.Group();
    sling.position.set(0, 1.55, 0);

    // Curved catenary hammock cloth (3-segment cradle)
    const hMat = umbrellaMats[(idx + 1) % umbrellaMats.length];
    const centerBed = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 1.35), hMat);
    centerBed.position.set(0, -0.68, 0);
    sling.add(centerBed);

    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.05, 0.92), hMat);
      wing.position.set(0, -0.46, s * 1.04);
      wing.rotation.x = s * 0.46;
      sling.add(wing);

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.96, 6), teakMat);
      bar.rotation.z = Math.PI * 0.5;
      bar.position.set(0, -0.25, s * 1.44);
      sling.add(bar);

      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 5), whiteWoodMat);
      rope.position.set(0, -0.1, s * 1.66);
      rope.rotation.x = s * 0.95;
      sling.add(rope);
    }

    if (!hc.empty) {
      const guest = createSunbather({
        skinTone: skinTones[(idx + 1) % skinTones.length],
        hairColor: hairColors[(idx + 2) % hairColors.length],
        pose: 'supine',
        gender: idx % 2 === 0 ? 'female' : 'male',
        sunglasses: true
      });
      guest.position.set(0, -0.64, 0.02);
      sling.add(guest);
    } else {
      interactables.push({
        id: `hammock_${idx}`,
        type: 'hammock',
        label: '按 E 躺进热带吊床摇曳 🏝️',
        pos: new THREE.Vector3(p.x, GROUND_Y + 0.1, p.z),
        yaw: hc.yaw,
        sitY: GROUND_Y + 1.02
      });
    }

    hg.add(sling);
    group.add(hg);
    swayingHammocks.push({ sling, phase: idx * 1.41 });
  });

  // =========================================================================
  // 5. MIAMI BEACH CLUB EXCLUSIVE LOUNGE DECK (z in [-352..-292], dx in [30..66])
  // =========================================================================
  const clubCenter = beachXY(-322, 48);
  const clubGroup = new THREE.Group();
  clubGroup.position.set(clubCenter.x, GROUND_Y, clubCenter.z);
  // Align deck gently with the curved East bank tangent around z = -322
  const pN = beachXY(-352, 48);
  const pS = beachXY(-292, 48);
  const clubAngle = Math.atan2(pS.x - pN.x, pS.z - pN.z);
  clubGroup.rotation.y = clubAngle;

  // High-craft procedural luxury yacht-teak plank floor texture + bump map for Beach Club Deck!
  function makeTeakDeckTextures() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const bc = document.createElement('canvas');
    bc.width = 512;
    bc.height = 512;
    const bctx = bc.getContext('2d');

    ctx.fillStyle = '#9c6b42';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#909090';
    bctx.fillRect(0, 0, 512, 512);

    const plankH = 32;
    const shades = ['#a67549', '#99683f', '#b07e52', '#8f5f39', '#a27146', '#95643c'];
    let s = 31337;
    for (let row = 0; row < 512 / plankH; row++) {
      const y = row * plankH;
      const offset = (row % 2) * 128;
      for (let col = -1; col < 3; col++) {
        const x = col * 256 + offset;
        s = (s * 1664525 + 1013904223) >>> 0;
        ctx.fillStyle = shades[s % shades.length];
        ctx.fillRect(x, y, 254, plankH - 2);

        // Fine organic wood grain streaks
        for (let g = 0; g < 6; g++) {
          s = (s * 1664525 + 1013904223) >>> 0;
          const gy = y + 3 + (s % (plankH - 6));
          ctx.fillStyle = g % 2 === 0 ? 'rgba(65, 38, 18, 0.16)' : 'rgba(235, 198, 152, 0.14)';
          ctx.fillRect(x + 2, gy, 250, 2);
          bctx.fillStyle = g % 2 === 0 ? '#787878' : '#a8a8a8';
          bctx.fillRect(x + 2, gy, 250, 2);
        }
        // Dark yacht-deck caulking seam
        ctx.fillStyle = '#3b2414';
        ctx.fillRect(x + 253, y, 3, plankH);
        bctx.fillStyle = '#202020';
        bctx.fillRect(x + 253, y, 3, plankH);
      }
      ctx.fillStyle = '#3b2414';
      ctx.fillRect(0, y + plankH - 2, 512, 2.5);
      bctx.fillStyle = '#202020';
      bctx.fillRect(0, y + plankH - 2, 512, 2.5);
    }

    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(9, 15);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;

    const bumpMap = new THREE.CanvasTexture(bc);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(9, 15);
    return { map, bumpMap };
  }

  const deckTex = makeTeakDeckTextures();
  const luxuryDeckMat = new THREE.MeshStandardMaterial({
    map: deckTex.map,
    bumpMap: deckTex.bumpMap,
    bumpScale: 0.045,
    roughness: 0.56,
    metalness: 0.06
  });

  // Raised textured luxury teakwood deck (36m wide x 60m long, +0.52m elevation)
  const deckW = 36.0;
  const deckL = 60.0;
  const deckMesh = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.54, deckL), luxuryDeckMat);
  deckMesh.position.set(0, 0.26, 0);
  deckMesh.receiveShadow = true;
  clubGroup.add(deckMesh);

  // Crisp perimeter whitewashed travertine edge coping strips (leaving full textured teak floor visible!)
  const trimN = new THREE.Mesh(new THREE.BoxGeometry(deckW + 0.6, 0.14, 0.55), whiteWoodMat);
  trimN.position.set(0, 0.52, -deckL * 0.5);
  const trimS = trimN.clone();
  trimS.position.z = deckL * 0.5;
  const trimW = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, deckL + 0.6), whiteWoodMat);
  trimW.position.set(-deckW * 0.5, 0.52, 0);
  const trimE = trimW.clone();
  trimE.position.x = deckW * 0.5;
  clubGroup.add(trimN, trimS, trimW, trimE);

  // Entry steps on West (Beachfront VIP Entrance) & East (Promenade Entrance)
  for (const sx of [-deckW * 0.5 - 0.7, deckW * 0.5 + 0.7]) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.26, 9.6), luxuryDeckMat);
    step.position.set(sx, 0.13, 0);
    clubGroup.add(step);
  }

  // --- BOTANICAL TROPICAL PLANTER ENCLOSURE WITH EXCLUSIVE VIP ENTRANCES ---
  const planterBoxMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.65 });
  const clubFoliageMat = new THREE.MeshStandardMaterial({ color: 0x1f7a42, roughness: 0.8 });
  const bollardGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd584,
    emissive: 0xffb84d,
    emissiveIntensity: 1.8
  });

  function addPlanterSegment(px, pz, len, rotY) {
    const pg = new THREE.Group();
    pg.position.set(px, 0.54, pz);
    pg.rotation.y = rotY;

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, len), planterBoxMat);
    box.position.y = 0.34;
    pg.add(box);

    const hedge = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.95, len - 0.12), clubFoliageMat);
    hedge.position.y = 1.08;
    pg.add(hedge);

    // Sculpted tropical foliage mounds + colorful Miami hibiscus/bougainvillea blooms
    const mounds = Math.max(2, Math.floor(len / 2.2));
    for (let m = 0; m < mounds; m++) {
      const mz = -len * 0.5 + (m + 0.5) * (len / mounds);
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), clubFoliageMat);
      puff.scale.set(0.9, 0.85, 1.15);
      puff.position.set(0, 1.55, mz);
      pg.add(puff);
      if (m % 2 === 0) {
        const fl = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 6, 5),
          flowerMats[(m + Math.abs(Math.round(px + pz))) % flowerMats.length]
        );
        fl.position.set((m % 4 === 0 ? 1 : -1) * 0.34, 1.65, mz);
        pg.add(fl);
      }
    }
    clubGroup.add(pg);
  }

  // North & South full botanical planter walls
  addPlanterSegment(0, -deckL * 0.5 + 0.5, deckW - 1.2, Math.PI * 0.5);
  addPlanterSegment(0, deckL * 0.5 - 0.5, deckW - 1.2, Math.PI * 0.5);

  // West & East botanical planter walls with 10m-wide Exclusive VIP Entrances at z in [-5..+5]!
  for (const sx of [-deckW * 0.5 + 0.5, deckW * 0.5 - 0.5]) {
    addPlanterSegment(sx, -17.4, 23.6, 0);
    addPlanterSegment(sx, 17.4, 23.6, 0);

    // Flanking VIP entrance stone pedestals + warm glowing bollards
    for (const gz of [-5.4, 5.4]) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.35, 1.2), planterBoxMat);
      ped.position.set(sx, 1.2, gz);
      clubGroup.add(ped);
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.45, 10), bollardGlowMat);
      lamp.position.set(sx, 2.08, gz);
      clubGroup.add(lamp);
    }
  }

  // Exclusive West Beachfront VIP Entrance Welcome Portal Arch
  const vipArch = new THREE.Group();
  vipArch.position.set(-deckW * 0.5 + 0.5, 0.54, 0);
  for (const gz of [-5.2, 5.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.9, 10), whiteWoodMat);
    post.position.set(0, 1.95, gz);
    vipArch.add(post);
  }
  const vipSignMat = new THREE.MeshStandardMaterial({
    map: makeSignTexture('J&R BEACH CLUB', 'VIP EXCLUSIVE ENTRANCE · 专属入口', '#12182b', '#ff6b9d', '#5ce1e6'),
    emissive: 0xff6b9d,
    emissiveIntensity: 0.42,
    roughness: 0.3
  });
  const vipSign = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 10.8), vipSignMat);
  vipSign.position.set(0, 4.05, 0);
  vipArch.add(vipSign);
  clubGroup.add(vipArch);

  // --- A. Extended Luxury Mosaic Pool (+30% length: 29.2m x 12.6m) with "J&R Lifestyle" Colorful Tile Floor! ---
  const poolCX = -7.8;
  const poolW = 12.6;
  const poolL = 29.2; // +30% longer luxury pool!

  function makePoolMosaicTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 576; // Exact 16:9!
    const ctx = c.getContext('2d');

    // Shimmering turquoise-cobalt mosaic tile grid
    const tile = 16;
    const blues = ['#0c8ea8', '#11a3be', '#0faec9', '#097f9a', '#16bad4', '#0e96b2'];
    let seed = 9012;
    for (let y = 0; y < 576; y += tile) {
      for (let x = 0; x < 1024; x += tile) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        ctx.fillStyle = blues[seed % blues.length];
        ctx.fillRect(x, y, tile - 1, tile - 1);
      }
    }

    // Vibrant Miami coral & gold decorative mosaic border frame
    ctx.strokeStyle = '#ff6b8b';
    ctx.lineWidth = 14;
    ctx.strokeRect(24, 24, 976, 528);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, 940, 492);

    // Colorful Mosaic Lettering: "J&R Lifestyle" across pool floor!
    const text = 'J&R Lifestyle';
    const tilePalette = ['#ff5e8e', '#ffd166', '#ffffff', '#5ce1e6', '#ff9f43', '#c084fc'];
    ctx.font = '900 116px "Helvetica Neue", "Arial Black", sans-serif';
    ctx.textBaseline = 'middle';
    const totalW = ctx.measureText(text).width;
    let cursorX = (1024 - totalW) * 0.5;
    const midY = 294;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const cw = ctx.measureText(ch).width;
      // Deep cobalt tile shadow for ultra-crisp legibility underwater
      ctx.fillStyle = 'rgba(7, 45, 68, 0.72)';
      ctx.fillText(ch, cursorX + 5, midY + 6);
      // Vibrant colorful mosaic letter fill
      ctx.fillStyle = tilePalette[i % tilePalette.length];
      ctx.fillText(ch, cursorX, midY);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2.5;
      ctx.strokeText(ch, cursorX, midY);
      cursorX += cw;
    }

    // Subtle mosaic grout lines overlaid on text so letters look authentically tiled!
    ctx.strokeStyle = 'rgba(10, 70, 92, 0.24)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x < 1024; x += tile) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 576);
      ctx.stroke();
    }
    for (let y = 0; y < 576; y += tile) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  // White marble coping rim surrounding the 16:9 pool
  const poolRimMat = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.35, metalness: 0.08 });
  const rimN = new THREE.Mesh(new THREE.BoxGeometry(poolW + 1.4, 0.24, 0.7), poolRimMat);
  rimN.position.set(poolCX, 0.62, -poolL * 0.5 - 0.35);
  const rimS = rimN.clone();
  rimS.position.z = poolL * 0.5 + 0.35;
  const rimW = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, poolL), poolRimMat);
  rimW.position.set(poolCX - poolW * 0.5 - 0.35, 0.62, 0);
  const rimE = rimW.clone();
  rimE.position.x = poolCX + poolW * 0.5 + 0.35;
  clubGroup.add(rimN, rimS, rimW, rimE);

  // Submerged colorful "J&R Lifestyle" mosaic tile pool floor (cleanly above deckTrim y=0.56, glowing underwater!)
  const mosaicTex = makePoolMosaicTexture();
  const mosaicMat = new THREE.MeshStandardMaterial({
    map: mosaicTex,
    emissiveMap: mosaicTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.12
  });
  const poolFloor = new THREE.Mesh(new THREE.PlaneGeometry(poolL, poolW), mosaicMat);
  poolFloor.rotation.x = -Math.PI * 0.5;
  poolFloor.rotation.z = -Math.PI * 0.5;
  poolFloor.position.set(poolCX, 0.595, 0);
  clubGroup.add(poolFloor);

  // Crystal-clear shimmering turquoise water surface above mosaic floor (depthWrite: false so mosaic pops crisply!)
  const poolWaterMat = new THREE.MeshStandardMaterial({
    color: 0x38f2e8,
    emissive: 0x0ea5a4,
    emissiveIntensity: 0.14,
    roughness: 0.06,
    metalness: 0.18,
    transparent: true,
    opacity: 0.24,
    depthWrite: false
  });
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(poolW, poolL), poolWaterMat);
  poolWater.rotation.x = -Math.PI * 0.5;
  poolWater.position.set(poolCX, 0.72, 0);
  clubGroup.add(poolWater);

  // Stainless-steel poolside entry ladders on North & South east-side corners
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 });
  const ladderZs = [-12.6, 12.6];
  for (const lz of ladderZs) {
    for (const dz of [-0.36, 0.36]) {
      const rail = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 6, 12, Math.PI), chromeMat);
      rail.position.set(poolCX + poolW * 0.5 + 0.05, 0.98, lz + dz);
      clubGroup.add(rail);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.42, 6), chromeMat);
      leg.position.set(poolCX + poolW * 0.5 + 0.37, 0.77, lz + dz);
      clubGroup.add(leg);
    }
  }

  // Giant Iconic Miami Pink Flamingo Pool Float bobbing gently in the north-west corner!
  const flamingo = new THREE.Group();
  flamingo.position.set(poolCX - 3.8, 0.84, -10.5);
  const flamMat = new THREE.MeshStandardMaterial({ color: 0xff4fa3, roughness: 0.25, metalness: 0.08 });
  const flamRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.32, 10, 20), flamMat);
  flamRing.rotation.x = Math.PI * 0.5;
  flamingo.add(flamRing);
  const flamNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.15, 8), flamMat);
  flamNeck.position.set(0, 0.58, -0.95);
  flamNeck.rotation.x = -0.22;
  flamingo.add(flamNeck);
  const flamHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), flamMat);
  flamHead.position.set(0, 1.15, -1.08);
  flamingo.add(flamHead);
  const flamBeak = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.34, 6),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.3 })
  );
  flamBeak.rotation.x = -Math.PI * 0.55;
  flamBeak.position.set(0, 1.12, -1.32);
  flamingo.add(flamBeak);
  clubGroup.add(flamingo);

  // --- A2. 9 DYNAMIC LIVING POOL GUESTS (ALWAYS 5–7 SWIMMERS IN POOL, ENTERING & EXITING!) ---
  const swimSuitColors = [0xff4fa3, 0x22f5e6, 0xffbe3b, 0xff6b6b, 0x38bdf8, 0xa855f7, 0x10b981, 0xf97316, 0xec4899];
  const rippleGeo = new THREE.RingGeometry(0.42, 0.58, 18);
  rippleGeo.rotateX(-Math.PI * 0.5);
  const poolGuests = [];

  for (let i = 0; i < 9; i++) {
    const isFemale = i % 2 === 1;
    const h = createRealisticHuman({
      isFemale,
      outfit: 'swim',
      topColor: swimSuitColors[i],
      bottomColor: swimSuitColors[(i + 3) % swimSuitColors.length],
      skinColor: skinTones[i % skinTones.length],
      hairColor: hairColors[i % hairColors.length],
      scale: isFemale ? 0.96 : 1.03,
      shadow: false
    });

    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xe6ffff,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    });
    const ripple = new THREE.Mesh(rippleGeo, rippleMat);
    ripple.position.y = 0.74;
    clubGroup.add(ripple);

    const startInPool = i < 6; // Start with exactly 6 swimmers in water, 3 on deck!
    const ladderZ = i % 2 === 0 ? -12.6 : 12.6;
    const initX = startInPool
      ? poolCX - 4.0 + ((i * 2.1) % 8.0)
      : poolCX + poolW * 0.5 + 1.8 + (i % 3) * 1.1;
    const initZ = startInPool ? -10.5 + i * 4.1 : -8.0 + (i - 6) * 8.0;

    h.group.position.set(initX, startInPool ? 0.42 : 0.54, initZ);
    clubGroup.add(h.group);

    poolGuests.push({
      human: h,
      ripple,
      rippleMat,
      state: startInPool ? 'swim' : 'deck', // 'swim' | 'exiting' | 'deck' | 'entering'
      x: initX,
      z: initZ,
      yaw: i * 1.1,
      targetX: poolCX + ((i % 3) - 1) * 3.2,
      targetZ: ((i % 5) - 2) * 3.8,
      ladderZ,
      timer: 6 + i * 2.4,
      phase: i * 1.37
    });
  }

  // Swimmer AI Voice Clips (/voices/pool_0..7.mp3)
  const poolVoiceUrls = Array.from({ length: 8 }, (_, i) => `/voices/pool_${i}.mp3`);
  let poolVoiceTimer = 3.5;
  let lastPoolVoiceIdx = -1;
  let activePoolAudio = null;

  function playPoolVoice() {
    if (!soundEngine?.enabled) return;
    if (activePoolAudio && !activePoolAudio.paused && !activePoolAudio.ended) return;
    let idx = Math.floor(Math.random() * poolVoiceUrls.length);
    if (idx === lastPoolVoiceIdx) idx = (idx + 1) % poolVoiceUrls.length;
    lastPoolVoiceIdx = idx;
    try {
      const a = new Audio(poolVoiceUrls[idx]);
      a.volume = 0.72;
      a.play().catch(() => {});
      activePoolAudio = a;
    } catch {
      // ignore autoplay block
    }
  }

  // --- B. 4 Draped Miami VIP Cabanas (White Timber + Flowing Coral/White Curtains + Daybeds) ---
  const curtainMat = new THREE.MeshStandardMaterial({
    color: 0xfff5f8,
    roughness: 0.78,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide
  });
  const cabanaCurtains = [];
  const cabanaSpots = [
    { x: -10.0, z: -23.8 },
    { x: -10.0, z: 23.8 },
    { x: 9.5, z: -23.8 },
    { x: 9.5, z: 23.8 }
  ];
  cabanaSpots.forEach((cs, idx) => {
    const cab = new THREE.Group();
    cab.position.set(cs.x, 0.52, cs.z);

    // 4 white canopy columns + roof beams
    for (const px of [-2.4, 2.4]) {
      for (const pz of [-2.4, 2.4]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.3, 0.18), whiteWoodMat);
        post.position.set(px, 1.65, pz);
        cab.add(post);
      }
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 5.2), whiteWoodMat);
    roof.position.set(0, 3.32, 0);
    cab.add(roof);
    const roofStripe = new THREE.Mesh(
      new THREE.BoxGeometry(5.3, 0.12, 5.3),
      idx % 2 === 0 ? coralMat : aquaMat
    );
    roofStripe.position.set(0, 3.44, 0);
    cab.add(roofStripe);

    // Flowing sheer corner curtains
    for (const side of [-1, 1]) {
      const drape = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 3.1), curtainMat);
      drape.position.set(side * 2.38, 1.65, 1.9);
      cab.add(drape);
      cabanaCurtains.push({ mesh: drape, phase: idx * 1.2 + side });
    }

    // Plush circular daybed + colorful Miami pillows
    const daybed = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.82, 0.46, 18), whiteWoodMat);
    daybed.position.set(0, 0.23, 0);
    cab.add(daybed);
    const cushion = new THREE.Mesh(
      new THREE.CylinderGeometry(1.68, 1.68, 0.14, 18),
      idx % 2 === 0 ? aquaMat : coralMat
    );
    cushion.position.set(0, 0.5, 0);
    cab.add(cushion);

    // Throw pillows
    for (let k = 0; k < 3; k++) {
      const pil = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.36, 0.18),
        k === 1 ? mangoMat : whiteWoodMat
      );
      pil.position.set(-0.7 + k * 0.7, 0.72, -1.1);
      pil.rotation.x = -0.28;
      cab.add(pil);
    }

    clubGroup.add(cab);
  });

  // --- C. Miami Neon DJ Booth & Circular Cocktail Bar (Center-East of Beach Club Deck!) ---
  const barGroup = new THREE.Group();
  barGroup.position.set(9.6, 0.52, 0);

  // Curved turquoise & coral neon bar counter
  const barBase = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.5, 1.15, 24, 1, false, -Math.PI * 0.65, Math.PI * 1.3), aquaMat);
  barBase.position.y = 0.58;
  barGroup.add(barBase);
  const barTop = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 4.7, 0.12, 24, 1, false, -Math.PI * 0.65, Math.PI * 1.3), whiteWoodMat);
  barTop.position.y = 1.18;
  barGroup.add(barTop);

  // Glowing Miami neon strip under bar lip
  const neonPinkMat = new THREE.MeshStandardMaterial({
    color: 0xff4fa3,
    emissive: 0xff4fa3,
    emissiveIntensity: 1.6,
    roughness: 0.2
  });
  const neonCyanMat = new THREE.MeshStandardMaterial({
    color: 0x22f5e6,
    emissive: 0x22f5e6,
    emissiveIntensity: 1.5,
    roughness: 0.2
  });
  const barNeon = new THREE.Mesh(new THREE.TorusGeometry(4.55, 0.06, 8, 32, Math.PI * 1.3), neonPinkMat);
  barNeon.rotation.x = Math.PI * 0.5;
  barNeon.rotation.z = -Math.PI * 0.65;
  barNeon.position.y = 1.08;
  barGroup.add(barNeon);

  // Overhead Miami Beach Club Pergola + Glowing Signboard
  for (const a of [-0.7, 0.7, Math.PI - 0.7, Math.PI + 0.7]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.4, 8), whiteWoodMat);
    col.position.set(Math.cos(a) * 3.8, 2.2, Math.sin(a) * 3.8);
    barGroup.add(col);
  }
  const barRoof = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 5.2, 0.35, 16), whiteWoodMat);
  barRoof.position.y = 4.45;
  barGroup.add(barRoof);

  const clubSignTex = makeSignTexture('MIAMI BEACH CLUB', 'TROPICAL HOUSE · COCKTAILS · CABANAS', '#12182b', '#22f5e6', '#ff6b9d');
  const clubSignMat = new THREE.MeshStandardMaterial({
    map: clubSignTex,
    emissiveMap: clubSignTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.72,
    roughness: 0.88,
    metalness: 0.02
  });
  const clubSign = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.45, 7.6), clubSignMat);
  clubSign.position.set(-5.35, 5.25, 0);
  barGroup.add(clubSign);

  // DJ Deck & Animated DJ
  const djDesk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 2.6), whiteWoodMat);
  djDesk.position.set(-2.2, 0.52, 0);
  barGroup.add(djDesk);
  const djTrim = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 2.65), neonCyanMat);
  djTrim.position.set(-2.2, 0.95, 0);
  barGroup.add(djTrim);

  const dj = createRealisticHuman({
    isFemale: false,
    outfit: 'casual',
    topColor: 0xff4fa3,
    bottomColor: 0xffffff,
    skinColor: 0xdca478,
    scale: 1.04
  });
  dj.group.position.set(-1.3, 0, 0);
  dj.group.rotation.y = -Math.PI * 0.5;
  barGroup.add(dj.group);

  // Bar stools around the curved cocktail bar
  for (let s = 0; s < 7; s++) {
    const a = -1.6 + s * 0.53;
    const sx = Math.cos(a) * 5.25;
    const sz = Math.sin(a) * 5.25;
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10), s % 2 === 0 ? coralMat : mangoMat);
    stool.position.set(sx, 0.84, sz);
    barGroup.add(stool);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.84, 6), whiteWoodMat);
    stem.position.set(sx, 0.42, sz);
    barGroup.add(stem);
  }
  clubGroup.add(barGroup);

  // 2 Glow-Up Beach Fire Bowls flanking the plunge pool!
  const fireFlames = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xff7b29, transparent: true, opacity: 0.92 });
  for (const fz of [-16.6, 16.6]) {
    const bowl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.42, 0.48, 14),
      new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.65 })
    );
    bowl.position.set(poolCX, 0.76, fz);
    clubGroup.add(bowl);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.85, 8), flameMat);
    flame.position.set(poolCX, 1.32, fz);
    clubGroup.add(flame);
    fireFlames.push(flame);
  }

    // Warm overhead festive string light bulbs across the Beach Club deck
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
  const bulbGeo = new THREE.SphereGeometry(0.11, 6, 5);
  const stringBulbs = [];
  for (let row = -1; row <= 1; row++) {
    for (let b = 0; b < 9; b++) {
      const t = b / 8;
      const bx = -13 + t * 24;
      const sag = Math.sin(t * Math.PI) * 0.75;
      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(bx, 4.65 - sag, row * 12);
      clubGroup.add(bulb);
      stringBulbs.push(bulb);
    }
  }

  // --- D. RICH MIAMI RESORT SOFT FURNISHINGS (POOLSIDE DAYBEDS, VIP SOFA LOUNGE, LANTERNS & PLANTS) ---
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6be68, roughness: 0.28, metalness: 0.85 });
  const rugMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc8, roughness: 0.92 });
  const lanternGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe29a,
    emissive: 0xffb347,
    emissiveIntensity: 1.65
  });

  // 1) 8 Poolside Luxury White-Teak Daybeds + 4 Resort Parasols + Champagne Side Tables!
  const deckDaybedSpecs = [
    { x: 1.8, z: -9.8, yaw: -Math.PI * 0.5, c: coralMat },
    { x: 1.8, z: -6.4, yaw: -Math.PI * 0.5, c: aquaMat },
    { x: 1.8, z: 6.4, yaw: -Math.PI * 0.5, c: mangoMat },
    { x: 1.8, z: 9.8, yaw: -Math.PI * 0.5, c: coralMat },
    { x: -1.8, z: -18.2, yaw: 0, c: aquaMat },
    { x: 1.6, z: -18.2, yaw: 0, c: coralMat },
    { x: -1.8, z: 18.2, yaw: Math.PI, c: mangoMat },
    { x: 1.6, z: 18.2, yaw: Math.PI, c: aquaMat }
  ];
  deckDaybedSpecs.forEach((db, idx) => {
    const g = new THREE.Group();
    g.position.set(db.x, 0.54, db.z);
    g.rotation.y = db.yaw;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 2.2), whiteWoodMat);
    base.position.y = 0.14;
    g.add(base);
    const matt = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 2.08), db.c);
    matt.position.y = 0.34;
    g.add(matt);
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.42), whiteWoodMat);
    pillow.position.set(0, 0.48, -0.78);
    pillow.rotation.x = 0.32;
    g.add(pillow);

    // Side marble table with champagne bucket every pair
    if (idx % 2 === 0) {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.46, 12), whiteWoodMat);
      tbl.position.set(0.92, 0.23, 0);
      g.add(tbl);
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.24, 10), chromeMat);
      bucket.position.set(0.92, 0.58, 0);
      g.add(bucket);
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.045, 0.28, 8),
        new THREE.MeshStandardMaterial({ color: 0x165b33, roughness: 0.2 })
      );
      bottle.position.set(0.92, 0.72, 0);
      bottle.rotation.z = 0.2;
      g.add(bottle);

      // Crisp white resort parasol shading each daybed pair
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.65, 8), whiteWoodMat);
      pole.position.set(0.92, 1.32, -0.2);
      g.add(pole);
      const para = new THREE.Mesh(new THREE.ConeGeometry(1.85, 0.55, 10, 1, true), whiteWoodMat);
      para.position.set(0.92, 2.52, -0.2);
      g.add(para);
    }
    clubGroup.add(g);
  });

  // 2) North-East VIP Sectional Sofa Lounge (x = +9.8, z = -13.2)
  const sofaLounge = new THREE.Group();
  sofaLounge.position.set(9.8, 0.54, -13.2);
  const rug = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.04, 6.2), rugMat);
  rug.position.y = 0.02;
  sofaLounge.add(rug);
  // U-shaped plush outdoor sofa
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.78, 1.05), whiteWoodMat);
  sofaBack.position.set(0, 0.4, -2.1);
  sofaLounge.add(sofaBack);
  const sofaBackCush = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.22, 0.92), aquaMat);
  sofaBackCush.position.set(0, 0.52, -1.95);
  sofaLounge.add(sofaBackCush);
  for (const sx of [-2.4, 2.4]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.78, 3.8), whiteWoodMat);
    wing.position.set(sx, 0.4, -0.1);
    sofaLounge.add(wing);
    const wCush = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.22, 3.5), aquaMat);
    wCush.position.set(sx, 0.52, -0.1);
    sofaLounge.add(wCush);
  }
  // Coral & mango throw pillows on sofa
  for (let p = -2; p <= 2; p++) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.16), p % 2 === 0 ? coralMat : mangoMat);
    pil.position.set(p * 1.0, 0.76, -2.25);
    pil.rotation.x = -0.2;
    sofaLounge.add(pil);
  }
  // Low marble coffee table with fruit platter & cocktails
  const coffeeTbl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 1.5), whiteWoodMat);
  coffeeTbl.position.set(0, 0.2, 0.1);
  sofaLounge.add(coffeeTbl);
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 0.08, 12), goldMat);
  platter.position.set(-0.45, 0.43, 0.1);
  sofaLounge.add(platter);
  for (let k = 0; k < 3; k++) {
    const drink = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.04, 0.2, 8),
      k === 0 ? coralMat : k === 1 ? aquaMat : mangoMat
    );
    drink.position.set(0.35 + k * 0.28, 0.5, 0.05 + (k % 2) * 0.22);
    sofaLounge.add(drink);
  }
  clubGroup.add(sofaLounge);

  // 3) 10 Potted Tropical Ceramic Planters & Warm Glowing Rattan Floor Lanterns across the Deck!
  const potSpots = [
    [-14.8, -16.2], [-14.8, 16.2], [-4.5, -24.0], [-4.5, 24.0],
    [4.6, -24.0], [4.6, 24.0], [14.8, -16.8], [14.8, -8.5],
    [14.8, 8.5], [14.8, 18.8]
  ];
  potSpots.forEach(([px, pz], idx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.32, 0.68, 10), whiteWoodMat);
    pot.position.set(px, 0.88, pz);
    clubGroup.add(pot);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), clubFoliageMat);
    bush.position.set(px, 1.52, pz);
    clubGroup.add(bush);
    // Warm glowing rattan floor lantern beside every second planter
    if (idx % 2 === 0) {
      const lant = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.56, 8), lanternGlowMat);
      lant.position.set(px + (px > 0 ? -0.75 : 0.75), 0.82, pz);
      clubGroup.add(lant);
    }
  });

  // --- E. LUXURY BUBBLING JACUZZI SPA AREA (South-East Terrace: x = +10.2, z = +13.4) ---
  const jacX = 10.2;
  const jacZ = 13.4;
  const jacGroup = new THREE.Group();
  jacGroup.position.set(jacX, 0.54, jacZ);

  // Raised circular white-travertine & warm teak spa surround + curved steps
  const jacOuter = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.6, 0.86, 24), whiteWoodMat);
  jacOuter.position.y = 0.43;
  jacGroup.add(jacOuter);
  const jacTeakTrim = new THREE.Mesh(new THREE.TorusGeometry(3.42, 0.14, 8, 28), teakMat);
  jacTeakTrim.rotation.x = Math.PI * 0.5;
  jacTeakTrim.position.y = 0.86;
  jacGroup.add(jacTeakTrim);
  const jacStep = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 2.4), teakMat);
  jacStep.position.set(-3.7, 0.21, 0);
  jacGroup.add(jacStep);

  // Warm illuminated turquoise-gold Jacuzzi water
  const jacWaterMat = new THREE.MeshStandardMaterial({
    color: 0x3ef5ec,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.55,
    roughness: 0.1,
    transparent: true,
    opacity: 0.78
  });
  const jacWater = new THREE.Mesh(new THREE.CylinderGeometry(2.92, 2.92, 0.14, 24), jacWaterMat);
  jacWater.position.y = 0.78;
  jacGroup.add(jacWater);

  // Illuminated Jacuzzi Spa resort sign behind the tub
  const jacSignMat = new THREE.MeshStandardMaterial({
    map: makeSignTexture('J&R JACUZZI SPA', '恒温按摩泡池 · HYDROTHERAPY', '#0f2936', '#38f2e8', '#ffe066'),
    emissive: 0x38f2e8,
    emissiveIntensity: 0.38,
    roughness: 0.3
  });
  const jacSign = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, 4.4), jacSignMat);
  jacSign.position.set(3.85, 2.35, 0);
  jacGroup.add(jacSign);
  for (const sz of [-1.7, 1.7]) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.1, 8), whiteWoodMat);
    sp.position.set(3.85, 1.05, sz);
    jacGroup.add(sp);
  }

  // Animated bubbling foam jets & warm rising spa steam particles!
  const jacBubbleCount = 90;
  const jacBubblePos = new Float32Array(jacBubbleCount * 3);
  const jacBubbleMeta = [];
  for (let b = 0; b < jacBubbleCount; b++) {
    const a = (b / jacBubbleCount) * Math.PI * 2 * 5;
    const r = 0.5 + (b % 7) * 0.34;
    jacBubblePos[b * 3] = Math.cos(a) * r;
    jacBubblePos[b * 3 + 1] = 0.85 + (b % 5) * 0.22;
    jacBubblePos[b * 3 + 2] = Math.sin(a) * r;
    jacBubbleMeta.push({
      bx: Math.cos(a) * r,
      bz: Math.sin(a) * r,
      spd: 0.45 + (b % 4) * 0.18
    });
  }
  const jacBubbleGeo = new THREE.BufferGeometry();
  jacBubbleGeo.setAttribute('position', new THREE.BufferAttribute(jacBubblePos, 3));
  const jacBubbles = new THREE.Points(
    jacBubbleGeo,
    new THREE.PointsMaterial({
      color: 0xeaffff,
      size: 0.24,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    })
  );
  jacGroup.add(jacBubbles);

  // 3 Guests relaxing & soaking happily inside the Jacuzzi!
  const jacGuestAngles = [0.6, 2.5, 4.4];
  jacGuestAngles.forEach((ang, gi) => {
    const jg = createRealisticHuman({
      isFemale: gi === 1,
      outfit: 'swim',
      topColor: gi === 0 ? 0xff4fa3 : gi === 1 ? 0xffe066 : 0x22f5e6,
      bottomColor: 0x1e293b,
      skinColor: skinTones[(gi + 2) % skinTones.length],
      hairColor: hairColors[(gi + 1) % hairColors.length],
      pose: 'seated',
      scale: gi === 1 ? 0.96 : 1.02,
      shadow: false
    });
    jg.group.position.set(Math.cos(ang) * 2.05, 0.38, Math.sin(ang) * 2.05);
    jg.group.rotation.y = Math.atan2(-Math.cos(ang), -Math.sin(ang));
    jacGroup.add(jg.group);
  });

  clubGroup.add(jacGroup);

  // Register Jacuzzi as an E-key interactive soaking spot (world coordinates)!
  const jacWorldPos = new THREE.Vector3(jacX, 0.54, jacZ);
  jacWorldPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), clubAngle).add(new THREE.Vector3(clubCenter.x, GROUND_Y, clubCenter.z));
  interactables.push({
    id: 'beach_club_jacuzzi',
    type: 'jacuzzi',
    label: '按 E 泡进 J&R 恒温按摩泡池 🫧',
    pos: jacWorldPos,
    yaw: -Math.PI * 0.5,
    sitY: GROUND_Y + 0.72
  });

  // --- F. 3 ROAMING BEACH CLUB WAITERS CARRYING SILVER COCKTAIL TRAYS ---
  const clubWaiters = [];
  const waiterRoutes = [
    // Waiter 1: Cocktail Bar -> Poolside Daybeds -> North Cabanas -> VIP Sofa Lounge
    [
      { x: 4.4, z: -2.0 }, { x: 3.4, z: -8.5 }, { x: -2.5, z: -16.8 },
      { x: 5.5, z: -17.0 }, { x: 6.2, z: -11.2 }, { x: 4.6, z: -4.2 }
    ],
    // Waiter 2: Cocktail Bar -> South Poolside Daybeds -> Jacuzzi Spa -> South Cabanas
    [
      { x: 4.4, z: 2.2 }, { x: 3.4, z: 8.5 }, { x: 5.6, z: 13.4 },
      { x: 4.8, z: 19.5 }, { x: -2.5, z: 17.0 }, { x: 3.8, z: 5.5 }
    ],
    // Waiter 3: East Promenade Bar Side -> North Sofa Lounge -> Jacuzzi Spa Perimeter
    [
      { x: 14.2, z: -2.0 }, { x: 13.8, z: -12.0 }, { x: 9.8, z: -18.5 },
      { x: 14.2, z: -6.5 }, { x: 14.2, z: 6.5 }, { x: 6.2, z: 9.2 }
    ]
  ];

  waiterRoutes.forEach((wps, wi) => {
    const srv = createRealisticHuman({
      isFemale: wi === 1,
      outfit: 'casual',
      topColor: 0xffffff,
      bottomColor: wi === 0 ? 0x20d9c2 : wi === 1 ? 0xff5e7e : 0x1e293b,
      skinColor: skinTones[(wi + 3) % skinTones.length],
      hairColor: hairColors[wi % hairColors.length],
      scale: wi === 1 ? 0.97 : 1.03,
      shadow: false
    });

    // Silver serving tray held in front with colorful Miami cocktails & champagne flutes!
    const trayGroup = new THREE.Group();
    trayGroup.position.set(0.0, 1.08, 0.44);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.035, 14), chromeMat);
    trayGroup.add(tray);
    const drinkCols = [coralMat, aquaMat, mangoMat];
    for (let d = 0; d < 3; d++) {
      const da = (d / 3) * Math.PI * 2;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.035, 0.2, 8), drinkCols[(d + wi) % 3]);
      glass.position.set(Math.cos(da) * 0.14, 0.12, Math.sin(da) * 0.14);
      trayGroup.add(glass);
    }
    srv.group.add(trayGroup);
    srv.group.position.set(wps[0].x, 0.54, wps[0].z);
    clubGroup.add(srv.group);

    clubWaiters.push({
      human: srv,
      wps,
      wpIdx: 1,
      x: wps[0].x,
      z: wps[0].z,
      yaw: 0,
      pause: wi * 1.5,
      phase: wi * 2.1
    });
  });

  group.add(clubGroup);

  // =========================================================================
  // 6. 5-STAR BOTANICAL OPEN-AIR SHOWER SANCTUARY (z in [-381..-357], dx in [36..58])
  // =========================================================================
  const showerCenter = beachXY(-369, 47);
  const showerGroup = new THREE.Group();
  showerGroup.position.set(showerCenter.x, GROUND_Y + 0.14, showerCenter.z);

  // Elevated cream-travertine stone terrace + recessed dark river-slate pebble drainage channel + warm LED trim!
  const travertineMat = new THREE.MeshStandardMaterial({ color: 0xeae1d3, roughness: 0.58, metalness: 0.04 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x3a4046, roughness: 0.85, metalness: 0.08 });
  const warmLedMat = new THREE.MeshStandardMaterial({
    color: 0xffe2a8,
    emissive: 0xffb84d,
    emissiveIntensity: 1.45
  });
  const amberBottleMat = new THREE.MeshStandardMaterial({ color: 0x6b3a12, roughness: 0.2, metalness: 0.15 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe0b868, roughness: 0.22, metalness: 0.92 });

  const showerTerrace = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.26, 22.8), travertineMat);
  showerTerrace.position.set(0, 0.13, 0);
  showerTerrace.receiveShadow = true;
  showerGroup.add(showerTerrace);

  // Dark basalt river-pebble drainage trough under the shower alcoves
  const pebbleTrough = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.06, 20.6), darkSlateMat);
  pebbleTrough.position.set(1.2, 0.26, 0);
  showerGroup.add(pebbleTrough);

  // Recessed warm LED step glow along the West entrance edge
  const ledStripW = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 22.2), warmLedMat);
  ledStripW.position.set(-6.8, 0.23, 0);
  showerGroup.add(ledStripW);

  // Architectural Open-Sky Teak Pergola Frame & Overhead Sun-Filter Slats!
  for (const px of [-5.8, 3.6]) {
    for (const pz of [-10.4, -3.5, 3.5, 10.4]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.35, 0.42), travertineMat);
      col.position.set(px, 1.9, pz);
      showerGroup.add(col);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 21.4), teakMat);
    beam.position.set(px, 3.55, 0);
    showerGroup.add(beam);
  }
  for (let lz = -10.2; lz <= 10.2; lz += 0.95) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.14, 0.12), teakMat);
    slat.position.set(-1.1, 3.66, lz);
    showerGroup.add(slat);
  }

  // Luxury backlit brushed-gold & slate resort entrance fascia signboard
  const showerSignTex = makeSignTexture('J&R BOTANICAL SHOWERS', '奢华露天热带淋浴境 · RAIN & SPA RINSE', '#1c2428', '#e6be68', '#fff8eb');
  const showerSignMat = new THREE.MeshStandardMaterial({
    map: showerSignTex,
    emissiveMap: showerSignTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.55,
    roughness: 0.72
  });
  const showerSign = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 6.2), showerSignMat);
  showerSign.position.set(-6.02, 3.38, 0);
  showerGroup.add(showerSign);

  // Solid Teak Changing Bench & Rolled White Luxury Spa Towel Valet Station on West promenade!
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 3.6), luxuryDeckMat);
  bench.position.set(-4.2, 0.5, -6.2);
  showerGroup.add(bench);

  const towelCab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.65, 2.2), teakMat);
  towelCab.position.set(-4.2, 1.08, 6.2);
  showerGroup.add(towelCab);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      const towelRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.45, 8), whiteWoodMat);
      towelRoll.rotation.z = Math.PI * 0.5;
      towelRoll.position.set(-4.52, 0.72 + r * 0.36, 5.45 + c * 0.48);
      showerGroup.add(towelRoll);
    }
  }

  // 6 Private Resort Shower Alcoves (fluted travertine back wall, slatted cedar privacy screens, backlit Aesop niches, champagne-gold rain heads & lush plants!)
  const waterDropsCount = 6 * 45;
  const dropPositions = new Float32Array(waterDropsCount * 3);
  const dropMeta = [];
  let dropCursor = 0;

  for (let s = 0; s < 6; s++) {
    const sz = -8.5 + s * 3.4;

    // Warm slatted teak duckboard inside each alcove
    const duckboard = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 2.4), luxuryDeckMat);
    duckboard.position.set(0.95, 0.3, sz);
    showerGroup.add(duckboard);

    // Fluted travertine back feature wall with subtle vertical warm LED strip
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.85, 3.1), travertineMat);
    backPanel.position.set(2.85, 1.68, sz);
    showerGroup.add(backPanel);
    const backGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.55, 0.08), warmLedMat);
    backGlow.position.set(2.68, 1.65, sz - 1.38);
    showerGroup.add(backGlow);

    // Recessed glowing toiletry niche with 3 luxury amber Aesop-style bottles!
    const nicheBg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.85), darkSlateMat);
    nicheBg.position.set(2.7, 1.45, sz + 0.75);
    showerGroup.add(nicheBg);
    const nicheLight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.82), warmLedMat);
    nicheLight.position.set(2.7, 1.64, sz + 0.75);
    showerGroup.add(nicheLight);
    for (let b = 0; b < 3; b++) {
      const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8), amberBottleMat);
      bottle.position.set(2.64, 1.36, sz + 0.52 + b * 0.22);
      showerGroup.add(bottle);
    }

    // Architectural slatted cedar-teak privacy divider between stalls
    for (let sl = 0; sl < 5; sl++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, 0.14), teakMat);
      slat.position.set(0.25 + sl * 0.58, 1.48, sz - 1.7);
      showerGroup.add(slat);
    }

    // Lush tropical botanical planter tucked behind/beside each stall
    const plantPot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.75), travertineMat);
    plantPot.position.set(4.55, 0.54, sz);
    showerGroup.add(plantPot);
    const plantCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.72, 0), clubFoliageMat);
    plantCrown.scale.set(1.0, 1.35, 1.0);
    plantCrown.position.set(4.55, 1.38, sz);
    showerGroup.add(plantCrown);

    // Brushed champagne-gold oversized rain showerhead + riser + mixer + foot-rinse spout!
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.25, 8), brassMat);
    pipe.position.set(2.52, 1.52, sz);
    showerGroup.add(pipe);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.95, 8), brassMat);
    arm.rotation.z = Math.PI * 0.5;
    arm.position.set(2.05, 2.62, sz);
    showerGroup.add(arm);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.06, 16), brassMat);
    head.position.set(1.58, 2.58, sz);
    showerGroup.add(head);
    const mixer = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 10), brassMat);
    mixer.rotation.z = Math.PI * 0.5;
    mixer.position.set(2.62, 1.38, sz);
    showerGroup.add(mixer);
    const footTap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.32, 6), brassMat);
    footTap.rotation.z = Math.PI * 0.5;
    footTap.position.set(2.45, 0.65, sz);
    showerGroup.add(footTap);

    // Register stall as interactive E-key luxury open-air shower!
    const worldShowerPos = new THREE.Vector3(showerCenter.x + 1.35, GROUND_Y + 0.42, showerCenter.z + sz);
    interactables.push({
      id: `shower_${s}`,
      type: 'shower',
      label: '按 E 享受奢华热带露天淋浴 🚿',
      pos: worldShowerPos,
      yaw: -Math.PI * 0.5,
      sitY: GROUND_Y + 0.42
    });

    // Seed animated falling rain-shower droplets for this alcove
    for (let d = 0; d < 45; d++) {
      const a = (d / 45) * Math.PI * 2 * 3;
      const r = (d % 5) * 0.058;
      const y = 0.35 + ((d * 0.19) % 2.15);
      dropPositions[dropCursor * 3] = 1.58 + Math.cos(a) * r;
      dropPositions[dropCursor * 3 + 1] = y;
      dropPositions[dropCursor * 3 + 2] = sz + Math.sin(a) * r;
      dropMeta.push({
        baseX: 1.58 + Math.cos(a) * r,
        baseZ: sz + Math.sin(a) * r,
        speed: 2.9 + (d % 4) * 0.45
      });
      dropCursor++;
    }
  }

  const dropGeo = new THREE.BufferGeometry();
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPositions, 3));
  const dropMat = new THREE.PointsMaterial({
    color: 0xd8f8ff,
    size: 0.14,
    transparent: true,
    opacity: 0.78,
    depthWrite: false
  });
  const showerParticles = new THREE.Points(dropGeo, dropMat);
  showerGroup.add(showerParticles);
  group.add(showerGroup);

  // =========================================================================
  // 7. THAI NIGHT-MARKET STYLE GLOBAL WATERFRONT FOOD PLAZA (全球海滨美食夜市广场!)
  // =========================================================================
  const kioskPos = beachXY(-274, 50);
  const marketGroup = new THREE.Group();
  marketGroup.position.set(kioskPos.x, GROUND_Y + 0.16, kioskPos.z);

  // Warm beach-resort textured teak boardwalk deck matching the Beach Club & golden sand (zero harsh dark slab!)
  const plazaSlab = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.16, 29.2), luxuryDeckMat);
  plazaSlab.position.y = 0.06;
  plazaSlab.receiveShadow = true;
  marketGroup.add(plazaSlab);

  // Soft whitewashed travertine low border trim & woven rattan corner planters blending seamlessly into golden sand!
  for (const [bx, bz, bw, bd] of [
    [0, -14.7, 25.8, 0.45],
    [0, 14.7, 25.8, 0.45],
    [12.7, 0, 0.45, 29.8]
  ]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.18, bd), planterBoxMat);
    curb.position.set(bx, 0.08, bz);
    marketGroup.add(curb);
  }
  // Low tropical hibiscus & palm corner planters softening the beach-to-market transition
  for (const [px, pz] of [[-12.2, -13.8], [-12.2, 13.8], [-12.2, -6.2], [-12.2, 6.2], [11.8, -13.8], [11.8, 13.8]]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.44, 0.58, 10), planterBoxMat);
    pot.position.set(px, 0.38, pz);
    marketGroup.add(pot);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 0), clubFoliageMat);
    bush.position.set(px, 0.98, pz);
    marketGroup.add(bush);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 5), flowerMats[Math.abs(Math.round(px + pz)) % flowerMats.length]);
    fl.position.set(px - 0.35, 1.15, pz);
    marketGroup.add(fl);
  }

  // Night-Market Welcome Entry Arch on West (Beach-facing) entrance
  const nmArch = new THREE.Group();
  nmArch.position.set(-12.6, 0.12, 0);
  for (const az of [-4.4, 4.4]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 4.6, 8), teakMat);
    pole.position.set(0, 2.3, az);
    nmArch.add(pole);
  }
  const nmSignMat = new THREE.MeshStandardMaterial({
    map: makeSignTexture('GLOBAL NIGHT MARKET', '陆家嘴滨江 · 全球海滨美食夜市 🍢', '#1c1228', '#ff9f1c', '#ffe066'),
    emissive: 0xff8533,
    emissiveIntensity: 0.55,
    roughness: 0.3
  });
  const nmSign = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.45, 9.6), nmSignMat);
  nmSign.position.set(0, 4.6, 0);
  nmArch.add(nmSign);
  marketGroup.add(nmArch);

  // 6 Global Street-Food Stalls (Thai, Japanese Yatai, Mexican Taco, Italian Pizza/Gelato, Turkish Kebab, Tropical Coconut Bar)
  const stallDefs = [
    // East row (3 stalls facing West into courtyard)
    {
      x: 9.6, z: -8.6, rotY: -Math.PI * 0.5,
      title: '🇹🇭 泰式火山排骨', sub: 'THAI NIGHT BITES · 芒果糯米饭 · 冬阴功',
      bg: '#8a1c38', accent: '#ffd166', canopyIdx: 3, chefTop: 0xff6b35, hasGrill: true
    },
    {
      x: 9.6, z: 0.0, rotY: -Math.PI * 0.5,
      title: '🇯🇵 东京海鲜屋台', sub: 'TOKYO YATAI · 和牛串 · 章鱼小丸子',
      bg: '#7f1d1d', accent: '#fde047', canopyIdx: 0, chefTop: 0x1e293b, hasGrill: true
    },
    {
      x: 9.6, z: 8.6, rotY: -Math.PI * 0.5,
      title: '🇲🇽 墨西哥塔可吧', sub: 'TACO LOCO · 炭烤TACO · 冰玛格丽特',
      bg: '#0f5132', accent: '#ffbe3b', canopyIdx: 2, chefTop: 0xf59e0b, hasGrill: false
    },
    // South row (2 stalls facing North into courtyard)
    {
      x: -4.6, z: 12.2, rotY: Math.PI,
      title: '🇮🇹 意式披萨Gelato', sub: 'NAPOLI PIZZA · 窑炉披萨 · 手工冰淇淋',
      bg: '#134e4a', accent: '#ff7eb6', canopyIdx: 1, chefTop: 0xffffff, hasGrill: false
    },
    {
      x: 3.6, z: 12.2, rotY: Math.PI,
      title: '🇹🇷 土耳其烤肉卷', sub: 'ISTANBUL KEBAB · 旋转烤肉 · 土耳其冰激凌',
      bg: '#78350f', accent: '#38e8ff', canopyIdx: 2, chefTop: 0xef4444, hasGrill: true
    },
    // North row (1 tropical drinks & coconut stall facing South)
    {
      x: 0.8, z: -12.2, rotY: 0,
      title: '🥥 热带鲜椰精酿', sub: 'TROPICAL BAR · 冰鲜椰青 · 精酿 · 莫吉托',
      bg: '#3b0764', accent: '#22f5e6', canopyIdx: 4, chefTop: 0x22f5e6, hasGrill: false
    }
  ];

  const stallSmokeOrigins = [];
  const warmCounterMat = new THREE.MeshStandardMaterial({ color: 0xf6efe6, roughness: 0.55 });
  const woodStallMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.82 });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    emissive: 0xff4500,
    emissiveIntensity: 2.2
  });

  stallDefs.forEach((sd, si) => {
    const sg = new THREE.Group();
    sg.position.set(sd.x, 0.12, sd.z);
    sg.rotation.y = sd.rotY;

    // Open-front wooden Thai night-market stall frame (6.6m wide x 3.2m deep)
    const counter = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.08, 0.95), woodStallMat);
    counter.position.set(0, 0.54, 1.15);
    sg.add(counter);
    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.12, 1.15), warmCounterMat);
    topSlab.position.set(0, 1.12, 1.15);
    sg.add(topSlab);

    // Back wall + 4 corner tent posts
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.75, 0.18), woodStallMat);
    backWall.position.set(0, 1.38, -1.35);
    sg.add(backWall);
    for (const px of [-3.1, 3.1]) {
      for (const pz of [-1.3, 1.3]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 3.05, 6), teakMat);
        post.position.set(px, 1.52, pz);
        sg.add(post);
      }
    }

    // Colorful pitched striped night-market tent canopy
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.9, 1.15, 4),
      umbrellaMats[sd.canopyIdx % umbrellaMats.length]
    );
    roof.rotation.y = Math.PI * 0.25;
    roof.scale.set(1.18, 1.0, 0.65);
    roof.position.set(0, 3.52, 0);
    sg.add(roof);

    // Glowing stall menu signboard above counter
    const signMat = new THREE.MeshStandardMaterial({
      map: makeSignTexture(sd.title, sd.sub, sd.bg, sd.accent, '#ffffff'),
      emissive: new THREE.Color(sd.accent),
      emissiveIntensity: 0.34,
      roughness: 0.3
    });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(5.9, 1.05, 0.18), signMat);
    signBoard.position.set(0, 2.88, 1.38);
    sg.add(signBoard);

    // Food props on counter (glowing BBQ grill / colorful trays / tropical coconuts / gelato tubs)
    if (sd.hasGrill) {
      const grill = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 0.65), new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.5 }));
      grill.position.set(-1.3, 1.3, 1.15);
      sg.add(grill);
      const coals = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.48), emberMat);
      coals.position.set(-1.3, 1.44, 1.15);
      sg.add(coals);
      // Record local plaza position for rising BBQ grill smoke wisps!
      const wp = new THREE.Vector3(-1.3, 1.65, 1.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), sd.rotY);
      stallSmokeOrigins.push({ x: sd.x + wp.x, y: 1.75, z: sd.z + wp.z });
    }
    for (let f = 0; f < 4; f++) {
      const dish = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.2, 0.12, 8),
        f % 2 === 0 ? mangoMat : coralMat
      );
      dish.position.set(0.3 + f * 0.62, 1.24, 1.18);
      sg.add(dish);
    }

    // Animated stall chef / vendor behind the counter
    const vendor = createRealisticHuman({
      isFemale: si % 2 === 1,
      outfit: 'casual',
      topColor: sd.chefTop,
      bottomColor: 0x1e293b,
      skinColor: skinTones[si % skinTones.length],
      hairColor: hairColors[si % hairColors.length],
      scale: si % 2 === 1 ? 0.96 : 1.02,
      shadow: false
    });
    vendor.group.position.set(0.1, 0, 0.25);
    sg.add(vendor.group);

    marketGroup.add(sg);
  });

  // --- OVERHEAD THAI NIGHT MARKET COLORFUL PAPER LANTERNS & WARM STRING LIGHTS ---
  const lanternPalette = [0xff4d6d, 0xffbe0b, 0x2ec4b6, 0xff7b00, 0xd946ef, 0xffe066];
  const lanternMats = lanternPalette.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 1.45,
        roughness: 0.45
      })
  );
  const marketLanterns = [];
  const lanternGeo = new THREE.SphereGeometry(0.36, 10, 8);
  lanternGeo.scale(1.0, 1.28, 1.0);

  // 4 tall timber string-light corner poles
  for (const [px, pz] of [[-11.5, -12.5], [11.5, -12.5], [-11.5, 12.5], [11.5, 12.5]]) {
    const mp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 5.6, 6), teakMat);
    mp.position.set(px, 2.8, pz);
    marketGroup.add(mp);
  }
  // 24 glowing Thai night-market lanterns hanging from overhead catenary wires!
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x2b2420 });
  for (let row = 0; row < 4; row++) {
    const lz = -9.0 + row * 6.0;
    const wirePts = [];
    for (let col = 0; col < 6; col++) {
      const t = col / 5;
      const lx = -9.5 + t * 18.0;
      const sag = Math.sin(t * Math.PI) * 0.72;
      wirePts.push(new THREE.Vector3(lx, 5.28 - sag, lz));
      const lMesh = new THREE.Mesh(lanternGeo, lanternMats[(row * 3 + col) % lanternMats.length]);
      lMesh.position.set(lx, 4.92 - sag, lz);
      marketGroup.add(lMesh);
      marketLanterns.push({ mesh: lMesh, phase: row * 1.1 + col * 0.7 });
    }
    const wCurve = new THREE.CatmullRomCurve3(wirePts);
    marketGroup.add(new THREE.Mesh(new THREE.TubeGeometry(wCurve, 18, 0.035, 4, false), wireMat));
  }

  // --- RISING BBQ GRILL SMOKE & WOK STEAM PARTICLES ---
  const smokeCount = stallSmokeOrigins.length * 24;
  const smokePos = new Float32Array(smokeCount * 3);
  const smokeMeta = [];
  let smIdx = 0;
  for (const orig of stallSmokeOrigins) {
    for (let k = 0; k < 24; k++) {
      smokePos[smIdx * 3] = orig.x + ((k % 5) - 2) * 0.14;
      smokePos[smIdx * 3 + 1] = orig.y + (k / 24) * 2.6;
      smokePos[smIdx * 3 + 2] = orig.z + (((k * 3) % 5) - 2) * 0.14;
      smokeMeta.push({
        ox: orig.x,
        oy: orig.y,
        oz: orig.z,
        spd: 0.42 + (k % 4) * 0.12,
        ph: k * 0.65
      });
      smIdx++;
    }
  }
  const smokeGeo = new THREE.BufferGeometry();
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
  const marketSmoke = new THREE.Points(
    smokeGeo,
    new THREE.PointsMaterial({
      color: 0xfff5e4,
      size: 0.42,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    })
  );
  marketGroup.add(marketSmoke);

  // --- BUSTLING CENTRAL NIGHT-MARKET DINING TABLES, STOOLS & 8 FOODIES ---
  const tableCoords = [
    [-5.2, -5.2], [1.4, -5.2], [-5.2, 0.8],
    [1.4, 0.8], [-5.2, 6.2], [1.4, 6.2]
  ];
  const stoolColors = [coralMat, aquaMat, mangoMat, whiteWoodMat];
  tableCoords.forEach(([tx, tz], ti) => {
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.15), teakMat);
    tbl.position.set(tx, 0.84, tz);
    marketGroup.add(tbl);
    for (const lx of [-0.85, 0.85]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.9), woodStallMat);
      leg.position.set(tx + lx, 0.42, tz);
      marketGroup.add(leg);
    }
    // Street food plates & iced beers on table
    for (let p = 0; p < 3; p++) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.05, 8), whiteWoodMat);
      plate.position.set(tx - 0.55 + p * 0.55, 0.91, tz + (p % 2 === 0 ? -0.2 : 0.2));
      marketGroup.add(plate);
    }
    // 4 colorful night-market stools around each table
    for (const sx of [-0.55, 0.55]) {
      for (const sz of [-0.95, 0.95]) {
        const st = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.25, 0.48, 8),
          stoolColors[(ti + (sx > 0 ? 1 : 0) + (sz > 0 ? 2 : 0)) % stoolColors.length]
        );
        st.position.set(tx + sx, 0.32, tz + sz);
        marketGroup.add(st);
      }
    }
    // Add seated or standing night-market diners at each table!
    const diner = createRealisticHuman({
      isFemale: ti % 2 === 0,
      outfit: 'casual',
      topColor: swimSuitColors[(ti + 2) % swimSuitColors.length],
      bottomColor: 0x1e293b,
      skinColor: skinTones[ti % skinTones.length],
      hairColor: hairColors[ti % hairColors.length],
      pose: 'seated',
      scale: ti % 2 === 0 ? 0.96 : 1.02,
      shadow: false
    });
    diner.group.position.set(tx - 0.55, 0.48, tz - 0.95);
    diner.group.rotation.y = 0;
    marketGroup.add(diner.group);
  });

  // 2 Extra strolling foodies browsing the Thai & Tokyo stalls
  for (let fi = 0; fi < 2; fi++) {
    const foodie = createRealisticHuman({
      isFemale: fi === 1,
      outfit: 'casual',
      topColor: fi === 0 ? 0xffe066 : 0xff5e7e,
      bottomColor: 0xffffff,
      skinColor: skinTones[(fi + 4) % skinTones.length],
      scale: fi === 1 ? 0.97 : 1.03,
      shadow: false
    });
    foodie.group.position.set(5.4, 0.12, fi === 0 ? -7.2 : 1.2);
    foodie.group.rotation.y = Math.PI * 0.5;
    marketGroup.add(foodie.group);
  }

  // Iconic 5-Board Vibrant Miami Surfboard Photo Wall flanking the Food Plaza entrance!
  const boardColors = [0xff4fa3, 0x22f5e6, 0xffbe3b, 0xff6b6b, 0xa855f7];
  boardColors.forEach((bc, bi) => {
    const sb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32, 1.85, 6, 12),
      new THREE.MeshStandardMaterial({ color: bc, roughness: 0.24, metalness: 0.12 })
    );
    sb.scale.set(1.0, 1.0, 0.18);
    sb.position.set(-11.8, 1.32, 6.2 + bi * 0.78);
    sb.rotation.y = Math.PI * 0.5;
    sb.rotation.x = -0.16;
    marketGroup.add(sb);
  });

  group.add(marketGroup);

  // =========================================================================
  // 8. DISTANCE-CULLED NIGHT ACCENT LIGHT (ONLY 1 LIGHT FOR NIGHT MARKET!)
  // =========================================================================
  const kioskLight = new THREE.PointLight(0xffd27d, 0, 38, 1.5);
  kioskLight.position.set(kioskPos.x - 3, GROUND_Y + 4.4, kioskPos.z);
  group.add(kioskLight);

  scene.add(group);

  // =========================================================================
  // 9. E-KEY INTERACTIVE RELAXATION STATE (SUNBATHE / HAMMOCK / SHOWER)
  // =========================================================================
  let activeRelax = null; // { spot, savedPos, savedYaw, timer }

  function getNearestInteractable(playerPos) {
    if (!playerPos) return null;
    let best = null;
    let bestD = 3.4;
    for (let i = 0; i < interactables.length; i++) {
      const sp = interactables[i];
      const d = Math.hypot(playerPos.x - sp.pos.x, playerPos.z - sp.pos.z);
      if (d < bestD && Math.abs(playerPos.y - sp.pos.y) < 2.8) {
        bestD = d;
        best = sp;
      }
    }
    return best;
  }

  function startRelax(spot, controller) {
    activeRelax = {
      spot,
      savedPos: controller.position.clone(),
      savedYaw: controller.yaw,
      timer: 0
    };
    controller.position.set(spot.pos.x, spot.sitY, spot.pos.z);
    controller.yaw = spot.yaw;
    controller.speed = 0;
    controller.vy = 0;
  }

  function stopRelax(controller) {
    if (!activeRelax) return;
    if (controller) {
      controller.position.copy(activeRelax.savedPos);
      controller.yaw = activeRelax.savedYaw;
      controller.speed = 0;
    }
    activeRelax = null;
  }

  function toggleInteract(playerPos, controller) {
    if (activeRelax) {
      const prevType = activeRelax.spot.type;
      stopRelax(controller);
      return {
        action: 'exit',
        message:
          prevType === 'shower'
            ? '🚿 冲淋完毕，浑身清爽！'
            : prevType === 'hammock'
              ? '🏝️ 已离开沙滩吊床'
              : '☀️ 已结束日光浴，继续探索沙滩吧！'
      };
    }
    const spot = getNearestInteractable(playerPos);
    if (!spot) return null;
    startRelax(spot, controller);
    const msgs = {
      lounger: '☀️ 已躺上沙滩躺椅，尽情享受陆家嘴滨江日光浴！（按 E 或 WASD 起身）',
      hammock: '🏝️ 已躺进热带椰林吊床，随江风轻轻摇曳…（按 E 或 WASD 起身）',
      shower: '🚿 正在露天黄铜花洒下享受清凉冲沙淋浴…（按 E 或 WASD 离开）',
      jacuzzi: '🫧 已泡进 J&R 恒温按摩泡池，微温气泡超解压！（按 E 或 WASD 起身）'
    };
    return { action: 'enter', type: spot.type, message: msgs[spot.type] };
  }

  // =========================================================================
  // 10. LIVE PER-FRAME ANIMATION UPDATE
  // =========================================================================
  function update(dt, time, nightFactor, playerPos, controller) {
    // 1) Gentle river-wave foam surge along the sand
    foamMesh.position.x = Math.sin(time * 1.45) * 0.72;
    foamMat.opacity = 0.42 + Math.sin(time * 1.45 + 0.6) * 0.18;

    // 2) Tropical palm crowns, movable umbrellas, hammocks & cabana curtains swaying in the breeze
    for (let i = 0; i < palmCrowns.length; i++) {
      const pc = palmCrowns[i];
      pc.crown.rotation.z = Math.sin(time * 1.15 + pc.phase) * 0.055;
      pc.crown.rotation.x = Math.cos(time * 0.92 + pc.phase) * 0.04;
    }
    for (let i = 0; i < swayingUmbrellas.length; i++) {
      const u = swayingUmbrellas[i];
      u.poleGroup.rotation.z = u.baseTilt + Math.sin(time * 1.4 + u.phase) * 0.032;
    }
    for (let i = 0; i < swayingHammocks.length; i++) {
      const h = swayingHammocks[i];
      h.sling.rotation.z = Math.sin(time * 1.1 + h.phase) * 0.085;
    }
    for (let i = 0; i < cabanaCurtains.length; i++) {
      const c = cabanaCurtains[i];
      c.mesh.rotation.y = Math.sin(time * 1.7 + c.phase) * 0.14;
    }

    // 3) Flamingo pool float bobbing, DJ grooving & 5–7 Living Pool Swimmers!
    flamingo.position.y = 0.84 + Math.sin(time * 2.1) * 0.04;
    flamingo.rotation.y = Math.sin(time * 0.45) * 0.32;
    dj.group.position.y = Math.abs(Math.sin(time * 4.2)) * 0.08;

    const countInPool = () =>
      poolGuests.reduce((n, g) => n + (g.state === 'swim' || g.state === 'exiting' ? 1 : 0), 0);

    const poolEdgeX = poolCX + poolW * 0.5;
    for (let i = 0; i < poolGuests.length; i++) {
      const g = poolGuests[i];
      const h = g.human;
      g.timer -= dt;

      if (g.state === 'swim') {
        const dx = g.targetX - g.x;
        const dz = g.targetZ - g.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.65) {
          // Pick a new playful wading/splashing spot inside the 16:9 pool
          g.targetX = poolCX - poolW * 0.38 + ((Math.sin(time * 0.7 + g.phase * 3.1) + 1) * 0.5) * (poolW * 0.76);
          g.targetZ = -poolL * 0.4 + ((Math.cos(time * 0.5 + g.phase * 2.3) + 1) * 0.5) * (poolL * 0.8);
        } else {
          const spd = 0.65;
          g.x += (dx / dist) * spd * dt;
          g.z += (dz / dist) * spd * dt;
          g.yaw = Math.atan2(dx, dz);
        }
        // Upright chest-deep playful wading & water splashing in the pool!
        const splash = time * 3.8 + g.phase;
        h.group.position.set(g.x, -0.22 + Math.sin(splash * 0.7) * 0.05, g.z);
        h.group.rotation.set(0, g.yaw + Math.sin(time * 0.9 + g.phase) * 0.25, 0);
        h.leftArm.rotation.x = -0.65 + Math.sin(splash) * 0.55;
        h.rightArm.rotation.x = -0.65 - Math.sin(splash * 1.15) * 0.55;
        h.leftArm.rotation.z = 0.35 + Math.cos(splash) * 0.2;
        h.rightArm.rotation.z = -0.35 - Math.cos(splash) * 0.2;
        h.leftLeg.rotation.x = Math.sin(splash * 0.6) * 0.22;
        h.rightLeg.rotation.x = -Math.sin(splash * 0.6) * 0.22;

        // Animated water ripple ring around wading guest
        g.ripple.visible = true;
        const rPulse = (time * 0.95 + g.phase) % 1;
        g.ripple.position.set(g.x, 0.735, g.z);
        g.ripple.scale.setScalar(0.85 + rPulse * 1.65);
        g.rippleMat.opacity = (1 - rPulse) * 0.56;

        // Periodically decide to exit the pool (ONLY if at least 6 currently in pool -> stays 5..7!)
        if (g.timer <= 0) {
          if (countInPool() > 5) {
            g.state = 'exiting';
            g.targetX = poolEdgeX - 0.55;
            g.targetZ = g.ladderZ;
          } else {
            g.timer = 7 + (i % 4) * 2.5;
          }
        }
      } else if (g.state === 'exiting') {
        const dx = g.targetX - g.x;
        const dz = g.targetZ - g.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.35) {
          const spd = 0.95;
          g.x += (dx / dist) * spd * dt;
          g.z += (dz / dist) * spd * dt;
          g.yaw = Math.atan2(dx, dz);
          const wade = time * 4.2 + g.phase;
          h.group.position.set(g.x, -0.20, g.z);
          h.group.rotation.set(0, g.yaw, 0);
          h.leftArm.rotation.x = -0.35 + Math.sin(wade) * 0.35;
          h.rightArm.rotation.x = -0.35 - Math.sin(wade) * 0.35;
          h.leftArm.rotation.z = 0.2;
          h.rightArm.rotation.z = -0.2;
          g.ripple.visible = true;
          g.ripple.position.set(g.x, 0.735, g.z);
        } else {
          // Climb smoothly up the ladder onto the teak poolside deck!
          g.x = poolEdgeX + 1.35;
          g.state = 'deck';
          g.timer = 9 + (i % 4) * 3.0;
          g.targetX = poolEdgeX + 1.6 + (i % 3) * 0.9;
          g.targetZ = g.ladderZ * 0.55 + ((i % 3) - 1) * 2.5;
          h.group.rotation.set(0, -Math.PI * 0.5, 0);
          h.leftArm.rotation.z = 0;
          h.rightArm.rotation.z = 0;
          g.ripple.visible = false;
        }
      } else if (g.state === 'deck') {
        const dx = g.targetX - g.x;
        const dz = g.targetZ - g.z;
        const dist = Math.hypot(dx, dz);
        g.ripple.visible = false;
        if (dist > 0.25) {
          const spd = 1.25;
          g.x += (dx / dist) * spd * dt;
          g.z += (dz / dist) * spd * dt;
          g.yaw = Math.atan2(dx, dz);
          const walk = time * 5.2 + g.phase;
          h.leftLeg.rotation.x = Math.sin(walk) * 0.45;
          h.rightLeg.rotation.x = -Math.sin(walk) * 0.45;
          h.leftArm.rotation.x = -Math.sin(walk) * 0.35;
          h.rightArm.rotation.x = Math.sin(walk) * 0.35;
        } else {
          // Relax & watch the pool / chat
          g.yaw = -Math.PI * 0.5 + Math.sin(time * 0.6 + g.phase) * 0.25;
          h.leftLeg.rotation.x = 0;
          h.rightLeg.rotation.x = 0;
          h.leftArm.rotation.x = Math.sin(time * 1.5 + g.phase) * 0.12;
          h.rightArm.rotation.x = -Math.sin(time * 1.5 + g.phase) * 0.12;
        }
        h.group.position.set(g.x, 0.54, g.z);
        h.group.rotation.set(0, g.yaw, 0);

        // Periodically decide to enter the pool (ONLY if fewer than 7 currently in pool -> stays 5..7!)
        if (g.timer <= 0) {
          if (countInPool() < 7) {
            g.state = 'entering';
            g.targetX = poolEdgeX + 0.9;
            g.targetZ = g.ladderZ;
          } else {
            g.timer = 6 + (i % 3) * 2.5;
          }
        }
      } else if (g.state === 'entering') {
        const dx = g.targetX - g.x;
        const dz = g.targetZ - g.z;
        const dist = Math.hypot(dx, dz);
        g.ripple.visible = false;
        if (dist > 0.3) {
          const spd = 1.35;
          g.x += (dx / dist) * spd * dt;
          g.z += (dz / dist) * spd * dt;
          g.yaw = Math.atan2(dx, dz);
          const walk = time * 5.4 + g.phase;
          h.leftLeg.rotation.x = Math.sin(walk) * 0.45;
          h.rightLeg.rotation.x = -Math.sin(walk) * 0.45;
          h.group.position.set(g.x, 0.54, g.z);
          h.group.rotation.set(0, g.yaw, 0);
        } else {
          // Step down ladder into the 16:9 pool & begin swimming!
          g.x = poolEdgeX - 0.85;
          g.state = 'swim';
          g.timer = 14 + (i % 5) * 3.5;
          g.targetX = poolCX - 2.5 + (i % 3) * 2.2;
          g.targetZ = -g.ladderZ * 0.6;
        }
      }
    }

    // 4) Fire bowls flicker & night accent lights (distance-culled!)
    const fireVis = nightFactor > 0.2;
    for (let i = 0; i < fireFlames.length; i++) {
      fireFlames[i].visible = fireVis;
      if (fireVis) {
        const sc = 0.85 + Math.sin(time * 11 + i * 2.1) * 0.22;
        fireFlames[i].scale.set(1, sc, 1);
      }
    }
    for (let i = 0; i < stringBulbs.length; i++) {
      stringBulbs[i].visible = nightFactor > 0.18;
    }
    const distToBeach = playerPos
      ? Math.hypot(playerPos.x - clubCenter.x, playerPos.z - clubCenter.z)
      : 999;
    const nearFade = distToBeach < 135 ? 1 : 0;
    kioskLight.intensity = nearFade * (16 + nightFactor * 48);
    poolWaterMat.emissiveIntensity = 0.1 + nightFactor * 0.28;
    mosaicMat.emissiveIntensity = 0.25 + nightFactor * 0.55;

    // Gentle breeze sway for overhead Thai night-market lanterns & rising BBQ grill smoke
    if (distToBeach < 120) {
      for (let li = 0; li < marketLanterns.length; li++) {
        const ml = marketLanterns[li];
        ml.mesh.rotation.z = Math.sin(time * 1.6 + ml.phase) * 0.12;
      }
      const sAttr = smokeGeo.attributes.position;
      const sArr = sAttr.array;
      for (let k = 0; k < smokeMeta.length; k++) {
        const sm = smokeMeta[k];
        let y = sArr[k * 3 + 1] + sm.spd * dt;
        if (y > sm.oy + 2.8) y = sm.oy;
        const hNorm = (y - sm.oy) / 2.8;
        sArr[k * 3] = sm.ox + Math.sin(time * 1.4 + sm.ph) * (0.18 + hNorm * 0.45);
        sArr[k * 3 + 1] = y;
        sArr[k * 3 + 2] = sm.oz + Math.cos(time * 1.2 + sm.ph) * (0.18 + hNorm * 0.45);
      }
      sAttr.needsUpdate = true;
    }

    // Proximity Neural AI voices for swimmers in & around the 16:9 J&R Lifestyle Pool!
    if (distToBeach < 42) {
      poolVoiceTimer -= dt;
      if (poolVoiceTimer <= 0) {
        playPoolVoice();
        poolVoiceTimer = 8.0 + Math.random() * 6.0;
      }
    }

    // 5) Open-air shower falling water particles & Jacuzzi bubbles + Roaming Beach Club Waiters!
    if (distToBeach < 120) {
      const attr = dropGeo.attributes.position;
      const arr = attr.array;
      for (let i = 0; i < dropMeta.length; i++) {
        let y = arr[i * 3 + 1] - dropMeta[i].speed * dt;
        if (y < 0.24) y = 2.34;
        arr[i * 3 + 1] = y;
      }
      attr.needsUpdate = true;

      // Jacuzzi bubbling foam & warm rising steam wisps
      const jAttr = jacBubbleGeo.attributes.position;
      const jArr = jAttr.array;
      for (let b = 0; b < jacBubbleMeta.length; b++) {
        let y = jArr[b * 3 + 1] + jacBubbleMeta[b].spd * dt;
        if (y > 1.85) y = 0.82;
        jArr[b * 3] = jacBubbleMeta[b].bx + Math.sin(time * 2.4 + b) * 0.08;
        jArr[b * 3 + 1] = y;
        jArr[b * 3 + 2] = jacBubbleMeta[b].bz + Math.cos(time * 2.1 + b) * 0.08;
      }
      jAttr.needsUpdate = true;

      // 3 Roaming Beach Club Waiters carrying silver cocktail trays
      for (let wi = 0; wi < clubWaiters.length; wi++) {
        const w = clubWaiters[wi];
        const h = w.human;
        // Arms gracefully bent forward holding the cocktail tray steady!
        h.leftArm.rotation.x = -0.78;
        h.rightArm.rotation.x = -0.78;
        h.leftElbow.rotation.x = -0.65;
        h.rightElbow.rotation.x = -0.65;

        if (w.pause > 0) {
          w.pause -= dt;
          h.leftLeg.rotation.x = 0;
          h.rightLeg.rotation.x = 0;
          continue;
        }
        const tgt = w.wps[w.wpIdx];
        const dx = tgt.x - w.x;
        const dz = tgt.z - w.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.35) {
          w.wpIdx = (w.wpIdx + 1) % w.wps.length;
          w.pause = 2.2 + (wi % 2) * 1.4; // Pause briefly to serve cocktails!
        } else {
          const spd = 1.45;
          w.x += (dx / d) * spd * dt;
          w.z += (dz / d) * spd * dt;
          w.yaw = Math.atan2(dx, dz);
          const stride = time * 5.8 + w.phase;
          h.leftLeg.rotation.x = Math.sin(stride) * 0.44;
          h.rightLeg.rotation.x = -Math.sin(stride) * 0.44;
        }
        h.group.position.set(w.x, 0.54, w.z);
        h.group.rotation.y = w.yaw;
      }
    }

    // 6) Active E-key relaxation lock (smooth sway for hammock; auto-exit if player presses movement keys)
    if (activeRelax && controller) {
      activeRelax.timer += dt;
      const sp = activeRelax.spot;
      const swayX = sp.type === 'hammock' ? Math.sin(time * 1.15) * 0.16 : 0;
      controller.position.set(sp.pos.x + swayX, sp.sitY, sp.pos.z);
      controller.speed = 0;
      controller.vy = 0;
    }
  }

  return {
    group,
    update,
    getNearestInteractable,
    toggleInteract,
    stopRelax,
    isRelaxing: () => Boolean(activeRelax)
  };
}
