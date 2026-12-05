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

  // Along Zhongshan East 1st Road (separating motor lanes from bike/curb lanes)
  for (let z = -265; z <= 340; z += 6) {
    if (isAtCrosswalkZ(z)) continue;
    const west = getRiverBanks(z).west;
    barrierPlacements.push({ x: west - 22.8, z, rotY: 0 });
    barrierPlacements.push({ x: west - 41.2, z, rotY: 0 });
  }
  // Along Binjiang Avenue (Pudong waterfront)
  for (let z = -245; z <= 310; z += 6) {
    if (isAtCrosswalkZ(z)) continue;
    const east = getRiverBanks(z).east;
    barrierPlacements.push({ x: east + 29.0, z, rotY: 0 });
    barrierPlacements.push({ x: east + 47.0, z, rotY: 0 });
  }
  // Along Nanjing East Road & Yan'an Surface Road (East-West)
  for (let x = -230; x >= -820; x -= 6) {
    if (Math.abs(x + 320) < 17 || Math.abs(x + 490) < 28 || Math.abs(x + 680) < 17) continue;
    barrierPlacements.push({ x, z: -50.2, rotY: Math.PI / 2 });
    barrierPlacements.push({ x, z: -69.8, rotY: Math.PI / 2 });
    barrierPlacements.push({ x, z: 154.5, rotY: Math.PI / 2 });
    barrierPlacements.push({ x, z: 175.5, rotY: Math.PI / 2 });
  }

  const bCount = barrierPlacements.length;
  const topBarGeo = new THREE.BoxGeometry(0.11, 0.1, 5.8);
  const botBarGeo = new THREE.BoxGeometry(0.09, 0.08, 5.8);
  const picketGeo = new THREE.BoxGeometry(0.07, 0.72, 0.07);
  const baseBlockGeo = new THREE.BoxGeometry(0.32, 0.18, 0.42);
  const reflectBandGeo = new THREE.BoxGeometry(0.14, 0.16, 0.14);

  const bTopInst = new THREE.InstancedMesh(topBarGeo, whiteRailMat, bCount);
  const bBotInst = new THREE.InstancedMesh(botBarGeo, whiteRailMat, bCount);
  const bBaseInst = new THREE.InstancedMesh(baseBlockGeo, warnBaseMat, bCount);
  const bReflInst = new THREE.InstancedMesh(reflectBandGeo, reflectMat, bCount);
  const bPicketInst = new THREE.InstancedMesh(picketGeo, whiteRailMat, bCount * 3);

  barrierPlacements.forEach((bp, i) => {
    dummy.rotation.set(0, bp.rotY, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(bp.x, GROUND_Y + 0.94, bp.z);
    dummy.updateMatrix();
    bTopInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(bp.x, GROUND_Y + 0.28, bp.z);
    dummy.updateMatrix();
    bBotInst.setMatrixAt(i, dummy.matrix);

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
  // 2. INSTANCED CENTRAL MEDIAN GREEN FLOWER PLANTERS (道路中央绿化隔离花坛)
  // =========================================================================
  const planterCurbMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.78 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x265c32, roughness: 0.85 });
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });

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
  // Zhongshan East 1st Road & Binjiang Avenue central median planters (clear of intersections!)
  for (let z = -255; z <= 300; z += 18) {
    if (isAtCrosswalkZ(z) || Math.abs(z - 115) < 18) continue;
    const { west, east } = getRiverBanks(z);
    medianPlacements.push({ x: west - 32, z, rotY: 0, len: 10 });
    medianPlacements.push({ x: east + 38, z, rotY: 0, len: 10 });
  }
  // Yan'an Surface Road under-viaduct landscaped planters
  for (let x = -240; x >= -820; x -= 20) {
    if (Math.abs(x + 320) < 20 || Math.abs(x + 490) < 34 || Math.abs(x + 680) < 20) continue;
    medianPlacements.push({ x, z: 165, rotY: Math.PI / 2, len: 11 });
  }

  const mCount = medianPlacements.length;
  const curbBoxGeo = new THREE.BoxGeometry(1.55, 0.42, 1);
  const hedgeGeo = new THREE.BoxGeometry(1.25, 0.68, 0.92);
  const bloomGeo = new THREE.DodecahedronGeometry(0.32, 0);

  const mCurbInst = new THREE.InstancedMesh(curbBoxGeo, planterCurbMat, mCount);
  const mHedgeInst = new THREE.InstancedMesh(hedgeGeo, hedgeMat, mCount);
  const mBloomInst = new THREE.InstancedMesh(bloomGeo, flowerMat, mCount * 4);
  const bloomColors = [0xe83b5c, 0xffc438, 0xff70a6, 0xffe478];
  const bCol = new THREE.Color();

  medianPlacements.forEach((mp, i) => {
    dummy.rotation.set(0, mp.rotY, 0);
    dummy.scale.set(1, 1, mp.len);
    dummy.position.set(mp.x, GROUND_Y + 0.25, mp.z);
    dummy.updateMatrix();
    mCurbInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(mp.x, GROUND_Y + 0.66, mp.z);
    dummy.updateMatrix();
    mHedgeInst.setMatrixAt(i, dummy.matrix);

    const dx = Math.sin(mp.rotY);
    const dz = Math.cos(mp.rotY);
    for (let k = 0; k < 4; k++) {
      const off = ((k / 3) - 0.5) * (mp.len * 0.72);
      dummy.position.set(mp.x + dx * off, GROUND_Y + 1.02, mp.z + dz * off);
      dummy.scale.set(1.1, 0.75, 1.1);
      dummy.updateMatrix();
      mBloomInst.setMatrixAt(i * 4 + k, dummy.matrix);
      bCol.setHex(bloomColors[(i + k) % bloomColors.length]);
      mBloomInst.setColorAt(i * 4 + k, bCol);
    }
  });
  mBloomInst.instanceColor.needsUpdate = true;
  group.add(mCurbInst, mHedgeInst, mBloomInst);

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
    manholeCoords.push({ x: east + 33, z });
    manholeCoords.push({ x: east + 43, z: z + 13 });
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

  scene.add(group);

  return {
    group,
    update(nightFactor) {
      reflectMat.emissiveIntensity = 0.2 + nightFactor * 1.1;
      for (const m of metroEmissiveMats) {
        m.emissiveIntensity = THREE.MathUtils.lerp(0.35, 1.65, nightFactor);
      }
    }
  };
}
