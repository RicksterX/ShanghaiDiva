import * as THREE from 'three';
import { GROUND_Y, SHANGHAI_TOWER, SHANGHAI_TOWER_ELEVATOR, registerCollider } from './config.js';
import { createRealisticHuman } from './humanFactory.js';

function createTowerSignTex(title, sub = '', bg = '#151210', fg = '#fff7e6', accent = '#e0b366') {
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
  ctx.font = 'bold 48px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, sub ? 60 : 80);
  if (sub) {
    ctx.fillStyle = accent;
    ctx.font = '600 24px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(sub, 256, 116);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Perforated brushed-champagne acoustic metal ceiling texture matching Photo 2 (118F Top of Shanghai!)
function createPerforatedCeilingTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#b7a994';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle panel seams
  ctx.strokeStyle = 'rgba(70, 60, 48, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();
  // Acoustic perforations + scattered recessed starry downlights
  for (let y = 10; y < 256; y += 14) {
    for (let x = 10; x < 256; x += 14) {
      const isLight = (x * 7 + y * 13) % 41 === 0;
      ctx.fillStyle = isLight ? '#fff8df' : 'rgba(35, 30, 26, 0.55)';
      ctx.beginPath();
      ctx.arc(x, y, isLight ? 4.2 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildShanghaiTowerExperience(scene) {
  const { cx, cz, lobby, obs118 } = SHANGHAI_TOWER;
  const root = new THREE.Group();
  root.position.set(cx, 0, cz);

  // Shared luxury architectural materials
  const champagneGoldMat = new THREE.MeshStandardMaterial({ color: 0xc9a878, roughness: 0.32, metalness: 0.62 });
  const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d5, roughness: 0.62, metalness: 0.08 });
  const aluminumMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.84 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.38, metalness: 0.72 });
  const whiteMarbleMat = new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.22, metalness: 0.12 });
  const obsFloorMat = new THREE.MeshStandardMaterial({ color: 0x1b202b, roughness: 0.14, metalness: 0.38 });
  const oakWoodMat = new THREE.MeshStandardMaterial({ color: 0xc89650, roughness: 0.58 });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffebb8,
    emissive: 0xffcb74,
    emissiveIntensity: 0.95,
    roughness: 0.25
  });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0xd4efff,
    transparent: true,
    opacity: 0.2,
    roughness: 0.08,
    metalness: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const greenGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8cc8c4,
    transparent: true,
    opacity: 0.32,
    roughness: 0.12,
    metalness: 0.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // =========================================================================
  // 1. AUTHENTIC SHANGHAI TOWER SCULPTURAL PODIUM + CANTILEVERED SKY GARDEN + VIP DROP-OFF!
  //    Reference-matched to Photo 1: Curved champagne-gold ribbon shell + white stone facade + green glass wing!
  // =========================================================================
  const lbGroup = new THREE.Group();
  lbGroup.position.set(lobby.cx - cx, GROUND_Y, lobby.cz - cz);
  root.add(lbGroup);

  const lHW = lobby.halfW; // 23m (46m wide walkable interior)
  const lHD = lobby.halfD; // 15m (30m deep walkable interior)
  const lH = lobby.height; // 14.0m soaring high-ceiling welcome lobby!

  function addLobbyWall(lx, ly, lz, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(lx, ly + h * 0.5, lz);
    lbGroup.add(m);
    if (collide) {
      registerCollider(lobby.cx + lx, lobby.cz + lz, w * 0.5, d * 0.5, h, GROUND_Y + ly);
    }
    return m;
  }

  // Sculptural Champagne-Gold Curved Ribbon Shell Roof wrapping the entire Podium (matches Photo 1!)
  const podiumRoof = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 + 12, 1.4, lHD * 2 + 2.0), champagneGoldMat);
  podiumRoof.position.set(4.0, lH + 0.7, 0);
  const goldCurveW = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, lHD * 2 + 1.8, 18, 1, false, 0, Math.PI), champagneGoldMat);
  goldCurveW.rotation.x = Math.PI * 0.5;
  goldCurveW.rotation.z = Math.PI * 0.5;
  goldCurveW.position.set(-lHW - 1.2, lH * 0.52, 0);
  const goldRibbonS = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 + 10, 2.2, 0.75), champagneGoldMat);
  goldRibbonS.position.set(3.5, lH - 0.5, lHD + 0.35);
  lbGroup.add(podiumRoof, goldCurveW, goldRibbonS);

  // Iconic East Cantilevered Glass-Walled Sky Garden Wing (matches right side of Photo 1!)
  const gardenWingFloor = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.7, 22.0), champagneGoldMat);
  gardenWingFloor.position.set(lHW + 8.0, 6.2, -2.0);
  const gardenLawn = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 0.3, 19.5),
    new THREE.MeshStandardMaterial({ color: 0x42823d, roughness: 0.9 })
  );
  gardenLawn.position.set(lHW + 8.0, 6.7, -2.0);
  const gardenGlassE = new THREE.Mesh(new THREE.BoxGeometry(0.18, 7.5, 22.0), greenGlassMat);
  gardenGlassE.position.set(lHW + 15.9, 10.2, -2.0);
  const gardenGlassS = new THREE.Mesh(new THREE.BoxGeometry(16.0, 7.5, 0.18), greenGlassMat);
  gardenGlassS.position.set(lHW + 8.0, 10.2, 8.9);
  lbGroup.add(gardenWingFloor, gardenLawn, gardenGlassE, gardenGlassS);
  // Lush trees inside the cantilevered glass sky-garden!
  const treeLeafMat = new THREE.MeshStandardMaterial({ color: 0x346e38, roughness: 0.8 });
  const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4330, roughness: 0.9 });
  for (const [gx, gz] of [[lHW + 5, -6], [lHW + 10, -2], [lHW + 6, 3], [lHW + 12, 4]]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 6), treeTrunkMat);
    tr.position.set(gx, 7.9, gz);
    const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 1), treeLeafMat);
    cr.position.set(gx, 9.4, gz);
    lbGroup.add(tr, cr);
  }

  // Polished White-Marble Floor & Soaring 14m Welcome Lobby Enclosure
  const lobbyFloor = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2, 0.24, lHD * 2), whiteMarbleMat);
  lobbyFloor.position.y = 0.06;
  lobbyFloor.receiveShadow = true;
  lbGroup.add(lobbyFloor);

  // North, West & East Perimeter Walls (limestone exterior + warm marble interior, open 4.4m Elevator Portal on North!)
  addLobbyWall(-12.6, 0, -lHD, 20.8, lH, 0.45, limestoneMat, true);
  addLobbyWall(12.6, 0, -lHD, 20.8, lH, 0.45, limestoneMat, true);
  addLobbyWall(0, 3.6, -lHD, 4.8, lH - 3.6, 0.45, limestoneMat, false);
  addLobbyWall(-lHW, 0, 0, 0.45, lH, lHD * 2, limestoneMat, true);
  addLobbyWall(lHW, 0, 0, 0.45, lH, lHD * 2, greenGlassMat, true);

  // South Main Entrance Glass Curtain Wall (Wide 6.4m Walk-In Automatic Doorway at lx in [-3.2..+3.2]!)
  addLobbyWall(-13.1, 0, lHD, 19.8, lH, 0.24, clearGlassMat, true);
  addLobbyWall(13.1, 0, lHD, 19.8, lH, 0.24, clearGlassMat, true);
  addLobbyWall(0, 4.6, lHD, 6.6, lH - 4.6, 0.24, clearGlassMat, false);
  for (let mx = -lHW; mx <= lHW; mx += 4.6) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.18, lH, 0.28), aluminumMat);
    mull.position.set(mx, lH * 0.5, lHD);
    lbGroup.add(mull);
  }

  // Twin Automatic Sliding Glass Entrance Doors at South Portal!
  const stDoorL = new THREE.Group();
  stDoorL.position.set(-1.6, 0, lHD + 0.05);
  const stDoorR = new THREE.Group();
  stDoorR.position.set(1.6, 0, lHD + 0.05);
  for (const dg of [stDoorL, stDoorR]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(3.15, 4.55, 0.08), clearGlassMat);
    pane.position.y = 2.3;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 0.12), champagneGoldMat);
    bar.position.y = 1.4;
    dg.add(pane, bar);
    lbGroup.add(dg);
  }
  let stDoorOpen = 0;

  // --- VIP ARRIVAL DROP-OFF PLAZA & GLASS PORTE-COCHÈRE CANOPY (South of Lobby: lz in [+15..+34]) ---
  const dropApron = new THREE.Mesh(
    new THREE.BoxGeometry(48, 0.14, 18),
    new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.78 })
  );
  dropApron.position.set(0, 0.07, lHD + 9.0);
  const glassCanopy = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.24, 7.6), clearGlassMat);
  glassCanopy.position.set(0, 5.2, lHD + 3.8);
  const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.32, 0.45), champagneGoldMat);
  canopyFrame.position.set(0, 5.2, lHD + 7.6);
  for (const px of [-7.8, 7.8]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 5.1, 10), aluminumMat);
    post.position.set(px, 2.55, lHD + 7.4);
    lbGroup.add(post);
  }
  const dropSign = new THREE.Mesh(
    new THREE.PlaneGeometry(11.6, 2.5),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('上海中心大厦 · SHANGHAI TOWER', 'VIP 上下车点 · 上海之巅观光厅入口') })
  );
  dropSign.position.set(0, 6.9, lHD + 7.65);
  // Crisp gold drop-off lane stripes on the ground
  const dropBayStripe = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.04, 0.18), warmGlowMat);
  dropBayStripe.position.set(0, 0.16, lHD + 11.2);
  lbGroup.add(dropApron, glassCanopy, canopyFrame, dropSign, dropBayStripe);

  // --- SOARING 14m WELCOME LOBBY INTERIOR ---
  // Sculptural Curved Reception & Observatory Ticketing Desk (West-Center)
  addLobbyWall(-9.5, 0, -4.5, 7.2, 1.12, 1.45, whiteMarbleMat, true);
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.14, 1.5), champagneGoldMat);
  deskTrim.position.set(-9.5, 1.16, -4.5);
  const receptionSign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.6, 1.8),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('上海之巅观光厅 · 登塔大堂', 'TOP OF SHANGHAI · 118F (546m)') })
  );
  receptionSign.position.set(-9.5, 4.4, -lHD + 0.35);
  lbGroup.add(deskTrim, receptionSign);

  // 1F Express Observatory Elevator Portal (North Center: lx = 0, lz = -lHD, world x = 470, z = 240.0!)
  const elev1FSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.45),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('🛗 超高速观光电梯 · 18m/s', '直达 118F 上海之巅观光厅 (546m)', '#121620', '#ffffff', '#ffd166') })
  );
  elev1FSign.position.set(0, 4.65, -lHD + 0.35);
  const elevCab1F = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 4.2), darkSteelMat);
  elevCab1F.position.set(0, 1.8, -lHD - 2.1);
  const elevArch1F = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 0.35), warmGlowMat);
  elevArch1F.position.set(0, 3.65, -lHD + 0.15);
  lbGroup.add(elev1FSign, elevCab1F, elevArch1F);

  // Soaring Golden Sculptural Lobby Chandelier + Waiting Sofas + Concierge & Tourists!
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2 - i * 1.1, 0.1, 8, 36), i % 2 === 0 ? champagneGoldMat : warmGlowMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(0, 10.5 - i * 1.35, 1.5);
    lbGroup.add(ring);
  }
  const lobbyLight = new THREE.PointLight(0xffe6c0, 22, 42, 1.3);
  lobbyLight.position.set(0, 10.0, 0);
  lbGroup.add(lobbyLight);

  // Plush Lobby Waiting Sofas (East Wing)
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0xd8cbb8, roughness: 0.82 });
  for (const sz of [-4.5, 4.5]) {
    const sf = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 1.15), sofaMat);
    sf.position.set(12.5, 0.38, sz);
    const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.42, 16), whiteMarbleMat);
    tbl.position.set(12.5, 0.22, sz + 1.8);
    lbGroup.add(sf, tbl);
  }
  // Welcoming Concierge & Guests in 1F Lobby
  const concierge1 = createRealisticHuman({ isFemale: true, topColor: 0x262228, bottomColor: 0x1a181e, accentColor: 0xe0b366, outfit: 'uniform', variant: 0 });
  concierge1.group.position.set(-9.5, 0.14, -6.0);
  const guest1 = createRealisticHuman({ isFemale: false, topColor: 0x3b4d6b, bottomColor: 0x222530, outfit: 'casual', variant: 1 });
  guest1.group.position.set(5.5, 0.14, 3.5);
  guest1.group.rotation.y = -0.6;
  const guest2 = createRealisticHuman({ isFemale: true, topColor: 0xd96b78, bottomColor: 0xf0ece4, outfit: 'casual', variant: 2 });
  guest2.group.position.set(6.8, 0.14, 4.2);
  guest2.group.rotation.y = -1.2;
  lbGroup.add(concierge1.group, guest1.group, guest2.group);

  // =========================================================================
  // 2. 118F "TOP OF SHANGHAI" 360° OBSERVATORY (上海之巅观光厅 · 546m, world y = 333.0m!)
  //    Reference-matched to Photo 2: Glossy dark slate floor, perforated acoustic ceiling,
  //    sloped 360° glass mullions, stainless handrail, binoculars w/ wooden step-stools & interactive kiosks!
  // =========================================================================
  const obsGroup = new THREE.Group();
  obsGroup.position.set(0, GROUND_Y + obs118.y, 0);
  obsGroup.visible = false; // Rendered cleanly when player ascends to 118F!
  root.add(obsGroup);

  const outerR = obs118.outerR; // 19.2m
  const innerR = obs118.innerR; // 8.2m
  const obsH = obs118.height;   // 5.4m

  // Glossy Dark Obsidian-Slate 360° Circular Floor (matches Photo 2!)
  const obsFloor = new THREE.Mesh(new THREE.CylinderGeometry(outerR, outerR, 0.32, 48), obsFloorMat);
  obsFloor.position.y = -0.16;
  obsGroup.add(obsFloor);

  // Perforated Brushed-Champagne Acoustic Ceiling w/ Recessed Starry Downlights (matches Photo 2!)
  const obsCeilMat = new THREE.MeshStandardMaterial({
    map: createPerforatedCeilingTex(),
    roughness: 0.42,
    metalness: 0.45,
    emissive: new THREE.Color(0xfff1d6),
    emissiveIntensity: 0.16
  });
  const obsCeil = new THREE.Mesh(new THREE.CylinderGeometry(outerR + 0.3, outerR + 0.3, 0.3, 48), obsCeilMat);
  obsCeil.position.y = obsH + 0.15;
  obsGroup.add(obsCeil);

  // Central Brushed-Bronze Elevator Core Cylinder (r = 8.2m) + 118F Express Elevator Return Portal on South (+Z)!
  const coreCyl = new THREE.Mesh(new THREE.CylinderGeometry(innerR, innerR, obsH, 32), darkSteelMat);
  coreCyl.position.y = obsH * 0.5;
  obsGroup.add(coreCyl);
  registerCollider(cx, cz, innerR - 0.8, innerR - 0.8, obsH, GROUND_Y + obs118.y);

  // Glowing 118F Elevator Landing Portal on South face of central core (x = 470, z = 212 + 9.2 = 221.2!)
  const obsElevFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 0.45), champagneGoldMat);
  obsElevFrame.position.set(0, 1.6, innerR + 0.1);
  const obsElevDoor = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.85, 0.5), aluminumMat);
  obsElevDoor.position.set(0, 1.45, innerR + 0.12);
  const obsElevSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 1.15),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('🛗 118F · 上海之巅 546m', '步入电梯返回 1F 迎宾大堂', '#121620', '#ffffff', '#ffd166') })
  );
  obsElevSign.position.set(0, 3.9, innerR + 0.32);
  obsGroup.add(obsElevFrame, obsElevDoor, obsElevSign);

  // Iconic "546m · TOP OF SHANGHAI · 上海之巅" Photo-Op Wall on North face of central core
  const topSign = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 1.5),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('546m · 上海之巅观光厅', 'TOP OF SHANGHAI OBSERVATORY · 118F') })
  );
  topSign.position.set(0, 2.6, -innerR - 0.25);
  topSign.rotation.y = Math.PI;
  obsGroup.add(topSign);

  // 360° Sloped Floor-to-Ceiling Glass Curtain Wall + 48 Brushed-Aluminum Vertical Mullions + Waist Handrail (matches Photo 2!)
  const obsGlassRing = new THREE.Mesh(
    new THREE.CylinderGeometry(outerR + 0.45, outerR - 0.2, obsH, 48, 1, true),
    clearGlassMat
  );
  obsGlassRing.position.y = obsH * 0.5;
  const obsSill = new THREE.Mesh(new THREE.TorusGeometry(outerR - 0.35, 0.24, 8, 48), aluminumMat);
  obsSill.rotation.x = Math.PI * 0.5;
  obsSill.position.y = 0.16;
  const obsHandrail = new THREE.Mesh(new THREE.TorusGeometry(outerR - 0.55, 0.045, 8, 48), aluminumMat);
  obsHandrail.rotation.x = Math.PI * 0.5;
  obsHandrail.position.y = 1.08;
  obsGroup.add(obsGlassRing, obsSill, obsHandrail);

  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.16, obsH + 0.1, 0.28), aluminumMat);
    mull.position.set(Math.cos(a) * (outerR - 0.05), obsH * 0.5, Math.sin(a) * (outerR - 0.05));
    mull.rotation.y = -a;
    mull.rotation.z = -0.07; // Subtle outward slope matching real Shanghai Tower 118F facade!
    obsGroup.add(mull);
  }

  // 12 Stainless-Steel Sightseeing Binoculars w/ Curved Wooden Step-Stools (exact signature detail from Photo 2!)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.14;
    const rPos = outerR - 1.35;
    const bg = new THREE.Group();
    bg.position.set(Math.cos(a) * rPos, 0, Math.sin(a) * rPos);
    bg.rotation.y = -a + Math.PI * 0.5;

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.32, 10), aluminumMat);
    stand.position.y = 0.66;
    const scopeL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.42, 10), aluminumMat);
    scopeL.rotation.x = Math.PI * 0.5;
    scopeL.position.set(-0.07, 1.38, 0.06);
    const scopeR = scopeL.clone();
    scopeR.position.x = 0.07;
    // Curved warm-oak wooden step-stool right in front of the binoculars (just like Photo 2!)
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.24, 14), oakWoodMat);
    stool.scale.set(1.25, 1, 0.85);
    stool.position.set(0, 0.12, -0.42);
    bg.add(stand, scopeL, scopeR, stool);
    obsGroup.add(bg);
  }

  // 8 Angled Dark Interactive Skyline Touchscreen Kiosks (exact detail from Photo 2!)
  const kioskScreenMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.45, roughness: 0.18 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    const rPos = outerR - 2.3;
    const kg = new THREE.Group();
    kg.position.set(Math.cos(a) * rPos, 0, Math.sin(a) * rPos);
    kg.rotation.y = -a + Math.PI * 0.5;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.88, 8), darkSteelMat);
    ped.position.y = 0.44;
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.72), darkSteelMat);
    desk.position.set(0, 0.94, 0);
    desk.rotation.x = 0.42;
    const scr = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.58), kioskScreenMat);
    scr.position.set(0, 0.97, 0);
    scr.rotation.x = 0.42;
    kg.add(ped, desk, scr);
    obsGroup.add(kg);
  }

  // Sightseeing Tourists admiring the 360° 546m Shanghai Skyline!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.22;
    const rPos = outerR - 2.6;
    const tourist = createRealisticHuman({
      isFemale: i % 2 === 1,
      topColor: [0x2b4c7e, 0xd96b78, 0xf2e8dc, 0x2c6e58][i % 4],
      bottomColor: 0x1e2028,
      outfit: 'casual',
      variant: i
    });
    tourist.group.position.set(Math.cos(a) * rPos, 0.02, Math.sin(a) * rPos);
    tourist.group.rotation.y = -a + Math.PI * 0.5; // Facing out the 360° glass windows!
    obsGroup.add(tourist.group);
  }

  // Bright Crisp Gallery Lighting around 118F Ring
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pl = new THREE.PointLight(0xfff4e0, 18, 28, 1.2);
    pl.position.set(Math.cos(a) * 13.5, 4.4, Math.sin(a) * 13.5);
    obsGroup.add(pl);
  }

  scene.add(root);

  return {
    group: root,
    goToFloor(floorIdx) {
      const clamped = Math.max(0, Math.min(1, floorIdx));
      SHANGHAI_TOWER_ELEVATOR.targetFloor = clamped;
      SHANGHAI_TOWER_ELEVATOR.currentFloor = clamped;
      return SHANGHAI_TOWER_ELEVATOR.portals[clamped];
    },
    getElevatorState() {
      return {
        currentFloor: SHANGHAI_TOWER_ELEVATOR.currentFloor,
        targetFloor: SHANGHAI_TOWER_ELEVATOR.targetFloor,
        moving: false
      };
    },
    update(dt, elapsed, nightFactor, playerPos = null) {
      // Automatic sliding glass doors at 1F Podium South Entrance!
      const distDoor = playerPos
        ? Math.hypot(playerPos.x - lobby.cx, playerPos.z - (lobby.cz + lHD))
        : 999;
      const targetOpen = distDoor < 7.5 && (!playerPos || playerPos.y < GROUND_Y + 4.5) ? 1 : 0;
      stDoorOpen = THREE.MathUtils.lerp(stDoorOpen, targetOpen, Math.min(1, dt * 6.5));
      stDoorL.position.x = -1.6 - stDoorOpen * 2.4;
      stDoorR.position.x = 1.6 + stDoorOpen * 2.4;

      // Render 118F Top of Shanghai Observatory whenever player is up near 118F!
      const in118 =
        Boolean(playerPos) &&
        playerPos.y > GROUND_Y + obs118.y - 18 &&
        Math.hypot(playerPos.x - cx, playerPos.z - cz) < 42;
      obsGroup.visible = in118;
    }
  };
}
