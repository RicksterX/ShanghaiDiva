import * as THREE from 'three';
import { GROUND_Y, HONGQIAO_AIRPORT, registerCollider } from './config.js';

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
  // 3. SHANGHAI HONGQIAO TERMINAL 2 (虹桥T2航站楼) + 6 JETWAYS + 观机平台!
  // =========================================================================
  const termWallMat = new THREE.MeshStandardMaterial({
    color: 0xc8d8eb,
    emissive: 0xffe4a8,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.65
  });
  const roofSilverMat = new THREE.MeshStandardMaterial({
    color: 0xe6ecf4,
    roughness: 0.35,
    metalness: 0.72
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa3b0, roughness: 0.72 });

  // Main T2 Terminal Glass Concourse Body
  const t2Body = new THREE.Mesh(new THREE.BoxGeometry(58, 22, 310), termWallMat);
  t2Body.position.set(terminalX, GROUND_Y + 11, cz);
  t2Body.castShadow = true;
  t2Body.receiveShadow = true;
  group.add(t2Body);
  registerCollider(terminalX, cz, 30, 156, 28, GROUND_Y);

  // Iconic Hongqiao T2 Undulating Silver Wave Roof Canopies (5 sweeping aerodynamic arches!)
  for (let bay = -2; bay <= 2; bay++) {
    const waveArch = new THREE.Mesh(
      new THREE.CylinderGeometry(34, 34, 62, 20, 1, false, 0, Math.PI),
      roofSilverMat
    );
    waveArch.rotation.z = Math.PI / 2;
    waveArch.scale.set(0.32, 1.0, 1.15);
    waveArch.position.set(terminalX, GROUND_Y + 21.5, cz + bay * 61);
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
  // Facing East (arrival road side) & West (runway/apron side!)
  const signE = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 42), t2SignMat);
  signE.position.set(terminalX + 29.8, GROUND_Y + 28, cz);
  const signW = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 42), t2SignMat);
  signW.position.set(terminalX - 29.8, GROUND_Y + 28, cz);
  group.add(signE, signW);

  // 6 Boarding Jetways (廊桥) projecting West from T2 onto the Apron
  const jetwayZs = [90, 142, 252, 305, 355, 30];
  for (const jz of jetwayZs) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(24, 3.6, 3.8), roofSilverMat);
    bridge.position.set(terminalX - 41, GROUND_Y + 5.8, jz);
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 4.2, 8), concreteMat);
    pier.position.set(terminalX - 48, GROUND_Y + 2.1, jz);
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
