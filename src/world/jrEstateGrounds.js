import * as THREE from 'three';
import { GROUND_Y, JR_ESTATE_GROUNDS, registerCollider } from './config.js';

function createTextBannerTexture(title, subtitle, bgHex = '#0f1016', accentHex = '#e6c57a', textHex = '#fff5dc') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = textHex;
  ctx.font = 'italic bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 60);
  ctx.fillStyle = accentHex;
  ctx.font = '600 20px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(subtitle, 256, 114);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOutdoorCinemaTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#101935');
  grad.addColorStop(0.55, '#3b1f4a');
  grad.addColorStop(1, '#c96b4b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = 'rgba(255, 240, 200, 0.9)';
  ctx.beginPath();
  ctx.arc(380, 74, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5dc';
  ctx.font = 'italic bold 36px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CINEMA UNDER THE STARS', 256, 148);
  ctx.fillStyle = '#e6c57a';
  ctx.font = '600 18px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('J&R PRIVATE ESTATE · FEATURE PRESENTATION', 256, 188);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the 10,000m²+ J&R PRIVATE ESTATE Grounds directly connected behind J&R Residence:
 * The Grand Garden (Italian fountain & sculptures), The Secret Garden (maze, mirrored pavilion, date pavilion),
 * The Glasshouse, The Festival Lawn (+ Christmas at J&R transformation!), Cinema Under the Stars,
 * Gemini's Kingdom (+ Dog Mansion!), The Guest Manor (Italian Villa), & Hidden B1 Underground Entrance!
 */
export function buildJREstateGrounds(scene) {
  const { cx, cz, halfW, halfD } = JR_ESTATE_GROUNDS;
  const root = new THREE.Group();
  root.name = 'JRPrivateEstateGrounds';
  root.position.set(cx, GROUND_Y, cz);

  const interactiveMeshes = [];
  const registerZoneTrigger = (w, h, d, x, y, z, info) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, depthWrite: false })
    );
    m.position.set(x, y, z);
    m.userData.jrRoom = info;
    root.add(m);
    interactiveMeshes.push(m);
    return m;
  };

  // Luxury Architectural Landscape Materials
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x24592c, roughness: 0.92 });
  const parterreMat = new THREE.MeshStandardMaterial({ color: 0x1d4a25, roughness: 0.9 });
  const travertineMat = new THREE.MeshStandardMaterial({ color: 0xe2dcd0, roughness: 0.45 });
  const limestoneMat = new THREE.MeshStandardMaterial({ color: 0xd8cbb6, roughness: 0.58 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0x8f4331, roughness: 0.65 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x171920, roughness: 0.35, metalness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6c57a,
    emissive: 0x7d5818,
    emissiveIntensity: 0.38,
    roughness: 0.24,
    metalness: 0.88
  });
  const warmLedMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });
  const burgundyMat = new THREE.MeshStandardMaterial({ color: 0x6b1426, roughness: 0.75 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2b86a6,
    emissive: 0x12475c,
    emissiveIntensity: 0.48,
    roughness: 0.08,
    metalness: 0.58
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xd8f0fa,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide
  });
  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0xe8f2fa,
    roughness: 0.03,
    metalness: 0.98
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b452a, roughness: 0.68 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.78 });

  // Sculptural Estate Tree Helper (Aman-grade multi-branch tree!)
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.92 });
  const leafA = new THREE.MeshStandardMaterial({ color: 0x1e4d28, roughness: 0.84 });
  const leafB = new THREE.MeshStandardMaterial({ color: 0x2f6835, roughness: 0.8 });
  const leafC = new THREE.MeshStandardMaterial({ color: 0x457d42, roughness: 0.78 });
  function addEstateTree(x, z, scale = 1.0) {
    const tg = new THREE.Group();
    tg.position.set(x, 0.14, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.28 * scale, 3.2 * scale, 7), barkMat);
    trunk.position.y = 1.6 * scale;
    tg.add(trunk);
    const mats = [leafA, leafB, leafC];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + x * 0.1;
      const cl = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35 * scale, 1), mats[i % 3]);
      cl.scale.set(1.35, 0.52, 1.2);
      cl.position.set(Math.cos(a) * 1.15 * scale, (3.4 + (i % 2) * 0.55) * scale, Math.sin(a) * 1.15 * scale);
      tg.add(cl);
    }
    const top = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45 * scale, 1), leafB);
    top.scale.set(1.3, 0.55, 1.25);
    top.position.y = 4.35 * scale;
    tg.add(top);
    root.add(tg);
  }

  // 1) BASE ESTATE PARK LAWN, STONE PROMENADE AXES & PERIMETER WALL
  const ground = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.14, halfD * 2), lawnMat);
  ground.position.set(0, 0.05, 0);
  ground.receiveShadow = true;
  root.add(ground);

  // Main North-South Ceremonial Axis connecting J&R Main Mansion -> Grand Fountain -> Festival Lawn
  const mainAxis = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, halfD * 1.85), travertineMat);
  mainAxis.position.set(0, 0.13, 0);
  // East-West Cross Axis connecting Glasshouse -> Grand Fountain -> Gemini's Kingdom & Guest Manor
  const crossAxis = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.82, 0.08, 5.4), travertineMat);
  crossAxis.position.set(0, 0.13, -18);
  root.add(mainAxis, crossAxis);

  // Perimeter Private Estate Stone Walls (East, West, South — North connects seamlessly to Lakeville!)
  const addWall = (w, d, x, z) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.6, d), limestoneMat);
    base.position.set(x, 0.8, z);
    const iron = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, Math.min(w, d) * 0.35), darkIronMat);
    iron.position.set(x, 2.15, z);
    root.add(base, iron);
  };
  addWall(halfW * 2, 0.6, 0, halfD);
  addWall(0.6, halfD * 2, -halfW, 0);
  addWall(0.6, halfD * 2, halfW, 0);

  // =========================================================================
  // 2) THE GRAND GARDEN (Italian Symmetrical Fountain, Rose Colonnade & Sculptures)
  // =========================================================================
  const fountainPos = { x: 0, z: -18 };
  const fPlaza = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.0, 0.16, 36), travertineMat);
  fPlaza.position.set(fountainPos.x, 0.16, fountainPos.z);
  const fBasin = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 0.9, 32), limestoneMat);
  fBasin.position.set(fountainPos.x, 0.6, fountainPos.z);
  const fWater = new THREE.Mesh(new THREE.CircleGeometry(5.2, 28), waterMat);
  fWater.rotation.x = -Math.PI * 0.5;
  fWater.position.set(fountainPos.x, 1.06, fountainPos.z);
  const fTier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 1.1, 1.6, 20), limestoneMat);
  fTier1.position.set(fountainPos.x, 1.8, fountainPos.z);
  const fTier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.45, 1.3, 18), limestoneMat);
  fTier2.position.set(fountainPos.x, 3.1, fountainPos.z);
  root.add(fPlaza, fBasin, fWater, fTier1, fTier2);

  // Animated Fountain Water Jets (Toggleable from Studio UI!)
  const fountainJetsGroup = new THREE.Group();
  fountainJetsGroup.position.set(fountainPos.x, 1.1, fountainPos.z);
  const jetMat = new THREE.MeshBasicMaterial({ color: 0xcff4ff, transparent: true, opacity: 0.72 });
  const centerJet = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.35, 3.4, 8), jetMat);
  centerJet.position.y = 3.2;
  fountainJetsGroup.add(centerJet);
  for (let j = 0; j < 8; j++) {
    const a = (j / 8) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.8, 6), jetMat);
    sp.position.set(Math.cos(a) * 3.1, 0.9, Math.sin(a) * 3.1);
    sp.rotation.z = Math.cos(a) * 0.35;
    sp.rotation.x = -Math.sin(a) * 0.35;
    fountainJetsGroup.add(sp);
  }
  root.add(fountainJetsGroup);

  // 4 Classical Parterre Hedges & Gold Sculptures around Grand Garden
  for (const [sx, sz] of [[-15, -30], [15, -30], [-15, -6], [15, -6]]) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.75, 6.2), parterreMat);
    hedge.position.set(sx, 0.48, sz);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.4, 1.2), limestoneMat);
    plinth.position.set(sx, 1.1, sz);
    const art = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), goldMat);
    art.position.set(sx, 2.35, sz);
    root.add(hedge, plinth, art);
  }
  registerZoneTrigger(26, 4.5, 24, 0, 2.2, -18, {
    name: 'The Grand Garden · 意式对称喷泉雕塑花园',
    floor: 'OUTDOOR · 中央园林',
    area: '1,850 m²',
    desc: '意大利私人庄园对称礼仪轴线、三层大理石雕塑喷泉、修剪绿篱模纹花坛与鎏金当代雕塑。'
  });

  // =========================================================================
  // 3) THE GLASSHOUSE (West Wing — Arched Botanical Conservatory & Private Tea/Dinner Table)
  // =========================================================================
  {
    const gx = -46;
    const gz = -22;
    const ghPad = new THREE.Mesh(new THREE.BoxGeometry(20, 0.25, 14), travertineMat);
    ghPad.position.set(gx, 0.18, gz);
    const ghWalls = new THREE.Mesh(new THREE.BoxGeometry(18, 4.8, 12), glassMat);
    ghWalls.position.set(gx, 2.7, gz);
    const ghRoof = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.0, 18.2, 20, 1, false, 0, Math.PI), glassMat);
    ghRoof.rotation.z = Math.PI * 0.5;
    ghRoof.position.set(gx, 5.1, gz);
    for (let r = -8; r <= 8; r += 4) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(6.05, 0.12, 6, 20, Math.PI), darkIronMat);
      rib.rotation.y = Math.PI * 0.5;
      rib.position.set(gx + r, 5.1, gz);
      root.add(rib);
    }
    const teaTbl = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.85, 2.2), woodMat);
    teaTbl.position.set(gx, 0.72, gz);
    root.add(ghPad, ghWalls, ghRoof, teaTbl);
    addEstateTree(gx - 6, gz - 3.2, 0.65);
    addEstateTree(gx + 6, gz + 3.2, 0.65);
    registerCollider(cx + gx, cz + gz, 9.2, 6.2, 9.5, GROUND_Y);
    registerZoneTrigger(20, 8, 14, gx, 4, gz, {
      name: 'The Glasshouse · 玻璃植物温室',
      floor: 'OUTDOOR · 庄园西翼',
      area: '320 m²',
      desc: '拱形玻璃钢结构温室花房，收藏珍稀热带植物，兼具庄园下午茶、私人花房晚宴与小型沙龙功能。'
    });
  }

  // =========================================================================
  // 4) THE SECRET GARDEN (SW Woodland — Hedge Maze, Mirrored Art Pavilion, Date Pavilion & Glowing Paths!)
  // =========================================================================
  {
    const sx = -46;
    const sz = 24;
    // Clipped Evergreen Labyrinth Hedges
    for (const [hx, hz, hw, hd] of [
      [-10, 0, 1.1, 18], [10, 0, 1.1, 18], [0, -9, 20, 1.1], [0, 9, 14, 1.1],
      [-5, -2, 1.1, 10], [5, 2, 1.1, 10], [0, 0, 8, 1.1]
    ]) {
      const hm = new THREE.Mesh(new THREE.BoxGeometry(hw, 2.1, hd), parterreMat);
      hm.position.set(sx + hx, 1.15, sz + hz);
      root.add(hm);
    }
    // Easter Egg: Hidden Mirrored Art Pavilion!
    const mirrorPav = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.8, 4.4), mirrorMat);
    mirrorPav.position.set(sx - 14, 2.0, sz - 12);
    // Easter Egg: Hidden Romantic Garden Date Pavilion with Warm Fairy Lights!
    const datePav = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.2, 18), travertineMat);
    datePav.position.set(sx + 12, 0.25, sz + 14);
    const dateRoof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 1.4, 8), creamMat);
    dateRoof.position.set(sx + 12, 3.5, sz + 14);
    const dateHalo = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.08, 6, 24), warmLedMat);
    dateHalo.rotation.x = Math.PI * 0.5;
    dateHalo.position.set(sx + 12, 2.8, sz + 14);
    root.add(mirrorPav, datePav, dateRoof, dateHalo);

    registerZoneTrigger(26, 4.5, 26, sx, 2.2, sz, {
      name: 'The Secret Garden · 秘密迷宫花园 & 镜面艺术亭',
      floor: 'OUTDOOR · 西南林地',
      area: '1,400 m²',
      desc: '隐藏在树林中的绿篱迷宫、全镜面反射艺术亭、暖光约会花亭与夜间荧光林间小径。'
    });
  }

  // =========================================================================
  // 5) THE FESTIVAL LAWN + OUTDOOR BANQUET + CINEMA UNDER THE STARS + CHRISTMAS AT J&R!
  // =========================================================================
  const galaLightsGroup = new THREE.Group();
  const christmasGroup = new THREE.Group();
  christmasGroup.visible = false; // Activated in "Christmas at J&R" mode!
  {
    const fx = 0;
    const fz = 26;
    // Festival Removable Stage + PA Speakers
    const stage = new THREE.Mesh(new THREE.BoxGeometry(12, 0.9, 5.5), darkIronMat);
    stage.position.set(fx, 0.55, fz + 18);
    const stageGlow = new THREE.Mesh(new THREE.BoxGeometry(12.1, 0.14, 0.2), warmLedMat);
    stageGlow.position.set(fx, 0.98, fz + 15.2);
    // Easter Egg: "J&R LIFESTYLE" Signature Neon Art Installation!
    const neonSign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 2.4),
      new THREE.MeshBasicMaterial({ map: createTextBannerTexture('J&R LIFESTYLE', 'PRIVATE ESTATE · SHANGHAI', '#120c1a', '#ff5eb8', '#ffe7ad') })
    );
    neonSign.position.set(fx, 3.4, fz + 19.5);
    neonSign.rotation.y = Math.PI;
    // Outdoor Long-Table Banquet (Candlelit Gala!)
    const banquetTbl = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 13.5), creamMat);
    banquetTbl.position.set(fx - 11.5, 0.55, fz + 2);
    for (let c = -5; c <= 5; c += 2.5) {
      const candle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), warmLedMat);
      candle.position.set(fx - 11.5, 1.1, fz + 2 + c);
      galaLightsGroup.add(candle);
    }
    // Cinema Under the Stars (Outdoor Giant Screen + Daybeds + Popcorn Bar!)
    const cinFrame = new THREE.Mesh(new THREE.BoxGeometry(12.6, 6.6, 0.5), darkIronMat);
    cinFrame.position.set(fx - 16, 3.8, fz - 12);
    cinFrame.rotation.y = 0.55;
    const cinScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(11.8, 5.8),
      new THREE.MeshBasicMaterial({ map: createOutdoorCinemaTexture() })
    );
    cinScreen.position.set(0, 0, 0.28);
    cinFrame.add(cinScreen);

    // Sunken Bonfire Lounge on Lawn
    const firePit = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.45, 20), travertineMat);
    firePit.position.set(fx + 11.5, 0.3, fz + 4);
    const fireCore = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.3, 8), new THREE.MeshBasicMaterial({ color: 0xffa62b }));
    fireCore.position.set(fx + 11.5, 0.9, fz + 4);
    root.add(stage, stageGlow, neonSign, banquetTbl, cinFrame, firePit, fireCore, galaLightsGroup);

    // CHRISTMAS AT J&R TRANSFORMATION (Giant 13m Tree + Deep Burgundy Ribbons + Gold Star + Gift Boxes!)
    const xmasTree = new THREE.Group();
    xmasTree.position.set(fx, 0.15, fz + 2);
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x124222, roughness: 0.82 });
    for (let tier = 0; tier < 5; tier++) {
      const r = 4.6 - tier * 0.82;
      const h = 3.4 - tier * 0.25;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), pineMat);
      cone.position.y = 2.0 + tier * 2.15;
      xmasTree.add(cone);
      // Burgundy velvet ribbon garland & champagne-gold fairy ring around each tier!
      const rib = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.14, 8, 24), burgundyMat);
      rib.rotation.x = Math.PI * 0.5;
      rib.position.y = 1.15 + tier * 2.15;
      const goldGarland = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, 0.08, 6, 24), warmLedMat);
      goldGarland.rotation.x = Math.PI * 0.5;
      goldGarland.position.y = 1.45 + tier * 2.15;
      xmasTree.add(rib, goldGarland);
    }
    const starTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), warmLedMat);
    starTop.position.y = 12.6;
    xmasTree.add(starTop);
    for (let g = 0; g < 10; g++) {
      const a = (g / 10) * Math.PI * 2;
      const gift = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.1), g % 2 === 0 ? burgundyMat : goldMat);
      gift.position.set(Math.cos(a) * 3.8, 0.55, Math.sin(a) * 3.8);
      xmasTree.add(gift);
    }
    christmasGroup.add(xmasTree);
    root.add(christmasGroup);

    registerZoneTrigger(34, 6.0, 34, fx, 3.0, fz + 4, {
      name: 'The Festival Lawn & 星空户外影院',
      floor: 'OUTDOOR · 南侧派对草坪',
      area: '2,600 m²',
      desc: '户外音乐节草坪、可移动舞台、J&R Lifestyle 霓虹装置、烛光长桌宴会、星空影院与下沉篝火区；圣诞模式可一键变身巨型圣诞花园。'
    });
  }

  // =========================================================================
  // 6) GEMINI'S KINGDOM (East Wing — Luxury Pet Park, Splash Pool, Agility Course & Dog Mansion!)
  // =========================================================================
  {
    const gx = 46;
    const gz = -22;
    const petPool = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.0, 0.35, 24), waterMat);
    petPool.position.set(gx - 5, 0.25, gz + 2);
    const sandPit = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.2, 4.5), new THREE.MeshStandardMaterial({ color: 0xe3cf9f, roughness: 0.95 }));
    sandPit.position.set(gx + 6, 0.18, gz + 4);
    // Agility hurdles
    for (let h = 0; h < 3; h++) {
      const hurdle = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 0.15), goldMat);
      hurdle.position.set(gx - 2 + h * 3.6, 0.5, gz - 6);
      root.add(hurdle);
    }
    // Easter Egg: Gemini's Miniature Luxury Dog Mansion!
    const dogHouse = new THREE.Group();
    dogHouse.position.set(gx + 7, 0.15, gz - 5);
    const dhBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.4), travertineMat);
    dhBody.position.y = 1.2;
    const dhRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.3, 4), burgundyMat);
    dhRoof.rotation.y = Math.PI * 0.25;
    dhRoof.position.y = 3.0;
    const dhSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.9),
      new THREE.MeshBasicMaterial({ map: createTextBannerTexture("GEMINI'S PALACE", 'VIP PET KINGDOM', '#141218', '#e6c57a', '#fff5dc') })
    );
    dhSign.position.set(0, 2.0, 1.72);
    dogHouse.add(dhBody, dhRoof, dhSign);
    root.add(petPool, sandPit, dogHouse);

    registerZoneTrigger(24, 4.5, 18, gx, 2.2, gz, {
      name: 'Gemini’s Kingdom · 专属宠物乐园 & 狗狗豪宅',
      floor: 'OUTDOOR · 庄园东翼',
      area: '780 m²',
      desc: '为爱犬 Gemini 定制的专属庄园王国：宠物戏水池、金色障碍赛道、日光沙坑、遮阳草坪与微型洞石狗狗豪宅。'
    });
  }

  // =========================================================================
  // 7) THE GUEST MANOR (SE Wing — Modern Italian Guest Villa + Hidden Underground Nightclub Portal!)
  // =========================================================================
  {
    const mx = 44;
    const mz = 26;
    const villa = new THREE.Group();
    villa.position.set(mx, 0.15, mz);
    const vBody = new THREE.Mesh(new THREE.BoxGeometry(19, 8.6, 13), limestoneMat);
    vBody.position.y = 4.3;
    const vRoof = new THREE.Mesh(new THREE.ConeGeometry(13.8, 3.2, 4), terracottaMat);
    vRoof.rotation.y = Math.PI * 0.25;
    vRoof.scale.set(1.08, 1, 0.78);
    vRoof.position.y = 10.2;
    const vGlowWin = new THREE.MeshStandardMaterial({ color: 0xffe6b8, emissive: 0xffc066, emissiveIntensity: 0.78 });
    for (const wx of [-5.8, 0, 5.8]) {
      for (const wy of [2.4, 6.2]) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.8), vGlowWin);
        w.position.set(wx, wy, -6.54);
        w.rotation.y = Math.PI;
        villa.add(w);
      }
    }
    villa.add(vBody, vRoof);
    root.add(villa);
    registerCollider(cx + mx, cz + mz, 9.8, 6.8, 12.0, GROUND_Y);

    // Hidden Independent Entrance to B1 The Underground Nightclub tucked near the Guest Manor garden!
    const secretPortal = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 2.2), darkIronMat);
    secretPortal.position.set(22, 1.4, -38);
    const portalNeon = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: 0xff1744 }));
    portalNeon.position.set(22, 2.4, -39.12);
    root.add(secretPortal, portalNeon);

    registerZoneTrigger(22, 11, 16, mx, 5.5, mz, {
      name: 'The Guest Manor · 意式庄园副楼',
      floor: 'OUTDOOR · 东南宾客区',
      area: '480 m²',
      desc: '独立现代意大利风格宾客副楼，通过石材步道与水系和主宅相连，用于私人艺术展览、下午茶与贵宾下榻。'
    });
  }

  // Sculpted Aman-Grade Perimeter & Woodland Trees
  for (const [tx, tz, sc] of [
    [-64, -42, 1.15], [-64, -4, 1.25], [-64, 38, 1.2], [-34, -42, 1.05],
    [34, -42, 1.05], [64, -42, 1.15], [64, 0, 1.25], [64, 42, 1.2],
    [-26, 46, 1.1], [24, 46, 1.1], [-58, 12, 1.1], [26, 10, 1.0]
  ]) {
    addEstateTree(tx, tz, sc);
  }

  scene.add(root);

  let fountainOn = true;
  return {
    group: root,
    interactiveMeshes,
    setFountainOn(on) {
      fountainOn = on;
      fountainJetsGroup.visible = on;
    },
    applyMode(modeName) {
      christmasGroup.visible = modeName === 'Christmas at J&R';
      galaLightsGroup.visible = modeName === 'Garden Gala' || modeName === 'Golden Hour' || modeName === 'Christmas at J&R';
      fountainJetsGroup.visible = fountainOn && modeName !== 'Berlin Night';
    },
    update(dt, elapsed) {
      if (fountainJetsGroup.visible) {
        fountainJetsGroup.scale.y = 0.92 + Math.sin(elapsed * 5.2) * 0.12;
      }
      if (christmasGroup.visible) {
        christmasGroup.rotation.y = Math.sin(elapsed * 0.35) * 0.03;
      }
    }
  };
}
