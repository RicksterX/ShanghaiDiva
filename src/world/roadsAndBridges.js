import * as THREE from 'three';
import {
  GROUND_Y,
  getRiverBanks,
  NANPU_BRIDGE,
  getNanpuBridgeHeight,
  NANPU_SPIRAL,
  NORTH_SOUTH_ELEVATED,
  WAIBAIDU_BRIDGE,
  getWaibaiduBridgeHeight,
  YANAN_ELEVATED,
  getYananElevatedHeight,
  LUJIAZUI_RING,
  BUND_PIER,
  LUJIAZUI_PIER
} from './config.js';
import {
  createRoadTexture,
  createIntersectionTexture,
  createShanghaiRoadSignTexture,
  createDragonPillarTexture
} from './textures.js';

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

  // Helper: smooth spline road ribbon for seamless bridge & boulevard connectors
  function addCurvedSplineRoad(pointsXZ, widthStart, widthEnd = widthStart, steps = 28, y = GROUND_Y + 0.095) {
    const curve = new THREE.CatmullRomCurve3(
      pointsXZ.map(([x, z]) => new THREE.Vector3(x, y, z)),
      false,
      'centripetal',
      0.5
    );
    const positions = [];
    const uvs = [];
    const indices = [];
    let accLen = 0;
    let prevP = null;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const tanLen = Math.hypot(tan.x, tan.z) || 1;
      const tx = tan.x / tanLen;
      const tz = tan.z / tanLen;
      // Right-hand perpendicular in XZ plane when moving along (tx, tz)
      const rx = -tz;
      const rz = tx;
      const halfW = THREE.MathUtils.lerp(widthStart, widthEnd, t) * 0.5;

      if (prevP) accLen += Math.hypot(p.x - prevP.x, p.z - prevP.z);
      prevP = p;

      positions.push(p.x - rx * halfW, y, p.z - rz * halfW);
      positions.push(p.x + rx * halfW, y, p.z + rz * halfW);
      uvs.push(0, accLen / 28);
      uvs.push(1, accLen / 28);

      if (i < steps) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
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
  // Zhongshan East 1st Road (中山东一路) -> smooth connector into Waibaidu Bridge -> W Shanghai -> North Bund Blvd
  addCurvedBankRoad('west', 32, -265, 620, 22, 80);
  addCurvedSplineRoad(
    [
      [getRiverBanks(-264).west - 32, -264],
      [getRiverBanks(-276).west - 32, -276],
      [-170.5, -289],
      [WAIBAIDU_BRIDGE.x, WAIBAIDU_BRIDGE.zEnd + 1],
      [WAIBAIDU_BRIDGE.x, WAIBAIDU_BRIDGE.zEnd - 1.5]
    ],
    22,
    22,
    22
  );
  addCurvedSplineRoad(
    [
      [WAIBAIDU_BRIDGE.x, WAIBAIDU_BRIDGE.zStart + 1.5],
      [WAIBAIDU_BRIDGE.x, WAIBAIDU_BRIDGE.zStart - 3.5],
      [-159, -395],
      [-142, -403],
      [-121, -412],
      [getRiverBanks(-422).west - 32, -422],
      [getRiverBanks(-430).west - 32, -430]
    ],
    22,
    20,
    30
  );
  addCurvedBankRoad('west', 32, -850, -422, 20, 35);
  // Binjiang Avenue (陆家嘴滨江大道) — splits cleanly into an Underground Tunnel beneath Lujiazui North Beach (z in [-418..-234])!
  addCurvedBankRoad('east', 38, -820, -418, 22, 36);
  addCurvedBankRoad('east', 38, -234, 740, 22, 65);

  // Sleek Shanghai Binjiang Underpass Tunnel Portals (North @ z=-418, South @ z=-234)
  function buildBinjiangTunnelPortal(portalZ, faceDir) {
    const { east } = getRiverBanks(portalZ);
    const { east: eastNext } = getRiverBanks(portalZ + faceDir * 10);
    const rotY = Math.atan2(eastNext - east, faceDir * 10);
    const tg = new THREE.Group();
    tg.position.set(east + 38, GROUND_Y, portalZ);
    tg.rotation.y = rotY;

    const concMat = new THREE.MeshStandardMaterial({ color: 0x3b4250, roughness: 0.72, metalness: 0.18 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf5, roughness: 0.42, metalness: 0.35 });
    const voidMat = new THREE.MeshBasicMaterial({ color: 0x070a10 });
    const ledGreenMat = new THREE.MeshStandardMaterial({
      color: 0x22ff99,
      emissive: 0x18e080,
      emissiveIntensity: 2.2
    });
    const sodiumMat = new THREE.MeshStandardMaterial({
      color: 0xffd27a,
      emissive: 0xffb84d,
      emissiveIntensity: 1.8
    });

    // Portal frame arch + recessed dark tunnel mouth
    const topLint = new THREE.Mesh(new THREE.BoxGeometry(24.4, 1.35, 3.6), concMat);
    topLint.position.set(0, 4.95, -1.6);
    tg.add(topLint);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(24.8, 0.24, 3.8), trimMat);
    topTrim.position.set(0, 5.65, -1.6);
    tg.add(topTrim);

    // Side concrete piers + sloping approach retaining wing walls
    for (const sx of [-11.6, 11.6]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5.6, 4.2), concMat);
      pier.position.set(sx, 2.8, -1.6);
      tg.add(pier);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.6, 22.0), concMat);
      wing.position.set(sx, 1.15, 11.2);
      wing.rotation.x = 0.08;
      tg.add(wing);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 22.0), trimMat);
      rail.position.set(sx, 2.48, 11.2);
      rail.rotation.x = 0.08;
      tg.add(rail);
    }

    // Dark tunnel opening plane + receding sodium ceiling light strips
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(22.2, 4.6), voidMat);
    mouth.position.set(0, 2.3, 0.22);
    tg.add(mouth);

    for (const lx of [-6.0, 6.0]) {
      const laneLed = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.36, 0.22), ledGreenMat);
      laneLed.position.set(lx, 4.7, 0.28);
      tg.add(laneLed);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 2.6), sodiumMat);
      strip.position.set(lx, 4.1, 1.2);
      tg.add(strip);
    }

    // Glowing overhead tunnel fascia signboard
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 96;
    const sctx = signCanvas.getContext('2d');
    sctx.fillStyle = '#0e2438';
    sctx.fillRect(0, 0, 512, 96);
    sctx.strokeStyle = '#38e8ff';
    sctx.lineWidth = 4;
    sctx.strokeRect(4, 4, 504, 88);
    sctx.fillStyle = '#ffffff';
    sctx.textAlign = 'center';
    sctx.font = 'bold 30px "PingFang SC", sans-serif';
    sctx.fillText('陆家嘴北滨江下穿隧道', 256, 44);
    sctx.fillStyle = '#5ce1e6';
    sctx.font = '600 20px "Helvetica Neue", sans-serif';
    sctx.fillText('LUJIAZUI BEACH UNDERPASS TUNNEL', 256, 76);
    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 2.1),
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.65,
        roughness: 0.3
      })
    );
    signMesh.position.set(0, 5.0, 0.28);
    tg.add(signMesh);

    group.add(tg);
  }
  buildBinjiangTunnelPortal(-418, -1); // North Portal facing -Z
  buildBinjiangTunnelPortal(-234, 1);  // South Portal facing +Z

  // Nanjing East Road (南京东路) running West from The Bund
  addStraightRoad(-185, -60, -960, -60, 22, GROUND_Y + 0.09);
  // Yan'an East Road surface avenue underneath elevated highway (extending West to Hongqiao T2!)
  addStraightRoad(-185, 165, -1085, 165, 24, GROUND_Y + 0.08);
  // Parallel Puxi North-South Avenues
  addStraightRoad(-320, -295, -320, 620, 18);
  addStraightRoad(-490, -295, -490, 620, 18);
  addStraightRoad(-680, -295, -680, 620, 18);
  // Additional Puxi East-West cross streets (running cleanly between every Bund Heritage building!)
  addStraightRoad(-172, -210, -920, -210, 15); // Beijing Rd E (北京东路)
  addStraightRoad(-172, 46, -920, 46, 14);     // Hankou Rd (汉口路)
  addStraightRoad(-165, 320, -920, 320, 16);
  // Historic Bund side streets slicing cleanly between individual Bund Heritage palaces into Puxi!
  for (const bz of [-146, -2, 98, 232, 290]) {
    const bxStart = getRiverBanks(bz).west - 32;
    addStraightRoad(bxStart, bz, -320, bz, 12.5, GROUND_Y + 0.085);
  }
  addStraightRoad(-240, 460, -920, 460, 24); // Nanpu Bridge Puxi approach

  // 2. Major Pudong / Lujiazui Boulevards
  // Century Avenue (世纪大道 - grand diagonal-ish spine from Mingzhu Roundabout SE)
  addStraightRoad(285, -35, 920, 250, 28, GROUND_Y + 0.1);
  // Lujiazui West & East Roads
  addStraightRoad(285, -35, 175, -35, 20);
  addStraightRoad(285, -35, 285, 165, 22);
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
  // 2B. AUTHENTIC SHANGHAI INTERSECTIONS, ZEBRA CROSSWALKS, TRAFFIC LIGHTS & SIGNS!
  // =========================================================================
  const interTex = createIntersectionTexture();
  const interMat = new THREE.MeshStandardMaterial({
    map: interTex,
    roughness: 0.7,
    metalness: 0.15
  });
  roadMaterials.push(interMat);

  const signalPoleMat = new THREE.MeshStandardMaterial({ color: 0x2a303a, metalness: 0.72, roughness: 0.35 });
  const signalBoxMat = new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.5 });
  const greenLensMat = new THREE.MeshStandardMaterial({ color: 0x18ff68, emissive: 0x12ff60, emissiveIntensity: 2.8 });
  const redLensMat = new THREE.MeshStandardMaterial({ color: 0xff263c, emissive: 0xff1e34, emissiveIntensity: 2.8 });
  const yellowLensMat = new THREE.MeshStandardMaterial({ color: 0xffbe2e, emissive: 0xffae1e, emissiveIntensity: 0.2 });

  const greenLensBMat = new THREE.MeshStandardMaterial({ color: 0x18ff68, emissive: 0x12ff60, emissiveIntensity: 0.2 });
  const redLensBMat = new THREE.MeshStandardMaterial({ color: 0xff263c, emissive: 0xff1e34, emissiveIntensity: 2.8 });

  function addIntersection(ix, iz, size = 25, addSignals = true) {
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(size, size), interMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(ix, GROUND_Y + 0.14, iz);
    pad.receiveShadow = true;
    group.add(pad);

    if (!addSignals) return;

    // Pair of Shanghai Cantilever Overhead Traffic Signal Gantries (just like Reference Photo #2!)
    const corners = [
      { dx: -size * 0.52, dz: -size * 0.52, armRotY: 0, phaseA: true },
      { dx: size * 0.52, dz: size * 0.52, armRotY: Math.PI, phaseA: false }
    ];
    for (const c of corners) {
      const sg = new THREE.Group();
      sg.position.set(ix + c.dx, GROUND_Y, iz + c.dz);
      sg.rotation.y = c.armRotY;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 7.6, 8), signalPoleMat);
      pole.position.y = 3.8;
      sg.add(pole);

      // Horizontal cantilever arm reaching out over the traffic lanes
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 7.2, 8), signalPoleMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(3.6, 7.1, 0);
      sg.add(arm);

      // Signal light housing + Red / Yellow / Green glowing lenses + traffic camera!
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 0.45), signalBoxMat);
      box.position.set(5.4, 6.85, 0);
      sg.add(box);

      const lensGeo = new THREE.CircleGeometry(0.18, 10);
      const rLens = new THREE.Mesh(lensGeo, c.phaseA ? redLensMat : redLensBMat);
      rLens.position.set(4.95, 6.85, 0.24);
      const yLens = new THREE.Mesh(lensGeo, yellowLensMat);
      yLens.position.set(5.4, 6.85, 0.24);
      const gLens = new THREE.Mesh(lensGeo, c.phaseA ? greenLensMat : greenLensBMat);
      gLens.position.set(5.85, 6.85, 0.24);
      sg.add(rLens, yLens, gLens);

      // White CCTV traffic camera pod mounted on gantry arm
      const cam = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.55), new THREE.MeshStandardMaterial({ color: 0xd8dfe8 }));
      cam.position.set(3.4, 7.38, 0.15);
      sg.add(cam);

      group.add(sg);
    }
  }

  // Place crisp zebra-crosswalk intersections across key Bund, Puxi & Pudong junctions!
  const bundCrossZs = [-210, -60, 40, 165, 320];
  for (const cz of bundCrossZs) {
    const bx = getRiverBanks(cz).west - 32;
    addIntersection(bx, cz, 26, true);
  }
  // Puxi grid intersections (Nanjing Rd, Yan'an Rd, Fuzhou Rd × Sichuan/Jiangxi/Henan)
  for (const px of [-320, -490, -680]) {
    for (const pz of [-210, -60, 40, 165, 320]) {
      addIntersection(px, pz, 23, pz === -60 || pz === 40 || pz === 165);
    }
  }
  // Pudong Binjiang & Lujiazui intersections
  for (const cz of [-210, -35, 165]) {
    const ex = getRiverBanks(cz).east + 38;
    addIntersection(ex, cz, 25, true);
  }
  for (const px of [285, 420, 585]) {
    for (const pz of [-210, 165]) {
      addIntersection(px, pz, 24, px !== 585);
    }
  }

  // Raised Granite Sidewalk Curbs lining Zhongshan East 1st Road (Bund side) & Nanjing East Road
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x8e887d, roughness: 0.78 });
  const njCurb1 = new THREE.Mesh(new THREE.BoxGeometry(740, 0.36, 3.2), curbMat);
  njCurb1.position.set(-570, GROUND_Y + 0.18, -47.5);
  const njCurb2 = new THREE.Mesh(new THREE.BoxGeometry(740, 0.36, 3.2), curbMat);
  njCurb2.position.set(-570, GROUND_Y + 0.18, -72.5);
  group.add(njCurb1, njCurb2);

  // Iconic Shanghai Blue Overhead Road Direction Gantries (上海蓝底白字指路牌)
  function addRoadSignGantry(x, z, rotY, cnTop, enTop, cnBot = '') {
    const g = new THREE.Group();
    g.position.set(x, GROUND_Y, z);
    g.rotation.y = rotY;

    const span = 24;
    for (const sx of [-span / 2, span / 2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 9.2, 8), signalPoleMat);
      post.position.set(sx, 4.6, 0);
      g.add(post);
    }
    const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, span + 0.6, 8), signalPoleMat);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.y = 8.8;
    g.add(crossBar);

    const signTex = createShanghaiRoadSignTexture(cnTop, enTop, cnBot);
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      emissiveMap: signTex,
      emissive: new THREE.Color(0xdcf0ff),
      emissiveIntensity: 0.55,
      roughness: 0.35
    });
    const board = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.0, 0.26), signMat);
    board.position.set(0, 7.35, 0.28); // Hung cleanly below & forward of crossbar so text is 100% unobstructed!
    g.add(board);

    group.add(g);
  }

  addRoadSignGantry(getRiverBanks(-15).west - 32, -15, 0, '中山东一路 · 外滩', 'Zhongshan East 1st Rd', '↑ 南京东路 / 外白渡桥');
  addRoadSignGantry(getRiverBanks(115).west - 32, 115, 0, '延安东路高架', 'Yanan East Rd Elevated', '← 人民广场   南浦大桥 ↑');
  addRoadSignGantry(getRiverBanks(10).east + 38, 10, 0, '陆家嘴滨江大道', 'Lujiazui Binjiang Ave', '↑ 东方明珠 / 陆家嘴环路');
  addRoadSignGantry(450, 40, Math.atan2(635, 285), '世 纪 大 道', 'Century Avenue', '↑ 陆家嘴金融城');

  // =========================================================================
  // 2C. PEDESTRIAN-VEHICLE SEPARATION GUARDRAILS & CURBS (外滩与滨江人车分流护栏)
  // =========================================================================
  const railMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf2, roughness: 0.35, metalness: 0.65 });
  const railPostGeo = new THREE.CylinderGeometry(0.08, 0.09, 1.05, 6);
  const railBarGeo = new THREE.BoxGeometry(0.12, 0.14, 11.0);
  const railSegments = [];
  for (let z = -275; z <= 350; z += 11) {
    const zMid = z + 5.5;
    // Leave clean openings at crosswalk intersections!
    if (Math.abs(zMid + 210) < 16 || Math.abs(zMid + 60) < 16 || Math.abs(zMid - 40) < 16 || Math.abs(zMid - 165) < 16 || Math.abs(zMid - 320) < 16) {
      continue;
    }
    const b0 = getRiverBanks(z);
    const b1 = getRiverBanks(z + 11);
    const wMid = (b0.west + b1.west) * 0.5;
    const rotW = Math.atan2(b1.west - b0.west, 11);
    const lenScaleW = (Math.hypot(b1.west - b0.west, 11) + 0.14) / 11.0;
    // Bund Promenade <-> Zhongshan East 1st Rd east curb & west sidewalk curb (seamless along river curve!)
    railSegments.push({ x: wMid - 20.6, z: zMid, rotY: rotW, lenScale: lenScaleW });
    railSegments.push({ x: wMid - 43.4, z: zMid, rotY: rotW, lenScale: lenScaleW });
    // Binjiang Promenade <-> Binjiang Ave curb (clear of Lujiazui North Beach Underpass Tunnel!)
    if (z >= -228) {
      const eMid = (b0.east + b1.east) * 0.5;
      const rotE = Math.atan2(b1.east - b0.east, 11);
      const lenScaleE = (Math.hypot(b1.east - b0.east, 11) + 0.14) / 11.0;
      railSegments.push({ x: eMid + 26.6, z: zMid, rotY: rotE, lenScale: lenScaleE });
    }
  }
  const railPostInst = new THREE.InstancedMesh(railPostGeo, railMat, railSegments.length);
  const railBarInst = new THREE.InstancedMesh(railBarGeo, railMat, railSegments.length);
  const rDummy = new THREE.Object3D();
  railSegments.forEach((seg, i) => {
    rDummy.rotation.set(0, seg.rotY, 0);
    rDummy.scale.set(1, 1, 1);
    rDummy.position.set(seg.x, GROUND_Y + 0.52, seg.z);
    rDummy.updateMatrix();
    railPostInst.setMatrixAt(i, rDummy.matrix);

    rDummy.scale.set(1, 1, seg.lenScale);
    rDummy.position.set(seg.x, GROUND_Y + 0.92, seg.z);
    rDummy.updateMatrix();
    railBarInst.setMatrixAt(i, rDummy.matrix);
  });
  group.add(railPostInst, railBarInst);

  // =========================================================================
  // 2D. BUND CRUISE PIER & LUJIAZUI SHUTTLE PIER (外滩观光游船码头 & 陆家嘴对岸接驳码头!)
  // =========================================================================
  const pierDeckMat = new THREE.MeshStandardMaterial({ color: 0x6b4c32, roughness: 0.78 });
  const pierSteelMat = new THREE.MeshStandardMaterial({ color: 0x2a3545, roughness: 0.45, metalness: 0.65 });
  const pierGlassMat = new THREE.MeshStandardMaterial({
    color: 0x9ce8ff,
    emissive: 0xffd27a,
    emissiveIntensity: 0.85,
    roughness: 0.15,
    metalness: 0.7,
    transparent: true,
    opacity: 0.85
  });
  const pierRoofMat = new THREE.MeshStandardMaterial({ color: 0x203044, roughness: 0.35, metalness: 0.75 });
  const pierLampMat = new THREE.MeshStandardMaterial({ color: 0xfff0c8, emissive: 0xffc052, emissiveIntensity: 2.2 });

  function buildFerryPier(side, pierZ, halfLen, titleCn, titleEn) {
    const pg = new THREE.Group();
    const banks = getRiverBanks(pierZ);
    const bankX = side === 'west' ? banks.west : banks.east;
    const towardRiver = side === 'west' ? 1 : -1;

    // 1. Floating Teak-Plank Pontoon Wharf extending out into Huangpu River
    const pontoonW = 16;
    const pontoonL = halfLen * 2;
    const pontoonX = bankX + towardRiver * 12;

    const pontoonHull = new THREE.Mesh(new THREE.BoxGeometry(pontoonW, 1.5, pontoonL), pierSteelMat);
    pontoonHull.position.set(pontoonX, 0.55, pierZ);
    pontoonHull.receiveShadow = true;
    pg.add(pontoonHull);

    const teakDeck = new THREE.Mesh(new THREE.BoxGeometry(pontoonW - 0.6, 0.25, pontoonL - 0.6), pierDeckMat);
    teakDeck.position.set(pontoonX, BUND_PIER.deckY - 0.05, pierZ);
    teakDeck.receiveShadow = true;
    pg.add(teakDeck);

    // Covered Boarding Gangway Bridge connecting Bund Promenade to Floating Pontoon
    const gangway = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.35, 8.2), pierDeckMat);
    gangway.position.set(bankX + towardRiver * 2.5, 1.5, pierZ);
    pg.add(gangway);

    // Modern Architectural Terminal Waiting Canopy Pavilion on the Pier
    const canopyW = 10.5;
    const canopyL = 22;
    const pavGlass = new THREE.Mesh(new THREE.BoxGeometry(canopyW - 2.5, 4.2, canopyL - 6), pierGlassMat);
    pavGlass.position.set(pontoonX - towardRiver * 2.2, BUND_PIER.deckY + 2.1, pierZ);
    pg.add(pavGlass);

    const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(canopyW + 2.5, 0.55, canopyL + 3), pierRoofMat);
    canopyRoof.position.set(pontoonX - towardRiver * 1.2, BUND_PIER.deckY + 4.7, pierZ);
    pg.add(canopyRoof);

    // Illuminated Pier Nameplate Signboard facing both River & Promenade!
    const pierSignTex = createShanghaiRoadSignTexture(titleCn, titleEn, '浦江观光邮轮接驳站');
    const pierSignMat = new THREE.MeshStandardMaterial({
      map: pierSignTex,
      emissiveMap: pierSignTex,
      emissive: new THREE.Color(0xffe6a8),
      emissiveIntensity: 0.9
    });
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 8.8), pierSignMat);
    signBoard.position.set(pontoonX + towardRiver * 3.8, BUND_PIER.deckY + 5.8, pierZ);
    pg.add(signBoard);

    // Mooring bollards, rubber fenders & warm glowing pier lanterns along wharf edge
    for (let dz = -halfLen + 4; dz <= halfLen - 4; dz += 10) {
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.9, 8), pierSteelMat);
      bollard.position.set(pontoonX + towardRiver * (pontoonW * 0.5 - 0.7), BUND_PIER.deckY + 0.45, pierZ + dz);
      pg.add(bollard);

      // Warm pier lamp posts along promenade side of wharf
      const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.2, 6), pierSteelMat);
      lp.position.set(pontoonX - towardRiver * (pontoonW * 0.5 - 1.2), BUND_PIER.deckY + 2.1, pierZ + dz);
      pg.add(lp);
      const lb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), pierLampMat);
      lb.position.set(pontoonX - towardRiver * (pontoonW * 0.5 - 1.2), BUND_PIER.deckY + 4.3, pierZ + dz);
      pg.add(lb);
    }

    group.add(pg);
  }

  buildFerryPier('west', BUND_PIER.z, BUND_PIER.halfLength, '外滩观光码头', 'THE BUND CRUISE PIER');
  buildFerryPier('east', LUJIAZUI_PIER.z, LUJIAZUI_PIER.halfLength, '陆家嘴游船码头', 'LUJIAZUI FERRY PIER');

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

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0xb8bec8,
    roughness: 0.72,
    metalness: 0.12,
    side: THREE.DoubleSide
  });
  const undersideConcreteMat = new THREE.MeshStandardMaterial({
    color: 0x868e9a,
    roughness: 0.86,
    metalness: 0.08,
    side: THREE.DoubleSide
  });

  // Reusable builder: generates solid opaque 3D concrete box girder (underside soffit + thick side fascia + raised parapet walls)
  // for ANY straight, arched, sloped, or spiral bridge / elevated highway so it is NEVER transparent from any angle!
  function buildSolidBoxGirder(samples, girderDepth = 1.5, parapetH = 1.0, parapetThick = 0.55) {
    const gGroup = new THREE.Group();
    const botPos = [];
    const botIdx = [];
    const wallPos = [];
    const wallIdx = [];
    const n = samples.length - 1;

    for (let i = 0; i <= n; i++) {
      const s = samples[i];
      // Compute inward unit vector across deck width so parapet top has real thickness
      const dx = s.rx - s.lx;
      const dz = s.rz - s.lz;
      const wLen = Math.hypot(dx, dz) || 1;
      const ux = (dx / wLen) * parapetThick;
      const uz = (dz / wLen) * parapetThick;

      // 1. Solid underside concrete soffit belly (slightly inset at bottom for authentic trapezoidal box girder!)
      const bIn = Math.min(parapetThick * 2.2, wLen * 0.12);
      const bx = (dx / wLen) * bIn;
      const bz = (dz / wLen) * bIn;
      botPos.push(
        s.lx + bx, s.ly - girderDepth, s.lz + bz,
        s.rx - bx, s.ry - girderDepth, s.rz - bz
      );

      // 2. Left & right sloped girder side walls + raised solid concrete crash parapets (outer wall + top cap + inner wall)
      // 8 vertices per station:
      // 0: left bottom soffit, 1: left outer top parapet, 2: left inner top parapet, 3: left inner deck edge
      // 4: right bottom soffit, 5: right outer top parapet, 6: right inner top parapet, 7: right inner deck edge
      wallPos.push(
        s.lx + bx, s.ly - girderDepth, s.lz + bz,
        s.lx, s.ly + parapetH, s.lz,
        s.lx + ux, s.ly + parapetH, s.lz + uz,
        s.lx + ux, s.ly - 0.05, s.lz + uz,

        s.rx - bx, s.ry - girderDepth, s.rz - bz,
        s.rx, s.ry + parapetH, s.rz,
        s.rx - ux, s.ry + parapetH, s.rz - uz,
        s.rx - ux, s.ry - 0.05, s.rz - uz
      );

      if (i < n) {
        const b = i * 2;
        botIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);

        const w0 = i * 8;
        const w1 = (i + 1) * 8;
        // Left side: outer fascia (0-1), top parapet cap (1-2), inner parapet face (2-3)
        for (let k = 0; k < 3; k++) {
          wallIdx.push(w0 + k, w1 + k, w0 + k + 1, w0 + k + 1, w1 + k, w1 + k + 1);
        }
        // Right side: outer fascia (4-5), top parapet cap (5-6), inner parapet face (6-7)
        for (let k = 4; k < 7; k++) {
          wallIdx.push(w0 + k, w0 + k + 1, w1 + k, w0 + k + 1, w1 + k + 1, w1 + k);
        }
      }
    }

    const botGeo = new THREE.BufferGeometry();
    botGeo.setAttribute('position', new THREE.Float32BufferAttribute(botPos, 3));
    botGeo.setIndex(botIdx);
    botGeo.computeVertexNormals();
    const botMesh = new THREE.Mesh(botGeo, undersideConcreteMat);
    botMesh.castShadow = true;
    botMesh.receiveShadow = true;
    gGroup.add(botMesh);

    const wallGeo = new THREE.BufferGeometry();
    wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallPos, 3));
    wallGeo.setIndex(wallIdx);
    wallGeo.computeVertexNormals();
    const wallMesh = new THREE.Mesh(wallGeo, concreteMat);
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    gGroup.add(wallMesh);

    return gGroup;
  }

  // Solid underside soffit & parapets for Nanpu Cable-Stayed Bridge!
  const nanpuSamples = [];
  for (let i = 0; i <= bridgeSteps; i++) {
    const t = i / bridgeSteps;
    const x = NANPU_BRIDGE.xStart + t * (NANPU_BRIDGE.xEnd - NANPU_BRIDGE.xStart);
    const y = getNanpuBridgeHeight(x, NANPU_BRIDGE.z);
    nanpuSamples.push({
      lx: x, ly: y, lz: NANPU_BRIDGE.z - NANPU_BRIDGE.halfWidth,
      rx: x, ry: y, rz: NANPU_BRIDGE.z + NANPU_BRIDGE.halfWidth
    });
  }
  bridgeGroup.add(buildSolidBoxGirder(nanpuSamples, 2.2, 1.05, 0.6));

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
  // 3B. NANPU BRIDGE PUXI ICONIC DOUBLE-LOOP SPIRAL APPROACH (南浦大桥盘旋引桥!)
  // =========================================================================
  {
    const spGroup = new THREE.Group();
    const spSegs = 84;
    const totalTurns = 1.18; // Graceful 425° double-level spiral climbing from GROUND_Y to Nanpu Bridge!
    const spPos = [];
    const spUvs = [];
    const spIdx = [];
    const spSamples = [];

    const rIn = NANPU_SPIRAL.radius - NANPU_SPIRAL.halfWidth;
    const rOut = NANPU_SPIRAL.radius + NANPU_SPIRAL.halfWidth;

    for (let i = 0; i <= spSegs; i++) {
      const t = i / spSegs;
      const ang = t * Math.PI * 2 * totalTurns;
      const y = NANPU_SPIRAL.startY + t * (NANPU_SPIRAL.endY - NANPU_SPIRAL.startY);
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);

      const xIn = NANPU_SPIRAL.cx + cosA * rIn;
      const zIn = NANPU_SPIRAL.cz + sinA * rIn;
      const xOut = NANPU_SPIRAL.cx + cosA * rOut;
      const zOut = NANPU_SPIRAL.cz + sinA * rOut;

      spPos.push(xIn, y, zIn, xOut, y, zOut);
      spUvs.push(0, t * 24, 1, t * 24);
      spSamples.push({ lx: xIn, ly: y, lz: zIn, rx: xOut, ry: y, rz: zOut });

      if (i < spSegs) {
        const b = i * 2;
        spIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
      }

      // Viaduct concrete support piers & golden spiral LED deck lights every few segments!
      if (i > 4 && i % 5 === 0) {
        const pierH = Math.max(1, y - GROUND_Y - 1.3);
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, pierH, 10), concreteMat);
        pier.position.set(NANPU_SPIRAL.cx + cosA * NANPU_SPIRAL.radius, GROUND_Y + pierH * 0.5, NANPU_SPIRAL.cz + sinA * NANPU_SPIRAL.radius);
        spGroup.add(pier);
      }
      if (i % 2 === 0) {
        const lOut = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.36, 1.4), bridgeLedMat);
        lOut.position.set(xOut, y + 1.18, zOut);
        spGroup.add(lOut);
      }
    }

    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.Float32BufferAttribute(spPos, 3));
    spGeo.setAttribute('uv', new THREE.Float32BufferAttribute(spUvs, 2));
    spGeo.setIndex(spIdx);
    spGeo.computeVertexNormals();
    const spMat = makeRoadMaterial(1);
    roadMaterials.push(spMat);
    spGroup.add(new THREE.Mesh(spGeo, spMat));

    // Solid opaque concrete underside & crash parapets for Nanpu Spiral Viaduct!
    spGroup.add(buildSolidBoxGirder(spSamples, 1.55, 1.1, 0.55));

    // Lush green circular urban park planted inside the famous Nanpu Spiral eye!
    const spiralPark = new THREE.Mesh(
      new THREE.CylinderGeometry(rIn - 3, rIn - 2, 0.35, 36),
      new THREE.MeshStandardMaterial({ color: 0x265432, roughness: 0.9 })
    );
    spiralPark.position.set(NANPU_SPIRAL.cx, GROUND_Y + 0.1, NANPU_SPIRAL.cz);
    spGroup.add(spiralPark);

    group.add(spGroup);
  }

  // =========================================================================
  // 4. WAIBAIDU STEEL TRUSS BRIDGE (外白渡桥) over Suzhou Creek
  // =========================================================================
  const wbdGroup = new THREE.Group();
  const wbdSteps = 24;
  const wPos = [];
  const wUvs = [];
  const wIdx = [];
  const wSamples = [];
  for (let i = 0; i <= wbdSteps; i++) {
    const t = i / wbdSteps;
    const z = WAIBAIDU_BRIDGE.zStart + t * (WAIBAIDU_BRIDGE.zEnd - WAIBAIDU_BRIDGE.zStart);
    const y = getWaibaiduBridgeHeight(WAIBAIDU_BRIDGE.x, z);
    wPos.push(WAIBAIDU_BRIDGE.x - WAIBAIDU_BRIDGE.halfWidth, y, z);
    wPos.push(WAIBAIDU_BRIDGE.x + WAIBAIDU_BRIDGE.halfWidth, y, z);
    wUvs.push(0, t * 4, 1, t * 4);
    wSamples.push({
      lx: WAIBAIDU_BRIDGE.x - WAIBAIDU_BRIDGE.halfWidth, ly: y, lz: z,
      rx: WAIBAIDU_BRIDGE.x + WAIBAIDU_BRIDGE.halfWidth, ry: y, rz: z
    });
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
  wbdGroup.add(buildSolidBoxGirder(wSamples, 1.0, 0.55, 0.4));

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
  // 5. YAN'AN ELEVATED HIGHWAY (延安东路高架 — Solid Concrete Box Girder + Blue LED!)
  // =========================================================================
  const elevGroup = new THREE.Group();
  const elevSteps = 48;
  const ePos = [];
  const eUvs = [];
  const eIdx = [];
  const eSamples = [];

  for (let i = 0; i <= elevSteps; i++) {
    const t = i / elevSteps;
    const x = YANAN_ELEVATED.xFarWest + t * (YANAN_ELEVATED.xRampEnd - YANAN_ELEVATED.xFarWest);
    const y = getYananElevatedHeight(x, YANAN_ELEVATED.z);
    const z1 = YANAN_ELEVATED.z - YANAN_ELEVATED.halfWidth;
    const z2 = YANAN_ELEVATED.z + YANAN_ELEVATED.halfWidth;
    ePos.push(x, y, z1, x, y, z2);
    eUvs.push(0, t * 28, 1, t * 28);
    eSamples.push({ lx: x, ly: y, lz: z1, rx: x, ry: y, rz: z2 });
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
  const eDeckMesh = new THREE.Mesh(eGeo, eMat);
  eDeckMesh.receiveShadow = true;
  elevGroup.add(eDeckMesh);

  // Full solid opaque concrete box girder underside + safety parapets all along Yan'an Elevated & on-ramp!
  elevGroup.add(buildSolidBoxGirder(eSamples, 1.65, 1.05, 0.55));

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
    const blueStrip = new THREE.Mesh(new THREE.BoxGeometry(flatLen, 0.65, 0.42), blueLedMat);
    blueStrip.position.set(
      flatMidX,
      YANAN_ELEVATED.deckHeight - 0.55,
      YANAN_ELEVATED.z + side * (YANAN_ELEVATED.halfWidth + 0.16)
    );
    elevGroup.add(blueStrip);
  }

  for (let x = YANAN_ELEVATED.xFarWest + 30; x <= YANAN_ELEVATED.xRampStart; x += 48) {
    if (Math.abs(x - NORTH_SOUTH_ELEVATED.x) < 22) continue; // Center reserved for the iconic Dragon Pillar!
    const pierH = YANAN_ELEVATED.deckHeight - GROUND_Y - 1.5;
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, pierH, 12), concreteMat);
    pier.position.set(x, GROUND_Y + pierH * 0.5, YANAN_ELEVATED.z);
    pier.castShadow = true;
    elevGroup.add(pier);
    // Authentic Shanghai T-shaped concrete pier cap beam (盖梁) supporting the box girder!
    const capBeam = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.35, YANAN_ELEVATED.halfWidth * 1.65), undersideConcreteMat);
    capBeam.position.set(x, YANAN_ELEVATED.deckHeight - 2.1, YANAN_ELEVATED.z);
    elevGroup.add(capBeam);
  }
  group.add(elevGroup);

  // =========================================================================
  // 5B. NORTH-SOUTH ELEVATED VIADUCT & LEGENDARY YAN'AN DRAGON PILLAR INTERCHANGE!
  //     (南北高架 + 延安东路立交 · 传奇九龙柱!)
  // =========================================================================
  {
    const nsGroup = new THREE.Group();
    const nsX = NORTH_SOUTH_ELEVATED.x;
    const nsY = NORTH_SOUTH_ELEVATED.deckHeight;
    const nsLen = NORTH_SOUTH_ELEVATED.zMax - NORTH_SOUTH_ELEVATED.zMin;
    const nsMidZ = (NORTH_SOUTH_ELEVATED.zMax + NORTH_SOUTH_ELEVATED.zMin) * 0.5;

    // Upper North-South Elevated Viaduct crossing above Yan'an Elevated!
    const nsDeckGeo = new THREE.PlaneGeometry(NORTH_SOUTH_ELEVATED.halfWidth * 2, nsLen);
    nsDeckGeo.rotateX(-Math.PI / 2);
    const nsMat = makeRoadMaterial(Math.max(1, nsLen / 28));
    roadMaterials.push(nsMat);
    const nsDeck = new THREE.Mesh(nsDeckGeo, nsMat);
    nsDeck.position.set(nsX, nsY, nsMidZ);
    nsGroup.add(nsDeck);

    // Solid Concrete Box Girder + Raised Side Parapet Walls + Electric-Blue LED Strips!
    const nsGirder = new THREE.Mesh(new THREE.BoxGeometry(NORTH_SOUTH_ELEVATED.halfWidth * 2, 1.75, nsLen), undersideConcreteMat);
    nsGirder.position.set(nsX, nsY - 0.92, nsMidZ);
    nsGirder.castShadow = true;
    nsGirder.receiveShadow = true;
    nsGroup.add(nsGirder);

    for (const side of [-1, 1]) {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.15, nsLen), concreteMat);
      parapet.position.set(nsX + side * (NORTH_SOUTH_ELEVATED.halfWidth - 0.28), nsY + 0.55, nsMidZ);
      nsGroup.add(parapet);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, nsLen), blueLedMat);
      strip.position.set(nsX + side * (NORTH_SOUTH_ELEVATED.halfWidth + 0.16), nsY - 0.65, nsMidZ);
      nsGroup.add(strip);
    }

    // Viaduct piers + T-shaped cap beams along North-South Elevated
    for (let z = NORTH_SOUTH_ELEVATED.zMin + 24; z <= NORTH_SOUTH_ELEVATED.zMax - 20; z += 54) {
      if (Math.abs(z - YANAN_ELEVATED.z) < 26) continue;
      const pH = nsY - GROUND_Y - 1.65;
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.3, pH, 12), concreteMat);
      pier.position.set(nsX, GROUND_Y + pH * 0.5, z);
      pier.castShadow = true;
      nsGroup.add(pier);

      const capBeam = new THREE.Mesh(new THREE.BoxGeometry(NORTH_SOUTH_ELEVATED.halfWidth * 1.65, 1.4, 3.6), undersideConcreteMat);
      capBeam.position.set(nsX, nsY - 2.25, z);
      nsGroup.add(capBeam);
    }

    // 4 Sweeping Curved Cloverleaf / Interchange Ramps linking Yan'an (11.2m) <-> North-South (19.6m)!
    const rampRadius = 46;
    const rampHalfW = 4.5;
    for (let q = 0; q < 4; q++) {
      const sx = q === 0 || q === 3 ? 1 : -1;
      const sz = q === 0 || q === 1 ? 1 : -1;
      const rCx = nsX + sx * rampRadius;
      const rCz = YANAN_ELEVATED.z + sz * rampRadius;
      const rSegs = 22;
      const rPos = [];
      const rUvs = [];
      const rIdx = [];
      const rSamples = [];

      // Each quadrant arc sweeps smoothly from Yan'an deck up to North-South deck!
      const startAng = sx > 0 ? Math.PI : 0;
      const sweep = (sx * sz > 0 ? -1 : 1) * (Math.PI * 0.5);
      for (let i = 0; i <= rSegs; i++) {
        const t = i / rSegs;
        const a = startAng + sweep * t;
        const y = THREE.MathUtils.lerp(YANAN_ELEVATED.deckHeight, nsY, t * t * (3 - 2 * t));
        const r1 = rampRadius - rampHalfW;
        const r2 = rampRadius + rampHalfW;
        const lx = rCx + Math.cos(a) * r1;
        const lz = rCz + Math.sin(a) * r1;
        const rx = rCx + Math.cos(a) * r2;
        const rz = rCz + Math.sin(a) * r2;
        rPos.push(lx, y, lz, rx, y, rz);
        rUvs.push(0, t * 4, 1, t * 4);
        rSamples.push({ lx, ly: y, lz, rx, ry: y, rz });
        if (i < rSegs) {
          const b = i * 2;
          rIdx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        }
        if (i === 11) {
          const pH = y - GROUND_Y - 1.2;
          const rp = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, pH, 8), concreteMat);
          rp.position.set(rCx + Math.cos(a) * rampRadius, GROUND_Y + pH * 0.5, rCz + Math.sin(a) * rampRadius);
          nsGroup.add(rp);
        }
      }
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
      rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUvs, 2));
      rGeo.setIndex(rIdx);
      rGeo.computeVertexNormals();
      const rMat = makeRoadMaterial(1);
      rMat.side = THREE.DoubleSide;
      roadMaterials.push(rMat);
      nsGroup.add(new THREE.Mesh(rGeo, rMat));
      // Solid opaque concrete box girder & side parapets for every cloverleaf ramp!
      nsGroup.add(buildSolidBoxGirder(rSamples, 1.25, 0.92, 0.42));
    }

    // THE LEGENDARY CENTRAL GOLDEN DRAGON PILLAR (延安高架九龙柱 at x=-490, z=165!)
    const dragonTex = createDragonPillarTexture();
    const dragonMat = new THREE.MeshStandardMaterial({
      map: dragonTex.map,
      emissiveMap: dragonTex.emissiveMap,
      emissive: new THREE.Color(0xffbe4a),
      emissiveIntensity: 1.35,
      bumpMap: dragonTex.bumpMap,
      bumpScale: 0.55,
      roughness: 0.32,
      metalness: 0.85
    });
    const dragonGoldTrim = new THREE.MeshStandardMaterial({
      color: 0xffd268,
      emissive: new THREE.Color(0xffaa28),
      emissiveIntensity: 1.5,
      roughness: 0.25,
      metalness: 0.92
    });

    const pillarH = nsY - GROUND_Y - 0.6;
    const dragonPillar = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.9, pillarH, 32), dragonMat);
    dragonPillar.position.set(nsX, GROUND_Y + pillarH * 0.5, YANAN_ELEVATED.z);
    dragonPillar.castShadow = true;
    nsGroup.add(dragonPillar);

    // Ornate carved circular stone-and-bronze pedestal base & capital rings
    const dragonBase = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.2, 2.2, 24), dragonGoldTrim);
    dragonBase.position.set(nsX, GROUND_Y + 1.1, YANAN_ELEVATED.z);
    nsGroup.add(dragonBase);

    for (const ry of [4.2, 8.6, 13.0, 17.2]) {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.32, 10, 32), dragonGoldTrim);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(nsX, GROUND_Y + ry, YANAN_ELEVATED.z);
      nsGroup.add(collar);
    }

    // Warm golden uplight illuminating the legendary Dragon Pillar at night!
    const dragonLight = new THREE.PointLight(0xffb844, 3.0, 55, 1.3);
    dragonLight.position.set(nsX + 7, GROUND_Y + 7, YANAN_ELEVATED.z + 7);
    nsGroup.add(dragonLight);

    group.add(nsGroup);
  }

  // =========================================================================
  // 6. LUJIAZUI ELEVATED PEDESTRIAN RING (陆家嘴环形天桥 — Solid 3D Box Ring!)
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

  // Solid 3D underside slab & outer/inner concrete fascias + safety balustrades for Lujiazui Ring!
  const ringSamples = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const rIn = LUJIAZUI_RING.radius - LUJIAZUI_RING.halfWidth;
    const rOut = LUJIAZUI_RING.radius + LUJIAZUI_RING.halfWidth;
    ringSamples.push({
      lx: LUJIAZUI_RING.cx + Math.cos(a) * rIn, ly: LUJIAZUI_RING.height, lz: LUJIAZUI_RING.cz + Math.sin(a) * rIn,
      rx: LUJIAZUI_RING.cx + Math.cos(a) * rOut, ry: LUJIAZUI_RING.height, rz: LUJIAZUI_RING.cz + Math.sin(a) * rOut
    });
  }
  ringGroup.add(buildSolidBoxGirder(ringSamples, 1.05, 0.95, 0.32));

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
    if (z < -262 || z > 386) {
      lampPositions.push({ x: west - 16, z, warm: true });
    }
    if (z < -418 || z > -234) {
      lampPositions.push({ x: east + 18, z, warm: false });
    }
    if (z % 72 === 0) {
      if (z + 14 < -262 || z + 14 > 386) {
        treePositions.push({ x: west - 20, z: z + 14 });
      }
      if (z < -418 || z > -234) {
        treePositions.push({ x: east + 24, z: z + 14 });
      }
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
    const r = 32 + (i % 3) * 10;
    treePositions.push({
      x: 468 + Math.cos(a) * r * 1.15,
      z: -68 + Math.sin(a) * r * 0.85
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
    update(nightFactor, rainFactor, time = 0) {
      blueLedMat.emissiveIntensity = 0.25 + nightFactor * 2.4;
      bridgeLedMat.emissiveIntensity = 0.2 + nightFactor * 2.1;
      bulbMat.emissiveIntensity = 0.15 + nightFactor * 2.5;
      trussMat.emissiveIntensity = nightFactor * 1.0;
      cableMat.opacity = 0.45 + nightFactor * 0.45;

      // Live Shanghai Traffic Signal Cycle (10s cycle: Green -> Yellow -> Red)
      const cycle = time % 12;
      if (cycle < 5.0) {
        greenLensMat.emissiveIntensity = 3.2;
        yellowLensMat.emissiveIntensity = 0.15;
        redLensMat.emissiveIntensity = 0.15;
        greenLensBMat.emissiveIntensity = 0.15;
        redLensBMat.emissiveIntensity = 3.2;
      } else if (cycle < 6.2) {
        greenLensMat.emissiveIntensity = 0.15;
        yellowLensMat.emissiveIntensity = 3.2;
        redLensMat.emissiveIntensity = 0.15;
        greenLensBMat.emissiveIntensity = 0.15;
        redLensBMat.emissiveIntensity = 3.2;
      } else if (cycle < 11.0) {
        greenLensMat.emissiveIntensity = 0.15;
        yellowLensMat.emissiveIntensity = 0.15;
        redLensMat.emissiveIntensity = 3.2;
        greenLensBMat.emissiveIntensity = 3.2;
        redLensBMat.emissiveIntensity = 0.15;
      } else {
        greenLensMat.emissiveIntensity = 0.15;
        yellowLensMat.emissiveIntensity = 3.2;
        redLensMat.emissiveIntensity = 0.15;
        greenLensBMat.emissiveIntensity = 0.15;
        redLensBMat.emissiveIntensity = 3.2;
      }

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
