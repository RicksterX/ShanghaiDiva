import * as THREE from 'three';
import {
  GROUND_Y,
  WATER_Y,
  getRiverBanks,
  NANPU_BRIDGE,
  getNanpuBridgeHeight,
  MOBIUS_BRIDGE,
  getMobiusBridgeHeight,
  YANAN_ELEVATED
} from './config.js';

export function buildCityTraffic(scene) {
  const group = new THREE.Group();
  group.name = 'LivingTraffic';

  // =========================================================================
  // 1. REALISTIC MULTI-TYPE, MULTI-COLOR SHANGHAI ROAD VEHICLES!
  //    Types: 'sedan' | 'taxi' | 'suv' | 'bus' (Double-Decker / City Bus)
  // =========================================================================
  const vehicles = [];

  const sedanColors = [
    0xf2f4f8, // Pearl White
    0x1d232e, // Obsidian Black
    0x8b95a6, // Metallic Silver
    0x1e4e8c, // Deep Ocean Blue
    0xb82432, // Crimson Red
    0xc4a472, // Champagne Gold
    0x2c6b5e, // Forest Jade
    0x4c5464  // Graphite Grey
  ];
  const suvColors = [
    0x1b2029, 0xeaeef5, 0x3b4454, 0x183a5c, 0x5c262c, 0x264b42, 0x7b7265
  ];
  const taxiColors = [
    0x00a6a6, // Iconic Shanghai Dazhong / Qiangsheng Turquoise Taxi!
    0x1fb5a8, // Mint Teal Taxi
    0xe6b422  // Classic Golden-Yellow Taxi
  ];
  const busColors = [
    0xc81e30, // Iconic Red Shanghai Bund Double-Decker Sightseeing Bus!
    0x1d72b8  // Classic Shanghai Sky-Blue Electric City Bus
  ];

  function addCarRoute(routeType, count, speedRange, laneOffset, dir) {
    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      let kind = 'sedan';
      let color = sedanColors[Math.floor(Math.random() * sedanColors.length)];

      // Realistic Shanghai fleet mix: ~44% Sedans/EVs, ~24% SUVs/MPVs, ~22% Shanghai Taxis, ~10% Buses (no buses on narrow elevated ramps)
      if (roll < 0.11 && routeType !== 'yanan') {
        kind = 'bus';
        color = busColors[i % busColors.length];
      } else if (roll < 0.34) {
        kind = 'taxi';
        color = taxiColors[Math.floor(Math.random() * taxiColors.length)];
      } else if (roll < 0.58) {
        kind = 'suv';
        color = suvColors[Math.floor(Math.random() * suvColors.length)];
      }

      const spdScale = kind === 'bus' ? 0.68 : kind === 'suv' ? 0.92 : 1.0;
      vehicles.push({
        routeType,
        kind,
        color,
        t: (i / count + Math.random() * (0.4 / count)) % 1,
        speed: (speedRange[0] + Math.random() * (speedRange[1] - speedRange[0])) * spdScale,
        laneOffset,
        dir
      });
    }
  }

  // Zhongshan East 1st Road (Bund boulevard) — 4-lane bidirectional
  addCarRoute('bund', 15, [0.017, 0.025], -4.6, 1);
  addCarRoute('bund', 15, [0.017, 0.025], 4.6, -1);
  // Binjiang Avenue (Pudong waterfront)
  addCarRoute('binjiang', 13, [0.017, 0.025], -4.6, 1);
  addCarRoute('binjiang', 13, [0.017, 0.025], 4.6, -1);
  // Nanpu Bridge cross-river traffic
  addCarRoute('nanpu', 10, [0.030, 0.044], -5.2, 1);
  addCarRoute('nanpu', 10, [0.030, 0.044], 5.2, -1);
  // Möbius Halo Bridge cross-river traffic (Northern Huangpu River!)
  addCarRoute('mobius', 8, [0.028, 0.042], -4.6, 1);
  addCarRoute('mobius', 8, [0.028, 0.042], 4.6, -1);
  // Yan'an Elevated Highway fast traffic
  addCarRoute('yanan', 12, [0.036, 0.052], -4.2, 1);
  addCarRoute('yanan', 12, [0.036, 0.052], 4.2, -1);
  // Century Avenue (Pudong grand boulevard)
  addCarRoute('century', 12, [0.024, 0.036], -5.8, 1);
  addCarRoute('century', 12, [0.024, 0.036], 5.8, -1);

  const carList = vehicles.filter((v) => v.kind !== 'bus');
  const busList = vehicles.filter((v) => v.kind === 'bus');
  const taxiList = vehicles.filter((v) => v.kind === 'taxi');

  // --- Shared Multi-Part InstancedMeshes for Cars (Sedans, Taxis, SUVs) ---
  const carCount = carList.length;
  const bodyMat = new THREE.MeshStandardMaterial({ roughness: 0.24, metalness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x101c2b, roughness: 0.1, metalness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.8 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2238 });
  const taxiSignMat = new THREE.MeshBasicMaterial({ color: 0xffeb78 });

  const carLowerInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bodyMat, carCount);
  const carCabinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), glassMat, carCount);
  const carRoofInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), bodyMat, carCount);
  const carHeadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), headMat, carCount);
  const carTailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), tailMat, carCount);
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.28, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  const carWheelInst = new THREE.InstancedMesh(wheelGeo, tireMat, carCount * 4);

  const taxiSignInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.65, 0.24, 0.3),
    taxiSignMat,
    Math.max(1, taxiList.length)
  );

  const tmpCol = new THREE.Color();
  carList.forEach((v, i) => {
    tmpCol.setHex(v.color);
    carLowerInst.setColorAt(i, tmpCol);
    carRoofInst.setColorAt(i, tmpCol);
  });
  carLowerInst.instanceColor.needsUpdate = true;
  carRoofInst.instanceColor.needsUpdate = true;
  group.add(carLowerInst, carCabinInst, carRoofInst, carHeadInst, carTailInst, carWheelInst);
  if (taxiList.length > 0) group.add(taxiSignInst);

  // --- Shared Multi-Part InstancedMeshes for Shanghai City & Double-Decker Buses ---
  const busCount = busList.length;
  const busBodyMat = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.45 });
  const busWinMat = new THREE.MeshStandardMaterial({
    color: 0x1a283c,
    emissive: 0xffdfa8,
    emissiveIntensity: 0.75,
    roughness: 0.15,
    metalness: 0.8
  });
  const busBodyInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.55, 3.25, 9.2), busBodyMat, Math.max(1, busCount));
  const busWinLowerInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.62, 0.85, 7.8), busWinMat, Math.max(1, busCount));
  const busWinUpperInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.62, 0.82, 7.6), busWinMat, Math.max(1, busCount));
  const busHeadInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.15, 0.32, 0.2), headMat, Math.max(1, busCount));
  const busTailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(2.15, 0.35, 0.2), tailMat, Math.max(1, busCount));
  const busWheelGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.36, 10);
  busWheelGeo.rotateZ(Math.PI / 2);
  const busWheelInst = new THREE.InstancedMesh(busWheelGeo, tireMat, Math.max(1, busCount * 4));

  busList.forEach((b, i) => {
    tmpCol.setHex(b.color);
    busBodyInst.setColorAt(i, tmpCol);
  });
  if (busCount > 0) {
    busBodyInst.instanceColor.needsUpdate = true;
    group.add(busBodyInst, busWinLowerInst, busWinUpperInst, busHeadInst, busTailInst, busWheelInst);
  }

  function evalVehicleTransform(v) {
    let x = 0;
    let y = GROUND_Y;
    let z = 0;
    let yaw = 0;

    if (v.routeType === 'bund') {
      z = -290 + v.t * 880;
      const zNext = z + v.dir * 8;
      const x1 = getRiverBanks(z).west - 32 + v.laneOffset;
      const x2 = getRiverBanks(zNext).west - 32 + v.laneOffset;
      x = x1;
      yaw = Math.atan2(x2 - x1, zNext - z);
    } else if (v.routeType === 'binjiang') {
      z = -460 + v.t * 1120;
      const zNext = z + v.dir * 8;
      const x1 = getRiverBanks(z).east + 38 + v.laneOffset;
      const x2 = getRiverBanks(zNext).east + 38 + v.laneOffset;
      x = x1;
      yaw = Math.atan2(x2 - x1, zNext - z);
      // Dive smoothly into the Lujiazui North Beach Underpass Tunnel (z in [-418..-234])!
      if (z >= -418 && z <= -234) {
        y = GROUND_Y - 7.0;
      } else if (z > -440 && z < -418) {
        const u = (z + 440) / 22;
        y = GROUND_Y - u * 7.0;
      } else if (z > -234 && z < -212) {
        const u = (-212 - z) / 22;
        y = GROUND_Y - u * 7.0;
      }
    } else if (v.routeType === 'nanpu') {
      x = NANPU_BRIDGE.xStart + v.t * (NANPU_BRIDGE.xEnd - NANPU_BRIDGE.xStart);
      z = NANPU_BRIDGE.z + v.laneOffset;
      y = getNanpuBridgeHeight(x, NANPU_BRIDGE.z) ?? GROUND_Y;
      yaw = v.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (v.routeType === 'mobius') {
      x = MOBIUS_BRIDGE.xStart + v.t * (MOBIUS_BRIDGE.xEnd - MOBIUS_BRIDGE.xStart);
      z = MOBIUS_BRIDGE.z + v.laneOffset;
      y = getMobiusBridgeHeight(x, MOBIUS_BRIDGE.z) ?? GROUND_Y;
      yaw = v.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (v.routeType === 'yanan') {
      x = YANAN_ELEVATED.xFarWest + v.t * (YANAN_ELEVATED.xRampStart - YANAN_ELEVATED.xFarWest);
      z = YANAN_ELEVATED.z + v.laneOffset;
      y = YANAN_ELEVATED.deckHeight;
      yaw = v.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (v.routeType === 'century') {
      const dx = 635;
      const dz = 285;
      const len = Math.hypot(dx, dz);
      const nx = -dz / len;
      const nz = dx / len;
      x = 285 + v.t * dx + nx * v.laneOffset;
      z = -35 + v.t * dz + nz * v.laneOffset;
      yaw = Math.atan2(dx * v.dir, dz * v.dir);
    }

    return { x, y, z, yaw };
  }

  // =========================================================================
  // 2. HUANGPU RIVER LARGE ILLUMINATED CRUISE BOATS (浦江大型游船)
  // =========================================================================
  const cruiseBoats = [];
  const boatConfigs = [
    { t: 0.14, dir: 1, laneX: -46, speed: 0.011, accent: 0xffc857, scale: 1.15 },
    { t: 0.48, dir: -1, laneX: 46, speed: 0.012, accent: 0x38e8ff, scale: 1.05 },
    { t: 0.78, dir: 1, laneX: -28, speed: 0.010, accent: 0xff4fa3, scale: 1.2 },
    { t: 0.90, dir: -1, laneX: 52, speed: 0.011, accent: 0xffd275, scale: 0.95 }
  ];

  const hullMat = new THREE.MeshStandardMaterial({ color: 0xf0f4fa, roughness: 0.35, metalness: 0.25 });
  const darkHullMat = new THREE.MeshStandardMaterial({ color: 0x1b2738, roughness: 0.45 });
  const wakeMat = new THREE.MeshBasicMaterial({
    color: 0xdaf6ff,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide
  });

  for (const cfg of boatConfigs) {
    const bGroup = new THREE.Group();
    const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(7.5, 2.2, 24), darkHullMat);
    lowerHull.position.y = 0.8;
    bGroup.add(lowerHull);

    const bow = new THREE.Mesh(new THREE.ConeGeometry(4.2, 6, 4), darkHullMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.position.set(0, 0.8, 14.5);
    bGroup.add(bow);

    const deck1 = new THREE.Mesh(new THREE.BoxGeometry(6.6, 2.6, 17), hullMat);
    deck1.position.set(0, 3.0, -0.5);
    bGroup.add(deck1);

    const deck2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.2, 11), hullMat);
    deck2.position.set(0, 5.2, -1.5);
    bGroup.add(deck2);

    const neonMat = new THREE.MeshStandardMaterial({
      color: cfg.accent,
      emissive: cfg.accent,
      emissiveIntensity: 2.2
    });
    const strip1 = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.55, 17.4), neonMat);
    strip1.position.set(0, 3.1, -0.5);
    bGroup.add(strip1);

    const strip2 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.45, 11.4), neonMat);
    strip2.position.set(0, 5.3, -1.5);
    bGroup.add(strip2);

    const wake = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 22), wakeMat);
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, 0.14, -22);
    bGroup.add(wake);

    bGroup.scale.setScalar(cfg.scale);
    group.add(bGroup);
    cruiseBoats.push({ mesh: bGroup, neonMat, ...cfg });
  }

  // =========================================================================
  // 3. BUND PIER <-> LUJIAZUI PIER SMALL TOURIST SHUTTLE CRUISES (外滩码头小型接驳邮轮!)
  // =========================================================================
  // Bund Pier berth is at z = 115 (west bank + 24m); Lujiazui Pier berth is at z = 95 (east bank - 24m)
  const bundPierX = getRiverBanks(115).west + 24;
  const lujiazuiPierX = getRiverBanks(95).east - 24;

  function createSmallShuttleCruise(accentHex) {
    const sg = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f9fc, roughness: 0.28, metalness: 0.2 });
    const navyMat = new THREE.MeshStandardMaterial({ color: 0x14335e, roughness: 0.35, metalness: 0.4 });
    const goldRailMat = new THREE.MeshStandardMaterial({ color: 0xe6be72, roughness: 0.3, metalness: 0.7 });
    const cabinGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: accentHex,
      emissiveIntensity: 1.85,
      roughness: 0.2
    });

    // Sleek 16m Tourist Shuttle Hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.5, 13.5), navyMat);
    hull.position.y = 0.65;
    sg.add(hull);

    const bow = new THREE.Mesh(new THREE.ConeGeometry(3.2, 4.2, 4), navyMat);
    bow.rotation.x = Math.PI / 2;
    bow.rotation.y = Math.PI / 4;
    bow.scale.set(1.12, 0.48, 1);
    bow.position.set(0, 0.68, 8.8);
    sg.add(bow);

    // Main Enclosed Sightseeing Passenger Lounge (warm glowing panoramic glass!)
    const lounge = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.0, 9.6), whiteMat);
    lounge.position.set(0, 2.35, -0.4);
    sg.add(lounge);

    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(4.74, 1.05, 8.6), cabinGlowMat);
    glassBand.position.set(0, 2.45, -0.4);
    sg.add(glassBand);

    // Open-Air Upper Observation Deck + Wheelhouse Bridge + Golden Railings
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.45, 3.4), whiteMat);
    bridge.position.set(0, 4.0, 2.2);
    sg.add(bridge);
    const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.65, 2.2), cabinGlowMat);
    bridgeWin.position.set(0, 4.1, 2.5);
    sg.add(bridgeWin);

    // Canopy awning over aft tourist deck
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 6.4), goldRailMat);
    canopy.position.set(0, 4.95, -2.0);
    sg.add(canopy);
    for (const px of [-2.0, 2.0]) {
      for (const pz of [-4.8, 0.6]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6), goldRailMat);
        post.position.set(px, 4.1, pz);
        sg.add(post);
      }
    }

    // Little tourists standing on the upper sightseeing deck!
    const touristCoatMat = new THREE.MeshStandardMaterial({ color: 0xe85a70, roughness: 0.7 });
    const touristCoat2Mat = new THREE.MeshStandardMaterial({ color: 0x3894e6, roughness: 0.7 });
    for (let ti = 0; ti < 6; ti++) {
      const fig = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.18, 0.55, 4, 6),
        ti % 2 === 0 ? touristCoatMat : touristCoat2Mat
      );
      fig.position.set((ti % 2 === 0 ? -1.45 : 1.45), 3.85, -4.0 + Math.floor(ti / 2) * 1.9);
      sg.add(fig);
    }

    // Stern foaming wake (fades out cleanly while docked at the pier!)
    const sWakeMat = new THREE.MeshBasicMaterial({
      color: 0xdff8ff,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    });
    const sWake = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 14), sWakeMat);
    sWake.rotation.x = -Math.PI / 2;
    sWake.position.set(0, 0.12, -13.5);
    sg.add(sWake);

    return { mesh: sg, cabinGlowMat, wakeMat: sWakeMat };
  }

  // Two small tourist shuttle ferries running alternating schedules between Bund Pier & Lujiazui Pier!
  const shuttles = [
    {
      ...createSmallShuttleCruise(0xffcb66),
      phaseOffset: 0,      // Starts docked right at The Bund Pier welcoming tourists!
      berthOffsetZ: -10
    },
    {
      ...createSmallShuttleCruise(0x4be8ff),
      phaseOffset: 0.5,    // Opposite phase: crosses from Lujiazui while first is at Bund Pier!
      berthOffsetZ: 10
    }
  ];
  for (const sh of shuttles) group.add(sh.mesh);

  // =========================================================================
  // 4. SHANGHAI MAGLEV ELEVATED GUIDEWAY & HIGH-SPEED TRAIN (磁悬浮列车)
  // =========================================================================
  const maglevX = 640;
  const maglevY = 16.5;
  const beamMat = new THREE.MeshStandardMaterial({ color: 0xc2c8d2, roughness: 0.6 });
  const guideway = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.8, 1520), beamMat);
  guideway.position.set(maglevX, maglevY - 1.1, 0);
  group.add(guideway);

  for (let z = -720; z <= 720; z += 60) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, maglevY - GROUND_Y - 1.2, 2.8), beamMat);
    pier.position.set(maglevX, GROUND_Y + (maglevY - GROUND_Y - 1.2) / 2, z);
    group.add(pier);
  }

  const maglevTrain = new THREE.Group();
  const trainMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fc, roughness: 0.2, metalness: 0.55 });
  const trainStripeMat = new THREE.MeshStandardMaterial({
    color: 0x38e8ff,
    emissive: 0x16c4ff,
    emissiveIntensity: 2.2
  });
  const mBody = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 62), trainMat);
  mBody.position.y = 1.8;
  maglevTrain.add(mBody);
  const mStripe = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.75, 58), trainStripeMat);
  mStripe.position.y = 2.1;
  maglevTrain.add(mStripe);
  maglevTrain.position.set(maglevX, maglevY, -600);
  group.add(maglevTrain);

  scene.add(group);

  const dummy = new THREE.Object3D();
  const fwd = new THREE.Vector3();
  const right = new THREE.Vector3();
  let maglevZ = -600;
  let maglevDir = 1;

  return {
    group,
    update(dt, time, nightFactor) {
      // 1. Update Detailed Multi-Type Cars (Sedans, Taxis, SUVs)
      let taxiIdx = 0;
      for (let i = 0; i < carCount; i++) {
        const v = carList[i];
        v.t = (v.t + dt * v.speed * v.dir + 1) % 1;
        const tr = evalVehicleTransform(v);
        const isSuv = v.kind === 'suv';

        const bw = isSuv ? 2.12 : 1.94;
        const bh = isSuv ? 0.88 : 0.68;
        const bl = isSuv ? 4.8 : 4.55;
        const cabW = bw * 0.88;
        const cabH = isSuv ? 0.72 : 0.54;
        const cabL = isSuv ? 2.85 : 2.25;
        const cabShift = isSuv ? -0.35 : -0.18;

        fwd.set(Math.sin(tr.yaw), 0, Math.cos(tr.yaw));
        right.set(Math.cos(tr.yaw), 0, -Math.sin(tr.yaw));

        // Lower chassis body
        dummy.position.set(tr.x, tr.y + 0.35 + bh * 0.5, tr.z);
        dummy.rotation.set(0, tr.yaw, 0);
        dummy.scale.set(bw, bh, bl);
        dummy.updateMatrix();
        carLowerInst.setMatrixAt(i, dummy.matrix);

        // Tinted glass greenhouse cabin
        dummy.position.set(tr.x + fwd.x * cabShift, tr.y + 0.35 + bh + cabH * 0.45, tr.z + fwd.z * cabShift);
        dummy.scale.set(cabW, cabH, cabL);
        dummy.updateMatrix();
        carCabinInst.setMatrixAt(i, dummy.matrix);

        // Matching painted roof panel
        dummy.position.set(tr.x + fwd.x * cabShift, tr.y + 0.35 + bh + cabH * 0.94, tr.z + fwd.z * cabShift);
        dummy.scale.set(cabW * 0.96, 0.1, cabL * 0.92);
        dummy.updateMatrix();
        carRoofInst.setMatrixAt(i, dummy.matrix);

        // Glowing TAXI roof sign
        if (v.kind === 'taxi' && taxiIdx < taxiList.length) {
          dummy.position.set(tr.x + fwd.x * 0.1, tr.y + 0.35 + bh + cabH + 0.14, tr.z + fwd.z * 0.1);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          taxiSignInst.setMatrixAt(taxiIdx++, dummy.matrix);
        }

        // Bright headlights & red taillights
        dummy.position.set(tr.x + fwd.x * (bl * 0.5 + 0.03), tr.y + 0.35 + bh * 0.55, tr.z + fwd.z * (bl * 0.5 + 0.03));
        dummy.scale.set(bw * 0.82, 0.22, 0.14);
        dummy.updateMatrix();
        carHeadInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(tr.x - fwd.x * (bl * 0.5 + 0.03), tr.y + 0.35 + bh * 0.58, tr.z - fwd.z * (bl * 0.5 + 0.03));
        dummy.scale.set(bw * 0.85, 0.22, 0.14);
        dummy.updateMatrix();
        carTailInst.setMatrixAt(i, dummy.matrix);

        // 4 Black Wheels
        const wOffX = bw * 0.47;
        const wOffZ = bl * 0.31;
        const wCoords = [
          [-wOffX, wOffZ], [wOffX, wOffZ], [-wOffX, -wOffZ], [wOffX, -wOffZ]
        ];
        for (let wi = 0; wi < 4; wi++) {
          const [wx, wz] = wCoords[wi];
          dummy.position.set(
            tr.x + right.x * wx + fwd.x * wz,
            tr.y + 0.35,
            tr.z + right.z * wx + fwd.z * wz
          );
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          carWheelInst.setMatrixAt(i * 4 + wi, dummy.matrix);
        }
      }
      carLowerInst.instanceMatrix.needsUpdate = true;
      carCabinInst.instanceMatrix.needsUpdate = true;
      carRoofInst.instanceMatrix.needsUpdate = true;
      carHeadInst.instanceMatrix.needsUpdate = true;
      carTailInst.instanceMatrix.needsUpdate = true;
      carWheelInst.instanceMatrix.needsUpdate = true;
      if (taxiList.length > 0) taxiSignInst.instanceMatrix.needsUpdate = true;

      // 2. Update Shanghai Double-Decker Sightseeing & City Buses
      if (busCount > 0) {
        busWinMat.emissiveIntensity = THREE.MathUtils.lerp(0.08, 0.95, nightFactor);
        for (let i = 0; i < busCount; i++) {
          const b = busList[i];
          b.t = (b.t + dt * b.speed * b.dir + 1) % 1;
          const tr = evalVehicleTransform(b);
          fwd.set(Math.sin(tr.yaw), 0, Math.cos(tr.yaw));
          right.set(Math.cos(tr.yaw), 0, -Math.sin(tr.yaw));

          dummy.rotation.set(0, tr.yaw, 0);
          dummy.scale.set(1, 1, 1);

          dummy.position.set(tr.x, tr.y + 2.1, tr.z);
          dummy.updateMatrix();
          busBodyInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(tr.x, tr.y + 1.55, tr.z);
          dummy.updateMatrix();
          busWinLowerInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(tr.x, tr.y + 2.95, tr.z);
          dummy.updateMatrix();
          busWinUpperInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(tr.x + fwd.x * 4.65, tr.y + 0.95, tr.z + fwd.z * 4.65);
          dummy.updateMatrix();
          busHeadInst.setMatrixAt(i, dummy.matrix);

          dummy.position.set(tr.x - fwd.x * 4.65, tr.y + 1.05, tr.z - fwd.z * 4.65);
          dummy.updateMatrix();
          busTailInst.setMatrixAt(i, dummy.matrix);

          const bwCoords = [[-1.22, 3.0], [1.22, 3.0], [-1.22, -3.0], [1.22, -3.0]];
          for (let wi = 0; wi < 4; wi++) {
            const [wx, wz] = bwCoords[wi];
            dummy.position.set(tr.x + right.x * wx + fwd.x * wz, tr.y + 0.52, tr.z + right.z * wx + fwd.z * wz);
            dummy.updateMatrix();
            busWheelInst.setMatrixAt(i * 4 + wi, dummy.matrix);
          }
        }
        busBodyInst.instanceMatrix.needsUpdate = true;
        busWinLowerInst.instanceMatrix.needsUpdate = true;
        busWinUpperInst.instanceMatrix.needsUpdate = true;
        busHeadInst.instanceMatrix.needsUpdate = true;
        busTailInst.instanceMatrix.needsUpdate = true;
        busWheelInst.instanceMatrix.needsUpdate = true;
      }

      // 3. Update Large Huangpu River Cruise Boats
      for (const boat of cruiseBoats) {
        boat.t = (boat.t + dt * boat.speed * boat.dir + 1) % 1;
        const z = -640 + boat.t * 1360;
        const zNext = z + boat.dir * 16;
        const x1 = getRiverBanks(z).center + boat.laneX;
        const x2 = getRiverBanks(zNext).center + boat.laneX;

        boat.mesh.position.set(x1, WATER_Y + Math.sin(time * 1.8 + boat.t * 10) * 0.14, z);
        boat.mesh.rotation.y = Math.atan2(x2 - x1, zNext - z);
        boat.mesh.rotation.z = Math.sin(time * 1.4 + boat.t * 8) * 0.02;
        boat.neonMat.emissiveIntensity = THREE.MathUtils.lerp(0.3, 2.4, nightFactor);
      }

      // 4. Update Small Bund Pier <-> Lujiazui Pier Tourist Shuttle Cruises!
      // Full 32-second cycle: 0..0.24 docked at Bund Pier, 0.24..0.50 sailing East to Lujiazui,
      // 0.50..0.74 docked at Lujiazui Pier, 0.74..1.00 returning West to Bund Pier!
      const cycleDur = 32;
      for (const sh of shuttles) {
        const p = ((time / cycleDur) + sh.phaseOffset) % 1;
        const zBund = 115 + sh.berthOffsetZ;
        const zLu = 95 + sh.berthOffsetZ;
        let sx = bundPierX;
        let sz = zBund;
        let yaw = 0;
        let moving = 0;

        if (p < 0.24) {
          // Docked gently alongside Bund Pier boarding tourists!
          sx = bundPierX;
          sz = zBund;
          yaw = 0;
          moving = 0;
        } else if (p < 0.5) {
          // Smoothly sailing East across Huangpu River toward Lujiazui Pier!
          const u = (p - 0.24) / 0.26;
          const ease = u * u * (3 - 2 * u);
          sx = THREE.MathUtils.lerp(bundPierX, lujiazuiPierX, ease);
          sz = THREE.MathUtils.lerp(zBund, zLu, ease) + Math.sin(u * Math.PI) * 18;
          const uNext = Math.min(1, u + 0.02);
          const easeN = uNext * uNext * (3 - 2 * uNext);
          const nx = THREE.MathUtils.lerp(bundPierX, lujiazuiPierX, easeN);
          const nz = THREE.MathUtils.lerp(zBund, zLu, easeN) + Math.sin(uNext * Math.PI) * 18;
          yaw = Math.atan2(nx - sx, nz - sz);
          moving = Math.sin(u * Math.PI);
        } else if (p < 0.74) {
          // Docked at Lujiazui Pier disembarking & boarding Pudong tourists!
          sx = lujiazuiPierX;
          sz = zLu;
          yaw = Math.PI;
          moving = 0;
        } else {
          // Returning West back to The Bund Pier!
          const u = (p - 0.74) / 0.26;
          const ease = u * u * (3 - 2 * u);
          sx = THREE.MathUtils.lerp(lujiazuiPierX, bundPierX, ease);
          sz = THREE.MathUtils.lerp(zLu, zBund, ease) - Math.sin(u * Math.PI) * 18;
          const uNext = Math.min(1, u + 0.02);
          const easeN = uNext * uNext * (3 - 2 * uNext);
          const nx = THREE.MathUtils.lerp(lujiazuiPierX, bundPierX, easeN);
          const nz = THREE.MathUtils.lerp(zLu, zBund, easeN) - Math.sin(uNext * Math.PI) * 18;
          yaw = Math.atan2(nx - sx, nz - sz);
          moving = Math.sin(u * Math.PI);
        }

        sh.mesh.position.set(sx, WATER_Y + Math.sin(time * 2.2 + sh.phaseOffset * 6) * 0.11, sz);
        sh.mesh.rotation.y = yaw;
        sh.mesh.rotation.z = Math.sin(time * 1.6 + sh.phaseOffset * 5) * 0.018;
        sh.wakeMat.opacity = moving * 0.45;
        sh.cabinGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.25, 2.0, nightFactor);
      }

      // 5. Update Pudong Maglev High-Speed Train
      maglevZ += dt * 135 * maglevDir;
      if (maglevZ > 720) maglevDir = -1;
      if (maglevZ < -720) maglevDir = 1;
      maglevTrain.position.z = maglevZ;
      trainStripeMat.emissiveIntensity = THREE.MathUtils.lerp(0.3, 2.3, nightFactor);
    }
  };
}
