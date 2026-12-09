import * as THREE from 'three';
import { GROUND_Y, getRiverBanks } from './config.js';
import { createMetroSignTexture, createBusShelterAdTexture } from './textures.js';

export function buildStreetProps(scene) {
  const group = new THREE.Group();
  group.name = 'ShanghaiStreetProps';

  const dummy = new THREE.Object3D();

  // =========================================================================
  // 1. INSTANCED WHITE MOTORIZED / NON-MOTORIZED LANE BARRIERS (白色机非隔离护栏)
  // =========================================================================
  const whiteRailMat = new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.35, metalness: 0.55 });
  const warnBaseMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.7 });
  const reflectMat = new THREE.MeshStandardMaterial({
    color: 0xffd24c,
    emissive: 0xffb824,
    emissiveIntensity: 0.9
  });

  const barrierPlacements = [];
  function isAtCrosswalkZ(z) {
    return (
      Math.abs(z + 210) < 17 ||
      Math.abs(z + 60) < 17 ||
      Math.abs(z - 40) < 17 ||
      Math.abs(z - 165) < 17 ||
      Math.abs(z - 320) < 17
    );
  }

  // Along Zhongshan East 1st Road (separating motor lanes from bike/curb lanes — aligned smoothly to river curve!)
  for (let z = -265; z <= 340; z += 6) {
    if (isAtCrosswalkZ(z + 3)) continue;
    const w0 = getRiverBanks(z).west;
    const w1 = getRiverBanks(z + 6).west;
    const rotW = Math.atan2(w1 - w0, 6);
    const lenScaleW = (Math.hypot(w1 - w0, 6) + 0.08) / 6.0;
    const wMid = (w0 + w1) * 0.5;
    barrierPlacements.push({ x: wMid - 22.8, z: z + 3, rotY: rotW, lenScale: lenScaleW });
    barrierPlacements.push({ x: wMid - 41.2, z: z + 3, rotY: rotW, lenScale: lenScaleW });
  }
  // Along Binjiang Avenue (Pudong waterfront — aligned smoothly to river curve & clear of Beach Underpass Tunnel!)
  for (let z = -228; z <= 310; z += 6) {
    if (isAtCrosswalkZ(z + 3)) continue;
    const e0 = getRiverBanks(z).east;
    const e1 = getRiverBanks(z + 6).east;
    const rotE = Math.atan2(e1 - e0, 6);
    const lenScaleE = (Math.hypot(e1 - e0, 6) + 0.08) / 6.0;
    const eMid = (e0 + e1) * 0.5;
    barrierPlacements.push({ x: eMid + 29.0, z: z + 3, rotY: rotE, lenScale: lenScaleE });
    barrierPlacements.push({ x: eMid + 47.0, z: z + 3, rotY: rotE, lenScale: lenScaleE });
  }
  // Along Nanjing East Road & Yan'an Surface Road (East-West)
  for (let x = -230; x >= -820; x -= 6) {
    if (Math.abs(x + 320) < 17 || Math.abs(x + 490) < 28 || Math.abs(x + 680) < 17) continue;
    barrierPlacements.push({ x, z: -50.2, rotY: Math.PI / 2, lenScale: 1.01 });
    barrierPlacements.push({ x, z: -69.8, rotY: Math.PI / 2, lenScale: 1.01 });
    barrierPlacements.push({ x, z: 154.5, rotY: Math.PI / 2, lenScale: 1.01 });
    barrierPlacements.push({ x, z: 175.5, rotY: Math.PI / 2, lenScale: 1.01 });
  }

  const bCount = barrierPlacements.length;
  const topBarGeo = new THREE.BoxGeometry(0.11, 0.1, 6.0);
  const botBarGeo = new THREE.BoxGeometry(0.09, 0.08, 6.0);
  const picketGeo = new THREE.BoxGeometry(0.07, 0.72, 0.07);
  const baseBlockGeo = new THREE.BoxGeometry(0.32, 0.18, 0.42);
  const reflectBandGeo = new THREE.BoxGeometry(0.14, 0.16, 0.14);

  const bTopInst = new THREE.InstancedMesh(topBarGeo, whiteRailMat, bCount);
  const bBotInst = new THREE.InstancedMesh(botBarGeo, whiteRailMat, bCount);
  const bBaseInst = new THREE.InstancedMesh(baseBlockGeo, warnBaseMat, bCount);
  const bReflInst = new THREE.InstancedMesh(reflectBandGeo, reflectMat, bCount);
  const bPicketInst = new THREE.InstancedMesh(picketGeo, whiteRailMat, bCount * 3);

  barrierPlacements.forEach((bp, i) => {
    const ls = bp.lenScale || 1.01;
    dummy.rotation.set(0, bp.rotY, 0);
    dummy.scale.set(1, 1, ls);

    dummy.position.set(bp.x, GROUND_Y + 0.94, bp.z);
    dummy.updateMatrix();
    bTopInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(bp.x, GROUND_Y + 0.28, bp.z);
    dummy.updateMatrix();
    bBotInst.setMatrixAt(i, dummy.matrix);

    dummy.scale.set(1, 1, 1);
    dummy.position.set(bp.x, GROUND_Y + 0.11, bp.z);
    dummy.updateMatrix();
    bBaseInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(bp.x, GROUND_Y + 0.82, bp.z);
    dummy.updateMatrix();
    bReflInst.setMatrixAt(i, dummy.matrix);

    // 3 vertical pickets per barrier panel
    const dx = Math.sin(bp.rotY);
    const dz = Math.cos(bp.rotY);
    for (let k = -1; k <= 1; k++) {
      dummy.position.set(bp.x + dx * k * 1.85, GROUND_Y + 0.6, bp.z + dz * k * 1.85);
      dummy.updateMatrix();
      bPicketInst.setMatrixAt(i * 3 + (k + 1), dummy.matrix);
    }
  });
  group.add(bTopInst, bBotInst, bBaseInst, bReflInst, bPicketInst);

  // =========================================================================
  // 2. LUXURY INSTANCED CENTRAL MEDIAN PLANTERS (海派高定花岗岩×香槟金灯带绿化花箱!)
  // =========================================================================
  const planterCurbMat = new THREE.MeshStandardMaterial({ color: 0x262b34, roughness: 0.48, metalness: 0.25 });
  const planterGoldMat = new THREE.MeshStandardMaterial({ color: 0xdab86e, roughness: 0.28, metalness: 0.85 });
  const planterLedMat = new THREE.MeshStandardMaterial({
    color: 0xffe29a,
    emissive: 0xffb84d,
    emissiveIntensity: 1.55,
    roughness: 0.25
  });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x1e4d2b, roughness: 0.84 });
  const topiaryMat = new THREE.MeshStandardMaterial({ color: 0x2a6638, roughness: 0.78 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62 });

  const medianPlacements = [];
  // Century Avenue grand landscaped central green median!
  const cDx = 635;
  const cDz = 285;
  const cAngle = Math.atan2(cDx, cDz);
  for (let t = 0.09; t <= 0.94; t += 0.032) {
    medianPlacements.push({
      x: 285 + t * cDx,
      z: -35 + t * cDz,
      rotY: cAngle,
      len: 14
    });
  }
  // Zhongshan East 1st Road & Binjiang Avenue central median planters (100% tangent-aligned to river curve!)
  for (let z = -255; z <= 300; z += 18) {
    if (isAtCrosswalkZ(z) || Math.abs(z - 115) < 18) continue;
    const bPrev = getRiverBanks(z - 5);
    const bNow = getRiverBanks(z);
    const bNext = getRiverBanks(z + 5);
    const rotW = Math.atan2(bNext.west - bPrev.west, 10);
    medianPlacements.push({ x: bNow.west - 32, z, rotY: rotW, len: 10 });
    if (z >= -222) {
      const rotE = Math.atan2(bNext.east - bPrev.east, 10);
      medianPlacements.push({ x: bNow.east + 38, z, rotY: rotE, len: 10 });
    }
  }
  // Yan'an Surface Road under-viaduct landscaped planters
  for (let x = -240; x >= -820; x -= 20) {
    if (Math.abs(x + 320) < 20 || Math.abs(x + 490) < 34 || Math.abs(x + 680) < 20) continue;
    medianPlacements.push({ x, z: 165, rotY: Math.PI / 2, len: 11 });
  }

  const mCount = medianPlacements.length;
  const curbBoxGeo = new THREE.BoxGeometry(1.42, 0.44, 1);
  const goldTrimGeo = new THREE.BoxGeometry(1.50, 0.075, 1.015);
  const ledStripGeo = new THREE.BoxGeometry(1.46, 0.045, 0.96);
  const hedgeGeo = new THREE.BoxGeometry(1.06, 0.46, 0.90);
  const topiaryGeo = new THREE.SphereGeometry(0.42, 10, 8);
  const bloomGeo = new THREE.SphereGeometry(0.16, 8, 6);

  const mCurbInst = new THREE.InstancedMesh(curbBoxGeo, planterCurbMat, mCount);
  const mGoldInst = new THREE.InstancedMesh(goldTrimGeo, planterGoldMat, mCount);
  const mLedInst = new THREE.InstancedMesh(ledStripGeo, planterLedMat, mCount);
  const mHedgeInst = new THREE.InstancedMesh(hedgeGeo, hedgeMat, mCount);
  const mTopiaryInst = new THREE.InstancedMesh(topiaryGeo, topiaryMat, mCount * 3);
  const mBloomInst = new THREE.InstancedMesh(bloomGeo, flowerMat, mCount * 6);
  // Refined Parisian/Bund seasonal botanical palette (ivory white, blush rose, champagne gold)
  const bloomColors = [0xfff4e8, 0xf7a8be, 0xf2d18c, 0xffd6e0];
  const bCol = new THREE.Color();

  medianPlacements.forEach((mp, i) => {
    dummy.rotation.set(0, mp.rotY, 0);
    dummy.scale.set(1, 1, mp.len);

    // Dark polished granite planter body
    dummy.position.set(mp.x, GROUND_Y + 0.28, mp.z);
    dummy.updateMatrix();
    mCurbInst.setMatrixAt(i, dummy.matrix);

    // Brushed champagne-gold architectural rim coping
    dummy.position.set(mp.x, GROUND_Y + 0.51, mp.z);
    dummy.updateMatrix();
    mGoldInst.setMatrixAt(i, dummy.matrix);

    // Subtle warm-amber recessed LED underglow strip along base
    dummy.position.set(mp.x, GROUND_Y + 0.14, mp.z);
    dummy.updateMatrix();
    mLedInst.setMatrixAt(i, dummy.matrix);

    // Trimmed lush boxwood base hedge
    dummy.position.set(mp.x, GROUND_Y + 0.72, mp.z);
    dummy.updateMatrix();
    mHedgeInst.setMatrixAt(i, dummy.matrix);

    const dx = Math.sin(mp.rotY);
    const dz = Math.cos(mp.rotY);
    const rx = Math.cos(mp.rotY);
    const rz = -Math.sin(mp.rotY);

    // 3 Sculpted ornamental spherical topiary shrubs per planter!
    for (let t = 0; t < 3; t++) {
      const off = (t - 1) * (mp.len * 0.30);
      const sc = t === 1 ? 1.12 : 0.92;
      dummy.position.set(mp.x + dx * off, GROUND_Y + 1.12 + (t === 1 ? 0.08 : 0), mp.z + dz * off);
      dummy.scale.set(sc, sc * 0.95, sc);
      dummy.updateMatrix();
      mTopiaryInst.setMatrixAt(i * 3 + t, dummy.matrix);
    }

    // 6 Delicate paired seasonal floral accents tucked organically along the boxwood border!
    for (let k = 0; k < 6; k++) {
      const off = ((k / 5) - 0.5) * (mp.len * 0.78);
      const side = (k % 2 === 0 ? 1 : -1) * 0.28;
      dummy.position.set(
        mp.x + dx * off + rx * side,
        GROUND_Y + 0.96,
        mp.z + dz * off + rz * side
      );
      dummy.scale.set(1.15, 0.65, 1.15);
      dummy.updateMatrix();
      mBloomInst.setMatrixAt(i * 6 + k, dummy.matrix);
      bCol.setHex(bloomColors[(i + k) % bloomColors.length]);
      mBloomInst.setColorAt(i * 6 + k, bCol);
    }
  });
  mBloomInst.instanceColor.needsUpdate = true;
  group.add(mCurbInst, mGoldInst, mLedInst, mHedgeInst, mTopiaryInst, mBloomInst);

  // =========================================================================
  // 3. INSTANCED SHANGHAI CAST-IRON MANHOLE COVERS (城市道路与人行道井盖)
  // =========================================================================
  const manholeMat = new THREE.MeshStandardMaterial({
    color: 0x353942,
    roughness: 0.65,
    metalness: 0.72
  });
  const manholeRingMat = new THREE.MeshStandardMaterial({
    color: 0x4b515e,
    roughness: 0.55,
    metalness: 0.8
  });

  const manholeCoords = [];
  for (let z = -260; z <= 320; z += 26) {
    const { west, east } = getRiverBanks(z);
    manholeCoords.push({ x: west - 26.5, z });
    manholeCoords.push({ x: west - 37.5, z: z + 13 });
    if (z >= -226) {
      manholeCoords.push({ x: east + 33, z });
      manholeCoords.push({ x: east + 43, z: z + 13 });
    }
  }
  for (let x = -235; x >= -780; x -= 28) {
    manholeCoords.push({ x, z: -55.5 });
    manholeCoords.push({ x: x - 14, z: -64.5 });
    manholeCoords.push({ x, z: 159.5 });
  }

  const mhGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.04, 14);
  const mhRimGeo = new THREE.TorusGeometry(0.44, 0.045, 6, 14);
  mhRimGeo.rotateX(Math.PI / 2);

  const mhInst = new THREE.InstancedMesh(mhGeo, manholeMat, manholeCoords.length);
  const mhRimInst = new THREE.InstancedMesh(mhRimGeo, manholeRingMat, manholeCoords.length);

  manholeCoords.forEach((mc, i) => {
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(mc.x, GROUND_Y + 0.115, mc.z);
    dummy.updateMatrix();
    mhInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(mc.x, GROUND_Y + 0.132, mc.z);
    dummy.updateMatrix();
    mhRimInst.setMatrixAt(i, dummy.matrix);
  });
  group.add(mhInst, mhRimInst);

  // =========================================================================
  // 4. INSTANCED SHANGHAI BUS SHELTERS (上海特色公交站台 + 发光灯箱)
  // =========================================================================
  const shelterSpecs = [
    // Zhongshan East 1st Road (Bund side)
    { x: getRiverBanks(-110).west - 45.2, z: -110, rotY: Math.PI / 2 },
    { x: getRiverBanks(-10).west - 45.2, z: -10, rotY: Math.PI / 2 },
    { x: getRiverBanks(85).west - 45.2, z: 85, rotY: Math.PI / 2 },
    { x: getRiverBanks(230).west - 45.2, z: 230, rotY: Math.PI / 2 },
    // Nanjing East Road
    { x: -290, z: -45.5, rotY: 0 },
    { x: -415, z: -74.5, rotY: Math.PI },
    { x: -570, z: -45.5, rotY: 0 },
    // Yan'an Road
    { x: -380, z: 151.5, rotY: 0 },
    { x: -590, z: 178.5, rotY: Math.PI },
    // Lujiazui Binjiang & Century Avenue
    { x: getRiverBanks(-95).east + 50.8, z: -95, rotY: -Math.PI / 2 },
    { x: getRiverBanks(55).east + 50.8, z: 55, rotY: -Math.PI / 2 },
    { x: getRiverBanks(220).east + 50.8, z: 220, rotY: -Math.PI / 2 },
    { x: 430, z: 12, rotY: Math.atan2(635, 285) - Math.PI / 2 },
    { x: 560, z: 112, rotY: Math.atan2(635, 285) + Math.PI / 2 }
  ];

  const sCount = shelterSpecs.length;
  const shelterSteelMat = new THREE.MeshStandardMaterial({ color: 0x26303d, roughness: 0.38, metalness: 0.72 });
  const shelterGlassMat = new THREE.MeshStandardMaterial({
    color: 0x8cc8e6,
    roughness: 0.12,
    metalness: 0.5,
    transparent: true,
    opacity: 0.45
  });
  const adTex = createBusShelterAdTexture();
  const shelterAdMat = new THREE.MeshStandardMaterial({
    map: adTex,
    emissiveMap: adTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.3,
    roughness: 0.25
  });
  const busPoleRedMat = new THREE.MeshStandardMaterial({ color: 0xc81f32, roughness: 0.4 });

  const sRoofInst = new THREE.InstancedMesh(new THREE.BoxGeometry(6.8, 0.22, 2.3), shelterSteelMat, sCount);
  const sBackInst = new THREE.InstancedMesh(new THREE.BoxGeometry(6.4, 2.7, 0.1), shelterGlassMat, sCount);
  const sBenchInst = new THREE.InstancedMesh(new THREE.BoxGeometry(3.8, 0.14, 0.58), shelterSteelMat, sCount);
  const sAdInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 2.25, 0.26), shelterAdMat, sCount);
  const sPoleInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.09, 3.1, 8), busPoleRedMat, sCount);

  shelterSpecs.forEach((sp, i) => {
    const sinY = Math.sin(sp.rotY);
    const cosY = Math.cos(sp.rotY);
    const localToWorld = (lx, ly, lz) => [
      sp.x + lx * cosY + lz * sinY,
      GROUND_Y + ly,
      sp.z - lx * sinY + lz * cosY
    ];

    dummy.rotation.set(0, sp.rotY, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(...localToWorld(0, 3.05, 0));
    dummy.updateMatrix();
    sRoofInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(...localToWorld(0, 1.55, -0.9));
    dummy.updateMatrix();
    sBackInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(...localToWorld(-0.75, 0.55, -0.45));
    dummy.updateMatrix();
    sBenchInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(...localToWorld(2.25, 1.48, -0.78));
    dummy.updateMatrix();
    sAdInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(...localToWorld(-3.55, 1.55, 0.65));
    dummy.updateMatrix();
    sPoleInst.setMatrixAt(i, dummy.matrix);
  });
  group.add(sRoofInst, sBackInst, sBenchInst, sAdInst, sPoleInst);

  // =========================================================================
  // 5. SHANGHAI METRO STATION ENTRANCES (地铁 2/10号线 南京东路站 & 2/14号线 陆家嘴站!)
  // =========================================================================
  const metroSteelMat = new THREE.MeshStandardMaterial({ color: 0x384352, roughness: 0.32, metalness: 0.78 });
  const metroGlassMat = new THREE.MeshStandardMaterial({
    color: 0xa6e4ff,
    roughness: 0.1,
    metalness: 0.65,
    transparent: true,
    opacity: 0.52
  });
  const metroInteriorMat = new THREE.MeshStandardMaterial({
    color: 0xffecc2,
    emissive: 0xffd27a,
    emissiveIntensity: 1.5
  });
  const metroEmissiveMats = [shelterAdMat, metroInteriorMat];

  function buildMetroEntrance({ x, z, rotY, cn, en, lines }) {
    const mg = new THREE.Group();
    mg.position.set(x, GROUND_Y, z);
    mg.rotation.y = rotY;

    // Iconic Arched Glass-and-Steel Shanghai Metro Canopy Pavilion (width 6.4m, depth 10.5m)
    const canopyW = 6.4;
    const canopyL = 10.5;
    const canopyH = 4.2;

    // Side glass curtain walls & steel framing ribs
    for (const sx of [-canopyW * 0.5, canopyW * 0.5]) {
      const glassWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, canopyH, canopyL), metroGlassMat);
      glassWall.position.set(sx, canopyH * 0.5, 0);
      mg.add(glassWall);

      for (let rz = -canopyL * 0.48; rz <= canopyL * 0.48; rz += 2.6) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.24, canopyH + 0.2, 0.24), metroSteelMat);
        rib.position.set(sx, canopyH * 0.5, rz);
        mg.add(rib);
      }
    }

    // Sleek slightly-curved cantilevered steel & glass roof canopy
    const roof = new THREE.Mesh(new THREE.BoxGeometry(canopyW + 1.1, 0.35, canopyL + 1.2), metroSteelMat);
    roof.position.set(0, canopyH + 0.15, 0);
    mg.add(roof);

    // Warm illuminated descending escalator/staircase well inside the portal!
    const stairGlow = new THREE.Mesh(new THREE.BoxGeometry(canopyW - 0.8, 0.2, canopyL - 1.2), metroInteriorMat);
    stairGlow.position.set(0, 0.15, -0.4);
    mg.add(stairGlow);

    // Authentic Shanghai Metro Fascia Signboard above entrance portal!
    const signTex = createMetroSignTexture(cn, en, lines);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.55,
      roughness: 0.25
    });
    metroEmissiveMats.push(signMat);

    const fascia = new THREE.Mesh(new THREE.BoxGeometry(canopyW + 0.8, 1.85, 0.35), signMat);
    fascia.position.set(0, canopyH + 0.45, canopyL * 0.5 + 0.35);
    mg.add(fascia);

    // Iconic Tall Illuminated Shanghai Metro Street Totem Pylon beside entrance!
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.2, 0.35), metroSteelMat);
    pylon.position.set(canopyW * 0.5 + 1.15, 3.1, canopyL * 0.5 + 0.2);
    mg.add(pylon);

    const pylonAccentMat = new THREE.MeshStandardMaterial({
      color: lines[0].color,
      emissive: new THREE.Color(lines[0].color),
      emissiveIntensity: 2.2
    });
    metroEmissiveMats.push(pylonAccentMat);
    const pylonGlow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.35, 0.42), pylonAccentMat);
    pylonGlow.position.set(canopyW * 0.5 + 1.15, 5.4, canopyL * 0.5 + 0.2);
    mg.add(pylonGlow);

    group.add(mg);
  }

  // 1. 南京东路站 (East Nanjing Road Station — Line 2 Green & Line 10 Lavender!)
  const njLines = [
    { num: '2', color: '#8dc63f' },
    { num: '10', color: '#b991c7' }
  ];
  buildMetroEntrance({ x: -342, z: -41, rotY: 0, cn: '南京东路站 2号口', en: 'East Nanjing Rd · Exit 2', lines: njLines });
  buildMetroEntrance({ x: -465, z: -79, rotY: Math.PI, cn: '南京东路站 7号口', en: 'East Nanjing Rd · Exit 7', lines: njLines });

  // 2. 陆家嘴站 (Lujiazui Station — Line 2 Green & Line 14 Olive!)
  const ljzLines = [
    { num: '2', color: '#8dc63f' },
    { num: '14', color: '#827a04' }
  ];
  buildMetroEntrance({ x: 232, z: -12, rotY: -Math.PI / 2, cn: '陆家嘴站 1号口', en: 'Lujiazui Station · Exit 1', lines: ljzLines });
  buildMetroEntrance({ x: 342, z: -8, rotY: Math.PI / 2, cn: '陆家嘴站 6号口', en: 'Lujiazui Station · Exit 6', lines: ljzLines });

  // =========================================================================
  // 6. CITY-WIDE SHANGHAI CANTILEVER STREETLAMPS (全城主次干道悬臂路灯 + 夜间光锥!)
  // =========================================================================
  const lampSpecs = [];
  function addLampRowLine(x1, z1, x2, z2, spacing, offset, bothSides = true) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.floor(len / spacing));
    const ux = dx / len;
    const uz = dz / len;
    // Perpendicular left normal
    const nx = -uz;
    const nz = ux;
    const baseAngle = Math.atan2(nx, nz);

    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const mx = x1 + dx * t;
      const mz = z1 + dz * t;
      // Avoid placing lamps directly inside intersections
      const nearPuxiX = Math.abs(mx + 320) < 16 || Math.abs(mx + 490) < 26 || Math.abs(mx + 680) < 16;
      const nearPuxiZ = Math.abs(mz + 210) < 16 || Math.abs(mz + 60) < 16 || Math.abs(mz - 40) < 16 || Math.abs(mz - 165) < 18 || Math.abs(mz - 320) < 16;
      if (nearPuxiX && nearPuxiZ) continue;

      // Side A: arm points inward (-normal)
      lampSpecs.push({ x: mx + nx * offset, z: mz + nz * offset, rotY: baseAngle + Math.PI });
      if (bothSides) {
        // Side B: arm points inward (+normal)
        lampSpecs.push({ x: mx - nx * offset, z: mz - nz * offset, rotY: baseAngle });
      }
    }
  }

  // Zhongshan East 1st Rd west sidewalk + Binjiang Ave east sidewalk
  for (let z = -260; z <= 340; z += 36) {
    if (isAtCrosswalkZ(z)) continue;
    const { west, east } = getRiverBanks(z);
    lampSpecs.push({ x: west - 44.5, z, rotY: Math.PI / 2 }); // Arm reaches East over road
    if (z >= -224) {
      lampSpecs.push({ x: east + 50.2, z, rotY: -Math.PI / 2 }); // Arm reaches West over road
    }
  }

  // Puxi East-West Avenues (Nanjing Rd, Yan'an Rd, Beijing Rd, Fuzhou Rd, Jinling Rd)
  addLampRowLine(-215, -60, -860, -60, 42, 12.2, true);
  addLampRowLine(-215, 165, -860, 165, 44, 13.4, true);
  addLampRowLine(-215, -210, -840, -210, 48, 9.2, true);
  addLampRowLine(-215, 40, -840, 40, 48, 9.2, true);
  addLampRowLine(-215, 320, -840, 320, 48, 9.8, true);

  // Puxi North-South Avenues (Sichuan Rd, Henan/North-South, Xizang Rd)
  addLampRowLine(-320, -275, -320, 430, 46, 10.6, true);
  addLampRowLine(-490, -275, -490, 430, 50, 11.2, true);
  addLampRowLine(-680, -275, -680, 430, 50, 10.6, true);

  // Pudong Grand Boulevards (Century Ave, Lujiazui N-S & E-W Roads)
  addLampRowLine(315, -22, 860, 224, 42, 15.6, true);
  addLampRowLine(285, 25, 285, 440, 44, 12.2, true);
  addLampRowLine(420, -270, 420, 440, 48, 11.4, true);
  addLampRowLine(585, -300, 585, 440, 52, 11.4, true);
  addLampRowLine(215, 165, 840, 165, 48, 11.4, true);
  addLampRowLine(255, -210, 840, -210, 48, 10.4, true);

  const lCount = lampSpecs.length;
  const lampPoleMat = new THREE.MeshStandardMaterial({ color: 0x2d3542, roughness: 0.4, metalness: 0.72 });
  const lampHeadMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: 0xffcc6e,
    emissiveIntensity: 2.6
  });
  const lampConeMat = new THREE.MeshBasicMaterial({
    color: 0xffd584,
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const lPoleGeo = new THREE.CylinderGeometry(0.11, 0.18, 8.6, 6);
  const lArmGeo = new THREE.CylinderGeometry(0.075, 0.095, 2.5, 6);
  lArmGeo.rotateX(Math.PI / 2);
  const lFixGeo = new THREE.BoxGeometry(0.45, 0.18, 0.92);
  const lGlowGeo = new THREE.BoxGeometry(0.38, 0.08, 0.78);
  const lConeGeo = new THREE.ConeGeometry(3.4, 8.4, 10, 1, true);

  const lPoleInst = new THREE.InstancedMesh(lPoleGeo, lampPoleMat, lCount);
  const lArmInst = new THREE.InstancedMesh(lArmGeo, lampPoleMat, lCount);
  const lFixInst = new THREE.InstancedMesh(lFixGeo, lampPoleMat, lCount);
  const lGlowInst = new THREE.InstancedMesh(lGlowGeo, lampHeadMat, lCount);
  const lConeInst = new THREE.InstancedMesh(lConeGeo, lampConeMat, lCount);

  lampSpecs.forEach((lp, i) => {
    const sx = Math.sin(lp.rotY);
    const sz = Math.cos(lp.rotY);
    dummy.rotation.set(0, lp.rotY, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(lp.x, GROUND_Y + 4.3, lp.z);
    dummy.updateMatrix();
    lPoleInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lp.x + sx * 1.2, GROUND_Y + 8.5, lp.z + sz * 1.2);
    dummy.updateMatrix();
    lArmInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lp.x + sx * 2.35, GROUND_Y + 8.52, lp.z + sz * 2.35);
    dummy.updateMatrix();
    lFixInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lp.x + sx * 2.35, GROUND_Y + 8.42, lp.z + sz * 2.35);
    dummy.updateMatrix();
    lGlowInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(lp.x + sx * 2.35, GROUND_Y + 4.2, lp.z + sz * 2.35);
    dummy.updateMatrix();
    lConeInst.setMatrixAt(i, dummy.matrix);
  });
  group.add(lPoleInst, lArmInst, lFixInst, lGlowInst, lConeInst);

  // =========================================================================
  // 7. ICONIC PARKED SHANGHAI BLUE (哈啰蓝) & YELLOW (美团黄) SHARED BIKES!
  // =========================================================================
  const bikeClusters = [
    // Right outside East Nanjing Rd Metro Exits (2/10号线)
    { x: -332, z: -45.2, dirX: 1, dirZ: 0, rotY: 0, count: 9 },
    { x: -455, z: -74.8, dirX: 1, dirZ: 0, rotY: Math.PI, count: 9 },
    // Right outside Lujiazui Metro Exits (2/14号线)
    { x: 236, z: -22, dirX: 0, dirZ: -1, rotY: -Math.PI / 2, count: 9 },
    { x: 344, z: -19, dirX: 0, dirZ: -1, rotY: Math.PI / 2, count: 9 },
    // Along The Bund Heritage Sidewalk & Bus Stops
    { x: getRiverBanks(-102).west - 46.2, z: -102, dirX: 0, dirZ: 1, rotY: Math.PI / 2, count: 8 },
    { x: getRiverBanks(0).west - 46.2, z: 0, dirX: 0, dirZ: 1, rotY: Math.PI / 2, count: 8 },
    { x: getRiverBanks(96).west - 46.2, z: 96, dirX: 0, dirZ: 1, rotY: Math.PI / 2, count: 8 },
    // Near Bund Cruise Pier entrance & Nanjing Road shops
    { x: getRiverBanks(115).west - 18.5, z: 126, dirX: 0, dirZ: 1, rotY: -Math.PI / 2, count: 7 },
    { x: -275, z: -45.8, dirX: -1, dirZ: 0, rotY: 0, count: 8 },
    { x: -405, z: -74.2, dirX: -1, dirZ: 0, rotY: Math.PI, count: 8 },
    // Along Binjiang Avenue & Century Avenue
    { x: getRiverBanks(-85).east + 51.8, z: -85, dirX: 0, dirZ: 1, rotY: -Math.PI / 2, count: 8 },
    { x: getRiverBanks(65).east + 51.8, z: 65, dirX: 0, dirZ: 1, rotY: -Math.PI / 2, count: 8 },
    { x: 444, z: 18, dirX: 0.91, dirZ: 0.41, rotY: Math.atan2(635, 285) - Math.PI / 2, count: 8 },
    { x: -370, z: 152.2, dirX: -1, dirZ: 0, rotY: 0, count: 7 }
  ];

  const bikes = [];

  for (const cl of bikeClusters) {
    // Crisp white painted Shanghai sidewalk bike-parking bay!
    const bayLen = cl.count * 0.92 + 0.8;
    const bayLines = new THREE.Mesh(
      new THREE.PlaneGeometry(bayLen, 2.0),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide
      })
    );
    bayLines.rotation.x = -Math.PI / 2;
    bayLines.rotation.z = -Math.atan2(cl.dirZ, cl.dirX);
    bayLines.position.set(
      cl.x + cl.dirX * ((cl.count - 1) * 0.46),
      GROUND_Y + 0.13,
      cl.z + cl.dirZ * ((cl.count - 1) * 0.46)
    );
    group.add(bayLines);

    for (let k = 0; k < cl.count; k++) {
      // Mix of iconic Shanghai Hellobike Blue (#159eff) & Meituan Yellow (#ffcc00) side-by-side!
      const isBlue = (k + Math.floor(k / 2)) % 2 === 0;
      bikes.push({
        x: cl.x + cl.dirX * (k * 0.92),
        z: cl.z + cl.dirZ * (k * 0.92),
        rotY: cl.rotY + ((k % 3) - 1) * 0.06,
        color: isBlue ? 0x159eff : 0xffcc00
      });
    }
  }

  const bkCount = bikes.length;
  const bkFrameMat = new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.52 });
  const bkTireMat = new THREE.MeshStandardMaterial({ color: 0x181b22, roughness: 0.85 });
  const bkSilverMat = new THREE.MeshStandardMaterial({ color: 0xd6dee8, roughness: 0.3, metalness: 0.78 });

  const bkWheelGeo = new THREE.TorusGeometry(0.36, 0.052, 8, 18);
  bkWheelGeo.rotateY(Math.PI / 2);
  const bkFrameGeo = new THREE.BoxGeometry(0.11, 0.54, 1.18);
  const bkBasketGeo = new THREE.BoxGeometry(0.36, 0.28, 0.3);
  const bkBarGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.68, 6);
  bkBarGeo.rotateZ(Math.PI / 2);
  const bkSaddleGeo = new THREE.BoxGeometry(0.22, 0.08, 0.3);

  const bkWheelsInst = new THREE.InstancedMesh(bkWheelGeo, bkTireMat, bkCount * 2);
  const bkFrameInst = new THREE.InstancedMesh(bkFrameGeo, bkFrameMat, bkCount);
  const bkBasketInst = new THREE.InstancedMesh(bkBasketGeo, bkFrameMat, bkCount);
  const bkBarInst = new THREE.InstancedMesh(bkBarGeo, bkSilverMat, bkCount);
  const bkSaddleInst = new THREE.InstancedMesh(bkSaddleGeo, bkTireMat, bkCount);

  const bkCol = new THREE.Color();
  bikes.forEach((bk, i) => {
    const sinY = Math.sin(bk.rotY);
    const cosY = Math.cos(bk.rotY);
    const toW = (lx, ly, lz) => [
      bk.x + lx * cosY + lz * sinY,
      GROUND_Y + ly,
      bk.z - lx * sinY + lz * cosY
    ];

    dummy.rotation.set(0, bk.rotY, 0);
    dummy.scale.set(1, 1, 1);

    // Front & Rear tires
    dummy.position.set(...toW(0, 0.38, 0.58));
    dummy.updateMatrix();
    bkWheelsInst.setMatrixAt(i * 2, dummy.matrix);

    dummy.position.set(...toW(0, 0.38, -0.58));
    dummy.updateMatrix();
    bkWheelsInst.setMatrixAt(i * 2 + 1, dummy.matrix);

    // Colored shared-bike frame & matching iconic front basket!
    dummy.position.set(...toW(0, 0.72, 0));
    dummy.updateMatrix();
    bkFrameInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(...toW(0, 0.96, 0.56));
    dummy.updateMatrix();
    bkBasketInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(...toW(0, 1.12, 0.44));
    dummy.updateMatrix();
    bkBarInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(...toW(0, 1.04, -0.34));
    dummy.updateMatrix();
    bkSaddleInst.setMatrixAt(i, dummy.matrix);

    bkCol.setHex(bk.color);
    bkFrameInst.setColorAt(i, bkCol);
    bkBasketInst.setColorAt(i, bkCol);
  });
  bkFrameInst.instanceColor.needsUpdate = true;
  bkBasketInst.instanceColor.needsUpdate = true;
  group.add(bkWheelsInst, bkFrameInst, bkBasketInst, bkBarInst, bkSaddleInst);

  // =========================================================================
  // 6. SWEET PRINCESS BOBO "THE GIANT DIVA" ALBUM RELEASE OUTDOOR BILLBOARDS!
  //    10 Monumental Double-Sided Outdoor Ad Structures w/ Bottom LED Uplights!
  // =========================================================================
  const boboTex = new THREE.TextureLoader().load('./bobo-album.jpg');
  boboTex.colorSpace = THREE.SRGBColorSpace;
  boboTex.anisotropy = 8;

  const boboPosterMat = new THREE.MeshStandardMaterial({
    map: boboTex,
    emissiveMap: boboTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.72,
    roughness: 0.28,
    metalness: 0.08
  });
  const bbSteelMat = new THREE.MeshStandardMaterial({ color: 0x1c212c, roughness: 0.42, metalness: 0.76 });
  const bbTrimMat = new THREE.MeshStandardMaterial({
    color: 0xff82c8,
    emissive: 0xff45a8,
    emissiveIntensity: 1.4,
    roughness: 0.25
  });
  const bbLedFixtureMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e8,
    emissive: 0xffe4b8,
    emissiveIntensity: 2.8,
    roughness: 0.2
  });
  const bbUplightConeMat = new THREE.MeshBasicMaterial({
    color: 0xffd8f0,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const bbUplightCones = [];

  // 10 Iconic Shanghai Outdoor Advertising Spots (zero road/building collisions!)
  const billboardSpots = [
    // 1. Nanjing East Road Core Shopping Plaza (facing South across Nanjing Rd)
    { x: -305, z: -43, rotY: 0, w: 10.5, h: 14.0, elev: 4.8 },
    // 2. Nanjing East Road West Commercial Strip (facing North across Nanjing Rd)
    { x: -560, z: -77, rotY: Math.PI, w: 10.5, h: 14.0, elev: 4.8 },
    // 3. The Bund Waterfront Promenade South (near Cruise Pier & Yan'an Rd)
    { x: -158, z: 146, rotY: Math.PI * 0.22, w: 9.6, h: 12.8, elev: 4.2 },
    // 4. Lujiazui Mingzhu Roundabout Centerpiece Megaboard (near Oriental Pearl!)
    { x: 285, z: -10, rotY: -Math.PI * 0.25, w: 13.5, h: 18.0, elev: 5.5 },
    // 6. Lujiazui Century Avenue Financial Core (between IFC & Jin Mao!)
    { x: 410, z: 54, rotY: -Math.PI * 0.65, w: 12.0, h: 16.0, elev: 5.2 },
    // 7. Lujiazui Binjiang Waterfront Promenade (facing The Bund across Huangpu River!)
    { x: 204, z: -115, rotY: -Math.PI * 0.5, w: 11.4, h: 15.2, elev: 4.8 },
    // 8. Yan'an x North-South Dragon Pillar Interchange Roadside Giant Board
    { x: -454, z: 140, rotY: Math.PI * 0.2, w: 12.0, h: 16.0, elev: 6.5 },
    // 9. Nanpu Bridge Puxi Spiral Park Center Megaboard (towering inside the spiral loop!)
    { x: -325, z: 460, rotY: Math.PI * 0.35, w: 15.0, h: 20.0, elev: 7.5 },
    // 10. Shanghai Hongqiao Airport T2 Main Arrival Boulevard!
    { x: -1056, z: 142, rotY: Math.PI * 0.35, w: 12.6, h: 16.8, elev: 5.2 }
  ];

  const uplightConeGeo = new THREE.ConeGeometry(2.15, 7.2, 10, 1, true);
  uplightConeGeo.translate(0, 3.6, 0); // Base at bottom LED pod, fanning upward across poster!

  for (const spot of billboardSpots) {
    const bg = new THREE.Group();
    bg.position.set(spot.x, GROUND_Y, spot.z);
    bg.rotation.y = spot.rotY;

    const midY = spot.elev + spot.h * 0.5;

    // Twin heavy steel H-beam support legs anchored cleanly to ground
    for (const sx of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.68, spot.elev + 0.8, 0.78), bbSteelMat);
      leg.position.set(sx * (spot.w * 0.32), (spot.elev + 0.8) * 0.5, 0);
      leg.castShadow = true;
      bg.add(leg);
    }

    // Sleek dark metallic outer billboard cabinet + glowing pink-gold top/bottom trim
    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(spot.w + 0.7, spot.h + 0.7, 0.85), bbSteelMat);
    cabinet.position.set(0, midY, 0);
    cabinet.castShadow = true;
    bg.add(cabinet);

    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(spot.w + 0.8, 0.24, 0.96), bbTrimMat);
    topTrim.position.set(0, spot.elev + spot.h + 0.35, 0);
    const botTrim = new THREE.Mesh(new THREE.BoxGeometry(spot.w + 0.8, 0.24, 0.96), bbTrimMat);
    botTrim.position.set(0, spot.elev - 0.35, 0);
    bg.add(topTrim, botTrim);

    // Double-sided crisp 3:4 Portrait Sweet Princess Bobo Album Poster!
    const posterFront = new THREE.Mesh(new THREE.PlaneGeometry(spot.w, spot.h), boboPosterMat);
    posterFront.position.set(0, midY, 0.45);
    const posterBack = new THREE.Mesh(new THREE.PlaneGeometry(spot.w, spot.h), boboPosterMat);
    posterBack.position.set(0, midY, -0.45);
    posterBack.rotation.y = Math.PI;
    bg.add(posterFront, posterBack);

    // BOTTOM-MOUNTED LED UPLIGHT BAR & FLOODLIGHT ARRAY (底层 LED 灯向上打亮海报!) on BOTH faces!
    const ledCount = spot.w >= 12 ? 6 : 5;
    for (const side of [-1, 1]) {
      // Outrigger steel light gantry bar jutting out along the bottom edge
      const gantryZ = side * 1.65;
      const gantryBar = new THREE.Mesh(new THREE.BoxGeometry(spot.w + 0.2, 0.14, 0.14), bbSteelMat);
      gantryBar.position.set(0, spot.elev - 0.38, gantryZ);
      bg.add(gantryBar);

      // Continuous glowing bottom LED wash strip hugging the lower bezel
      const washStrip = new THREE.Mesh(new THREE.BoxGeometry(spot.w - 0.2, 0.16, 0.16), bbLedFixtureMat);
      washStrip.position.set(0, spot.elev - 0.18, side * 0.56);
      bg.add(washStrip);

      // Outrigger support struts connecting gantry bar to billboard bottom
      for (const sx of [-0.42, 0, 0.42]) {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.35), bbSteelMat);
        strut.position.set(sx * spot.w, spot.elev - 0.38, side * 1.0);
        bg.add(strut);
      }

      // Individual angled upward LED floodlight pods + soft volumetric uplight wash cones!
      for (let k = 0; k < ledCount; k++) {
        const lx = -spot.w * 0.42 + (k / Math.max(1, ledCount - 1)) * (spot.w * 0.84);
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.34), bbSteelMat);
        pod.position.set(lx, spot.elev - 0.24, gantryZ);
        pod.rotation.x = side * 0.55;
        bg.add(pod);

        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.18), bbLedFixtureMat);
        lens.position.set(lx, spot.elev - 0.14, gantryZ - side * 0.12);
        lens.rotation.x = -Math.PI / 2 + side * 0.55;
        bg.add(lens);

        const cone = new THREE.Mesh(uplightConeGeo, bbUplightConeMat);
        cone.position.set(lx, spot.elev - 0.1, gantryZ - side * 0.22);
        cone.rotation.x = -side * 0.22; // Aimed cleanly upward onto the poster!
        bg.add(cone);
        bbUplightCones.push(cone);
      }
    }

    group.add(bg);
  }

  scene.add(group);

  return {
    group,
    update(nightFactor) {
      reflectMat.emissiveIntensity = 0.2 + nightFactor * 1.1;
      lampHeadMat.emissiveIntensity = 0.15 + nightFactor * 2.8;
      lampConeMat.opacity = nightFactor * 0.036;
      lConeInst.visible = nightFactor > 0.22;
      for (const m of metroEmissiveMats) {
        m.emissiveIntensity = THREE.MathUtils.lerp(0.35, 1.65, nightFactor);
      }
      // Sweet Princess Bobo outdoor billboards glow brilliantly with bottom LED uplights at dusk/night!
      boboPosterMat.emissiveIntensity = THREE.MathUtils.lerp(0.18, 1.12, nightFactor);
      bbTrimMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 1.85, nightFactor);
      bbLedFixtureMat.emissiveIntensity = THREE.MathUtils.lerp(0.4, 3.2, nightFactor);
      bbUplightConeMat.opacity = nightFactor * 0.14;
      const showCones = nightFactor > 0.2;
      for (let i = 0; i < bbUplightCones.length; i++) {
        bbUplightCones[i].visible = showCones;
      }
    }
  };
}
