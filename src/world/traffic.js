import * as THREE from 'three';
import {
  GROUND_Y,
  WATER_Y,
  getRiverBanks,
  NANPU_BRIDGE,
  getNanpuBridgeHeight,
  YANAN_ELEVATED
} from './config.js';

export function buildCityTraffic(scene) {
  const group = new THREE.Group();
  group.name = 'LivingTraffic';

  // =========================================================================
  // 1. AUTONOMOUS AI ROAD TRAFFIC (Cars w/ Glowing Headlights & Taillights!)
  // =========================================================================
  const cars = [];
  const carColors = [0xe8ecf5, 0x262c38, 0x2e64b8, 0xc8323e, 0xd8a846, 0x34a89a, 0x7a8599];

  // Define realistic traffic lanes across Shanghai
  function addCarRoute(type, count, speedRange, laneOffset, dir) {
    for (let i = 0; i < count; i++) {
      cars.push({
        type,
        t: i / count + Math.random() * 0.04,
        speed: speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]),
        laneOffset,
        dir,
        color: carColors[Math.floor(Math.random() * carColors.length)]
      });
    }
  }

  // Zhongshan East 1st Road (Bund curved boulevard) — both directions
  addCarRoute('bund', 16, [0.018, 0.028], -4.2, 1);
  addCarRoute('bund', 16, [0.018, 0.028], 4.2, -1);
  // Binjiang Avenue (Pudong waterfront) — both directions
  addCarRoute('binjiang', 14, [0.018, 0.028], -4.2, 1);
  addCarRoute('binjiang', 14, [0.018, 0.028], 4.2, -1);
  // Nanpu Bridge cross-river traffic!
  addCarRoute('nanpu', 10, [0.032, 0.048], -4.8, 1);
  addCarRoute('nanpu', 10, [0.032, 0.048], 4.8, -1);
  // Yan'an Elevated Highway fast traffic!
  addCarRoute('yanan', 12, [0.038, 0.055], -4.2, 1);
  addCarRoute('yanan', 12, [0.038, 0.055], 4.2, -1);
  // Century Avenue (Pudong grand boulevard)
  addCarRoute('century', 12, [0.025, 0.038], -5.2, 1);
  addCarRoute('century', 12, [0.025, 0.038], 5.2, -1);

  const carCount = cars.length;
  const carBodyGeo = new THREE.BoxGeometry(2.0, 1.05, 4.4);
  const carBodyMat = new THREE.MeshStandardMaterial({
    roughness: 0.28,
    metalness: 0.72
  });
  const carBodies = new THREE.InstancedMesh(carBodyGeo, carBodyMat, carCount);

  const headGeo = new THREE.BoxGeometry(1.75, 0.35, 0.25);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const carHeads = new THREE.InstancedMesh(headGeo, headMat, carCount);

  const tailGeo = new THREE.BoxGeometry(1.75, 0.32, 0.25);
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2238 });
  const carTails = new THREE.InstancedMesh(tailGeo, tailMat, carCount);

  const tmpColor = new THREE.Color();
  cars.forEach((c, i) => {
    tmpColor.setHex(c.color);
    carBodies.setColorAt(i, tmpColor);
  });
  carBodies.instanceColor.needsUpdate = true;

  group.add(carBodies, carHeads, carTails);

  function evalCarTransform(car) {
    let x = 0;
    let y = GROUND_Y + 0.65;
    let z = 0;
    let yaw = 0;

    if (car.type === 'bund') {
      z = -290 + car.t * 880;
      const zNext = z + car.dir * 8;
      const x1 = getRiverBanks(z).west - 32 + car.laneOffset;
      const x2 = getRiverBanks(zNext).west - 32 + car.laneOffset;
      x = x1;
      yaw = Math.atan2(x2 - x1, zNext - z);
    } else if (car.type === 'binjiang') {
      z = -460 + car.t * 1120;
      const zNext = z + car.dir * 8;
      const x1 = getRiverBanks(z).east + 38 + car.laneOffset;
      const x2 = getRiverBanks(zNext).east + 38 + car.laneOffset;
      x = x1;
      yaw = Math.atan2(x2 - x1, zNext - z);
    } else if (car.type === 'nanpu') {
      x = NANPU_BRIDGE.xStart + car.t * (NANPU_BRIDGE.xEnd - NANPU_BRIDGE.xStart);
      z = NANPU_BRIDGE.z + car.laneOffset;
      y = (getNanpuBridgeHeight(x, NANPU_BRIDGE.z) ?? GROUND_Y) + 0.65;
      yaw = car.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (car.type === 'yanan') {
      x = YANAN_ELEVATED.xFarWest + car.t * (YANAN_ELEVATED.xRampStart - YANAN_ELEVATED.xFarWest);
      z = YANAN_ELEVATED.z + car.laneOffset;
      y = YANAN_ELEVATED.deckHeight + 0.65;
      yaw = car.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (car.type === 'century') {
      const dx = 635;
      const dz = 285;
      const len = Math.hypot(dx, dz);
      const nx = -dz / len;
      const nz = dx / len;
      x = 285 + car.t * dx + nx * car.laneOffset;
      z = -35 + car.t * dz + nz * car.laneOffset;
      yaw = Math.atan2(dx * car.dir, dz * car.dir);
    }

    return { x, y, z, yaw };
  }

  // =========================================================================
  // 2. HUANGPU RIVER ILLUMINATED CRUISE BOATS (浦江观光游船)
  // =========================================================================
  const cruiseBoats = [];
  const boatConfigs = [
    { t: 0.12, dir: 1, laneX: -48, speed: 0.011, accent: 0xffc857, scale: 1.15 },
    { t: 0.42, dir: -1, laneX: 46, speed: 0.013, accent: 0x38e8ff, scale: 1.05 },
    { t: 0.72, dir: 1, laneX: -32, speed: 0.010, accent: 0xff4fa3, scale: 1.25 },
    { t: 0.88, dir: -1, laneX: 54, speed: 0.012, accent: 0xffd275, scale: 0.95 },
    { t: 0.28, dir: 1, laneX: 12, speed: 0.009, accent: 0x58ffb8, scale: 1.0 }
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

    // Double sightseeing decks with glowing neon strip!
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

    // Trailing water foam wake
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 22), wakeMat);
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, 0.14, -22);
    bGroup.add(wake);

    bGroup.scale.setScalar(cfg.scale);
    group.add(bGroup);
    cruiseBoats.push({ mesh: bGroup, neonMat, ...cfg });
  }

  // =========================================================================
  // 3. SHANGHAI MAGLEV ELEVATED GUIDEWAY & HIGH-SPEED TRAIN (磁悬浮列车)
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
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 62), trainMat);
  body.position.y = 1.8;
  maglevTrain.add(body);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.75, 58), trainStripeMat);
  stripe.position.y = 2.1;
  maglevTrain.add(stripe);
  maglevTrain.position.set(maglevX, maglevY, -600);
  group.add(maglevTrain);

  scene.add(group);

  const dummy = new THREE.Object3D();
  const fwd = new THREE.Vector3();
  let maglevZ = -600;
  let maglevDir = 1;

  return {
    group,
    update(dt, time, nightFactor) {
      // Update AI Cars
      for (let i = 0; i < carCount; i++) {
        const car = cars[i];
        car.t = (car.t + dt * car.speed * car.dir + 1) % 1;
        const tr = evalCarTransform(car);

        dummy.position.set(tr.x, tr.y, tr.z);
        dummy.rotation.set(0, tr.yaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        carBodies.setMatrixAt(i, dummy.matrix);

        fwd.set(Math.sin(tr.yaw), 0, Math.cos(tr.yaw));
        dummy.position.set(tr.x + fwd.x * 2.22, tr.y - 0.1, tr.z + fwd.z * 2.22);
        dummy.updateMatrix();
        carHeads.setMatrixAt(i, dummy.matrix);

        dummy.position.set(tr.x - fwd.x * 2.22, tr.y - 0.05, tr.z - fwd.z * 2.22);
        dummy.updateMatrix();
        carTails.setMatrixAt(i, dummy.matrix);
      }
      carBodies.instanceMatrix.needsUpdate = true;
      carHeads.instanceMatrix.needsUpdate = true;
      carTails.instanceMatrix.needsUpdate = true;

      // Update Huangpu River Cruise Boats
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

      // Update Pudong Maglev High-Speed Train (streaks at ~380 km/h scale!)
      maglevZ += dt * 135 * maglevDir;
      if (maglevZ > 720) maglevDir = -1;
      if (maglevZ < -720) maglevDir = 1;
      maglevTrain.position.z = maglevZ;
      trainStripeMat.emissiveIntensity = THREE.MathUtils.lerp(0.3, 2.3, nightFactor);
    }
  };
}
