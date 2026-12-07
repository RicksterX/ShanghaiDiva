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
    color: 0xdcf4ff,
    transparent: true,
    opacity: 0.12,
    roughness: 0.06,
    metalness: 0.32,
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
  goldCurveW.rotation.z = -Math.PI * 0.5; // Bulges cleanly OUTWARD (-X) on exterior West facade, zero intrusion inside lobby!
  goldCurveW.position.set(-lHW - 0.35, lH * 0.52, 0);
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

  // Polished Bookmatched Veined-Marble & Champagne-Bronze Inlay Floor Texture for 1F Grand Lobby!
  function createLobbyMarbleFloorTex() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ece5da';
    ctx.fillRect(0, 0, 512, 512);
    // Large-format marble tiles with subtle warm-taupe veining
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        ctx.fillStyle = (x + y) % 256 === 0 ? '#efe9df' : '#e5ddd0';
        ctx.fillRect(x + 2, y + 2, 124, 124);
        ctx.strokeStyle = 'rgba(130, 108, 82, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + 12, y + 20);
        ctx.bezierCurveTo(x + 52, y + 48, x + 76, y + 92, x + 116, y + 112);
        ctx.stroke();
      }
    }
    // Thin champagne-gold geometric tile trim lines
    ctx.strokeStyle = 'rgba(186, 148, 88, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 6);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const lobbyFloorMat = new THREE.MeshStandardMaterial({
    map: createLobbyMarbleFloorTex(),
    roughness: 0.16,
    metalness: 0.18
  });
  const lobbyFloor = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2, 0.24, lHD * 2), lobbyFloorMat);
  lobbyFloor.position.y = 0.06;
  lobbyFloor.receiveShadow = true;
  lbGroup.add(lobbyFloor);

  // Grand Bronze-Inlaid Marble Carpet Runner leading straight from Monumental Entrance to Express Elevator!
  const runnerMat = new THREE.MeshStandardMaterial({ color: 0x3b332c, roughness: 0.22, metalness: 0.24 });
  const lobbyRunner = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.03, lHD * 2 - 4.0), runnerMat);
  lobbyRunner.position.set(0, 0.19, 1.0);
  for (const rx of [-3.15, 3.15]) {
    const rTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, lHD * 2 - 4.0), champagneGoldMat);
    rTrim.position.set(rx, 0.195, 1.0);
    lbGroup.add(rTrim);
  }
  lbGroup.add(lobbyRunner);

  // North, West & East Perimeter Walls (solid sealed marble North wall — ZERO exterior tower facade visible inside lobby!)
  addLobbyWall(0, 0, -lHD, lHW * 2, lH, 0.55, limestoneMat, true);
  addLobbyWall(-lHW, 0, 0, 0.45, lH, lHD * 2, limestoneMat, true);
  addLobbyWall(lHW, 0, 0, 0.45, lH, lHD * 2, greenGlassMat, true);

  // Monumental Grand South Entrance Curtain Wall (12.0m-wide x 7.4m-tall Supertall Skyscraper Main Portal at lx in [-6.0..+6.0]!)
  addLobbyWall(-15.0, 0, lHD, 18.0, lH, 0.28, clearGlassMat, true);
  addLobbyWall(15.0, 0, lHD, 18.0, lH, 0.28, clearGlassMat, true);
  addLobbyWall(0, 7.4, lHD, 12.2, lH - 7.4, 0.28, clearGlassMat, false);
  for (let mx = -lHW; mx <= lHW; mx += 6.0) {
    if (Math.abs(mx) < 5.9) continue; // Keep monumental entrance doorway 100% clear!
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.24, lH, 0.34), aluminumMat);
    mull.position.set(mx, lH * 0.5, lHD);
    lbGroup.add(mull);
  }
  // Flanking Sculpted Champagne-Gold Monumental Entrance Piers + Glowing Arch Transom!
  for (const px of [-6.35, 6.35]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(1.15, 8.2, 1.35), champagneGoldMat);
    pier.position.set(px, 4.1, lHD + 0.35);
    lbGroup.add(pier);
  }
  const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.55, 1.25), champagneGoldMat);
  portalHeader.position.set(0, 7.65, lHD + 0.3);
  const portalGlow = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.14, 0.3), warmGlowMat);
  portalGlow.position.set(0, 7.36, lHD + 0.45);
  lbGroup.add(portalHeader, portalGlow);

  // Monumental Twin Automatic Sliding Glass Entrance Doors (each 5.8m wide x 7.2m tall!)
  const stDoorL = new THREE.Group();
  stDoorL.position.set(-2.95, 0, lHD + 0.08);
  const stDoorR = new THREE.Group();
  stDoorR.position.set(2.95, 0, lHD + 0.08);
  for (const dg of [stDoorL, stDoorR]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(5.8, 7.2, 0.1), clearGlassMat);
    pane.position.y = 3.6;
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.16, 0.16), champagneGoldMat);
    frameTop.position.y = 7.18;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5.75, 0.14, 0.18), champagneGoldMat);
    bar.position.y = 1.65;
    dg.add(pane, frameTop, bar);
    lbGroup.add(dg);
  }
  let stDoorOpen = 0;

  // --- GRAND VIP ARRIVAL DROP-OFF PLAZA & SOARING 22m GLASS PORTE-COCHÈRE CANOPY ---
  const dropApron = new THREE.Mesh(
    new THREE.BoxGeometry(52, 0.14, 20),
    new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.78 })
  );
  dropApron.position.set(0, 0.07, lHD + 10.0);
  const glassCanopy = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.28, 9.6), clearGlassMat);
  glassCanopy.position.set(0, 7.6, lHD + 4.8);
  const canopyFrame = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.42, 0.55), champagneGoldMat);
  canopyFrame.position.set(0, 7.6, lHD + 9.6);
  for (const px of [-10.4, 10.4]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 7.5, 12), aluminumMat);
    post.position.set(px, 3.75, lHD + 9.2);
    lbGroup.add(post);
  }
  const dropSign = new THREE.Mesh(
    new THREE.PlaneGeometry(14.5, 2.8),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('上海中心大厦 · SHANGHAI TOWER', 'VIP 上下车点 · 118F 上海之巅观光厅入口') })
  );
  dropSign.position.set(0, 9.45, lHD + 9.68);
  // Crisp gold drop-off lane stripes on the ground
  const dropBayStripe = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.04, 0.2), warmGlowMat);
  dropBayStripe.position.set(0, 0.16, lHD + 13.0);
  lbGroup.add(dropApron, glassCanopy, canopyFrame, dropSign, dropBayStripe);

  // --- SOARING 14m SUPERTALL GRAND WELCOME LOBBY INTERIOR ---
  const darkMarbleMat = new THREE.MeshStandardMaterial({ color: 0x222022, roughness: 0.14, metalness: 0.3 });
  const onyxGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd690,
    emissive: 0xe69f3c,
    emissiveIntensity: 0.85,
    roughness: 0.2
  });

  // 1) Coffered Architectural Ceiling Beams & Recessed Champagne-Gold Light Coves (14m overhead!)
  for (let cz = -12; cz <= 12; cz += 6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 - 1.0, 0.45, 0.65), limestoneMat);
    beam.position.set(0, lH - 0.25, cz);
    const cove = new THREE.Mesh(new THREE.BoxGeometry(lHW * 2 - 3.0, 0.08, 0.14), warmGlowMat);
    cove.position.set(0, lH - 0.5, cz);
    lbGroup.add(beam, cove);
  }

  // 2) 8 Monumental 14m-Tall Fluted Marble & Champagne-Gold Colonnade Columns flanking the Grand Hall!
  for (const colX of [-15.5, 15.5]) {
    for (const colZ of [-11.0, -3.5, 4.0, 11.5]) {
      const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.9, 16), darkMarbleMat);
      cBase.position.set(colX, 0.5, colZ);
      const cShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, lH - 1.2, 16), whiteMarbleMat);
      cShaft.position.set(colX, lH * 0.5, colZ);
      const cGoldRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.06, 8, 20), champagneGoldMat);
      cGoldRing1.rotation.x = Math.PI * 0.5;
      cGoldRing1.position.set(colX, 1.05, colZ);
      const cGlowRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.045, 8, 20), warmGlowMat);
      cGlowRing.rotation.x = Math.PI * 0.5;
      cGlowRing.position.set(colX, lH - 0.85, colZ);
      lbGroup.add(cBase, cShaft, cGoldRing1, cGlowRing);
      registerCollider(lobby.cx + colX, lobby.cz + colZ, 0.95, 0.95, lH, GROUND_Y);
    }
  }

  // 3) Luxury West VIP Concierge & Ticketing Pavilion (Backlit Fluted Gold Screen + Black Marble & Onyx Desk!)
  const westBackdrop = new THREE.Mesh(new THREE.BoxGeometry(10.8, 7.6, 0.22), darkMarbleMat);
  westBackdrop.position.set(-12.2, 3.85, -lHD + 0.42);
  lbGroup.add(westBackdrop);
  for (let r = -5; r <= 5; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 7.2, 0.28), r % 2 === 0 ? champagneGoldMat : warmGlowMat);
    rib.position.set(-12.2 + r * 0.95, 3.85, -lHD + 0.48);
    lbGroup.add(rib);
  }
  addLobbyWall(-12.2, 0, -5.2, 8.2, 1.15, 1.5, darkMarbleMat, true);
  const deskOnyx = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.72, 0.14), onyxGlowMat);
  deskOnyx.position.set(-12.2, 0.65, -4.42);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.14, 1.75), whiteMarbleMat);
  deskTop.position.set(-12.2, 1.2, -5.2);
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(8.65, 0.05, 1.78), champagneGoldMat);
  deskTrim.position.set(-12.2, 1.12, -5.2);
  // Twin brass concierge table lamps
  for (const lxL of [-15.2, -9.2]) {
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.48, 8), champagneGoldMat);
    lampStem.position.set(lxL, 1.5, -5.0);
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.2, 12), warmGlowMat);
    lampShade.position.set(lxL, 1.78, -5.0);
    lbGroup.add(lampStem, lampShade);
  }
  const receptionSign = new THREE.Mesh(
    new THREE.PlaneGeometry(8.4, 2.0),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('上海之巅观光厅 · VIP 登塔大堂', 'TOP OF SHANGHAI · 118F (546m) · 632m') })
  );
  receptionSign.position.set(-12.2, 5.2, -lHD + 0.68);
  lbGroup.add(deskOnyx, deskTop, deskTrim, receptionSign);

  // 4) Iconic Centerpiece Reflecting Pool & Spiral Art Installation ("申城之舞") + Cascading 4-Tier Crystal Chandelier!
  const artZ = 2.4;
  const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.42, 32), darkMarbleMat);
  poolRim.position.set(0, 0.26, artZ);
  const poolWater = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 2.85, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0x2692b8, emissive: 0x10587a, emissiveIntensity: 0.65, roughness: 0.08 })
  );
  poolWater.position.set(0, 0.45, artZ);
  const poolGoldRing = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.07, 8, 36), champagneGoldMat);
  poolGoldRing.rotation.x = Math.PI * 0.5;
  poolGoldRing.position.set(0, 0.48, artZ);
  registerCollider(lobby.cx, lobby.cz + artZ, 3.3, 3.3, 4.0, GROUND_Y);
  // Sculptural helical champagne-gold & crystal ribbon rising from the reflecting pool!
  for (let s = 0; s < 14; s++) {
    const t = s / 13;
    const ang = t * Math.PI * 2.4;
    const rad = 1.65 * (1 - t * 0.55);
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.68, 0.45),
      s % 2 === 0 ? champagneGoldMat : warmGlowMat
    );
    seg.position.set(Math.cos(ang) * rad, 0.9 + t * 4.4, artZ + Math.sin(ang) * rad);
    seg.rotation.y = -ang;
    seg.rotation.z = 0.25;
    lbGroup.add(seg);
  }
  lbGroup.add(poolRim, poolWater, poolGoldRing);

  // Cascading 4-Tier Crystal & Champagne-Gold Grand Chandelier suspended above the centerpiece!
  for (let i = 0; i < 4; i++) {
    const rRing = 4.6 - i * 0.95;
    const yRing = 11.6 - i * 1.15;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rRing, 0.11, 8, 40), i % 2 === 0 ? champagneGoldMat : warmGlowMat);
    ring.rotation.x = Math.PI * 0.5;
    ring.position.set(0, yRing, artZ);
    lbGroup.add(ring);
    const drops = 16 - i * 3;
    for (let d = 0; d < drops; d++) {
      const a = (d / drops) * Math.PI * 2;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6), warmGlowMat);
      rod.position.set(Math.cos(a) * rRing, yRing - 0.4, artZ + Math.sin(a) * rRing);
      lbGroup.add(rod);
    }
  }

  // 5) PROMINENT WALK-IN 1F EXPRESS OBSERVATORY ELEVATOR CAB (Mounted cleanly INSIDE North Lobby Wall at lz = -lHD + 2.3 -> world z = 253.8!)
  const elevCabZ = -lHD + 2.3; // Fully inside the 1F lobby (z = 253.8), zero obstruction!
  const elevCabFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 4.2), darkSteelMat);
  elevCabFloor.position.set(0, 0.14, elevCabZ);
  const elevCabCeil = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 4.2), champagneGoldMat);
  elevCabCeil.position.set(0, 4.0, elevCabZ);
  const elevCabCeilGlow = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 3.4), warmGlowMat);
  elevCabCeilGlow.position.set(0, 3.86, elevCabZ);
  addLobbyWall(-2.55, 0, elevCabZ, 0.22, 4.0, 4.2, darkSteelMat, true);
  addLobbyWall(2.55, 0, elevCabZ, 0.22, 4.0, 4.2, darkSteelMat, true);
  const elevBackPanel = new THREE.Mesh(new THREE.BoxGeometry(4.9, 3.9, 0.18), darkSteelMat);
  elevBackPanel.position.set(0, 2.0, elevCabZ - 2.0);
  const elevArchTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 0.35), warmGlowMat);
  elevArchTop.position.set(0, 4.18, elevCabZ + 2.05);
  const elev1FSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.7),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('🛗 18m/s 超高速观光电梯', '步入轿厢 · 直达 118F 上海之巅 (546m)', '#121620', '#ffffff', '#ffd166') })
  );
  elev1FSign.position.set(0, 5.45, elevCabZ + 2.15);
  const elevThreshold = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.04, 1.2), warmGlowMat);
  elevThreshold.position.set(0, 0.18, elevCabZ + 2.6);
  const elevDoor1FL = new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.7, 0.08), clearGlassMat);
  elevDoor1FL.position.set(-1.18, 1.95, elevCabZ + 2.02);
  const elevDoor1FR = new THREE.Mesh(new THREE.BoxGeometry(2.35, 3.7, 0.08), clearGlassMat);
  elevDoor1FR.position.set(1.18, 1.95, elevCabZ + 2.02);
  lbGroup.add(elevCabFloor, elevCabCeil, elevCabCeilGlow, elevBackPanel, elevArchTop, elev1FSign, elevThreshold, elevDoor1FL, elevDoor1FR);
  let elev1FDoorOpen = 1;

  // 6) East Wing: Illuminated 1:100 Architectural Scale Model of Shanghai Tower + Designer VIP Waiting Lounge!
  const modelPed = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.8, 0.95, 24), darkMarbleMat);
  modelPed.position.set(11.5, 0.52, -7.2);
  const modelCase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 4.2, 24), clearGlassMat);
  modelCase.position.set(11.5, 3.1, -7.2);
  const miniTower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.65, 3.7, 12),
    new THREE.MeshStandardMaterial({ color: 0x7bdcf5, emissive: 0x2692c8, emissiveIntensity: 0.75, roughness: 0.15, metalness: 0.7 })
  );
  miniTower.position.set(11.5, 2.85, -7.2);
  const modelSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.6),
    new THREE.MeshBasicMaterial({ map: createTowerSignTex('中国第一高楼 · 632米', 'SHANGHAI TOWER · ARCHITECTURAL EXHIBITION') })
  );
  modelSign.position.set(12.0, 5.2, -lHD + 0.55);
  lbGroup.add(modelPed, modelCase, miniTower, modelSign);
  registerCollider(lobby.cx + 11.5, lobby.cz - 7.2, 1.8, 1.8, 4.5, GROUND_Y);

  // Designer Lounge Area (East Wing): Woven Area Rug + Tufted Caramel-Leather Sofas + Marble Tables + Indoor Olive Trees!
  const rugMat = new THREE.MeshStandardMaterial({ color: 0xc8bba6, roughness: 0.92 });
  const leatherSofaMat = new THREE.MeshStandardMaterial({ color: 0x7c5032, roughness: 0.45 });
  const loungeRug = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.03, 12.5), rugMat);
  loungeRug.position.set(12.2, 0.19, 4.2);
  lbGroup.add(loungeRug);
  for (const sz of [0.2, 8.2]) {
    const sfSeat = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.48, 1.25), leatherSofaMat);
    sfSeat.position.set(12.2, 0.42, sz);
    const sfBack = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.58, 0.28), leatherSofaMat);
    sfBack.position.set(12.2, 0.82, sz + (sz < 4 ? -0.48 : 0.48));
    lbGroup.add(sfSeat, sfBack);
  }
  const loungeTbl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.44, 1.6), darkMarbleMat);
  loungeTbl.position.set(12.2, 0.36, 4.2);
  const tblTop = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.06, 1.7), whiteMarbleMat);
  tblTop.position.set(12.2, 0.6, 4.2);
  const tblVase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.42, 12), champagneGoldMat);
  tblVase.position.set(12.2, 0.84, 4.2);
  lbGroup.add(loungeTbl, tblTop, tblVase);

  // Sculpted Indoor Olive Trees in Travertine Planters framing the Grand Lobby!
  for (const [px, pz] of [[-19.5, -10.5], [-19.5, 10.5], [19.5, -10.5], [19.5, 10.5], [-7.8, 10.5], [7.8, 10.5]]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.52, 0.82, 14), limestoneMat);
    pot.position.set(px, 0.5, pz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 2.2, 8), treeTrunkMat);
    trunk.position.set(px, 1.9, pz);
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), treeLeafMat);
    crown.position.set(px, 3.25, pz);
    lbGroup.add(pot, trunk, crown);
  }

  // Distance-culled Warm Grand Lobby Light (preserves WebGL PointLight uniform budget!)
  const stLobbyLight = new THREE.PointLight(0xffe4bc, 32, 58, 1.15);
  stLobbyLight.position.set(0, 10.5, 2);
  stLobbyLight.visible = false;
  lbGroup.add(stLobbyLight);

  // Welcoming VIP Concierges & Sightseeing Guests in 1F Grand Lobby
  const concierge1 = createRealisticHuman({ isFemale: true, topColor: 0x221e26, bottomColor: 0x16141a, accentColor: 0xe0b366, outfit: 'uniform', variant: 0 });
  concierge1.group.position.set(-13.8, 0.18, -6.4);
  const concierge2 = createRealisticHuman({ isFemale: false, topColor: 0x1c2028, bottomColor: 0x14161c, accentColor: 0xe0b366, outfit: 'uniform', variant: 3 });
  concierge2.group.position.set(-10.4, 0.18, -6.4);
  const guest1 = createRealisticHuman({ isFemale: false, topColor: 0x3b4d6b, bottomColor: 0x222530, outfit: 'casual', variant: 1 });
  guest1.group.position.set(5.5, 0.18, 4.5);
  guest1.group.rotation.y = -0.6;
  const guest2 = createRealisticHuman({ isFemale: true, topColor: 0xd96b78, bottomColor: 0xf0ece4, outfit: 'casual', variant: 2 });
  guest2.group.position.set(6.8, 0.18, 5.2);
  guest2.group.rotation.y = -1.2;
  const guest3 = createRealisticHuman({ isFemale: true, topColor: 0xe8d5b8, bottomColor: 0x24262e, outfit: 'casual', variant: 4 });
  guest3.group.position.set(9.2, 0.18, -5.6);
  guest3.group.rotation.y = 0.8;
  lbGroup.add(concierge1.group, concierge2.group, guest1.group, guest2.group, guest3.group);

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

  // THRILLING 360° TRANSPARENT TEMPERED SKYWALK GLASS FLOOR (全透明钢化玻璃观景地面 — 脚下 546 米陆家嘴与浦江一览无余!)
  const innerSolidR = innerR + 2.4;
  // Sleek inner titanium-slate landing ring around the central elevator core
  const innerWalkRing = new THREE.Mesh(new THREE.CylinderGeometry(innerSolidR, innerSolidR, 0.26, 48), obsFloorMat);
  innerWalkRing.position.y = -0.14;
  obsGroup.add(innerWalkRing);
  // Crystal-clear laminated tempered skywalk glass deck spanning the entire outer 360° perimeter!
  const skyGlassFloorMat = new THREE.MeshStandardMaterial({
    color: 0xd8f4ff,
    transparent: true,
    opacity: 0.22,
    roughness: 0.06,
    metalness: 0.35,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const glassRingGeo = new THREE.RingGeometry(innerSolidR - 0.05, outerR, 48);
  const glassFloorMesh = new THREE.Mesh(glassRingGeo, skyGlassFloorMat);
  glassFloorMesh.rotation.x = -Math.PI * 0.5;
  glassFloorMesh.position.y = -0.02;
  obsGroup.add(glassFloorMesh);

  // Structural brushed-titanium radial floor beams + 2 concentric glass seam rings + ice-blue edge LED accents!
  const iceEdgeMat = new THREE.MeshBasicMaterial({ color: 0x7beeff });
  for (const ringR of [innerSolidR, (innerSolidR + outerR) * 0.5, outerR - 0.18]) {
    const structRing = new THREE.Mesh(new THREE.TorusGeometry(ringR, 0.055, 6, 48), aluminumMat);
    structRing.rotation.x = Math.PI * 0.5;
    structRing.position.y = -0.05;
    obsGroup.add(structRing);
  }
  const innerEdgeGlow = new THREE.Mesh(new THREE.TorusGeometry(innerSolidR + 0.04, 0.028, 6, 48), iceEdgeMat);
  innerEdgeGlow.rotation.x = Math.PI * 0.5;
  innerEdgeGlow.position.y = -0.01;
  obsGroup.add(innerEdgeGlow);

  const radialLen = outerR - innerSolidR;
  const radialMid = innerSolidR + radialLen * 0.5;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(radialLen, 0.09, 0.09), aluminumMat);
    beam.position.set(Math.cos(a) * radialMid, -0.07, Math.sin(a) * radialMid);
    beam.rotation.y = -a;
    obsGroup.add(beam);
  }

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

  // High-Speed 18m/s Elevator Ride State (smooth 3.6s ascent/descent with closing doors & live floor/height counter!)
  let rideState = null;

  return {
    group: root,
    goToFloor(floorIdx) {
      const clamped = Math.max(0, Math.min(1, floorIdx));
      SHANGHAI_TOWER_ELEVATOR.targetFloor = clamped;
      SHANGHAI_TOWER_ELEVATOR.currentFloor = clamped;
      SHANGHAI_TOWER_ELEVATOR.moving = false;
      return SHANGHAI_TOWER_ELEVATOR.portals[clamped];
    },
    rideToFloor(floorIdx, onArrive, onProgress) {
      const dest = Math.max(0, Math.min(1, floorIdx));
      if (rideState && rideState.dest === dest) return false;
      if (SHANGHAI_TOWER_ELEVATOR.currentFloor === dest && !rideState) return false;
      const from = SHANGHAI_TOWER_ELEVATOR.currentFloor;
      SHANGHAI_TOWER_ELEVATOR.targetFloor = dest;
      SHANGHAI_TOWER_ELEVATOR.moving = true;
      rideState = {
        from,
        dest,
        elapsed: 0,
        duration: 3.6,
        lastTick: -1,
        onArrive,
        onProgress
      };
      return true;
    },
    getElevatorState() {
      return {
        currentFloor: SHANGHAI_TOWER_ELEVATOR.currentFloor,
        targetFloor: SHANGHAI_TOWER_ELEVATOR.targetFloor,
        moving: SHANGHAI_TOWER_ELEVATOR.moving
      };
    },
    update(dt, elapsed, nightFactor, playerPos = null) {
      // Automatic monumental sliding glass doors at 1F Podium South Entrance!
      const distDoor = playerPos
        ? Math.hypot(playerPos.x - lobby.cx, playerPos.z - (lobby.cz + lHD))
        : 999;
      const targetOpen = distDoor < 9.5 && (!playerPos || playerPos.y < GROUND_Y + 6.5) ? 1 : 0;
      stDoorOpen = THREE.MathUtils.lerp(stDoorOpen, targetOpen, Math.min(1, dt * 6.0));
      stDoorL.position.x = -2.95 - stDoorOpen * 4.2;
      stDoorR.position.x = 2.95 + stDoorOpen * 4.2;

      // Automatic 1F Express Elevator Cab Glass Doors (open wide when approached, close smoothly during high-speed ride!)
      const targetElevOpen = rideState ? 0 : 1;
      elev1FDoorOpen = THREE.MathUtils.lerp(elev1FDoorOpen, targetElevOpen, Math.min(1, dt * 5.5));
      elevDoor1FL.position.x = -1.18 - elev1FDoorOpen * 1.15;
      elevDoor1FR.position.x = 1.18 + elev1FDoorOpen * 1.15;

      // Update active 18m/s high-speed elevator ascent/descent ride!
      if (rideState) {
        rideState.elapsed += dt;
        const p = Math.min(1, rideState.elapsed / rideState.duration);
        // Smooth ease-in-out S-curve matching real ultra-high-speed elevator acceleration!
        const eased = p * p * (3 - 2 * p);
        const curFloorNum = Math.round(
          rideState.dest === 1 ? 1 + eased * 117 : 118 - eased * 117
        );
        const curMeters = Math.round(
          rideState.dest === 1 ? eased * 546 : (1 - eased) * 546
        );
        const tick = Math.floor(rideState.elapsed * 4);
        if (tick !== rideState.lastTick) {
          rideState.lastTick = tick;
          rideState.onProgress?.(curFloorNum, curMeters, rideState.dest === 1);
        }
        if (p >= 1) {
          const done = rideState;
          rideState = null;
          SHANGHAI_TOWER_ELEVATOR.currentFloor = done.dest;
          SHANGHAI_TOWER_ELEVATOR.moving = false;
          done.onArrive?.(SHANGHAI_TOWER_ELEVATOR.portals[done.dest]);
        }
      }

      // Toggle 1F Lobby PointLight only when player is near Shanghai Tower Lobby
      stLobbyLight.visible =
        Boolean(playerPos) &&
        playerPos.y < GROUND_Y + 25 &&
        Math.hypot(playerPos.x - lobby.cx, playerPos.z - lobby.cz) < 62;

      // Render 118F Top of Shanghai Observatory whenever player is up near 118F!
      const in118 =
        Boolean(playerPos) &&
        playerPos.y > GROUND_Y + obs118.y - 18 &&
        Math.hypot(playerPos.x - cx, playerPos.z - cz) < 42;
      obsGroup.visible = in118;
    }
  };
}
