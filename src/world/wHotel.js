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

  // Solid North & West Walls + Full 3-Story Glass Curtain Walls on South & East!
  addLobbyWall(0, 0, -lHD, lHW * 2, lH, 0.45, wDarkWallMat, true);
  addLobbyWall(-lHW, 0, 0, 0.45, lH, lHD * 2, wDarkWallMat, true);
  addLobbyWall(lHW, 0, 0, 0.22, lH, lHD * 2, wClearGlassMat, true);
  // South Glass Curtain Wall with Wide 6m Central Walk-In Entrance (lx in [-3..+3])!
  addLobbyWall(-11.5, 0, lHD, 17.0, lH, 0.22, wClearGlassMat, true);
  addLobbyWall(11.5, 0, lHD, 17.0, lH, 0.22, wClearGlassMat, true);
  addLobbyWall(0, 4.6, lHD, 6.2, lH - 4.6, 0.22, wClearGlassMat, false);

  // Sleek Black-Chrome Mullions & 3-Story Horizontal Glow Bands on South & East Glass Facades
  for (let mx = -lHW; mx <= lHW; mx += 5) {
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

  // Stylized Fashionable W Talent (Receptionists, Bartender, Bellhop) & Chic Lobby Guests!
  function addChicFigure(fx, fz, rotY, outfitHex, accentHex) {
    const fg = new THREE.Group();
    fg.position.set(fx, 0.14, fz);
    fg.rotation.y = rotY;
    const oMat = new THREE.MeshStandardMaterial({ color: outfitHex, roughness: 0.5 });
    const aMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0c6a2, roughness: 0.55 });
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.82, 8), oMat);
    legs.position.y = 0.41;
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.68, 10), aMat);
    torso.position.y = 1.12;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), skinMat);
    head.position.y = 1.62;
    fg.add(legs, torso, head);
    lobbyGroup.add(fg);
  }
  addChicFigure(-1.8, -10.8, 0, 0x16141e, 0xff2e97);   // W Talent Receptionist 1
  addChicFigure(1.8, -10.8, 0, 0x16141e, 0x38e8ff);    // W Talent Receptionist 2
  addChicFigure(-15.2, 0.5, Math.PI * 0.5, 0x16141e, 0xebc26c); // WOOBAR® Bartender
  addChicFigure(3.4, lHD + 2.4, -0.35, 0x16141e, 0xff2e97);     // VIP Drop-Off Bellhop
  addChicFigure(-10.2, -1.2, -Math.PI * 0.5, 0x221b38, 0xff55cc); // WOOBAR® Guest 1
  addChicFigure(-10.2, 2.2, -Math.PI * 0.4, 0x1b2b44, 0x38e8ff);  // WOOBAR® Guest 2
  addChicFigure(4.2, 2.5, -Math.PI * 0.65, 0xf2ece4, 0xff6b35);   // Guest admiring Balloon Dog!
  addChicFigure(9.2, -4.5, Math.PI * 0.4, 0x1a1a24, 0x1cb88a);    // Living Room Chic Guest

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

  // Register tower & podium colliders (clear of the Walkable 3-Story W Living Room Lobby at x in [-167..-127], z in [-452..-424]!)
  registerCollider(cx, cz, 18.5, 13.5, towerH - 1.5, GROUND_Y);
  registerCollider(cx + 18, cz + 4, 18, 14, 17.5, GROUND_Y);

  scene.add(group);

  return {
    group,
    update(dt, elapsed, nightFactor, playerPos = null) {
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
