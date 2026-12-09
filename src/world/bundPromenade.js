import * as THREE from 'three';
import {
  GROUND_Y,
  BUND_PROMENADE,
  BUND_PIER,
  getRiverBanks,
  registerCollider
} from './config.js';

function createBundGraniteTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm champagne-sandstone Bund granite base
  ctx.fillStyle = '#c5bdb0';
  ctx.fillRect(0, 0, 512, 512);

  // Fine speckled granite grain
  let seed = 918273;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 4500; i++) {
    const x = rnd() * 512;
    const y = rnd() * 512;
    const v = rnd() < 0.5 ? 'rgba(255,250,240,0.16)' : 'rgba(60,55,48,0.14)';
    ctx.fillStyle = v;
    ctx.fillRect(x, y, 2, 2);
  }

  // European ashlar tile grid
  ctx.strokeStyle = 'rgba(72, 66, 58, 0.34)';
  ctx.lineWidth = 2;
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    const offset = (y / 64) % 2 === 0 ? 0 : 64;
    for (let x = offset; x <= 512; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 64);
      ctx.stroke();
    }
  }

  // Dark basalt framing border bands on both longitudinal edges + champagne-bronze inlay pinstripe
  ctx.fillStyle = '#4f4c48';
  ctx.fillRect(0, 0, 42, 512);
  ctx.fillRect(470, 0, 42, 512);

  ctx.fillStyle = '#cfa968';
  ctx.fillRect(44, 0, 7, 512);
  ctx.fillRect(461, 0, 7, 512);

  // Subtle geometric Art Deco diamond accents down the center promenade spine
  ctx.strokeStyle = 'rgba(186, 152, 92, 0.42)';
  ctx.lineWidth = 3;
  for (let y = 64; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(256, y - 28);
    ctx.lineTo(286, y);
    ctx.lineTo(256, y + 28);
    ctx.lineTo(226, y);
    ctx.closePath();
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createAshlarWallTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#92897d';
  ctx.fillRect(0, 0, 256, 256);

  // Dressed limestone / granite rusticated courses
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    ctx.fillStyle = row % 2 === 0 ? '#9c9387' : '#8a8175';
    ctx.fillRect(0, y, 256, 30);
    ctx.fillStyle = 'rgba(42, 38, 34, 0.35)';
    ctx.fillRect(0, y + 30, 256, 2);
    const shift = (row % 2) * 32;
    for (let x = shift; x < 256; x += 64) {
      ctx.fillRect(x, y, 2, 32);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildBundPromenade(parentGroup) {
  const group = new THREE.Group();
  group.name = 'GrandBundPromenade';

  const {
    zMin,
    zMax,
    rampLen,
    westOffset,
    eastOverhang,
    elevation,
    deckY,
    stairZs,
    balconyZs
  } = BUND_PROMENADE;

  const zStart = zMin - rampLen;
  const zEnd = zMax + rampLen;

  const graniteTex = createBundGraniteTexture();
  const wallTex = createAshlarWallTexture();

  const deckMat = new THREE.MeshStandardMaterial({
    map: graniteTex,
    roughness: 0.62,
    metalness: 0.08,
    side: THREE.DoubleSide
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex,
    roughness: 0.78,
    metalness: 0.06,
    side: THREE.DoubleSide
  });
  const corniceMat = new THREE.MeshStandardMaterial({
    color: 0xd6cfc2,
    roughness: 0.56,
    metalness: 0.1,
    side: THREE.DoubleSide
  });
  const darkGraniteMat = new THREE.MeshStandardMaterial({
    color: 0x3b3938,
    roughness: 0.55,
    metalness: 0.16
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x3b2f24,
    roughness: 0.36,
    metalness: 0.82
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd6b06b,
    roughness: 0.3,
    metalness: 0.86
  });
  const warmLedMat = new THREE.MeshStandardMaterial({
    color: 0xffe4b0,
    emissive: 0xffbd59,
    emissiveIntensity: 1.55,
    roughness: 0.25,
    side: THREE.DoubleSide
  });
  const opalGlassMat = new THREE.MeshStandardMaterial({
    color: 0xfff7e4,
    emissive: 0xffd27a,
    emissiveIntensity: 2.1,
    roughness: 0.18
  });
  const teakMat = new THREE.MeshStandardMaterial({
    color: 0x7e4f2d,
    roughness: 0.62,
    metalness: 0.06
  });
  const hedgeMat = new THREE.MeshStandardMaterial({
    color: 0x265432,
    roughness: 0.88
  });

  function sampleDeckY(z) {
    if (z <= zStart || z >= zEnd) return GROUND_Y + 0.12;
    if (z < zMin) return GROUND_Y + 0.12 + ((z - zStart) / rampLen) * (elevation - 0.12);
    if (z > zMax) return GROUND_Y + 0.12 + ((zEnd - z) / rampLen) * (elevation - 0.12);
    return deckY;
  }

  // =========================================================================
  // 1. CONTINUOUS ELEVATED GRANITE TERRACE DECK, FLOODWALL & WEST PLINTH
  // =========================================================================
  const steps = 136;
  const deckPos = [];
  const deckUvs = [];
  const deckIdx = [];

  const eastWallPos = [];
  const eastWallUvs = [];
  const eastWallIdx = [];

  const westWallPos = [];
  const westWallUvs = [];
  const westWallIdx = [];

  const cornicePos = [];
  const corniceIdx = [];

  const coveLedPos = [];
  const coveLedIdx = [];

  const westLedPos = [];
  const westLedIdx = [];

  let accLen = 0;
  let prevX = 0;
  let prevZ = zStart;

  for (let i = 0; i <= steps; i++) {
    const z = zStart + (i / steps) * (zEnd - zStart);
    const { west } = getRiverBanks(z);
    const y = sampleDeckY(z);

    if (i > 0) accLen += Math.hypot(west - prevX, z - prevZ);
    prevX = west;
    prevZ = z;

    const xWest = west - westOffset;
    const xEast = west + eastOverhang;

    // Top granite plaza deck
    deckPos.push(xWest, y, z, xEast, y, z);
    deckUvs.push(0, accLen / 18, 1, accLen / 18);

    // Riverfront ashlar granite floodwall (from below water to deck)
    eastWallPos.push(xEast - 0.25, -1.5, z, xEast - 0.25, y - 0.18, z);
    eastWallUvs.push(accLen / 10, 0, accLen / 10, 1);

    // Projecting molded granite cornice band along riverfront
    cornicePos.push(xEast + 0.18, y - 0.22, z, xEast + 0.18, y + 0.04, z);

    // Warm architectural LED grazing cove tucked cleanly underneath cornice
    coveLedPos.push(xEast + 0.05, y - 0.34, z, xEast + 0.05, y - 0.22, z);

    // West street-side sculpted retaining wall (from GROUND_Y to deck)
    westWallPos.push(xWest, GROUND_Y, z, xWest, y + 0.02, z);
    westWallUvs.push(accLen / 10, 0, accLen / 10, 0.65);

    // Subtle warm linear cove wash along the west granite plinth
    westLedPos.push(xWest - 0.06, GROUND_Y + 0.24, z, xWest - 0.06, GROUND_Y + 0.38, z);

    if (i < steps) {
      const b = i * 2;
      // Top deck facing +Y (z increases from zStart -> zEnd, so (+Z) x (+X) = +Y)
      deckIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      // East wall facing +X toward Huangpu River ((+Y) x (+Z) = +X)
      eastWallIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      corniceIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      coveLedIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      // West wall facing -X toward Zhongshan East 1st Rd ((+Z) x (+Y) = -X)
      westWallIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      westLedIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
  }

  const addRibbon = (pos, idx, mat, uvs = null) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    if (uvs) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    group.add(m);
  };

  addRibbon(deckPos, deckIdx, deckMat, deckUvs);
  addRibbon(eastWallPos, eastWallIdx, wallMat, eastWallUvs);
  addRibbon(westWallPos, westWallIdx, wallMat, westWallUvs);
  addRibbon(cornicePos, corniceIdx, corniceMat);
  addRibbon(coveLedPos, coveLedIdx, warmLedMat);
  addRibbon(westLedPos, westLedIdx, warmLedMat);

  // =========================================================================
  // 2. 7 GRAND CEREMONIAL GRANITE STAIRCASES (外滩大理石观景大台阶!)
  // =========================================================================
  const stairWidth = 12.0;
  const stairRun = 3.6;
  const numSteps = 8;

  for (const sz of stairZs) {
    const b0 = getRiverBanks(sz - 5);
    const b1 = getRiverBanks(sz + 5);
    const west = (b0.west + b1.west) * 0.5;
    const rotY = Math.atan2(b1.west - b0.west, 10);

    const sg = new THREE.Group();
    sg.position.set(west - westOffset, GROUND_Y, sz);
    sg.rotation.y = rotY;

    for (let s = 0; s < numSteps; s++) {
      const frac = (s + 1) / numSteps;
      const stepH = frac * elevation;
      const stepDepth = stairRun / numSteps;
      const sx = -stairRun + (s + 0.5) * stepDepth;

      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(stepDepth + 0.06, stepH, stairWidth),
        s % 2 === 0 ? corniceMat : deckMat
      );
      tread.position.set(sx, stepH * 0.5, 0);
      tread.receiveShadow = true;
      sg.add(tread);

      // Subtle warm recessed step nosing light on every 2nd step
      if (s % 2 === 1) {
        const nosing = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.05, stairWidth - 0.5),
          warmLedMat
        );
        nosing.position.set(sx - stepDepth * 0.5 - 0.01, stepH - 0.04, 0);
        sg.add(nosing);
      }
    }

    // Flanked carved granite cheek walls + Art Deco bronze pedestal globe lanterns
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(
        new THREE.BoxGeometry(stairRun + 0.6, elevation + 0.55, 0.85),
        corniceMat
      );
      cheek.position.set(-stairRun * 0.5, (elevation + 0.55) * 0.5, side * (stairWidth * 0.5 + 0.42));
      sg.add(cheek);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(stairRun + 0.8, 0.14, 1.02),
        darkGraniteMat
      );
      cap.position.set(-stairRun * 0.5, elevation + 0.58, side * (stairWidth * 0.5 + 0.42));
      sg.add(cap);

      // Lower & upper Art Deco pedestal lanterns
      for (const lx of [-stairRun + 0.2, 0.0]) {
        const pedY = lx < -1 ? 1.25 : elevation + 0.65;
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.42, 8), bronzeMat);
        base.position.set(lx, pedY + 0.21, side * (stairWidth * 0.5 + 0.42));
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), opalGlassMat);
        globe.position.set(lx, pedY + 0.58, side * (stairWidth * 0.5 + 0.42));
        sg.add(base, globe);
      }
    }

    group.add(sg);
  }

  // Dedicated Granite Stairway descending smoothly to The Bund Cruise Pier (z = BUND_PIER.z)
  {
    const pz = BUND_PIER.z;
    const b0 = getRiverBanks(pz - 5);
    const b1 = getRiverBanks(pz + 5);
    const west = (b0.west + b1.west) * 0.5;
    const rotY = Math.atan2(b1.west - b0.west, 10);

    const pg = new THREE.Group();
    pg.position.set(west + eastOverhang, BUND_PIER.deckY, pz);
    pg.rotation.y = rotY;

    const dropH = deckY - BUND_PIER.deckY;
    const pSteps = 7;
    for (let s = 0; s < pSteps; s++) {
      const h = ((pSteps - s) / pSteps) * dropH;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(0.65, h, 9.5), corniceMat);
      tread.position.set(s * 0.62 + 0.3, h * 0.5, 0);
      pg.add(tread);
    }
    group.add(pg);
  }

  // =========================================================================
  // 3. 5 CANTILEVERED SEMICIRCULAR WATERFRONT VIEWING BELVEDERES (半圆形观景挑台!)
  // =========================================================================
  const balR = 4.6;
  for (const bz of balconyZs) {
    const b0 = getRiverBanks(bz - 5);
    const b1 = getRiverBanks(bz + 5);
    const west = (b0.west + b1.west) * 0.5;
    const rotY = Math.atan2(b1.west - b0.west, 10);

    const bg = new THREE.Group();
    bg.position.set(west + 0.55, deckY, bz);
    bg.rotation.y = rotY;

    // Semicircular granite deck projecting east (+X) over the Huangpu River
    const semiGeo = new THREE.CylinderGeometry(balR, balR * 0.88, 0.52, 24, 1, false, 0, Math.PI);
    const semiDeck = new THREE.Mesh(semiGeo, corniceMat);
    semiDeck.position.y = -0.24;
    semiDeck.receiveShadow = true;
    bg.add(semiDeck);

    // Tapered sculptural granite corbel underside
    const corbelGeo = new THREE.CylinderGeometry(balR * 0.88, balR * 0.42, 1.5, 20, 1, false, 0, Math.PI);
    const corbel = new THREE.Mesh(corbelGeo, wallMat);
    corbel.position.y = -1.22;
    bg.add(corbel);

    // Inlaid dark-granite & champagne-gold compass medallion on floor
    const medRing = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.6, 24), darkGraniteMat);
    medRing.rotation.x = -Math.PI * 0.5;
    medRing.position.set(1.2, 0.03, 0);
    const medGold = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.82, 24), goldMat);
    medGold.rotation.x = -Math.PI * 0.5;
    medGold.position.set(1.2, 0.035, 0);
    bg.add(medRing, medGold);

    // Curved Art Deco bronze railing + 6 vertical balusters around semicircle
    const railArc = new THREE.Mesh(
      new THREE.TorusGeometry(balR - 0.18, 0.09, 8, 24, Math.PI),
      goldMat
    );
    railArc.rotation.x = Math.PI * 0.5;
    railArc.rotation.z = -Math.PI * 0.5;
    railArc.position.y = 1.08;
    bg.add(railArc);

    const midArc = new THREE.Mesh(
      new THREE.TorusGeometry(balR - 0.18, 0.06, 8, 24, Math.PI),
      bronzeMat
    );
    midArc.rotation.x = Math.PI * 0.5;
    midArc.rotation.z = -Math.PI * 0.5;
    midArc.position.y = 0.55;
    bg.add(midArc);

    const ledArc = new THREE.Mesh(
      new THREE.TorusGeometry(balR - 0.12, 0.045, 6, 24, Math.PI),
      warmLedMat
    );
    ledArc.rotation.x = Math.PI * 0.5;
    ledArc.rotation.z = -Math.PI * 0.5;
    ledArc.position.y = -0.26;
    bg.add(ledArc);

    for (let k = 0; k <= 8; k++) {
      const a = -Math.PI * 0.5 + (k / 8) * Math.PI;
      const lx = Math.cos(a) * (balR - 0.18);
      const lz = Math.sin(a) * (balR - 0.18);
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 1.08, 6),
        bronzeMat
      );
      post.position.set(lx, 0.54, lz);
      bg.add(post);

      // Physical safety railing collider around the cantilevered semicircular belvedere!
      const cosR = Math.cos(rotY);
      const sinR = Math.sin(rotY);
      const wx = (west + 0.55) + lx * cosR + lz * sinR;
      const wz = bz - lx * sinR + lz * cosR;
      registerCollider(wx, wz, 0.65, 0.65, 1.8, deckY - 0.3);
    }

    // Vintage Bronze Skyline Viewing Telescope aimed across Huangpu River!
    const telePost = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 1.25, 8), bronzeMat);
    telePost.position.set(balR - 1.15, 0.625, 0);
    const teleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.58, 10), goldMat);
    teleBody.rotation.z = Math.PI * 0.46;
    teleBody.position.set(balR - 1.05, 1.32, 0);
    bg.add(telePost, teleBody);

    group.add(bg);
  }

  // =========================================================================
  // 4. ART DECO RIVERFRONT BALUSTRADE, GRANITE PIERS & VINTAGE DOUBLE-GLOBE LAMPS
  // =========================================================================
  const isNearBalcony = (z) => balconyZs.some((bz) => Math.abs(z - bz) < balR + 0.5);
  const isNearPier = (z) => Math.abs(z - BUND_PIER.z) < 6.0;
  const isNearStair = (z) => stairZs.some((sz) => Math.abs(z - sz) < stairWidth * 0.5 + 1.4);

  const railSegs = [];
  const pierSpots = [];
  const lampSpots = [];
  const urnSpots = [];
  const benchSpots = [];
  const hedgeSpots = [];

  for (let z = zMin; z < zMax; z += 6) {
    const zMid = z + 3;
    const b0 = getRiverBanks(z);
    const b1 = getRiverBanks(z + 6);
    const wMid = (b0.west + b1.west) * 0.5;
    const rotY = Math.atan2(b1.west - b0.west, 6);
    const segLen = Math.hypot(b1.west - b0.west, 6) + 0.12;

    if (!isNearBalcony(zMid) && !isNearPier(zMid)) {
      railSegs.push({ x: wMid + eastOverhang - 0.25, y: deckY, z: zMid, rotY, lenScale: segLen / 6.0 });
      // Airtight curved riverfront balustrade safety colliders (2 overlapping boxes per 6m segment)
      for (const subZ of [z + 1.5, z + 4.5]) {
        const sw = getRiverBanks(subZ).west;
        registerCollider(sw + eastOverhang - 0.25, subZ, 0.55, 1.65, 1.8, deckY - 0.3);
      }
    }

    // Low manicured boxwood hedge strip along west retaining wall base (clear of stairs!)
    if (!isNearStair(zMid)) {
      hedgeSpots.push({ x: wMid - westOffset - 0.72, y: GROUND_Y + 0.42, z: zMid, rotY, lenScale: segLen / 6.0 });
      // West retaining-wall barrier so vehicles can't clip into terrace & walkers use the 7 grand staircases
      for (const subZ of [z + 1.5, z + 4.5]) {
        const sw = getRiverBanks(subZ).west;
        registerCollider(sw - westOffset, subZ, 0.48, 1.65, elevation + 0.5, GROUND_Y);
      }
    }
  }

  let pierIdx = 0;
  for (let z = zMin + 4; z <= zMax - 4; z += 12) {
    const b0 = getRiverBanks(z - 4);
    const b1 = getRiverBanks(z + 4);
    const w = (b0.west + b1.west) * 0.5;
    const rotY = Math.atan2(b1.west - b0.west, 8);

    if (!isNearBalcony(z) && !isNearPier(z)) {
      pierSpots.push({ x: w + eastOverhang - 0.28, y: deckY, z, rotY });
      if (pierIdx % 2 === 0) {
        lampSpots.push({ x: w + eastOverhang - 0.28, y: deckY + 1.18, z, rotY });
      }
    }
    // Alternating heritage lamp along west terrace edge (facing Zhongshan East 1st Rd)
    if (pierIdx % 2 === 1 && !isNearStair(z)) {
      lampSpots.push({ x: w - westOffset + 0.65, y: deckY, z, rotY });
    }
    // Sculpted European flower urns & teak skyline viewing benches
    if (pierIdx % 2 === 0 && !isNearStair(z)) {
      urnSpots.push({ x: w - westOffset + 1.65, y: deckY, z, rotY });
    } else if (!isNearStair(z)) {
      benchSpots.push({ x: w - westOffset + 2.3, y: deckY, z, rotY });
    }
    pierIdx++;
  }

  const dummy = new THREE.Object3D();

  // Continuous Art Deco double-rail bronze & champagne-gold balustrade
  const topRailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.11, 6.0), goldMat, railSegs.length);
  const midRailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.08, 6.0), bronzeMat, railSegs.length);
  const lowRailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.08, 6.0), bronzeMat, railSegs.length);
  const balusterInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.92, 5),
    bronzeMat,
    railSegs.length * 4
  );

  let balIdx = 0;
  railSegs.forEach((s, i) => {
    dummy.rotation.set(0, s.rotY, 0);
    dummy.scale.set(1, 1, s.lenScale);

    dummy.position.set(s.x, s.y + 1.06, s.z);
    dummy.updateMatrix();
    topRailInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(s.x, s.y + 0.62, s.z);
    dummy.updateMatrix();
    midRailInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(s.x, s.y + 0.18, s.z);
    dummy.updateMatrix();
    lowRailInst.setMatrixAt(i, dummy.matrix);

    const sinY = Math.sin(s.rotY);
    const cosY = Math.cos(s.rotY);
    dummy.scale.set(1, 1, 1);
    for (const off of [-2.25, -0.75, 0.75, 2.25]) {
      dummy.position.set(s.x + sinY * off, s.y + 0.6, s.z + cosY * off);
      dummy.updateMatrix();
      balusterInst.setMatrixAt(balIdx++, dummy.matrix);
    }
  });
  group.add(topRailInst, midRailInst, lowRailInst, balusterInst);

  // Carved Granite Masonry Piers along the riverfront balustrade
  const pierBodyInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.72, 1.18, 0.72), corniceMat, pierSpots.length);
  const pierCapInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.86, 0.14, 0.86), darkGraniteMat, pierSpots.length);
  const pierBandInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.76, 0.09, 0.76), goldMat, pierSpots.length);
  pierSpots.forEach((p, i) => {
    dummy.rotation.set(0, p.rotY, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(p.x, p.y + 0.59, p.z);
    dummy.updateMatrix();
    pierBodyInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 1.21, p.z);
    dummy.updateMatrix();
    pierCapInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(p.x, p.y + 0.94, p.z);
    dummy.updateMatrix();
    pierBandInst.setMatrixAt(i, dummy.matrix);
  });
  group.add(pierBodyInst, pierCapInst, pierBandInst);

  // Classic Shanghai Bund Vintage Double-Globe Heritage Streetlamps (Instanced!)
  const lampPostInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.15, 4.4, 8), bronzeMat, lampSpots.length);
  const lampArmInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.1, 1.75), goldMat, lampSpots.length);
  const lampGlobeInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 10, 10), opalGlassMat, lampSpots.length * 2);
  let gIdx = 0;
  lampSpots.forEach((l, i) => {
    dummy.rotation.set(0, l.rotY, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(l.x, l.y + 2.2, l.z);
    dummy.updateMatrix();
    lampPostInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(l.x, l.y + 4.35, l.z);
    dummy.updateMatrix();
    lampArmInst.setMatrixAt(i, dummy.matrix);

    const sinY = Math.sin(l.rotY);
    const cosY = Math.cos(l.rotY);
    for (const side of [-0.82, 0.82]) {
      dummy.position.set(l.x + sinY * side, l.y + 4.62, l.z + cosY * side);
      dummy.updateMatrix();
      lampGlobeInst.setMatrixAt(gIdx++, dummy.matrix);
    }
  });
  group.add(lampPostInst, lampArmInst, lampGlobeInst);

  // Sculpted Classical Granite Flower Urns with Lush Topiary & Seasonal Blooms
  const urnBaseInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.72, 0.5, 0.78, 10), corniceMat, urnSpots.length);
  const urnRimInst = new THREE.InstancedMesh(new THREE.TorusGeometry(0.72, 0.08, 6, 12), goldMat, urnSpots.length);
  const urnFoliageInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.68, 1), hedgeMat, urnSpots.length);
  const urnBloomMat = new THREE.MeshStandardMaterial({ color: 0xe85d88, emissive: 0x551228, emissiveIntensity: 0.25, roughness: 0.6 });
  const urnBloomInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.34, 0), urnBloomMat, urnSpots.length);
  urnSpots.forEach((u, i) => {
    dummy.rotation.set(0, u.rotY, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(u.x, u.y + 0.39, u.z);
    dummy.updateMatrix();
    urnBaseInst.setMatrixAt(i, dummy.matrix);

    dummy.rotation.set(Math.PI * 0.5, 0, 0);
    dummy.position.set(u.x, u.y + 0.78, u.z);
    dummy.updateMatrix();
    urnRimInst.setMatrixAt(i, dummy.matrix);

    dummy.rotation.set(0, i * 0.7, 0);
    dummy.scale.set(1, 0.78, 1);
    dummy.position.set(u.x, u.y + 1.05, u.z);
    dummy.updateMatrix();
    urnFoliageInst.setMatrixAt(i, dummy.matrix);

    dummy.scale.set(1, 0.65, 1);
    dummy.position.set(u.x, u.y + 1.46, u.z);
    dummy.updateMatrix();
    urnBloomInst.setMatrixAt(i, dummy.matrix);
  });
  group.add(urnBaseInst, urnRimInst, urnFoliageInst, urnBloomInst);

  // Luxury Teak & Dark-Bronze Skyline Viewing Benches (facing Lujiazui!)
  const benchSeatInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.68, 0.1, 2.8), teakMat, benchSpots.length);
  const benchBackInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.48, 2.8), teakMat, benchSpots.length);
  const benchLegInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.64, 0.46, 0.12), bronzeMat, benchSpots.length * 2);
  let blIdx = 0;
  benchSpots.forEach((b, i) => {
    dummy.rotation.set(0, b.rotY, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(b.x, b.y + 0.48, b.z);
    dummy.updateMatrix();
    benchSeatInst.setMatrixAt(i, dummy.matrix);

    const cosY = Math.cos(b.rotY);
    const sinY = Math.sin(b.rotY);
    dummy.position.set(b.x - cosY * 0.3, b.y + 0.76, b.z + sinY * 0.3);
    dummy.updateMatrix();
    benchBackInst.setMatrixAt(i, dummy.matrix);

    for (const off of [-1.15, 1.15]) {
      dummy.position.set(b.x + sinY * off, b.y + 0.23, b.z + cosY * off);
      dummy.updateMatrix();
      benchLegInst.setMatrixAt(blIdx++, dummy.matrix);
    }
  });
  group.add(benchSeatInst, benchBackInst, benchLegInst);

  // Street-level lush manicured boxwood hedge strip along west retaining plinth
  const hedgeInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.72, 6.0), hedgeMat, hedgeSpots.length);
  hedgeSpots.forEach((h, i) => {
    dummy.rotation.set(0, h.rotY, 0);
    dummy.scale.set(1, 1, h.lenScale);
    dummy.position.set(h.x, h.y, h.z);
    dummy.updateMatrix();
    hedgeInst.setMatrixAt(i, dummy.matrix);
  });
  group.add(hedgeInst);

  parentGroup.add(group);
  return group;
}
