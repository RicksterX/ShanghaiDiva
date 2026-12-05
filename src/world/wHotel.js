import * as THREE from 'three';
import { GROUND_Y, W_HOTEL, registerCollider } from './config.js';

function createWHotelFacadeTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Sleek reflective silver-blue curtain wall glass base
  const bg = ctx.createLinearGradient(0, 0, 0, 1024);
  bg.addColorStop(0, '#5a83a8');
  bg.addColorStop(0.45, '#3b6285');
  bg.addColorStop(1, '#27435e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle vertical glass mullions
  ctx.fillStyle = 'rgba(200, 226, 248, 0.22)';
  for (let x = 0; x < 512; x += 16) {
    ctx.fillRect(x, 0, 2, 1024);
  }

  // Horizontal brushed-silver aluminum floor spandrel bands (iconic W Shanghai horizontal striping)
  const floors = 42;
  const floorH = 1024 / floors;
  for (let f = 0; f < floors; f++) {
    const y = Math.floor(f * floorH);
    const spandrel = ctx.createLinearGradient(0, y, 0, y + 7);
    spandrel.addColorStop(0, '#eef5fc');
    spandrel.addColorStop(0.5, '#b7cadc');
    spandrel.addColorStop(1, '#7c94ab');
    ctx.fillStyle = spandrel;
    ctx.fillRect(0, y, 512, 6);
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.repeat.set(3, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  // Matching night emissive window map (warm luxury hotel suites + subtle magenta/amber W lounge glow)
  const ec = document.createElement('canvas');
  ec.width = 512;
  ec.height = 1024;
  const ectx = ec.getContext('2d');
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 512, 1024);

  let seed = 42019;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let f = 0; f < floors; f++) {
    const y = Math.floor(f * floorH) + 7;
    const h = Math.max(4, Math.floor(floorH) - 9);
    // Top 3 penthouse/sky-bar floors have signature W magenta-violet & gold lighting
    const isCrown = f < 3;
    for (let col = 0; col < 16; col++) {
      const litChance = isCrown ? 0.88 : 0.42;
      if (rnd() < litChance) {
        const x = col * 32 + 3;
        const w = 26;
        if (isCrown) {
          ectx.fillStyle = rnd() < 0.45 ? '#ff55cc' : '#ffddaa';
        } else {
          const r = rnd();
          ectx.fillStyle = r < 0.7 ? '#ffdfaa' : r < 0.9 ? '#ffeec8' : '#b8dcff';
        }
        ectx.fillRect(x, y, w, h);
      }
    }
  }

  const emissiveMap = new THREE.CanvasTexture(ec);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.ClampToEdgeWrapping;
  emissiveMap.repeat.set(3, 1);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

function createWLogoTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  // Crisp glowing W Shanghai architectural crown emblem
  ctx.shadowColor = 'rgba(255, 225, 255, 0.95)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 350px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('W', 256, 272);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHelipadTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // High-grip dark aviation concrete/asphalt deck
  const grad = ctx.createRadialGradient(512, 512, 80, 512, 512, 512);
  grad.addColorStop(0, '#363d46');
  grad.addColorStop(0.75, '#2b3139');
  grad.addColorStop(1, '#20252c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle radial concrete expansion seams
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(512, 512);
    ctx.lineTo(512 + Math.cos(a) * 512, 512 + Math.sin(a) * 512);
    ctx.stroke();
  }

  // Outer white safety perimeter ring
  ctx.strokeStyle = '#e8eef5';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(512, 512, 468, 0, Math.PI * 2);
  ctx.stroke();

  // Classic ICAO bright yellow touchdown & positioning circle (TLOF)
  ctx.strokeStyle = '#ffd026';
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.arc(512, 512, 345, 0, Math.PI * 2);
  ctx.stroke();

  // Inner dashed alignment ring
  ctx.save();
  ctx.setLineDash([28, 22]);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(512, 512, 405, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Crisp White Bold "H" Helipad Marking
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(356, 290, 62, 444);
  ctx.fillRect(606, 290, 62, 444);
  ctx.fillRect(356, 480, 312, 64);

  // W SHANGHAI & Max Weight Stencils
  ctx.fillStyle = '#ffd026';
  ctx.font = 'bold 42px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('W SHANGHAI · THE BUND', 512, 215);
  ctx.fillStyle = '#dce6f2';
  ctx.font = 'bold 34px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('HELIPAD · 12T MAX', 512, 835);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createSignTexture(text, subtext = '', bg = '#150e24', fg = '#ffffff', accent = '#ff44cc') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 148);
  ctx.fillStyle = fg;
  ctx.font = 'bold 54px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, subtext ? 62 : 80);
  if (subtext) {
    ctx.fillStyle = accent;
    ctx.font = '600 26px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(subtext, 256, 118);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildWHotel(scene) {
  const group = new THREE.Group();
  const { cx, cz, towerH, helipadY } = W_HOTEL;
  group.position.set(cx, 0, cz);

  // Rotate slightly so the wide elliptical facade & WET Deck face South-East toward Oriental Pearl & Lujiazui
  const towerGroup = new THREE.Group();
  towerGroup.rotation.y = -0.34;
  group.add(towerGroup);

  const { map: facadeMap, emissiveMap: facadeEmissive } = createWHotelFacadeTexture();

  // ── 1. Iconic Curved Elliptical Glass Tower (上海外滩W酒店主塔) ────────────────
  const towerGlassMat = new THREE.MeshStandardMaterial({
    map: facadeMap,
    emissive: new THREE.Color(0xfff1dd),
    emissiveMap: facadeEmissive,
    emissiveIntensity: 0.28,
    metalness: 0.72,
    roughness: 0.16
  });

  // Elliptical cylinder scaled along X/Z for W Shanghai's signature sleek curved silhouette
  const coreGeo = new THREE.CylinderGeometry(20.5, 21.8, towerH - 2.0, 48, 1, false);
  const coreMesh = new THREE.Mesh(coreGeo, towerGlassMat);
  coreMesh.scale.set(1.0, 1.0, 0.72);
  coreMesh.position.y = GROUND_Y + (towerH - 2.0) * 0.5;
  coreMesh.castShadow = true;
  coreMesh.receiveShadow = true;
  towerGroup.add(coreMesh);

  // Horizontal brushed-silver architectural rib rings wrapping the curved tower
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0xdce7f2,
    metalness: 0.82,
    roughness: 0.22
  });
  for (let y = 18; y <= towerH - 6; y += 14) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(21.1, 0.32, 8, 48), ribMat);
    rib.rotation.x = Math.PI / 2;
    rib.scale.set(1.0, 0.72, 1.0);
    rib.position.y = GROUND_Y + y;
    towerGroup.add(rib);
  }

  // Crown accent neon LED ring just beneath the rooftop helipad (signature W magenta/violet night glow)
  const crownLedMat = new THREE.MeshStandardMaterial({
    color: 0xff55dd,
    emissive: 0xff44cc,
    emissiveIntensity: 0.6,
    roughness: 0.25
  });
  const crownLed = new THREE.Mesh(new THREE.TorusGeometry(20.7, 0.42, 10, 48), crownLedMat);
  crownLed.rotation.x = Math.PI / 2;
  crownLed.scale.set(1.0, 0.72, 1.0);
  crownLed.position.y = GROUND_Y + towerH - 3.6;
  towerGroup.add(crownLed);

  // ── 2. Prominent Glowing "W" Crown Emblem (Both River & City Facades) ──────────
  const wLogoTex = createWLogoTexture();
  const wLogoMat = new THREE.MeshStandardMaterial({
    map: wLogoTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: wLogoTex,
    emissiveIntensity: 1.5,
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.2,
    side: THREE.DoubleSide
  });

  // River-facing (South-East) W Logo
  const wFront = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 14.5), wLogoMat);
  wFront.position.set(0, GROUND_Y + towerH - 13.5, 15.2);
  towerGroup.add(wFront);

  // City-facing (North-West) W Logo
  const wBack = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 14.5), wLogoMat);
  wBack.position.set(0, GROUND_Y + towerH - 13.5, -15.2);
  wBack.rotation.y = Math.PI;
  towerGroup.add(wBack);

  // ── 3. Sculpted Curved White Podium, WET® Deck Infinity Pool & Cherry-Blossom Gardens ──
  const podiumWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf0ece6,
    roughness: 0.36,
    metalness: 0.14
  });
  const podiumGlassMat = new THREE.MeshStandardMaterial({
    color: 0x3f688a,
    emissive: 0xffd6a0,
    emissiveIntensity: 0.18,
    metalness: 0.78,
    roughness: 0.15
  });
  const podiumAccentMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d0,
    emissive: 0xffd28a,
    emissiveIntensity: 0.55,
    roughness: 0.3
  });

  // Lower curved podium tier (sweeping toward the river like the reference image)
  const pod1 = new THREE.Mesh(new THREE.CylinderGeometry(31, 33, 9.5, 40), podiumWhiteMat);
  pod1.scale.set(1.18, 1, 0.82);
  pod1.position.set(11, GROUND_Y + 4.75, 10);
  pod1.castShadow = true;
  pod1.receiveShadow = true;
  towerGroup.add(pod1);

  // Glass ribbon windows along podium 1
  const pod1Glass = new THREE.Mesh(new THREE.CylinderGeometry(31.4, 32.2, 4.6, 40), podiumGlassMat);
  pod1Glass.scale.set(1.18, 1, 0.82);
  pod1Glass.position.set(11, GROUND_Y + 4.8, 10);
  towerGroup.add(pod1Glass);

  // Warm ribbon LED trim along podium edge
  const pod1Trim = new THREE.Mesh(new THREE.TorusGeometry(31.2, 0.24, 8, 44), podiumAccentMat);
  pod1Trim.rotation.x = Math.PI / 2;
  pod1Trim.scale.set(1.18, 0.82, 1);
  pod1Trim.position.set(11, GROUND_Y + 9.4, 10);
  towerGroup.add(pod1Trim);

  // Upper podium tier (houses the iconic WET® Deck outdoor infinity pool overlooking Lujiazui!)
  const pod2 = new THREE.Mesh(new THREE.CylinderGeometry(24, 25.5, 8.2, 36), podiumWhiteMat);
  pod2.scale.set(1.14, 1, 0.8);
  pod2.position.set(14, GROUND_Y + 13.6, 12);
  pod2.castShadow = true;
  pod2.receiveShadow = true;
  towerGroup.add(pod2);

  const pod2Glass = new THREE.Mesh(new THREE.CylinderGeometry(24.4, 24.9, 4.0, 36), podiumGlassMat);
  pod2Glass.scale.set(1.14, 1, 0.8);
  pod2Glass.position.set(14, GROUND_Y + 13.6, 12);
  towerGroup.add(pod2Glass);

  // WET® Deck Infinity Pool on top of Podium 2 (y = GROUND_Y + 17.85)
  const poolY = GROUND_Y + 17.82;
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x24d6e8,
    emissive: 0x18b8d4,
    emissiveIntensity: 0.72,
    roughness: 0.12,
    metalness: 0.25
  });
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(20, 0.35, 9.5), poolMat);
  poolWater.position.set(18, poolY, 15);
  towerGroup.add(poolWater);

  // Pool deck wood planking & white sun loungers
  const deckWoodMat = new THREE.MeshStandardMaterial({ color: 0xb08a62, roughness: 0.75 });
  const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(25, 0.22, 14.5), deckWoodMat);
  poolDeck.position.set(17, poolY - 0.1, 14.5);
  towerGroup.add(poolDeck);

  const loungerMat = new THREE.MeshStandardMaterial({ color: 0xfaf6f0, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const lounger = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 2.6), loungerMat);
    lounger.position.set(10 + i * 3.8, poolY + 0.25, 9.2);
    towerGroup.add(lounger);
  }

  // Landscaped Podium Rooftop Gardens + Pink Cherry-Blossom Trees (from reference image!)
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x4b8f44, roughness: 0.88 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xf49ec0, roughness: 0.72 });
  const lushMat = new THREE.MeshStandardMaterial({ color: 0x2f7d3a, roughness: 0.8 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4330, roughness: 0.9 });

  const gardenPatch = new THREE.Mesh(new THREE.CylinderGeometry(28.5, 28.5, 0.35, 32), lawnMat);
  gardenPatch.scale.set(1.14, 1, 0.78);
  gardenPatch.position.set(11, GROUND_Y + 9.65, 10);
  towerGroup.add(gardenPatch);

  const addOrnamentalTree = (parent, tx, ty, tz, isBlossom = false, s = 1.0) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * s, 0.28 * s, 2.2 * s, 6), trunkMat);
    trunk.position.set(tx, ty + 1.1 * s, tz);
    parent.add(trunk);
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.75 * s, 1),
      isBlossom ? blossomMat : lushMat
    );
    crown.scale.set(1.2, 0.85, 1.2);
    crown.position.set(tx, ty + 2.6 * s, tz);
    parent.add(crown);
  };

  // Podium terrace cherry blossoms & greenery
  const terraceTrees = [
    [-12, 9.8, 22, true, 1.0],
    [-4, 9.8, 26, false, 1.1],
    [8, 9.8, 29, true, 1.05],
    [22, 9.8, 27, true, 1.15],
    [34, 9.8, 20, false, 1.1],
    [38, 9.8, 8, true, 1.0],
    [-15, 9.8, 10, false, 0.95],
    [2, 17.9, 18, true, 0.9],
    [30, 17.9, 14, true, 0.95]
  ];
  for (const [tx, ty, tz, isBlossom, s] of terraceTrees) {
    addOrnamentalTree(towerGroup, tx, GROUND_Y + ty, tz, isBlossom, s);
  }

  // North Bund Waterfront Park Green Belt in front of W Hotel (connecting smoothly to Huangpu River!)
  const parkLawn = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 0.26, 28), lawnMat);
  parkLawn.scale.set(1.3, 1, 0.9);
  parkLawn.position.set(42, GROUND_Y + 0.13, 30);
  group.add(parkLawn);

  const parkTrees = [
    [36, 42, false, 1.5],
    [52, 34, true, 1.35],
    [62, 18, false, 1.6],
    [48, 8, false, 1.45],
    [66, 44, false, 1.5],
    [24, 52, true, 1.3],
    [44, 56, false, 1.55],
    [72, 28, true, 1.3],
    [16, 44, false, 1.4]
  ];
  for (const [tx, tz, isBlossom, s] of parkTrees) {
    addOrnamentalTree(group, tx, GROUND_Y, tz, isBlossom, s);
  }

  // Ground-floor Porte-Cochère Entrance & Glowing "W SHANGHAI" Sign
  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.65, 9),
    new THREE.MeshStandardMaterial({ color: 0x1b1e26, metalness: 0.7, roughness: 0.25 })
  );
  canopy.position.set(-4, GROUND_Y + 5.2, 29);
  towerGroup.add(canopy);

  const signTex = createSignTexture('W SHANGHAI', 'THE BUND · 北外滩', '#160d24', '#ffffff', '#ff55cc');
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(11.5, 3.6),
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: signTex,
      emissiveIntensity: 0.9,
      roughness: 0.3
    })
  );
  signMesh.position.set(-4, GROUND_Y + 7.2, 33.6);
  towerGroup.add(signMesh);

  // ── 4. Rooftop Helipad (顶楼直升机停机坪 — Landable at y = helipadY!) ────────────
  // Unrotated world-aligned helipad group centered at (cx, helipadY, cz)
  const helipadGroup = new THREE.Group();
  helipadGroup.position.set(0, helipadY, 0);
  group.add(helipadGroup);

  // Steel support truss collar under the cantilevered circular helipad deck
  const supportCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(18.2, 15.2, 2.2, 36),
    new THREE.MeshStandardMaterial({ color: 0x3b4450, metalness: 0.72, roughness: 0.35 })
  );
  supportCollar.position.y = -1.25;
  helipadGroup.add(supportCollar);

  // Circular Helipad Deck (top surface sits cleanly at y = 0 in helipadGroup -> world y = helipadY!)
  const helipadTex = createHelipadTexture();
  const deckGeo = new THREE.CylinderGeometry(18.6, 18.8, 0.45, 48);
  const deckMatTop = new THREE.MeshStandardMaterial({
    map: helipadTex,
    roughness: 0.78,
    metalness: 0.12
  });
  const deckMatSide = new THREE.MeshStandardMaterial({
    color: 0xd9a81e,
    roughness: 0.45,
    metalness: 0.35
  });
  const deckMesh = new THREE.Mesh(deckGeo, [deckMatSide, deckMatTop, deckMatSide]);
  deckMesh.position.y = -0.225;
  deckMesh.receiveShadow = true;
  helipadGroup.add(deckMesh);

  // Angled Perimeter Safety Net Rim (sits slightly below deck level so skids/rotors never clip!)
  const safetyNetMat = new THREE.MeshStandardMaterial({
    color: 0x9aa8b8,
    metalness: 0.65,
    roughness: 0.4,
    wireframe: true
  });
  const safetyNet = new THREE.Mesh(new THREE.CylinderGeometry(20.6, 18.8, 0.55, 36, 2, true), safetyNetMat);
  safetyNet.position.y = -0.35;
  helipadGroup.add(safetyNet);

  // 24 Aviation Perimeter Approach & Touchdown LEDs (glowing green/amber ring!)
  const perimeterLeds = [];
  const ledGeo = new THREE.SphereGeometry(0.26, 8, 8);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const isCardinal = i % 6 === 0;
    const ledMat = new THREE.MeshStandardMaterial({
      color: isCardinal ? 0xff4433 : 0x38ff8c,
      emissive: isCardinal ? 0xff3322 : 0x22ee77,
      emissiveIntensity: 1.6,
      roughness: 0.2
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(Math.cos(a) * 18.2, 0.16, Math.sin(a) * 18.2);
    helipadGroup.add(led);
    perimeterLeds.push({ mat: ledMat, phase: i * 0.26, isCardinal });
  }

  // Animated Orange-and-White Aviation Windsock at NW rim (clear of landing center!)
  const sockMast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 4.6, 8),
    new THREE.MeshStandardMaterial({ color: 0xe6ecf2, metalness: 0.7, roughness: 0.3 })
  );
  sockMast.position.set(-15.5, 2.3, -11.5);
  helipadGroup.add(sockMast);

  const windsockPivot = new THREE.Group();
  windsockPivot.position.set(-15.5, 4.45, -11.5);
  helipadGroup.add(windsockPivot);

  const sockColors = [0xff5511, 0xffffff, 0xff5511, 0xffffff, 0xff5511];
  for (let i = 0; i < sockColors.length; i++) {
    const r1 = 0.36 - i * 0.045;
    const r2 = 0.36 - (i + 1) * 0.045;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(r2, r1, 0.56, 10, 1, true),
      new THREE.MeshStandardMaterial({
        color: sockColors[i],
        emissive: sockColors[i] === 0xff5511 ? 0x551800 : 0x222222,
        emissiveIntensity: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.65
      })
    );
    seg.rotation.z = -Math.PI / 2;
    seg.position.x = 0.35 + i * 0.54;
    windsockPivot.add(seg);
  }

  // Register tower & podium colliders (tower stops 1.5m below helipadY so helicopters land cleanly on top!)
  registerCollider(cx, cz, 19.2, 15.2, towerH - 1.5, GROUND_Y);
  registerCollider(cx + 12, cz + 12, 26, 20, 17.5, GROUND_Y);

  scene.add(group);

  return {
    group,
    update(dt, elapsed, nightFactor) {
      // Scale building facade & luxury crown illumination smoothly from day to night
      towerGlassMat.emissiveIntensity = THREE.MathUtils.lerp(0.14, 0.92, nightFactor);
      podiumGlassMat.emissiveIntensity = THREE.MathUtils.lerp(0.12, 0.75, nightFactor);
      crownLedMat.emissiveIntensity = THREE.MathUtils.lerp(0.45, 2.2, nightFactor);
      wLogoMat.emissiveIntensity = THREE.MathUtils.lerp(0.85, 2.6, nightFactor);
      poolMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 1.05, nightFactor);

      // Aviation helipad perimeter lights pulse gently (brighter at dusk/night)
      const ledBase = THREE.MathUtils.lerp(0.75, 2.4, nightFactor);
      for (const l of perimeterLeds) {
        if (l.isCardinal) {
          const blink = Math.sin(elapsed * 4.2 + l.phase) > 0.15 ? 1.45 : 0.25;
          l.mat.emissiveIntensity = ledBase * blink;
        } else {
          const wave = 0.75 + 0.35 * Math.sin(elapsed * 3.0 - l.phase);
          l.mat.emissiveIntensity = ledBase * wave;
        }
      }

      // Windsock flutters naturally in the Huangpu River breeze
      windsockPivot.rotation.y = 0.65 + Math.sin(elapsed * 1.4) * 0.18;
      windsockPivot.rotation.z = Math.sin(elapsed * 4.8) * 0.08 - 0.1;
    }
  };
}
