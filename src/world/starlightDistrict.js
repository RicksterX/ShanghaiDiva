import * as THREE from 'three';
import { GROUND_Y, STARLIGHT_DISTRICT, getRiverBanks, registerCollider } from './config.js';
import { createRealisticHuman } from './humanFactory.js';

/**
 * Starlight Waterfront Park & Miami Wynwood Art District
 * (陆家嘴北滨江 · 85m 动态旋转霓虹星光摩天轮 & 马卡龙潮流艺术街区)
 *
 * Footprint: x in [222..394], z in [-432..-240] (right behind Lujiazui Miami Beach & Global Night Market!)
 * Features:
 *   1. 85m Rotating Neon Waterfront Ferris Wheel (STARLIGHT EYE) w/ 24 self-leveling glass cabins & aurora LED rims
 *   2. Open-Air Musical Fountain Plaza w/ 3 concentric rings of choreographed dancing water jets & color lights
 *   3. 6 Macaron-Pastel Low-Rise Open-Air Trendy Boutiques & Cafés w/ Art Deco trims & glowing storefronts
 *   4. 3 Monumental Miami Wynwood Colorful Pop-Art Graffiti Mural Walls
 *   5. Street Skatepark (quarter pipes, central funbox & grind rail) + 2 Pastel-Turquoise/Coral Pickleball Courts
 *   6. Lush Palm-Lined Pedestrian Boulevard w/ textured terrazzo plaza, warm bollards, benches & 14 lively visitors
 */

function makeTerrazzoPlazaTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Refined low-saturation warm coastal granite pavers (blends organically with Lujiazui night & day!)
  ctx.fillStyle = '#4c494e';
  ctx.fillRect(0, 0, 512, 512);

  const tile = 64;
  const shades = ['#545056', '#4a474c', '#5b565c', '#454248', '#524e53'];
  let s = 77123;
  for (let y = 0; y < 512; y += tile) {
    for (let x = 0; x < 512; x += tile) {
      s = (s * 1664525 + 1013904223) >>> 0;
      ctx.fillStyle = shades[s % shades.length];
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
    }
  }

  // Subtle warm sand & stone micro-speckles
  for (let i = 0; i < 1200; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = s % 512;
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = s % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(220,206,188,0.16)' : 'rgba(30,28,34,0.22)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeShopSignTex(title, sub, bgHex, accentHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 128);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px "Helvetica Neue", "PingFang SC", sans-serif';
  ctx.fillText(title, 256, 66);
  ctx.fillStyle = accentHex;
  ctx.font = '600 22px "PingFang SC", sans-serif';
  ctx.fillText(sub, 256, 110);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGraffitiMuralTex(headline, sub, seedOffset = 0) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d');

  // Vibrant Miami Wynwood pop-art gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 1024, 384);
  if (seedOffset % 3 === 0) {
    grad.addColorStop(0, '#ff4d8d');
    grad.addColorStop(0.5, '#ffbe0b');
    grad.addColorStop(1, '#00e5ff');
  } else if (seedOffset % 3 === 1) {
    grad.addColorStop(0, '#7c3aed');
    grad.addColorStop(0.5, '#ec4899');
    grad.addColorStop(1, '#fb923c');
  } else {
    grad.addColorStop(0, '#06b6d4');
    grad.addColorStop(0.5, '#a855f7');
    grad.addColorStop(1, '#f43f5e');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 384);

  // Geometric Wynwood mural shapes (circles, chevrons, sunrays, spray splatters)
  const popCols = ['#ffffff', '#141824', '#ffe066', '#22f5e6', '#ff5e8e', '#a855f7'];
  let s = 4100 + seedOffset * 997;
  for (let i = 0; i < 28; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = s % 1024;
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = s % 384;
    const r = 18 + (i % 6) * 14;
    ctx.fillStyle = popCols[i % popCols.length];
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    if (i % 2 === 0) {
      ctx.arc(x, y, r, 0, Math.PI * 2);
    } else {
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y + r);
      ctx.lineTo(x - r, y + r);
      ctx.closePath();
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  // Bold street-art bubble lettering with thick black outline
  ctx.textAlign = 'center';
  ctx.font = '900 94px "Arial Black", "Helvetica Neue", sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#111622';
  ctx.strokeText(headline, 512, 185);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(headline, 512, 185);

  ctx.font = 'bold 42px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#111622';
  ctx.strokeText(sub, 512, 285);
  ctx.fillStyle = '#ffe066';
  ctx.fillText(sub, 512, 285);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBoulevardPalm(height = 8.4) {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.9 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x2a8a47, roughness: 0.65, side: THREE.DoubleSide });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, height, 7), trunkMat);
  trunk.position.y = height * 0.5;
  g.add(trunk);

  const crown = new THREE.Group();
  crown.position.y = height;
  const fGeo = new THREE.ConeGeometry(0.42, 3.0, 4);
  fGeo.scale(1, 1, 0.14);
  fGeo.translate(0, 1.45, 0);
  for (let i = 0; i < 8; i++) {
    const f = new THREE.Mesh(fGeo, frondMat);
    f.rotation.y = (i / 8) * Math.PI * 2;
    f.rotation.z = 1.12 + (i % 2) * 0.16;
    crown.add(f);
  }
  g.add(crown);
  return { group: g, crown };
}

export function buildStarlightDistrict(scene) {
  const group = new THREE.Group();
  group.name = 'StarlightWynwoodDistrict';

  const cx = STARLIGHT_DISTRICT.cx;
  const cz = STARLIGHT_DISTRICT.cz;
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfcfaf6, roughness: 0.38, metalness: 0.08 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.24, metalness: 0.62 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.45, metalness: 0.65 });
  const woodBenchMat = new THREE.MeshStandardMaterial({ color: 0xa06e42, roughness: 0.72 });
  const glassWinMat = new THREE.MeshStandardMaterial({
    color: 0xdff6ff,
    emissive: 0xffe4b5,
    emissiveIntensity: 0.62,
    roughness: 0.12,
    metalness: 0.25
  });

  // =========================================================================
  // 1. CURVED SEAMLESS COASTAL STONE GROUND, TEAK BOARDWALK & ECO-PARK LAWNS!
  //    (Follows the exact Huangpu River beach curve on the West -> ZERO black gap!)
  // =========================================================================
  const plazaMat = new THREE.MeshStandardMaterial({
    map: makeTerrazzoPlazaTexture(),
    roughness: 0.84,
    metalness: 0.04
  });

  const zStart = -426;
  const zEnd = -240;
  const zSegs = 28;
  const gPos = [];
  const gUvs = [];
  const gIdx = [];
  for (let i = 0; i <= zSegs; i++) {
    const t = i / zSegs;
    const z = zStart + t * (zEnd - zStart);
    const xWest = getRiverBanks(z).east + 71.5; // Overlaps beach rear edge cleanly!
    const xEast = 396;
    gPos.push(xWest, GROUND_Y + 0.12, z);
    gPos.push(xEast, GROUND_Y + 0.12, z);
    gUvs.push(0, t);
    gUvs.push(1, t);
    if (i < zSegs) {
      const b = i * 2;
      gIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
  }
  const groundGeo = new THREE.BufferGeometry();
  groundGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3));
  groundGeo.setAttribute('uv', new THREE.Float32BufferAttribute(gUvs, 2));
  groundGeo.setIndex(gIdx);
  groundGeo.computeVertexNormals();
  const plazaBase = new THREE.Mesh(groundGeo, plazaMat);
  plazaBase.receiveShadow = true;
  group.add(plazaBase);

  // Curved Coastal Teak Boardwalk Promenade (width 9.5m hugging the entire beach perimeter!)
  const boardwalkMat = new THREE.MeshStandardMaterial({ color: 0x9c6e46, roughness: 0.72, metalness: 0.04 });
  const bwPos = [];
  const bwIdx = [];
  for (let i = 0; i <= zSegs; i++) {
    const t = i / zSegs;
    const z = -412 + t * 170;
    const x0 = getRiverBanks(z).east + 72.2;
    const x1 = x0 + 9.5;
    bwPos.push(x0, GROUND_Y + 0.155, z);
    bwPos.push(x1, GROUND_Y + 0.155, z);
    if (i < zSegs) {
      const b = i * 2;
      bwIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
  }
  const bwGeo = new THREE.BufferGeometry();
  bwGeo.setAttribute('position', new THREE.Float32BufferAttribute(bwPos, 3));
  bwGeo.setIndex(bwIdx);
  bwGeo.computeVertexNormals();
  const boardwalkMesh = new THREE.Mesh(bwGeo, boardwalkMat);
  boardwalkMesh.receiveShadow = true;
  group.add(boardwalkMesh);

  // 6 Organic Curved Emerald Eco-Park Lawns softening all perimeter edges & corners!
  const ecoLawnMat = new THREE.MeshStandardMaterial({ color: 0x2e6f3e, roughness: 0.9, metalness: 0.02 });
  const lawnCurbMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.7 });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x226836, roughness: 0.85 });
  const blossomCols = [0xff7eb6, 0xffd166, 0xff8552, 0xf472b6];
  const blossomMats = blossomCols.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.65 }));

  const ecoLawns = [
    { x: 242, z: -414, rx: 34, rz: 16 }, // NW lawn between Beach, Bridge & Ferris Wheel
    { x: 374, z: -404, rx: 22, rz: 24 }, // NE lawn behind Ferris Wheel
    { x: 214, z: -274, rx: 24, rz: 26 }, // SW green transition lawn between Night Market & Skatepark!
    { x: 218, z: -362, rx: 18, rz: 22 }, // West boardwalk pocket garden!
    { x: 382, z: -306, rx: 14, rz: 24 }, // East avenue greenbelt buffer
    { x: 300, z: -248, rx: 24, rz: 12 }  // South green edge buffer
  ];
  ecoLawns.forEach((ln, li) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.03, 0.14, 24), ecoLawnMat);
    pad.scale.set(ln.rx, 1, ln.rz);
    pad.position.set(ln.x, GROUND_Y + 0.16, ln.z);
    pad.receiveShadow = true;
    const curb = new THREE.Mesh(new THREE.TorusGeometry(1, 0.015, 6, 28), lawnCurbMat);
    curb.rotation.x = Math.PI * 0.5;
    curb.scale.set(ln.rx, ln.rz, 1);
    curb.position.set(ln.x, GROUND_Y + 0.22, ln.z);
    group.add(pad, curb);

    // Scatter lush palms & blooming shrubs organically on each eco-lawn!
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + li * 0.7;
      const sx = ln.x + Math.cos(a) * ln.rx * 0.52;
      const sz = ln.z + Math.sin(a) * ln.rz * 0.52;
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 + (k % 2) * 0.5, 0), bushMat);
      bush.scale.set(1.1, 0.72, 1.1);
      bush.position.set(sx, GROUND_Y + 0.65, sz);
      group.add(bush);
      if (k % 2 === 0) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 5), blossomMats[(li + k) % blossomMats.length]);
        fl.position.set(sx + 0.6, GROUND_Y + 1.05, sz);
        group.add(fl);
      }
    }
  });

  // Continuous Warm Sand-Stone Connector Boulevard linking Beach Arch (x=180) <-> Musical Fountain (x=296) <-> East Ave (x=392)!
  const connectorMat = new THREE.MeshStandardMaterial({ color: 0xc2aa8e, roughness: 0.78 });
  const aquaInlayMat = new THREE.MeshStandardMaterial({ color: 0x3b8c94, roughness: 0.75 });
  const ewPath = new THREE.Mesh(new THREE.PlaneGeometry(212, 11.5), connectorMat);
  ewPath.rotation.x = -Math.PI * 0.5;
  ewPath.position.set(286, GROUND_Y + 0.165, -324);
  group.add(ewPath);

  const nsPath = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 174), aquaInlayMat);
  nsPath.rotation.x = -Math.PI * 0.5;
  nsPath.position.set(296, GROUND_Y + 0.158, cz);
  group.add(nsPath);

  // 4 Glowing String-Light Connector Arch Portals uniting the Beach Entrance directly to the Musical Fountain!
  const bulbGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
  for (const ax of [196, 218, 240, 266]) {
    for (const sz of [-318, -330]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.6, 6), woodBenchMat);
      p.position.set(ax, GROUND_Y + 2.3, sz);
      group.add(p);
    }
    for (let b = 0; b < 7; b++) {
      const t = b / 6;
      const bz = -330 + t * 12;
      const sag = Math.sin(t * Math.PI) * 0.55;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 5), bulbGlowMat);
      bulb.position.set(ax, GROUND_Y + 4.55 - sag, bz);
      group.add(bulb);
    }
  }

  // 2 Charming Pastel Miami Vintage Coffee & Gelato Vans + Outdoor Bistro Patio Tables filling the West transition!
  const vanSpecs = [
    { x: 210, z: -306, rotY: 0.25, bodyCol: 0x5ce1e6, topCol: 0xffffff },
    { x: 266, z: -396, rotY: -0.4, bodyCol: 0xff8fab, topCol: 0xffe066 }
  ];
  vanSpecs.forEach((vs) => {
    const vg = new THREE.Group();
    vg.position.set(vs.x, GROUND_Y + 0.16, vs.z);
    vg.rotation.y = vs.rotY;
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.1, 4.8), new THREE.MeshStandardMaterial({ color: vs.bodyCol, roughness: 0.42 }));
    body.position.y = 1.25;
    vg.add(body);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.45, 4.85), new THREE.MeshStandardMaterial({ color: vs.topCol, roughness: 0.35 }));
    roof.position.y = 2.45;
    vg.add(roof);
    const hatch = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 2.4), whiteMat);
    hatch.position.set(1.6, 2.05, 0);
    hatch.rotation.z = 0.25;
    vg.add(hatch);
    for (const wz of [-1.45, 1.45]) {
      for (const wx of [-1.15, 1.15]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.26, 10), darkMetalMat);
        wh.rotation.z = Math.PI * 0.5;
        wh.position.set(wx, 0.38, wz);
        vg.add(wh);
      }
    }
    // 2 cute café bistro tables beside each vintage van
    for (const tz of [-1.2, 1.2]) {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.08, 12), whiteMat);
      tbl.position.set(2.8, 0.85, tz);
      vg.add(tbl);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.18, 0.85, 8), darkMetalMat);
      leg.position.set(2.8, 0.42, tz);
      vg.add(leg);
    }
    group.add(vg);
  });

  // Palm-Lined Pedestrian Boulevard (34 tropical palms in pastel planters + benches + warm bollard lights!)
  const palmCrowns = [];
  const planterColors = [0xff7eb6, 0x5ce1e6, 0xffd166, 0xc084fc];
  const planterMats = planterColors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));
  const bollardMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffb84d,
    emissiveIntensity: 1.8
  });

  const palmCoords = [];
  // Extended East-West Palm Boulevard starting right from the Beach Arch (x=194) to East Ave (x=384)!
  for (let x = 194; x <= 384; x += 19) {
    if (Math.abs(x - 296) < 20) continue; // Keep clear of Central Musical Fountain!
    palmCoords.push([x, -315.5], [x, -332.5]);
  }
  // Along North-South Boulevard leading to the 85m Ferris Wheel
  for (const z of [-362, -348, -296, -278, -258]) {
    palmCoords.push([288, z], [304, z]);
  }

  palmCoords.forEach(([px, pz], idx) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.95, 0.75, 10), planterMats[idx % planterMats.length]);
    pot.position.set(px, GROUND_Y + 0.5, pz);
    group.add(pot);

    const { group: pObj, crown } = makeBoulevardPalm(7.6 + (idx % 3) * 1.1);
    pObj.position.set(px, GROUND_Y + 0.75, pz);
    pObj.rotation.y = idx * 0.9;
    group.add(pObj);
    palmCrowns.push({ crown, phase: idx * 0.65 });

    // Glowing pedestrian bollard & teak bench every alternate palm
    if (idx % 2 === 0) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.95, 8), bollardMat);
      bollard.position.set(px + 1.8, GROUND_Y + 0.6, pz);
      group.add(bollard);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 0.68), woodBenchMat);
      bench.position.set(px + 3.6, GROUND_Y + 0.36, pz);
      group.add(bench);
    }
  });

  // =========================================================================
  // 2. 102m DYNAMIC ROTATING NEON WATERFRONT FERRIS WHEEL (STARLIGHT EYE!)
  // =========================================================================
  const wheelX = 312;
  const wheelZ = -392;
  const hubY = 55.2;
  const wheelR = 46.8; // +20% larger radius (39m -> 46.8m), total iconic height = 102m!

  const wheelBaseGroup = new THREE.Group();
  wheelBaseGroup.position.set(wheelX, GROUND_Y + 0.14, wheelZ);
  wheelBaseGroup.rotation.y = -0.32 + Math.PI * 0.5; // Rotated 90° so the giant neon wheel faces straight out over the Huangpu River & Beach!

  // Raised circular boarding plaza & glowing neon perimeter ring
  const boardingPad = new THREE.Mesh(new THREE.CylinderGeometry(27.0, 28.5, 1.1, 32), whiteMat);
  boardingPad.position.y = 0.55;
  wheelBaseGroup.add(boardingPad);

  const wheelNeonA = new THREE.MeshStandardMaterial({
    color: 0x22f5e6,
    emissive: 0x22f5e6,
    emissiveIntensity: 2.2,
    roughness: 0.2
  });
  const wheelNeonB = new THREE.MeshStandardMaterial({
    color: 0xff4fa3,
    emissive: 0xff4fa3,
    emissiveIntensity: 2.2,
    roughness: 0.2
  });
  const wheelNeonC = new THREE.MeshStandardMaterial({
    color: 0xffe066,
    emissive: 0xffc83d,
    emissiveIntensity: 2.0,
    roughness: 0.2
  });

  const padNeon = new THREE.Mesh(new THREE.TorusGeometry(27.3, 0.26, 8, 48), wheelNeonA);
  padNeon.rotation.x = Math.PI * 0.5;
  padNeon.position.y = 1.05;
  wheelBaseGroup.add(padNeon);

  // Ticket & Boarding Pavilion at the base of the wheel
  const ticketBox = new THREE.Mesh(new THREE.BoxGeometry(14.0, 4.2, 6.2), whiteMat);
  ticketBox.position.set(0, 3.1, 14.5);
  wheelBaseGroup.add(ticketBox);
  const wheelSignTex = makeShopSignTex('STARLIGHT EYE · 102m', '陆家嘴滨江星光摩天轮 · PANORAMIC WHEEL', '#12182b', '#22f5e6');
  const wheelSignMat = new THREE.MeshStandardMaterial({
    map: wheelSignTex,
    emissiveMap: wheelSignTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    roughness: 0.5
  });
  const wheelSign = new THREE.Mesh(new THREE.BoxGeometry(12.6, 2.2, 0.35), wheelSignMat);
  wheelSign.position.set(0, 6.2, 17.6);
  wheelBaseGroup.add(wheelSign);

  // Monumental Twin White A-Frame Support Legs reaching up to hubY = 55.2m!
  const legLen = Math.hypot(19.8, hubY);
  for (const sideZ of [-5.6, 5.6]) {
    for (const sX of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.75, legLen, 10), steelMat);
      leg.position.set(sX * 9.9, hubY * 0.5, sideZ);
      leg.rotation.z = sX * Math.atan2(19.8, hubY);
      wheelBaseGroup.add(leg);
    }
  }
  // Central Axle Hub + Glowing Starlight Core
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 12.8, 18), steelMat);
  axle.rotation.x = Math.PI * 0.5;
  axle.position.set(0, hubY, 0);
  wheelBaseGroup.add(axle);
  for (const sz of [-6.5, 6.5]) {
    const hubGlow = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.35, 8, 24), wheelNeonB);
    hubGlow.position.set(0, hubY, sz);
    wheelBaseGroup.add(hubGlow);
  }

  // Rotating Wheel Rotor Group (spokes, dual concentric rims, neon rings & 24 self-leveling glass cabins!)
  const wheelRotor = new THREE.Group();
  wheelRotor.position.set(0, hubY, 0);

  for (const sz of [-2.4, 2.4]) {
    // Main outer steel rim + inner truss rim
    const outerRim = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.62, 10, 48), steelMat);
    outerRim.position.z = sz;
    wheelRotor.add(outerRim);
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(wheelR - 3.6, 0.42, 8, 48), steelMat);
    innerRim.position.z = sz;
    wheelRotor.add(innerRim);

    // Glowing concentric neon LED rings!
    const neonOuter = new THREE.Mesh(new THREE.TorusGeometry(wheelR + 0.65, 0.28, 8, 48), sz > 0 ? wheelNeonA : wheelNeonB);
    neonOuter.position.z = sz;
    wheelRotor.add(neonOuter);
    const neonMid = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.62, 0.24, 8, 40), wheelNeonC);
    neonMid.position.z = sz;
    wheelRotor.add(neonMid);
  }

  // 24 Radial Spokes + 24 Self-Leveling Illuminated Observation Cabins
  const wheelCabins = [];
  const cabinColors = [0xff5e8e, 0x22f5e6, 0xffd166, 0xc084fc, 0x38bdf8, 0xff8552];
  const cabinGlassMat = new THREE.MeshStandardMaterial({
    color: 0xe6fbff,
    emissive: 0x99f6e4,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.2,
    transparent: true,
    opacity: 0.72
  });

  const numCabins = 24;
  for (let i = 0; i < numCabins; i++) {
    const a = (i / numCabins) * Math.PI * 2;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);

    // Pair of tension spokes
    for (const sz of [-2.4, 2.4]) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, wheelR, 6), steelMat);
      spoke.position.set(cosA * wheelR * 0.5, sinA * wheelR * 0.5, sz);
      spoke.rotation.z = a - Math.PI * 0.5;
      wheelRotor.add(spoke);
    }

    // Horizontal cabin hanger bar
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 5.2, 6), steelMat);
    bar.rotation.x = Math.PI * 0.5;
    bar.position.set(cosA * wheelR, sinA * wheelR, 0);
    wheelRotor.add(bar);

    // Self-leveling capsule glass observation pod
    const cabinPivot = new THREE.Group();
    cabinPivot.position.set(cosA * wheelR, sinA * wheelR, 0);

    const podBody = new THREE.Mesh(new THREE.SphereGeometry(1.75, 12, 10), cabinGlassMat);
    podBody.scale.set(1.0, 1.12, 1.38);
    podBody.position.y = -2.1;
    cabinPivot.add(podBody);

    const podCap = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 1.65, 0.65, 10),
      new THREE.MeshStandardMaterial({
        color: cabinColors[i % cabinColors.length],
        emissive: cabinColors[i % cabinColors.length],
        emissiveIntensity: 0.75,
        roughness: 0.3
      })
    );
    podCap.position.y = -0.5;
    cabinPivot.add(podCap);

    wheelRotor.add(cabinPivot);
    wheelCabins.push(cabinPivot);
  }

  wheelBaseGroup.add(wheelRotor);
  group.add(wheelBaseGroup);
  registerCollider(wheelX, wheelZ, 18, 18, 12, GROUND_Y);

  // =========================================================================
  // 3. OPEN-AIR MUSICAL FOUNTAIN PLAZA (x = 296, z = -324)
  // =========================================================================
  const ftnX = 296;
  const ftnZ = -324;
  const ftnGroup = new THREE.Group();
  ftnGroup.position.set(ftnX, GROUND_Y + 0.14, ftnZ);

  const ftnRim = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.65, 10, 40), whiteMat);
  ftnRim.rotation.x = Math.PI * 0.5;
  ftnRim.position.y = 0.42;
  ftnGroup.add(ftnRim);

  const ftnWater = new THREE.Mesh(
    new THREE.CylinderGeometry(12.0, 12.0, 0.36, 36),
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      transparent: true,
      opacity: 0.82
    })
  );
  ftnWater.position.y = 0.28;
  ftnGroup.add(ftnWater);

  // Glowing underwater LED rings + 24 Choreographed Dancing Water Jets!
  const ftnRingGlow = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.18, 6, 36), wheelNeonB);
  ftnRingGlow.rotation.x = Math.PI * 0.5;
  ftnRingGlow.position.y = 0.5;
  ftnGroup.add(ftnRingGlow);

  const jetMat = new THREE.MeshBasicMaterial({
    color: 0xdffbff,
    transparent: true,
    opacity: 0.72,
    depthWrite: false
  });
  const fountainJets = [];
  // Center hero geyser + inner ring (8 jets) + outer ring (16 jets)
  const centerJet = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.62, 1.0, 10), jetMat);
  centerJet.position.set(0, 0.5, 0);
  ftnGroup.add(centerJet);
  fountainJets.push({ mesh: centerJet, maxH: 10.5, phase: 0, ring: 0 });

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.36, 1.0, 8), jetMat);
    j.position.set(Math.cos(a) * 4.5, 0.5, Math.sin(a) * 4.5);
    ftnGroup.add(j);
    fountainJets.push({ mesh: j, maxH: 6.8, phase: i * 0.78, ring: 1 });
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const j = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.26, 1.0, 8), jetMat);
    j.position.set(Math.cos(a) * 9.0, 0.5, Math.sin(a) * 9.0);
    ftnGroup.add(j);
    fountainJets.push({ mesh: j, maxH: 4.6, phase: i * 0.39, ring: 2 });
  }

  group.add(ftnGroup);

  // =========================================================================
  // 4. 6 MACARON-PASTEL LOW-RISE TRENDY BOUTIQUES & ART DECO CAFÉS
  // =========================================================================
  const boutiques = [
    {
      x: 256, z: -346, w: 18, d: 13, h: 8.6, rotY: 0,
      wallCol: 0xffa6c1, trimCol: 0xffffff, accentHex: '#ff5e8e',
      title: 'WYNWOOD SELECT', sub: '迈阿密潮流买手集合店 · CONCEPT STORE'
    },
    {
      x: 256, z: -302, w: 18, d: 13, h: 7.8, rotY: Math.PI,
      wallCol: 0x80eddb, trimCol: 0xffffff, accentHex: '#20d9c2',
      title: 'MIAMI VINYL CAFE', sub: '黑胶手冲咖啡馆 · ROOFTOP TERRACE'
    },
    {
      x: 344, z: -346, w: 19, d: 13, h: 8.8, rotY: 0,
      wallCol: 0xffe28a, trimCol: 0xffffff, accentHex: '#ffb703',
      title: 'SOLE GALLERY', sub: '限量球鞋艺术馆 · SNEAKER MUSEUM'
    },
    {
      x: 344, z: -302, w: 19, d: 13, h: 8.0, rotY: Math.PI,
      wallCol: 0xd8b4fe, trimCol: 0xffffff, accentHex: '#a855f7',
      title: 'PASTEL ATELIER', sub: '设计师高定香氛 · BOUTIQUE'
    },
    {
      x: 374, z: -346, w: 14, d: 13, h: 7.6, rotY: 0,
      wallCol: 0xffb4a2, trimCol: 0xffffff, accentHex: '#ff6b6b',
      title: 'GELATO & MATCHA', sub: '网红意式甜品工坊 · ARTISAN DESSERT'
    },
    {
      x: 238, z: -392, w: 16, d: 13, h: 8.2, rotY: Math.PI * 0.5,
      wallCol: 0x90e0ef, trimCol: 0xffffff, accentHex: '#00b4d8',
      title: 'SUNSET ART STUDIO', sub: '独立当代插画画廊 · POP GALLERY'
    }
  ];

  boutiques.forEach((b) => {
    const bg = new THREE.Group();
    bg.position.set(b.x, GROUND_Y + 0.14, b.z);
    bg.rotation.y = b.rotY;

    const wallMat = new THREE.MeshStandardMaterial({ color: b.wallCol, roughness: 0.62 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), wallMat);
    body.position.y = b.h * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    bg.add(body);

    // Crisp white Miami Art Deco horizontal cornice bands & rooftop parapet
    const corniceTop = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.6, 0.55, b.d + 0.6), whiteMat);
    corniceTop.position.y = b.h + 0.1;
    bg.add(corniceTop);
    const midBand = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.3, 0.32, b.d + 0.3), whiteMat);
    midBand.position.y = b.h * 0.52;
    bg.add(midBand);

    // Large glowing ground-floor boutique display windows & 2F panoramic windows
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(b.w - 2.6, 3.2, 0.2), glassWinMat);
    win1.position.set(0, 1.9, b.d * 0.5 + 0.05);
    bg.add(win1);
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(b.w - 3.6, 2.2, 0.2), glassWinMat);
    win2.position.set(0, b.h * 0.74, b.d * 0.5 + 0.05);
    bg.add(win2);

    // Crisp striped awning above storefront
    const awning = new THREE.Mesh(new THREE.BoxGeometry(b.w - 1.6, 0.22, 2.2), whiteMat);
    awning.position.set(0, 3.85, b.d * 0.5 + 1.0);
    awning.rotation.x = 0.25;
    bg.add(awning);

    // Glowing boutique signboard
    const sTex = makeShopSignTex(b.title, b.sub, '#151b2c', b.accentHex);
    const sMat = new THREE.MeshStandardMaterial({
      map: sTex,
      emissiveMap: sTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.75,
      roughness: 0.6
    });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.76, 1.65, 0.28), sMat);
    sign.position.set(0, b.h + 1.0, b.d * 0.5 + 0.18);
    bg.add(sign);

    group.add(bg);
    const halfX = Math.abs(Math.cos(b.rotY)) > 0.5 ? b.w * 0.5 : b.d * 0.5;
    const halfZ = Math.abs(Math.cos(b.rotY)) > 0.5 ? b.d * 0.5 : b.w * 0.5;
    registerCollider(b.x, b.z, halfX + 0.5, halfZ + 0.5, b.h + 1.5, GROUND_Y);
  });

  // =========================================================================
  // 5. 3 MONUMENTAL MIAMI WYNWOOD COLORFUL GRAFFITI MURAL WALLS
  // =========================================================================
  const murals = [
    { x: 256, z: -282, rotY: 0, w: 16, h: 4.8, title: 'SHANGHAI × MIAMI', sub: 'WYNWOOD WATERFRONT ART DISTRICT' },
    { x: 356, z: -374, rotY: -Math.PI * 0.35, w: 14, h: 4.8, title: 'STARLIGHT VIBES', sub: '潮流艺术涂鸦墙 · FREE SPIRIT' },
    { x: 234, z: -366, rotY: Math.PI * 0.5, w: 13, h: 4.6, title: 'J&R POP ART', sub: 'SUNSHINE · MUSIC · FREEDOM' }
  ];
  murals.forEach((m, idx) => {
    const tex = makeGraffitiMuralTex(m.title, m.sub, idx);
    const mMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.32,
      roughness: 0.65
    });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(m.w, m.h, 0.55), mMat);
    wall.position.set(m.x, GROUND_Y + 0.14 + m.h * 0.5, m.z);
    wall.rotation.y = m.rotY;
    group.add(wall);
  });

  // =========================================================================
  // 6. STREET SKATEPARK (SW: x=256, z=-260) & 2 PASTEL PICKLEBALL COURTS (SE: x=352, z=-266)
  // =========================================================================
  // --- A. Miami Street Skatepark ---
  const skateGroup = new THREE.Group();
  skateGroup.position.set(256, GROUND_Y + 0.16, -260);
  const skateConcMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.78 });
  const skatePad = new THREE.Mesh(new THREE.BoxGeometry(34.0, 0.14, 24.0), skateConcMat);
  skatePad.position.y = 0.05;
  skateGroup.add(skatePad);

  // Twin opposing quarter-pipe ramps (West & East ends of skatepark)
  for (const sx of [-13.5, 13.5]) {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.4, 16.0), skateConcMat);
    ramp.position.set(sx, 1.1, 0);
    ramp.rotation.z = sx < 0 ? -0.36 : 0.36;
    skateGroup.add(ramp);
    const coping = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 16.0, 8), wheelNeonA);
    coping.rotation.x = Math.PI * 0.5;
    coping.position.set(sx + (sx < 0 ? -2.2 : 2.2), 2.15, 0);
    skateGroup.add(coping);
  }
  // Central funbox pyramid + bright pink steel grind rail!
  const funbox = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.1, 5.2), skateConcMat);
  funbox.position.set(0, 0.58, 0);
  skateGroup.add(funbox);
  const grindRail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 9.6, 8), wheelNeonB);
  grindRail.rotation.z = Math.PI * 0.5;
  grindRail.position.set(0, 1.25, 0);
  skateGroup.add(grindRail);
  group.add(skateGroup);

  // --- B. 2 Vibrant Pastel-Turquoise & Coral-Pink Outdoor Pickleball Courts ---
  const pbGroup = new THREE.Group();
  pbGroup.position.set(350, GROUND_Y + 0.16, -266);

  const courtOuterMat = new THREE.MeshStandardMaterial({ color: 0xff7eb6, roughness: 0.82 }); // Miami Coral Surround
  const courtPlayMat = new THREE.MeshStandardMaterial({ color: 0x20c9b8, roughness: 0.78 });  // Turquoise Court
  const kitchenMat = new THREE.MeshStandardMaterial({ color: 0xffbe3b, roughness: 0.8 });     // Mango Kitchen Zone
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const netMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.6,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide
  });

  const pbBase = new THREE.Mesh(new THREE.BoxGeometry(42.0, 0.12, 28.0), courtOuterMat);
  pbBase.position.y = 0.04;
  pbGroup.add(pbBase);

  for (const cxOff of [-10.0, 10.0]) {
    // Official Pickleball court (6.1m x 13.4m scaled cleanly to 9.5m x 18.5m for visual punch)
    const play = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 19.6), courtPlayMat);
    play.rotation.x = -Math.PI * 0.5;
    play.position.set(cxOff, 0.12, 0);
    pbGroup.add(play);

    const kitchen = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 5.4), kitchenMat);
    kitchen.rotation.x = -Math.PI * 0.5;
    kitchen.position.set(cxOff, 0.13, 0);
    pbGroup.add(kitchen);

    // Crisp white boundary & centerline markings
    for (const sz of [-9.8, -2.7, 2.7, 9.8]) {
      const hLine = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 0.16), lineMat);
      hLine.rotation.x = -Math.PI * 0.5;
      hLine.position.set(cxOff, 0.145, sz);
      pbGroup.add(hLine);
    }
    for (const sx of [-5.5, 5.5]) {
      const vLine = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 19.6), lineMat);
      vLine.rotation.x = -Math.PI * 0.5;
      vLine.position.set(cxOff + sx, 0.145, 0);
      pbGroup.add(vLine);
    }

    // Center net + net posts
    const net = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 0.95), netMat);
    net.position.set(cxOff, 0.58, 0);
    pbGroup.add(net);
    for (const sx of [-5.8, 5.8]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.1, 6), darkMetalMat);
      post.position.set(cxOff + sx, 0.58, 0);
      pbGroup.add(post);
    }
  }
  group.add(pbGroup);

  // =========================================================================
  // 7. 12 LIVELY VISITORS (FOUNTAIN WATCHERS, SKATERS & PICKLEBALL PLAYERS!)
  // =========================================================================
  const animActors = [];
  const outfits = [0xff4fa3, 0x22f5e6, 0xffbe3b, 0xa855f7, 0xff6b6b, 0x38bdf8];
  const skins = [0xf2c29b, 0xe4ad80, 0xd49464, 0xf7cfa9];

  // 4 Pickleball players rallying on the two pastel courts!
  const pbPlayerCoords = [
    [340, -271, 0], [340, -261, Math.PI],
    [360, -271, 0], [360, -261, Math.PI]
  ];
  pbPlayerCoords.forEach(([px, pz, ry], idx) => {
    const h = createRealisticHuman({
      isFemale: idx % 2 === 1,
      outfit: 'casual',
      topColor: outfits[idx % outfits.length],
      bottomColor: 0xffffff,
      skinColor: skins[idx % skins.length],
      scale: idx % 2 === 1 ? 0.96 : 1.03,
      shadow: false
    });
    h.group.position.set(px, GROUND_Y + 0.26, pz);
    h.group.rotation.y = ry;
    group.add(h.group);
    animActors.push({ human: h, kind: 'pickleball', baseX: px, baseZ: pz, phase: idx * 1.6 });
  });

  // 2 Skaters cruising back and forth across the skatepark!
  for (let si = 0; si < 2; si++) {
    const h = createRealisticHuman({
      isFemale: si === 1,
      outfit: 'casual',
      topColor: si === 0 ? 0xffbe3b : 0xff4fa3,
      bottomColor: 0x1e293b,
      skinColor: skins[(si + 1) % skins.length],
      scale: 1.0,
      shadow: false
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.05), wheelNeonA);
    board.position.y = 0.06;
    h.group.add(board);
    h.group.position.set(256, GROUND_Y + 0.3, -255 - si * 10);
    group.add(h.group);
    animActors.push({ human: h, kind: 'skate', baseX: 256, baseZ: -255 - si * 10, phase: si * 2.4 });
  }

  // 6 Strolling shoppers & fountain-watchers around the Musical Fountain & Palm Boulevard
  for (let wi = 0; wi < 6; wi++) {
    const a = (wi / 6) * Math.PI * 2;
    const h = createRealisticHuman({
      isFemale: wi % 2 === 0,
      outfit: 'casual',
      topColor: outfits[(wi + 2) % outfits.length],
      bottomColor: wi % 3 === 0 ? 0xffffff : 0x262d38,
      skinColor: skins[wi % skins.length],
      scale: wi % 2 === 0 ? 0.96 : 1.03,
      shadow: false
    });
    const px = ftnX + Math.cos(a) * 15.2;
    const pz = ftnZ + Math.sin(a) * 15.2;
    h.group.position.set(px, GROUND_Y + 0.16, pz);
    h.group.rotation.y = Math.atan2(ftnX - px, ftnZ - pz);
    group.add(h.group);
    animActors.push({ human: h, kind: 'fountain', angle: a, phase: wi * 1.1 });
  }

  scene.add(group);

  // =========================================================================
  // 8. LIVE PER-FRAME ANIMATION (85m WHEEL, DANCING FOUNTAIN, AURORA & ACTORS)
  // =========================================================================
  const colA = new THREE.Color();
  const colB = new THREE.Color();

  function update(dt, time, nightFactor) {
    // 1) Rotate 85m Starlight Ferris Wheel smoothly & keep all 24 cabins self-leveling upright!
    wheelRotor.rotation.z += dt * 0.11;
    const invRot = -wheelRotor.rotation.z;
    for (let i = 0; i < wheelCabins.length; i++) {
      wheelCabins[i].rotation.z = invRot;
    }

    // 2) Iridescent Neon Rainbow Aurora color shift on Ferris Wheel & Musical Fountain!
    const h1 = (time * 0.05) % 1;
    const h2 = (h1 + 0.35) % 1;
    colA.setHSL(h1, 0.92, 0.58);
    colB.setHSL(h2, 0.92, 0.6);
    wheelNeonA.color.copy(colA);
    wheelNeonA.emissive.copy(colA);
    wheelNeonA.emissiveIntensity = 0.65 + nightFactor * 2.2;
    wheelNeonB.color.copy(colB);
    wheelNeonB.emissive.copy(colB);
    wheelNeonB.emissiveIntensity = 0.65 + nightFactor * 2.2;
    wheelNeonC.emissiveIntensity = 0.5 + nightFactor * 1.8;

    // 3) Choreographed Dancing Musical Fountain Water Jets!
    for (let i = 0; i < fountainJets.length; i++) {
      const fj = fountainJets[i];
      const wave =
        fj.ring === 0
          ? 0.55 + Math.sin(time * 2.1) * 0.42
          : 0.35 + (Math.sin(time * 2.8 + fj.phase) * 0.5 + 0.5) * 0.65;
      const curH = Math.max(0.4, fj.maxH * wave);
      fj.mesh.scale.set(1, curH, 1);
      fj.mesh.position.y = 0.35 + curH * 0.5;
    }

    // 4) Gentle tropical palm frond sway along the boulevard
    for (let i = 0; i < palmCrowns.length; i++) {
      const pc = palmCrowns[i];
      pc.crown.rotation.z = Math.sin(time * 1.15 + pc.phase) * 0.045;
    }

    // 5) Animate Pickleball players, Skaters & Fountain Strollers
    for (let i = 0; i < animActors.length; i++) {
      const a = animActors[i];
      const h = a.human;
      if (a.kind === 'pickleball') {
        h.group.position.x = a.baseX + Math.sin(time * 1.8 + a.phase) * 2.4;
        h.rightArm.rotation.x = -0.6 + Math.sin(time * 4.5 + a.phase) * 0.9;
      } else if (a.kind === 'skate') {
        const sx = Math.sin(time * 0.95 + a.phase) * 9.5;
        h.group.position.x = a.baseX + sx;
        h.group.rotation.y = Math.cos(time * 0.95 + a.phase) > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        h.leftArm.rotation.z = 0.45;
        h.rightArm.rotation.z = -0.45;
      } else if (a.kind === 'fountain') {
        const ang = a.angle + time * 0.08;
        const nx = ftnX + Math.cos(ang) * 15.2;
        const nz = ftnZ + Math.sin(ang) * 15.2;
        h.group.position.set(nx, GROUND_Y + 0.16, nz);
        h.group.rotation.y = Math.atan2(-Math.sin(ang), Math.cos(ang));
        const walk = time * 4.8 + a.phase;
        h.leftLeg.rotation.x = Math.sin(walk) * 0.38;
        h.rightLeg.rotation.x = -Math.sin(walk) * 0.38;
      }
    }
  }

  return { group, update };
}
