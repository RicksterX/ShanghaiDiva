import * as THREE from 'three';
import { GROUND_Y, W_HOTEL, W_ELEVATOR, getWLevelY, registerCollider } from './config.js';
import { createRealisticHuman } from './humanFactory.js';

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

export function buildWHotel(scene, soundEngine = null) {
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

  // Restore 100% Original Unbroken Sleek Curved Elliptical Glass Tower (zero exterior cutouts or ugly protrusions!)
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

  // Lower curved podium tier (sweeping East toward the river, cleanly clear of the South 3-Story Walkable Lobby!)
  const pod1 = new THREE.Mesh(new THREE.CylinderGeometry(21, 22.5, 9.5, 40), podiumWhiteMat);
  pod1.scale.set(1.12, 1, 0.78);
  pod1.position.set(16, GROUND_Y + 4.75, 2);
  pod1.castShadow = true;
  pod1.receiveShadow = true;
  towerGroup.add(pod1);

  // Glass ribbon windows along podium 1
  const pod1Glass = new THREE.Mesh(new THREE.CylinderGeometry(21.4, 22.0, 4.6, 40), podiumGlassMat);
  pod1Glass.scale.set(1.12, 1, 0.78);
  pod1Glass.position.set(16, GROUND_Y + 4.8, 2);
  towerGroup.add(pod1Glass);

  // Warm ribbon LED trim along podium edge
  const pod1Trim = new THREE.Mesh(new THREE.TorusGeometry(21.2, 0.24, 8, 44), podiumAccentMat);
  pod1Trim.rotation.x = Math.PI / 2;
  pod1Trim.scale.set(1.12, 0.78, 1);
  pod1Trim.position.set(16, GROUND_Y + 9.4, 2);
  towerGroup.add(pod1Trim);

  // Upper podium tier (houses the iconic WET® Deck outdoor infinity pool overlooking Lujiazui!)
  const pod2 = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 18.8, 8.2, 36), podiumWhiteMat);
  pod2.scale.set(1.1, 1, 0.78);
  pod2.position.set(18, GROUND_Y + 13.6, 3);
  pod2.castShadow = true;
  pod2.receiveShadow = true;
  towerGroup.add(pod2);

  const pod2Glass = new THREE.Mesh(new THREE.CylinderGeometry(17.9, 18.4, 4.0, 36), podiumGlassMat);
  pod2Glass.scale.set(1.1, 1, 0.78);
  pod2Glass.position.set(18, GROUND_Y + 13.6, 3);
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
  const poolWater = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 8.2), poolMat);
  poolWater.position.set(20, poolY, 5);
  towerGroup.add(poolWater);

  // Pool deck wood planking & white sun loungers
  const deckWoodMat = new THREE.MeshStandardMaterial({ color: 0xb08a62, roughness: 0.75 });
  const poolDeck = new THREE.Mesh(new THREE.BoxGeometry(20, 0.22, 12.2), deckWoodMat);
  poolDeck.position.set(19, poolY - 0.1, 4.5);
  towerGroup.add(poolDeck);

  const loungerMat = new THREE.MeshStandardMaterial({ color: 0xfaf6f0, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const lounger = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 2.6), loungerMat);
    lounger.position.set(12 + i * 3.4, poolY + 0.25, 0.2);
    towerGroup.add(lounger);
  }

  // Landscaped Podium Rooftop Gardens + Pink Cherry-Blossom Trees (from reference image!)
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x4b8f44, roughness: 0.88 });
  const blossomMat = new THREE.MeshStandardMaterial({ color: 0xf49ec0, roughness: 0.72 });
  const lushMat = new THREE.MeshStandardMaterial({ color: 0x2f7d3a, roughness: 0.8 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4330, roughness: 0.9 });

  const gardenPatch = new THREE.Mesh(new THREE.CylinderGeometry(19.5, 19.5, 0.35, 32), lawnMat);
  gardenPatch.scale.set(1.1, 1, 0.76);
  gardenPatch.position.set(16, GROUND_Y + 9.65, 2);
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

  // North Bund Waterfront Park Green Belt East of W Hotel (cleanly clear of the 3-Story Walkable Lobby!)
  const parkLawn = new THREE.Mesh(new THREE.CylinderGeometry(32, 32, 0.26, 28), lawnMat);
  parkLawn.scale.set(1.15, 1, 0.9);
  parkLawn.position.set(56, GROUND_Y + 0.13, 30);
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

  // ── 3B. WALKABLE 3-STORY TRIPLE-HEIGHT W LIVING ROOM LOBBY, VIP DROP-OFF & EXCLUSIVE PARKING! ──
  const lb = W_HOTEL.lobby; // { cx: -147, cz: -438, halfW: 20, halfD: 14, height: 14.4 }
  const lobbyGroup = new THREE.Group();
  lobbyGroup.position.set(lb.cx - cx, GROUND_Y, lb.cz - cz);
  group.add(lobbyGroup);

  const lHW = lb.halfW; // 20m (40m wide)
  const lHD = lb.halfD; // 14m (28m deep)
  const lH = lb.height; // 14.4m (3 full stories!)

  // Graphic Playful Obsidian-Terrazzo Floor Texture for W Living Room
  function createWFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#181524';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle chic diagonal champagne grid lines
    ctx.strokeStyle = 'rgba(255, 224, 180, 0.12)';
    ctx.lineWidth = 2;
    for (let i = -512; i < 1024; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 512, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i, 512);
      ctx.lineTo(i + 512, 0);
      ctx.stroke();
    }
    // Playful terrazzo flecks in magenta, cyan, gold & ivory
    const flecks = ['#ff44aa', '#38e8ff', '#ffd166', '#f4edf8'];
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = flecks[i % flecks.length];
      ctx.globalAlpha = 0.22;
      const fx = (i * 97) % 512;
      const fy = (i * 173) % 512;
      ctx.fillRect(fx, fy, 4 + (i % 5), 4 + ((i * 3) % 5));
    }
    ctx.globalAlpha = 1;
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 4);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Materials for W Shanghai Playful & Chic Living Room
  const wFloorMat = new THREE.MeshStandardMaterial({ map: createWFloorTex(), roughness: 0.22, metalness: 0.25 });
  const wDarkWallMat = new THREE.MeshStandardMaterial({ color: 0x1a1526, roughness: 0.35, metalness: 0.28 });
  const wBlackChromeMat = new THREE.MeshStandardMaterial({ color: 0x161822, roughness: 0.22, metalness: 0.85 });
  const wGoldMat = new THREE.MeshStandardMaterial({ color: 0xebc26c, roughness: 0.22, metalness: 0.88 });
  const wMagentaGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff44bb,
    emissive: 0xff22aa,
    emissiveIntensity: 0.95,
    roughness: 0.2
  });
  const wCyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38e8ff,
    emissive: 0x00d4ff,
    emissiveIntensity: 0.85,
    roughness: 0.2
  });
  const wWarmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffc864,
    emissiveIntensity: 0.85,
    roughness: 0.25
  });
  const wClearGlassMat = new THREE.MeshStandardMaterial({
    color: 0xc8e8ff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const wWhiteMarbleMat = new THREE.MeshStandardMaterial({ color: 0xf2eef5, roughness: 0.22, metalness: 0.1 });

  function addLobbyWall(lx, ly, lz, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(lx, ly + h * 0.5, lz);
    lobbyGroup.add(m);
    if (collide) {
      registerCollider(lb.cx + lx, lb.cz + lz, w * 0.5, d * 0.5, h, GROUND_Y + ly);
    }
    return m;
  }

  // Floor Slab & Soaring 3-Story Ceiling (y = 14.4m!)
  const lobbyFloor = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2, 0.22, lHD * 2), wFloorMat);
  lobbyFloor.position.set(0, 0.05, 0);
  lobbyFloor.receiveShadow = true;
  const lobbyRoof = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 + 0.8, 0.55, lHD * 2 + 0.8), wBlackChromeMat);
  lobbyRoof.position.set(0, lH + 0.25, 0);
  lobbyGroup.add(lobbyFloor, lobbyRoof);

  // Exterior Roofline Glowing W Magenta Neon Trim
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 + 1.0, 0.26, lHD * 2 + 1.0), wMagentaGlowMat);
  roofTrim.position.set(0, lH + 0.56, 0);
  lobbyGroup.add(roofTrim);

  // Solid North Wall (with open 4.4m Panoramic Elevator Portal at lx = +12.0!) & West Wall + Full 3-Story Glass Curtain Walls!
  addLobbyWall(-5.1, 0, -lHD, 29.8, lH, 0.45, wDarkWallMat, true);
  addLobbyWall(17.1, 0, -lHD, 5.8, lH, 0.45, wDarkWallMat, true);
  addLobbyWall(12.0, 3.4, -lHD, 4.6, lH - 3.4, 0.45, wDarkWallMat, false);
  const lobbyElevSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 1.35),
    new THREE.MeshBasicMaterial({ map: createSignTexture('🛗 W 云端观光电梯', 'LOBBY · 48F 客房 · ROOF 停机坪', '#140822', '#ffffff', '#38e8ff') })
  );
  lobbyElevSign.position.set(12.0, 4.35, -lHD + 0.28);
  lobbyGroup.add(lobbyElevSign);

  addLobbyWall(-lHW, 0, 0, 0.45, lH, lHD * 2, wDarkWallMat, true);
  addLobbyWall(lHW, 0, 0, 0.22, lH, lHD * 2, wClearGlassMat, true);
  // South Glass Curtain Wall with Wide 6m Central Walk-In Entrance (lx in [-3..+3])!
  addLobbyWall(-11.5, 0, lHD, 17.0, lH, 0.22, wClearGlassMat, true);
  addLobbyWall(11.5, 0, lHD, 17.0, lH, 0.22, wClearGlassMat, true);
  addLobbyWall(0, 4.6, lHD, 6.2, lH - 4.6, 0.22, wClearGlassMat, false);

  // Sleek Black-Chrome Mullions & 3-Story Horizontal Glow Bands on South & East Glass Facades
  for (let mx = -lHW; mx <= lHW; mx += 5) {
    if (Math.abs(mx) < 3.2) continue; // Keep central entrance doorway 100% clear!
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.18, lH, 0.28), wBlackChromeMat);
    mull.position.set(mx, lH * 0.5, lHD);
    lobbyGroup.add(mull);
  }
  for (let mz = -lHD; mz <= lHD; mz += 4.66) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.28, lH, 0.18), wBlackChromeMat);
    mull.position.set(lHW, lH * 0.5, mz);
    lobbyGroup.add(mull);
  }
  for (const bandY of [4.8, 9.6]) {
    const bandS = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2, 0.18, 0.34), wGoldMat);
    bandS.position.set(0, bandY, lHD);
    const bandE = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, lHD * 2), wGoldMat);
    bandE.position.set(lHW, bandY, 0);
    lobbyGroup.add(bandS, bandE);
  }

  // Twin Automatic Sensing Sliding Glass Entrance Doors at South Center (lx in [-3..+3], lz = +14)!
  const wAutoDoorL = new THREE.Group();
  wAutoDoorL.position.set(-1.5, 0, lHD + 0.06);
  const wAutoDoorR = new THREE.Group();
  wAutoDoorR.position.set(1.5, 0, lHD + 0.06);
  for (const dg of [wAutoDoorL, wAutoDoorR]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(2.95, 4.5, 0.08), wClearGlassMat);
    pane.position.y = 2.28;
    const accent = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.1, 0.12), wMagentaGlowMat);
    accent.position.y = 1.45;
    dg.add(pane, accent);
    lobbyGroup.add(dg);
  }
  let wAutoDoorOpen = 0;

  // Upper 2F & 3F Architectural Glass-Railed Mezzanine Galleries wrapping North & West inside the 3-Story Atrium!
  for (const mezY of [4.8, 9.6]) {
    const mezN = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 - 0.8, 0.32, 3.8), wDarkWallMat);
    mezN.position.set(0, mezY, -lHD + 2.1);
    const mezNTrim = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 - 0.8, 0.1, 0.12), mezY < 6 ? wMagentaGlowMat : wCyanGlowMat);
    mezNTrim.position.set(0, mezY - 0.16, -lHD + 3.98);
    const mezNRail = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 - 0.8, 1.05, 0.08), wClearGlassMat);
    mezNRail.position.set(0, mezY + 0.68, -lHD + 3.95);
    const mezW = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.32, lHD * 2 - 4.2), wDarkWallMat);
    mezW.position.set(-lHW + 2.1, mezY, 1.8);
    const mezWTrim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, lHD * 2 - 4.2), mezY < 6 ? wCyanGlowMat : wMagentaGlowMat);
    mezWTrim.position.set(-lHW + 3.98, mezY - 0.16, 1.8);
    const mezWRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, lHD * 2 - 4.2), wClearGlassMat);
    mezWRail.position.set(-lHW + 3.95, mezY + 0.68, 1.8);
    lobbyGroup.add(mezN, mezNTrim, mezNRail, mezW, mezWTrim, mezWRail);
  }

  // --- 3B-1) VIP PORTE-COCHÈRE DROP-OFF & EXCLUSIVE VALET PARKING PLAZA (lz in [+14..+40]) ---
  const dropOffAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x22202c, roughness: 0.78 });
  const dropOffApron = new THREE.Mesh(new THREE.BoxGeometry(42.0, 0.14, 26.0), dropOffAsphaltMat);
  dropOffApron.position.set(0, 0.07, lHD + 13.0);
  dropOffApron.receiveShadow = true;
  lobbyGroup.add(dropOffApron);

  // Cantilevered Sleek Black-Chrome & Magenta-Neon Porte-Cochère Canopy over Drop-Off!
  const porteCanopy = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.55, 8.8), wBlackChromeMat);
  porteCanopy.position.set(0, 5.2, lHD + 4.4);
  const porteGlow = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.16, 8.9), wMagentaGlowMat);
  porteGlow.position.set(0, 4.92, lHD + 4.4);
  lobbyGroup.add(porteCanopy, porteGlow);
  for (const px of [-8.8, 8.8]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.0, 12), wBlackChromeMat);
    col.position.set(px, 2.5, lHD + 8.0);
    lobbyGroup.add(col);
  }

  // Bold Glowing "W SHANGHAI · THE BUND · ARRIVAL" Canopy Sign!
  const canopySignTex = createSignTexture('W SHANGHAI', 'THE BUND · VIP DROP-OFF & LIVING ROOM', '#140c24', '#ffffff', '#ff44cc');
  const canopySign = new THREE.Mesh(
    new THREE.PlaneGeometry(12.2, 2.8),
    new THREE.MeshBasicMaterial({ map: canopySignTex })
  );
  canopySign.position.set(0, 6.85, lHD + 8.85);
  lobbyGroup.add(canopySign);

  // Plush Magenta VIP Arrival Carpet & Glowing Runway Bollards leading straight into the doors!
  const vipCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.06, 8.2),
    new THREE.MeshStandardMaterial({ color: 0xb01b72, roughness: 0.85 })
  );
  vipCarpet.position.set(0, 0.16, lHD + 4.0);
  lobbyGroup.add(vipCarpet);
  for (let b = 0; b < 4; b++) {
    for (const bx of [-2.4, 2.4]) {
      const boll = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.92, 8), wBlackChromeMat);
      boll.position.set(bx, 0.54, lHD + 1.2 + b * 2.1);
      const bTop = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), b % 2 === 0 ? wMagentaGlowMat : wCyanGlowMat);
      bTop.position.set(bx, 1.02, lHD + 1.2 + b * 2.1);
      lobbyGroup.add(boll, bTop);
    }
  }

  // Exclusive W VIP Valet Parking Zone (4 Marked Luxury Parking Bays at South-West Apron: lx in [-18..-2], lz in [+26..+36]!)
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xff66cc });
  const wheelStopMat = new THREE.MeshStandardMaterial({ color: 0x181820, roughness: 0.65 });
  const bayStartX = -17.5;
  const bayStep = 4.0;
  for (let i = 0; i <= 4; i++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 6.8), stripeMat);
    line.position.set(bayStartX + i * bayStep, 0.16, lHD + 19.5);
    lobbyGroup.add(line);
    if (i < 4) {
      const stop = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 0.26), wheelStopMat);
      stop.position.set(bayStartX + (i + 0.5) * bayStep, 0.22, lHD + 16.4);
      lobbyGroup.add(stop);
    }
  }
  const parkSignTex = createSignTexture('W VIP 专属停车区', 'VALET PARKING · 空位可停', '#140c24', '#ffffff', '#38e8ff');
  const parkSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.45), new THREE.MeshBasicMaterial({ map: parkSignTex, side: THREE.DoubleSide }));
  parkSign.position.set(-9.5, 2.55, lHD + 15.8);
  const parkPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.2, 8), wBlackChromeMat);
  parkPost.position.set(-9.5, 1.1, lHD + 15.8);
  lobbyGroup.add(parkSign, parkPost);

  // 2 Parked Exotic Supercars in Bays 1 & 4 (leaving Bays 2 & 3 open for the player's supercar!)
  function addParkedWSupercar(px, pz, bodyHex) {
    const cg = new THREE.Group();
    cg.position.set(px, 0.18, pz);
    const bMat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.16, metalness: 0.78 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.62, 4.65), bMat);
    body.position.y = 0.48;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.52, 2.25), wBlackChromeMat);
    cabin.position.set(0, 0.96, -0.15);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.12, 0.1), wCyanGlowMat);
    hl.position.set(0, 0.54, 2.34);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 0.1), wMagentaGlowMat);
    tl.position.set(0, 0.58, -2.34);
    cg.add(body, cabin, hl, tl);
    for (const [wx, wz] of [[-1.02, 1.38], [1.02, 1.38], [-1.02, -1.38], [1.02, -1.38]]) {
      const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12), wheelStopMat);
      wh.rotation.z = Math.PI * 0.5;
      wh.position.set(wx, 0.36, wz);
      cg.add(wh);
    }
    lobbyGroup.add(cg);
  }
  addParkedWSupercar(bayStartX + 0.5 * bayStep, lHD + 19.6, 0xc82288); // Iridescent W Magenta Supercar
  addParkedWSupercar(bayStartX + 3.5 * bayStep, lHD + 19.6, 0xf2f4f8); // Pearl-White GT Supercar

  // --- 3B-2) PLAYFUL & CHIC W LIVING ROOM INTERIOR (3-STORY ATRIUM!) ---
  // A) Center 3-Story Soaring Kinetic Chandelier + Floating Sculptural "W" Totem + Oversized Pink Balloon-Dog Pop-Art!
  const kineticChandelier = new THREE.Group();
  kineticChandelier.position.set(0, 0, 0.8);
  lobbyGroup.add(kineticChandelier);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rad = 1.6 + (i % 3) * 1.45;
    const dropY = 5.4 + (i % 4) * 1.65;
    const wireH = lH - dropY;
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, wireH, 5), wGoldMat);
    wire.position.set(Math.cos(a) * rad, dropY + wireH * 0.5, Math.sin(a) * rad);
    const orbMat = i % 3 === 0 ? wMagentaGlowMat : i % 3 === 1 ? wCyanGlowMat : wWarmGlowMat;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28 + (i % 3) * 0.1, 12, 10), orbMat);
    orb.position.set(Math.cos(a) * rad, dropY, Math.sin(a) * rad);
    kineticChandelier.add(wire, orb);
  }
  // Giant Glowing Neon Ring & Suspended "W" Emblem floating mid-air in the 3-story void!
  const halo1 = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.1, 10, 40), wMagentaGlowMat);
  halo1.rotation.x = Math.PI * 0.5;
  halo1.position.y = 8.4;
  const halo2 = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.09, 10, 36), wCyanGlowMat);
  halo2.rotation.x = Math.PI * 0.5;
  halo2.position.y = 6.2;
  const atriumW = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), wLogoMat);
  atriumW.position.y = 7.4;
  kineticChandelier.add(halo1, halo2, atriumW);

  // Oversized Playful Glossy Hot-Pink "Balloon Dog" Pop-Art Sculpture on a Circular Glowing Marble Plinth!
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 0.72, 24), wWhiteMarbleMat);
  plinth.position.set(0, 0.42, 0.8);
  const plinthRim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.07, 8, 28), wCyanGlowMat);
  plinthRim.rotation.x = Math.PI * 0.5;
  plinthRim.position.set(0, 0.14, 0.8);
  lobbyGroup.add(plinth, plinthRim);

  const balloonPinkMat = new THREE.MeshStandardMaterial({
    color: 0xff2a9d,
    emissive: 0x550630,
    emissiveIntensity: 0.35,
    roughness: 0.1,
    metalness: 0.82
  });
  const balloonDog = new THREE.Group();
  balloonDog.position.set(0, 0.82, 0.8);
  const bdBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.95, 8, 14), balloonPinkMat);
  bdBody.rotation.z = Math.PI * 0.5;
  bdBody.position.y = 1.05;
  const bdNeck = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.65, 8, 12), balloonPinkMat);
  bdNeck.position.set(0.58, 1.65, 0);
  const bdSnout = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.52, 8, 12), balloonPinkMat);
  bdSnout.rotation.z = Math.PI * 0.5;
  bdSnout.position.set(0.92, 2.02, 0);
  const bdEarL = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.55, 6, 10), balloonPinkMat);
  bdEarL.position.set(0.5, 2.38, 0.24);
  const bdEarR = bdEarL.clone();
  bdEarR.position.z = -0.24;
  const bdTail = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.48, 6, 10), balloonPinkMat);
  bdTail.position.set(-0.78, 1.48, 0);
  bdTail.rotation.z = 0.45;
  balloonDog.add(bdBody, bdNeck, bdSnout, bdEarL, bdEarR, bdTail);
  for (const [lx, lz] of [[0.48, 0.24], [0.48, -0.24], [-0.48, 0.24], [-0.48, -0.24]]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.62, 6, 10), balloonPinkMat);
    leg.position.set(lx, 0.52, lz);
    balloonDog.add(leg);
  }
  lobbyGroup.add(balloonDog);

  // B) North "WELCOME" Sculptural Reception Desk & 3-Story Pop-Art LED Backdrop (lx = 0, lz = -9.5)
  addLobbyWall(0, 0, -9.2, 8.8, 1.12, 1.5, wBlackChromeMat, true);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.14, 1.85), wWhiteMarbleMat);
  deskTop.position.set(0, 1.18, -9.2);
  const deskUnderglow = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.12, 0.12), wMagentaGlowMat);
  deskUnderglow.position.set(0, 0.16, -8.42);
  const welcomeBackdropTex = createSignTexture(
    'WELCOME TO W SHANGHAI',
    'WHATEVER / WHENEVER® · 3F LIVING ROOM',
    '#150b28',
    '#ffffff',
    '#ff44cc'
  );
  const welcomeWall = new THREE.Mesh(
    new THREE.PlaneGeometry(12.5, 3.8),
    new THREE.MeshBasicMaterial({ map: welcomeBackdropTex })
  );
  welcomeWall.position.set(0, 3.4, -lHD + 0.35);
  lobbyGroup.add(deskTop, deskUnderglow, welcomeWall);

  // C) West Wing Signature WOOBAR® Cocktail Lounge & Soaring 9.5m Bottle Tower (lx = -13.5, lz = 0.5)
  addLobbyWall(-13.8, 0, 0.5, 2.2, 1.12, 10.8, wBlackChromeMat, true);
  const wooBarTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 11.2), wWhiteMarbleMat);
  wooBarTop.position.set(-13.8, 1.18, 0.5);
  const wooBarGlow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 10.6), wCyanGlowMat);
  wooBarGlow.position.set(-12.66, 0.92, 0.5);
  const wooSignTex = createSignTexture('WOOBAR®', 'COCKTAILS · LIVE DJ · PLAYFUL NIGHTS', '#140822', '#38e8ff', '#ff44cc');
  const wooSign = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.85), new THREE.MeshBasicMaterial({ map: wooSignTex }));
  wooSign.position.set(-16.2, 3.6, 0.5);
  wooSign.rotation.y = Math.PI * 0.5;
  lobbyGroup.add(wooBarTop, wooBarGlow, wooSign);

  // Suspended 3-tier golden-and-neon bottle tower rising high above WOOBAR®!
  for (let tier = 0; tier < 3; tier++) {
    const ty = 3.2 + tier * 1.45;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9 - tier * 0.25, 0.08, 8, 24), tier % 2 === 0 ? wGoldMat : wMagentaGlowMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(-13.8, ty, 0.5);
    lobbyGroup.add(ring);
  }
  // 6 Velvet Bar Stools along WOOBAR®
  const stoolVelvetMat = new THREE.MeshStandardMaterial({ color: 0xe62e8a, roughness: 0.72 });
  for (let s = 0; s < 6; s++) {
    const sz = -3.6 + s * 1.65;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 0.74, 10), wGoldMat);
    leg.position.set(-11.6, 0.37, sz);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.16, 12), stoolVelvetMat);
    seat.position.set(-11.6, 0.78, sz);
    lobbyGroup.add(leg, seat);
  }

  // D) 3 Playful Color-Blocked "Marshmallow / Bubble" Modular Velvet Lounge Islands + Acrylic Swing Chairs!
  function addWPlayfulLounge(lx, lz, rotY, rugHex, sofaHex, accentHex) {
    const g = new THREE.Group();
    g.position.set(lx, 0, lz);
    g.rotation.y = rotY;
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.04, 4.6),
      new THREE.MeshStandardMaterial({ color: rugHex, roughness: 0.9 })
    );
    rug.position.y = 0.08;
    g.add(rug);

    // Playful rounded "Bubble / Marshmallow" modular velvet sofa segments!
    const sMat = new THREE.MeshStandardMaterial({ color: sofaHex, roughness: 0.78 });
    const aMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.72 });
    for (let i = -1; i <= 1; i++) {
      const puff = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.52, 8, 12), sMat);
      puff.rotation.z = Math.PI * 0.5;
      puff.position.set(i * 1.15, 0.44, -1.3);
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), sMat);
      back.scale.set(1.05, 1.05, 0.62);
      back.position.set(i * 1.15, 0.86, -1.72);
      g.add(puff, back);
    }
    // Colorful round pop-art bolster pillows & cube ottoman
    const pil1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), aMat);
    pil1.position.set(-0.9, 0.78, -1.35);
    const pil2 = pil1.clone();
    pil2.position.set(0.9, 0.78, -1.35);
    const ottoman = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.44, 16), aMat);
    ottoman.position.set(1.85, 0.28, 0.45);
    g.add(pil1, pil2, ottoman);

    // Neon-rim round marble coffee table w/ glowing champagne bucket & cocktail glasses
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 20), wWhiteMarbleMat);
    tbl.position.set(0, 0.46, 0.25);
    const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.42, 12), wGoldMat);
    tblLeg.position.set(0, 0.23, 0.25);
    const tblRim = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.03, 6, 24), wMagentaGlowMat);
    tblRim.rotation.x = Math.PI * 0.5;
    tblRim.position.set(0, 0.46, 0.25);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 10), wGoldMat);
    bucket.position.set(-0.18, 0.64, 0.22);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.2, 8), wCyanGlowMat);
    glass.position.set(0.28, 0.6, 0.32);
    g.add(tbl, tblLeg, tblRim, bucket, glass);

    // Playful Hanging Clear Acrylic Bubble Swing Chair on a Curved Gold Arch!
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 8, 24, Math.PI * 1.15), wGoldMat);
    arch.position.set(-1.95, 1.25, 0.4);
    const bubbleChair = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 14, 12, 0, Math.PI * 1.5),
      wClearGlassMat
    );
    bubbleChair.position.set(-1.95, 1.05, 0.4);
    bubbleChair.rotation.y = Math.PI * 0.25;
    const bCush = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 12), aMat);
    bCush.position.set(-1.95, 0.66, 0.4);
    g.add(arch, bubbleChair, bCush);

    lobbyGroup.add(g);
  }
  addWPlayfulLounge(12.2, -5.2, -Math.PI * 0.5, 0x262044, 0xe62e8a, 0x38e8ff); // Electric Magenta & Cyan Lounge
  addWPlayfulLounge(12.2, 5.2, -Math.PI * 0.5, 0x1e2c44, 0x2b6cff, 0xffb703);  // Cobalt & Mustard-Gold Lounge
  addWPlayfulLounge(-8.2, 8.8, Math.PI, 0x2e1e36, 0xff6b35, 0x1cb88a);         // Tangerine & Emerald Lounge

  // E) Glossy Metallic Magenta & Chrome Tropical Planters + Stylish W Guests & Talent!
  const metallicPlanterMat = new THREE.MeshStandardMaterial({ color: 0xd9268a, roughness: 0.18, metalness: 0.82 });
  for (const [px, pz] of [[-17.2, -9.8], [17.2, -9.8], [17.2, 11.2], [-17.2, 11.2], [5.8, 11.5], [-5.8, 11.5]]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.85, 14), metallicPlanterMat);
    pot.position.set(px, 0.48, pz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.9, 6), trunkMat);
    trunk.position.set(px, 1.55, pz);
    const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), lushMat);
    foliage.scale.set(1.15, 0.85, 1.15);
    foliage.position.set(px, 2.75, pz);
    lobbyGroup.add(pot, trunk, foliage);
  }

  // Stylized Fashionable W Talent (Receptionists, Bartender, Bellhop) & Chic Lobby Guests (High-Craft Realistic Humans!)
  let wFigIdx = 0;
  function addChicFigure(fx, fz, rotY, outfitHex, accentHex) {
    const isFem = wFigIdx % 2 === 0;
    const h = createRealisticHuman({
      isFemale: isFem,
      skinColor: wFigIdx % 3 === 0 ? 0xf4cfb0 : 0xe8bc96,
      hairColor: wFigIdx % 3 === 1 ? 0x2c1d18 : 0x181518,
      topColor: accentHex,
      bottomColor: outfitHex,
      accentColor: 0xebc26c,
      outfit: wFigIdx < 4 ? 'uniform' : 'casual',
      variant: wFigIdx++
    });
    h.group.position.set(fx, 0.14, fz);
    h.group.rotation.y = rotY;
    lobbyGroup.add(h.group);
  }
  addChicFigure(-1.8, -10.8, 0, 0x16141e, 0xff2e97);   // W Talent Receptionist 1
  addChicFigure(1.8, -10.8, 0, 0x16141e, 0x38e8ff);    // W Talent Receptionist 2
  addChicFigure(-15.2, 0.5, Math.PI * 0.5, 0x16141e, 0xebc26c); // WOOBAR® Bartender
  addChicFigure(3.4, lHD + 2.4, -0.35, 0x16141e, 0xff2e97);     // VIP Drop-Off Bellhop
  addChicFigure(-10.2, -1.2, -Math.PI * 0.5, 0x221b38, 0xff55cc); // WOOBAR® Guest 1
  addChicFigure(-10.2, 2.2, -Math.PI * 0.4, 0x1b2b44, 0x38e8ff);  // WOOBAR® Guest 2
  addChicFigure(4.2, 2.5, -Math.PI * 0.65, 0xf2ece4, 0xff6b35);   // Guest admiring Balloon Dog!
  addChicFigure(9.2, -4.5, Math.PI * 0.4, 0x1a1a24, 0x1cb88a);    // Living Room Chic Guest

  // ── 3B. BONNIE & JOSH WEDDING POSTER DISPLAY AREA & DEDICATED WEDDING CONCIERGE ──
  const weddingPosterTex = new THREE.TextureLoader().load('/images/bonnie_josh_wedding.jpg');
  weddingPosterTex.colorSpace = THREE.SRGBColorSpace;
  const goldFrameMat = new THREE.MeshStandardMaterial({ color: 0xe8c474, roughness: 0.25, metalness: 0.88 });
  const blushVelvetMat = new THREE.MeshStandardMaterial({ color: 0xf6b2c6, roughness: 0.86 });
  const rosePinkMat = new THREE.MeshStandardMaterial({ color: 0xff5e94, roughness: 0.62 });
  const ivoryRoseMat = new THREE.MeshStandardMaterial({ color: 0xfff3eb, roughness: 0.65 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2a6f44, roughness: 0.78 });
  const posterMat = new THREE.MeshStandardMaterial({
    map: weddingPosterTex,
    emissiveMap: weddingPosterTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.34,
    roughness: 0.38
  });

  // Prominent Wedding Poster Display Zone right inside the W Living Room Entrance (local x=7.4, z=6.2)
  const posterZone = new THREE.Group();
  posterZone.position.set(7.4, 0.14, 6.2);
  posterZone.rotation.y = -0.52; // Faces arriving guests walking in from the main entrance!

  // Blush-pink velvet display carpet + scattered rose petals
  const posterRug = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.04, 3.8), blushVelvetMat);
  posterRug.position.y = 0.02;
  posterZone.add(posterRug);
  for (let p = 0; p < 18; p++) {
    const petal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.012, 6), p % 2 === 0 ? rosePinkMat : ivoryRoseMat);
    petal.position.set(((p * 1.37) % 4.6) - 2.3, 0.048, ((p * 0.89) % 2.8) - 1.4);
    posterZone.add(petal);
  }

  // Champagne-gold illuminated standing display frame holding the exact Bonnie & Josh poster (2.5m x 3.75m!)
  const frameBacking = new THREE.Mesh(new THREE.BoxGeometry(2.74, 4.0, 0.18), goldFrameMat);
  frameBacking.position.set(0, 2.22, -0.55);
  posterZone.add(frameBacking);
  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 0.85), goldFrameMat);
  frameBase.position.set(0, 0.12, -0.55);
  posterZone.add(frameBase);
  const posterPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.52, 3.78), posterMat);
  posterPlane.position.set(0, 2.22, -0.45);
  posterZone.add(posterPlane);

  // Twin lush pink & ivory rose floral pedestal columns flanking the wedding poster
  for (const fx of [-1.85, 1.85]) {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.15, 12), ivoryRoseMat);
    ped.position.set(fx, 0.58, -0.32);
    posterZone.add(ped);
    const pedRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 16), goldFrameMat);
    pedRim.rotation.x = Math.PI * 0.5;
    pedRim.position.set(fx, 1.14, -0.32);
    posterZone.add(pedRim);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.56, 10, 8), leafMat);
    bush.position.set(fx, 1.52, -0.32);
    posterZone.add(bush);
    for (let r = 0; r < 7; r++) {
      const ra = (r / 7) * Math.PI * 2;
      const rose = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), r % 2 === 0 ? rosePinkMat : ivoryRoseMat);
      rose.position.set(fx + Math.cos(ra) * 0.42, 1.58 + (r % 3) * 0.14, -0.32 + Math.sin(ra) * 0.42);
      posterZone.add(rose);
    }
  }

  // Chic gold directional welcome easel beside the poster ("Bonnie & Josh · 10F 时尚婚礼殿堂")
  const easelTex = createSignTexture('Bonnie & Josh', '10F 时尚婚礼殿堂 · 电梯直达 💒', '#2a1026', '#fff5f8', '#ff7eb6');
  const easelMat = new THREE.MeshStandardMaterial({
    map: easelTex,
    emissiveMap: easelTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.45,
    roughness: 0.4
  });
  const easelStand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.45, 8), goldFrameMat);
  easelStand.position.set(-2.35, 0.72, 0.55);
  const easelBoard = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.58, 0.08), easelMat);
  easelBoard.position.set(-2.35, 1.45, 0.55);
  easelBoard.rotation.x = -0.22;
  easelBoard.rotation.y = 0.25;
  posterZone.add(easelStand, easelBoard);
  lobbyGroup.add(posterZone);

  // Dedicated W Hotel Wedding Concierge Greeter (walks up to player, asks about Bonnie & Josh's wedding & guides to 10F elevator!)
  const weddingConcierge = createRealisticHuman({
    isFemale: true,
    skinColor: 0xf5d2b8,
    hairColor: 0x241816,
    topColor: 0xff8fab,
    bottomColor: 0xfff5f8,
    accentColor: 0xe8c474,
    outfit: 'uniform',
    variant: 11
  });
  const wcHome = { x: 4.9, z: 7.4 };
  const wcElevTarget = { x: 11.4, z: -12.6 }; // Right beside W Lobby Elevator entrance (world x=-135.6, z=-440.6)!
  weddingConcierge.group.position.set(wcHome.x, 0.14, wcHome.z);
  weddingConcierge.group.rotation.y = -0.5;
  lobbyGroup.add(weddingConcierge.group);

  let wcState = 'idle'; // 'idle' | 'greeting' | 'guiding' | 'at_elevator'
  let wcPos = { x: wcHome.x, z: wcHome.z };
  let wcYaw = -0.5;
  let wcAudio = null;
  let wcGreetCooldown = 0;

  function playWeddingVoice(url) {
    if (soundEngine && !soundEngine.enabled) return;
    try {
      if (wcAudio) {
        wcAudio.pause();
        wcAudio = null;
      }
      const a = new Audio(url);
      a.volume = 0.85;
      a.play().catch(() => {});
      wcAudio = a;
    } catch {
      // ignore autoplay
    }
  }

  function isWeddingPromptActive(playerPos) {
    if (!playerPos || playerPos.y > GROUND_Y + 6.0) return false;
    const lx = playerPos.x - lb.cx;
    const lz = playerPos.z - lb.cz;
    return wcState === 'greeting' && Math.hypot(lx - wcPos.x, lz - wcPos.z) < 9.5;
  }

  function acceptWeddingGuide(controller) {
    if (wcState !== 'greeting' && wcState !== 'idle') return null;
    wcState = 'guiding';
    playWeddingVoice('/voices/w_wedding_1.mp3');
    return {
      message: '💒 婚礼专员：「太好了！请随我前往专属电梯厅，直达 10F Bonnie & Josh 时尚婚礼殿堂！」'
    };
  }

  // Interior Warm/Playful Point Lights for the 3-Story W Living Room
  const wLobbyLight1 = new THREE.PointLight(0xff88dd, 16, 36, 1.35);
  wLobbyLight1.position.set(0, 9.5, 0);
  const wLobbyLight2 = new THREE.PointLight(0x88e8ff, 12, 32, 1.35);
  wLobbyLight2.position.set(-11, 7.5, 1);
  const wLobbyLight3 = new THREE.PointLight(0xffe0b2, 14, 34, 1.35);
  wLobbyLight3.position.set(11, 7.5, 1);
  lobbyGroup.add(wLobbyLight1, wLobbyLight2, wLobbyLight3);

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

  // ── 5. INDOOR HIDDEN-IN-TOWER LUXURY ELEVATOR ALCOVES (Lobby 1F <-> 10F Wedding <-> 48F Rooms <-> 148m Roof!) ──
  //    Each alcove features animated sliding champagne-gold & mirror doors that close before moving!
  const elevDoorSets = [];
  const elevDoorMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c44,
    metalness: 0.78,
    roughness: 0.22
  });

  function buildIndoorElevatorAlcove(parent, lx, ly, lz, openDirZ, titleText) {
    const ag = new THREE.Group();
    ag.position.set(lx, ly, lz);
    const hw = W_ELEVATOR.halfW; // 2.1
    const hd = W_ELEVATOR.halfD; // 2.1
    const h = 3.2;
    // Sleek dark-marble & brushed-gold indoor luxury cab enclosure with glowing W neon atrium strips!
    const fl = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.14, hd * 2), wFloorMat);
    fl.position.y = 0.05;
    const cl = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.14, hd * 2), wBlackChromeMat);
    cl.position.y = h;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.06, 8, 24), wMagentaGlowMat);
    halo.rotation.x = Math.PI * 0.5;
    halo.position.y = h - 0.12;
    const wallW = new THREE.Mesh(new THREE.BoxGeometry(0.14, h, hd * 2), wDarkWallMat);
    wallW.position.set(-hw, h * 0.5, 0);
    const wallE = wallW.clone();
    wallE.position.x = hw;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, h, 0.14), wBlackChromeMat);
    backWall.position.set(0, h * 0.5, -openDirZ * hd);
    // Glowing W indoor mirror-neon accent strips inside the cab
    for (const sx of [-1.2, 1.2]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.07, h - 0.4, 0.07), wCyanGlowMat);
      strip.position.set(sx, h * 0.5, -openDirZ * (hd - 0.12));
      ag.add(strip);
    }

    // Animated Dual Sliding Elevator Doors (slide closed during ride, glide open upon arrival!)
    const doorZ = openDirZ * (hd - 0.05);
    const doorL = new THREE.Mesh(new THREE.BoxGeometry(hw * 0.96, h - 0.16, 0.09), elevDoorMat);
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(hw * 0.96, h - 0.16, 0.09), elevDoorMat);
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.06, h - 0.2, 0.11), wGoldMat);
    trimL.position.x = hw * 0.46;
    doorL.add(trimL);
    const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.06, h - 0.2, 0.11), wGoldMat);
    trimR.position.x = -hw * 0.46;
    doorR.add(trimR);
    doorL.position.set(-hw * 1.45, h * 0.5, doorZ); // Start open
    doorR.position.set(hw * 1.45, h * 0.5, doorZ);
    ag.add(doorL, doorR);
    elevDoorSets.push({ doorL, doorR, hw });

    const headerSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 0.9),
      new THREE.MeshBasicMaterial({ map: createSignTexture(titleText, '步入选择 Lobby · 10F · 48F · Roof', '#140822', '#ffffff', '#ff44cc'), side: THREE.DoubleSide })
    );
    headerSign.position.set(0, h + 0.55, openDirZ * hd);
    if (openDirZ < 0) headerSign.rotation.y = Math.PI;
    ag.add(fl, cl, halo, wallW, wallE, backWall, headerSign);
    parent.add(ag);
  }

  // 1) 1F Lobby Indoor Elevator Alcove (recessed cleanly behind Lobby North portal at x=-135, z=-444.0, facing South +Z!)
  buildIndoorElevatorAlcove(group, W_ELEVATOR.portals[0].x - cx, GROUND_Y, W_ELEVATOR.portals[0].z - cz, 1, '🛗 W 室内观光电梯 · 1F');

  // 2) 148m Roof Helipad Compact Low-Profile Elevator Vestibule tucked neatly on South rim (portals[3], facing North -Z!)
  buildIndoorElevatorAlcove(group, W_ELEVATOR.portals[3].x - cx, helipadY, W_ELEVATOR.portals[3].z - cz, -1, '🛗 ROOF · 148m');

  // ── 6. 48F AUTHENTIC W SHANGHAI GUESTROOM FLOORPLATE (HIDDEN COMPLETELY INSIDE TOWER: 27m × 19m × 4.0m!) ──
  const r48 = W_HOTEL.rooms48; // { cx: -135, cz: -468, halfW: 13.5, halfD: 9.5, y: 128.0, height: 4.0 }
  const floor48Group = new THREE.Group();
  floor48Group.position.set(r48.cx - cx, GROUND_Y + r48.y, r48.cz - cz);
  floor48Group.visible = false; // Only visible when player is inside 48F — zero exterior visual interference!
  group.add(floor48Group);

  const rHW = r48.halfW; // 13.5m (27m wide — 100% inside tower!)
  const rHD = r48.halfD; // 9.5m  (19m deep — 100% inside tower!)
  const rH = r48.height; // 4.0m realistic luxury hotel ceiling!
  const w48Doors = [];

  // 48F Indoor Elevator Alcove embedded cleanly inside South Foyer (portals[2])!
  buildIndoorElevatorAlcove(floor48Group, 0, 0, W_ELEVATOR.portals[2].z - r48.cz, -1, '🛗 W 室内观光电梯 · 48F');

  const walnut48Mat = new THREE.MeshStandardMaterial({ color: 0x3b261d, roughness: 0.58, metalness: 0.1 });
  const corridorCarpetMat = new THREE.MeshStandardMaterial({ color: 0x2a1830, roughness: 0.94 });
  const roomWoodFloorMat = new THREE.MeshStandardMaterial({ color: 0x6b4c38, roughness: 0.55, metalness: 0.08 });
  const bathMarbleMat = new THREE.MeshStandardMaterial({ color: 0xeae5e0, roughness: 0.25, metalness: 0.12 });
  const screenTvMat = new THREE.MeshStandardMaterial({ color: 0x101420, emissive: 0x1a2848, emissiveIntensity: 0.5, roughness: 0.12 });
  const mirrorMat48 = new THREE.MeshStandardMaterial({ color: 0xdff2ff, roughness: 0.08, metalness: 0.92 });

  // Floor Slab, Ceiling Slab & Solid Perimeter Walls with Frosted Luxury Window Bays (clean indoor atmosphere!)
  const slab48 = new THREE.Mesh(new THREE.BoxGeometry(rHW * 2, 0.3, rHD * 2), roomWoodFloorMat);
  slab48.position.y = -0.15;
  const ceil48 = new THREE.Mesh(new THREE.BoxGeometry(rHW * 2, 0.28, rHD * 2), wBlackChromeMat);
  ceil48.position.y = rH + 0.14;
  floor48Group.add(slab48, ceil48);

  function add48Wall(lx, ly, lz, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(lx, ly + h * 0.5, lz);
    floor48Group.add(m);
    if (collide) {
      registerCollider(r48.cx + lx, r48.cz + lz, w * 0.5, d * 0.5, h, GROUND_Y + r48.y + ly);
    }
  }

  // Enclosed Perimeter Walls (solid sills + clear glass panoramic windows inside the tower!)
  add48Wall(0, 0, -rHD, rHW * 2, 0.45, 0.28, wBlackChromeMat, true);
  add48Wall(0, 0.45, -rHD, rHW * 2, rH - 0.45, 0.16, wClearGlassMat, false);
  add48Wall(0, 0, rHD, rHW * 2, 0.45, 0.28, wBlackChromeMat, true);
  add48Wall(0, 0.45, rHD, rHW * 2, rH - 0.45, 0.16, wClearGlassMat, false);
  add48Wall(-rHW, 0, 0, 0.28, 0.45, rHD * 2, wBlackChromeMat, true);
  add48Wall(-rHW, 0.45, 0, 0.16, rH - 0.45, rHD * 2, wClearGlassMat, false);
  add48Wall(rHW, 0, 0, 0.28, 0.45, rHD * 2, wBlackChromeMat, true);
  add48Wall(rHW, 0.45, 0, 0.16, rH - 0.45, rHD * 2, wClearGlassMat, false);

  // Double-Loaded Hotel Corridor Carpet & Neon Ceiling Strips
  const foyerCarpet = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.04, 7.6), corridorCarpetMat);
  foyerCarpet.position.set(0, 0.02, 5.5);
  const hallCarpet = new THREE.Mesh(new THREE.BoxGeometry(rHW * 1.94, 0.04, 3.4), corridorCarpetMat);
  hallCarpet.position.set(0, 0.02, 0);
  const hallLedL = new THREE.Mesh(new THREE.BoxGeometry(rHW * 1.9, 0.06, 0.08), wMagentaGlowMat);
  hallLedL.position.set(0, rH - 0.08, -1.65);
  const hallLedR = new THREE.Mesh(new THREE.BoxGeometry(rHW * 1.9, 0.06, 0.08), wCyanGlowMat);
  hallLedR.position.set(0, rH - 0.08, 1.65);
  floor48Group.add(foyerCarpet, hallCarpet, hallLedL, hallLedR);

  const dir48Sign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 1.15),
    new THREE.MeshBasicMaterial({
      map: createSignTexture('48F · W SKY SUITES', '← 4801 · 4803   |   4802 · 4804 →', '#140822', '#ffffff', '#ff44cc')
    })
  );
  dir48Sign.position.set(0, 2.5, -1.62);
  floor48Group.add(dir48Sign);

  function addHotelDoorWall(xStart, xEnd, wallZ, doorX, openDirZ, roomNo, subTitle) {
    const doorW = 1.6;
    const doorH = 2.45;
    const dLeft = doorX - doorW * 0.5;
    const dRight = doorX + doorW * 0.5;
    if (dLeft - xStart > 0.1) add48Wall((xStart + dLeft) * 0.5, 0, wallZ, dLeft - xStart, rH, 0.24, wDarkWallMat, true);
    if (xEnd - dRight > 0.1) add48Wall((dRight + xEnd) * 0.5, 0, wallZ, xEnd - dRight, rH, 0.24, wDarkWallMat, true);
    add48Wall(doorX, doorH, wallZ, doorW + 0.16, rH - doorH, 0.24, wDarkWallMat, false);

    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.22, 0.1, 0.32), wGoldMat);
    frameTop.position.set(doorX, doorH + 0.04, wallZ);
    floor48Group.add(frameTop);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.35, 0.44),
      new THREE.MeshBasicMaterial({ map: createSignTexture(roomNo, subTitle, '#150824', '#ffffff', '#38e8ff') })
    );
    plaque.position.set(doorX + 1.35, 1.75, wallZ - openDirZ * 0.15);
    if (openDirZ > 0) plaque.rotation.y = Math.PI;
    floor48Group.add(plaque);

    const pivot = new THREE.Group();
    pivot.position.set(dLeft, 0, wallZ);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.06, doorH - 0.04, 0.08), walnut48Mat);
    leaf.position.set(doorW * 0.5 - 0.02, doorH * 0.5, 0);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.16), wGoldMat);
    handle.position.set(doorW - 0.2, 1.08, 0);
    pivot.add(leaf, handle);
    floor48Group.add(pivot);
    w48Doors.push({ pivot, doorX, doorZ: wallZ, openDir: openDirZ < 0 ? 1 : -1, angle: 0 });
  }

  // North Corridor Wall (z = -1.75) -> 4801 (NW) & 4802 (NE) + center dividing wall at x = 0!
  addHotelDoorWall(-rHW, 0, -1.75, -5.8, -1, '4801', 'EXTREME WOW');
  addHotelDoorWall(0, rHW, -1.75, 5.8, -1, '4802', 'FANTASTIC');
  add48Wall(0, 0, -5.6, 0.24, rH, 7.7, wDarkWallMat, true);

  // South Corridor Wall (z = +1.75) -> 4803 (SW) & 4804 (SE), leaving Elevator Foyer open at x in [-3.2..+3.2]!
  addHotelDoorWall(-rHW, -3.2, 1.75, -7.8, 1, '4803', 'SPECTACULAR');
  addHotelDoorWall(3.2, rHW, 1.75, 7.8, 1, '4804', 'WONDERFUL');
  add48Wall(-3.2, 0, 5.6, 0.24, rH, 7.7, wDarkWallMat, true);
  add48Wall(3.2, 0, 5.6, 0.24, rH, 7.7, wDarkWallMat, true);

  function addWEnSuiteBath(bx, bz, tubSideX, mirrorZ) {
    const bFloor = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 4.2), bathMarbleMat);
    bFloor.position.set(bx, 0.02, bz);
    const tub = new THREE.Mesh(new THREE.CapsuleGeometry(0.58, 0.85, 8, 14), wWhiteMarbleMat);
    tub.rotation.z = Math.PI * 0.5;
    tub.scale.set(1, 1, 0.65);
    tub.position.set(bx + tubSideX * 0.45, 0.4, bz);
    const tubWater = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.06, 0.72), poolMat);
    tubWater.position.set(bx + tubSideX * 0.45, 0.64, bz);
    const vanity = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.82, 0.58), walnut48Mat);
    vanity.position.set(bx, 0.41, mirrorZ);
    const vanTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 0.62), wWhiteMarbleMat);
    vanTop.position.set(bx, 0.84, mirrorZ);
    const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 20), mirrorMat48);
    mirror.rotation.x = Math.PI * 0.5;
    mirror.position.set(bx, 1.68, mirrorZ);
    const mirrorRim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.03, 6, 20), wWarmGlowMat);
    mirrorRim.position.set(bx, 1.68, mirrorZ);
    floor48Group.add(bFloor, tub, tubWater, vanity, vanTop, mirror, mirrorRim);
  }

  function addWMixBarAndTV(mx, mz, tvX, tvZ, tvRotY) {
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 0.55), wBlackChromeMat);
    cab.position.set(mx, 0.55, mz);
    const cabGlow = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.07, 0.07), wMagentaGlowMat);
    cabGlow.position.set(mx, 1.12, mz);
    const tv = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.15, 0.08), screenTvMat);
    tv.position.set(tvX, 1.72, tvZ);
    tv.rotation.y = tvRotY;
    floor48Group.add(cab, cabGlow, tv);
  }

  // --- ROOM 4801 (NW): EXTREME WOW SUITE ---
  {
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.03, 4.4), new THREE.MeshStandardMaterial({ color: 0x351a44, roughness: 0.9 }));
    rug.position.set(-4.2, 0.02, -5.8);
    const rBase = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.35, 0.38, 24), wBlackChromeMat);
    rBase.position.set(-4.2, 0.19, -6.2);
    const rGlow = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.055, 8, 24), wMagentaGlowMat);
    rGlow.rotation.x = Math.PI * 0.5;
    rGlow.position.set(-4.2, 0.05, -6.2);
    const rMat = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 0.28, 24), wWhiteMarbleMat);
    rMat.position.set(-4.2, 0.48, -6.2);
    const rThrow = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.8), new THREE.MeshStandardMaterial({ color: 0xe62e8a, roughness: 0.72 }));
    rThrow.position.set(-4.2, 0.65, -5.4);
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.65, 0.9), new THREE.MeshStandardMaterial({ color: 0x2b6cff, roughness: 0.78 }));
    sofa.position.set(-8.6, 0.33, -4.6);
    floor48Group.add(rug, rBase, rGlow, rMat, rThrow, sofa);
    addWMixBarAndTV(-1.2, -3.8, -0.22, -6.2, -Math.PI * 0.5);
    addWEnSuiteBath(-11.2, -7.0, -1, -5.0);
    const l1 = new THREE.PointLight(0xffb8e6, 14, 18, 1.3);
    l1.position.set(-6.5, 3.3, -5.6);
    floor48Group.add(l1);
  }

  // --- ROOM 4802 (NE): FANTASTIC BUND SUITE ---
  {
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.03, 4.4), new THREE.MeshStandardMaterial({ color: 0x1a2c44, roughness: 0.9 }));
    rug.position.set(4.2, 0.02, -5.8);
    const kBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 2.1), walnut48Mat);
    kBase.position.set(4.2, 0.2, -6.2);
    const kMat = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.28, 1.95), wWhiteMarbleMat);
    kMat.position.set(4.2, 0.52, -6.2);
    const kHalo = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.055, 8, 24), wCyanGlowMat);
    kHalo.position.set(4.2, 1.85, -7.4);
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.65, 0.9), new THREE.MeshStandardMaterial({ color: 0x1cb88a, roughness: 0.78 }));
    sofa.position.set(8.6, 0.33, -4.6);
    floor48Group.add(rug, kBase, kMat, kHalo, sofa);
    addWMixBarAndTV(1.2, -3.8, 0.22, -6.2, Math.PI * 0.5);
    addWEnSuiteBath(11.2, -7.0, 1, -5.0);
    const l2 = new THREE.PointLight(0xa8f0ff, 14, 18, 1.3);
    l2.position.set(6.5, 3.3, -5.6);
    floor48Group.add(l2);
  }

  // --- ROOM 4803 (SW): SPECTACULAR ROOM ---
  {
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.03, 4.2), new THREE.MeshStandardMaterial({ color: 0x2c2038, roughness: 0.9 }));
    rug.position.set(-6.5, 0.02, 5.8);
    const kBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 2.0), walnut48Mat);
    kBase.position.set(-6.5, 0.2, 6.2);
    const kMat = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.26, 1.85), wWhiteMarbleMat);
    kMat.position.set(-6.5, 0.52, 6.2);
    const kHead = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 0.16), new THREE.MeshStandardMaterial({ color: 0x6b2048, roughness: 0.7 }));
    kHead.position.set(-6.5, 0.9, 7.3);
    const chaise = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.52, 0.85), new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.78 }));
    chaise.position.set(-10.8, 0.26, 8.2);
    floor48Group.add(rug, kBase, kMat, kHead, chaise);
    addWMixBarAndTV(-4.4, 3.6, -3.45, 6.2, -Math.PI * 0.5);
    addWEnSuiteBath(-11.2, 4.8, -1, 2.8);
    const l3 = new THREE.PointLight(0xffd2a8, 13, 16, 1.3);
    l3.position.set(-8.2, 3.3, 5.6);
    floor48Group.add(l3);
  }

  // --- ROOM 4804 (SE): WONDERFUL ROOM ---
  {
    const rug = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.03, 4.2), new THREE.MeshStandardMaterial({ color: 0x222a3a, roughness: 0.9 }));
    rug.position.set(6.5, 0.02, 5.8);
    const kBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 2.0), walnut48Mat);
    kBase.position.set(6.5, 0.2, 6.2);
    const kMat = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.26, 1.85), wWhiteMarbleMat);
    kMat.position.set(6.5, 0.52, 6.2);
    const kHead = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 0.16), new THREE.MeshStandardMaterial({ color: 0x1e4d40, roughness: 0.7 }));
    kHead.position.set(6.5, 0.9, 7.3);
    const chair = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.62, 1.0), new THREE.MeshStandardMaterial({ color: 0xe62e8a, roughness: 0.78 }));
    chair.position.set(10.8, 0.31, 8.0);
    floor48Group.add(rug, kBase, kMat, kHead, chair);
    addWMixBarAndTV(4.4, 3.6, 3.45, 6.2, Math.PI * 0.5);
    addWEnSuiteBath(11.2, 4.8, 1, 2.8);
    const l4 = new THREE.PointLight(0xffe0b8, 13, 16, 1.3);
    l4.position.set(8.2, 3.3, 5.6);
    floor48Group.add(l4);
  }

  for (const cxL of [-7, 0, 7]) {
    const hl = new THREE.PointLight(0xffcf9e, 10, 14, 1.4);
    hl.position.set(cxL, 3.4, 0);
    floor48Group.add(hl);
  }

  // ── 6. WALKABLE 10F FASHION WEDDING HALL ("BONNIE & JOSH · 2026.12.25") ─────────
  const w10 = W_HOTEL.wedding10;
  const floor10Group = new THREE.Group();
  floor10Group.position.set(0, GROUND_Y + w10.y, 0);
  floor10Group.visible = false;
  group.add(floor10Group);

  const w10FloorMat = new THREE.MeshStandardMaterial({ color: 0xf7efe8, roughness: 0.24, metalness: 0.14 });
  const w10WallMat = new THREE.MeshStandardMaterial({ color: 0x26152b, roughness: 0.52, metalness: 0.12 });
  const w10GlassMat = new THREE.MeshStandardMaterial({
    color: 0xb6e3ff,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide
  });
  const w10AisleMat = new THREE.MeshStandardMaterial({
    color: 0xffb3cc,
    emissive: 0xff5e94,
    emissiveIntensity: 0.28,
    roughness: 0.12,
    metalness: 0.45
  });
  const w10CeilMat = new THREE.MeshStandardMaterial({ color: 0x1d1126, roughness: 0.65 });
  const fairyGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: 0xffd27a,
    emissiveIntensity: 2.0
  });
  const pinkNeonMat = new THREE.MeshStandardMaterial({
    color: 0xff66aa,
    emissive: 0xff4fa3,
    emissiveIntensity: 1.9
  });

  // Main marble ballroom floor & ceiling slab (27m x 19m x 6.2m)
  const f10Floor = new THREE.Mesh(new THREE.BoxGeometry(w10.halfW * 2, 0.3, w10.halfD * 2), w10FloorMat);
  f10Floor.position.y = -0.15;
  const f10Ceil = new THREE.Mesh(new THREE.BoxGeometry(w10.halfW * 2, 0.3, w10.halfD * 2), w10CeilMat);
  f10Ceil.position.y = w10.height + 0.15;
  floor10Group.add(f10Floor, f10Ceil);

  // Panoramic Bund & Lujiazui glass curtain walls on South (+Z) & East (+X) w/ architectural gold mullions & safety rail!
  const f10GlassS = new THREE.Mesh(new THREE.PlaneGeometry(w10.halfW * 2, w10.height), w10GlassMat);
  f10GlassS.position.set(0, w10.height * 0.5, w10.halfD);
  const f10GlassE = new THREE.Mesh(new THREE.PlaneGeometry(w10.halfD * 2, w10.height), w10GlassMat);
  f10GlassE.rotation.y = -Math.PI * 0.5;
  f10GlassE.position.set(w10.halfW, w10.height * 0.5, 0);
  const f10WallN = new THREE.Mesh(new THREE.BoxGeometry(w10.halfW * 2, w10.height, 0.3), w10WallMat);
  f10WallN.position.set(0, w10.height * 0.5, -w10.halfD);
  // West Wall split cleanly around the flush walk-in elevator doorway (lz in [6.4 .. 10.6], height 3.3m -> ZERO ballroom space taken!)
  const f10WallWNorth = new THREE.Mesh(new THREE.BoxGeometry(0.3, w10.height, 19.4), w10WallMat);
  f10WallWNorth.position.set(-w10.halfW, w10.height * 0.5, -3.3);
  const f10WallWSouth = new THREE.Mesh(new THREE.BoxGeometry(0.3, w10.height, 2.4), w10WallMat);
  f10WallWSouth.position.set(-w10.halfW, w10.height * 0.5, 11.8);
  const f10WallWHeader = new THREE.Mesh(new THREE.BoxGeometry(0.3, w10.height - 3.3, 4.2), w10WallMat);
  f10WallWHeader.position.set(-w10.halfW, 3.3 + (w10.height - 3.3) * 0.5, 8.5);
  floor10Group.add(f10GlassS, f10GlassE, f10WallN, f10WallWNorth, f10WallWSouth, f10WallWHeader);

  // Architectural Champagne-Gold Curtain Wall Mullions & Safety Glass Guardrails along South & East 3-Story Windows!
  for (let mx = -w10.halfW; mx <= w10.halfW; mx += 3.0) {
    const mS = new THREE.Mesh(new THREE.BoxGeometry(0.14, w10.height, 0.18), goldFrameMat);
    mS.position.set(mx, w10.height * 0.5, w10.halfD - 0.08);
    floor10Group.add(mS);
  }
  // Horizontal structural transoms at 1F/2F/3F gallery heights across the soaring 11.4m glass curtain wall!
  for (const ty of [3.8, 7.6]) {
    const trS = new THREE.Mesh(new THREE.BoxGeometry(w10.halfW * 2, 0.16, 0.18), goldFrameMat);
    trS.position.set(0, ty, w10.halfD - 0.08);
    const trE = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, w10.halfD * 2), goldFrameMat);
    trE.position.set(w10.halfW - 0.08, ty, 0);
    floor10Group.add(trS, trE);
  }
  for (let mz = -w10.halfD; mz <= w10.halfD; mz += 3.1) {
    const mE = new THREE.Mesh(new THREE.BoxGeometry(0.18, w10.height, 0.14), goldFrameMat);
    mE.position.set(w10.halfW - 0.08, w10.height * 0.5, mz);
    floor10Group.add(mE);
  }
  const railS = new THREE.Mesh(new THREE.BoxGeometry(w10.halfW * 2 - 0.6, 0.08, 0.12), goldFrameMat);
  railS.position.set(0, 1.12, w10.halfD - 0.24);
  const railE = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, w10.halfD * 2 - 0.4), goldFrameMat);
  railE.position.set(w10.halfW - 0.24, 1.12, 0);
  floor10Group.add(railS, railE);

  // Solid 10F Perimeter Window & Wall Safety Colliders (West wall split around flush walk-in elevator doorway lz in [6.4..10.6]!)
  const w10MinY = GROUND_Y + w10.y - 1.0;
  const w10ColH = w10.height + 1.5;
  registerCollider(cx, cz + w10.halfD + 0.3, w10.halfW + 0.5, 0.45, w10ColH, w10MinY); // South panoramic glass wall
  registerCollider(cx, cz - w10.halfD - 0.3, w10.halfW + 0.5, 0.45, w10ColH, w10MinY); // North stage wall
  registerCollider(cx + w10.halfW + 0.3, cz, 0.45, w10.halfD + 0.5, w10ColH, w10MinY); // East panoramic glass wall
  registerCollider(cx - w10.halfW - 0.3, cz - 3.3, 0.45, 9.7, w10ColH, w10MinY);       // West wall North of elevator
  registerCollider(cx - w10.halfW - 0.3, cz + 11.8, 0.45, 1.2, w10ColH, w10MinY);      // West wall South of elevator
  // Back & side safety colliders enclosing the recessed West-Wall elevator cab!
  registerCollider(cx - w10.halfW - 4.5, cz + 8.5, 0.35, 2.4, 4.5, w10MinY);
  registerCollider(cx - w10.halfW - 2.2, cz + 6.2, 2.3, 0.25, 4.5, w10MinY);
  registerCollider(cx - w10.halfW - 2.2, cz + 10.8, 2.3, 0.25, 4.5, w10MinY);

  // Recessed Walk-In Elevator Hidden Flush Inside Left (West) Wall (ZERO ballroom floor space occupied!)
  const f10ElevWrap = new THREE.Group();
  f10ElevWrap.position.set(-w10.halfW - W_ELEVATOR.halfD, 0, 8.5);
  f10ElevWrap.rotation.y = Math.PI * 0.5; // Opens East (+X) flush with the West wall!
  buildIndoorElevatorAlcove(f10ElevWrap, 0, 0, 0, 1, '🛗 10F 电梯厅');
  floor10Group.add(f10ElevWrap);

  // Sleek champagne-gold recessed doorway portal trim flush on the West Wall
  for (const dz of [-2.12, 2.12]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.35, 0.14), goldFrameMat);
    jamb.position.set(-w10.halfW + 0.12, 1.68, 8.5 + dz);
    floor10Group.add(jamb);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 4.38), goldFrameMat);
  lintel.position.set(-w10.halfW + 0.12, 3.35, 8.5);
  floor10Group.add(lintel);

  // Grand Bridal Entrance Floral Arch at the South end of the Extended 19.4m Wedding Red Carpet (z = +11.0)!
  const southArch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 10, 28, Math.PI), rosePinkMat);
  southArch.position.set(0, 2.2, 11.0);
  const southArchGold = new THREE.Mesh(new THREE.TorusGeometry(2.82, 0.06, 8, 28, Math.PI), goldFrameMat);
  southArchGold.position.set(0, 2.2, 11.0);
  for (const sx of [-2.6, 2.6]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 10), ivoryRoseMat);
    p.position.set(sx, 1.1, 11.0);
    floor10Group.add(p);
  }
  // Lush romantic rose & hydrangea clusters draping the South Bridal Entrance Arch!
  const blushFlowerMat = new THREE.MeshStandardMaterial({ color: 0xffb3cc, roughness: 0.65 });
  const wisteriaMat = new THREE.MeshStandardMaterial({ color: 0xe8b4ff, roughness: 0.68 });
  for (let a = 0; a <= 10; a++) {
    const ang = (a / 10) * Math.PI;
    const fx = Math.cos(ang) * 2.62;
    const fy = 2.2 + Math.sin(ang) * 2.62;
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.32 + (a % 2) * 0.08, 8, 6),
      a % 3 === 0 ? rosePinkMat : a % 3 === 1 ? ivoryRoseMat : blushFlowerMat
    );
    fl.position.set(fx, fy, 11.0 + ((a % 2) - 0.5) * 0.2);
    floor10Group.add(fl);
  }
  floor10Group.add(southArch, southArchGold);

  // --- ROMANTIC FLORAL INSTALLATIONS (8 FLOATING FLORAL CLOUDS, EXTENDED RUNWAY MEADOWS & STAGE GARLANDS!) ---
  // 1) 8 Floating Overhead Hanging Floral Clouds w/ Trailing Wisteria & Rose Vines along the 26m 3-story aisle!
  for (const fx of [-4.2, 4.2]) {
    for (const fz of [-6.4, -1.6, 3.2, 8.0]) {
      const cloud = new THREE.Group();
      cloud.position.set(fx, 6.8 + ((Math.abs(fz) % 2) * 0.55), fz);
      for (let k = 0; k < 7; k++) {
        const ka = (k / 7) * Math.PI * 2;
        const kr = k === 0 ? 0 : 0.72;
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.55 + (k % 2) * 0.16, 8, 6),
          k % 3 === 0 ? blushFlowerMat : k % 3 === 1 ? ivoryRoseMat : rosePinkMat
        );
        puff.scale.set(1.25, 0.72, 1.15);
        puff.position.set(Math.cos(ka) * kr, (k % 2) * 0.14, Math.sin(ka) * kr);
        cloud.add(puff);
      }
      // Trailing cascading wisteria & rose blossom strands hanging down from each floral cloud!
      for (let v = 0; v < 5; v++) {
        const va = (v / 5) * Math.PI * 2;
        const vineLen = 1.25 + (v % 3) * 0.45;
        const vine = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, vineLen, 5),
          v % 2 === 0 ? wisteriaMat : blushFlowerMat
        );
        vine.rotation.x = Math.PI;
        vine.position.set(Math.cos(va) * 0.65, -vineLen * 0.5 - 0.1, Math.sin(va) * 0.65);
        cloud.add(vine);
      }
      floor10Group.add(cloud);
    }
  }

  // 2) Billowing Low Floral Runway Meadows lining both sides of the extended 19.4m mirrored wedding catwalk!
  for (const sx of [-2.05, 2.05]) {
    for (let mz = -7.6; mz <= 10.2; mz += 1.45) {
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.38, 7, 6), leafMat);
      bush.scale.set(1.1, 0.62, 1.35);
      bush.position.set(sx, 0.22, mz);
      const bloom = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 7, 6),
        Math.round(mz * 2) % 3 === 0 ? rosePinkMat : Math.round(mz * 2) % 3 === 1 ? blushFlowerMat : ivoryRoseMat
      );
      bloom.position.set(sx + (sx > 0 ? -0.1 : 0.1), 0.36, mz + 0.15);
      floor10Group.add(bush, bloom);
    }
  }

  // 3) Overflowing Romantic Rose Garlands wrapping the 4.6m Stage Arch & Stage Front Corners!
  for (let a = 0; a <= 14; a++) {
    const ang = (a / 14) * Math.PI;
    const fx = Math.cos(ang) * 4.65;
    const fy = 3.6 + Math.sin(ang) * 4.65;
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.42 + (a % 2) * 0.1, 8, 6),
      a % 3 === 0 ? rosePinkMat : a % 3 === 1 ? blushFlowerMat : ivoryRoseMat
    );
    fl.position.set(fx, fy, -11.85);
    floor10Group.add(fl);
  }
  for (const sx of [-4.6, 4.6]) {
    for (let k = 0; k < 5; k++) {
      const cluster = new THREE.Mesh(
        new THREE.SphereGeometry(0.46 - k * 0.04, 8, 6),
        k % 2 === 0 ? blushFlowerMat : rosePinkMat
      );
      cluster.position.set(sx + (sx > 0 ? 0.2 : -0.2) * k * 0.4, 0.45 + (k % 2) * 0.25, -8.8 - k * 0.32);
      floor10Group.add(cluster);
    }
  }

  // Extended 19.4m Mirrored Rose-Gold Fashion Catwalk Wedding Aisle (from South Bridal Arch z=+11.0 to Grand Stage z=-8.4!)
  const aisle = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 19.4), w10AisleMat);
  aisle.position.set(0, 0.04, 1.3);
  floor10Group.add(aisle);
  for (let p = 0; p < 46; p++) {
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 6), p % 2 === 0 ? rosePinkMat : ivoryRoseMat);
    pt.position.set(((p * 0.93) % 3.0) - 1.5, 0.09, -8.0 + (p / 46) * 18.6);
    floor10Group.add(pt);
  }
  // Champagne-marble front stage steps so guests can walk up onto the stage!
  const stageStep = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.65), w10FloorMat);
  stageStep.position.set(0, 0.11, -8.45);
  floor10Group.add(stageStep);

  // 10 Illuminated Crystal & Pink-Rose Floral Pillars lining the Extended Catwalk + 4 Soaring 3-Tier Chandeliers!
  for (const sx of [-2.4, 2.4]) {
    for (const sz of [-6.4, -2.6, 1.2, 5.0, 8.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.3, 10), ivoryRoseMat);
      col.position.set(sx, 1.15, sz);
      const glow = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 14), fairyGlowMat);
      glow.rotation.x = Math.PI * 0.5;
      glow.position.set(sx, 2.3, sz);
      const bouquet = new THREE.Mesh(new THREE.SphereGeometry(0.54, 10, 8), rosePinkMat);
      bouquet.position.set(sx, 2.62, sz);
      const accent = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), ivoryRoseMat);
      accent.position.set(sx + (sx > 0 ? -0.18 : 0.18), 2.82, sz);
      floor10Group.add(col, glow, bouquet, accent);
    }
  }
  // 4 Grand Cascading 3-Tier Crystal & Rose-Gold Chandeliers suspended across the 26m 3-story ceiling!
  for (const cz10 of [-7.6, -2.2, 3.2, 8.6]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 6), goldFrameMat);
    stem.position.set(0, 9.6, cz10);
    const ringTop = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.1, 8, 32), fairyGlowMat);
    ringTop.rotation.x = Math.PI * 0.5;
    ringTop.position.set(0, 9.6, cz10);
    const ringMid = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.09, 8, 28), pinkNeonMat);
    ringMid.rotation.x = Math.PI * 0.5;
    ringMid.position.set(0, 8.45, cz10);
    const ringBot = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.08, 8, 24), fairyGlowMat);
    ringBot.rotation.x = Math.PI * 0.5;
    ringBot.position.set(0, 7.4, cz10);
    floor10Group.add(stem, ringTop, ringMid, ringBot);
  }
  // Soaring 3-Story Vertical Fairy-Light Curtain Strands along North & West Walls!
  for (let fx = -11.5; fx <= 11.5; fx += 2.3) {
    if (Math.abs(fx) < 3.6) continue;
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 9.8, 4), fairyGlowMat);
    strand.position.set(fx, 5.6, -w10.halfD + 0.3);
    floor10Group.add(strand);
  }
  for (let fz = -10.5; fz <= 5.5; fz += 2.4) {
    const strandW = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 9.8, 4), fairyGlowMat);
    strandW.position.set(-w10.halfW + 0.3, 5.6, fz);
    floor10Group.add(strandW);
  }

  // Grand Fashion Wedding Stage (North wall z = -10.6) w/ Soaring Bonnie & Josh Poster, Neon Arch, Cake & 5-Tier Champagne Tower!
  const stage = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.45, 3.8), w10FloorMat);
  stage.position.set(0, 0.225, -10.6);
  floor10Group.add(stage);
  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.1, 3.9), pinkNeonMat);
  stageTrim.position.set(0, 0.44, -10.6);
  floor10Group.add(stageTrim);

  // Monumental 3-Story Scale Illuminated Bonnie & Josh Poster Backdrop & Floral Arch on Stage
  const stagePoster = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 6.8), posterMat);
  stagePoster.position.set(0, 4.4, -12.35);
  floor10Group.add(stagePoster);
  const stageArch = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.26, 10, 36, Math.PI), pinkNeonMat);
  stageArch.position.set(0, 3.6, -12.05);
  floor10Group.add(stageArch);

  // Cute 3D Bride & Groom Piggy Couple (Bonnie in white veil & bouquet + Josh in black tuxedo!) on Stage!
  const piggyPinkMat = new THREE.MeshStandardMaterial({ color: 0xff2e88, roughness: 0.42 });
  const snoutMat = new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.48 });
  const tuxMat = new THREE.MeshStandardMaterial({ color: 0x16161d, roughness: 0.45 });
  const veilMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, transparent: true, opacity: 0.82, side: THREE.DoubleSide });

  function makeWeddingPiggy(isBride) {
    const pg = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 14), piggyPinkMat);
    body.scale.set(0.95, 1.25, 0.85);
    body.position.y = 0.85;
    pg.add(body);
    // Snout & eyes
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.14, 12), snoutMat);
    snout.rotation.x = Math.PI * 0.5;
    snout.scale.set(1.2, 1.0, 0.85);
    snout.position.set(0, 0.96, 0.46);
    pg.add(snout);
    for (const ex of [-0.14, 0.14]) {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), ivoryRoseMat);
      eyeW.position.set(ex, 1.14, 0.4);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), tuxMat);
      pupil.position.set(ex, 1.14, 0.48);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), piggyPinkMat);
      ear.position.set(ex * 1.4, 1.54, 0.05);
      ear.rotation.z = -ex * 1.2;
      pg.add(eyeW, pupil, ear);
    }
    if (isBride) {
      // Flowing white lace bridal veil + floral crown + rose bouquet
      const veil = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.45, 12, 1, true), veilMat);
      veil.position.set(0, 1.05, -0.32);
      veil.rotation.x = 0.25;
      const bouquet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), ivoryRoseMat);
      bouquet.position.set(0, 0.72, 0.48);
      pg.add(veil, bouquet);
    } else {
      // Sharp black tuxedo jacket + bowtie
      const tux = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.65, 14), tuxMat);
      tux.position.set(0, 0.62, 0);
      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.12), tuxMat);
      bow.position.set(0, 0.88, 0.45);
      pg.add(tux, bow);
    }
    return pg;
  }
  const bonniePig = makeWeddingPiggy(true);
  bonniePig.position.set(-0.68, 0.45, -10.3);
  bonniePig.rotation.y = 0.16;
  const joshPig = makeWeddingPiggy(false);
  joshPig.position.set(0.68, 0.45, -10.3);
  joshPig.rotation.y = -0.16;
  floor10Group.add(bonniePig, joshPig);

  // Adorable Baby Piggy Flower Child (小小猪花童) slowly strolling back & forth along the 19.4m catwalk tossing rose petals!
  const babyPiggy = new THREE.Group();
  const bpBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), piggyPinkMat);
  bpBody.scale.set(0.96, 1.18, 0.88);
  bpBody.position.y = 0.52;
  const bpSnout = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 10), snoutMat);
  bpSnout.rotation.x = Math.PI * 0.5;
  bpSnout.scale.set(1.2, 1.0, 0.85);
  bpSnout.position.set(0, 0.58, 0.28);
  babyPiggy.add(bpBody, bpSnout);
  for (const ex of [-0.085, 0.085]) {
    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), ivoryRoseMat);
    ew.position.set(ex, 0.68, 0.24);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), tuxMat);
    ep.position.set(ex, 0.68, 0.29);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 6), piggyPinkMat);
    ear.position.set(ex * 1.45, 0.92, 0.02);
    ear.rotation.z = -ex * 1.5;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.2, 6), piggyPinkMat);
    leg.position.set(ex * 1.2, 0.1, 0);
    babyPiggy.add(ew, ep, ear, leg);
  }
  // Cute white tulle tutu skirt + mini floral crown + wicker flower basket!
  const tutu = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.24, 14), ivoryRoseMat);
  tutu.position.set(0, 0.34, 0);
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 14), rosePinkMat);
  crownRing.rotation.x = Math.PI * 0.5;
  crownRing.position.set(0, 0.88, 0);
  const basket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.1, 0.14, 10),
    new THREE.MeshStandardMaterial({ color: 0xc28e54, roughness: 0.85 })
  );
  basket.position.set(0.24, 0.44, 0.22);
  const basketFlowers = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), rosePinkMat);
  basketFlowers.scale.set(1.0, 0.55, 1.0);
  basketFlowers.position.set(0.24, 0.51, 0.22);
  babyPiggy.add(tutu, crownRing, basket, basketFlowers);
  babyPiggy.position.set(0, 0.08, 9.2);
  floor10Group.add(babyPiggy);

  // 30 Animated Fluttering Rose Petals tossed joyfully from the Baby Piggy's basket onto the red carpet!
  const tossedPetals = [];
  const petalGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.012, 6);
  for (let pi = 0; pi < 30; pi++) {
    const pm = new THREE.Mesh(petalGeo, pi % 2 === 0 ? rosePinkMat : ivoryRoseMat);
    pm.visible = false;
    floor10Group.add(pm);
    tossedPetals.push({
      mesh: pm,
      x: 0,
      y: -1,
      z: 9.2,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 2.2
    });
  }
  let babyPigZ = 9.2;
  let babyPigDir = -1; // Walks North (-Z) toward stage, then turns back South (+Z)!
  let petalSpawnTimer = 0;
  let petalCursor = 0;

  // 5 Glowing 3D Floating Pink Hearts bursting above Bonnie & Josh every 5 seconds when they kiss!
  const kissHeartMat = new THREE.MeshStandardMaterial({
    color: 0xff3b8d,
    emissive: 0xff2a80,
    emissiveIntensity: 2.2,
    roughness: 0.2,
    transparent: true,
    opacity: 0.0
  });
  const kissHearts = [];
  for (let hi = 0; hi < 5; hi++) {
    const hg = new THREE.Group();
    const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), kissHeartMat);
    lobeL.position.set(-0.075, 0.06, 0);
    const lobeR = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), kissHeartMat);
    lobeR.position.set(0.075, 0.06, 0);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.22, 8), kissHeartMat);
    tip.rotation.x = Math.PI;
    tip.position.set(0, -0.06, 0);
    hg.add(lobeL, lobeR, tip);
    hg.visible = false;
    floor10Group.add(hg);
    kissHearts.push({ mesh: hg, offX: (hi - 2) * 0.26, delay: hi * 0.08 });
  }

  // 4-Tier Sculpted Wedding Cake & Intricate 5-Tier Crystal Champagne Coupe Pyramid Tower flanking the Stage!
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(-3.6, 0.45, -10.2);
  const cakeTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.85, 16), ivoryRoseMat);
  cakeTbl.position.y = 0.42;
  cakeGroup.add(cakeTbl);
  for (let t = 0; t < 4; t++) {
    const r = 0.56 - t * 0.11;
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.26, 16), t % 2 === 0 ? ivoryRoseMat : blushVelvetMat);
    tier.position.y = 0.98 + t * 0.26;
    cakeGroup.add(tier);
  }
  floor10Group.add(cakeGroup);

  // Intricate 5-Tier Crystal Champagne Coupe Pyramid Tower (55 glowing crystal coupe glasses!)
  const champGroup = new THREE.Group();
  champGroup.position.set(3.6, 0.45, -10.2);
  const champTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.92, 0.88, 18), ivoryRoseMat);
  champTbl.position.y = 0.44;
  const champTray = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.05, 18), goldFrameMat);
  champTray.position.y = 0.9;
  const champTrayGlow = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.03, 6, 24), fairyGlowMat);
  champTrayGlow.rotation.x = Math.PI * 0.5;
  champTrayGlow.position.y = 0.92;
  champGroup.add(champTbl, champTray, champTrayGlow);

  const coupeCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.65
  });
  const champagneLiquidMat = new THREE.MeshStandardMaterial({
    color: 0xffe28a,
    emissive: 0xffc83d,
    emissiveIntensity: 1.45,
    roughness: 0.15
  });
  const cupBowlGeo = new THREE.CylinderGeometry(0.082, 0.03, 0.08, 8);
  const cupLiqGeo = new THREE.CylinderGeometry(0.072, 0.025, 0.055, 8);
  const cupStemGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6);
  const cupFootGeo = new THREE.CylinderGeometry(0.045, 0.05, 0.014, 8);

  const tiers = [5, 4, 3, 2, 1];
  const glassStepXZ = 0.185;
  const glassStepY = 0.205;
  tiers.forEach((n, ti) => {
    const baseY = 0.93 + ti * glassStepY;
    const offset = ((n - 1) * glassStepXZ) * 0.5;
    for (let gx = 0; gx < n; gx++) {
      for (let gz = 0; gz < n; gz++) {
        const px = gx * glassStepXZ - offset;
        const pz = gz * glassStepXZ - offset;
        const foot = new THREE.Mesh(cupFootGeo, coupeCrystalMat);
        foot.position.set(px, baseY + 0.008, pz);
        const stem = new THREE.Mesh(cupStemGeo, coupeCrystalMat);
        stem.position.set(px, baseY + 0.06, pz);
        const bowl = new THREE.Mesh(cupBowlGeo, coupeCrystalMat);
        bowl.position.set(px, baseY + 0.15, pz);
        const liq = new THREE.Mesh(cupLiqGeo, champagneLiquidMat);
        liq.position.set(px, baseY + 0.152, pz);
        champGroup.add(foot, stem, bowl, liq);
      }
    }
  });
  // Sparkling golden champagne crown aura hovering above the apex coupe!
  const champSparkle = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), fairyGlowMat);
  champSparkle.position.set(0, 0.93 + 5 * glassStepY + 0.14, 0);
  champGroup.add(champSparkle);
  floor10Group.add(champGroup);

  // 16 Compact Upscale Round Banquet Tables (8 West + 8 East in spacious 2x4 grids across the 26m ballroom!) — ALL 16 Tables 100% FULL (64 Seated Guests)!
  const banquetSpots = [
    // West Wing (8 tables — outer col x=-10.2, inner col x=-5.6, keeping West-Wall elevator doorway @ z=+8.5 completely clear!)
    [-10.2, -6.2], [-10.2, -2.0], [-10.2, 2.2], [-10.2, 6.2],
    [-5.6, -6.2], [-5.6, -2.0], [-5.6, 2.2], [-5.6, 6.4],
    // East Wing (8 tables — inner col x=+5.6, outer col x=+10.2)
    [5.6, -6.2], [5.6, -2.0], [5.6, 2.2], [5.6, 6.4],
    [10.2, -6.2], [10.2, -2.0], [10.2, 2.2], [10.2, 6.4]
  ];
  const guestTopPalette = [0xff7eb6, 0x1e293b, 0xf4e8d8, 0xc084fc, 0x20c9b8, 0xe8c474, 0xff5e7e, 0x334155];
  const guestSkins = [0xf4cfb4, 0xe8bc98, 0xdca57c, 0xf7d8be];

  banquetSpots.forEach(([bx, bz], bi) => {
    // Compact elegant 2.1m diameter round banquet table (radius 1.05m) w/ floral centerpiece
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.1, 0.8, 16), ivoryRoseMat);
    tbl.position.set(bx, 0.4, bz);
    const centerFlower = new THREE.Mesh(new THREE.SphereGeometry(0.32, 9, 7), bi % 2 === 0 ? rosePinkMat : blushVelvetMat);
    centerFlower.position.set(bx, 0.98, bz);
    floor10Group.add(tbl, centerFlower);

    // 4 Golden Chiavari Chairs + 4 Seated Wedding Guests filling EVERY single seat at this table!
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * Math.PI * 2 + Math.PI * 0.25;
      const cosA = Math.cos(ca);
      const sinA = Math.sin(ca);
      const cxC = bx + cosA * 1.42;
      const czC = bz + sinA * 1.42;

      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 8), blushVelvetMat);
      seat.position.set(cxC, 0.46, czC);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.54, 0.05), goldFrameMat);
      back.position.set(bx + cosA * 1.62, 0.72, bz + sinA * 1.62);
      back.rotation.y = -ca + Math.PI * 0.5;
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.025, 8), goldFrameMat);
      plate.position.set(bx + cosA * 0.76, 0.82, bz + sinA * 0.76);
      floor10Group.add(seat, back, plate);

      // Seated dressed-up guest facing inward toward table & celebrating!
      const isFem = (bi + c) % 2 === 0;
      const guest = createRealisticHuman({
        isFemale: isFem,
        outfit: 'casual',
        topColor: guestTopPalette[(bi * 3 + c) % guestTopPalette.length],
        bottomColor: (bi + c) % 3 === 0 ? 0x18181f : 0x262432,
        skinColor: guestSkins[(bi + c) % guestSkins.length],
        pose: 'seated',
        scale: isFem ? 0.94 : 1.0,
        shadow: false
      });
      guest.group.position.set(cxC, 0.48, czC);
      guest.group.rotation.y = Math.atan2(-cosA, -sinA); // Seated facing table center!
      floor10Group.add(guest.group);
    }
  });

  // 10F Wedding Hall AI Voice System (Bonnie & Josh stage thank-you speeches + 6 lively wedding guest chatter clips!)
  const coupleVoiceUrls = ['/voices/w_bonnie_thanks.mp3', '/voices/w_josh_thanks.mp3'];
  const guestVoiceUrls = Array.from({ length: 6 }, (_, i) => `/voices/w_guest_${i}.mp3`);
  let coupleSpeechIdx = 0;
  let coupleVoiceCooldown = 0;
  let guestVoiceTimer = 4.5;
  let lastGuestVoiceIdx = -1;
  let active10FAudio = null;

  function play10FVoice(url, vol = 0.84) {
    if (soundEngine && !soundEngine.enabled) return false;
    if (active10FAudio && !active10FAudio.paused && !active10FAudio.ended) return false;
    try {
      const a = new Audio(url);
      a.volume = vol;
      a.play().catch(() => {});
      active10FAudio = a;
      return true;
    } catch {
      return false;
    }
  }

  // Register tower & podium colliders (split cleanly around BOTH 3-story 10F Wedding Hall y in [30.5..44.5] AND 48F Sky Suites y in [126..135]!)
  registerCollider(cx, cz, 18.5, 13.5, 30.0, GROUND_Y);
  registerCollider(cx, cz, 18.5, 13.5, 81.0, GROUND_Y + 44.5);
  registerCollider(cx, cz, 18.5, 13.5, 11.5, GROUND_Y + 135.0);
  registerCollider(cx + 18, cz + 4, 18, 14, 17.5, GROUND_Y);

  scene.add(group);

  // Realistic W Hotel Elevator Ride State Machine (Door Close -> Multi-Second Ride w/ Live Floor Counter -> Door Open!)
  const W_FLOOR_NUMS = [1, 10, 48, 52];
  let wElevDoorOpen = 1.0; // 1 = open, 0 = closed
  let wRideState = null;   // { fromIdx, toIdx, phase: 'closing'|'moving'|'opening', t, moveDur, lastFloorNotif, onArrive, onProgress }

  function rideToFloor(floorIdx, onArrive, onProgress) {
    const target = Math.max(0, Math.min(3, floorIdx));
    if (wRideState || target === W_ELEVATOR.currentFloor) return false;
    const fromIdx = W_ELEVATOR.currentFloor;
    const floorSpan = Math.abs(W_FLOOR_NUMS[target] - W_FLOOR_NUMS[fromIdx]);
    const moveDur = Math.max(2.0, Math.min(3.8, 1.5 + floorSpan * 0.045));
    W_ELEVATOR.targetFloor = target;
    wRideState = {
      fromIdx,
      toIdx: target,
      phase: 'closing',
      t: 0,
      moveDur,
      lastFloorNotif: -1,
      onArrive,
      onProgress
    };
    return true;
  }

  return {
    group,
    isWeddingPromptActive,
    acceptWeddingGuide,
    rideToFloor,
    goToFloor(floorIdx) {
      const clamped = Math.max(0, Math.min(3, floorIdx));
      W_ELEVATOR.targetFloor = clamped;
      W_ELEVATOR.currentFloor = clamped;
      return W_ELEVATOR.portals[clamped];
    },
    getElevatorState() {
      return {
        currentFloor: W_ELEVATOR.currentFloor,
        targetFloor: W_ELEVATOR.targetFloor,
        moving: Boolean(wRideState)
      };
    },
    update(dt, elapsed, nightFactor, playerPos = null) {
      // Show 10F Wedding Hall & 48F Sky Suites ONLY when player is on those floors (keeps exterior & mobile fast!)
      const in10Range =
        Boolean(playerPos) &&
        playerPos.y > GROUND_Y + 20 &&
        playerPos.y < GROUND_Y + 46 &&
        Math.hypot(playerPos.x - cx, playerPos.z - cz) < 35;
      floor10Group.visible = in10Range;
      if (in10Range) {
        // Sweet Wedding Kiss Animation every 5.0 seconds (Bonnie & Josh lean in to kiss + glowing pink hearts burst!)
        const kissCycle = elapsed % 5.0;
        const kissPhase = kissCycle >= 3.5 ? (kissCycle - 3.5) / 1.5 : 0; // 1.5s kiss window every 5s!
        const kissT = kissPhase > 0 ? Math.sin(kissPhase * Math.PI) : 0;

        bonniePig.position.set(-0.68 + kissT * 0.26, 0.45 + Math.abs(Math.sin(elapsed * 2.4)) * 0.05, -10.3);
        joshPig.position.set(0.68 - kissT * 0.26, 0.45 + Math.abs(Math.sin(elapsed * 2.4 + 0.6)) * 0.05, -10.3);
        bonniePig.rotation.y = 0.16 + kissT * 0.95;
        joshPig.rotation.y = -0.16 - kissT * 0.95;
        bonniePig.rotation.z = -kissT * 0.16;
        joshPig.rotation.z = kissT * 0.16;
        champSparkle.rotation.y = elapsed * 2.2;

        // Baby Piggy Flower Child slowly waddling back & forth along the 19.4m red carpet tossing rose petals!
        babyPigZ += babyPigDir * 0.95 * dt;
        if (babyPigZ < -6.8) {
          babyPigZ = -6.8;
          babyPigDir = 1;
        } else if (babyPigZ > 9.4) {
          babyPigZ = 9.4;
          babyPigDir = -1;
        }
        babyPiggy.position.set(
          Math.sin(elapsed * 1.4) * 0.35,
          0.08 + Math.abs(Math.sin(elapsed * 5.2)) * 0.06,
          babyPigZ
        );
        babyPiggy.rotation.y = babyPigDir > 0 ? 0 : Math.PI;
        babyPiggy.rotation.z = Math.sin(elapsed * 5.2) * 0.09; // Cute little waddle sway!

        // Spawn fluttering tossed rose petals from the flower basket every 0.18s
        petalSpawnTimer -= dt;
        if (petalSpawnTimer <= 0) {
          petalSpawnTimer = 0.18;
          const pt = tossedPetals[petalCursor % tossedPetals.length];
          petalCursor++;
          const sideSign = petalCursor % 2 === 0 ? 1 : -1;
          pt.x = babyPiggy.position.x + sideSign * 0.28;
          pt.y = 0.62;
          pt.z = babyPigZ + (Math.random() - 0.5) * 0.25;
          pt.vx = sideSign * (0.45 + Math.random() * 0.55);
          pt.vy = 0.95 + Math.random() * 0.45;
          pt.vz = (Math.random() - 0.5) * 0.45;
          pt.life = 0.01;
          pt.maxLife = 2.4;
          pt.mesh.visible = true;
        }
        for (let pi = 0; pi < tossedPetals.length; pi++) {
          const pt = tossedPetals[pi];
          if (pt.life <= 0) continue;
          pt.life += dt;
          if (pt.life >= pt.maxLife) {
            pt.life = 0;
            pt.mesh.visible = false;
            continue;
          }
          pt.vy -= 1.35 * dt;
          pt.x += pt.vx * dt;
          pt.y = Math.max(0.095, pt.y + pt.vy * dt);
          pt.z += pt.vz * dt;
          if (pt.y <= 0.1) {
            pt.vx *= 0.82;
            pt.vz *= 0.82;
          }
          pt.mesh.position.set(pt.x, pt.y, pt.z);
          pt.mesh.rotation.set(pt.life * 3.2, pt.life * 2.4, pt.life * 1.9);
        }

        // Floating pink hearts bursting upward during each sweet kiss!
        kissHeartMat.opacity = kissT * 0.95;
        for (let hi = 0; hi < kissHearts.length; hi++) {
          const kh = kissHearts[hi];
          const ht = Math.max(0, kissPhase - kh.delay);
          kh.mesh.visible = kissT > 0.05 && ht > 0;
          if (kh.mesh.visible) {
            kh.mesh.position.set(
              kh.offX + Math.sin(elapsed * 4 + hi) * 0.08,
              2.15 + ht * 1.65,
              -10.15
            );
            const sc = 0.65 + Math.sin(Math.min(1, ht * 1.4) * Math.PI) * 0.55;
            kh.mesh.scale.setScalar(sc);
          }
        }

        // Proximity AI Voices inside 10F Wedding Hall:
        //   1) Walk near Bonnie & Josh on stage -> hear their heartfelt alternating thank-you speeches!
        //   2) Stroll among the 12 banquet tables -> hear cheering wedding guests!
        if (coupleVoiceCooldown > 0) coupleVoiceCooldown -= dt;
        const pLx10 = playerPos.x - w10.cx;
        const pLz10 = playerPos.z - w10.cz;
        const distToCouple = Math.hypot(pLx10, pLz10 + 10.3);

        if (distToCouple < 5.6 && coupleVoiceCooldown <= 0) {
          const played = play10FVoice(coupleVoiceUrls[coupleSpeechIdx % coupleVoiceUrls.length], 0.9);
          if (played) {
            coupleSpeechIdx++;
            coupleVoiceCooldown = 14.0;
            guestVoiceTimer = 8.0;
          }
        } else {
          guestVoiceTimer -= dt;
          if (guestVoiceTimer <= 0) {
            let gIdx = Math.floor(Math.random() * guestVoiceUrls.length);
            if (gIdx === lastGuestVoiceIdx) gIdx = (gIdx + 1) % guestVoiceUrls.length;
            const played = play10FVoice(guestVoiceUrls[gIdx], 0.72);
            if (played) lastGuestVoiceIdx = gIdx;
            guestVoiceTimer = 8.0 + Math.random() * 5.0;
          }
        }
      }

      const in48Range =
        Boolean(playerPos) &&
        playerPos.y > GROUND_Y + 115 &&
        playerPos.y < GROUND_Y + 140 &&
        Math.hypot(playerPos.x - cx, playerPos.z - cz) < 35;
      floor48Group.visible = in48Range;

      // Animate W Hotel Elevator Sliding Doors & Realistic Multi-Second Floor-to-Floor Ride!
      if (wRideState) {
        wRideState.t += dt;
        if (wRideState.phase === 'closing') {
          const p = Math.min(1, wRideState.t / 0.72);
          wElevDoorOpen = 1.0 - p;
          if (p >= 1) {
            wRideState.phase = 'moving';
            wRideState.t = 0;
          }
        } else if (wRideState.phase === 'moving') {
          wElevDoorOpen = 0.0;
          const p = Math.min(1, wRideState.t / wRideState.moveDur);
          const smooth = p * p * (3 - 2 * p);
          const fStart = W_FLOOR_NUMS[wRideState.fromIdx];
          const fEnd = W_FLOOR_NUMS[wRideState.toIdx];
          const curF = Math.round(fStart + (fEnd - fStart) * smooth);
          const goingUp = fEnd > fStart;
          if (curF !== wRideState.lastFloorNotif && (Math.abs(curF - wRideState.lastFloorNotif) >= 2 || p >= 0.95)) {
            wRideState.lastFloorNotif = curF;
            wRideState.onProgress?.(curF, fEnd, goingUp);
          }
          if (p >= 1) {
            W_ELEVATOR.currentFloor = wRideState.toIdx;
            const dest = W_ELEVATOR.portals[wRideState.toIdx];
            wRideState.onArrive?.(dest);
            wRideState.phase = 'opening';
            wRideState.t = 0;
          }
        } else if (wRideState.phase === 'opening') {
          const p = Math.min(1, wRideState.t / 0.75);
          wElevDoorOpen = p;
          if (p >= 1) {
            wElevDoorOpen = 1.0;
            wRideState = null;
          }
        }
      } else {
        // Auto-open elevator doors when player approaches/stands inside, & auto-CLOSE smoothly after player exits!
        let nearAnyPortal = false;
        if (playerPos) {
          for (let pi = 0; pi < W_ELEVATOR.portals.length; pi++) {
            const p = W_ELEVATOR.portals[pi];
            if (
              Math.abs(playerPos.y - (GROUND_Y + p.y)) < 4.5 &&
              Math.hypot(playerPos.x - p.x, playerPos.z - p.z) < 3.6
            ) {
              nearAnyPortal = true;
              break;
            }
          }
        }
        const targetOpen = nearAnyPortal ? 1.0 : 0.0;
        wElevDoorOpen = THREE.MathUtils.lerp(wElevDoorOpen, targetOpen, Math.min(1, dt * 3.8));
      }

      for (let i = 0; i < elevDoorSets.length; i++) {
        const ds = elevDoorSets[i];
        const closedX = ds.hw * 0.49;
        const openX = ds.hw * 1.45;
        const curX = closedX + wElevDoorOpen * (openX - closedX);
        ds.doorL.position.x = -curX;
        ds.doorR.position.x = curX;
      }

      // Dedicated Lobby Wedding Concierge AI (approaches player near poster, greets with voice, & guides to 10F elevator!)
      if (wcGreetCooldown > 0) wcGreetCooldown -= dt;
      const inLobbyFloor =
        Boolean(playerPos) &&
        playerPos.y < GROUND_Y + 6.5 &&
        Math.abs(playerPos.x - lb.cx) < lb.halfW + 3 &&
        Math.abs(playerPos.z - lb.cz) < lb.halfD + 3;

      if (inLobbyFloor) {
        const pLx = playerPos.x - lb.cx;
        const pLz = playerPos.z - lb.cz;
        const distPoster = Math.hypot(pLx - 7.4, pLz - 6.2);

        if (wcState === 'idle' && distPoster < 8.5 && wcGreetCooldown <= 0) {
          wcState = 'greeting';
          playWeddingVoice('/voices/w_wedding_0.mp3');
        }

        if (wcState === 'greeting') {
          const dx = pLx - wcPos.x;
          const dz = pLz - wcPos.z;
          const d = Math.hypot(dx, dz);
          wcYaw = Math.atan2(dx, dz);
          if (d > 2.4) {
            const spd = 1.65;
            wcPos.x += (dx / d) * spd * dt;
            wcPos.z += (dz / d) * spd * dt;
            const stride = elapsed * 6.0;
            weddingConcierge.leftLeg.rotation.x = Math.sin(stride) * 0.42;
            weddingConcierge.rightLeg.rotation.x = -Math.sin(stride) * 0.42;
          } else {
            weddingConcierge.leftLeg.rotation.x = 0;
            weddingConcierge.rightLeg.rotation.x = 0;
            weddingConcierge.rightArm.rotation.x = -0.55 + Math.sin(elapsed * 2.5) * 0.15;
          }
          if (distPoster > 15.0) {
            wcState = 'idle';
            wcGreetCooldown = 8.0;
          }
        } else if (wcState === 'guiding') {
          const dx = wcElevTarget.x - wcPos.x;
          const dz = wcElevTarget.z - wcPos.z;
          const d = Math.hypot(dx, dz);
          if (d > 0.6) {
            const spd = 2.15;
            wcPos.x += (dx / d) * spd * dt;
            wcPos.z += (dz / d) * spd * dt;
            wcYaw = Math.atan2(dx, dz);
            const stride = elapsed * 7.2;
            weddingConcierge.leftLeg.rotation.x = Math.sin(stride) * 0.48;
            weddingConcierge.rightLeg.rotation.x = -Math.sin(stride) * 0.48;
            weddingConcierge.rightArm.rotation.x = -0.3;
          } else {
            wcState = 'at_elevator';
          }
        } else if (wcState === 'at_elevator') {
          // Turn warmly toward player & gesture toward the W Elevator entrance!
          wcYaw = Math.atan2(pLx - wcPos.x, pLz - wcPos.z);
          weddingConcierge.leftLeg.rotation.x = 0;
          weddingConcierge.rightLeg.rotation.x = 0;
          weddingConcierge.rightArm.rotation.x = -0.75 + Math.sin(elapsed * 3.0) * 0.18;
        }
      } else if (wcState !== 'idle') {
        // Reset concierge gracefully back beside the Bonnie & Josh poster once player goes up to 10F or leaves lobby
        wcState = 'idle';
        wcPos.x = wcHome.x;
        wcPos.z = wcHome.z;
        wcYaw = -0.5;
        wcGreetCooldown = 5.0;
      }
      weddingConcierge.group.position.set(wcPos.x, 0.14, wcPos.z);
      weddingConcierge.group.rotation.y = wcYaw;

      // Animate 48F Hotel Room Hinged Doors (swing smoothly inward when player approaches!)
      if (in48Range) {
        const pLx48 = playerPos.x - r48.cx;
        const pLz48 = playerPos.z - r48.cz;
        for (const d48 of w48Doors) {
          const distD = Math.hypot(pLx48 - d48.doorX, pLz48 - d48.doorZ);
          const targetA = distD < 3.0 ? d48.openDir * Math.PI * 0.52 : 0;
          d48.angle = THREE.MathUtils.lerp(d48.angle, targetA, Math.min(1, dt * 6.0));
          d48.pivot.rotation.y = d48.angle;
        }
      }

      // Animate 3-Story W Living Room kinetic chandelier & automatic sliding entrance doors!
      kineticChandelier.rotation.y = elapsed * 0.22;
      balloonDog.rotation.y = Math.sin(elapsed * 0.6) * 0.25;
      const distDoor = playerPos
        ? Math.hypot(playerPos.x - lb.cx, playerPos.z - (lb.cz + lHD))
        : 999;
      const targetWOpen = distDoor < 7.5 && (!playerPos || playerPos.y < GROUND_Y + 4.5) ? 1 : 0;
      wAutoDoorOpen = THREE.MathUtils.lerp(wAutoDoorOpen, targetWOpen, Math.min(1, dt * 6.5));
      wAutoDoorL.position.x = -1.5 - wAutoDoorOpen * 2.4;
      wAutoDoorR.position.x = 1.5 + wAutoDoorOpen * 2.4;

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
