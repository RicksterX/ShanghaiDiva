import * as THREE from 'three';
import { GROUND_Y, registerCollider } from './config.js';

/**
 * 102m Xiaolongbao-Themed Hypercoaster (魔都爆汁小笼包 · 102m 极速过山车)
 * Built on the lush South-West green lawn south of the 102m Starlight Ferris Wheel (cx = 214, cz = -274)!
 *
 * Thrilling Features:
 *   - 102m Peak Lift Hill (matching the exact 102m apex of the Starlight Ferris Wheel!) topped with a Giant Steaming Xiaolongbao Crown
 *   - Near-vertical 96m Plunge Drop diving straight through a floating Bamboo Steamer Ring Tunnel w/ rising steam
 *   - Giant 44m 360° Vertical Inversion Loop + High-G Banked Cobra Helix + Airtime Hump
 *   - Bamboo Steamer Boarding Station w/ crossed Giant Chopsticks & glowing neon marquee
 *   - 5-Car Sculpted Pleated Xiaolongbao Coaster Train w/ gravity-realistic speed & E-key rideable experience!
 */

function makeCoasterSignTex(title, sub) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3b0a14';
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 128);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff8eb';
  ctx.font = 'bold 38px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.fillText(title, 256, 62);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 22px "PingFang SC", sans-serif';
  ctx.fillText(sub, 256, 110);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Sculpted Plump Pleated Xiaolongbao Dumpling Mesh (used for both the 102m Apex Mascot & 5 Coaster Cars!)
function createXiaolongbaoMesh(radius = 1.0, matBody, matPleat, isCar = false) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), matBody);
  body.scale.set(1.08, 0.82, 1.08);
  body.position.y = radius * 0.72;
  g.add(body);

  // Iconic twisted 12-pleat Xiaolongbao top knot!
  const knot = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.32, radius * 0.42, 10), matPleat);
  knot.position.y = radius * 1.48;
  g.add(knot);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const pleat = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.08, radius * 0.34, radius * 0.45), matPleat);
    pleat.position.set(Math.cos(a) * radius * 0.36, radius * 1.24, Math.sin(a) * radius * 0.36);
    pleat.rotation.y = -a;
    pleat.rotation.x = 0.55;
    g.add(pleat);
  }

  if (isCar) {
    // Open cockpit rim + glowing headlight eyes + cute pink cheeks!
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18181f, roughness: 0.2 });
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xff6b8b, emissive: 0xff4fa3, emissiveIntensity: 0.5 });
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.14, 8, 6), eyeMat);
      eye.position.set(sx * radius * 0.36, radius * 0.86, radius * 0.96);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.13, 8, 6), cheekMat);
      cheek.scale.set(1.2, 0.7, 0.4);
      cheek.position.set(sx * radius * 0.56, radius * 0.68, radius * 0.9);
      g.add(eye, cheek);
    }
    // Red-gold safety lap bar & chassis
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 1.5, radius * 0.35, radius * 1.9),
      new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.35, metalness: 0.45 })
    );
    chassis.position.y = radius * 0.18;
    g.add(chassis);
  }
  return g;
}

export function buildXiaolongbaoCoaster(scene, soundEngine = null) {
  const group = new THREE.Group();
  group.name = 'XiaolongbaoHypercoaster';

  const cx = 214;
  const cz = -274;
  group.position.set(cx, GROUND_Y + 0.16, cz);

  // Shared materials
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0xd2a464, roughness: 0.72, metalness: 0.05 });
  const bambooDarkMat = new THREE.MeshStandardMaterial({ color: 0x9c6d36, roughness: 0.8 });
  const dumplingMat = new THREE.MeshStandardMaterial({ color: 0xfff5e4, roughness: 0.48, metalness: 0.04 });
  const dumplingPleatMat = new THREE.MeshStandardMaterial({ color: 0xf0dec0, roughness: 0.52 });
  const redTrackMat = new THREE.MeshStandardMaterial({
    color: 0xe62e3d,
    emissive: 0x991422,
    emissiveIntensity: 0.32,
    roughness: 0.32,
    metalness: 0.55
  });
  const goldRailMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffaa22,
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.75
  });
  const supportMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.38, metalness: 0.42 });

  // =========================================================================
  // 1. 102m DISTRICT-SPANNING HYPERCOASTER TRACK (~780m CIRCUIT ACROSS ENTIRE STARLIGHT PARK!)
  // =========================================================================
  // Local coordinates centered at (214, GROUND_Y+0.16, -274); spans lx in [-20..+172], lz in [-145..+28]!
  const rawPts = [
    // Station launch straight (y = 4.5)
    new THREE.Vector3(-12, 4.5, 16),
    new THREE.Vector3(10, 5.0, 16),
    // Monumental 102m Lift Hill climbing North along the boardwalk toward the 102m Starlight Ferris Wheel!
    new THREE.Vector3(24, 20, -8),
    new THREE.Vector3(18, 54, -56),
    new THREE.Vector3(20, 88, -104),
    new THREE.Vector3(38, 100.2, -132),   // 102m WORLD APEX (matching Starlight Ferris Wheel!)
    // Screaming 92m Plunge Drop sweeping dramatically behind the 102m Ferris Wheel!
    new THREE.Vector3(78, 86, -142),
    new THREE.Vector3(128, 42, -140),
    new THREE.Vector3(162, 14, -108),     // Valley pull-out through Floating Bamboo Steamer Ring!
    // Massive 58m Vertical 360° Inversion Loop along the East Avenue!
    new THREE.Vector3(168, 22, -62),
    new THREE.Vector3(170, 58, -48),
    new THREE.Vector3(166, 64, -68),      // Upside-down top of 360° loop!
    new THREE.Vector3(162, 42, -82),
    new THREE.Vector3(160, 16, -54),
    // High-G Overbanked Turn soaring over the Pickleball Courts & East Boutiques!
    new THREE.Vector3(164, 34, -8),
    new THREE.Vector3(150, 54, 24),
    new THREE.Vector3(106, 24, 24),
    // Thrilling Airtime Camelback Hump swooping over the Musical Fountain & Skatepark!
    new THREE.Vector3(78, 48, -22),
    new THREE.Vector3(54, 18, 6),
    new THREE.Vector3(26, 30, 24),
    new THREE.Vector3(-18, 10, 22)        // Smooth brake run back into Bamboo Steamer Station!
  ];

  const trackCurve = new THREE.CatmullRomCurve3(rawPts, true, 'catmullrom', 0.45);
  const trackSamples = 360;

  // Main tubular crimson steel spine + twin golden running rails
  const spineGeo = new THREE.TubeGeometry(trackCurve, trackSamples, 0.52, 8, true);
  const spineMesh = new THREE.Mesh(spineGeo, redTrackMat);
  group.add(spineMesh);

  // Glowing golden side rails flanking the spine
  const railPtsL = [];
  const railPtsR = [];
  const upVec = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < trackSamples; i++) {
    const u = i / trackSamples;
    const p = trackCurve.getPointAt(u);
    const tang = trackCurve.getTangentAt(u).normalize();
    const side = new THREE.Vector3().crossVectors(tang, upVec);
    if (side.lengthSq() < 0.001) side.set(1, 0, 0);
    side.normalize();
    const locUp = new THREE.Vector3().crossVectors(side, tang).normalize();
    railPtsL.push(p.clone().addScaledVector(side, -0.78).addScaledVector(locUp, 0.35));
    railPtsR.push(p.clone().addScaledVector(side, 0.78).addScaledVector(locUp, 0.35));
  }
  const railCurveL = new THREE.CatmullRomCurve3(railPtsL, true);
  const railCurveR = new THREE.CatmullRomCurve3(railPtsR, true);
  group.add(
    new THREE.Mesh(new THREE.TubeGeometry(railCurveL, trackSamples, 0.16, 6, true), goldRailMat),
    new THREE.Mesh(new THREE.TubeGeometry(railCurveR, trackSamples, 0.16, 6, true), goldRailMat)
  );

  // 52 Structural White Steel Support Columns anchoring the district-spanning 102m track cleanly to the ground!
  for (let i = 0; i < 52; i++) {
    const u = i / 52;
    const p = trackCurve.getPointAt(u);
    if (p.y < 3.5) continue;
    const rCol = p.y > 60 ? 0.72 : p.y > 30 ? 0.52 : 0.36;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(rCol * 0.75, rCol * 1.18, p.y, 8), supportMat);
    col.position.set(p.x, p.y * 0.5, p.z);
    group.add(col);
  }

  // =========================================================================
  // 2. GIANT 102m APEX XIAOLONGBAO MASCOT & FLOATING BAMBOO STEAMER RING TUNNEL!
  // =========================================================================
  // Huge 14m-wide plump Xiaolongbao mascot crowning the 102m peak right beside the 102m Ferris Wheel!
  const apexDumpling = createXiaolongbaoMesh(6.8, dumplingMat, dumplingPleatMat, false);
  apexDumpling.position.set(38, 100.8, -132);
  group.add(apexDumpling);

  // Floating Bamboo Steamer Ring Tunnel the train dives straight through at 150 km/h!
  const ringPt = trackCurve.getPointAt(0.42);
  const ringTan = trackCurve.getTangentAt(0.42);
  const steamerRing = new THREE.Group();
  steamerRing.position.copy(ringPt);
  steamerRing.lookAt(ringPt.clone().add(ringTan));
  const sRingOuter = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.85, 10, 28), bambooMat);
  const sRingRim = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.25, 8, 28), goldRailMat);
  sRingRim.position.z = 0.85;
  steamerRing.add(sRingOuter, sRingRim);
  group.add(steamerRing);

  // =========================================================================
  // 3. GIANT BAMBOO STEAMER BOARDING STATION & CROSSED CHOPSTICKS GATE!
  // =========================================================================
  const stationGroup = new THREE.Group();
  stationGroup.position.set(-3, 0, 16);

  // Sculptural slatted Bamboo Steamer boarding pavilion
  const stBody = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 4.6, 24), bambooMat);
  stBody.position.y = 2.3;
  stationGroup.add(stBody);
  for (const ry of [1.2, 2.8, 4.4]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(8.65, 0.22, 8, 28), bambooDarkMat);
    band.rotation.x = Math.PI * 0.5;
    band.position.y = ry;
    stationGroup.add(band);
  }
  const stLid = new THREE.Mesh(new THREE.CylinderGeometry(8.9, 8.9, 0.55, 24), bambooDarkMat);
  stLid.position.y = 4.85;
  stationGroup.add(stLid);

  // Giant Crossed Wooden Chopsticks towering triumphantly over the boarding gate!
  for (const s of [-1, 1]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 17.5, 8), bambooDarkMat);
    stick.position.set(s * 3.2, 8.2, 7.6);
    stick.rotation.z = s * 0.42;
    stationGroup.add(stick);
  }

  // Glowing Shanghai Neon Coaster Marquee Signboard
  const signTex = makeCoasterSignTex('爆汁小笼包 · 102m 过山车', 'XIAOLONGBAO HYPERCOASTER · 按 E 乘车 🥟');
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.85,
    roughness: 0.4
  });
  const signMesh = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.5, 0.38), signMat);
  signMesh.position.set(0, 6.4, 8.2);
  stationGroup.add(signMesh);

  group.add(stationGroup);
  registerCollider(cx - 3, cz + 16, 6.5, 6.5, 5.5, GROUND_Y);

  // Rising Warm Steamer Steam Particles (around both the Bamboo Station & the 102m Apex Dumpling!)
  const steamCount = 90;
  const steamPos = new Float32Array(steamCount * 3);
  const steamMeta = [];
  for (let i = 0; i < steamCount; i++) {
    const isTop = i >= 45;
    const ox = isTop ? 38 : -3;
    const oy = isTop ? 106 : 5.0;
    const oz = isTop ? -132 : 16;
    const a = (i / 45) * Math.PI * 2;
    const r = isTop ? 2.5 + (i % 4) * 0.9 : 4.2 + (i % 5) * 0.8;
    const sx = ox + Math.cos(a) * r;
    const sz = oz + Math.sin(a) * r;
    const sy = oy + (i % 9) * 0.8;
    steamPos[i * 3] = sx;
    steamPos[i * 3 + 1] = sy;
    steamPos[i * 3 + 2] = sz;
    steamMeta.push({ ox: sx, oy, oz: sz, spd: 1.4 + (i % 4) * 0.45, ph: i * 0.7 });
  }
  const steamGeo = new THREE.BufferGeometry();
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  const steamPts = new THREE.Points(
    steamGeo,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.35,
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    })
  );
  group.add(steamPts);

  // =========================================================================
  // 4. 5-CAR ANIMATED XIAOLONGBAO COASTER TRAIN (GRAVITY-PHYSICS SPEED!)
  // =========================================================================
  const trainCars = [];
  for (let i = 0; i < 5; i++) {
    const car = createXiaolongbaoMesh(1.25, dumplingMat, dumplingPleatMat, true);
    group.add(car);
    trainCars.push(car);
  }
  let trainU = 0.0;
  const carSpacingU = 0.0052;

  // =========================================================================
  // 5. E-KEY RIDEABLE COASTER INTERACTION!
  // =========================================================================
  let riding = false;
  let savedPos = null;
  let savedYaw = 0;
  const boardingWorldPos = new THREE.Vector3(cx - 3, GROUND_Y + 0.16, cz + 25.5);

  function isNearBoarding(playerPos) {
    if (!playerPos || playerPos.y > GROUND_Y + 6.0) return false;
    return Math.hypot(playerPos.x - boardingWorldPos.x, playerPos.z - boardingWorldPos.z) < 8.5;
  }

  function toggleRide(playerPos, controller, camera = null) {
    if (riding) {
      riding = false;
      if (controller?.models?.walk?.group) {
        controller.models.walk.group.visible = true;
      }
      if (controller?.vehicleRoot) {
        controller.vehicleRoot.visible = true;
      }
      if (camera) {
        camera.fov = 60;
        camera.updateProjectionMatrix();
      }
      if (controller && savedPos) {
        controller.position.copy(savedPos);
        controller.yaw = savedYaw;
        controller.speed = 0;
      }
      return { action: 'exit', message: '🥟 已安全下车！欢迎再次挑战 102m 爆汁小笼包过山车！' };
    }
    if (!isNearBoarding(playerPos)) return null;
    riding = true;
    savedPos = controller.position.clone();
    savedYaw = controller.yaw;
    if (controller?.models?.walk?.group) {
      controller.models.walk.group.visible = false;
    }
    trainU = 0.015; // Start fresh right from the bamboo steamer station launch!
    return { action: 'enter', message: '🎢 第一视角坐稳了！102m 爆汁小笼包极速过山车发车！！（按 E 随时下车）' };
  }

  // =========================================================================
  // 5B. THRILLING RIDER SCREAM AI VOICES (coaster_scream_0..4.mp3)
  // =========================================================================
  let screamCooldown = 0;
  let lastScreamIdx = -1;
  let activeScreamAudio = null;
  const screamUrls = Array.from({ length: 5 }, (_, i) => `/voices/coaster_scream_${i}.mp3`);

  function playRiderScream(vol = 0.82) {
    if (!soundEngine?.enabled) return;
    if (activeScreamAudio && !activeScreamAudio.paused && !activeScreamAudio.ended) return;
    let idx = Math.floor(Math.random() * screamUrls.length);
    if (idx === lastScreamIdx) idx = (idx + 1) % screamUrls.length;
    lastScreamIdx = idx;
    try {
      const a = new Audio(screamUrls[idx]);
      a.volume = Math.min(1, Math.max(0.12, vol));
      a.play().catch(() => {});
      activeScreamAudio = a;
    } catch {
      // ignore autoplay block
    }
  }

  scene.add(group);

  // Reusable scratch vectors for smooth 60 FPS train & first-person POV camera orientation
  const tmpPos = new THREE.Vector3();
  const tmpNext = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tmpLook = new THREE.Vector3();
  const tmpSide = new THREE.Vector3();
  const tmpUp = new THREE.Vector3();

  function update(dt, time, nightFactor, playerPos, controller, camera = null) {
    // 1) Gravity-realistic coaster speed across the ~780m district-spanning hypercoaster!
    const headPt = trackCurve.getPointAt(trainU);
    const speedFactor = 0.014 + Math.max(0, (100 - headPt.y) / 100) * 0.044;
    trainU = (trainU + speedFactor * dt) % 1;

    for (let i = 0; i < trainCars.length; i++) {
      const u = (trainU - i * carSpacingU + 1) % 1;
      const uNext = (u + 0.004) % 1;
      trackCurve.getPointAt(u, tmpPos);
      trackCurve.getPointAt(uNext, tmpNext);
      trainCars[i].position.copy(tmpPos);
      trainCars[i].lookAt(tmpNext.clone().add(group.position));
    }

    // 2) True First-Person Front-Row POV Coaster Camera (hides player body every frame so zero clipping!)
    if (riding && controller) {
      if (controller.models?.walk?.group) {
        controller.models.walk.group.visible = false;
      }
      if (controller.vehicleRoot) {
        controller.vehicleRoot.visible = false;
      }
      trackCurve.getPointAt(trainU, tmpPos);
      trackCurve.getTangentAt(trainU, tmpTan).normalize();
      trackCurve.getPointAt((trainU + 0.016) % 1, tmpLook);

      // Compute smooth track-aligned local Up vector
      tmpSide.crossVectors(tmpTan, upVec);
      if (tmpSide.lengthSq() < 0.001) tmpSide.set(1, 0, 0);
      tmpSide.normalize();
      tmpUp.crossVectors(tmpSide, tmpTan).normalize();

      const worldX = cx + tmpPos.x;
      const worldY = GROUND_Y + 0.16 + tmpPos.y;
      const worldZ = cz + tmpPos.z;
      controller.position.set(worldX, worldY + 1.5, worldZ);
      controller.yaw = Math.atan2(tmpTan.x, tmpTan.z);
      controller.speed = 0;
      controller.vy = 0;

      if (camera) {
        // Place POV camera right in the front seat of the lead Xiaolongbao car looking down the rails!
        camera.position.set(
          worldX + tmpUp.x * 2.15 + tmpTan.x * 0.65,
          worldY + tmpUp.y * 2.15 + tmpTan.y * 0.65,
          worldZ + tmpUp.z * 2.15 + tmpTan.z * 0.65
        );
        camera.up.copy(tmpUp);
        camera.lookAt(
          cx + tmpLook.x + tmpUp.x * 1.45,
          GROUND_Y + 0.16 + tmpLook.y + tmpUp.y * 1.45,
          cz + tmpLook.z + tmpUp.z * 1.45
        );
        // Dynamic adrenaline FOV widening during high-speed plunges!
        const targetFov = 60 + Math.max(0, (95 - headPt.y) / 95) * 16;
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, Math.min(1, dt * 4.0));
        camera.updateProjectionMatrix();
      }
    } else if (camera && Math.abs(camera.fov - 60) > 0.2) {
      camera.up.set(0, 1, 0);
      camera.fov = THREE.MathUtils.lerp(camera.fov, 60, Math.min(1, dt * 6.0));
      camera.updateProjectionMatrix();
    }

    // 3) Exciting Rider Screams triggered on the 102m plunge, 360° vertical loop & high-G airtime crest!
    const distToTrain = playerPos
      ? Math.hypot(playerPos.x - (cx + headPt.x), playerPos.z - (cz + headPt.z))
      : 999;
    const prox = riding ? 1.0 : Math.max(0, 1 - distToTrain / 120);

    if (prox > 0.22 && soundEngine?.enabled) {
      trackCurve.getTangentAt(trainU, tmpTan).normalize();
      const isThrillDrop = tmpTan.y < -0.25 || (trainU > 0.26 && trainU < 0.36) || (trainU > 0.45 && trainU < 0.58) || (trainU > 0.68 && trainU < 0.78);
      if (screamCooldown > 0) screamCooldown -= dt;
      if (isThrillDrop && screamCooldown <= 0) {
        playRiderScream(riding ? 0.88 : 0.65 * prox);
        screamCooldown = riding ? 6.5 : 10.5;
      }
    }

    // 4) Rotate 102m Apex Xiaolongbao mascot gently & animate rising bamboo steamer steam wisps!
    apexDumpling.rotation.y = time * 0.45;
    goldRailMat.emissiveIntensity = 0.45 + nightFactor * 1.45;

    const dist = playerPos ? Math.hypot(playerPos.x - cx, playerPos.z - cz) : 999;
    if (dist < 220) {
      const sAttr = steamGeo.attributes.position;
      const arr = sAttr.array;
      for (let i = 0; i < steamMeta.length; i++) {
        const sm = steamMeta[i];
        let y = arr[i * 3 + 1] + sm.spd * dt;
        if (y > sm.oy + 9.5) y = sm.oy;
        arr[i * 3] = sm.ox + Math.sin(time * 1.2 + sm.ph) * 0.7;
        arr[i * 3 + 1] = y;
        arr[i * 3 + 2] = sm.oz + Math.cos(time * 1.1 + sm.ph) * 0.7;
      }
      sAttr.needsUpdate = true;
    }
  }

  return {
    group,
    update,
    isNearBoarding,
    toggleRide,
    isRiding: () => riding
  };
}
