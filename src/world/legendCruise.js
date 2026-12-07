import * as THREE from 'three';
import { GROUND_Y, WATER_Y, getRiverBanks, registerCollider } from './config.js';

// High-res Royal Caribbean hull lettering texture ("LEGEND OF THE SEAS" on sleek white hull!)
function createHullLetteringTexture(flipX = false) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f2f6fb';
  ctx.fillRect(0, 0, 1024, 256);

  // Navy waterline stripe along bottom
  ctx.fillStyle = '#142a4f';
  ctx.fillRect(0, 210, 1024, 46);
  // Crisp sky-blue accent stripe
  ctx.fillStyle = '#2690d4';
  ctx.fillRect(0, 200, 1024, 10);

  // Porthole row along upper hull
  ctx.fillStyle = '#1b2b44';
  for (let x = 80; x < 950; x += 28) {
    ctx.beginPath();
    ctx.arc(x, 42, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  if (flipX) {
    ctx.translate(1024, 0);
    ctx.scale(-1, 1);
  }
  ctx.fillStyle = '#12294d';
  ctx.font = 'italic bold 76px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LEGEND OF THE SEAS', 512, 134);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Dazzling multi-deck oceanview balcony cabin facade texture (bright warm glowing windows at night!)
function createCruiseCabinTexture() {
  const w = 1024;
  const h = 512;
  const colC = document.createElement('canvas');
  colC.width = w;
  colC.height = h;
  const ctx = colC.getContext('2d');

  const emC = document.createElement('canvas');
  emC.width = w;
  emC.height = h;
  const eCtx = emC.getContext('2d');

  ctx.fillStyle = '#eef3fa';
  ctx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  const decks = 8;
  const cabins = 32;
  const dh = h / decks;
  const cw = w / cabins;

  for (let r = 0; r < decks; r++) {
    const y0 = r * dh;
    // White balcony deck slab
    ctx.fillStyle = '#f5f8fc';
    ctx.fillRect(0, y0 + dh - 10, w, 10);

    for (let k = 0; k < cabins; k++) {
      const x0 = k * cw;
      const lit = Math.sin(r * 13.7 + k * 7.3) > -0.38;

      // Balcony glass door + warm cabin glow
      ctx.fillStyle = lit ? '#ffdf9c' : '#243a56';
      ctx.fillRect(x0 + 4, y0 + 8, cw - 8, dh - 20);

      if (lit) {
        eCtx.fillStyle = (r + k) % 4 === 0 ? '#9be8ff' : '#ffd27a';
        eCtx.fillRect(x0 + 5, y0 + 10, cw - 10, dh - 24);
      }

      // Balcony glass railing tint
      ctx.fillStyle = 'rgba(78, 175, 224, 0.36)';
      ctx.fillRect(x0 + 3, y0 + dh - 22, cw - 6, 12);

      // White vertical balcony partition
      ctx.fillStyle = '#e4ebf5';
      ctx.fillRect(x0, y0, 4, dh);
    }
  }

  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.repeat.set(2, 1);

  const emissiveMap = new THREE.CanvasTexture(emC);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.ClampToEdgeWrapping;
  emissiveMap.repeat.set(2, 1);

  return { map, emissiveMap };
}

// Illuminated Cruise Terminal Boarding Signage
function createTerminalSignTexture(title, subtitle) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c1d3a';
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = '#ffd268';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 752, 176);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#38e8ff';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 50px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(title, 384, 74, 710);

  ctx.shadowBlur = 8;
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 28px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(subtitle, 384, 138, 710);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Stylized Cruise Tourist (with optional rolling suitcase & vacation sunhat!)
function createCruiseTourist(shirtCol, pantsCol, skinCol, hasSuitcase = true) {
  const fig = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.58 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.52 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsCol, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1d191c, roughness: 0.7 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.54, 10), shirtMat);
  torso.position.y = 1.12;
  fig.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), skinMat);
  head.position.y = 1.54;
  fig.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.142, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hair.position.set(0, 1.57, -0.01);
  fig.add(hair);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.08, 0.84, 0);
  const llM = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.82, 8), pantsMat);
  llM.position.y = -0.41;
  leftLeg.add(llM);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.08, 0.84, 0);
  const rlM = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.82, 8), pantsMat);
  rlM.position.y = -0.41;
  rightLeg.add(rlM);
  fig.add(leftLeg, rightLeg);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.21, 1.34, 0);
  const laM = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.48, 8), skinMat);
  laM.position.y = -0.22;
  leftArm.add(laM);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.21, 1.34, 0);
  const raM = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.48, 8), skinMat);
  raM.position.y = -0.22;
  rightArm.add(raM);
  fig.add(leftArm, rightArm);

  // Rolling cruise suitcase towed behind right hand!
  if (hasSuitcase) {
    const caseCol = [0xe63946, 0x2563eb, 0xf59e0b, 0x10b981, 0xec4899][Math.floor(Math.random() * 5)];
    const suitCase = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.52, 0.36),
      new THREE.MeshStandardMaterial({ color: caseCol, roughness: 0.35, metalness: 0.3 })
    );
    suitCase.position.set(0.32, 0.30, -0.32);
    suitCase.rotation.x = 0.25;
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.52, 6),
      new THREE.MeshStandardMaterial({ color: 0xd0d8e4, metalness: 0.8 })
    );
    handle.position.set(0.32, 0.68, -0.20);
    handle.rotation.x = 0.25;
    fig.add(suitCase, handle);
  }

  return { group: fig, leftLeg, rightLeg, leftArm, rightArm };
}

export function buildLegendCruiseShip(scene) {
  const root = new THREE.Group();
  root.name = 'LegendOfTheSeasCruise';

  // Docked along South Bund Huangpu Waterfront (z = 275, cleanly between Bund Pier & Nanpu Bridge!)
  const dockZ = 275;
  const westBankX = getRiverBanks(dockZ).west; // ~ -108
  const shipX = westBankX + 26; // Hull neatly moored along the quay (~ -82, leaving wide river channel East!)

  const shipGroup = new THREE.Group();
  shipGroup.position.set(shipX, WATER_Y, dockZ);
  root.add(shipGroup);

  // =========================================================================
  // 1. MEGA CRUISE HULL ("LEGEND OF THE SEAS" — 148m Long x 25m Wide!)
  // =========================================================================
  const whiteHullMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fc, roughness: 0.26, metalness: 0.2 });
  const navyHullMat = new THREE.MeshStandardMaterial({ color: 0x12294d, roughness: 0.35, metalness: 0.4 });
  const redWaterlineMat = new THREE.MeshStandardMaterial({ color: 0x8f242c, roughness: 0.5 });
  const teakDeckMat = new THREE.MeshStandardMaterial({ color: 0x9b6d46, roughness: 0.72 });
  const lifeboatYellowMat = new THREE.MeshStandardMaterial({
    color: 0xffcc00,
    emissive: 0xaa7700,
    emissiveIntensity: 0.25,
    roughness: 0.32
  });

  // Main Mid-Ship Hull Block (length 106m, width 24m, height 9.5m)
  const hullMid = new THREE.Mesh(new THREE.BoxGeometry(24, 9.5, 106), whiteHullMat);
  hullMid.position.set(0, 4.75, 0);
  hullMid.castShadow = true;
  hullMid.receiveShadow = true;
  shipGroup.add(hullMid);

  // Sleek Tapered Forward Bow pointing North (-Z, toward The Bund & Lujiazui!)
  const bowGeo = new THREE.CylinderGeometry(1.2, 16.9, 34, 4);
  bowGeo.rotateY(Math.PI / 4);
  bowGeo.rotateX(-Math.PI / 2);
  const bow = new THREE.Mesh(bowGeo, whiteHullMat);
  bow.scale.set(1.0, 0.56, 1.0);
  bow.position.set(0, 4.75, -69.5);
  bow.castShadow = true;
  shipGroup.add(bow);

  // Sculpted Aft Stern Transom (+Z)
  const stern = new THREE.Mesh(new THREE.CylinderGeometry(12, 11.4, 9.5, 16, 1, false, -Math.PI * 0.5, Math.PI), whiteHullMat);
  stern.position.set(0, 4.75, 53);
  shipGroup.add(stern);

  // Dark Red Anti-Fouling Waterline & Navy Trim Base
  const waterline = new THREE.Mesh(new THREE.BoxGeometry(24.3, 1.4, 114), redWaterlineMat);
  waterline.position.set(0, 0.7, -2);
  shipGroup.add(waterline);

  // Giant "LEGEND OF THE SEAS" Hull Lettering Panels on BOTH Port (-X) & Starboard (+X)!
  const hullTexStarboard = createHullLetteringTexture(false);
  const hullTexPort = createHullLetteringTexture(false);
  const hullSignMatR = new THREE.MeshStandardMaterial({ map: hullTexStarboard, roughness: 0.28 });
  const hullSignMatL = new THREE.MeshStandardMaterial({ map: hullTexPort, roughness: 0.28 });

  const nameR = new THREE.Mesh(new THREE.PlaneGeometry(84, 9.2), hullSignMatR);
  nameR.position.set(12.12, 4.8, -6);
  nameR.rotation.y = Math.PI / 2;
  const nameL = new THREE.Mesh(new THREE.PlaneGeometry(84, 9.2), hullSignMatL);
  nameL.position.set(-12.12, 4.8, -6);
  nameL.rotation.y = -Math.PI / 2;
  shipGroup.add(nameR, nameL);

  // Forward Teak Bow Deck (seen in photo!)
  const bowTeak = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 11.5, 0.2, 4), teakDeckMat);
  bowTeak.rotation.y = Math.PI / 4;
  bowTeak.scale.set(1, 1, 2.2);
  bowTeak.position.set(0, 9.65, -66);
  shipGroup.add(bowTeak);

  // =========================================================================
  // 2. MULTI-DECK GLOWING BALCONY SUPERSTRUCTURE + ICONIC YELLOW LIFEBOATS!
  // =========================================================================
  const cabinTex = createCruiseCabinTexture();
  const cabinMat = new THREE.MeshStandardMaterial({
    map: cabinTex.map,
    emissiveMap: cabinTex.emissiveMap,
    emissive: new THREE.Color(0xffe6b0),
    emissiveIntensity: 1.35,
    roughness: 0.32,
    metalness: 0.25
  });

  // Main 8-Deck Oceanview Balcony Superstructure (y = 9.5 .. 25.5m)
  const superStruct = new THREE.Mesh(new THREE.BoxGeometry(22.6, 16.2, 108), cabinMat);
  superStruct.position.set(0, 17.6, 4);
  superStruct.castShadow = true;
  shipGroup.add(superStruct);

  // Curved Forward Bridge & Upper Promenade Terrace
  const bridgeWing = new THREE.Mesh(new THREE.BoxGeometry(27.5, 2.2, 6.5), whiteHullMat);
  bridgeWing.position.set(0, 21.8, -48);
  const bridgeGlass = new THREE.Mesh(
    new THREE.BoxGeometry(27.8, 1.35, 6.8),
    new THREE.MeshStandardMaterial({ color: 0x102038, emissive: 0x32c8ff, emissiveIntensity: 0.75, roughness: 0.1 })
  );
  bridgeGlass.position.set(0, 22.1, -48.1);
  shipGroup.add(bridgeWing, bridgeGlass);

  // Row of 8 Bright Yellow-Topped Lifeboats recessed along BOTH Port & Starboard Sides!
  const boatBodyGeo = new THREE.CapsuleGeometry(1.15, 4.4, 6, 10);
  boatBodyGeo.rotateX(Math.PI / 2);
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 8; k++) {
      const lb = new THREE.Mesh(boatBodyGeo, lifeboatYellowMat);
      lb.scale.set(0.88, 0.92, 1.0);
      lb.position.set(sx * 11.45, 10.6, -26 + k * 8.6);
      shipGroup.add(lb);
    }
  }

  // =========================================================================
  // 3. ICONIC GIANT BLUE GEODESIC GLASS "AQUADOME" ON BOW (船头标志性蓝玻璃穹顶!)
  // =========================================================================
  const aquaDomeMat = new THREE.MeshStandardMaterial({
    color: 0x2686c8,
    emissive: 0x18a8ff,
    emissiveIntensity: 0.95,
    roughness: 0.14,
    metalness: 0.75,
    envMapIntensity: 1.7
  });
  const aquaCageMat = new THREE.MeshStandardMaterial({
    color: 0xdce6f2,
    roughness: 0.35,
    metalness: 0.78,
    wireframe: true
  });

  const aquaDome = new THREE.Mesh(
    new THREE.SphereGeometry(12.2, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    aquaDomeMat
  );
  aquaDome.scale.set(0.98, 0.88, 1.38);
  aquaDome.position.set(0, 24.4, -36);
  shipGroup.add(aquaDome);

  const aquaCage = new THREE.Mesh(
    new THREE.SphereGeometry(12.38, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    aquaCageMat
  );
  aquaCage.scale.copy(aquaDome.scale);
  aquaCage.position.copy(aquaDome.position);
  shipGroup.add(aquaCage);

  // Glowing top crown spire on AquaDome
  const domeCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 2.4, 1.4, 12),
    whiteHullMat
  );
  domeCrown.position.set(0, 35.4, -36);
  shipGroup.add(domeCrown);

  // =========================================================================
  // 4. TOP RESORT DECK: GLOWING POOLS, COLORFUL WATERPARK SLIDES & TWIN FUNNELS!
  // =========================================================================
  const lidoDeck = new THREE.Mesh(new THREE.BoxGeometry(23.0, 0.5, 86), teakDeckMat);
  lidoDeck.position.set(0, 25.85, 16);
  shipGroup.add(lidoDeck);

  // Glowing Turquoise Resort Pools on Top Deck
  const poolGlowMat = new THREE.MeshStandardMaterial({
    color: 0x22e8ff,
    emissive: 0x00c8ff,
    emissiveIntensity: 1.45,
    roughness: 0.1
  });
  for (const pz of [-6, 14]) {
    const pool = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.3, 12.5), poolGlowMat);
    pool.position.set(0, 26.2, pz);
    shipGroup.add(pool);
  }

  // Sweeping White Sail Canopy Shade Structure (Icon-Class Pool Deck!)
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.45, 18), whiteHullMat);
  canopy.position.set(0, 31.2, 4);
  canopy.rotation.x = 0.14;
  shipGroup.add(canopy);

  // Iconic Twin Blue-Louvered Funnels (双蓝条烟囱) on Aft Deck!
  const funnelBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1c58a8,
    emissive: 0x0e3b82,
    emissiveIntensity: 0.55,
    roughness: 0.35
  });
  for (const sx of [-5.8, 5.8]) {
    const fBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 5.5, 12), whiteHullMat);
    fBase.position.set(sx, 28.5, 32);
    const fTop = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.7, 5.2, 12), funnelBlueMat);
    fTop.position.set(sx, 33.4, 32);
    shipGroup.add(fBase, fTop);
  }

  // Colorful Category 6 Waterpark Winding 3D Waterslides (Yellow, Magenta, Cyan, Orange!)
  const slideSpecs = [
    { col: 0xffd60a, pts: [[2, 34, 42], [9, 32, 48], [6, 29, 53], [-3, 27, 48]] },
    { col: 0xff2e97, pts: [[-2, 34, 43], [-9, 31, 47], [-6, 28, 52], [3, 27, 46]] },
    { col: 0x00e5ff, pts: [[0, 33, 40], [7, 30, 44], [2, 28, 49], [-5, 26.8, 44]] },
    { col: 0xff6b2b, pts: [[3, 33, 45], [-6, 31, 50], [4, 28.5, 54], [7, 26.8, 49]] }
  ];
  for (const sl of slideSpecs) {
    const curve = new THREE.CatmullRomCurve3(sl.pts.map((p) => new THREE.Vector3(...p)));
    const sMat = new THREE.MeshStandardMaterial({
      color: sl.col,
      emissive: sl.col,
      emissiveIntensity: 0.55,
      roughness: 0.25
    });
    shipGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.85, 8, false), sMat));
  }

  // =========================================================================
  // 5. DAZZLING CRUISE SHIP NIGHT LIGHTING (璀璨邮轮全船夜景灯光!)
  // =========================================================================
  const goldStripMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xffc44d,
    emissiveIntensity: 2.2
  });
  const cyanStripMat = new THREE.MeshStandardMaterial({
    color: 0x80f2ff,
    emissive: 0x18d8ff,
    emissiveIntensity: 2.2
  });
  for (const sx of [-1, 1]) {
    // Upper & Lower Full-Length Glowing Deck Accent Strips
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 114), goldStripMat);
    s1.position.set(sx * 11.6, 25.8, 4);
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 116), cyanStripMat);
    s2.position.set(sx * 12.2, 9.65, 1);
    const s3 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 108), goldStripMat);
    s3.position.set(sx * 11.5, 17.6, 4);
    shipGroup.add(s1, s2, s3);
  }

  // Sparkling Masthead Festive Lights & Warm Glow PointLights illuminating the ship & Huangpu River!
  const shipGlow1 = new THREE.PointLight(0xffcf78, 38, 68, 1.35);
  shipGlow1.position.set(-14, 22, -10);
  const shipGlow2 = new THREE.PointLight(0x38e8ff, 34, 65, 1.35);
  shipGlow2.position.set(-14, 28, -36);
  const shipGlow3 = new THREE.PointLight(0xff78c8, 30, 58, 1.35);
  shipGlow3.position.set(-10, 32, 42);
  shipGroup.add(shipGlow1, shipGlow2, shipGlow3);

  // Subtle foaming waterfront mooring ripples around the giant hull
  const wakeMat = new THREE.MeshBasicMaterial({
    color: 0xdcf4ff,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide
  });
  const hullFoam = new THREE.Mesh(new THREE.PlaneGeometry(31, 152), wakeMat);
  hullFoam.rotation.x = -Math.PI / 2;
  hullFoam.position.set(0, 0.15, -4);
  shipGroup.add(hullFoam);

  // Register ship hull collider so speedboats glide cleanly around it!
  registerCollider(shipX, dockZ, 13.5, 74, 34, WATER_Y);

  // =========================================================================
  // 6. SHORE CRUISE BOARDING TERMINAL, DUAL GANGWAYS & ANIMATED PASSENGERS!
  //    (外滩国际邮轮登船处 + 双登船廊桥 + 22位拉杆箱游客上下船!)
  // =========================================================================
  const quayGroup = new THREE.Group();
  quayGroup.position.set(westBankX, GROUND_Y, dockZ);
  root.add(quayGroup);

  const quayMat = new THREE.MeshStandardMaterial({ color: 0x626874, roughness: 0.72 });
  const glassTunnelMat = new THREE.MeshStandardMaterial({
    color: 0x8be4ff,
    emissive: 0x1680b8,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.42,
    roughness: 0.14,
    metalness: 0.65,
    side: THREE.DoubleSide
  });

  // Expansive Concrete Boarding Quay Platform jutting slightly over the water edge!
  const quayDeck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.45, 76), quayMat);
  quayDeck.position.set(4, 0.15, 0);
  quayDeck.receiveShadow = true;
  quayGroup.add(quayDeck);

  // Ultra-Sleek Transparent All-Glass Cruise Boarding Pavilion (zero visual obstruction of the mega-ship!)
  const crystalGlassMat = new THREE.MeshStandardMaterial({
    color: 0xb8e4ff,
    transparent: true,
    opacity: 0.15,
    roughness: 0.08,
    metalness: 0.35,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const glassCanopyMat = new THREE.MeshStandardMaterial({
    color: 0xd8f0ff,
    transparent: true,
    opacity: 0.2,
    roughness: 0.1,
    metalness: 0.3,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const slimSteelMat = new THREE.MeshStandardMaterial({
    color: 0xc8d4e2,
    roughness: 0.32,
    metalness: 0.82
  });

  // Slender glass walls & floating transparent glass canopy supported by thin steel pillars
  const glassPavilion = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 26), crystalGlassMat);
  glassPavilion.position.set(-6.8, 2.0, 0);
  const glassRoof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 29), glassCanopyMat);
  glassRoof.position.set(-6.8, 4.05, 0);
  const roofFrame = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.18, 29.1), slimSteelMat);
  roofFrame.position.set(-6.8, 4.05, 0);
  roofFrame.scale.set(1, 0.55, 1);
  quayGroup.add(glassPavilion, glassRoof);

  // 6 Slender brushed-steel columns supporting the glass canopy
  for (const px of [-10.0, -3.6]) {
    for (const pz of [-12.5, 0, 12.5]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.9, 8), slimSteelMat);
      pillar.position.set(px, 2.05, pz);
      quayGroup.add(pillar);
    }
  }
  registerCollider(westBankX - 6.8, dockZ, 3.6, 13.5, 4.2, GROUND_Y);

  // Refined Slim Translucent Boarding Gate Sign (keeps ship hull & "LEGEND OF THE SEAS" fully visible!)
  const boardSignTex = createTerminalSignTexture('⚓ 海洋传奇号 · 邮轮登船处', 'LEGEND OF THE SEAS · BOARDING GATE');
  const boardSignMat = new THREE.MeshStandardMaterial({
    map: boardSignTex,
    emissiveMap: boardSignTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.62,
    transparent: true,
    opacity: 0.9
  });
  const boardSign = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.55, 11.2), boardSignMat);
  boardSign.position.set(-3.2, 4.85, 0);
  quayGroup.add(boardSign);

  // Twin Open-Air Transparent Glass-Railed Passenger Gangway Bridges linking Shore -> Ship Port Doors!
  // Gangway 1 (North, z = -11): BOARDING (上船通道!)
  // Gangway 2 (South, z = +11): DISEMBARKING (下船通道!)
  const gangLen = 18.5;
  const gangRise = 2.6;
  const gangAng = Math.atan2(gangRise, gangLen);
  for (const gz of [-11, 11]) {
    const gBridge = new THREE.Group();
    gBridge.position.set(5.5, 0.4, gz);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(gangLen, 0.22, 3.4), teakDeckMat);
    floor.position.set(gangLen * 0.5, gangRise * 0.5, 0);
    floor.rotation.z = gangAng;
    gBridge.add(floor);

    // Crystal-clear low glass balustrades on both sides (unobstructed view of passengers & ship!)
    for (const side of [-1.62, 1.62]) {
      const railGlass = new THREE.Mesh(new THREE.BoxGeometry(gangLen, 1.15, 0.08), glassCanopyMat);
      railGlass.position.set(gangLen * 0.5, gangRise * 0.5 + 0.68, side);
      railGlass.rotation.z = gangAng;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(gangLen, 0.07, 0.09), slimSteelMat);
      topRail.position.set(gangLen * 0.5, gangRise * 0.5 + 1.28, side);
      topRail.rotation.z = gangAng;
      gBridge.add(railGlass, topRail);
    }
    quayGroup.add(gBridge);
  }

  // Soft Warm Boarding Quay Light
  const quayLight = new THREE.PointLight(0xffdfa0, 8, 28, 1.45);
  quayLight.position.set(2, 5.2, 0);
  quayGroup.add(quayLight);

  // 22 Animated Tourists Continuously Boarding (上船) & Disembarking (下船) with Rolling Suitcases!
  const touristColors = [0xff4d88, 0x38bdf8, 0xfacc15, 0x34d399, 0xa855f7, 0xf97316, 0xf8fafc, 0xef4444];
  const touristSkins = [0xf2c9a5, 0xe0ae86, 0xc68b59, 0xf6d5b8, 0xd49c70];
  const passengers = [];

  for (let i = 0; i < 22; i++) {
    const isBoarding = i % 2 === 0; // 11 boarding up North gangway, 11 disembarking down South gangway!
    const fig = createCruiseTourist(
      touristColors[i % touristColors.length],
      i % 3 === 0 ? 0x1e293b : 0x334155,
      touristSkins[i % touristSkins.length],
      i % 3 !== 2 // ~2/3 pulling colorful rolling suitcases!
    );
    quayGroup.add(fig.group);
    passengers.push({
      fig,
      isBoarding,
      t: (i / 22),
      speed: 0.042 + (i % 4) * 0.006,
      laneOff: ((i % 3) - 1) * 0.65,
      phase: i * 1.15
    });
  }

  scene.add(root);

  return {
    group: root,
    update(dt, time, nightFactor, playerPos = null) {
      // Gentle majestic ocean swell bob & subtle pitch on the moored mega-ship!
      shipGroup.position.y = WATER_Y + Math.sin(time * 0.75) * 0.14;
      shipGroup.rotation.z = Math.sin(time * 0.55) * 0.004;

      const distToShip = playerPos ? Math.hypot(playerPos.x - shipX, playerPos.z - dockZ) : 0;
      const nearShipLights = distToShip < 240;
      shipGlow1.visible = nearShipLights;
      shipGlow2.visible = nearShipLights;
      shipGlow3.visible = nearShipLights;
      quayLight.visible = nearShipLights;

      // Refined, crisp maritime night illumination (no blinding bloom glare so cabins, lifeboats & hull details shine!)
      cabinMat.emissiveIntensity = THREE.MathUtils.lerp(0.12, 0.52, nightFactor);
      aquaDomeMat.emissiveIntensity = THREE.MathUtils.lerp(0.14, 0.44, nightFactor);
      goldStripMat.emissiveIntensity = THREE.MathUtils.lerp(0.22, 0.68, nightFactor);
      cyanStripMat.emissiveIntensity = THREE.MathUtils.lerp(0.22, 0.65, nightFactor);
      poolGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.22, 0.56, nightFactor);
      if (nearShipLights) {
        shipGlow1.intensity = THREE.MathUtils.lerp(2, 10, nightFactor);
        shipGlow2.intensity = THREE.MathUtils.lerp(2, 9, nightFactor);
        shipGlow3.intensity = THREE.MathUtils.lerp(2, 8, nightFactor);
        quayLight.intensity = THREE.MathUtils.lerp(1.5, 7, nightFactor);
      }

      const showPassengers = distToShip <= 260;
      for (let i = 0; i < passengers.length; i++) {
        passengers[i].fig.group.visible = showPassengers;
      }
      if (!showPassengers) return;

      // Animate 22 tourists continuously boarding up North gangway & disembarking down South gangway!
      for (const p of passengers) {
        p.t = (p.t + dt * p.speed) % 1;
        let px = 0;
        let py = 0.38;
        let pz = 0;
        let yaw = 0;

        if (p.isBoarding) {
          // BOARDING PATH: Stroll from Bund Promenade (-2, -32) -> North Gangway Entrance (5.5, -11) -> Climb Up Gangway into Ship (23.5, -11)!
          if (p.t < 0.45) {
            const u = p.t / 0.45;
            px = THREE.MathUtils.lerp(-1.5 + p.laneOff, 5.2, u);
            pz = THREE.MathUtils.lerp(-32, -11 + p.laneOff, u);
            py = 0.38;
            yaw = Math.atan2(6.7, 21);
          } else {
            const u = (p.t - 0.45) / 0.55;
            px = THREE.MathUtils.lerp(5.2, 23.2, u);
            pz = -11 + p.laneOff;
            py = 0.45 + u * gangRise;
            yaw = Math.PI * 0.5; // Facing East into ship!
          }
        } else {
          // DISEMBARKING PATH: Walk down South Gangway from Ship (23.2, +11) -> Quay (5.2, +11) -> Bund Promenade (-1.5, +33)!
          if (p.t < 0.55) {
            const u = p.t / 0.55;
            px = THREE.MathUtils.lerp(23.2, 5.2, u);
            pz = 11 + p.laneOff;
            py = 0.45 + (1 - u) * gangRise;
            yaw = -Math.PI * 0.5; // Facing West onto Bund!
          } else {
            const u = (p.t - 0.55) / 0.45;
            px = THREE.MathUtils.lerp(5.2, -1.5 + p.laneOff, u);
            pz = THREE.MathUtils.lerp(11 + p.laneOff, 33, u);
            py = 0.38;
            yaw = Math.atan2(-6.7, 22);
          }
        }

        const stride = Math.sin(time * 7.8 + p.phase) * 0.48;
        p.fig.group.position.set(px, py + Math.abs(Math.cos(time * 7.8 + p.phase)) * 0.04, pz);
        p.fig.group.rotation.y = yaw;
        p.fig.leftLeg.rotation.x = stride;
        p.fig.rightLeg.rotation.x = -stride;
        p.fig.leftArm.rotation.x = -stride * 0.7;
        p.fig.rightArm.rotation.x = stride * 0.35;
      }
    }
  };
}
