import * as THREE from 'three';
import { GROUND_Y, DAIMARU, registerCollider } from './config.js';

// Crisp bilingual luxury mall signage texture
function createMallSignTexture(title, subtitle = '', bg = '#1a0c12', border = '#f2cc78', textCol = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = border;
  ctx.lineWidth = 7;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = border;
  ctx.shadowBlur = 10;
  ctx.fillStyle = textCol;
  ctx.font = 'bold 46px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(title, 256, subtitle ? 64 : 82, 468);

  if (subtitle) {
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#ffe5a3';
    ctx.font = '600 23px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(subtitle, 256, 118, 468);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Luxury 6-story warm travertine & gold-mullioned mall exterior facade texture
function createDaimaruFacadeTexture() {
  const w = 1024;
  const h = 512;
  const colC = document.createElement('canvas');
  colC.width = w;
  colC.height = h;
  const ctx = colC.getContext('2d');

  const emC = document.createElement('canvas');
  emC.width = w;
  emC.height = h;
  const eCtx = emC.getContext('2d');

  ctx.fillStyle = '#ddd0ba';
  ctx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // 5 upper retail floors (2F-6F) with luxury glowing showcase bays & champagne gold frames
  const rows = 5;
  const cols = 8;
  const rh = h / rows;
  const cw = w / cols;

  for (let r = 0; r < rows; r++) {
    const y0 = r * rh;
    // Champagne gold floor cornice band
    ctx.fillStyle = '#c5a467';
    ctx.fillRect(0, y0 + rh - 10, w, 10);

    for (let k = 0; k < cols; k++) {
      const x0 = k * cw;
      const g = ctx.createLinearGradient(x0, y0 + 10, x0, y0 + rh - 12);
      g.addColorStop(0, '#2e3a52');
      g.addColorStop(0.55, '#c9a978');
      g.addColorStop(1, '#ffe4b2');
      ctx.fillStyle = g;
      ctx.fillRect(x0 + 12, y0 + 12, cw - 24, rh - 26);

      ctx.strokeStyle = '#b89452';
      ctx.lineWidth = 4;
      ctx.strokeRect(x0 + 12, y0 + 12, cw - 24, rh - 26);

      eCtx.fillStyle = (r + k) % 3 === 0 ? '#ffd890' : '#d6a45c';
      eCtx.fillRect(x0 + 16, y0 + 16, cw - 32, rh - 34);
    }
  }

  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.repeat.set(2, 1);

  const emissiveMap = new THREE.CanvasTexture(emC);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.repeat.set(2, 1);

  return { map, emissiveMap };
}

// Cream & champagne-gold polished marble mall floor texture
function createMallMarbleTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece5d8';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(180, 152, 102, 0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  // Subtle marble veining
  ctx.strokeStyle = 'rgba(160, 145, 125, 0.14)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 24; k++) {
    ctx.beginPath();
    ctx.moveTo((k * 43) % 512, 0);
    ctx.bezierCurveTo((k * 97) % 512, 170, (k * 61) % 512, 340, (k * 113) % 512, 512);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  return tex;
}

// Stylized luxury mall shopper holding colorful designer shopping bag!
function createMallShopper(shirtCol, pantsCol, skinCol, bagCol) {
  const fig = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinCol, roughness: 0.56 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtCol, roughness: 0.48 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsCol, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c181d, roughness: 0.68 });

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.54, 10), shirtMat);
  torso.position.y = 1.12;
  fig.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 8), skinMat);
  head.position.y = 1.54;
  fig.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.142, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hair.position.set(0, 1.57, -0.01);
  fig.add(hair);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.08, 0.84, 0);
  const ll = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.82, 8), pantsMat);
  ll.position.y = -0.41;
  leftLeg.add(ll);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.08, 0.84, 0);
  const rl = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.82, 8), pantsMat);
  rl.position.y = -0.41;
  rightLeg.add(rl);
  fig.add(leftLeg, rightLeg);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.21, 1.34, 0);
  const la = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.48, 8), skinMat);
  la.position.y = -0.22;
  leftArm.add(la);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.21, 1.34, 0);
  const ra = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.48, 8), skinMat);
  ra.position.y = -0.22;
  rightArm.add(ra);

  if (bagCol) {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.34, 0.28),
      new THREE.MeshStandardMaterial({ color: bagCol, roughness: 0.4 })
    );
    bag.position.set(0.04, -0.58, 0.02);
    rightArm.add(bag);
  }
  fig.add(leftArm, rightArm);

  return { group: fig, leftLeg, rightLeg, leftArm, rightArm };
}

export function buildDaimaruMall(scene) {
  const root = new THREE.Group();
  root.name = 'ShanghaiDaimaruMall';

  const { cx, cz, halfW, halfD, floor1H, totalH } = DAIMARU;
  root.position.set(cx, GROUND_Y, cz);

  function addWall(lx, ly, lz, w, h, d, mat, collide = true, castShadow = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(lx, ly + h * 0.5, lz);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    root.add(m);
    if (collide) {
      registerCollider(cx + lx, cz + lz, w * 0.5, d * 0.5, h, GROUND_Y + ly);
    }
    return m;
  }

  // Materials
  const facadeTex = createDaimaruFacadeTexture();
  const upperFacadeMat = new THREE.MeshStandardMaterial({
    map: facadeTex.map,
    emissiveMap: facadeTex.emissiveMap,
    emissive: new THREE.Color(0xffe4b0),
    emissiveIntensity: 0.9,
    roughness: 0.32,
    metalness: 0.28
  });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2d6c0, roughness: 0.55, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9b36c,
    emissive: 0x6e4e18,
    emissiveIntensity: 0.3,
    roughness: 0.26,
    metalness: 0.82
  });
  const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x221d1a, roughness: 0.4, metalness: 0.65 });
  const glassWallMat = new THREE.MeshStandardMaterial({
    color: 0xbce6ff,
    transparent: true,
    opacity: 0.26,
    roughness: 0.1,
    metalness: 0.7,
    side: THREE.DoubleSide
  });
  const ceilingLightMat = new THREE.MeshBasicMaterial({ color: 0xfff5e0 });
  const marbleTex = createMallMarbleTexture();
  const floorMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.24, metalness: 0.18 });

  // =========================================================================
  // 1. 6-STORY ARCHITECTURAL SHELL & GRAND SOUTH ENTRANCE (南京东路大丸百货!)
  // =========================================================================
  // Polished cream-and-gold marble 1F floor extending smoothly to the South entrance plaza
  const floor1 = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.24, halfD * 2 + 4), floorMat);
  floor1.position.set(0, 0.08, 2);
  floor1.receiveShadow = true;
  root.add(floor1);

  // Exterior 1F Perimeter Walls (West, East, North solid; South front has 11m WIDE OPEN ENTRANCE!)
  addWall(-halfW, 0, 0, 0.9, floor1H, halfD * 2, stoneMat, true, true);
  addWall(halfW, 0, 0, 0.9, floor1H, halfD * 2, stoneMat, true, true);
  addWall(0, 0, -halfD, halfW * 2, floor1H, 0.9, stoneMat, true, true);

  // South Nanjing Road Facade (1F): Glass luxury storefront windows flanking the 11m open grand doorway!
  addWall(-18.8, 0, halfD, 26.4, floor1H, 0.85, glassWallMat, true);
  addWall(18.8, 0, halfD, 26.4, floor1H, 0.85, glassWallMat, true);
  // Gold structural piers flanking the 11m wide open entrance
  for (const sx of [-5.8, 5.8]) {
    addWall(sx, 0, halfD, 0.85, floor1H, 1.2, goldMat, true);
  }
  // Curved Champagne-Gold Grand Entrance Canopy over Nanjing East Road doorway!
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 0.75, 5.2), goldMat);
  canopy.position.set(0, 5.4, halfD + 2.4);
  canopy.castShadow = true;
  root.add(canopy);

  // Upper 5 Stories (2F–6F, y = 7.2 .. 34.0m) hollow around the 6-story central skylight atrium!
  const upperH = totalH - floor1H;
  addWall(-halfW, floor1H, 0, 1.2, upperH, halfD * 2, upperFacadeMat, false, true);
  addWall(halfW, floor1H, 0, 1.2, upperH, halfD * 2, upperFacadeMat, false, true);
  addWall(0, floor1H, -halfD, halfW * 2, upperH, 1.2, upperFacadeMat, false, true);
  addWall(0, floor1H, halfD, halfW * 2, upperH, 1.2, upperFacadeMat, false, true);

  // 1F Ceiling Soffit Deck around the 6-Story Open Elliptical Atrium (leaves 20m x 16m central skywell open!)
  const soffitMat = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.6 });
  // West, East, North, South 1F ceiling wings surrounding the central open atrium (lx in [-10, +10], lz in [-10, +6])
  const ceilWings = [
    [-21, 0, 22, halfD * 2],   // West wing ceiling
    [21, 0, 22, halfD * 2],    // East wing ceiling
    [0, -17.5, 20, 15],        // North wing ceiling
    [0, 15.5, 20, 19]          // South wing ceiling
  ];
  for (const [wx, wz, ww, wd] of ceilWings) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.5, wd), soffitMat);
    slab.position.set(wx, floor1H, wz);
    root.add(slab);
  }

  // Giant Illuminated Rooftop & Entrance Signage: "新世界大丸百货 · DAIMARU"
  const daimaruRoofTex = createMallSignTexture('新世界大丸百货 · DAIMARU', 'SHANGHAI NANJING ROAD · LUXURY MALL', '#8b0e24', '#ffd878');
  const daimaruRoofMat = new THREE.MeshStandardMaterial({
    map: daimaruRoofTex,
    emissiveMap: daimaruRoofTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.55
  });
  const roofSignS = new THREE.Mesh(new THREE.BoxGeometry(28, 5.2, 0.8), daimaruRoofMat);
  roofSignS.position.set(0, totalH + 2.8, halfD - 0.5);
  const roofSignE = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.2, 24), daimaruRoofMat);
  roofSignE.position.set(halfW - 0.5, totalH + 2.8, 0);
  root.add(roofSignS, roofSignE);

  // Entrance Canopy Sign right above the South open doorway
  const entSign = new THREE.Mesh(new THREE.BoxGeometry(11.5, 1.85, 0.45), daimaruRoofMat);
  entSign.position.set(0, 6.25, halfD + 4.85);
  root.add(entSign);

  // =========================================================================
  // 2. ICONIC 6-STORY SPIRAL ESCALATOR GRAND ATRIUM (亚洲著名6层螺旋电梯中庭!)
  // =========================================================================
  const atriumCenterZ = -2;
  const atriumGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe4a0,
    emissive: 0xffc65c,
    emissiveIntensity: 1.5
  });

  // 5 Stacked Illuminated Champagne-Gold Elliptical Balcony Galleries (2F to 6F looking down!)
  for (let f = 1; f <= 5; f++) {
    const fy = floor1H + (f - 1) * 5.2;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(10.6, 0.48, 10, 42), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.scale.set(1.08, 0.85, 1);
    ring.position.set(0, fy, atriumCenterZ);
    root.add(ring);

    const ledRing = new THREE.Mesh(new THREE.TorusGeometry(10.2, 0.12, 8, 42), atriumGlowMat);
    ledRing.rotation.x = Math.PI / 2;
    ledRing.scale.set(1.08, 0.85, 1);
    ledRing.position.set(0, fy - 0.3, atriumCenterZ);
    root.add(ledRing);
  }

  // Grand Geometric Glass Skylight Dome crowning the 6-story Atrium (y = 34m)!
  const skylight = new THREE.Mesh(
    new THREE.SphereGeometry(12.2, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.35),
    new THREE.MeshStandardMaterial({
      color: 0xd8f2ff,
      emissive: 0x99d6ff,
      emissiveIntensity: 0.7,
      roughness: 0.12,
      metalness: 0.5,
      side: THREE.DoubleSide
    })
  );
  skylight.position.set(0, totalH - 1.5, atriumCenterZ);
  root.add(skylight);

  // Signature Daimaru Twin Curved Spiral Escalators sweeping up around the central atrium!
  for (const side of [0, Math.PI]) {
    const escPts = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const a = side + t * Math.PI * 1.45;
      const r = 8.4;
      escPts.push(new THREE.Vector3(Math.cos(a) * r, 0.5 + t * 22.5, atriumCenterZ + Math.sin(a) * r * 0.82));
    }
    const escCurve = new THREE.CatmullRomCurve3(escPts);
    const escBody = new THREE.Mesh(new THREE.TubeGeometry(escCurve, 44, 0.95, 8, false), goldMat);
    const escGlow = new THREE.Mesh(new THREE.TubeGeometry(escCurve, 44, 0.22, 6, false), atriumGlowMat);
    escGlow.position.y = 0.95;
    root.add(escBody, escGlow);
  }

  // Central Golden Art Chandelier & Luxury Sculpture Pedestal in the 1F Atrium!
  const centerpieceRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.16, 12, 32), goldMat);
  centerpieceRing.position.set(0, 3.8, atriumCenterZ);
  root.add(centerpieceRing);

  const atriumLight1 = new THREE.PointLight(0xfff0d4, 48, 52, 1.25);
  atriumLight1.position.set(0, 12, atriumCenterZ);
  const atriumLight2 = new THREE.PointLight(0xffdfa8, 34, 44, 1.3);
  atriumLight2.position.set(-20, 5.6, 2);
  const atriumLight3 = new THREE.PointLight(0xd8f0ff, 34, 44, 1.3);
  atriumLight3.position.set(20, 5.6, 2);
  const atriumLight4 = new THREE.PointLight(0xffcf94, 30, 38, 1.3);
  atriumLight4.position.set(0, 5.6, -18);
  root.add(atriumLight1, atriumLight2, atriumLight3, atriumLight4);

  // =========================================================================
  // 3. 1F ZONE A (CENTER-SOUTH) — 美妆护肤岛柜区 (BEAUTY & COSMETICS!)
  // =========================================================================
  const beautyCounters = [
    { x: -7.5, z: 12.5, brand: 'CHANEL · 香奈儿美妆', bg: '#111114', accent: '#f2d084' },
    { x: 7.5, z: 12.5, brand: 'DIOR · 迪奥美妆', bg: '#1c1824', accent: '#ffaad4' },
    { x: -10.5, z: 4.5, brand: 'LA MER · 海蓝之谜', bg: '#0c2b26', accent: '#5ef2c8' },
    { x: 10.5, z: 4.5, brand: 'SHISEIDO · 资生堂', bg: '#4a0c18', accent: '#ff6b8b' },
    { x: -7.5, z: 18.8, brand: 'YSL · 圣罗兰美妆', bg: '#141216', accent: '#ffd052' },
    { x: 7.5, z: 18.8, brand: 'SK-II · 精华护肤', bg: '#5c0e1e', accent: '#ffb3c6' }
  ];
  const counterMarbleMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.2, metalness: 0.15 });
  const perfumeColors = [0xffd166, 0xff8fab, 0x72efdd, 0xc77dff, 0xffe5ec];

  beautyCounters.forEach((bc, idx) => {
    // Sleek illuminated island showcase counter
    addWall(bc.x, 0, bc.z, 5.4, 1.05, 2.2, counterMarbleMat, true);
    const glowStrip = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.1, 2.3),
      new THREE.MeshBasicMaterial({ color: bc.accent })
    );
    glowStrip.position.set(bc.x, 1.06, bc.z);
    root.add(glowStrip);

    // Backlit luxury brand sign pillar rising from island center
    const signTex = createMallSignTexture(bc.brand, 'BEAUTY & SKINCARE', bc.bg, bc.accent);
    const signBox = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.1, 0.35),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    signBox.position.set(bc.x, 2.85, bc.z);
    root.add(signBox);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.4, 8), goldMat);
    post.position.set(bc.x, 1.7, bc.z);
    root.add(post);

    // Sparkling perfume & serum display bottles on counter top
    for (let b = -2; b <= 2; b++) {
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 0.28, 8),
        new THREE.MeshStandardMaterial({
          color: perfumeColors[(idx + b + 4) % perfumeColors.length],
          emissive: perfumeColors[(idx + b + 4) % perfumeColors.length],
          emissiveIntensity: 0.45,
          roughness: 0.15
        })
      );
      bottle.position.set(bc.x + b * 0.9, 1.25, bc.z + 0.65);
      root.add(bottle);
    }
  });

  // =========================================================================
  // 4. 1F ZONE B (WEST WING) — 精品服饰大道 (LUXURY FASHION BOUTIQUES!)
  // =========================================================================
  const fashionShops = [
    { z: 12.0, title: 'MAISON LUXE', sub: '高定精品女装 · COUTURE', bg: '#1c1512', col: '#f4d38c', dressCol: 0xc81d4e },
    { z: -1.0, title: 'MILANO TAILOR', sub: '意式奢华男装 · BESPOKE', bg: '#111926', col: '#a8d5ff', dressCol: 0x1d2b44 },
    { z: -13.5, title: 'ATELIER LEATHER', sub: '名品皮具箱包 · HANDBAGS', bg: '#261710', col: '#ffbe76', dressCol: 0x8b4513 }
  ];
  for (const fs of fashionShops) {
    // Open-front boutique back wall + backlit luxury brand header
    const sTex = createMallSignTexture(fs.title, fs.sub, fs.bg, fs.col);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.2), new THREE.MeshBasicMaterial({ map: sTex }));
    sign.position.set(-halfW + 0.65, 5.2, fs.z);
    sign.rotation.y = Math.PI / 2;
    root.add(sign);

    // Side boutique divider piers
    addWall(-halfW + 4.5, 0, fs.z - 5.8, 8.2, floor1H - 0.3, 0.45, stoneMat, true);

    // Display platform with 2 stylish Spotlighted Fashion Mannequins!
    const ped = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 6.2), counterMarbleMat);
    ped.position.set(-halfW + 5.2, 0.18, fs.z);
    root.add(ped);
    for (const dz of [-1.8, 1.8]) {
      const manDress = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 1.45, 12),
        new THREE.MeshStandardMaterial({ color: fs.dressCol, roughness: 0.38, metalness: 0.25 })
      );
      manDress.position.set(-halfW + 5.2, 1.08, fs.z + dz);
      const manHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), goldMat);
      manHead.position.set(-halfW + 5.2, 1.94, fs.z + dz);
      root.add(manDress, manHead);
    }

    // Illuminated gold clothing display rack along back wall
    const rackBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 7.2), goldMat);
    rackBar.position.set(-halfW + 1.8, 2.2, fs.z);
    root.add(rackBar);
  }

  // =========================================================================
  // 5. 1F ZONE C (EAST WING) — 潮流品牌专区 (STREETWEAR & TRENDY LAB!)
  // =========================================================================
  const trendShops = [
    { z: 12.0, title: 'SHANGHAI HYPE', sub: '潮流买手集合店 · STREETWEAR', bg: '#120826', col: '#38e8ff', toyCol: 0x38e8ff },
    { z: -1.0, title: 'SNEAKER VAULT', sub: '限量球鞋墙 · LIMITED KICKS', bg: '#1e0b16', col: '#ff4da6', toyCol: 0xff4da6 },
    { z: -13.5, title: 'POP TOY STUDIO', sub: '潮玩艺术公仔 · COLLECTIBLES', bg: '#1c1808', col: '#ffe047', toyCol: 0xffe047 }
  ];
  for (const ts of trendShops) {
    const sTex = createMallSignTexture(ts.title, ts.sub, ts.bg, ts.col);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 2.2), new THREE.MeshBasicMaterial({ map: sTex }));
    sign.position.set(halfW - 0.65, 5.2, ts.z);
    sign.rotation.y = -Math.PI / 2;
    root.add(sign);

    addWall(halfW - 4.5, 0, ts.z - 5.8, 8.2, floor1H - 0.3, 0.45, darkBronzeMat, true);

    // Neon LED Sneaker / Streetwear Display Wall + Giant Designer Art-Toy Bear Sculpture!
    const displayWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 3.6, 7.6),
      new THREE.MeshStandardMaterial({ color: 0x161824, emissive: ts.toyCol, emissiveIntensity: 0.35 })
    );
    displayWall.position.set(halfW - 1.2, 2.0, ts.z);
    root.add(displayWall);

    // Giant Stylized Designer Art-Toy Sculpture standing at the boutique entrance!
    const toyMat = new THREE.MeshStandardMaterial({
      color: ts.toyCol,
      emissive: ts.toyCol,
      emissiveIntensity: 0.28,
      roughness: 0.2,
      metalness: 0.45
    });
    const toyBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 1.35, 12), toyMat);
    toyBody.position.set(halfW - 5.4, 0.95, ts.z);
    const toyHead = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), toyMat);
    toyHead.position.set(halfW - 5.4, 1.98, ts.z);
    for (const ez of [-0.36, 0.36]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), toyMat);
      ear.position.set(halfW - 5.4, 2.38, ts.z + ez);
      root.add(ear);
    }
    root.add(toyBody, toyHead);
  }

  // =========================================================================
  // 6. 1F ZONE D (NORTH WING) — 精品餐厅 & 网红甜品咖啡 (DINING & CAFÉ!)
  // =========================================================================
  const diningSpots = [
    { x: -10.5, title: "L'AMOUR PATISSERIE", sub: '法式下午茶 · 精品咖啡甜品', bg: '#2b1420', col: '#ffb3d9' },
    { x: 10.5, title: 'TOKYO BISTRO · 精致日料', sub: '拉面 · 寿司 · 威士忌吧', bg: '#24180c', col: '#ffd278' }
  ];
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.6 });
  for (const ds of diningSpots) {
    const sTex = createMallSignTexture(ds.title, ds.sub, ds.bg, ds.col);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 2.2), new THREE.MeshBasicMaterial({ map: sTex }));
    sign.position.set(ds.x, 5.2, -halfD + 0.65);
    root.add(sign);

    // Warm backlit pastry / sushi serving counter
    addWall(ds.x, 0, -halfD + 3.2, 10.5, 1.15, 1.6, woodMat, true);
    const caseGlow = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.65, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xfff0d4, emissive: 0xffcf78, emissiveIntensity: 0.9 })
    );
    caseGlow.position.set(ds.x, 1.48, -halfD + 3.2);
    root.add(caseGlow);

    // Cozy Marble Café Dining Tables + Warm Hanging Pendant Lamps!
    for (const dx of [-3.6, 0, 3.6]) {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 12), counterMarbleMat);
      tbl.position.set(ds.x + dx, 0.82, -halfD + 7.8);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 0.82, 8), darkBronzeMat);
      leg.position.set(ds.x + dx, 0.41, -halfD + 7.8);
      const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), ceilingLightMat);
      pendant.position.set(ds.x + dx, 4.3, -halfD + 7.8);
      root.add(tbl, leg, pendant);
    }
  }

  // =========================================================================
  // 7. 24 ANIMATED MALL SHOPPERS STROLLING 1F WITH DESIGNER SHOPPING BAGS!
  // =========================================================================
  const shopperColors = [0xff4d88, 0x222836, 0xf4a261, 0x38bdf8, 0xa855f7, 0x2a9d8f, 0xe63946, 0xf8fafc];
  const bagColors = [0xc81d4e, 0xf2cc78, 0x18181b, 0x5ef2c8, 0xff85c0];
  const skins = [0xf2caa8, 0xe2b08a, 0xc98f60, 0xf5d4b6];
  const shoppers = [];

  for (let i = 0; i < 24; i++) {
    const sh = createMallShopper(
      shopperColors[i % shopperColors.length],
      i % 2 === 0 ? 0x1a1d26 : 0x3b3532,
      skins[i % skins.length],
      i % 4 !== 0 ? bagColors[i % bagColors.length] : null
    );
    root.add(sh.group);
    // Patrol along lush wide aisles (East-West main promenade or around the Beauty Atrium!)
    const loopType = i % 3;
    shoppers.push({
      fig: sh,
      loopType,
      t: i / 24,
      speed: 0.025 + (i % 5) * 0.005,
      dir: i % 2 === 0 ? 1 : -1,
      phase: i * 0.95
    });
  }

  const mallLights = [atriumLight1, atriumLight2, atriumLight3, atriumLight4];

  scene.add(root);

  return {
    group: root,
    update(dt, time, nightFactor, playerPos = null) {
      upperFacadeMat.emissiveIntensity = THREE.MathUtils.lerp(0.15, 1.15, nightFactor);

      const distToMall = playerPos
        ? Math.hypot(playerPos.x - DAIMARU.cx, playerPos.z - DAIMARU.cz)
        : 0;
      const nearLights = distToMall < 88;
      for (let i = 0; i < mallLights.length; i++) {
        mallLights[i].visible = nearLights;
      }
      const showShoppers = distToMall < 115;
      for (let i = 0; i < shoppers.length; i++) {
        shoppers[i].fig.group.visible = showShoppers;
      }
      if (!showShoppers) return;

      centerpieceRing.rotation.y = time * 0.42;

      for (const s of shoppers) {
        s.t = (s.t + dt * s.speed * s.dir + 1) % 1;
        const a = s.t * Math.PI * 2;
        let x = 0;
        let z = 0;
        let yaw = 0;

        if (s.loopType === 0) {
          // Stroll elliptically around the central 6F Spiral Escalator Atrium & Beauty Islands
          const rx = 14.5;
          const rz = 11.5;
          x = Math.cos(a) * rx;
          z = 4.5 + Math.sin(a) * rz;
          yaw = Math.atan2(-Math.sin(a) * rx * s.dir, Math.cos(a) * rz * s.dir);
        } else if (s.loopType === 1) {
          // Browse West Luxury Fashion & North Dining corridor
          const p = Math.abs((s.t * 2) % 2 - 1);
          x = -17.5 + Math.sin(s.phase) * 2.2;
          z = THREE.MathUtils.lerp(18, -14, p);
          yaw = (s.t * 2) % 2 < 1 ? Math.PI : 0;
        } else {
          // Browse East Streetwear & Pop Toy corridor
          const p = Math.abs((s.t * 2) % 2 - 1);
          x = 17.5 + Math.cos(s.phase) * 2.2;
          z = THREE.MathUtils.lerp(18, -14, p);
          yaw = (s.t * 2) % 2 < 1 ? Math.PI : 0;
        }

        const stride = Math.sin(time * 6.8 + s.phase) * 0.42;
        s.fig.group.position.set(x, 0.22 + Math.abs(Math.cos(time * 6.8 + s.phase)) * 0.03, z);
        s.fig.group.rotation.y = yaw;
        s.fig.leftLeg.rotation.x = stride;
        s.fig.rightLeg.rotation.x = -stride;
        s.fig.leftArm.rotation.x = -stride * 0.65;
        s.fig.rightArm.rotation.x = stride * 0.25;
      }
    }
  };
}
