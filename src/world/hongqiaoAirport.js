import * as THREE from 'three';
import { GROUND_Y, HONGQIAO_AIRPORT, registerCollider } from './config.js';
import { createRealisticHuman } from './humanFactory.js';

// High-resolution realistic asphalt runway texture with threshold piano keys, numbers & touchdown marks
function createRunwayTexture(southNum = '36R', northNum = '18L') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 2048;
  const ctx = c.getContext('2d');

  // Dark weathered airport runway asphalt
  ctx.fillStyle = '#252932';
  ctx.fillRect(0, 0, 512, 2048);

  // Subtle asphalt grain & dark rubber tire skid streaks in touchdown zones!
  for (let i = 0; i < 1600; i++) {
    const x = Math.abs((Math.sin(i * 12.989) * 43758.5) % 1) * 512;
    const y = Math.abs((Math.sin(i * 78.233) * 24634.6) % 1) * 2048;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(x, y, 3, 10);
  }
  const skidGrad1 = ctx.createRadialGradient(256, 460, 12, 256, 460, 140);
  skidGrad1.addColorStop(0, 'rgba(10,12,16,0.62)');
  skidGrad1.addColorStop(1, 'rgba(10,12,16,0)');
  ctx.fillStyle = skidGrad1;
  ctx.fillRect(100, 260, 312, 420);

  const skidGrad2 = ctx.createRadialGradient(256, 1588, 12, 256, 1588, 140);
  skidGrad2.addColorStop(0, 'rgba(10,12,16,0.62)');
  skidGrad2.addColorStop(1, 'rgba(10,12,16,0)');
  ctx.fillStyle = skidGrad2;
  ctx.fillRect(100, 1380, 312, 420);

  // Crisp white runway edge lines
  ctx.fillStyle = '#e8edf5';
  ctx.fillRect(28, 0, 10, 2048);
  ctx.fillRect(474, 0, 10, 2048);

  // Dashed white runway centerline
  for (let y = 260; y < 1790; y += 92) {
    ctx.fillRect(250, y, 12, 52);
  }

  // Piano-key threshold bars at North & South ends
  for (const endY of [40, 1924]) {
    for (let k = 0; k < 8; k++) {
      const x = 66 + k * 48 + (k >= 4 ? 14 : 0);
      ctx.fillRect(x, endY, 24, 84);
    }
  }

  // Aiming point solid white bars
  for (const aimY of [420, 1528]) {
    ctx.fillRect(112, aimY, 46, 100);
    ctx.fillRect(354, aimY, 46, 100);
  }

  // Runway Numbers (South end: 36R/36L facing North; North end: 18L/18R facing South)
  ctx.fillStyle = '#f2f5fa';
  ctx.font = 'bold 78px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(southNum, 256, 1840);

  ctx.save();
  ctx.translate(256, 208);
  ctx.rotate(Math.PI);
  ctx.fillText(northNum, 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Bilingual Illuminated Hongqiao Airport T2 Sign Texture
function createAirportSignTexture(title, subtitle, bg = '#0e1d36', accent = '#38e8ff') {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 192;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 768, 192);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 752, 176);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(title, 384, 74, 710);

  ctx.shadowBlur = 8;
  ctx.fillStyle = '#a8ecff';
  ctx.font = 'bold 30px -apple-system, sans-serif';
  ctx.fillText(subtitle, 384, 138, 710);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft white tire touchdown smoke puff texture
function createTouchdownSmokeTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(245, 248, 255, 0.85)');
  g.addColorStop(0.5, 'rgba(215, 224, 238, 0.45)');
  g.addColorStop(1, 'rgba(200, 210, 225, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Build a detailed 3D Commercial Airliner (A350 / C919 sleek widebody proportions!)
// Forward direction = -Z (so heading North along Runway 36R/36L is rotation.y = 0!)
function createAirlinerModel(livery) {
  const jet = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.24, metalness: 0.35 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd0d8e4, roughness: 0.35, metalness: 0.45 });
  const tailMat = new THREE.MeshStandardMaterial({ color: livery.tailColor, roughness: 0.3, metalness: 0.28 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: livery.stripeColor, roughness: 0.3 });
  const wingMat = new THREE.MeshStandardMaterial({ color: 0xdce3ee, roughness: 0.32, metalness: 0.55 });
  const darkGlassMat = new THREE.MeshStandardMaterial({ color: 0x101828, roughness: 0.12, metalness: 0.88 });
  const engineMat = new THREE.MeshStandardMaterial({ color: 0xc2cbd8, roughness: 0.35, metalness: 0.72 });
  const engineCoreMat = new THREE.MeshStandardMaterial({
    color: 0x222834,
    emissive: 0xff6e28,
    emissiveIntensity: 0.45,
    roughness: 0.4
  });
  const windowGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });

  // 1. Sleek Fuselage (length ~36m along Z, radius 2.2m)
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 24, 18), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.position.y = 3.8;
  fuselage.castShadow = true;
  jet.add(fuselage);

  // Aerodynamic Nose Cone (-Z front!)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2.15, 16, 12), bodyMat);
  nose.scale.set(1, 0.96, 2.45);
  nose.position.set(0, 3.68, -12.0);
  jet.add(nose);

  // Dark wrap-around Cockpit Windshield
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(1.78, 12, 8, 0, Math.PI, 0.35, 0.55), darkGlassMat);
  cockpit.rotation.y = Math.PI;
  cockpit.scale.set(1.06, 0.9, 1.35);
  cockpit.position.set(0, 4.15, -13.2);
  jet.add(cockpit);

  // Tapered Tail Cone (+Z rear!)
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(2.15, 11.5, 16), bodyMat);
  tailCone.rotation.x = Math.PI / 2;
  tailCone.position.set(0, 4.1, 17.6);
  jet.add(tailCone);

  // Airline Livery Cheatline & Illuminated Cabin Window Strips on both sides!
  for (const sx of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 24.5), stripeMat);
    stripe.position.set(sx * 2.14, 3.65, 0);
    jet.add(stripe);

    const winRow = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 21.5), windowGlowMat);
    winRow.position.set(sx * 2.14, 4.35, -0.5);
    jet.add(winRow);
  }

  // 2. Swept Main Wings + Upturned Winglets!
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, -4.5);
  wingShape.lineTo(17.5, 4.8);
  wingShape.lineTo(17.5, 7.1);
  wingShape.lineTo(0, 3.6);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.48, bevelEnabled: false });
  wingGeo.rotateX(Math.PI / 2);

  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.set(1.2, 3.1, -1.5);
  rightWing.rotation.z = 0.06; // subtle dihedral upward angle!
  rightWing.castShadow = true;
  jet.add(rightWing);

  const leftWing = rightWing.clone();
  leftWing.scale.x = -1;
  leftWing.position.x = -1.2;
  leftWing.rotation.z = -0.06;
  jet.add(leftWing);

  // Upturned Livery Winglets
  for (const sx of [-1, 1]) {
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 2.2), tailMat);
    winglet.position.set(sx * 18.6, 5.15, 4.6);
    winglet.rotation.z = -sx * 0.22;
    winglet.rotation.y = sx * 0.12;
    jet.add(winglet);
  }

  // 3. Twin Under-Wing High-Bypass Turbofan Engines!
  for (const sx of [-1, 1]) {
    const engGroup = new THREE.Group();
    engGroup.position.set(sx * 6.8, 2.2, -1.8);
    const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.05, 4.4, 14), engineMat);
    nacelle.rotation.x = Math.PI / 2;
    const intake = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.35, 14), engineCoreMat);
    intake.rotation.x = Math.PI / 2;
    intake.position.z = -2.1;
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.85, 12), engineCoreMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.z = 2.35;
    engGroup.add(nacelle, intake, exhaust);
    jet.add(engGroup);
  }

  // 4. Swept Vertical Tailfin (Airline Livery!) & Horizontal Stabilizers
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(5.6, 0);
  finShape.lineTo(8.4, 7.6);
  finShape.lineTo(5.4, 7.6);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.44, bevelEnabled: false });
  finGeo.translate(0, 0, -0.22);
  finGeo.rotateY(-Math.PI / 2);
  const fin = new THREE.Mesh(finGeo, tailMat);
  fin.position.set(0, 4.8, 12.2);
  fin.castShadow = true;
  jet.add(fin);

  // Horizontal tailplanes
  for (const sx of [-1, 1]) {
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 2.9), bellyMat);
    hStab.position.set(sx * 3.4, 4.5, 16.5);
    hStab.rotation.y = -sx * 0.35;
    jet.add(hStab);
  }

  // 5. Retractable Landing Gear (Nose + Twin Main Bogies)
  const gearGroup = new THREE.Group();
  const strutMat = new THREE.MeshStandardMaterial({ color: 0x8e98a6, metalness: 0.8, roughness: 0.3 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.85 });
  const gearSpecs = [
    { x: 0, z: -10.2, r: 0.42 },
    { x: -3.2, z: 1.5, r: 0.56 },
    { x: 3.2, z: 1.5, r: 0.56 }
  ];
  for (const gs of gearSpecs) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.3, 6), strutMat);
    strut.position.set(gs.x, 1.35, gs.z);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(gs.r, gs.r, 0.46, 10), tireMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(gs.x, gs.r, gs.z);
    gearGroup.add(strut, wheel);
  }
  jet.add(gearGroup);

  // 6. Authentic Aviation Navigation, Strobe & Bright Landing Headlights!
  const navRed = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff1e34 }));
  navRed.position.set(-18.6, 5.9, 4.6);
  const navGreen = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0x14ff62 }));
  navGreen.position.set(18.6, 5.9, 4.6);

  const strobeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const strobeL = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), strobeMat);
  strobeL.position.set(-18.7, 5.6, 5.2);
  const strobeR = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), strobeMat);
  strobeR.position.set(18.7, 5.6, 5.2);

  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff182e });
  const bellyBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), beaconMat);
  bellyBeacon.position.set(0, 1.7, 0);

  const landLightMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const landLight = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), landLightMat);
  landLight.position.set(0, 2.3, -11.4);

  jet.add(navRed, navGreen, strobeL, strobeR, bellyBeacon, landLight);

  return { group: jet, gearGroup, strobeL, strobeR, bellyBeacon, landLight };
}

export function buildHongqiaoAirport(scene, soundEngine) {
  const group = new THREE.Group();
  group.name = 'ShanghaiHongqiaoAirport';

  const { terminalX, runwayEastX, runwayWestX, zStart, zEnd, cz } = HONGQIAO_AIRPORT;
  const runwayLen = zEnd - zStart; // 960m
  const runwayMidZ = (zStart + zEnd) * 0.5; // +120

  // =========================================================================
  // 1. AIRFIELD GRASS CARPET, CONCRETE APRON & TAXIWAYS
  // =========================================================================
  const fieldGrassMat = new THREE.MeshStandardMaterial({ color: 0x2a4a2e, roughness: 0.94 });
  const grassField = new THREE.Mesh(new THREE.PlaneGeometry(520, 1180), fieldGrassMat);
  grassField.rotation.x = -Math.PI / 2;
  grassField.position.set(-1270, GROUND_Y + 0.04, runwayMidZ);
  grassField.receiveShadow = true;
  group.add(grassField);

  const apronMat = new THREE.MeshStandardMaterial({ color: 0x565c66, roughness: 0.8 });
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(135, 620), apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(-1168, GROUND_Y + 0.07, runwayMidZ);
  apron.receiveShadow = true;
  group.add(apron);

  // Connecting Taxiways linking Apron <-> Runway 36R <-> Runway 36L
  const taxiMat = new THREE.MeshStandardMaterial({ color: 0x353b46, roughness: 0.78 });
  const taxiYellowMat = new THREE.MeshBasicMaterial({ color: 0xffcc24 });
  const taxiZs = [-210, -40, 220, 460, 660];
  for (const tz of taxiZs) {
    const tw = new THREE.Mesh(new THREE.PlaneGeometry(240, 22), taxiMat);
    tw.rotation.x = -Math.PI / 2;
    tw.position.set(-1305, GROUND_Y + 0.08, tz);
    tw.receiveShadow = true;
    group.add(tw);

    const tLine = new THREE.Mesh(new THREE.PlaneGeometry(230, 0.7), taxiYellowMat);
    tLine.rotation.x = -Math.PI / 2;
    tLine.position.set(-1305, GROUND_Y + 0.095, tz);
    group.add(tLine);
  }
  // Parallel Taxiway Alpha along Apron edge
  const twAlpha = new THREE.Mesh(new THREE.PlaneGeometry(22, 900), taxiMat);
  twAlpha.rotation.x = -Math.PI / 2;
  twAlpha.position.set(-1210, GROUND_Y + 0.08, runwayMidZ);
  group.add(twAlpha);

  // =========================================================================
  // 2. TWIN PARALLEL RUNWAYS (36R/18L & 36L/18R) + LIGHTING + ALS RABBIT STROBES!
  // =========================================================================
  const rwyEastTex = createRunwayTexture('36R', '18L');
  const rwyWestTex = createRunwayTexture('36L', '18R');

  const rwyEast = new THREE.Mesh(
    new THREE.PlaneGeometry(48, runwayLen),
    new THREE.MeshStandardMaterial({ map: rwyEastTex, roughness: 0.72, metalness: 0.12 })
  );
  rwyEast.rotation.x = -Math.PI / 2;
  rwyEast.position.set(runwayEastX, GROUND_Y + 0.11, runwayMidZ);
  rwyEast.receiveShadow = true;
  group.add(rwyEast);

  const rwyWest = new THREE.Mesh(
    new THREE.PlaneGeometry(44, runwayLen),
    new THREE.MeshStandardMaterial({ map: rwyWestTex, roughness: 0.72, metalness: 0.12 })
  );
  rwyWest.rotation.x = -Math.PI / 2;
  rwyWest.position.set(runwayWestX, GROUND_Y + 0.11, runwayMidZ);
  rwyWest.receiveShadow = true;
  group.add(rwyWest);

  // Instanced Runway Edge Lights, Green Threshold Lights & Blue Taxiway Lights
  const edgeBulbGeo = new THREE.SphereGeometry(0.45, 6, 6);
  const rwyWhiteLightMat = new THREE.MeshBasicMaterial({ color: 0xfff4d6 });
  const rwyGreenLightMat = new THREE.MeshBasicMaterial({ color: 0x16ff70 });
  const rwyBlueLightMat = new THREE.MeshBasicMaterial({ color: 0x269eff });
  const dummy = new THREE.Object3D();

  const whitePts = [];
  const greenPts = [];
  const bluePts = [];
  for (const [rx, hw] of [[runwayEastX, 25], [runwayWestX, 23]]) {
    for (let z = zStart; z <= zEnd; z += 40) {
      whitePts.push([rx - hw, z], [rx + hw, z]);
    }
    for (let dx = -hw + 4; dx <= hw - 4; dx += 6) {
      greenPts.push([rx + dx, zEnd], [rx + dx, zStart]);
    }
  }
  for (let z = -180; z <= 640; z += 34) {
    bluePts.push([-1222, z], [-1198, z]);
  }

  function addLightInst(pts, mat) {
    const inst = new THREE.InstancedMesh(edgeBulbGeo, mat, pts.length);
    pts.forEach(([x, z], i) => {
      dummy.position.set(x, GROUND_Y + 0.45, z);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    });
    group.add(inst);
    return inst;
  }
  addLightInst(whitePts, rwyWhiteLightMat);
  addLightInst(greenPts, rwyGreenLightMat);
  addLightInst(bluePts, rwyBlueLightMat);

  // PAPI Glideslope Indicator Lights (2 White / 2 Red beside Runway 36R & 36L Touchdown Zones!)
  const papiRedMat = new THREE.MeshBasicMaterial({ color: 0xff2438 });
  for (const rx of [runwayEastX - 31, runwayWestX - 29]) {
    for (let k = 0; k < 4; k++) {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 1.2), k < 2 ? rwyWhiteLightMat : papiRedMat);
      pod.position.set(rx - k * 2.2, GROUND_Y + 0.6, 545);
      group.add(pod);
    }
  }

  // Animated Approach Lighting System (ALS "跑道引入跑马灯" pulsing North toward 36R & 36L thresholds!)
  const alsStrobes = [];
  const alsGeo = new THREE.SphereGeometry(0.75, 8, 8);
  for (const rx of [runwayEastX, runwayWestX]) {
    for (let i = 0; i < 8; i++) {
      const m = new THREE.MeshBasicMaterial({ color: 0xe8faff });
      const bulb = new THREE.Mesh(alsGeo, m);
      bulb.position.set(rx, GROUND_Y + 1.2 + i * 0.25, zEnd + 16 + i * 16);
      group.add(bulb);
      alsStrobes.push({ mat: m, idx: 7 - i }); // sequence runs South -> North toward runway!
    }
  }

  // =========================================================================
  // 3. SHANGHAI HONGQIAO TERMINAL 2 (虹桥T2航站楼 — 参考图实景出发层入口 + 香格里拉翼楼 + 11,200㎡ 可自由探索5大功能区!)
  // =========================================================================
  const termWallMat = new THREE.MeshStandardMaterial({
    color: 0xc8d8eb,
    emissive: 0xffe4a8,
    emissiveIntensity: 0.25,
    roughness: 0.25,
    metalness: 0.65
  });
  const roofSilverMat = new THREE.MeshStandardMaterial({
    color: 0xe6ecf4,
    roughness: 0.32,
    metalness: 0.74
  });
  const darkAluminumMat = new THREE.MeshStandardMaterial({ color: 0x2a303c, roughness: 0.35, metalness: 0.78 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa3b0, roughness: 0.72 });
  const t2ClearGlassMat = new THREE.MeshStandardMaterial({
    color: 0xd8f0ff,
    transparent: true,
    opacity: 0.16,
    roughness: 0.08,
    metalness: 0.35,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const t2WarmGlowMat = new THREE.MeshBasicMaterial({ color: 0xffebb8 });
  const t2CyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff });
  const t2GreenMat = new THREE.MeshStandardMaterial({ color: 0x168048, roughness: 0.35 });
  const t2GoldMat = new THREE.MeshStandardMaterial({ color: 0xd9a855, roughness: 0.3, metalness: 0.72 });
  const t2FloorMat = new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.22, metalness: 0.14 });
  const t2DeskMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f9, roughness: 0.28, metalness: 0.12 });
  const t2NavyMat = new THREE.MeshStandardMaterial({ color: 0x152745, roughness: 0.38, metalness: 0.25 });

  const tBounds = HONGQIAO_AIRPORT.terminal; // minX:-1134, maxX:-1054 (80m wide!), minZ:150, maxZ:290 (140m long!), depY:8m, h:24m
  const tW = tBounds.maxX - tBounds.minX; // 80m
  const tD = tBounds.maxZ - tBounds.minZ; // 140m
  const depY = tBounds.depY;              // 8.0m (2F Departures elevation!)
  const tH = tBounds.height;              // 24.0m total height (1F: 0..8m, 2F: 8..24m)
  const depH = tH - depY;                 // 16.0m soaring 2F departure ceiling!
  const tMidX = (tBounds.minX + tBounds.maxX) * 0.5; // -1094
  const tMidZ = (tBounds.minZ + tBounds.maxZ) * 0.5; // 220

  // Helper to add a crisp airport signboard
  function addT2Sign(x, y, z, w, h, rotY, title, sub, bg = '#0e1d36', accent = '#38e8ff') {
    const tex = createAirportSignTexture(title, sub, bg, accent);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    m.position.set(x, GROUND_Y + y, z);
    m.rotation.y = rotY;
    group.add(m);
    return m;
  }

  // Solid North (z in [65..150]) & South (z in [290..375]) Closed Concourse Wings preserving 310m T2 silhouette!
  for (const wingZ of [107.5, 332.5]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(tW, tH + 2, 85), termWallMat);
    wing.position.set(tMidX, GROUND_Y + (tH + 2) * 0.5, wingZ);
    wing.castShadow = true;
    wing.receiveShadow = true;
    group.add(wing);
    registerCollider(tMidX, wingZ, tW * 0.5, 42.5, tH + 4, GROUND_Y);
  }

  // --- 3A) REFERENCE-MATCHED 2F ELEVATED DEPARTURE VIADUCT, CURVED CANOPY & SHANGRI-LA WING + 1F ARRIVAL CURB! ---
  // 1) Iconic "SHANGRI-LA" Airport Hotel L-Wing rising behind the North-East departure plaza (exact match to photo!)
  const hotelMat = new THREE.MeshStandardMaterial({ color: 0xe6e4de, roughness: 0.48, metalness: 0.14 });
  const hotelWinMat = new THREE.MeshStandardMaterial({
    color: 0x3b4858,
    emissive: 0xffcc7a,
    emissiveIntensity: 0.72,
    roughness: 0.18,
    metalness: 0.65
  });
  const shangriBase = new THREE.Mesh(new THREE.BoxGeometry(44, 12, 62), darkAluminumMat);
  shangriBase.position.set(-1032, GROUND_Y + 6, 114);
  const shangriUpper = new THREE.Mesh(new THREE.BoxGeometry(42, 22, 60), hotelMat);
  shangriUpper.position.set(-1032, GROUND_Y + 23, 114);
  const shangriWinE = new THREE.Mesh(new THREE.BoxGeometry(0.4, 18, 56), hotelWinMat);
  shangriWinE.position.set(-1010.9, GROUND_Y + 23, 114);
  const shangriWinS = new THREE.Mesh(new THREE.BoxGeometry(38, 18, 0.4), hotelWinMat);
  shangriWinS.position.set(-1032, GROUND_Y + 23, 144.1);
  const shangriRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(43, 0.6, 61), t2WarmGlowMat);
  shangriRoofTrim.position.set(-1032, GROUND_Y + 34.2, 114);
  group.add(shangriBase, shangriUpper, shangriWinE, shangriWinS, shangriRoofTrim);
  registerCollider(-1032, 114, 22, 31, 35, GROUND_Y);
  addT2Sign(-1032, 31.8, 144.6, 18, 3.2, 0, 'SHANGRI-LA', '上海虹桥机场香格里拉 · TRADERS', '#1e1b18', '#f2c96b');
  addT2Sign(-1010.4, 31.8, 128, 18, 3.2, Math.PI * 0.5, 'SHANGRI-LA', 'HONGQIAO AIRPORT', '#1e1b18', '#f2c96b');

  // 2) Ground-Level 1F Arrival Pick-Up Roadway & Curb (underneath the 2F Elevated Viaduct!)
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x262a34, roughness: 0.82 });
  const arrRoad = new THREE.Mesh(new THREE.BoxGeometry(48, 0.16, 175), asphaltMat);
  arrRoad.position.set(-1031, GROUND_Y + 0.08, tMidZ);
  const arrCurb = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.22, 150), concreteMat);
  arrCurb.position.set(-1048.8, GROUND_Y + 0.11, tMidZ);
  group.add(arrRoad, arrCurb);
  addT2Sign(-1044.2, 4.4, 220, 9.0, 2.0, Math.PI * 0.5, '1F 到达层 · ARRIVALS', '行李提取大厅 · 网约车 / 出租车上客区', '#0e2848', '#38e8ff');

  // 3) Elevated 2F Departure Viaduct Deck (y = +8.0m) + Concrete Support Piers + South/North Drivable Ramps!
  const viaductDeck = new THREE.Mesh(new THREE.BoxGeometry(46, 0.65, 160), asphaltMat);
  viaductDeck.position.set(-1031, GROUND_Y + depY - 0.32, tMidZ);
  const viaductRailE = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, 160), concreteMat);
  viaductRailE.position.set(-1008.2, GROUND_Y + depY + 0.55, tMidZ);
  const depCurb = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.24, 150), concreteMat);
  depCurb.position.set(-1048.8, GROUND_Y + depY + 0.12, tMidZ);
  group.add(viaductDeck, viaductRailE, depCurb);

  // Concrete Viaduct Support Columns supporting the 2F Elevated Departure Roadway!
  for (let zp = 148; zp <= 292; zp += 24) {
    for (const xp of [-1038, -1014]) {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, depY - 0.3, 10), concreteMat);
      pier.position.set(xp, GROUND_Y + (depY - 0.3) * 0.5, zp);
      group.add(pier);
    }
  }
  // Sloped Drivable & Walkable South Approach Ramp (z: 380 -> 300) & North Exit Ramp (z: 140 -> 60)!
  const rampLen = Math.hypot(80, depY);
  const rampAng = Math.atan2(depY, 80);
  const southRamp = new THREE.Mesh(new THREE.BoxGeometry(36, 0.6, rampLen), asphaltMat);
  southRamp.position.set(-1026, GROUND_Y + depY * 0.5 - 0.28, 340);
  southRamp.rotation.x = rampAng;
  const northRamp = new THREE.Mesh(new THREE.BoxGeometry(36, 0.6, rampLen), asphaltMat);
  northRamp.position.set(-1026, GROUND_Y + depY * 0.5 - 0.28, 100);
  northRamp.rotation.x = -rampAng;
  group.add(southRamp, northRamp);

  // Iconic yellow-and-white painted airport departure curb edge + lane dashes on 2F Viaduct!
  for (let czCurb = 152; czCurb <= 288; czCurb += 3.2) {
    const dash = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.06, 1.8),
      new THREE.MeshBasicMaterial({ color: Math.floor(czCurb / 3.2) % 2 === 0 ? 0xffbe24 : 0xf4f6fa })
    );
    dash.position.set(-1043.6, GROUND_Y + depY + 0.25, czCurb);
    group.add(dash);
  }
  for (let lzRoad = 148; lzRoad <= 292; lzRoad += 7.5) {
    const lane = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 3.6), new THREE.MeshBasicMaterial({ color: 0xeff3f8 }));
    lane.position.set(-1031, GROUND_Y + depY + 0.05, lzRoad);
    group.add(lane);
  }
  // Sweeping metallic wave departure canopy overarching the 2F sidewalk & drop-off lanes!
  const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.55, 146), roofSilverMat);
  canopyRoof.position.set(-1044.5, GROUND_Y + depY + 7.6, tMidZ);
  canopyRoof.rotation.z = -0.06;
  const canopyFascia = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, 146), darkAluminumMat);
  canopyFascia.position.set(-1034.4, GROUND_Y + depY + 8.2, tMidZ);
  group.add(canopyRoof, canopyFascia);

  // Sleek steel canopy columns + under-canopy warm downlights + Rows of Luggage Trolleys on 2F Departure Curb!
  for (let zCol = 158; zCol <= 282; zCol += 15.5) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 7.6, 10), darkAluminumMat);
    col.position.set(-1044.8, GROUND_Y + depY + 3.8, zCol);
    const downLight = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12), t2WarmGlowMat);
    downLight.position.set(-1046.5, GROUND_Y + depY + 7.3, zCol);
    group.add(col, downLight);
  }
  for (const tzStart of [164, 212, 266]) {
    for (let ti = 0; ti < 5; ti++) {
      const tzT = tzStart + ti * 1.45;
      const tFrame = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 0.58), roofSilverMat);
      tFrame.position.set(-1044.8, GROUND_Y + depY + 0.42, tzT);
      const tHandle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.92, 0.56), darkAluminumMat);
      tHandle.position.set(-1044.4, GROUND_Y + depY + 0.72, tzT);
      group.add(tFrame, tHandle);
    }
  }
  // Iconic Green Numbered 2F Departure Gate Signs: "5 · 2号航站楼出发(北)" & "3 · 2号航站楼出发" + "SHANGRI-LA / TRADERS"!
  addT2Sign(-1044.2, depY + 5.1, 192, 7.4, 2.1, Math.PI * 0.5, '5  2号航站楼出发 (北)', 'TERMINAL 2 DEPARTURES · 2F', '#146b3a', '#ffffff');
  addT2Sign(-1044.2, depY + 5.1, 248, 7.4, 2.1, Math.PI * 0.5, '3  2号航站楼出发', 'TERMINAL 2 DEPARTURES · 2F', '#146b3a', '#ffffff');
  addT2Sign(-1044.2, depY + 5.0, 178, 6.2, 2.0, Math.PI * 0.5, 'SHANGRI-LA · TRADERS', '上海虹桥机场香格里拉 / 盛贸酒店', '#f4f2ec', '#2a2620');

  // --- 3B) 2-LEVEL HOLLOW WALKABLE T2 CONCOURSE SHELL (1F ARRIVALS 0..8m + 2F DEPARTURES 8..24m!) ---
  function addT2Wall(wx, wy, wz, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(wx, GROUND_Y + wy + h * 0.5, wz);
    group.add(m);
    if (collide) registerCollider(wx, wz, w * 0.5, d * 0.5, h, GROUND_Y + wy);
    return m;
  }

  // 1F Floor Slab (y = 0) & 2F Departure Floor Slab (y = +8.0m, cleanly notched around the 2 indoor escalator ramps!)
  const t2Floor1F = new THREE.Mesh(new THREE.BoxGeometry(tW, 0.24, tD), t2FloorMat);
  t2Floor1F.position.set(tMidX, GROUND_Y + 0.08, tMidZ);
  t2Floor1F.receiveShadow = true;
  // 2F main slab West of escalators (x in [-1134..-1074], full z) + East center slab between escalators (x in [-1074..-1054], z in [161..279])
  const t2Floor2FW = new THREE.Mesh(new THREE.BoxGeometry(60, 0.36, tD), t2FloorMat);
  t2Floor2FW.position.set(-1104, GROUND_Y + depY - 0.16, tMidZ);
  const t2Floor2FE = new THREE.Mesh(new THREE.BoxGeometry(20, 0.36, 118), t2FloorMat);
  t2Floor2FE.position.set(-1064, GROUND_Y + depY - 0.16, tMidZ);
  const t2RoofSlab = new THREE.Mesh(new THREE.BoxGeometry(tW + 2, 0.6, tD + 2), roofSilverMat);
  t2RoofSlab.position.set(tMidX, GROUND_Y + tH + 0.3, tMidZ);
  group.add(t2Floor1F, t2Floor2FW, t2Floor2FE, t2RoofSlab);

  // Indoor Walkable Escalator Ramps linking 1F Arrivals <-> 2F Departures (z = 157 & z = 283, x in [-1074..-1056])!
  const escLen = Math.hypot(18, depY);
  const escAng = Math.atan2(depY, 18);
  for (const ez of [157, 283]) {
    const escRamp = new THREE.Mesh(new THREE.BoxGeometry(escLen, 0.32, 7.6), roofSilverMat);
    escRamp.position.set(-1065, GROUND_Y + depY * 0.5 - 0.12, ez);
    escRamp.rotation.z = -escAng;
    const escGlow = new THREE.Mesh(new THREE.BoxGeometry(escLen, 0.08, 0.18), t2CyanGlowMat);
    escGlow.position.set(-1065, GROUND_Y + depY * 0.5 + 0.65, ez - 3.6);
    escGlow.rotation.z = -escAng;
    const escGlow2 = escGlow.clone();
    escGlow2.position.z = ez + 3.6;
    group.add(escRamp, escGlow, escGlow2);
    addT2Sign(-1055.8, 3.6, ez, 4.4, 1.1, Math.PI * 0.5, '自动扶梯 ↑ 2F 出发值机层', 'ESCALATOR TO 2F DEPARTURES', '#0e2240', '#38e8ff');
  }

  // Soaring steel roof truss arches + warm linear skylight strips overhead on 2F (y = 24m)!
  for (let zTr = 160; zTr <= 280; zTr += 20) {
    const truss = new THREE.Mesh(new THREE.BoxGeometry(tW - 1, 0.65, 0.65), roofSilverMat);
    truss.position.set(tMidX, GROUND_Y + tH - 0.45, zTr);
    const skyLight = new THREE.Mesh(new THREE.BoxGeometry(tW - 6, 0.14, 1.4), t2WarmGlowMat);
    skyLight.position.set(tMidX, GROUND_Y + tH - 0.12, zTr + 10);
    group.add(truss, skyLight);
  }

  // East Entrance Curtain Wall (x = -1054) with Automatic Walk-In Doors on BOTH 1F (Arrivals) & 2F (Departures Gates 5 & 3)!
  const t2AutoDoors = [];
  for (const [lvlY, lvlH, archMat] of [[0, depY, t2NavyMat], [depY, depH, t2GreenMat]]) {
    addT2Wall(tBounds.maxX, lvlY, 169, 0.32, lvlH, 38, t2ClearGlassMat, true);
    addT2Wall(tBounds.maxX, lvlY, 220, 0.32, lvlH, 48, t2ClearGlassMat, true);
    addT2Wall(tBounds.maxX, lvlY, 271, 0.32, lvlH, 38, t2ClearGlassMat, true);
    addT2Wall(tBounds.maxX, lvlY + 5.2, 192, 0.35, lvlH - 5.2, 8.2, t2ClearGlassMat, false);
    addT2Wall(tBounds.maxX, lvlY + 5.2, 248, 0.35, lvlH - 5.2, 8.2, t2ClearGlassMat, false);
    for (const dz of [192, 248]) {
      const dL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.1, 3.9), t2ClearGlassMat);
      dL.position.set(tBounds.maxX + 0.08, GROUND_Y + lvlY + 2.6, dz - 2.0);
      const dR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.1, 3.9), t2ClearGlassMat);
      dR.position.set(tBounds.maxX + 0.08, GROUND_Y + lvlY + 2.6, dz + 2.0);
      const dArch = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.3, 8.4), archMat);
      dArch.position.set(tBounds.maxX + 0.1, GROUND_Y + lvlY + 5.25, dz);
      group.add(dL, dR, dArch);
      t2AutoDoors.push({ dL, dR, z: dz, y: lvlY, open: 0 });
    }
  }

  // West Wall: Solid Apron Service Wall on 1F (0..8m) + Panoramic Glass Curtain Wall w/ 4 Gate Portals on 2F (8..24m)!
  addT2Wall(tBounds.minX, 0, tMidZ, 0.4, depY, tD, darkAluminumMat, true);
  const gateZs = [175, 205, 235, 265];
  addT2Wall(tBounds.minX, depY, 161.2, 0.3, depH, 22.4, t2ClearGlassMat, true);
  addT2Wall(tBounds.minX, depY, 190.0, 0.3, depH, 25.0, t2ClearGlassMat, true);
  addT2Wall(tBounds.minX, depY, 220.0, 0.3, depH, 25.0, t2ClearGlassMat, true);
  addT2Wall(tBounds.minX, depY, 250.0, 0.3, depH, 25.0, t2ClearGlassMat, true);
  addT2Wall(tBounds.minX, depY, 278.8, 0.3, depH, 22.4, t2ClearGlassMat, true);
  for (const gz of gateZs) {
    addT2Wall(tBounds.minX, depY + 4.2, gz, 0.32, depH - 4.2, 5.2, t2ClearGlassMat, false);
  }

  // =========================================================================
  // 3B-1) 1F ARRIVALS HALL & 4 ANIMATED BAGGAGE CLAIM CAROUSELS (1F 到达大厅 · 4条环形行李传送带!)
  // =========================================================================
  const baggageSuitcases = [];
  const bagCols = [0xd92638, 0x1e40af, 0xf59e0b, 0x10b981, 0x334155, 0xec4899, 0xe2e8f0];
  const carouselSpecs = [
    { x: -1096, z: 174, num: '1 号行李转盘', flight: 'MU5101 北京首都 · 正在出包' },
    { x: -1096, z: 205, num: '2 号行李转盘', flight: 'CX365 香港国际 · 正在出包' },
    { x: -1096, z: 235, num: '3 号行李转盘', flight: 'JL082 东京羽田 · 行李到达' },
    { x: -1096, z: 266, num: '4 号行李转盘', flight: 'AF111 巴黎戴高乐 · 正在出包' }
  ];
  for (let ci = 0; ci < carouselSpecs.length; ci++) {
    const cs = carouselSpecs[ci];
    // Oval stainless-steel & dark rubber baggage conveyor carousel (24m long x 6.4m wide!)
    const baseIsland = new THREE.Mesh(new THREE.BoxGeometry(20, 0.85, 3.6), roofSilverMat);
    baseIsland.position.set(cs.x, GROUND_Y + 0.45, cs.z);
    const beltTrack = new THREE.Mesh(new THREE.BoxGeometry(23.2, 0.48, 6.2), darkAluminumMat);
    beltTrack.position.set(cs.x, GROUND_Y + 0.36, cs.z);
    const chute = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 2.2), t2NavyMat);
    chute.position.set(cs.x - 10.2, GROUND_Y + 1.2, cs.z);
    group.add(baseIsland, beltTrack, chute);
    registerCollider(cs.x, cs.z, 11.8, 3.2, 1.5, GROUND_Y);

    // Overhead illuminated Baggage Claim Signboard above each carousel
    addT2Sign(cs.x + 2, 4.4, cs.z, 8.8, 1.8, Math.PI * 0.5, cs.num, cs.flight, '#0c1c36', '#ffd166');

    // 7 Animated Colorful Suitcases gliding continuously around the oval carousel!
    for (let bi = 0; bi < 7; bi++) {
      const sMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.48, 0.52),
        new THREE.MeshStandardMaterial({ color: bagCols[(bi + ci * 2) % bagCols.length], roughness: 0.32, metalness: 0.28 })
      );
      group.add(sMesh);
      baggageSuitcases.push({
        mesh: sMesh,
        cx: cs.x,
        cz: cs.z,
        rx: 10.6,
        rz: 2.55,
        phase: (bi / 7) * Math.PI * 2 + ci * 0.7,
        speed: 0.36 + (ci % 2) * 0.06
      });
    }

    // Waiting Arriving Travelers standing beside each baggage carousel!
    for (const side of [-1, 1]) {
      const arrPax = createRealisticHuman({
        isFemale: (ci + (side > 0 ? 1 : 0)) % 2 === 0,
        topColor: [0x2b4c7e, 0xd96b78, 0x3b6e5c, 0x6b4c7e][(ci + (side > 0 ? 2 : 0)) % 4],
        bottomColor: 0x1c2028,
        outfit: 'casual',
        variant: ci * 5 + (side > 0 ? 1 : 0)
      });
      arrPax.group.position.set(cs.x + side * 4.2, GROUND_Y + 0.2, cs.z + side * 4.4);
      arrPax.group.rotation.y = side > 0 ? Math.PI : 0;
      group.add(arrPax.group);
    }
  }
  // Distance-culled Interior Terminal Lighting (2 wide-radius PointLights, ONLY active when player is near T2 — preserves WebGL shader uniform budget!)
  const t2LightGroup = new THREE.Group();
  t2LightGroup.visible = false;
  const plArr = new THREE.PointLight(0xfff4e2, 26, 95, 1.15);
  plArr.position.set(-1094, GROUND_Y + 6.8, 220);
  t2LightGroup.add(plArr);
  group.add(t2LightGroup);

  // =========================================================================
  // 3C) 2F ZONE 1: CHECK-IN HALL (2F 值机大厅 · A/B/C/D 岛, x in [-1076.5 .. -1054], y = +8m)
  // =========================================================================
  const islands = [
    { z: 174, code: 'A 岛', airline: '中国东方航空 · CHINA EASTERN', col: 0xd92638 },
    { z: 204, code: 'B 岛', airline: '中国国际航空 · AIR CHINA', col: 0x1e40af },
    { z: 236, code: 'C 岛', airline: '中国南方航空 · CHINA SOUTHERN', col: 0x0284c7 },
    { z: 266, code: 'D 岛', airline: '吉祥航空 · JUNEYAO AIR', col: 0x9d174d }
  ];
  for (const isl of islands) {
    addT2Wall(-1066, depY, isl.z, 11.2, 1.15, 3.8, t2DeskMat, true);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 1.1), darkAluminumMat);
    belt.position.set(-1066, GROUND_Y + depY + 0.55, isl.z);
    const islPillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 5.2, 4.0), new THREE.MeshStandardMaterial({ color: isl.col, roughness: 0.35 }));
    islPillar.position.set(-1060.2, GROUND_Y + depY + 2.6, isl.z);
    group.add(belt, islPillar);
    addT2Sign(-1059.6, depY + 4.1, isl.z, 4.2, 1.5, Math.PI * 0.5, `值机 ${isl.code}`, isl.airline, '#0f1b30', '#ffd166');

    const agent = createRealisticHuman({ isFemale: true, topColor: isl.col, bottomColor: 0x181c26, accentColor: 0xffd166, outfit: 'uniform', variant: isl.z });
    agent.group.position.set(-1064, GROUND_Y + depY + 0.05, isl.z);
    agent.group.rotation.y = Math.PI * 0.5;
    const pax = createRealisticHuman({ isFemale: isl.z % 8 === 0, topColor: 0x3b4d6b, bottomColor: 0x1e222a, outfit: 'casual', variant: isl.z + 3 });
    pax.group.position.set(-1064, GROUND_Y + depY + 0.05, isl.z + 3.0);
    pax.group.rotation.y = Math.PI;
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 0.32), new THREE.MeshStandardMaterial({ color: 0xc0c8d4, roughness: 0.28, metalness: 0.5 }));
    bag.position.set(-1063.3, GROUND_Y + depY + 0.42, isl.z + 3.0);
    group.add(agent.group, pax.group, bag);
  }
  addT2Sign(-1075.5, depY + 6.4, 220, 14.0, 4.0, Math.PI * 0.5, '✈ 虹桥 T2 航班动态 · 2F DEPARTURES', 'MU5101 北京 18:30 | CX365 香港 18:45 | JL082 东京 19:10 | AF111 巴黎 20:00', '#0a1426', '#38e8ff');

  // --- FULL-HEIGHT PARTITION WALL A (x = -1076.5): SEPARATING CHECK-IN HALL <-> SECURITY CHECK WITH 16m CENTRAL PASSAGE! ---
  addT2Wall(-1076.5, depY, 181, 0.36, depH, 62, t2ClearGlassMat, true);  // North glass partition (z in [150..212])
  addT2Wall(-1076.5, depY, 259, 0.36, depH, 62, t2ClearGlassMat, true);  // South glass partition (z in [228..290])
  addT2Wall(-1076.5, depY + 4.8, 220, 0.38, depH - 4.8, 16.4, t2ClearGlassMat, false); // Overhead transom above 16m security portal
  for (const pz of [211.8, 228.2]) {
    const pPost = new THREE.Mesh(new THREE.BoxGeometry(0.55, depH, 0.55), darkAluminumMat);
    pPost.position.set(-1076.5, GROUND_Y + depY + depH * 0.5, pz);
    group.add(pPost);
  }
  const secPortalBar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.35, 16.6), t2CyanGlowMat);
  secPortalBar.position.set(-1076.5, GROUND_Y + depY + 4.8, 220);
  group.add(secPortalBar);

  // =========================================================================
  // 3D) 2F ZONE 2: SECURITY CHECK (2F 安全检查区 · X光机与安检门, x in [-1092 .. -1076.5], y = +8m)
  // =========================================================================
  addT2Sign(-1076.1, depY + 5.8, 220, 15.0, 2.2, Math.PI * 0.5, '安全检查入口 · SECURITY CHECK →', '请出示登机牌与身份证 · 由此通道进入安检区', '#10243e', '#ffd166');
  const secLaneZs = [180, 206, 234, 260];
  for (const sz of secLaneZs) {
    const archL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.45, 0.16), t2DeskMat);
    archL.position.set(-1084, GROUND_Y + depY + 1.24, sz - 0.75);
    const archR = archL.clone();
    archR.position.z = sz + 0.75;
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.28, 1.72), t2NavyMat);
    archTop.position.set(-1084, GROUND_Y + depY + 2.55, sz);
    const archLed = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 1.5), t2GreenMat);
    archLed.position.set(-1084, GROUND_Y + depY + 2.38, sz);
    addT2Wall(-1084, depY, sz + 3.2, 3.2, 1.55, 1.35, t2NavyMat, true);
    const xrayConv = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.82, 0.95), roofSilverMat);
    xrayConv.position.set(-1084, GROUND_Y + depY + 0.42, sz + 3.2);
    const secOfficer = createRealisticHuman({ isFemale: sz > 220, topColor: 0x1a2844, bottomColor: 0x121826, accentColor: 0x38e8ff, outfit: 'uniform', variant: sz });
    secOfficer.group.position.set(-1085.5, GROUND_Y + depY + 0.05, sz + 1.6);
    secOfficer.group.rotation.y = Math.PI * 0.5;
    group.add(archL, archR, archTop, archLed, xrayConv, secOfficer.group);
  }

  // =========================================================================
  // 3E) 2F ZONE 3: IMMIGRATION & CUSTOMS (2F 中国边检与海关通道, x in [-1105.5 .. -1092], y = +8m)
  // =========================================================================
  addT2Sign(-1093.5, depY + 5.4, 220, 16.0, 2.4, Math.PI * 0.5, '中国边检 · 中国海关  IMMIGRATION & CUSTOMS', '中国公民通道 | 外国人通道 | 自助快捷通道 E-CHANNEL', '#0c2344', '#52e5ff');
  const immZs = [176, 198, 220, 242, 264];
  for (let i = 0; i < immZs.length; i++) {
    const iz = immZs[i];
    addT2Wall(-1099, depY, iz, 2.2, 2.5, 1.8, t2NavyMat, true);
    const boothGlass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.25, 1.9), t2ClearGlassMat);
    boothGlass.position.set(-1099, GROUND_Y + depY + 1.75, iz);
    const boothCap = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 2.0), t2GoldMat);
    boothCap.position.set(-1099, GROUND_Y + depY + 2.48, iz);
    group.add(boothGlass, boothCap);
    const laneLabel = i < 2 ? '中国公民 · CHINESE' : i === 2 ? '快捷通道 · E-CHANNEL' : '中国海关 · CUSTOMS';
    addT2Sign(-1097.7, depY + 3.1, iz, 3.8, 0.95, Math.PI * 0.5, laneLabel, i >= 3 ? '无申报通道 GREEN LANE' : '请出示护照 / 登机牌', i >= 3 ? '#146b3a' : '#0f2854', '#ffffff');
  }

  // --- FULL-HEIGHT PARTITION WALL B (x = -1105.5): SEPARATING SECURITY/CUSTOMS <-> DEPARTURE LOUNGE WITH 3 CLEAR PASSAGES! ---
  // Passages at z = 186 (182..190), z = 220 (216..224), z = 254 (250..258)
  addT2Wall(-1105.5, depY, 166, 0.36, depH, 32, t2ClearGlassMat, true); // 150..182
  addT2Wall(-1105.5, depY, 203, 0.36, depH, 26, t2ClearGlassMat, true); // 190..216
  addT2Wall(-1105.5, depY, 237, 0.36, depH, 26, t2ClearGlassMat, true); // 224..250
  addT2Wall(-1105.5, depY, 274, 0.36, depH, 32, t2ClearGlassMat, true); // 258..290
  for (const passZ of [186, 220, 254]) {
    addT2Wall(-1105.5, depY + 4.4, passZ, 0.38, depH - 4.4, 8.2, t2ClearGlassMat, false);
    const pBar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 8.4), t2GoldMat);
    pBar.position.set(-1105.5, GROUND_Y + depY + 4.4, passZ);
    group.add(pBar);
  }
  addT2Sign(-1105.1, depY + 5.6, 220, 14.0, 2.0, Math.PI * 0.5, '前往候机大厅 · 登机口 G21–G24 →', 'DEPARTURE LOUNGE · SUNRISE DUTY FREE · GATES', '#0e2842', '#ffd166');

  // =========================================================================
  // 3F) 2F ZONE 4: DEPARTURE LOUNGE & SUNRISE DUTY FREE (2F 候机大厅与日上免税店, x in [-1124 .. -1105.5], y = +8m)
  // =========================================================================
  addT2Wall(-1115, depY, 158, 12.0, 4.4, 7.2, t2GoldMat, true);
  addT2Sign(-1115, depY + 3.6, 161.8, 9.6, 1.8, 0, '日上免税行 · SUNRISE DUTY FREE', '美妆护肤 · 名酒香氛 · 奢侈品免税直购', '#24180c', '#ffd166');
  addT2Wall(-1115, depY, 282, 12.0, 4.4, 7.2, darkAluminumMat, true);
  addT2Sign(-1115, depY + 3.6, 278.2, 9.6, 1.8, Math.PI, 'T2 云端咖啡 & 贵宾休息室', 'STARBUCKS · VIP BUSINESS LOUNGE', '#14241c', '#4ee4a8');

  const benchMat = new THREE.MeshStandardMaterial({ color: 0x263244, roughness: 0.45 });
  for (const bz of [178, 198, 218, 238, 258]) {
    for (const bx of [-1112, -1119]) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.44, 7.6), benchMat);
      seat.position.set(bx, GROUND_Y + depY + 0.34, bz);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 7.6), benchMat);
      back.position.set(bx + 0.36, GROUND_Y + depY + 0.72, bz);
      group.add(seat, back);
    }
    const waiter = createRealisticHuman({
      isFemale: bz % 4 === 0,
      topColor: [0x2b4c7e, 0xd96b78, 0x3b6e5c, 0x6b4c7e][bz % 4],
      bottomColor: 0x1c2028,
      outfit: 'casual',
      pose: 'seated',
      variant: bz
    });
    waiter.group.position.set(-1119.1, GROUND_Y + depY + 0.52, bz - 1.2);
    waiter.group.rotation.y = -Math.PI * 0.5;
    group.add(waiter.group);
  }

  // =========================================================================
  // 3G) 2F ZONE 5: BOARDING GATES G21–G24 & ELEVATED JETWAYS (2F 登机口与廊桥, x in [-1134 .. -1124], y = +8m)
  // =========================================================================
  const gateInfos = [
    { z: 175, num: 'G21', dest: 'MU5101 北京首都 · BOARDING' },
    { z: 205, num: 'G22', dest: 'CX365 香港国际 · ON TIME' },
    { z: 235, num: 'G23', dest: 'JL082 东京羽田 · GATE OPEN' },
    { z: 265, num: 'G24', dest: 'AF111 巴黎戴高乐 · BOARDING' }
  ];
  for (const gInfo of gateInfos) {
    addT2Wall(-1128.5, depY, gInfo.z + 3.4, 1.4, 1.15, 2.8, t2NavyMat, true);
    addT2Sign(-1133.5, depY + 4.9, gInfo.z, 6.2, 1.85, Math.PI * 0.5, `登机口 ${gInfo.num}`, gInfo.dest, '#0d2240', '#ffd166');
    const gAgent = createRealisticHuman({ isFemale: true, topColor: 0x1d3560, bottomColor: 0x141a28, accentColor: 0xffd166, outfit: 'uniform', variant: gInfo.z });
    gAgent.group.position.set(-1127.4, GROUND_Y + depY + 0.05, gInfo.z + 3.4);
    gAgent.group.rotation.y = Math.PI * 0.5;
    group.add(gAgent.group);
  }

  // 2F Departure Concourse Wide-Radius Overhead Light (inside distance-culled t2LightGroup!)
  const plDep = new THREE.PointLight(0xfff4e2, 34, 115, 1.1);
  plDep.position.set(-1094, GROUND_Y + depY + 13.0, 220);
  t2LightGroup.add(plDep);

  // Iconic Hongqiao T2 Undulating Silver Wave Roof Canopies (5 sweeping aerodynamic arches above 2F!)
  for (let bay = -2; bay <= 2; bay++) {
    const waveArch = new THREE.Mesh(
      new THREE.CylinderGeometry(34, 34, tW + 6, 20, 1, false, 0, Math.PI),
      roofSilverMat
    );
    waveArch.rotation.z = Math.PI / 2;
    waveArch.scale.set(0.32, 1.0, 1.15);
    waveArch.position.set(tMidX, GROUND_Y + tH + 1.5, cz + bay * 61);
    waveArch.castShadow = true;
    group.add(waveArch);
  }

  // Giant Illuminated Bilingual Rooftop Sign: "上海虹桥国际机场 · SHANGHAI HONGQIAO T2"
  const t2SignTex = createAirportSignTexture('上海虹桥国际机场 · T2', 'SHANGHAI HONGQIAO INTERNATIONAL AIRPORT (SHA)');
  const t2SignMat = new THREE.MeshStandardMaterial({
    map: t2SignTex,
    emissiveMap: t2SignTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.45
  });
  const signE = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 42), t2SignMat);
  signE.position.set(tBounds.maxX + 0.8, GROUND_Y + tH + 7.5, cz);
  const signW = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 42), t2SignMat);
  signW.position.set(tBounds.minX - 0.8, GROUND_Y + tH + 7.5, cz);
  group.add(signE, signW);

  // 8 Elevated Boarding Jetways (高空登机廊桥 at 2F y = +8.0m) projecting West from T2 onto the Apron!
  const jetwayZs = [90, 142, 175, 205, 235, 265, 315, 355];
  for (const jz of jetwayZs) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(24, 3.6, 3.8), roofSilverMat);
    bridge.position.set(tBounds.minX - 12, GROUND_Y + depY + 1.9, jz);
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, depY + 0.2, 8), concreteMat);
    pier.position.set(tBounds.minX - 18, GROUND_Y + (depY + 0.2) * 0.5, jz);
    group.add(bridge, pier);
  }

  // Dedicated T2 Plane-Spotting Observation Deck (虹桥机场观机台 at x=-1178, z=195!)
  const obsDeck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 36), concreteMat);
  obsDeck.position.set(-1178, GROUND_Y + 0.18, 195);
  obsDeck.receiveShadow = true;
  group.add(obsDeck);

  const glassGuardMat = new THREE.MeshStandardMaterial({
    color: 0x9ceeff,
    transparent: true,
    opacity: 0.32,
    roughness: 0.12,
    metalness: 0.6,
    side: THREE.DoubleSide
  });
  const obsRail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.25, 36), glassGuardMat);
  obsRail.position.set(-1185.8, GROUND_Y + 0.9, 195);
  group.add(obsRail);

  const obsSignTex = createAirportSignTexture('✈ 虹桥机场观机台', 'RUNWAY 36R / 36L · 实时观赏客机起降', '#0b182e', '#ffe066');
  const obsBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 2.2, 7.6),
    new THREE.MeshBasicMaterial({ map: obsSignTex })
  );
  obsBoard.position.set(-1172, GROUND_Y + 2.3, 211);
  obsBoard.rotation.y = -0.35;
  group.add(obsBoard);

  // =========================================================================
  // 4. ICONIC HONGQIAO AIR TRAFFIC CONTROL TOWER (虹桥空管塔台 — 旋转雷达!)
  // =========================================================================
  const atcX = -1148;
  const atcZ = 14;
  const atcGroup = new THREE.Group();
  atcGroup.position.set(atcX, GROUND_Y, atcZ);

  const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 7.6, 52, 14), roofSilverMat);
  atcShaft.position.y = 26;
  atcShaft.castShadow = true;
  atcGroup.add(atcShaft);

  // Flared 360° Glowing Teal Control Cab
  const atcCabBase = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 6.2, 5.5, 14), roofSilverMat);
  atcCabBase.position.y = 54.5;
  const atcCabGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(12.6, 11.2, 5.8, 14),
    new THREE.MeshStandardMaterial({
      color: 0x2688a8,
      emissive: 0x1ee2ff,
      emissiveIntensity: 0.75,
      roughness: 0.15,
      metalness: 0.78
    })
  );
  atcCabGlass.position.y = 60.0;
  const atcRoof = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 13.0, 2.8, 14), roofSilverMat);
  atcRoof.position.y = 64.2;
  atcGroup.add(atcCabBase, atcCabGlass, atcRoof);

  // Continuously Rotating Airport Surface Radar Dish on Tower Roof!
  const radarPivot = new THREE.Group();
  radarPivot.position.y = 67.2;
  const radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 2.4, 8), concreteMat);
  const radarDish = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.3, 0.45), roofSilverMat);
  radarDish.position.y = 1.4;
  radarPivot.add(radarMast, radarDish);
  atcGroup.add(radarPivot);

  const atcBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.8, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xff2036 })
  );
  atcBeacon.position.y = 70.4;
  atcGroup.add(atcBeacon);

  group.add(atcGroup);
  registerCollider(atcX, atcZ, 8, 8, 66, GROUND_Y);

  // =========================================================================
  // 5. PARKED SHANGHAI FLEET AT T2 GATES + 4 LIVE TAKEOFF & LANDING AIRLINERS!
  // =========================================================================
  const LIVERIES = [
    { name: '中国东方航空', tailColor: 0xd91c34, stripeColor: 0x15469e }, // China Eastern
    { name: '上海航空', tailColor: 0xc8162a, stripeColor: 0xf0b83a },     // Shanghai Airlines
    { name: '中国国航', tailColor: 0xe02234, stripeColor: 0x1656b8 },     // Air China
    { name: '春秋航空', tailColor: 0x16a34a, stripeColor: 0x22c55e }      // Spring Airlines
  ];

  // 4 Parked Commercial Jets right at the T2 Jetways!
  const parkedZs = [90, 142, 252, 305];
  parkedZs.forEach((pz, i) => {
    const pJet = createAirlinerModel(LIVERIES[i % LIVERIES.length]);
    pJet.group.position.set(terminalX - 66, GROUND_Y + 0.1, pz);
    pJet.group.rotation.y = -Math.PI / 2; // Nose parked facing East toward T2 jetway!
    pJet.landLight.visible = false;
    group.add(pJet.group);
  });

  // 4 Active Staggered Airliners (2 Taking Off on Runway 36R, 2 Landing on Runway 36L & 36R!)
  // So EVERY ~8 seconds an airliner roars off the runway or touches down with white tire smoke!
  const smokeTex = createTouchdownSmokeTexture();
  const activeFlights = [
    { role: 'takeoff', runwayX: runwayEastX, phase: 0.08, cycleDur: 34, livery: LIVERIES[0] },
    { role: 'landing', runwayX: runwayWestX, phase: 0.25, cycleDur: 36, livery: LIVERIES[1] },
    { role: 'takeoff', runwayX: runwayEastX, phase: 0.58, cycleDur: 34, livery: LIVERIES[2] },
    { role: 'landing', runwayX: runwayEastX, phase: 0.78, cycleDur: 38, livery: LIVERIES[3] }
  ].map((cfg) => {
    const model = createAirlinerModel(cfg.livery);
    group.add(model.group);

    // Touchdown white tire smoke puffs for landing aircraft!
    const smokeSprites = [];
    if (cfg.role === 'landing') {
      for (let k = 0; k < 4; k++) {
        const sMat = new THREE.SpriteMaterial({
          map: smokeTex,
          transparent: true,
          opacity: 0,
          depthWrite: false
        });
        const sp = new THREE.Sprite(sMat);
        sp.scale.set(14, 7, 1);
        group.add(sp);
        smokeSprites.push({ sp, offsetZ: k * 8, offsetX: (k % 2 === 0 ? -1 : 1) * 3.2 });
      }
    }
    return { ...cfg, model, smokeSprites };
  });

  // Subtle Spatial Jet Engine Rumble Audio Node (activates gently when watching jets up close!)
  let jetNoiseGain = null;
  let jetFilter = null;
  function ensureJetAudio() {
    const ctx = soundEngine?.ctx;
    if (!ctx || jetNoiseGain) return;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    jetFilter = ctx.createBiquadFilter();
    jetFilter.type = 'bandpass';
    jetFilter.frequency.value = 260;
    jetFilter.Q.value = 0.75;
    jetNoiseGain = ctx.createGain();
    jetNoiseGain.gain.value = 0;
    src.connect(jetFilter);
    jetFilter.connect(jetNoiseGain);
    jetNoiseGain.connect(ctx.destination);
    src.start();
  }

  scene.add(group);

  return {
    group,
    update(dt, time, nightFactor, playerPos) {
      // 1. Rotate ATC Tower Radar & blink aviation beacon
      radarPivot.rotation.y = time * 1.15;
      atcBeacon.visible = Math.sin(time * 3.2) > 0;

      // 2. Pulse Sequential Approach Lighting System (ALS "跑道引入跑马灯")!
      const rabbitIdx = Math.floor(time * 11) % 8;
      for (const st of alsStrobes) {
        const isLit = st.idx === rabbitIdx;
        st.mat.color.setHex(isLit ? 0xffffff : nightFactor > 0.3 ? 0x447799 : 0x667788);
      }
      termWallMat.emissiveIntensity = THREE.MathUtils.lerp(0.12, 0.85, nightFactor);

      // 3. Animate 4 Commercial Airliners (Realistic Takeoffs & Landings!)
      let closestJetDist = 9999;
      const strobeFlash = (time % 1.15) < 0.09;
      const beaconFlash = (time % 1.4) < 0.16;

      for (const fl of activeFlights) {
        const u = ((time / fl.cycleDur) + fl.phase) % 1;
        const m = fl.model;
        m.strobeL.visible = strobeFlash;
        m.strobeR.visible = strobeFlash;
        m.bellyBeacon.visible = beaconFlash;

        let x = fl.runwayX;
        let y = GROUND_Y + 0.1;
        let z = 0;
        let pitch = 0;
        let roll = 0;
        let yaw = 0;
        let gearDown = true;

        if (fl.role === 'takeoff') {
          // TAKEOFF CYCLE (Runway 36R heading North, -Z!):
          // 0.00..0.08: Line-up & spool-up at South threshold (z = 540)
          // 0.08..0.44: Smooth quadratic takeoff acceleration roll (z = 540 -> -20)
          // 0.44..0.58: Dramatic rotation & liftoff right in front of T2 Observation Deck!
          // 0.58..1.00: Climb-out to 280m altitude & graceful banking turn West!
          if (u < 0.08) {
            const p = u / 0.08;
            z = 665 - p * 25;
            y = GROUND_Y + 0.1;
          } else if (u < 0.44) {
            const p = (u - 0.08) / 0.36;
            z = 640 - p * p * 560; // authentic accelerating roll!
            y = GROUND_Y + 0.1;
            if (p > 0.84) {
              // Begin nose rotation right near z ~ +160..+80 in front of T2!
              pitch = ((p - 0.84) / 0.16) * 0.22;
            }
          } else {
            const p = (u - 0.44) / 0.56;
            const climbSpeedZ = 1120;
            z = 80 - p * climbSpeedZ;
            y = GROUND_Y + 0.1 + Math.pow(p, 1.38) * 290;
            pitch = THREE.MathUtils.lerp(0.22, 0.15, p);
            gearDown = p < 0.18; // retract landing gear cleanly after liftoff!
            // Graceful left (West) departure bank once safely airborne
            if (p > 0.32) {
              const bp = (p - 0.32) / 0.68;
              x = fl.runwayX - bp * bp * 260;
              yaw = bp * 0.32;
              roll = Math.sin(bp * Math.PI) * 0.26;
            }
          }
          m.landLight.visible = y < 140;
        } else {
          // LANDING CYCLE (Final approach from South sky -> Touchdown w/ White Smoke -> Rollout -> Taxi off!):
          if (u < 0.46) {
            const p = u / 0.46;
            z = THREE.MathUtils.lerp(1460, 530, p);
            y = GROUND_Y + THREE.MathUtils.lerp(215, 5.5, p);
            pitch = 0.055; // realistic nose-up approach attitude!
            gearDown = p > 0.25;
            m.landLight.visible = true;
          } else if (u < 0.54) {
            const p = (u - 0.46) / 0.08;
            z = THREE.MathUtils.lerp(530, 420, p);
            y = GROUND_Y + 0.1 + Math.pow(1 - p, 2) * 5.4;
            pitch = THREE.MathUtils.lerp(0.11, 0.0, p); // gentle flare & nosewheel settle!
            gearDown = true;
            m.landLight.visible = true;
          } else if (u < 0.88) {
            const p = (u - 0.54) / 0.34;
            // Realistic quadratic deceleration along runway
            const decel = 1 - Math.pow(1 - p, 1.7);
            z = THREE.MathUtils.lerp(420, -40, decel);
            y = GROUND_Y + 0.1;
            gearDown = true;
            m.landLight.visible = p < 0.5;
          } else {
            const p = (u - 0.88) / 0.12;
            const turn = Math.min(1, p * 1.4);
            x = fl.runwayX + turn * 48;
            z = -40 - (1 - turn) * 10;
            yaw = -turn * (Math.PI * 0.45);
            y = GROUND_Y + 0.1;
            gearDown = true;
            m.landLight.visible = false;
          }

          // Animate billowing white touchdown tire smoke puffs right after touchdown (u in 0.50..0.64)!
          const smokePhase = (u - 0.50) / 0.14;
          for (const sm of fl.smokeSprites) {
            if (smokePhase > 0 && smokePhase < 1) {
              sm.sp.position.set(fl.runwayX + sm.offsetX, GROUND_Y + 1.8 + smokePhase * 4.5, 450 - sm.offsetZ);
              sm.sp.scale.set(10 + smokePhase * 16, 5 + smokePhase * 8, 1);
              sm.sp.material.opacity = Math.sin(smokePhase * Math.PI) * 0.65;
            } else {
              sm.sp.material.opacity = 0;
            }
          }
        }

        m.group.position.set(x, y, z);
        m.group.rotation.order = 'YXZ';
        m.group.rotation.set(pitch, yaw, roll);
        m.gearGroup.visible = gearDown;

        if (playerPos) {
          const d = Math.hypot(playerPos.x - x, playerPos.y - y, playerPos.z - z);
          if (d < closestJetDist) closestJetDist = d;
        }
      }

      // 0. Distance-culled T2 interior lights + Automatic Doors + Animated Baggage Carousels!
      t2LightGroup.visible = Boolean(playerPos) && Math.hypot(playerPos.x - tMidX, playerPos.z - tMidZ) < 120;
      for (const td of t2AutoDoors) {
        const distD = playerPos ? Math.hypot(playerPos.x - tBounds.maxX, playerPos.z - td.z) : 999;
        const onThisFloor = !playerPos || Math.abs(playerPos.y - (GROUND_Y + td.y)) < 3.8;
        const targetOpen = distD < 8.5 && onThisFloor ? 1 : 0;
        td.open = THREE.MathUtils.lerp(td.open, targetOpen, Math.min(1, dt * 6.0));
        td.dL.position.z = td.z - 2.0 - td.open * 2.8;
        td.dR.position.z = td.z + 2.0 + td.open * 2.8;
      }
      for (const bag of baggageSuitcases) {
        const a = time * bag.speed + bag.phase;
        bag.mesh.position.set(bag.cx + Math.cos(a) * bag.rx, GROUND_Y + 0.84, bag.cz + Math.sin(a) * bag.rz);
        bag.mesh.rotation.y = -a;
      }

      // 4. Subtle Realistic Spatial Jet Turbine Rumble when plane-spotting at Hongqiao!
      if (soundEngine?.ctx && soundEngine.enabled && closestJetDist < 340) {
        ensureJetAudio();
        if (jetNoiseGain) {
          const prox = Math.pow(Math.max(0, 1 - closestJetDist / 340), 1.7);
          jetNoiseGain.gain.setTargetAtTime(prox * 0.24, soundEngine.ctx.currentTime, 0.14);
          jetFilter.frequency.setTargetAtTime(190 + prox * 360, soundEngine.ctx.currentTime, 0.14);
        }
      } else if (jetNoiseGain && soundEngine?.ctx) {
        jetNoiseGain.gain.setTargetAtTime(0, soundEngine.ctx.currentTime, 0.18);
      }
    }
  };
}
