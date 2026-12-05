import * as THREE from 'three';
import {
  GROUND_Y,
  getRiverBanks,
  NANPU_BRIDGE,
  getNanpuBridgeHeight,
  WAIBAIDU_BRIDGE,
  getWaibaiduBridgeHeight,
  YANAN_ELEVATED,
  getYananElevatedHeight,
  LUJIAZUI_RING
} from './config.js';
import { createRoadTexture } from './textures.js';

export function buildRoadsAndBridges(scene) {
  const group = new THREE.Group();
  group.name = 'RoadsAndBridges';

  const roadBaseTex = createRoadTexture();

  function makeRoadMaterial(repeatY) {
    const tex = roadBaseTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1, repeatY);
    return new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.72,
      metalness: 0.14
    });
  }

  const roadMaterials = [];

  // Helper: straight rectangular road strip
  function addStraightRoad(x1, z1, x2, z2, width, y = GROUND_Y + 0.08) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const mat = makeRoadMaterial(Math.max(1, len / 28));
    roadMaterials.push(mat);
    const geo = new THREE.PlaneGeometry(width, len);
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    mesh.rotation.y = Math.atan2(dx, dz);
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Helper: curved road hugging river bank
  function addCurvedBankRoad(side, offsetFromBank, zMin, zMax, width, steps = 80) {
    const positions = [];
    const uvs = [];
    const indices = [];
    let accLen = 0;
    let prevX = 0;
    let prevZ = zMin;

    for (let i = 0; i <= steps; i++) {
      const z = zMin + (i / steps) * (zMax - zMin);
      const { west, east } = getRiverBanks(z);
      const cx = side === 'west' ? west - offsetFromBank : east + offsetFromBank;

      if (i > 0) accLen += Math.hypot(cx - prevX, z - prevZ);
      prevX = cx;
      prevZ = z;

      positions.push(cx - width / 2, GROUND_Y + 0.09, z);
      positions.push(cx + width / 2, GROUND_Y + 0.09, z);
      uvs.push(0, accLen / 28);
      uvs.push(1, accLen / 28);

      if (i < steps) {
        const b = i * 2;
        indices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mat = makeRoadMaterial(1);
    roadMaterials.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // 1. Major Bund & Puxi Boulevards
  // Zhongshan East 1st Road (中山东一路)
  addCurvedBankRoad('west', 32, -310, 620, 22, 80);
  addCurvedBankRoad('west', 32, -850, -375, 20, 35);
  // Binjiang Avenue (陆家嘴滨江大道)
  addCurvedBankRoad('east', 38, -820, 740, 22, 95);

  // Nanjing East Road (南京东路) running West from The Bund
  addStraightRoad(-185, -60, -960, -60, 22, GROUND_Y + 0.09);
  // Yan'an East Road surface avenue underneath elevated highway
  addStraightRoad(-185, 165, -960, 165, 24, GROUND_Y + 0.08);
  // Parallel Puxi North-South Avenues
  addStraightRoad(-320, -295, -320, 620, 18);
  addStraightRoad(-490, -295, -490, 620, 18);
  addStraightRoad(-680, -295, -680, 620, 18);
  // Additional Puxi East-West cross streets
  addStraightRoad(-210, -210, -920, -210, 15);
  addStraightRoad(-210, 40, -920, 40, 15);
  addStraightRoad(-210, 320, -920, 320, 16);
  addStraightRoad(-240, 460, -920, 460, 24); // Nanpu Bridge Puxi approach

  // 2. Major Pudong / Lujiazui Boulevards
  // Century Avenue (世纪大道 - grand diagonal-ish spine from Mingzhu Roundabout SE)
  addStraightRoad(285, -35, 920, 250, 28, GROUND_Y + 0.1);
  // Lujiazui West & East Roads
  addStraightRoad(285, -35, 175, -35, 20);
  addStraightRoad(285, -35, 285, 580, 22);
  addStraightRoad(420, -300, 420, 620, 20);
  addStraightRoad(585, -360, 585, 620, 20);
  addStraightRoad(760, -400, 760, 620, 18);
  // Pudong East-West Roads
  addStraightRoad(200, 165, 940, 165, 20);
  addStraightRoad(240, -210, 940, -210, 18);
  addStraightRoad(360, 460, 940, 460, 24); // Nanpu Bridge Pudong approach

  // Mingzhu Roundabout Circular Asphalt Ring
  const roundGeo = new THREE.RingGeometry(36, 55, 48);
  roundGeo.rotateX(-Math.PI / 2);
  const roundMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.78 });
  const roundMesh = new THREE.Mesh(roundGeo, roundMat);
  roundMesh.position.set(LUJIAZUI_RING.cx, GROUND_Y + 0.12, LUJIAZUI_RING.cz);
  roundMesh.receiveShadow = true;
  group.add(roundMesh);

  // =========================================================================
  // 3. NANPU CABLE-STAYED BRIDGE (南浦大桥) — Iconic Drivable Crossing!
  // =========================================================================
  const bridgeGroup = new THREE.Group();
  const bridgeSteps = 72;
  const bPos = [];
  const bUvs = [];
  const bIdx = [];
  const bThick = 1.6;
  const sidePos = [];
  const sideIdx = [];

  for (let i = 0; i <= bridgeSteps; i++) {
    const t = i / bridgeSteps;
    const x = NANPU_BRIDGE.xStart + t * (NANPU_BRIDGE.xEnd - NANPU_BRIDGE.xStart);
    const y = getNanpuBridgeHeight(x, NANPU_BRIDGE.z);
    const z1 = NANPU_BRIDGE.z - NANPU_BRIDGE.halfWidth;
    const z2 = NANPU_BRIDGE.z + NANPU_BRIDGE.halfWidth;

    bPos.push(x, y, z1, x, y, z2);
    bUvs.push(0, t * 24, 1, t * 24);

    // Side concrete girder fascia
    sidePos.push(x, y + 0.9, z1, x, y - bThick, z1);
    sidePos.push(x, y + 0.9, z2, x, y - bThick, z2);

    if (i < bridgeSteps) {
      const b = i * 2;
      bIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      const sb = i * 4;
      sideIdx.push(sb, sb + 4, sb + 1, sb + 1, sb + 4, sb + 5);
      sideIdx.push(sb + 2, sb + 3, sb + 6, sb + 3, sb + 7, sb + 6);
    }
  }

  const deckGeo = new THREE.BufferGeometry();
  deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
  deckGeo.setAttribute('uv', new THREE.Float32BufferAttribute(bUvs, 2));
  deckGeo.setIndex(bIdx);
  deckGeo.computeVertexNormals();
  const deckMat = makeRoadMaterial(1);
  roadMaterials.push(deckMat);
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.receiveShadow = true;
  bridgeGroup.add(deckMesh);

  const girderGeo = new THREE.BufferGeometry();
  girderGeo.setAttribute('position', new THREE.Float32BufferAttribute(sidePos, 3));
  girderGeo.setIndex(sideIdx);
  girderGeo.computeVertexNormals();
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0xb8bec8,
    roughness: 0.7,
    metalness: 0.15,
    side: THREE.DoubleSide
  });
  bridgeGroup.add(new THREE.Mesh(girderGeo, concreteMat));

  // Twin H-shaped Cable-Stayed Pylons
  const pylonXs = [-95, 185];
  const pylonHeight = 108;
  const cableMat = new THREE.LineBasicMaterial({ color: 0xffe4a8, transparent: true, opacity: 0.85 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2a3c });

  for (const px of pylonXs) {
    // Two angled concrete legs
    const legGeo = new THREE.BoxGeometry(5.5, pylonHeight, 4.5);
    const leftLeg = new THREE.Mesh(legGeo, concreteMat);
    leftLeg.position.set(px, pylonHeight / 2 - 4, NANPU_BRIDGE.z - 16.5);
    leftLeg.rotation.x = 0.035;
    leftLeg.castShadow = true;
    bridgeGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, concreteMat);
    rightLeg.position.set(px, pylonHeight / 2 - 4, NANPU_BRIDGE.z + 16.5);
    rightLeg.rotation.x = -0.035;
    rightLeg.castShadow = true;
    bridgeGroup.add(rightLeg);

    // Three horizontal crossbeams forming iconic H-pylon
    for (const cy of [20, 62, 95]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(4.5, 4.2, 33), concreteMat);
      beam.position.set(px, cy, NANPU_BRIDGE.z);
      bridgeGroup.add(beam);
    }

    // Aviation red warning lights on top
    for (const dz of [-14.5, 14.5]) {
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), beaconMat);
      beacon.position.set(px, pylonHeight - 2, NANPU_BRIDGE.z + dz);
      bridgeGroup.add(beacon);
    }

    // Harp / Fan Stay Cables from pylon top to bridge deck
    const cablePts = [];
    for (let side of [-1, 1]) {
      const zCable = NANPU_BRIDGE.z + side * (NANPU_BRIDGE.halfWidth - 0.5);
      for (let k = 1; k <= 12; k++) {
        const anchorY = 58 + k * 3.4;
        const reach = k * 14.5;
        for (const dir of [-1, 1]) {
          const ax = px + dir * reach;
          if (ax < NANPU_BRIDGE.xStart + 10 || ax > NANPU_BRIDGE.xEnd - 10) continue;
          const ay = getNanpuBridgeHeight(ax, NANPU_BRIDGE.z) + 0.5;
          cablePts.push(new THREE.Vector3(px, anchorY, zCable));
          cablePts.push(new THREE.Vector3(ax, ay, zCable));
        }
      }
    }
    const cableGeo = new THREE.BufferGeometry().setFromPoints(cablePts);
    bridgeGroup.add(new THREE.LineSegments(cableGeo, cableMat));
  }

  // Luminous golden bridge deck light strips
  const bridgeLedMat = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xffb838,
    emissiveIntensity: 1.8
  });
  for (let i = 0; i < bridgeSteps; i += 2) {
    const t = i / bridgeSteps;
    const x = NANPU_BRIDGE.xStart + t * (NANPU_BRIDGE.xEnd - NANPU_BRIDGE.xStart);
    const y = getNanpuBridgeHeight(x, NANPU_BRIDGE.z);
    for (const side of [-1, 1]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.4, 0.4), bridgeLedMat);
      lamp.position.set(x, y + 1.1, NANPU_BRIDGE.z + side * NANPU_BRIDGE.halfWidth);
      bridgeGroup.add(lamp);
    }
  }
  group.add(bridgeGroup);

  // =========================================================================
  // 4. WAIBAIDU STEEL TRUSS BRIDGE (外白渡桥) over Suzhou Creek
  // =========================================================================
  const wbdGroup = new THREE.Group();
  const wbdSteps = 24;
  const wPos = [];
  const wUvs = [];
  const wIdx = [];
  for (let i = 0; i <= wbdSteps; i++) {
    const t = i / wbdSteps;
    const z = WAIBAIDU_BRIDGE.zStart + t * (WAIBAIDU_BRIDGE.zEnd - WAIBAIDU_BRIDGE.zStart);
    const y = getWaibaiduBridgeHeight(WAIBAIDU_BRIDGE.x, z);
    wPos.push(WAIBAIDU_BRIDGE.x - WAIBAIDU_BRIDGE.halfWidth, y, z);
    wPos.push(WAIBAIDU_BRIDGE.x + WAIBAIDU_BRIDGE.halfWidth, y, z);
    wUvs.push(0, t * 4, 1, t * 4);
    if (i < wbdSteps) {
      const b = i * 2;
      wIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
  }
  const wDeckGeo = new THREE.BufferGeometry();
  wDeckGeo.setAttribute('position', new THREE.Float32BufferAttribute(wPos, 3));
  wDeckGeo.setAttribute('uv', new THREE.Float32BufferAttribute(wUvs, 2));
  wDeckGeo.setIndex(wIdx);
  wDeckGeo.computeVertexNormals();
  wbdGroup.add(new THREE.Mesh(wDeckGeo, makeRoadMaterial(1)));

  // Iconic double steel truss arches (illuminated at night!)
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x3b4450,
    emissive: 0x4a3114,
    emissiveIntensity: 0.75,
    metalness: 0.65,
    roughness: 0.38
  });

  for (const spanCenterZ of [-360, -320]) {
    for (const side of [-1, 1]) {
      const tx = WAIBAIDU_BRIDGE.x + side * (WAIBAIDU_BRIDGE.halfWidth - 0.5);
      // Curved upper arch chord built from segments
      const archSegs = 8;
      for (let s = 0; s < archSegs; s++) {
        const a0 = (s / archSegs) * Math.PI;
        const a1 = ((s + 1) / archSegs) * Math.PI;
        const z0 = spanCenterZ - 19 + (s / archSegs) * 38;
        const z1 = spanCenterZ - 19 + ((s + 1) / archSegs) * 38;
        const y0 = GROUND_Y + 2.2 + Math.sin(a0) * 9.5;
        const y1 = GROUND_Y + 2.2 + Math.sin(a1) * 9.5;
        const len = Math.hypot(z1 - z0, y1 - y0);
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, len), trussMat);
        bar.position.set(tx, (y0 + y1) / 2, (z0 + z1) / 2);
        bar.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
        wbdGroup.add(bar);

        // Vertical truss post
        const postH = y0 - GROUND_Y - 1.5;
        if (postH > 1.2) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.65, postH, 0.65), trussMat);
          post.position.set(tx, GROUND_Y + 1.5 + postH / 2, z0);
          wbdGroup.add(post);
        }
      }
    }
    // Overhead cross-bracing between left & right arches
    for (const dz of [-8, 0, 8]) {
      const brace = new THREE.Mesh(
        new THREE.BoxGeometry(WAIBAIDU_BRIDGE.halfWidth * 2, 0.6, 0.6),
        trussMat
      );
      brace.position.set(WAIBAIDU_BRIDGE.x, GROUND_Y + 11.2, spanCenterZ + dz);
      wbdGroup.add(brace);
    }
  }
  group.add(wbdGroup);

  // =========================================================================
  // 5. YAN'AN ELEVATED HIGHWAY (延安东路高架 — Iconic Glowing Blue LED Underside!)
  // =========================================================================
  const elevGroup = new THREE.Group();
  const elevSteps = 48;
  const ePos = [];
  const eUvs = [];
  const eIdx = [];

  for (let i = 0; i <= elevSteps; i++) {
    const t = i / elevSteps;
    const x = YANAN_ELEVATED.xFarWest + t * (YANAN_ELEVATED.xRampEnd - YANAN_ELEVATED.xFarWest);
    const y = getYananElevatedHeight(x, YANAN_ELEVATED.z);
    const z1 = YANAN_ELEVATED.z - YANAN_ELEVATED.halfWidth;
    const z2 = YANAN_ELEVATED.z + YANAN_ELEVATED.halfWidth;
    ePos.push(x, y, z1, x, y, z2);
    eUvs.push(0, t * 28, 1, t * 28);
    if (i < elevSteps) {
      const b = i * 2;
      eIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute('position', new THREE.Float32BufferAttribute(ePos, 3));
  eGeo.setAttribute('uv', new THREE.Float32BufferAttribute(eUvs, 2));
  eGeo.setIndex(eIdx);
  eGeo.computeVertexNormals();
  const eMat = makeRoadMaterial(1);
  roadMaterials.push(eMat);
  elevGroup.add(new THREE.Mesh(eGeo, eMat));

  // Concrete piers & Shanghai's famous electric-blue elevated highway neon bands!
  const blueLedMat = new THREE.MeshStandardMaterial({
    color: 0x30c8ff,
    emissive: 0x0088ff,
    emissiveIntensity: 2.2,
    roughness: 0.2
  });

  const flatLen = YANAN_ELEVATED.xRampStart - YANAN_ELEVATED.xFarWest;
  const flatMidX = (YANAN_ELEVATED.xRampStart + YANAN_ELEVATED.xFarWest) / 2;
  for (const side of [-1, 1]) {
    const blueStrip = new THREE.Mesh(new THREE.BoxGeometry(flatLen, 0.75, 0.55), blueLedMat);
    blueStrip.position.set(
      flatMidX,
      YANAN_ELEVATED.deckHeight - 0.65,
      YANAN_ELEVATED.z + side * (YANAN_ELEVATED.halfWidth + 0.1)
    );
    elevGroup.add(blueStrip);
  }

  for (let x = YANAN_ELEVATED.xFarWest + 30; x <= YANAN_ELEVATED.xRampStart; x += 48) {
    const pier = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 2.2, YANAN_ELEVATED.deckHeight - GROUND_Y, 12),
      concreteMat
    );
    pier.position.set(x, GROUND_Y + (YANAN_ELEVATED.deckHeight - GROUND_Y) / 2, YANAN_ELEVATED.z);
    elevGroup.add(pier);
  }
  group.add(elevGroup);

  // =========================================================================
  // 6. LUJIAZUI ELEVATED PEDESTRIAN RING (陆家嘴环形天桥)
  // =========================================================================
  const ringGroup = new THREE.Group();
  const ringDeckGeo = new THREE.RingGeometry(
    LUJIAZUI_RING.radius - LUJIAZUI_RING.halfWidth,
    LUJIAZUI_RING.radius + LUJIAZUI_RING.halfWidth,
    64
  );
  ringDeckGeo.rotateX(-Math.PI / 2);
  const ringDeckMat = new THREE.MeshStandardMaterial({
    color: 0xd0d7e2,
    roughness: 0.45,
    metalness: 0.25,
    side: THREE.DoubleSide
  });
  const ringDeck = new THREE.Mesh(ringDeckGeo, ringDeckMat);
  ringDeck.position.set(LUJIAZUI_RING.cx, LUJIAZUI_RING.height, LUJIAZUI_RING.cz);
  ringGroup.add(ringDeck);

  // Luminous cyan architectural trim ring
  const ringTrim = new THREE.Mesh(
    new THREE.TorusGeometry(LUJIAZUI_RING.radius + LUJIAZUI_RING.halfWidth, 0.42, 10, 72),
    blueLedMat
  );
  ringTrim.rotation.x = Math.PI / 2;
  ringTrim.position.set(LUJIAZUI_RING.cx, LUJIAZUI_RING.height - 0.35, LUJIAZUI_RING.cz);
  ringGroup.add(ringTrim);

  // Support pillars around the circular skywalk
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.0, LUJIAZUI_RING.height - GROUND_Y, 10),
      concreteMat
    );
    col.position.set(
      LUJIAZUI_RING.cx + Math.cos(a) * LUJIAZUI_RING.radius,
      GROUND_Y + (LUJIAZUI_RING.height - GROUND_Y) / 2,
      LUJIAZUI_RING.cz + Math.sin(a) * LUJIAZUI_RING.radius
    );
    ringGroup.add(col);
  }
  group.add(ringGroup);

  // =========================================================================
  // 7. INSTANCED STREETLAMPS & FRENCH PLANE TREES (法式梧桐树)
  // =========================================================================
  const lampPositions = [];
  const treePositions = [];

  // Along The Bund & Binjiang promenades
  for (let z = -290; z <= 520; z += 36) {
    const { west, east } = getRiverBanks(z);
    lampPositions.push({ x: west - 16, z, warm: true });
    lampPositions.push({ x: east + 18, z, warm: false });
    if (z % 72 === 0) {
      treePositions.push({ x: west - 20, z: z + 14 });
      treePositions.push({ x: east + 24, z: z + 14 });
    }
  }
  // Along Nanjing Road & Century Ave
  for (let x = -220; x >= -820; x -= 42) {
    lampPositions.push({ x, z: -47, warm: true });
    lampPositions.push({ x, z: -73, warm: true });
    treePositions.push({ x: x + 16, z: -46 });
    treePositions.push({ x: x + 16, z: -74 });
  }
  // Trees inside Lujiazui Central Park & Mingzhu Roundabout
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r = 34 + (i % 3) * 10;
    treePositions.push({
      x: 355 + Math.cos(a) * r * 1.15,
      z: -145 + Math.sin(a) * r * 0.85
    });
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    treePositions.push({
      x: LUJIAZUI_RING.cx + Math.cos(a) * 26,
      z: LUJIAZUI_RING.cz + Math.sin(a) * 26
    });
  }

  // Instanced Lamp Poles & Glowing Globes
  const poleGeo = new THREE.CylinderGeometry(0.14, 0.22, 7.5, 6);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x252b34, metalness: 0.7, roughness: 0.4 });
  const bulbGeo = new THREE.SphereGeometry(0.55, 8, 8);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff0cc,
    emissive: 0xffc864,
    emissiveIntensity: 2.0
  });

  const poleInst = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
  const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, lampPositions.length);
  const dummy = new THREE.Object3D();

  lampPositions.forEach((p, idx) => {
    dummy.position.set(p.x, GROUND_Y + 3.75, p.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poleInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(p.x, GROUND_Y + 7.7, p.z);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(idx, dummy.matrix);
  });
  group.add(poleInst, bulbInst);

  // Instanced Trees (trunk + organic multi-sphere canopy)
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 4.2, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3b2d, roughness: 0.95 });
  const crownGeo = new THREE.DodecahedronGeometry(3.2, 1);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x2d5a34, roughness: 0.85 });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);

  treePositions.forEach((p, idx) => {
    const s = 0.85 + ((idx * 37) % 10) * 0.045;
    dummy.position.set(p.x, GROUND_Y + 2.1 * s, p.z);
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, idx * 1.1, 0);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(p.x, GROUND_Y + 5.6 * s, p.z);
    dummy.scale.set(s * 1.1, s * 0.92, s * 1.1);
    dummy.updateMatrix();
    crownInst.setMatrixAt(idx, dummy.matrix);
  });
  group.add(trunkInst, crownInst);

  scene.add(group);

  return {
    group,
    update(nightFactor, rainFactor) {
      blueLedMat.emissiveIntensity = 0.25 + nightFactor * 2.4;
      bridgeLedMat.emissiveIntensity = 0.2 + nightFactor * 2.1;
      bulbMat.emissiveIntensity = 0.15 + nightFactor * 2.5;
      trussMat.emissiveIntensity = nightFactor * 1.0;
      cableMat.opacity = 0.45 + nightFactor * 0.45;
      // Wet asphalt sheen during rainy neon mode!
      const roadRough = THREE.MathUtils.lerp(0.72, 0.18, rainFactor);
      const roadMetal = THREE.MathUtils.lerp(0.14, 0.55, rainFactor);
      for (const m of roadMaterials) {
        m.roughness = roadRough;
        m.metalness = roadMetal;
      }
    }
  };
}
