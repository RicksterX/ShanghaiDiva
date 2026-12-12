import * as THREE from 'three';
import { GROUND_Y, LAKEVILLE, JR_RESIDENCE, getJRResidenceFloorIdx, registerCollider } from './config.js';
import { buildJRResidenceBlueprint } from './jrResidence.js';

function createHeritageBrickTexture(baseHex, mortarHex, isLimestone = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = mortarHex;
  ctx.fillRect(0, 0, 256, 256);

  let seed = baseHex.charCodeAt(1) * 997 + (isLimestone ? 331 : 71);
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const rows = isLimestone ? 8 : 16;
  const cols = isLimestone ? 4 : 8;
  const rh = 256 / rows;
  const cw = 256 / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cw * 0.5);
    for (let col = -1; col <= cols; col++) {
      ctx.fillStyle = baseHex;
      ctx.globalAlpha = 0.86 + rnd() * 0.14;
      ctx.fillRect(col * cw + offset + 1.5, r * rh + 1.5, cw - 3, rh - 3);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCobblePlazaTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#5c5852';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    const shift = ((y / 16) % 2) * 16;
    for (let x = -16; x < 256; x += 32) {
      const shade = 102 + ((x * 7 + y * 13) % 28);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade + 4}, ${shade - 2})`;
      ctx.fillRect(x + shift + 1.5, y + 1.5, 29, 13);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLakevilleGateSignTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#181513';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#d8b46e';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#f4d99b';
  ctx.font = 'bold 44px "PingFang SC", "Microsoft YaHei", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('翠 湖 天 地 · 风 貌 别 墅 区', 256, 52);

  ctx.fillStyle = '#cbb384';
  ctx.font = '600 18px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('LAKEVILLE HERITAGE VILLAS · XINTIANDI SHANGHAI', 256, 94);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSaraGeorgePlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#151418';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#e5c47c';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = '#f8e3ae';
  ctx.font = 'italic bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sara & George', 256, 62);

  ctx.fillStyle = '#d4bc8c';
  ctx.font = '600 20px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.fillText('翠湖天地 1 号 · 婚房 RESIDENCE', 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCheckeredForecourtTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const sq = 64;
  for (let r = 0; r < 4; r++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#cfd3d8' : '#a9aeb5';
      ctx.fillRect(col * sq, r * sq, sq, sq);
      ctx.strokeStyle = 'rgba(70,74,80,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(col * sq, r * sq, sq, sq);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBlackSlatsTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#111318';
  ctx.fillRect(0, 0, 128, 256);
  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = '#1e222b';
    ctx.fillRect(x, 0, 4, 256);
    ctx.fillStyle = '#090a0e';
    ctx.fillRect(x + 4, 0, 4, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWarmInteriorRoomTexture(hasArtwork = false) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#f3dec2');
  bg.addColorStop(0.55, '#d9b589');
  bg.addColorStop(1, '#7a5e44');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Sheer white drapery on left & right window edges
  ctx.fillStyle = 'rgba(255, 252, 246, 0.58)';
  ctx.fillRect(0, 0, 42, 256);
  ctx.fillRect(214, 0, 42, 256);

  // Subtle modern cream sofa silhouette at bottom
  ctx.fillStyle = '#ede6dc';
  ctx.fillRect(58, 194, 140, 38);
  ctx.fillStyle = '#cfc5b8';
  ctx.fillRect(58, 184, 140, 14);

  // Bold monochrome contemporary artwork on rear wall (matching right-side 1F room in photo!)
  if (hasArtwork) {
    ctx.fillStyle = '#121318';
    ctx.fillRect(86, 72, 84, 78);
    ctx.fillStyle = '#f2ede6';
    ctx.beginPath();
    ctx.arc(128, 108, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(142, 122, 16, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm recessed ceiling downlight glow
  const glow = ctx.createRadialGradient(128, 18, 6, 128, 30, 110);
  glow.addColorStop(0, 'rgba(255, 244, 210, 0.85)');
  glow.addColorStop(1, 'rgba(255, 220, 160, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 150);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildSaraGeorgeMaritalVilla(parentGroup, worldCx, worldCz, lx, lz) {
  const vg = new THREE.Group();
  vg.position.set(lx, 0, lz);

  const whiteStuccoMat = new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.42, metalness: 0.05 });
  const blackSlatMat = new THREE.MeshStandardMaterial({ map: createBlackSlatsTexture(), roughness: 0.55, metalness: 0.25 });
  const matteBlackMat = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.42, metalness: 0.45 });
  const walnutSoffitMat = new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.58, metalness: 0.08 });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: 0xd8eef8,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide
  });
  const warmLedMat = new THREE.MeshBasicMaterial({ color: 0xffe4aa });
  const stepGreyMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.65 });
  const roomPlainTex = createWarmInteriorRoomTexture(false);
  const roomArtTex = createWarmInteriorRoomTexture(true);
  const makeRoomMat = (tex) =>
    new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffdfa8),
      emissiveIntensity: 0.72,
      roughness: 0.22
    });
  const roomMatA = makeRoomMat(roomPlainTex);
  const roomMatB = makeRoomMat(roomArtTex);

  // Helper: Rounded-corner cantilevered modernist roof slab (matching the curved white + double black fascia in photo!)
  function addCurvedRoofCanopy(w, d, y, cxOff, czOff) {
    const cg = new THREE.Group();
    cg.position.set(cxOff, y, czOff);
    const r = 1.1;
    const shape = new THREE.Shape();
    const hw = w * 0.5;
    const hd = d * 0.5;
    shape.moveTo(-hw + r, -hd);
    shape.lineTo(hw - r, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
    shape.lineTo(hw, hd - r);
    shape.quadraticCurveTo(hw, hd, hw - r, hd);
    shape.lineTo(-hw + r, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
    shape.lineTo(-hw, -hd + r);
    shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

    const extrude = (depth, mat, yOff) => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 });
      geo.rotateX(Math.PI * 0.5);
      const m = new THREE.Mesh(geo, mat);
      m.position.y = yOff;
      cg.add(m);
    };
    extrude(0.28, matteBlackMat, 0.56); // Upper black architectural rim
    extrude(0.14, whiteStuccoMat, 0.28); // Crisp white middle pinstripe
    extrude(0.24, matteBlackMat, 0.14); // Lower black fascia band
    extrude(0.16, walnutSoffitMat, -0.02); // Warm walnut wood underside soffit!
    vg.add(cg);
  }

  // 1) CHECKERED TWO-TONE GRANITE FORECOURT & DRIVEWAY (matching bottom of photo!)
  const forecourt = new THREE.Mesh(
    new THREE.BoxGeometry(23.5, 0.14, 22.0),
    new THREE.MeshStandardMaterial({ map: createCheckeredForecourtTexture(), roughness: 0.62 })
  );
  forecourt.position.set(0, 0.13, 3.2);
  forecourt.receiveShadow = true;
  vg.add(forecourt);

  // Subtle glowing warm LED strip outlining the garage driveway apron!
  const driveLedF = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.04, 0.08), warmLedMat);
  driveLedF.position.set(-3.4, 0.21, 9.6);
  const driveLedR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 5.2), warmLedMat);
  driveLedR.position.set(1.2, 0.21, 7.0);
  vg.add(driveLedF, driveLedR);

  // 2) GROUND LEVEL (y = 0.2 .. 3.6m): SCULPTURAL WHITE GARAGE PORTICO + BACK LOUNGE + WHITE MERCEDES!
  const garBack = new THREE.Mesh(new THREE.BoxGeometry(15.6, 3.4, 7.6), whiteStuccoMat);
  garBack.position.set(0, 1.9, -1.6);
  // Left garage pillar & sculptural white upper slab cantilevered over garage
  const garLeftWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 3.4, 7.2), whiteStuccoMat);
  garLeftWall.position.set(-7.6, 1.9, 3.8);
  const garRightPier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.4, 6.2), whiteStuccoMat);
  garRightPier.position.set(1.8, 1.9, 2.2);
  const terraceSlab = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.62, 10.6), whiteStuccoMat);
  terraceSlab.position.set(-2.5, 3.65, 3.0);
  // Warm glass lounge visible right behind the parked Mercedes!
  const garLoungeWin = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.9), roomMatA);
  garLoungeWin.position.set(-3.2, 1.85, 2.24);
  const garMull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 0.14), matteBlackMat);
  garMull.position.set(-5.0, 1.85, 2.28);
  vg.add(garBack, garLeftWall, garRightPier, terraceSlab, garLoungeWin, garMull);

  // Sleek Pearl-White Mercedes-Benz Luxury Coupe parked in the garage driveway (matching photo!)
  {
    const car = new THREE.Group();
    car.position.set(-3.6, 0.2, 7.2);
    car.rotation.y = 0.14;
    const carWhite = new THREE.MeshStandardMaterial({ color: 0xf7f8fb, roughness: 0.16, metalness: 0.45 });
    const carGlass = new THREE.MeshStandardMaterial({ color: 0x10141c, roughness: 0.1, metalness: 0.85 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdce3ec, roughness: 0.18, metalness: 0.92 });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x181a1f, roughness: 0.85 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.62, 4.55), carWhite);
    chassis.position.y = 0.56;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.58, 2.25), carGlass);
    cabin.position.set(0, 1.08, -0.22);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.14, 1.45), carWhite);
    hood.position.set(0, 0.88, 1.42);
    hood.rotation.x = 0.06;
    // Iconic Mercedes Chrome Grille + Star Emblem + Bright LED Headlights!
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.08), matteBlackMat);
    grille.position.set(0, 0.54, 2.28);
    const starBar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.05, 0.1), chromeMat);
    starBar.position.set(0, 0.54, 2.29);
    const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 6, 12), chromeMat);
    starRing.position.set(0, 0.54, 2.33);
    for (const sx of [-0.68, 0.68]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      hl.position.set(sx, 0.62, 2.28);
      car.add(hl);
    }
    for (const wx of [-0.94, 0.94]) {
      for (const wz of [-1.35, 1.38]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14), tireMat);
        wheel.rotation.z = Math.PI * 0.5;
        wheel.position.set(wx, 0.34, wz);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.26, 10), chromeMat);
        rim.rotation.z = Math.PI * 0.5;
        rim.position.set(wx, 0.34, wz);
        car.add(wheel, rim);
      }
    }
    car.add(chassis, cabin, hood, grille, starBar, starRing);
    vg.add(car);
  }

  // 3) THE SIGNATURE SWEEPING CURVED WHITE GRAND STAIRCASE (14 LED-Lit Treads + Curved White Parapet Walls + Floral Bed!)
  {
    const numStairs = 14;
    const stairCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(6.2, 0.22, 10.6),
      new THREE.Vector3(7.4, 1.15, 7.6),
      new THREE.Vector3(5.9, 2.25, 4.9),
      new THREE.Vector3(2.9, 3.65, 3.2)
    ]);
    const innerPts = [];
    const outerPts = [];
    for (let i = 0; i < numStairs; i++) {
      const t = i / (numStairs - 1);
      const p = stairCurve.getPoint(t);
      const tan = stairCurve.getTangent(t);
      const ang = Math.atan2(tan.x, tan.z);
      const stepW = 2.65;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.28, 0.92), stepGreyMat);
      tread.position.copy(p);
      tread.rotation.y = ang;
      vg.add(tread);

      // Warm under-step riser LED glow on every step (matching photo!)
      const led = new THREE.Mesh(new THREE.BoxGeometry(stepW - 0.16, 0.05, 0.06), warmLedMat);
      led.position.set(p.x - Math.sin(ang) * 0.44, p.y - 0.1, p.z - Math.cos(ang) * 0.44);
      led.rotation.y = ang;
      vg.add(led);

      // Side white curved retaining parapet segments
      const rx = Math.cos(ang);
      const rz = -Math.sin(ang);
      innerPts.push(new THREE.Vector3(p.x - rx * (stepW * 0.5 + 0.18), p.y + 0.52, p.z - rz * (stepW * 0.5 + 0.18)));
      outerPts.push(new THREE.Vector3(p.x + rx * (stepW * 0.5 + 0.18), p.y + 0.52, p.z + rz * (stepW * 0.5 + 0.18)));
    }
    for (const pts of [innerPts, outerPts]) {
      const wallCurve = new THREE.CatmullRomCurve3(pts);
      const railTube = new THREE.Mesh(new THREE.TubeGeometry(wallCurve, 32, 0.22, 8, false), whiteStuccoMat);
      vg.add(railTube);
      // Solid curtain wall down from curved parapet to ground
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        const colH = Math.max(0.4, pt.y - 0.15);
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.36, colH, 0.95), whiteStuccoMat);
        col.position.set(pt.x, 0.15 + colH * 0.5, pt.z);
        vg.add(col);
      }
    }

    // Lush Manicured Floral Garden Bed tucked inside the sweeping staircase curve (white & blush-pink roses!)
    const bedPatch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 4.4), new THREE.MeshStandardMaterial({ color: 0x255b2c, roughness: 0.92 }));
    bedPatch.position.set(3.4, 0.22, 8.2);
    vg.add(bedPatch);
    const bloomCols = [0xffffff, 0xff9ec4, 0xffd1e0, 0x2d6e38];
    for (let f = 0; f < 16; f++) {
      const fx = 1.9 + (f % 4) * 0.92;
      const fz = 6.6 + Math.floor(f / 4) * 0.92;
      const fl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.28 + (f % 3) * 0.08, 0),
        new THREE.MeshStandardMaterial({ color: bloomCols[f % bloomCols.length], roughness: 0.72 })
      );
      fl.position.set(fx, 0.48, fz);
      vg.add(fl);
    }
    // 2 Sculpted Ornamental Courtyard Trees nestled inside the curved stair pocket (matching photo!)
    for (const [tx, tz, th] of [[3.5, 6.4, 2.7], [2.4, 7.6, 1.9]]) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, th, 6), new THREE.MeshStandardMaterial({ color: 0x523f30 }));
      tr.position.set(tx, 0.2 + th * 0.5, tz);
      const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), new THREE.MeshStandardMaterial({ color: 0x2a6633, roughness: 0.85 }));
      cr.position.set(tx, 0.2 + th + 0.5, tz);
      vg.add(tr, cr);
    }
  }

  // 4) LEVEL 1 (y = 3.9 .. 7.6m): MATTE-BLACK FLUTED LEFT WING + PURE WHITE RIGHT WING + TERRACE LOUNGE!
  // Left Matte-Black Fluted Architectural Box
  const l1BlackFrame = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.7, 8.2), blackSlatMat);
  l1BlackFrame.position.set(-3.9, 5.75, -0.5);
  const l1LeftGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.1), roomMatA);
  l1LeftGlass.position.set(-3.9, 5.65, 3.64);
  for (const mx of [-5.2, -2.6]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.2, 0.14), matteBlackMat);
    m.position.set(mx, 5.65, 3.66);
    vg.add(m);
  }
  // Right Pure-White Modernist Box with Bold Art Living Room!
  const l1WhiteBox = new THREE.Mesh(new THREE.BoxGeometry(7.4, 3.7, 8.8), whiteStuccoMat);
  l1WhiteBox.position.set(3.9, 5.75, -0.2);
  const l1RightGlass = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.25), roomMatB);
  l1RightGlass.position.set(3.9, 5.65, 4.24);
  const l1RightMull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.3, 0.14), matteBlackMat);
  l1RightMull.position.set(3.9, 5.65, 4.26);
  vg.add(l1BlackFrame, l1LeftGlass, l1WhiteBox, l1RightGlass, l1RightMull);

  // Frameless Glass Terrace Balustrade + Outdoor White Lounge Sofas on 1F Terrace Deck!
  const tRailF = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.0, 0.08), glassRailMat);
  tRailF.position.set(-2.9, 4.46, 8.15);
  const tRailTop = new THREE.Mesh(new THREE.BoxGeometry(10.65, 0.06, 0.1), matteBlackMat);
  tRailTop.position.set(-2.9, 4.96, 8.15);
  const sofa1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 0.95), whiteStuccoMat);
  sofa1.position.set(-4.2, 4.28, 6.4);
  const sofa2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.95), whiteStuccoMat);
  sofa2.position.set(-1.5, 4.28, 6.4);
  const cTable = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.7), matteBlackMat);
  cTable.position.set(-2.9, 4.14, 6.5);
  vg.add(tRailF, tRailTop, sofa1, sofa2, cTable);

  // 5) LEVEL 2 (y = 7.6 .. 11.4m): LEFT BALCONY + CURVED CANOPY & RIGHT WHITE PANORAMIC SUITE!
  const l2LeftBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 3.6, 6.4), whiteStuccoMat);
  l2LeftBack.position.set(-3.9, 9.4, -1.6);
  const l2LeftFlank = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.7, 7.6), blackSlatMat);
  l2LeftFlank.position.set(-7.5, 9.45, -0.4);
  const l2LeftGlass = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 3.1), roomMatA);
  l2LeftGlass.position.set(-3.7, 9.35, 1.64);
  // 2F Frameless Glass Balcony
  const b2Rail = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.0, 0.08), glassRailMat);
  b2Rail.position.set(-3.9, 8.12, 3.55);
  const b2RailTop = new THREE.Mesh(new THREE.BoxGeometry(7.85, 0.06, 0.1), matteBlackMat);
  b2RailTop.position.set(-3.9, 8.62, 3.55);
  // Rounded-Corner Cantilevered White & Black Roof Canopy over Left 2F Suite!
  addCurvedRoofCanopy(9.6, 9.2, 11.2, -3.7, -0.4);

  // Right Pure-White 2F Volume with Oversized Black-Framed Picture Window!
  const l2RightBox = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.8, 9.0), whiteStuccoMat);
  l2RightBox.position.set(3.9, 9.5, -0.1);
  const l2RightFrame = new THREE.Mesh(new THREE.BoxGeometry(5.9, 3.15, 0.18), matteBlackMat);
  l2RightFrame.position.set(3.9, 9.5, 4.38);
  const l2RightGlass = new THREE.Mesh(new THREE.PlaneGeometry(5.55, 2.85), roomMatA);
  l2RightGlass.position.set(3.9, 9.5, 4.49);
  const l2RightMull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.9, 0.1), matteBlackMat);
  l2RightMull.position.set(4.3, 9.5, 4.52);
  vg.add(l2LeftBack, l2LeftFlank, l2LeftGlass, b2Rail, b2RailTop, l2RightBox, l2RightFrame, l2RightGlass, l2RightMull);

  // 6) LEVEL 3 / PENTHOUSE CROWN (y = 11.4 .. 13.9m): CURVED GLASS SKY-PAVILION + ROUNDED OVERHANG ROOF!
  const l3GlassCore = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.2, 7.6), roomMatA);
  l3GlassCore.position.set(3.9, 12.5, -0.4);
  for (const mx of [1.4, 3.0, 4.8, 6.4]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.16), matteBlackMat);
    m.position.set(mx, 12.5, 3.44);
    vg.add(m);
  }
  addCurvedRoofCanopy(8.6, 9.2, 13.65, 3.9, -0.2);
  // Subtle recessed rooftop parapet behind left canopy
  const l3LeftWall = new THREE.Mesh(new THREE.BoxGeometry(7.0, 1.35, 6.2), whiteStuccoMat);
  l3LeftWall.position.set(-3.4, 12.25, -1.6);
  vg.add(l3GlassCore, l3LeftWall);

  // 7) SARA & GEORGE MARITAL RESIDENCE MONUMENT PLAQUE (Brushed Gold & Obsidian right by the Curved Staircase!)
  const plaqueBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.25, 0.28), matteBlackMat);
  plaqueBase.position.set(8.6, 0.82, 11.2);
  plaqueBase.rotation.y = -0.18;
  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.02),
    new THREE.MeshBasicMaterial({ map: createSaraGeorgePlaqueTexture() })
  );
  plaqueFace.position.set(0, 0.04, 0.16);
  plaqueBase.add(plaqueFace);
  vg.add(plaqueBase);

  parentGroup.add(vg);
  registerCollider(worldCx + lx, worldCz + lz, 8.2, 6.2, 14.5, GROUND_Y);
}

function createJRPlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#12151c';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#38e8ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.strokeStyle = '#e6c57a';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 484, 132);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Helvetica Neue", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('J&R Residence', 256, 62);

  ctx.fillStyle = '#9be8ff';
  ctx.font = '600 20px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('JACKY & RICKY · LAKEVILLE VILLA', 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSolidHardwoodTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8a5a36';
  ctx.fillRect(0, 0, 256, 256);

  const plankH = 32;
  const tones = ['#96623b', '#875632', '#9e6a42', '#7e4e2c', '#915e38'];
  for (let row = 0; row < 8; row++) {
    const shift = (row % 2) * 64;
    for (let col = -1; col <= 3; col++) {
      const idx = Math.abs(row * 5 + col * 3) % tones.length;
      ctx.fillStyle = tones[idx];
      ctx.fillRect(col * 128 + shift + 1, row * plankH + 1, 126, plankH - 2);
      // Subtle organic wood grain streaks
      ctx.fillStyle = 'rgba(55, 30, 14, 0.14)';
      ctx.fillRect(col * 128 + shift + 4, row * plankH + 8, 118, 2);
      ctx.fillRect(col * 128 + shift + 8, row * plankH + 19, 110, 2);
    }
    ctx.fillStyle = 'rgba(42, 24, 12, 0.45)';
    ctx.fillRect(0, row * plankH, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPoolMosaicTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#28b8ff');
  grad.addColorStop(0.5, '#1995eb');
  grad.addColorStop(1, '#3cd4ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 12) {
    for (let x = 0; x < 256; x += 12) {
      const shimmer = Math.abs(Math.sin(x * 13.7 + y * 29.3) * 43758) % 1;
      ctx.fillStyle = shimmer > 0.65 ? 'rgba(210, 250, 255, 0.42)' : 'rgba(12, 96, 175, 0.25)';
      ctx.fillRect(x + 1, y + 1, 10, 10);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKevinChuaPlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141518';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#d9b574';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = '#f8e6bd';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kevin & Chua', 256, 62);

  ctx.fillStyle = '#c8baa2';
  ctx.font = '600 20px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.fillText('翠湖天地 2 号 · RESIDENCE', 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTeakSlatsTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#361f12';
  ctx.fillRect(0, 0, 128, 256);
  for (let x = 0; x < 128; x += 8) {
    ctx.fillStyle = '#a86b42';
    ctx.fillRect(x + 1, 0, 5, 256);
    ctx.fillStyle = '#87512e';
    ctx.fillRect(x + 5, 0, 1.5, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRainWaterfallTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(225, 248, 255, 0.72)');
  grad.addColorStop(0.5, 'rgba(175, 232, 248, 0.45)');
  grad.addColorStop(1, 'rgba(220, 248, 255, 0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  // Shimmering vertical water droplets & rain-curtain streaks!
  for (let i = 0; i < 420; i++) {
    const x = (Math.abs(Math.sin(i * 19.3) * 43758) % 1) * 256;
    const y = (Math.abs(Math.cos(i * 31.7) * 24634) % 1) * 256;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.88)' : 'rgba(195,242,255,0.58)';
    ctx.fillRect(x, y, 2, 7 + (i % 6) * 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRuiDingPlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#131317';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#efe2c6';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = '#fff5df';
  ctx.font = 'italic bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Rui & Ding', 256, 60);

  ctx.fillStyle = '#d6c6a8';
  ctx.font = '600 19px "PingFang SC", Georgia, serif';
  ctx.fillText('CURVED SEQUENCE · 翠湖天地 3 号', 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRuiDingVilla(parentGroup, worldCx, worldCz, lx, lz) {
  const vg = new THREE.Group();
  vg.position.set(lx, 0, lz);

  // Museum-grade architectural materials matching the dreamy champagne-ivory night lighting of "Curved Sequence"!
  const sculptWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf6f2ea,
    emissive: 0x3a2e20,
    emissiveIntensity: 0.2,
    roughness: 0.34,
    metalness: 0.06,
    side: THREE.DoubleSide
  });
  const warmInteriorMat = new THREE.MeshStandardMaterial({
    color: 0xfff3de,
    emissive: 0xffd296,
    emissiveIntensity: 0.58,
    roughness: 0.42,
    side: THREE.DoubleSide
  });
  const warmSoffitMat = new THREE.MeshStandardMaterial({
    color: 0xf5e5cc,
    emissive: 0xffc77a,
    emissiveIntensity: 0.42,
    roughness: 0.45
  });
  const darkWalnutMat = new THREE.MeshStandardMaterial({ color: 0x3b2517, roughness: 0.62 });
  const darkBronzeMat = new THREE.MeshStandardMaterial({ color: 0x1a1918, roughness: 0.35, metalness: 0.72 });
  const coralChairMat = new THREE.MeshStandardMaterial({ color: 0xd96443, roughness: 0.65 });
  const warmLampMat = new THREE.MeshBasicMaterial({ color: 0xfff2cc });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0xd8eef8,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide
  });
  const waterMirrorMat = new THREE.MeshStandardMaterial({
    color: 0x8cdaf0,
    emissive: 0x26748f,
    emissiveIntensity: 0.55,
    roughness: 0.08,
    metalness: 0.55
  });
  const grazingConeMat = new THREE.MeshBasicMaterial({
    color: 0xffe4b3,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Helper: True Hollow Open-Front Architectural Cantilevered Gallery Frame (walls + floor + lit ceiling + black glass mullions!)
  function addHollowSkyBox(w, h, d, cxOff, cyOff, czOff, rotY = 0) {
    const bg = new THREE.Group();
    bg.position.set(cxOff, cyOff, czOff);
    bg.rotation.y = rotY;
    const t = 0.34;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), sculptWhiteMat);
    floor.position.y = -h * 0.5;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), sculptWhiteMat);
    roof.position.y = h * 0.5;
    const ceilGlow = new THREE.Mesh(new THREE.PlaneGeometry(w - t * 2, d - t * 2), warmInteriorMat);
    ceilGlow.rotation.x = Math.PI * 0.5;
    ceilGlow.position.y = h * 0.5 - t * 0.52;
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), sculptWhiteMat);
    wallL.position.x = -w * 0.5 + t * 0.5;
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), sculptWhiteMat);
    wallR.position.x = w * 0.5 - t * 0.5;
    const wallB = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), warmInteriorMat);
    wallB.position.z = -d * 0.5 + t * 0.5;
    // Recessed transparent glass + razor-thin dark bronze vertical mullions!
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - t * 2, h - t), clearGlassMat);
    glass.position.z = d * 0.5 - 0.55;
    bg.add(floor, roof, ceilGlow, wallL, wallR, wallB, glass);
    for (const mx of [-w * 0.22, w * 0.18]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, h - t, 0.08), darkBronzeMat);
      m.position.set(mx, 0, d * 0.5 - 0.55);
      bg.add(m);
    }
    vg.add(bg);
  }

  // Helper: Thick 3D Sculptural Flowing Architectural Ribbon Band with Warm Underside Cove Glow!
  function addThickRibbon(pts, ribbonH = 1.25, thick = 0.34) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const segs = 48;
    const outerPos = [];
    const innerPos = [];
    const topPos = [];
    const idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const len = Math.hypot(tan.x, tan.z) || 1;
      const nx = -tan.z / len;
      const nz = tan.x / len;
      const halfT = thick * 0.5;
      outerPos.push(p.x + nx * halfT, p.y, p.z + nz * halfT, p.x + nx * halfT, p.y + ribbonH, p.z + nz * halfT);
      innerPos.push(p.x - nx * halfT, p.y, p.z - nz * halfT, p.x - nx * halfT, p.y + ribbonH, p.z - nz * halfT);
      topPos.push(p.x - nx * halfT, p.y + ribbonH, p.z - nz * halfT, p.x + nx * halfT, p.y + ribbonH, p.z + nz * halfT);
      if (i < segs) {
        const b = i * 2;
        idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    for (const posArr of [outerPos, innerPos, topPos]) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(posArr, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      vg.add(new THREE.Mesh(geo, sculptWhiteMat));
    }
    const soffit = new THREE.Mesh(new THREE.TubeGeometry(curve, 44, thick * 0.48, 6, false), warmSoffitMat);
    vg.add(soffit);
  }

  // 1) ORGANIC CURVED WHITE PODIUM, STEPPED DARK-TIMBER AMPHITHEATER STAIRS, REFLECTING POND & GRAZING UPLIGHTS!
  const podium = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.8, 1.35, 36), sculptWhiteMat);
  podium.scale.set(1.12, 1, 0.72);
  podium.position.set(0.6, 0.68, 0.8);
  vg.add(podium);

  // Illuminated mirror reflecting pool wrapping the front-left & right edge of the curved podium
  const frontPond = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.2, 0.14, 36), waterMirrorMat);
  frontPond.scale.set(1.14, 1, 0.78);
  frontPond.position.set(0.6, 0.12, 1.5);
  vg.add(frontPond);

  // Multi-tiered flowing dark-walnut amphitheater steps (front center & foreground sweeping terrace!)
  for (let s = 0; s < 6; s++) {
    const stepC = new THREE.Mesh(new THREE.CylinderGeometry(3.2 + s * 0.48, 3.3 + s * 0.48, 0.2, 20, 1, false, -0.95, 1.9), darkWalnutMat);
    stepC.position.set(1.2, 1.28 - s * 0.2, 5.8 + s * 0.12);
    vg.add(stepC);
  }
  for (let s = 0; s < 5; s++) {
    const stepF = new THREE.Mesh(new THREE.BoxGeometry(6.8 + s * 1.1, 0.18, 0.58), darkWalnutMat);
    stepF.position.set(-1.2, 0.92 - s * 0.18, 8.6 + s * 0.52);
    vg.add(stepF);
  }

  // Sculptural 3-Tier Illuminated Marble Water Fountain (front-left) + Grazing Architectural Uplights along Curved Podium!
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.45, 20), sculptWhiteMat);
  fBase.position.set(-4.2, 0.52, 8.8);
  const fPool = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.12, 18), waterMirrorMat);
  fPool.position.set(-4.2, 0.76, 8.8);
  const fCol1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.4, 10), sculptWhiteMat);
  fCol1.position.set(-4.2, 1.45, 8.8);
  const fBowl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.22, 0.28, 16), sculptWhiteMat);
  fBowl1.position.set(-4.2, 1.72, 8.8);
  const fBowl2 = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.14, 0.22, 14), sculptWhiteMat);
  fBowl2.position.set(-4.2, 2.28, 8.8);
  const fMist = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 8), grazingConeMat);
  fMist.position.set(-4.2, 2.55, 8.8);
  vg.add(fBase, fPool, fCol1, fBowl1, fBowl2, fMist);

  // 5 Warm Architectural Wall-Grazing Uplight Cones washing up the right curved podium wall (exact detail in photo!)
  const coneGeo = new THREE.ConeGeometry(0.95, 2.4, 10, 1, true);
  for (let i = 0; i < 5; i++) {
    const gx = 4.6 + i * 1.45;
    const gz = 6.9 - i * 0.45;
    const cone = new THREE.Mesh(coneGeo, grazingConeMat);
    cone.position.set(gx, 1.65, gz);
    vg.add(cone);
  }
  // Sculptural Mushroom Architectural Lamps (podium edge & perched atop the floating white ribbons!)
  for (const [lxOff, lyOff, lzOff] of [[6.8, 1.38, 6.4], [11.6, 0.25, 7.6], [-8.4, 8.75, 4.9], [1.4, 8.75, 4.1]]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.65, 6), darkBronzeMat);
    stem.position.set(lxOff, lyOff + 0.32, lzOff);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 10), warmLampMat);
    shade.position.set(lxOff, lyOff + 0.72, lzOff);
    vg.add(stem, shade);
  }

  // 2) LEVEL 1 (y = 1.35 .. 5.2m): TRUE OPEN-FRONT GLASS GALLERY LIVING SPACE WITH VISIBLE 3D FURNITURE & SPIRAL STAIR!
  const l1Floor = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.16, 10.6), warmSoffitMat);
  l1Floor.position.set(0.4, 1.32, -0.4);
  const l1BackWall = new THREE.Mesh(new THREE.BoxGeometry(18.6, 4.0, 0.4), warmInteriorMat);
  l1BackWall.position.set(0.0, 3.35, -5.4);
  const l1LeftCurved = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 4.0, 18, 1, true, Math.PI * 0.5, Math.PI * 0.9), sculptWhiteMat);
  l1LeftCurved.position.set(-7.6, 3.35, 1.2);
  const l1RightSculptPier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.0, 2.8), sculptWhiteMat);
  l1RightSculptPier.position.set(10.0, 3.35, 2.6);
  vg.add(l1Floor, l1BackWall, l1LeftCurved, l1RightSculptPier);

  // Visible 1F Interior Gallery Details (exact match to photo!):
  // a) Floating Dark-Wood Interior Spiral Staircase (center-right background!)
  for (let st = 0; st < 12; st++) {
    const a = st * 0.42;
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.09, 0.42), darkWalnutMat);
    tread.position.set(3.4 + Math.cos(a) * 0.75, 1.65 + st * 0.29, -1.8 + Math.sin(a) * 0.75);
    tread.rotation.y = -a;
    vg.add(tread);
  }
  // b) Sculptural White Curved Bar / Sofa Island on Far Right + Warm Hanging Pendant Lamps!
  const rIsland = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.95, 1.45), sculptWhiteMat);
  rIsland.position.set(7.2, 1.85, 2.8);
  const rTable = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.78, 1.15), sculptWhiteMat);
  rTable.position.set(1.8, 1.75, 1.8);
  for (const px of [2.2, 7.2]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 4), darkBronzeMat);
    cord.position.set(px, 4.65, 2.4);
    const pend = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), warmLampMat);
    pend.position.set(px, 4.05, 2.4);
    vg.add(cord, pend);
  }
  // c) Left Coral Designer Armchair & Hanging Wire Birdcage Chair!
  const cChair = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.9), coralChairMat);
  cChair.position.set(-7.2, 1.75, 2.4);
  const cageChair = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3b3530, wireframe: true }));
  cageChair.position.set(-4.6, 2.65, 3.2);
  vg.add(rIsland, rTable, cChair, cageChair);

  // Iconic Vertical Dark-Walnut Timber Louver Colonnade (Left Curved Screen + Center-Front Louver Drum!)
  for (let i = 0; i < 8; i++) {
    const slatL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.4, 0.28), darkWalnutMat);
    slatL.position.set(-9.2 + i * 0.4, 4.1, 4.2 + Math.sin(i * 0.45) * 0.45);
    vg.add(slatL);
  }
  for (let i = 0; i < 9; i++) {
    const a = -0.7 + (i / 8) * 1.4;
    const slatC = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.9, 0.24), darkWalnutMat);
    slatC.position.set(-0.6 + Math.sin(a) * 1.65, 3.3, 3.4 + Math.cos(a) * 1.4);
    slatC.rotation.y = a;
    vg.add(slatC);
  }

  // Sweeping Razor-Thin Cantilevered White Roof Wing jutting far right with Warm Lit Soffit!
  const wingSlab = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.42, 10.2), sculptWhiteMat);
  wingSlab.position.set(2.8, 5.25, 1.2);
  const wingSoffit = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 9.6), warmSoffitMat);
  wingSoffit.rotation.x = Math.PI * 0.5;
  wingSoffit.position.set(2.8, 5.02, 1.2);
  const wingTipLip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 10.2), sculptWhiteMat);
  wingTipLip.position.set(12.25, 5.65, 1.2);
  vg.add(wingSlab, wingSoffit, wingTipLip);

  // 3) THE SIGNATURE FLOATING "CURVED SEQUENCE" THICK S-WAVE WHITE RIBBON, CIRCULAR DRUM & BLACK WIRE ART LATTICE!
  addThickRibbon(
    [
      new THREE.Vector3(-9.6, 7.25, 1.8),
      new THREE.Vector3(-8.5, 7.35, 5.2),
      new THREE.Vector3(-5.0, 7.2, 5.7),
      new THREE.Vector3(-3.4, 6.45, 3.9),
      new THREE.Vector3(-1.5, 6.35, 4.9),
      new THREE.Vector3(0.6, 6.75, 4.3)
    ],
    1.35,
    0.36
  );

  // Floating Circular White Balcony Drum perched center-front + Avant-Garde Black Wire Art Lattice beneath it!
  const haloDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 1.3, 28, 1, true), sculptWhiteMat);
  haloDrum.position.set(1.4, 7.95, 3.5);
  const haloSoffit = new THREE.Mesh(new THREE.CylinderGeometry(2.52, 2.52, 0.24, 24), warmSoffitMat);
  haloSoffit.position.set(1.4, 7.34, 3.5);
  vg.add(haloDrum, haloSoffit);
  // Avant-garde geometric diagonal wire-sculpture struts supporting the floating center drum (exact detail in photo!)
  for (const [ax, az, bx, bz] of [[0.4, 3.2, 2.2, 2.8], [2.4, 3.4, 0.8, 3.8], [1.2, 2.8, 2.6, 3.6], [0.2, 3.6, 1.6, 3.0]]) {
    const len = Math.hypot(bx - ax, 2.1, bz - az);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 4), darkBronzeMat);
    strut.position.set((ax + bx) * 0.5, 6.25, (az + bz) * 0.5);
    strut.rotation.z = (bx - ax) * 0.35;
    strut.rotation.x = (bz - az) * 0.35;
    vg.add(strut);
  }

  // 4) SOARING DECONSTRUCTIVIST SCULPTURAL TOWERS & TRUE HOLLOW CANTILEVERED GLASS SKY-BOXES!
  // a) Mid-Left Curved White Cylinder Pavilion (open front showing warm lit curved interior!)
  const midLeftShell = new THREE.Mesh(
    new THREE.CylinderGeometry(3.3, 3.3, 5.4, 26, 1, true, Math.PI * 0.35, Math.PI * 1.45),
    sculptWhiteMat
  );
  midLeftShell.position.set(-5.8, 11.4, 0.2);
  const midLeftFloor = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.15, 0.24, 22), warmSoffitMat);
  midLeftFloor.position.set(-5.8, 8.8, 0.2);
  vg.add(midLeftShell, midLeftFloor);

  // b) TALLEST CENTER-LEFT SOARING CURVED ATRIUM TOWER (hollow open vertical slot + 4-tier Golden Spiral Chandelier!)
  const spireLeft = new THREE.Mesh(new THREE.BoxGeometry(2.4, 15.8, 5.2), sculptWhiteMat);
  spireLeft.position.set(-2.9, 14.8, -1.0);
  const spireTopFin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 4.8, 2.0), sculptWhiteMat);
  spireTopFin.position.set(-2.9, 22.0, -1.6);
  // Open-front soaring central curved atrium framing the golden chandelier!
  addHollowSkyBox(4.4, 10.6, 4.8, 0.2, 13.8, -0.2, 0);
  for (let c = 0; c < 4; c++) {
    const chRing = new THREE.Mesh(new THREE.TorusGeometry(0.88 - c * 0.16, 0.055, 6, 18), warmLampMat);
    chRing.rotation.x = Math.PI * 0.5;
    chRing.position.set(0.2, 16.8 - c * 0.58, 1.2);
    vg.add(chRing);
  }
  vg.add(spireLeft, spireTopFin);

  // c) Two Dramatic TRUE HOLLOW Cantilevered White Glass Sky-Boxes jutting to the Right!
  addHollowSkyBox(5.6, 4.2, 4.8, 3.8, 11.4, 0.0, -0.24);
  addHollowSkyBox(5.8, 3.6, 4.8, 7.2, 7.6, 1.2, -0.14);

  // 5) ILLUMINATED "Rui & Ding · Curved Sequence" ESTATE MONUMENT PLAQUE!
  const rdPlaque = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 0.26), darkBronzeMat);
  rdPlaque.position.set(9.2, 0.85, 9.8);
  rdPlaque.rotation.y = -0.22;
  const rdFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.0),
    new THREE.MeshBasicMaterial({ map: createRuiDingPlaqueTexture() })
  );
  rdFace.position.set(0, 0.03, 0.15);
  rdPlaque.add(rdFace);
  vg.add(rdPlaque);

  parentGroup.add(vg);
  registerCollider(worldCx + lx, worldCz + lz, 10.2, 6.4, 23.0, GROUND_Y);
}

function buildKevinChuaVilla(parentGroup, worldCx, worldCz, lx, lz) {
  const vg = new THREE.Group();
  vg.position.set(lx, 0, lz);

  const whiteSlabMat = new THREE.MeshStandardMaterial({ color: 0xf1f0ec, roughness: 0.44, metalness: 0.06 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x3b3f47, roughness: 0.68 });
  const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.4, metalness: 0.6 });
  const teakSlatMat = new THREE.MeshStandardMaterial({ map: createTeakSlatsTexture(), roughness: 0.62 });
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.92 });
  const smokedGlassMat = new THREE.MeshStandardMaterial({
    color: 0x98aebc,
    roughness: 0.1,
    metalness: 0.3,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide
  });
  const ledWhiteMat = new THREE.MeshBasicMaterial({ color: 0xfff8eb });
  const warmDownlightMat = new THREE.MeshBasicMaterial({ color: 0xffe0a3 });
  const poolBasinMat = new THREE.MeshStandardMaterial({
    color: 0x38b6d4,
    emissive: 0x1a7c99,
    emissiveIntensity: 0.65,
    roughness: 0.15
  });
  const waterfallTex = createRainWaterfallTexture();
  const waterfallMat = new THREE.MeshBasicMaterial({
    map: waterfallTex,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const cypressMat = new THREE.MeshStandardMaterial({ color: 0x356b34, roughness: 0.85 });
  const vineMat = new THREE.MeshStandardMaterial({ color: 0x26592b, roughness: 0.88 });
  const roomArtMat = new THREE.MeshStandardMaterial({
    map: createWarmInteriorRoomTexture(true),
    emissiveMap: createWarmInteriorRoomTexture(true),
    emissive: new THREE.Color(0xffdfa6),
    emissiveIntensity: 0.72,
    roughness: 0.2
  });
  const roomWarmMat = new THREE.MeshStandardMaterial({
    map: createWarmInteriorRoomTexture(false),
    emissiveMap: createWarmInteriorRoomTexture(false),
    emissive: new THREE.Color(0xffdfa6),
    emissiveIntensity: 0.68,
    roughness: 0.2
  });

  // 1) FOREGROUND ZEN ENTRY GARDEN: WHITE PEBBLE PATH + FLOATING SLATE PLANKS + LED TERRACE STEPS + POOL!
  const terraceBase = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.42, 13.5), darkSlateMat);
  terraceBase.position.set(0, 0.22, 0.8);
  terraceBase.receiveShadow = true;
  vg.add(terraceBase);

  // Left White-Pebble Zen Gravel Strip + Right 4 Floating Dark-Slate Stepping Planks
  const pebbleStrip = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 6.2), pebbleMat);
  pebbleStrip.position.set(-2.6, 0.14, 10.6);
  vg.add(pebbleStrip);
  for (let i = 0; i < 4; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 0.82), darkSlateMat);
    plank.position.set(4.6, 0.18, 8.6 + i * 1.25);
    vg.add(plank);
  }
  // 2 Floating Wide Granite Steps with Crisp White LED Underglow (exact match to bottom-right of photo!)
  for (let s = 0; s < 2; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.18, 0.88), darkSlateMat);
    step.position.set(4.0, 0.26 + s * 0.18, 7.6 - s * 0.75);
    const sLed = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.04, 0.06), ledWhiteMat);
    sLed.position.set(4.0, 0.19 + s * 0.18, 8.05 - s * 0.75);
    vg.add(step, sLed);
  }

  // Left Raised Stone Plunge Pool + SHIMMERING RAIN-CURTAIN WATERFALL WALL!
  const basinRim = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.68, 5.2), darkSlateMat);
  basinRim.position.set(-8.6, 0.46, 5.6);
  const basinWater = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.6), poolBasinMat);
  basinWater.rotation.x = -Math.PI * 0.5;
  basinWater.position.set(-8.6, 0.82, 5.6);
  const waterfallCurtain = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.75), waterfallMat);
  waterfallCurtain.position.set(-7.6, 2.45, 3.4);
  vg.add(basinRim, basinWater, waterfallCurtain);

  // 2) LEVEL 1 (y = 0.4 .. 4.3m): TEAK SLAT WALL + GALLERY GLASS LIVING ROOM + PATIO LOUNGE + CANTILEVERED SLAB!
  const l1Core = new THREE.Mesh(new THREE.BoxGeometry(16.8, 3.9, 9.6), whiteSlabMat);
  l1Core.position.set(0.6, 2.38, -1.6);
  const l1TeakL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.85, 0.28), teakSlatMat);
  l1TeakL.position.set(-3.8, 2.38, 3.25);
  const l1TeakR = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.85, 0.28), teakSlatMat);
  l1TeakR.position.set(7.4, 2.38, 3.25);
  const l1Glass = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.65), roomArtMat);
  l1Glass.position.set(1.9, 2.38, 3.26);
  for (const mx of [-1.8, 1.4, 5.6]) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.7, 0.12), darkFrameMat);
    mull.position.set(mx, 2.38, 3.28);
    vg.add(mull);
  }
  // Outdoor Timber-and-Cream Patio Lounge Sofa Set on Left-Center Apron (matching photo!)
  const sofaCream = new THREE.MeshStandardMaterial({ color: 0xeee8df, roughness: 0.8 });
  const pSofa = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.65, 0.9), sofaCream);
  pSofa.position.set(-2.6, 0.78, 4.9);
  const pChairL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.9), sofaCream);
  pChairL.position.set(-4.7, 0.78, 5.4);
  pChairL.rotation.y = 0.45;
  const pChairR = pChairL.clone();
  pChairR.position.set(-0.5, 0.78, 5.4);
  pChairR.rotation.y = -0.45;
  const pTable = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 0.9), teakSlatMat);
  pTable.position.set(-2.6, 0.6, 5.85);
  vg.add(l1Core, l1TeakL, l1TeakR, l1Glass, pSofa, pChairL, pChairR, pTable);

  // Massive Cantilevered 2F White Concrete Slab (22.6m wide!) + Continuous Edge-to-Edge Linear White LED Strip!
  const slab2 = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.68, 12.6), whiteSlabMat);
  slab2.position.set(0, 4.55, 0.4);
  const slab2Led = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.08, 0.12), ledWhiteMat);
  slab2Led.position.set(0, 4.19, 6.45);
  const rail2 = new THREE.Mesh(new THREE.BoxGeometry(22.4, 1.05, 0.08), smokedGlassMat);
  rail2.position.set(0, 5.42, 6.62);
  vg.add(slab2, slab2Led, rail2);

  // Cascading Hanging Ivy Vines draping gracefully down the right edge of 2F balcony!
  for (let v = 0; v < 7; v++) {
    const vLen = 1.4 + (v % 3) * 0.65;
    const vine = new THREE.Mesh(new THREE.ConeGeometry(0.32, vLen, 5), vineMat);
    vine.rotation.x = Math.PI;
    vine.position.set(6.2 + v * 0.68, 4.7 - vLen * 0.4, 6.72);
    vg.add(vine);
  }

  // 3) LEVEL 2 (y = 4.9 .. 8.6m): FLOATING CANTILEVERED SLAB + TEAK SLAT PILLARS + CONICAL CYPRESS TREE!
  const l2Core = new THREE.Mesh(new THREE.BoxGeometry(14.8, 3.6, 9.2), whiteSlabMat);
  l2Core.position.set(0.2, 6.7, -1.6);
  const l2Glass = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.3), roomWarmMat);
  l2Glass.position.set(0.4, 6.65, 3.05);
  for (const sx of [-3.6, 4.4]) {
    const tCol = new THREE.Mesh(new THREE.BoxGeometry(1.25, 3.55, 0.35), teakSlatMat);
    tCol.position.set(sx, 6.68, 3.05);
    const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.16), warmDownlightMat);
    sconce.position.set(sx, 6.7, 3.28);
    vg.add(tCol, sconce);
  }
  // Tall Sculpted Conical Cypress Tree rising on Left 2F Terrace!
  const cyp1 = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.6, 9), cypressMat);
  cyp1.position.set(-5.6, 7.2, 3.4);
  vg.add(l2Core, l2Glass, cyp1);

  // Second Dramatic Cantilevered White Slab (20.4m wide!) with Recessed Perimeter LED Cove Strip!
  const slab3 = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.68, 11.8), whiteSlabMat);
  slab3.position.set(0.2, 8.85, 0.0);
  const slab3Led = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.07, 0.1), ledWhiteMat);
  slab3Led.position.set(0.2, 8.48, 5.6);
  const rail3 = new THREE.Mesh(new THREE.BoxGeometry(19.8, 1.02, 0.08), smokedGlassMat);
  rail3.position.set(0.2, 9.7, 5.82);
  vg.add(slab3, slab3Led, rail3);

  // 4) LEVEL 3 (y = 9.2 .. 12.6m): WARM TEAK-SLATTED CEILING + CENTER HANGING VINES + RIGHT CYPRESS TREE!
  const l3Core = new THREE.Mesh(new THREE.BoxGeometry(13.0, 3.4, 8.4), whiteSlabMat);
  l3Core.position.set(0, 10.9, -1.8);
  const l3Glass = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 3.1), roomWarmMat);
  l3Glass.position.set(0, 10.85, 2.45);
  const l3TeakCenter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.3, 0.3), teakSlatMat);
  l3TeakCenter.position.set(0.4, 10.9, 2.52);
  // Warm Teak-Slatted Underside Ceiling + Glowing Recessed Downlights!
  const l3Soffit = new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.14, 10.4), teakSlatMat);
  l3Soffit.position.set(0, 12.55, -0.4);
  const slab4 = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.72, 10.8), whiteSlabMat);
  slab4.position.set(0, 12.95, -0.4);
  // Tall Sculpted Conical Cypress Tree on Right 3F Terrace (signature silhouette on right of photo!)
  const cyp2 = new THREE.Mesh(new THREE.ConeGeometry(1.25, 5.2, 9), cypressMat);
  cyp2.position.set(6.4, 11.8, 2.8);
  vg.add(l3Core, l3Glass, l3TeakCenter, l3Soffit, slab4, cyp2);

  // Center Cascading Hanging Ivy Vines draping from the 4F center parapet!
  for (let v = 0; v < 6; v++) {
    const vLen = 1.6 + (v % 3) * 0.55;
    const vine = new THREE.Mesh(new THREE.ConeGeometry(0.32, vLen, 5), vineMat);
    vine.rotation.x = Math.PI;
    vine.position.set(-1.6 + v * 0.64, 13.6 - vLen * 0.45, 5.05);
    vg.add(vine);
  }

  // 5) LEVEL 4 PENTHOUSE (y = 13.3 .. 16.4m): ASYMMETRIC LEFT WHITE FRAME GLASS SKY-BOX + RIGHT PARASOL TERRACE!
  const l4FrameOuter = new THREE.Mesh(new THREE.BoxGeometry(8.4, 3.2, 7.6), whiteSlabMat);
  l4FrameOuter.position.set(-3.4, 14.9, -1.6);
  const l4Glass = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.5), roomWarmMat);
  l4Glass.position.set(-3.4, 14.85, 2.25);
  const l4RailR = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.0, 0.08), smokedGlassMat);
  l4RailR.position.set(4.2, 13.8, 4.9);
  // Tilted Cream Rooftop Patio Parasol on Right Penthouse Terrace (matching top-right of photo!)
  const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.6, 6), darkFrameMat);
  pPole.position.set(4.8, 14.6, 1.4);
  pPole.rotation.z = -0.22;
  const pUmbrella = new THREE.Mesh(new THREE.ConeGeometry(1.85, 0.48, 8), pebbleMat);
  pUmbrella.position.set(5.1, 15.85, 1.4);
  pUmbrella.rotation.z = -0.22;
  vg.add(l4FrameOuter, l4Glass, l4RailR, pPole, pUmbrella);

  // 6) ILLUMINATED "Kevin & Chua" ESTATE MONUMENT PLAQUE!
  const kcPlaque = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 0.26), darkFrameMat);
  kcPlaque.position.set(9.2, 0.8, 10.6);
  kcPlaque.rotation.y = -0.18;
  const kcFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.0),
    new THREE.MeshBasicMaterial({ map: createKevinChuaPlaqueTexture() })
  );
  kcFace.position.set(0, 0.03, 0.15);
  kcPlaque.add(kcFace);
  vg.add(kcPlaque);

  parentGroup.add(vg);
  registerCollider(worldCx + lx, worldCz + lz, 9.6, 6.2, 16.8, GROUND_Y);
}

function buildJRResidence(parentGroup, worldCx, worldCz, lx, lz, faceYaw = Math.PI) {
  const sXZ = JR_RESIDENCE.scaleXZ;
  const sY = JR_RESIDENCE.scaleY;
  const vg = new THREE.Group();
  vg.position.set(lx, 0, lz);
  vg.rotation.y = faceYaw;
  vg.scale.set(sXZ, sY, sXZ);

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f9, roughness: 0.36, metalness: 0.08 });
  const greyStoneMat = new THREE.MeshStandardMaterial({ color: 0xc2c8d0, roughness: 0.62 });
  const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.38, metalness: 0.65 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x6b472e, roughness: 0.72 });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: 0xc8ecff,
    roughness: 0.08,
    metalness: 0.25,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide
  });
  const warmLedMat = new THREE.MeshBasicMaterial({ color: 0xfff0cc });
  const poolGlowMat = new THREE.MeshBasicMaterial({ color: 0xb8f6ff });
  const poolWaterMat = new THREE.MeshStandardMaterial({
    map: createPoolMosaicTexture(),
    emissiveMap: createPoolMosaicTexture(),
    emissive: new THREE.Color(0x4ad8ff),
    emissiveIntensity: 0.72,
    roughness: 0.1,
    metalness: 0.28
  });
  const roomTex = createWarmInteriorRoomTexture(false);
  const warmGlassMat = new THREE.MeshStandardMaterial({
    map: roomTex,
    emissiveMap: roomTex,
    emissive: new THREE.Color(0xffdda2),
    emissiveIntensity: 0.78,
    roughness: 0.18
  });
  const bushMat = new THREE.MeshStandardMaterial({ color: 0x2a6635, roughness: 0.85 });

  // 1) FRONT RESORT POOL PLAZA, SPARKLING MOSAIC POOL & RIGHT-SIDE TEAK SUN-LOUNGER DECK!
  const patioDeck = new THREE.Mesh(new THREE.BoxGeometry(23.0, 0.16, 23.0), greyStoneMat);
  patioDeck.position.set(0, 0.12, 3.8);
  patioDeck.receiveShadow = true;
  vg.add(patioDeck);

  // Sparkling Blue Mosaic Front Swimming Pool (10.5m x 6.0m) + 6 Underwater Edge Lights!
  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.22, 6.6), whiteMat);
  poolRim.position.set(-2.4, 0.16, 11.4);
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 6.0), poolWaterMat);
  poolWater.rotation.x = -Math.PI * 0.5;
  poolWater.position.set(-2.4, 0.29, 11.4);
  vg.add(poolRim, poolWater);
  for (let i = 0; i < 6; i++) {
    const uLight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.2), poolGlowMat);
    uLight.position.set(-6.6 + i * 1.68, 0.3, 8.55);
    vg.add(uLight);
  }

  // Left Poolside White Loungers + 2 Crisp White Resort Parasols (matching bottom-left of photo!)
  for (let i = 0; i < 3; i++) {
    const lxOff = -9.4 + i * 1.45;
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.28, 1.9), whiteMat);
    chair.position.set(lxOff, 0.34, 9.6 - i * 0.55);
    chair.rotation.y = 0.55;
    vg.add(chair);
    if (i < 2) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.35, 6), whiteMat);
      pole.position.set(lxOff + 0.5, 1.35, 9.2 - i * 0.55);
      const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.45, 8), whiteMat);
      canopy.position.set(lxOff + 0.5, 2.52, 9.2 - i * 0.55);
      vg.add(pole, canopy);
    }
  }

  // Right-Side Warm Teak Timber Sun Deck + 4 Curved White Chaise Loungers!
  const teakDeck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 16.0), teakMat);
  teakDeck.position.set(8.2, 0.16, 6.5);
  vg.add(teakDeck);
  for (let i = 0; i < 4; i++) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.28, 0.78), whiteMat);
    ch.position.set(8.0, 0.38, 9.8 - i * 1.6);
    ch.rotation.y = -0.35;
    vg.add(ch);
  }

  // Elevated Villa Base Plinth + Twin Front Granite Entry Staircases
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.95, 13.0), whiteMat);
  plinth.position.set(-0.2, 0.65, -0.6);
  vg.add(plinth);
  for (const sx of [-4.6, 4.6]) {
    for (let s = 0; s < 4; s++) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.45), greyStoneMat);
      st.position.set(sx, 0.28 + s * 0.22, 7.1 - s * 0.36);
      vg.add(st);
    }
  }

  // 2) 1F & 2F WALK-IN HOLLOW SHELL: SOLID HARDWOOD 1F FLOOR + PURE WHITE PAINTED CEILING + FURNISHED INTERIORS!
  const floorMarbleMat = new THREE.MeshStandardMaterial({ color: 0xe8e2d8, roughness: 0.32, metalness: 0.08 });
  const hardwoodFloorMat = new THREE.MeshStandardMaterial({
    map: createSolidHardwoodTexture(),
    roughness: 0.38,
    metalness: 0.06
  });
  const pureWhiteCeilingMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf4f4f0,
    emissiveIntensity: 0.18,
    roughness: 0.48,
    side: THREE.DoubleSide
  });
  const sofaCreamMat = new THREE.MeshStandardMaterial({ color: 0xf2ece3, roughness: 0.78 });
  const accentGoldMat = new THREE.MeshStandardMaterial({ color: 0xdfb96a, roughness: 0.3, metalness: 0.85 });

  // 1F Full Solid Hardwood Floor (y = 1.12m) + Pure White Painted 1F Ceiling (under 2F slab & double-height atrium!)
  const f1Floor = new THREE.Mesh(new THREE.BoxGeometry(15.8, 0.16, 11.8), hardwoodFloorMat);
  f1Floor.position.set(-0.6, 1.04, -1.2);
  const f2Floor = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.24, 11.4), floorMarbleMat);
  f2Floor.position.set(-3.2, 4.74, -1.2);
  const f2Bridge = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 5.2), floorMarbleMat);
  f2Bridge.position.set(4.2, 4.74, -4.0);
  // Crisp pure-white painted ceiling soffits under 2F slab & soaring double-height atrium roof!
  const f1CeilMain = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 11.4), pureWhiteCeilingMat);
  f1CeilMain.rotation.x = Math.PI * 0.5;
  f1CeilMain.position.set(-3.2, 4.61, -1.2);
  const f1CeilBridge = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.2), pureWhiteCeilingMat);
  f1CeilBridge.rotation.x = Math.PI * 0.5;
  f1CeilBridge.position.set(4.2, 4.61, -4.0);
  const f1AtriumCeil = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 12.0), pureWhiteCeilingMat);
  f1AtriumCeil.rotation.x = Math.PI * 0.5;
  f1AtriumCeil.position.set(-0.6, 8.12, -1.2);
  vg.add(f1Floor, f2Floor, f2Bridge, f1CeilMain, f1CeilBridge, f1AtriumCeil);

  // Hollow Perimeter Exterior Walls (Back, Left, Right — Front Entry Doorway at local x=-4.8, z=+4.5 is 100% OPEN!)
  const backW = new THREE.Mesh(new THREE.BoxGeometry(16.2, 7.4, 0.35), whiteMat);
  backW.position.set(-0.6, 4.8, -7.0);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7.4, 11.8), whiteMat);
  leftW.position.set(-8.6, 4.8, -1.2);
  const rightBackW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7.4, 6.2), whiteMat);
  rightBackW.position.set(7.4, 4.8, -4.0);
  const frontRightPier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.4, 0.4), whiteMat);
  frontRightPier.position.set(3.4, 4.8, 4.55);
  const frontLeftPier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.4, 0.4), whiteMat);
  frontLeftPier.position.set(-7.5, 4.8, 4.55);
  vg.add(backW, leftW, rightBackW, frontRightPier, frontLeftPier);

  // Translucent Double-Height Center Glass Curtain-Wall Atrium (see right into the furnished 1F living hall!)
  const atriumGlassMat = new THREE.MeshStandardMaterial({
    color: 0xdff4ff,
    roughness: 0.08,
    metalness: 0.2,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide
  });
  const atriumGlass = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 6.9), atriumGlassMat);
  atriumGlass.position.set(0.2, 4.75, 4.55);
  vg.add(atriumGlass);
  for (const mx of [-2.7, -0.8, 1.1, 3.1]) {
    const vMull = new THREE.Mesh(new THREE.BoxGeometry(0.14, 7.0, 0.14), darkFrameMat);
    vMull.position.set(mx, 4.75, 4.58);
    vg.add(vMull);
  }
  for (const my of [3.2, 5.2, 7.2]) {
    const hMull = new THREE.Mesh(new THREE.BoxGeometry(5.9, 0.12, 0.14), darkFrameMat);
    hMull.position.set(0.2, my, 4.58);
    vg.add(hMull);
  }

  // Open Walk-In Entry Portico Canopy (local x=-4.8, z=+4.55 — completely open doorway to walk straight inside!)
  const entryCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.38, 1.8), whiteMat);
  entryCanopy.position.set(-4.8, 4.45, 5.2);
  const l2StudioGlass = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.9), atriumGlassMat);
  l2StudioGlass.position.set(-4.8, 6.45, 4.55);
  const l2StudioFrame = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 0.22), darkFrameMat);
  l2StudioFrame.position.set(-4.8, 7.9, 4.52);
  vg.add(entryCanopy, l2StudioGlass, l2StudioFrame);

  // ── 1F LUXURY LIVING HALL FURNITURE (Designer Sectional Sofa, Marble Table, Glowing TV Wall & Island Kitchen!) ──
  const rug1 = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.04, 4.2), new THREE.MeshStandardMaterial({ color: 0xc9bfb0, roughness: 0.95 }));
  rug1.position.set(0.6, 1.14, 0.6);
  const sofa1A = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 1.1), sofaCreamMat);
  sofa1A.position.set(0.6, 1.5, -0.9);
  const sofa1B = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 2.6), sofaCreamMat);
  sofa1B.position.set(2.15, 1.5, 0.4);
  const table1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.42, 1.1), darkFrameMat);
  table1.position.set(0.3, 1.35, 0.8);
  const tvWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.6, 0.25), darkFrameMat);
  tvWall.position.set(0.6, 2.55, -6.6);
  const tvGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.9), new THREE.MeshBasicMaterial({ color: 0xffd59e }));
  tvGlow.position.set(0.6, 2.65, -6.45);
  // Open Show Kitchen Island Bar (left-rear of 1F)
  const island = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.96, 1.15), darkFrameMat);
  island.position.set(-3.2, 1.6, -4.6);
  const islandTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.08, 1.25), whiteMat);
  islandTop.position.set(-3.2, 2.1, -4.6);
  vg.add(rug1, sofa1A, sofa1B, table1, tvWall, tvGlow, island, islandTop);

  // ── 2F MASTER BEDROOM SUITE FURNITURE (King Bed, Warm Headboard, Nightstands & Designer Rug!) ──
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 2.8), sofaCreamMat);
  bedBase.position.set(-1.6, 5.14, -4.2);
  const bedHead = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.45, 0.25), teakMat);
  bedHead.position.set(-1.6, 5.65, -5.6);
  const bedQuilt = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 2.1), whiteMat);
  bedQuilt.position.set(-1.6, 5.48, -3.9);
  for (const sx of [-1.65, 1.65]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), warmLedMat);
    lamp.position.set(-1.6 + sx, 5.55, -5.3);
    vg.add(lamp);
  }
  vg.add(bedBase, bedHead, bedQuilt);

  // ── PANORAMIC GLASS HOME ELEVATOR SHAFT (1F -> 2F -> 3F Sky Forest -> 4F Penthouse -> 5F Rooftop!) ──
  const elevX = -6.2;
  const elevZ = -4.2;
  const shaftFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 15.6, 2.6),
    new THREE.MeshStandardMaterial({
      color: 0xd0f0ff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.1,
      side: THREE.DoubleSide
    })
  );
  shaftFrame.position.set(elevX, 8.9, elevZ);
  for (const cxOff of [-1.3, 1.3]) {
    for (const czOff of [-1.3, 1.3]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 15.8, 6), accentGoldMat);
      rail.position.set(elevX + cxOff, 8.9, elevZ + czOff);
      vg.add(rail);
    }
  }
  const jrElevCab = new THREE.Group();
  jrElevCab.position.set(elevX, JR_RESIDENCE.levels[0].y / sY, elevZ);
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 2.35), darkFrameMat);
  const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 2.35), accentGoldMat);
  cabCeil.position.y = 2.65;
  const cabLight = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 1.8), warmLedMat);
  cabLight.position.y = 2.55;
  jrElevCab.add(cabFloor, cabCeil, cabLight);
  vg.add(shaftFrame, jrElevCab);

  // 3) THE SIGNATURE SWEEPING SEMICIRCULAR CURVED CORNER BALCONIES (Right Wing: 2F, Forest Floor, 3F & Rooftop!)
  const curveCx = 5.4;
  const curveCz = 2.6;
  const curveR = 3.85;
  for (const [by, hasGlassRoom] of [[4.65, false], [8.35, false], [12.15, true], [15.75, false]]) {
    // Sweeping rounded-corner white slab projecting around the right front corner!
    const arcSlab = new THREE.Mesh(
      new THREE.CylinderGeometry(curveR, curveR, 0.42, 24, 1, false, -Math.PI * 0.15, Math.PI * 1.15),
      whiteMat
    );
    arcSlab.position.set(curveCx, by, curveCz);
    const arcLed = new THREE.Mesh(
      new THREE.TorusGeometry(curveR + 0.04, 0.05, 6, 28, Math.PI * 1.15),
      warmLedMat
    );
    arcLed.rotation.x = Math.PI * 0.5;
    arcLed.rotation.z = -Math.PI * 0.65;
    arcLed.position.set(curveCx, by - 0.18, curveCz);
    const arcRail = new THREE.Mesh(
      new THREE.CylinderGeometry(curveR - 0.1, curveR - 0.1, 1.02, 24, 1, true, -Math.PI * 0.15, Math.PI * 1.15),
      glassRailMat
    );
    arcRail.position.set(curveCx, by + 0.72, curveCz);
    vg.add(arcSlab, arcLed, arcRail);

    // Outdoor lounge table on curved balconies (skip Forest Floor which gets lush trees!)
    if (by !== 8.35) {
      const bTable = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.55, 0.52, 12), darkFrameMat);
      bTable.position.set(curveCx + 0.6, by + 0.46, curveCz + 0.8);
      vg.add(bTable);
    }

    // 3F Curved Panoramic Circular Glass Sky-Suite right behind the 3F curved balcony!
    if (hasGlassRoom) {
      const glassCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(curveR - 1.15, curveR - 1.15, 3.3, 22, 1, true, -Math.PI * 0.15, Math.PI * 1.15),
        warmGlassMat
      );
      glassCyl.position.set(curveCx, by + 1.85, curveCz);
      vg.add(glassCyl);
    }
  }

  // Slender Cylindrical White Support Columns rising smoothly through 2F + Sky Forest Floor + 3F!
  for (const ang of [0.1, 0.85, 1.55]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 11.4, 10), whiteMat);
    col.position.set(curveCx + Math.cos(ang) * (curveR - 0.35), 6.6, curveCz + Math.sin(ang) * (curveR - 0.35));
    vg.add(col);
  }

  // 3B) NEW MIDDLE "SKY FOREST FLOOR" (空中森林层: y = 8.35 .. 12.15m — Trees, Flowers, Hanging Vines & Glass Conservatory!)
  {
    const fY = 8.35;
    const forestSlab = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.44, 13.8), whiteMat);
    forestSlab.position.set(-0.6, fY, -0.6);
    const forestGrass = new THREE.Mesh(
      new THREE.BoxGeometry(18.6, 0.12, 13.2),
      new THREE.MeshStandardMaterial({ color: 0x2a6933, roughness: 0.92 })
    );
    forestGrass.position.set(-0.6, fY + 0.26, -0.6);
    // Warm timber garden walkway winding across the sky forest floor
    const forestPath = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.08, 2.2), teakMat);
    forestPath.position.set(-0.6, fY + 0.33, 2.2);
    // Recessed transparent glass botanical conservatory core in the center-back
    const conservCore = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.4, 6.2), warmGlassMat);
    conservCore.position.set(-1.0, fY + 1.95, -2.4);
    const forestFrontRail = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.0, 0.08), glassRailMat);
    forestFrontRail.position.set(-3.2, fY + 0.72, 6.2);
    vg.add(forestSlab, forestGrass, forestPath, conservCore, forestFrontRail);

    // Corner slender white columns supporting the upper 3F floor above the open Sky Forest!
    for (const [cxOff, czOff] of [[-9.4, 5.8], [-9.4, -6.8], [8.2, -6.8], [-3.2, 5.8]]) {
      const fCol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.8, 8), whiteMat);
      fCol.position.set(cxOff, fY + 1.9, czOff);
      vg.add(fCol);
    }

    // 10 Lush Multi-Species Sky-Forest Trees (Emerald Olives, Red Maples, Golden Ginkgos, Pink Blossoms!)
    const fTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4432, roughness: 0.9 });
    const fCanopyMats = [
      new THREE.MeshStandardMaterial({ color: 0x267336, roughness: 0.82 }), // Deep Forest Emerald
      new THREE.MeshStandardMaterial({ color: 0xff7eb3, emissive: 0x4a1228, emissiveIntensity: 0.25, roughness: 0.72 }), // Pink Magnolia Blossom
      new THREE.MeshStandardMaterial({ color: 0xe6a832, roughness: 0.8 }),  // Golden Ginkgo
      new THREE.MeshStandardMaterial({ color: 0xd64545, roughness: 0.82 }), // Japanese Red Maple
      new THREE.MeshStandardMaterial({ color: 0x3b8c47, roughness: 0.82 })  // Fresh Olive Green
    ];
    const forestTrees = [
      [-8.0, 4.4, 2.5, 0], [-5.4, 4.6, 2.9, 1], [-1.6, 4.7, 2.6, 4], [2.2, 4.4, 2.8, 2],
      [6.2, 3.8, 2.7, 0],  [7.4, 1.2, 2.5, 1],  [-8.2, -1.2, 2.8, 3], [6.6, -3.4, 2.9, 4],
      [-7.6, -5.4, 2.7, 2], [2.8, -5.6, 2.6, 3]
    ];
    for (const [tx, tz, th, cIdx] of forestTrees) {
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, th * 0.65, 6), fTrunkMat);
      tr.position.set(tx, fY + 0.3 + th * 0.32, tz);
      const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05 + (cIdx % 3) * 0.16, 1), fCanopyMats[cIdx]);
      cr.scale.set(1.15, 0.85, 1.15);
      cr.position.set(tx, fY + 0.3 + th * 0.78, tz);
      vg.add(tr, cr);
    }

    // 26 Vibrant Seasonal Flowers, Tropical Ferns & Warm Botanical Uplights across the Forest Floor!
    const flowerCols = [0xff5ca8, 0xfff0f5, 0xffd166, 0xc084fc, 0xff7b54, 0x34d399];
    for (let i = 0; i < 26; i++) {
      const fx = -8.6 + (i % 9) * 2.1 + ((i * 7) % 3) * 0.25;
      const fz = i < 9 ? 5.2 : i < 18 ? 3.4 : -4.8;
      const fl = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.08, 0),
        new THREE.MeshStandardMaterial({
          color: flowerCols[i % flowerCols.length],
          emissive: flowerCols[i % flowerCols.length],
          emissiveIntensity: 0.28,
          roughness: 0.65
        })
      );
      fl.position.set(fx, fY + 0.56, fz);
      vg.add(fl);
    }

    // Cascading Hanging Ivy Vines draping organically down over the front white slab edge!
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x2b7a3b, roughness: 0.85 });
    for (let v = 0; v < 14; v++) {
      const vx = -8.8 + v * 1.25;
      const vLen = 0.85 + (v % 4) * 0.42;
      const vine = new THREE.Mesh(new THREE.ConeGeometry(0.24, vLen, 5), vineMat);
      vine.rotation.x = Math.PI;
      vine.position.set(vx, fY - vLen * 0.45, 6.26);
      vg.add(vine);
    }
  }

  // 4) 3F WRAP-AROUND TERRACE DECK, GLASS PENTHOUSE & FLOATING EXTERIOR STAIRCASE TO ROOFTOP (y = 12.15m!)
  const l3Y = 12.15;
  const l3Slab = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.44, 13.8), whiteMat);
  l3Slab.position.set(-0.6, l3Y, -0.6);
  const l3Suite = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.4, 9.2), whiteMat);
  l3Suite.position.set(-0.8, l3Y + 1.9, -2.0);
  const l3Glass = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3.1), warmGlassMat);
  l3Glass.position.set(-0.4, l3Y + 1.85, 2.64);
  const l3FrontRail = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.0, 0.08), glassRailMat);
  l3FrontRail.position.set(-3.2, l3Y + 0.7, 6.2);
  vg.add(l3Slab, l3Suite, l3Glass, l3FrontRail);

  // Floating Exterior White Curved Staircase climbing 3F Terrace -> 4F Rooftop Sky-Lounge!
  for (let s = 0; s < 10; s++) {
    const t = s / 9;
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 0.48), whiteMat);
    st.position.set(-4.8 - Math.sin(t * Math.PI) * 1.1, l3Y + 0.4 + t * 3.15, 4.6 - t * 3.2);
    st.rotation.y = 0.28 * Math.cos(t * Math.PI);
    vg.add(st);
  }

  // 5) 4F EXPANSIVE OPEN-AIR ROOFTOP SKY-DECK & LUXURY CHANDELIER LIGHTING (y = 15.75m!)
  const rY = 15.75;
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.44, 12.2), whiteMat);
  roofSlab.position.set(-0.6, rY, -1.4);
  const roofFloor = new THREE.Mesh(new THREE.PlaneGeometry(16.0, 11.6), greyStoneMat);
  roofFloor.rotation.x = -Math.PI * 0.5;
  roofFloor.position.set(-0.6, rY + 0.24, -1.4);
  // Continuous Rooftop Frameless Glass Safety Balustrade + Glowing Champagne-Gold Perimeter LED Halo!
  const rRailF = new THREE.Mesh(new THREE.BoxGeometry(16.4, 1.02, 0.08), glassRailMat);
  rRailF.position.set(-0.6, rY + 0.73, 4.65);
  const rRailB = rRailF.clone();
  rRailB.position.z = -7.45;
  const rRailL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.02, 12.1), glassRailMat);
  rRailL.position.set(-8.85, rY + 0.73, -1.4);
  const rRailR = rRailL.clone();
  rRailR.position.x = 7.65;
  const rLedF = new THREE.Mesh(new THREE.BoxGeometry(16.5, 0.08, 0.08), warmLedMat);
  rLedF.position.set(-0.6, rY + 0.24, 4.68);
  const rLedB = rLedF.clone();
  rLedB.position.z = -7.48;
  const rLedL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 12.2), warmLedMat);
  rLedL.position.set(-8.88, rY + 0.24, -1.4);
  const rLedR = rLedL.clone();
  rLedR.position.x = 7.68;
  vg.add(roofSlab, roofFloor, rRailF, rRailB, rRailL, rRailR, rLedF, rLedB, rLedL, rLedR);

  // LUXURY ROOFTOP ARCHITECTURAL LIGHTING: Brushed-Gold Pergola + 3 Crystal Halo Ring Chandeliers + Fairy-Light Canopy + Glowing Orbs!
  const luxGoldMat = new THREE.MeshStandardMaterial({
    color: 0xe6c373,
    emissive: 0x8f6620,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.88
  });
  const crystalGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e6,
    emissive: 0xffd57a,
    emissiveIntensity: 2.3,
    roughness: 0.1
  });
  const diamondLedMat = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });

  // Open-air brushed-gold rooftop sky-pergola frame (y = rY .. rY + 3.8m)
  for (const px of [-7.4, 0.0, 6.2]) {
    for (const pz of [-6.0, 3.2]) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.8, 8), luxGoldMat);
      mast.position.set(px, rY + 1.9, pz);
      vg.add(mast);
    }
  }
  for (const pz of [-6.0, 3.2]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.16, 0.16), luxGoldMat);
    beam.position.set(-0.6, rY + 3.82, pz);
    vg.add(beam);
  }
  for (const px of [-7.4, 0.0, 6.2]) {
    const cBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 9.4), luxGoldMat);
    cBeam.position.set(px, rY + 3.82, -1.4);
    vg.add(cBeam);
  }

  // 3 Multi-Tier Glowing Crystal Halo Ring Chandeliers suspended beneath the rooftop pergola!
  for (const [cxOff, czOff, bigR] of [[-3.8, -1.4, 1.45], [3.2, -1.4, 1.45], [5.4, 2.2, 1.1]]) {
    const chGrp = new THREE.Group();
    chGrp.position.set(cxOff, rY + 3.15, czOff);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(bigR, 0.075, 8, 28), crystalGlowMat);
    ring1.rotation.x = Math.PI * 0.5;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(bigR * 0.65, 0.06, 8, 24), crystalGlowMat);
    ring2.rotation.x = Math.PI * 0.5;
    ring2.position.y = -0.45;
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(bigR * 0.35, 0.05, 8, 18), diamondLedMat);
    ring3.rotation.x = Math.PI * 0.5;
    ring3.position.y = -0.82;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 6), luxGoldMat);
    rod.position.y = 0.36;
    chGrp.add(ring1, ring2, ring3, rod);
    vg.add(chGrp);
  }

  // Overhead Warm Starlight Fairy-Light Strings draped across the entire rooftop sky-lounge!
  const bulbGeo = new THREE.SphereGeometry(0.11, 6, 6);
  for (let row = 0; row < 4; row++) {
    const rz = -5.2 + row * 2.5;
    for (let b = 0; b <= 8; b++) {
      const u = b / 8;
      const bx = -7.2 + u * 13.2;
      const sag = Math.sin(u * Math.PI) * 0.42;
      const bulb = new THREE.Mesh(bulbGeo, diamondLedMat);
      bulb.position.set(bx, rY + 3.72 - sag, rz);
      vg.add(bulb);
    }
  }

  // Glowing Sculptural Frosted Floor Lantern Orbs + Illuminated Rooftop Cocktail Bar + Right-Corner Lounge!
  for (const [ox, oz] of [[-7.8, 3.8], [6.8, 3.8], [-7.8, -6.4], [6.8, -6.4], [0.0, 3.8]]) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), crystalGlowMat);
    orb.position.set(ox, rY + 0.54, oz);
    vg.add(orb);
  }
  const rBar = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.92, 16), darkFrameMat);
  rBar.position.set(0.2, rY + 0.68, -2.0);
  const rBarGlow = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.06, 6, 20), poolGlowMat);
  rBarGlow.rotation.x = Math.PI * 0.5;
  rBarGlow.position.set(0.2, rY + 1.12, -2.0);
  const rSofaA = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.68, 1.05), teakMat);
  rSofaA.position.set(5.4, rY + 0.56, 2.8);
  const rSofaB = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.68, 2.4), teakMat);
  rSofaB.position.set(6.5, rY + 0.56, 1.5);
  vg.add(rBar, rBarGlow, rSofaA, rSofaB);

  // Rooftop Lush Perimeter Planters
  for (const [px, pz] of [[-7.2, 3.6], [-4.8, 3.6], [6.4, -5.8], [-6.8, -5.8]]) {
    const pBush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), bushMat);
    pBush.position.set(px, rY + 0.7, pz);
    vg.add(pBush);
  }

  // 6) ILLUMINATED "J&R Residence" ARCHITECTURAL PLAQUE (Jacky & Ricky!)
  const jrPlaque = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.25, 0.28), darkFrameMat);
  jrPlaque.position.set(5.2, 0.85, 13.6);
  jrPlaque.rotation.y = -0.15;
  const jrFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.04),
    new THREE.MeshBasicMaterial({ map: createJRPlaqueTexture() })
  );
  jrFace.position.set(0, 0.03, 0.16);
  jrPlaque.add(jrFace);
  vg.add(jrPlaque);

  parentGroup.add(vg);

  // Hollow Walk-In Perimeter Wall Colliders (scaled by 1.42x XZ & 1.5x Y; Front Entry Doorway is 5.4m wide & 100% OPEN!)
  const wCx = worldCx + lx;
  const wCz = worldCz + lz;
  registerCollider(wCx, wCz + 7.1 * sXZ, 9.6 * sXZ, 0.55, 17.8 * sY, GROUND_Y);            // South back wall
  registerCollider(wCx + 8.7 * sXZ, wCz + 1.0 * sXZ, 0.55, 6.4 * sXZ, 17.8 * sY, GROUND_Y); // East side wall
  registerCollider(wCx - 7.6 * sXZ, wCz + 4.0 * sXZ, 0.55, 3.4 * sXZ, 17.8 * sY, GROUND_Y); // West back-side wall
  // Upper-floor front safety glass railings (y >= 6.5m) so you can't fall off 2F–5F terraces!
  registerCollider(wCx, wCz - 6.3 * sXZ, 9.4 * sXZ, 0.45, 14.0 * sY, GROUND_Y + 4.4 * sY);
  return { elevCab: jrElevCab, scaleY: sY };
}

export function buildLakevilleVillas(scene) {
  const { cx, cz, halfW, halfD } = LAKEVILLE;
  const root = new THREE.Group();
  root.name = 'LakevilleHeritageVillas';
  root.position.set(cx, GROUND_Y, cz);

  // Shared heritage luxury materials
  const cobbleTex = createCobblePlazaTexture();
  const redBrickTex = createHeritageBrickTexture('#8b4338', '#c6bcae', false);
  const greyBrickTex = createHeritageBrickTexture('#5c6066', '#b8b6b0', false);
  const limestoneTex = createHeritageBrickTexture('#d8ccb8', '#aba08e', true);

  const redBrickMat = new THREE.MeshStandardMaterial({ map: redBrickTex, roughness: 0.78 });
  const greyBrickMat = new THREE.MeshStandardMaterial({ map: greyBrickTex, roughness: 0.8 });
  const limestoneMat = new THREE.MeshStandardMaterial({ map: limestoneTex, roughness: 0.68 });
  const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xded5c5, roughness: 0.6 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.55, metalness: 0.25 });
  const terraRoofMat = new THREE.MeshStandardMaterial({ color: 0x6f3126, roughness: 0.65 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x3b2f24, roughness: 0.36, metalness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe0bd75,
    emissive: 0x6e4f1a,
    emissiveIntensity: 0.35,
    roughness: 0.32,
    metalness: 0.85
  });
  const warmWinMat = new THREE.MeshStandardMaterial({
    color: 0xffe4b3,
    emissive: 0xffb85c,
    emissiveIntensity: 0.85,
    roughness: 0.18,
    metalness: 0.2
  });
  const b1LoungeWinMat = new THREE.MeshStandardMaterial({
    color: 0xffd699,
    emissive: 0xff9f45,
    emissiveIntensity: 0.95,
    roughness: 0.2
  });
  const b2PoolWinMat = new THREE.MeshStandardMaterial({
    color: 0x7ef3ff,
    emissive: 0x1fd4ff,
    emissiveIntensity: 1.05,
    roughness: 0.15
  });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xffcc6b,
    emissiveIntensity: 1.9,
    roughness: 0.2
  });
  const lawnMat = new THREE.MeshStandardMaterial({ color: 0x2f6b36, roughness: 0.92 });
  const pondMat = new THREE.MeshStandardMaterial({
    color: 0x1a566b,
    emissive: 0x0b2a38,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.65
  });

  // =========================================================================
  // 1. ESTATE GROUND, COBBLESTONE LANES & CENTRAL REFLECTING POND GARDEN
  // =========================================================================
  const estateLawn = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.14, halfD * 2), lawnMat);
  estateLawn.position.set(0, 0.05, 0);
  estateLawn.receiveShadow = true;
  root.add(estateLawn);

  // Main East-West Heritage Granite Cobblestone Boulevard + Side Villa Drives
  const mainLane = new THREE.Mesh(
    new THREE.BoxGeometry(halfW * 1.92, 0.08, 12.0),
    new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.72 })
  );
  mainLane.position.set(0, 0.13, 0);
  mainLane.receiveShadow = true;
  root.add(mainLane);

  // Central Zen Reflecting Water Canal & 3 Arched Stone Footbridges along the Estate Spine!
  const canal = new THREE.Mesh(new THREE.BoxGeometry(108, 0.1, 4.4), pondMat);
  canal.position.set(-4, 0.16, 0);
  const canalRimN = new THREE.Mesh(new THREE.BoxGeometry(108.8, 0.26, 0.4), stoneTrimMat);
  canalRimN.position.set(-4, 0.22, -2.35);
  const canalRimS = canalRimN.clone();
  canalRimS.position.z = 2.35;
  root.add(canal, canalRimN, canalRimS);

  for (const bx of [-44, -4, 36]) {
    const br = new THREE.Group();
    br.position.set(bx, 0.26, 0);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 5.4), stoneTrimMat);
    deck.position.y = 0.25;
    for (const sx of [-2.1, 2.1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 5.2), bronzeMat);
      rail.position.set(sx, 0.7, 0);
      br.add(rail);
    }
    br.add(deck);
    root.add(br);
  }

  // =========================================================================
  // 2. GATED PERIMETER HERITAGE WALL & GRAND EAST CEREMONIAL ENTRANCE
  // =========================================================================
  const wallH = 2.6;
  const addFenceWall = (w, d, x, z) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 1.35, d), greyBrickMat);
    base.position.set(x, 0.68, z);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.18, d + 0.12), stoneTrimMat);
    cap.position.set(x, 1.4, z);
    const iron = new THREE.Mesh(new THREE.BoxGeometry(w, 1.05, Math.min(w, d) * 0.35), bronzeMat);
    iron.position.set(x, 2.0, z);
    root.add(base, cap, iron);
  };
  addFenceWall(halfW * 2, 0.55, 0, -halfD); // North wall
  // South wall open behind J&R Residence (x in [-18, +18]) so the Main Mansion flows seamlessly into the 10,000m² J&R Private Estate Gardens!
  addFenceWall(halfW - 18, 0.55, -(halfW + 18) * 0.5, halfD);
  addFenceWall(halfW - 18, 0.55, (halfW + 18) * 0.5, halfD);
  addFenceWall(0.55, halfD * 2, -halfW, 0); // West wall
  // East wall leaving a grand 14m open ceremonial entrance gate!
  addFenceWall(0.55, halfD - 7, halfW, -(halfD + 7) * 0.5);
  addFenceWall(0.55, halfD - 7, halfW, (halfD + 7) * 0.5);

  // Grand Ceremonial East Gatehouse Archway + Illuminated "翠湖天地 · 风貌别墅区" Monument Sign!
  {
    const gate = new THREE.Group();
    gate.position.set(halfW, 0, 0);
    for (const gz of [-7.2, 7.2]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5.6, 2.2), limestoneMat);
      pier.position.set(0, 2.8, gz);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.35, 2.55), stoneTrimMat);
      cap.position.set(0, 5.75, gz);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), lanternMat);
      lamp.position.set(0, 6.28, gz);
      gate.add(pier, cap, lamp);
    }
    const archBeam = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.25, 16.4), limestoneMat);
    archBeam.position.set(0, 5.2, 0);
    const archGold = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 16.6), goldMat);
    archGold.position.set(0, 5.88, 0);

    const signTex = createLakevilleGateSignTexture();
    const signF = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 2.5), new THREE.MeshBasicMaterial({ map: signTex }));
    signF.rotation.y = Math.PI * 0.5;
    signF.position.set(0.95, 5.25, 0);
    const signB = signF.clone();
    signB.rotation.y = -Math.PI * 0.5;
    signB.position.x = -0.95;
    gate.add(archBeam, archGold, signF, signB);
    root.add(gate);
  }

  // =========================================================================
  // 3. 10 DETACHED HERITAGE VILLAS (10 栋独栋别墅: 楼上 4 层 + 楼下 2 层下沉庭院!)
  //    Spacious 2-Row × 5-Column Layout (29m X-spacing, 54m Z-spacing!)
  // =========================================================================
  const villaCoords = [];
  for (const row of [-1, 1]) {
    // Give South-Row Center (J&R Residence) extra-wide 36m side spacing for its grand expanded estate!
    const xCols = row > 0 ? [-62, -36, 0, 36, 62] : [-58, -29, 0, 29, 58];
    for (let col = 0; col < 5; col++) {
      villaCoords.push({
        lx: xCols[col],
        lz: row * 26,
        faceYaw: row < 0 ? 0 : Math.PI, // North row faces South (+Z), South row faces North (-Z)
        styleIdx: (col + (row > 0 ? 2 : 0)) % 3
      });
    }
  }

  const facadeMats = [redBrickMat, limestoneMat, greyBrickMat];
  const roofMats = [darkSlateMat, terraRoofMat, darkSlateMat];

  let jrRef = null;
  villaCoords.forEach((v, idx) => {
    // Villa #2 (North-Row West Flagship Plot: lx=-29, lz=-26) is Rui & Ding's "Curved Sequence" Sculptural Art Mansion!
    if (idx === 1) {
      buildRuiDingVilla(root, cx, cz, v.lx, v.lz);
      return;
    }
    // Villa #3 (Center North-Row Flagship Plot: lx=0, lz=-26) is Sara & George's Reference-Matched Modernist Marital Villa!
    if (idx === 2) {
      buildSaraGeorgeMaritalVilla(root, cx, cz, v.lx, v.lz);
      return;
    }
    // Villa #4 (North-Row East Flagship Plot: lx=+29, lz=-26) is Kevin & Chua's Waterfall Cantilevered Luxury Villa!
    if (idx === 3) {
      buildKevinChuaVilla(root, cx, cz, v.lx, v.lz);
      return;
    }
    // Villa #8 (Center South-Row Flagship Plot: lx=0, lz=+26) is Jacky & Ricky's 7-Level Blueprint "J&R Residence"!
    if (idx === 7) {
      jrRef = buildJRResidenceBlueprint(root, cx, cz, v.lx, v.lz, v.faceYaw);
      return;
    }

    const vg = new THREE.Group();
    vg.position.set(v.lx, 0, v.lz);
    vg.rotation.y = v.faceYaw;

    const wallMat = facadeMats[v.styleIdx];
    const rMat = roofMats[v.styleIdx];
    const vw = 13.8; // 13.8m wide mansion
    const vd = 11.6; // 11.6m deep mansion

    // Private Courtyard Paved Terrace & Low Stone Garden Enclosure (23m x 22m private plot!)
    const yardPad = new THREE.Mesh(
      new THREE.BoxGeometry(21.5, 0.12, 20.5),
      new THREE.MeshStandardMaterial({ color: 0xbcb3a4, roughness: 0.78 })
    );
    yardPad.position.set(0, 0.14, 1.5);
    yardPad.receiveShadow = true;
    vg.add(yardPad);

    // Private Shikumen Garden Entry Gate facing the central boulevard
    for (const sx of [-2.4, 2.4]) {
      const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.3, 0.65), stoneTrimMat);
      gPost.position.set(sx, 1.15, 11.4);
      const gLamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), lanternMat);
      gLamp.position.set(sx, 2.48, 11.4);
      vg.add(gPost, gLamp);
    }

    // ── ABOVE GROUND: 4 LUXURY STORIES (1F–4F, total 14.4m + pitched heritage roof = 17.6m!) ──
    const floorHeights = [3.8, 3.6, 3.5, 3.4]; // 1F, 2F, 3F, 4F
    let curY = 0.2;

    for (let f = 0; f < 4; f++) {
      const fh = floorHeights[f];
      const fw = f === 3 ? vw - 1.2 : vw; // 4F subtle setback for private sky-terrace balcony!
      const fd = f === 3 ? vd - 1.0 : vd;
      const bodyMat = f === 0 ? limestoneMat : wallMat;

      const floorBox = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, fd), bodyMat);
      floorBox.position.set(0, curY + fh * 0.5, 0);
      floorBox.castShadow = true;
      floorBox.receiveShadow = true;
      vg.add(floorBox);

      // Carved stone cornice belt separating each story
      const belt = new THREE.Mesh(new THREE.BoxGeometry(fw + 0.45, 0.28, fd + 0.45), stoneTrimMat);
      belt.position.set(0, curY + fh, 0);
      vg.add(belt);

      // Front & Back French Heritage Windows (3 bays per floor)
      for (const wz of [fd * 0.5 + 0.04, -fd * 0.5 - 0.04]) {
        const isFront = wz > 0;
        for (const wx of [-4.0, 0, 4.0]) {
          if (f === 0 && isFront && wx === 0) {
            // Iconic Shanghai Shikumen Carved Stone Portal Arch & Double Bronze Mansion Doors!
            const portal = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.55), stoneTrimMat);
            portal.position.set(0, curY + 1.7, wz + 0.16);
            const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.75, 0.18), bronzeMat);
            door.position.set(0, curY + 1.38, wz + 0.4);
            const pediment = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.45, 0.72), stoneTrimMat);
            pediment.position.set(0, curY + 3.5, wz + 0.22);
            vg.add(portal, door, pediment);
          } else {
            const winW = f === 0 ? 2.2 : 1.95;
            const winH = f === 0 ? 2.6 : 2.25;
            const win = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), warmWinMat);
            win.position.set(wx, curY + fh * 0.52, wz);
            if (!isFront) win.rotation.y = Math.PI;
            const frame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.28, winH + 0.24, 0.14), stoneTrimMat);
            frame.position.set(wx, curY + fh * 0.52, wz - (isFront ? 0.05 : -0.05));
            vg.add(win, frame);

            // Wrought-iron Juliet balconies on 2F & 3F front windows
            if (isFront && (f === 1 || f === 2)) {
              const balc = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.5, 0.75, 0.55), bronzeMat);
              balc.position.set(wx, curY + 0.55, wz + 0.28);
              vg.add(balc);
            }
          }
        }
      }

      // 4F Setback Sky-Terrace Glass & Gold Balustrade!
      if (f === 3) {
        const railF = new THREE.Mesh(new THREE.BoxGeometry(vw - 0.2, 0.9, 0.12), goldMat);
        railF.position.set(0, curY + 0.45, vd * 0.5 - 0.05);
        vg.add(railF);
      }

      curY += fh;
    }

    // Heritage Pitched Mansard / Hip Roof + Ornate Dormer & Bronze Finial!
    const roofPeak = new THREE.Mesh(new THREE.ConeGeometry(vw * 0.66, 3.2, 4), rMat);
    roofPeak.rotation.y = Math.PI * 0.25;
    roofPeak.scale.set(1.02, 1, vd / vw);
    roofPeak.position.set(0, curY + 1.6, 0);
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.1, 6), goldMat);
    finial.position.set(0, curY + 3.55, 0);
    vg.add(roofPeak, finial);

    // ── UNDERGROUND: 2 LUXURY BASEMENT LEVELS (B1 & B2) VIA SUNKEN COURTYARD LIGHTWELL (下沉式双层采光庭院!) ──
    {
      const sw = 8.4; // 8.4m wide sunken lightwell right in front-right of each villa!
      const sd = 4.6;
      const bDepth = 6.8; // 2 full subterranean floors: B1 (3.4m) + B2 (3.4m)!
      const sx = 2.6;
      const sz = vd * 0.5 + sd * 0.5 + 0.2;

      const wellGrp = new THREE.Group();
      wellGrp.position.set(sx, 0.18, sz);

      // Deep dark stone shaft interior + warm B1 Wine/Cinema glass facade + turquoise B2 Heated Lap Pool facade!
      const wellFloor = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.15, sd), darkSlateMat);
      wellFloor.position.y = -bDepth;
      const b2PoolGlow = new THREE.Mesh(new THREE.PlaneGeometry(sw - 1.0, sd - 1.0), b2PoolWinMat);
      b2PoolGlow.rotation.x = -Math.PI * 0.5;
      b2PoolGlow.position.y = -bDepth + 0.12;

      // North basement facade (visible looking down into the sunken courtyard!) showing BOTH B1 & B2 stories!
      const b1Wall = new THREE.Mesh(new THREE.PlaneGeometry(sw - 0.6, 2.7), b1LoungeWinMat);
      b1Wall.position.set(0, -1.7, -sd * 0.5 + 0.08);
      const b1Slab = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.35, 0.45), stoneTrimMat);
      b1Slab.position.set(0, -3.4, -sd * 0.5 + 0.12);
      const b2Wall = new THREE.Mesh(new THREE.PlaneGeometry(sw - 0.6, 2.7), b2PoolWinMat);
      b2Wall.position.set(0, -5.1, -sd * 0.5 + 0.08);

      // Sunken courtyard stone retaining walls (Left, Right, Front)
      const wL = new THREE.Mesh(new THREE.BoxGeometry(0.3, bDepth, sd), limestoneMat);
      wL.position.set(-sw * 0.5, -bDepth * 0.5, 0);
      const wR = wL.clone();
      wR.position.x = sw * 0.5;
      const wF = new THREE.Mesh(new THREE.BoxGeometry(sw, bDepth, 0.3), limestoneMat);
      wF.position.set(0, -bDepth * 0.5, sd * 0.5);

      // Ground-level safety glass & bronze balustrade framing the 2-story sunken lightwell!
      const gRimF = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.3, 0.95, 0.14), goldMat);
      gRimF.position.set(0, 0.48, sd * 0.5);
      const gRimL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, sd), goldMat);
      gRimL.position.set(-sw * 0.5, 0.48, 0);
      const gRimR = gRimL.clone();
      gRimR.position.x = sw * 0.5;

      wellGrp.add(wellFloor, b2PoolGlow, b1Wall, b1Slab, b2Wall, wL, wR, wF, gRimF, gRimL, gRimR);
      vg.add(wellGrp);
    }

    root.add(vg);
    // Register solid mansion collider (keeping all garden lanes & side courtyards 100% walkable!)
    registerCollider(cx + v.lx, cz + v.lz, vw * 0.5 + 0.3, vd * 0.5 + 0.3, 18.0, GROUND_Y);
  });

  // =========================================================================
  // 4. ULTRA-LUXURY ARCHITECTURAL ESTATE LANDSCAPING (古樟树、造型罗汉松、日本红枫、香槟银杏 + 洞石树池与暖光地灯!)
  // =========================================================================
  // Strict exclusion check so ZERO trees, shrubs or bollards EVER spawn in J&R Residence's pool, patio, or any villa!
  function isBlockedByVillaOrPool(x, z, pad = 0) {
    // 1) J&R Residence full estate + front mirror pool + poolside deck (lx=0, lz=+26, facing -Z down to z=+4.3!)
    if (Math.abs(x) < 19.8 + pad && z > 2.6 - pad && z < 39.2 + pad) return true;
    // 2) Sara & George Marital Villa + curved stair forecourt (lx=0, lz=-26, facing +Z up to z=-11.5!)
    if (Math.abs(x) < 13.0 + pad && z > -38.5 - pad && z < -10.5 + pad) return true;
    // 3) Rui & Ding "Curved Sequence" + terrace fountain (lx=-29, lz=-26)
    if (Math.abs(x + 29) < 13.2 + pad && z > -38.5 - pad && z < -11.5 + pad) return true;
    // 4) Kevin & Chua Waterfall Villa + slate steps (lx=+29, lz=-26)
    if (Math.abs(x - 29) < 13.2 + pad && z > -38.5 - pad && z < -11.5 + pad) return true;
    // 5) All other detached villas & their private front yards
    for (const v of villaCoords) {
      if (Math.abs(x - v.lx) < 11.4 + pad && Math.abs(z - v.lz) < 11.4 + pad) return true;
    }
    return false;
  }

  const treeSpots = [];
  const pushTreeSpot = (x, z, type) => {
    if (!isBlockedByVillaOrPool(x, z, 1.4)) {
      treeSpots.push({ x, z, type });
    }
  };

  // Central boulevard twin tree-lined promenade (automatically skips J&R Residence mirror pool & Sara & George forecourt!)
  for (let tx = -66; tx <= 66; tx += 14.5) {
    pushTreeSpot(tx, -8.8, Math.abs(Math.round(tx)) % 3);
    pushTreeSpot(tx, 8.8, (Math.abs(Math.round(tx)) + 1) % 3);
  }
  // Tasteful framing trees flanking J&R Residence's front pool terrace (strictly OUTSIDE the pool deck!)
  pushTreeSpot(-21.2, 10.5, 0);
  pushTreeSpot(21.2, 10.5, 0);
  pushTreeSpot(-21.6, 22.5, 2);
  pushTreeSpot(21.6, 22.5, 1);

  // Lush garden trees filling the generous spacing between detached villas & estate perimeter!
  for (const row of [-1, 1]) {
    const gaps = row > 0 ? [-74, -49, -22.5, 22.5, 49, 74] : [-72.5, -43.5, -14.5, 14.5, 43.5, 72.5];
    for (let i = 0; i < gaps.length; i++) {
      const gx = gaps[i];
      pushTreeSpot(gx, row * 24, i % 3);
      pushTreeSpot(gx, row * 36, (i + 1) % 3);
      pushTreeSpot(gx, row * 48, (i + 2) % 3);
    }
    for (let col = 0; col < 5; col++) {
      const vx = (row > 0 ? [-62, -36, 0, 36, 62] : [-58, -29, 0, 29, 58])[col];
      pushTreeSpot(vx - 7.0, row * 45.5, col % 3);
      pushTreeSpot(vx + 7.0, row * 45.5, (col + 2) % 3);
    }
  }

  // Sculptural Multi-Branch Estate Trees (flared dark-bark trunks + 4 splayed limbs + 5 layered cloud canopies + travertine tree pit + warm uplight!)
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.92 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.96 });
  const treeUplightMat = new THREE.MeshBasicMaterial({
    color: 0xffd78c,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  // Quiet-luxury botanical palette: Ancient Camphor Jade, Champagne Autumn Ginkgo, Sculptural Japanese Red Maple
  const foliageTiers = [
    [
      new THREE.MeshStandardMaterial({ color: 0x1b4726, roughness: 0.86 }),
      new THREE.MeshStandardMaterial({ color: 0x2a5f32, roughness: 0.82 }),
      new THREE.MeshStandardMaterial({ color: 0x3b723c, roughness: 0.8 })
    ],
    [
      new THREE.MeshStandardMaterial({ color: 0xa67c30, roughness: 0.84 }),
      new THREE.MeshStandardMaterial({ color: 0xc49840, roughness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: 0xd9b056, roughness: 0.78 })
    ],
    [
      new THREE.MeshStandardMaterial({ color: 0x6b2226, roughness: 0.84 }),
      new THREE.MeshStandardMaterial({ color: 0x872d31, roughness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: 0x9e3b3e, roughness: 0.78 })
    ]
  ];

  const mainTrunkGeo = new THREE.CylinderGeometry(0.14, 0.32, 3.2, 8);
  const branchGeo = new THREE.CylinderGeometry(0.05, 0.13, 2.2, 6);
  const cloudGeo = new THREE.IcosahedronGeometry(1.45, 1);
  const planterRimGeo = new THREE.CylinderGeometry(1.18, 1.28, 0.34, 14);
  const soilGeo = new THREE.CylinderGeometry(1.06, 1.06, 0.36, 12);
  const uplightGeo = new THREE.CircleGeometry(1.15, 14);
  uplightGeo.rotateX(-Math.PI * 0.5);

  const count = treeSpots.length;
  const trunkInst = new THREE.InstancedMesh(mainTrunkGeo, barkMat, count);
  const branchInst = new THREE.InstancedMesh(branchGeo, barkMat, count * 4);
  const planterInst = new THREE.InstancedMesh(planterRimGeo, stoneTrimMat, count);
  const soilInst = new THREE.InstancedMesh(soilGeo, soilMat, count);
  const uplightInst = new THREE.InstancedMesh(uplightGeo, treeUplightMat, count);

  const dummy = new THREE.Object3D();
  const cloudBuckets = Array.from({ length: 9 }, () => []); // 3 species × 3 tonal layers

  treeSpots.forEach((t, i) => {
    const s = 0.88 + ((i * 7) % 5) * 0.11;
    const yaw = i * 1.37;
    const leanX = Math.sin(yaw) * 0.06;
    const leanZ = Math.cos(yaw) * 0.06;

    // Carved travertine planter ring + dark volcanic soil + warm recessed architectural uplight
    dummy.position.set(t.x, 0.24, t.z);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(s * 0.92, 1, s * 0.92);
    dummy.updateMatrix();
    planterInst.setMatrixAt(i, dummy.matrix);
    soilInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(t.x, 0.44, t.z);
    dummy.scale.set(s * 1.15, 1, s * 1.15);
    dummy.updateMatrix();
    uplightInst.setMatrixAt(i, dummy.matrix);

    // Sculpted slightly leaning flared trunk
    dummy.position.set(t.x, 0.3 + 1.6 * s, t.z);
    dummy.rotation.set(leanX, yaw, leanZ);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    // 4 Organic Forked Limbs + 4 asymmetric layered cloud-pruned foliage clusters
    for (let b = 0; b < 4; b++) {
      const ang = yaw + (b * Math.PI * 0.5) + (b % 2) * 0.22;
      const tilt = 0.48 + (b % 2) * 0.16;
      const bLen = 2.2 * s * (0.88 + (b % 2) * 0.18);
      const startY = 0.3 + (2.25 + (b % 2) * 0.42) * s;
      const tipX = t.x + Math.cos(ang) * Math.sin(tilt) * bLen;
      const tipZ = t.z + Math.sin(ang) * Math.sin(tilt) * bLen;
      const tipY = startY + Math.cos(tilt) * bLen;

      dummy.position.set((t.x + tipX) * 0.5, (startY + tipY) * 0.5, (t.z + tipZ) * 0.5);
      dummy.rotation.set(Math.sin(ang) * tilt, 0, -Math.cos(ang) * tilt);
      dummy.scale.set(s, bLen / 2.2, s);
      dummy.updateMatrix();
      branchInst.setMatrixAt(i * 4 + b, dummy.matrix);

      // Flattened organic cloud canopy perched on each limb tip
      const toneIdx = b % 3;
      cloudBuckets[t.type * 3 + toneIdx].push({
        x: tipX + Math.cos(ang) * 0.35 * s,
        y: tipY + 0.18 * s,
        z: tipZ + Math.sin(ang) * 0.35 * s,
        sx: s * (1.28 + (b % 2) * 0.24),
        sy: s * (0.48 + (b % 3) * 0.08),
        sz: s * (1.16 + ((b + 1) % 2) * 0.22),
        ry: ang
      });
    }

    // Upper central sculptural crown tier + sunlit apex cluster
    cloudBuckets[t.type * 3 + 1].push({
      x: t.x + Math.cos(yaw) * 0.25 * s,
      y: 0.3 + 4.95 * s,
      z: t.z + Math.sin(yaw) * 0.25 * s,
      sx: s * 1.52,
      sy: s * 0.56,
      sz: s * 1.42,
      ry: yaw + 0.6
    });
    cloudBuckets[t.type * 3 + 2].push({
      x: t.x - Math.sin(yaw) * 0.3 * s,
      y: 0.3 + 5.65 * s,
      z: t.z + Math.cos(yaw) * 0.3 * s,
      sx: s * 1.05,
      sy: s * 0.44,
      sz: s * 0.98,
      ry: yaw + 1.4
    });
  });

  root.add(trunkInst, branchInst, planterInst, soilInst, uplightInst);

  cloudBuckets.forEach((list, bIdx) => {
    if (!list.length) return;
    const mat = foliageTiers[Math.floor(bIdx / 3)][bIdx % 3];
    const cInst = new THREE.InstancedMesh(cloudGeo, mat, list.length);
    list.forEach((c, idx) => {
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(0, c.ry, 0);
      dummy.scale.set(c.sx, c.sy, c.sz);
      dummy.updateMatrix();
      cInst.setMatrixAt(idx, dummy.matrix);
    });
    root.add(cInst);
  });

  // Designer Layered Ornamental Shrub Mounds & Sleek Architectural Bronze Garden Bollards (skipping J&R pool & villa forecourts!)
  const shrubGeo = new THREE.IcosahedronGeometry(0.68, 1);
  const shrubDarkMat = new THREE.MeshStandardMaterial({ color: 0x1d4724, roughness: 0.9 });
  const shrubSageMat = new THREE.MeshStandardMaterial({ color: 0x34613b, roughness: 0.88 });
  const bollardGeo = new THREE.CylinderGeometry(0.075, 0.085, 0.92, 8);
  const bollardTopGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.14, 8);
  const gardenSpots = [];
  for (let gx = -68; gx <= 68; gx += 8) {
    for (const gz of [-5.5, 5.5]) {
      if (!isBlockedByVillaOrPool(gx, gz, 0.8) && !isBlockedByVillaOrPool(gx + 1.8, gz, 0.8)) {
        gardenSpots.push({ x: gx, z: gz });
      }
    }
  }
  const shrubInstA = new THREE.InstancedMesh(shrubGeo, shrubDarkMat, gardenSpots.length);
  const shrubInstB = new THREE.InstancedMesh(shrubGeo, shrubSageMat, gardenSpots.length);
  const bolInst = new THREE.InstancedMesh(bollardGeo, bronzeMat, gardenSpots.length);
  const bolGlowInst = new THREE.InstancedMesh(bollardTopGeo, lanternMat, gardenSpots.length);
  gardenSpots.forEach((g, i) => {
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.scale.set(1.45, 0.56, 1.15);
    dummy.position.set(g.x + 1.8, 0.36, g.z);
    dummy.updateMatrix();
    shrubInstA.setMatrixAt(i, dummy.matrix);

    dummy.rotation.set(0, i * 1.1 + 0.5, 0);
    dummy.scale.set(0.95, 0.48, 0.92);
    dummy.position.set(g.x + 2.55, 0.3, g.z + (g.z > 0 ? 0.35 : -0.35));
    dummy.updateMatrix();
    shrubInstB.setMatrixAt(i, dummy.matrix);

    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(g.x, 0.56, g.z);
    dummy.updateMatrix();
    bolInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(g.x, 0.96, g.z);
    dummy.updateMatrix();
    bolGlowInst.setMatrixAt(i, dummy.matrix);
  });
  root.add(shrubInstA, shrubInstB, bolInst, bolGlowInst);

  scene.add(root);

  // Interactive 7-Level Panoramic Glass Home Elevator Controller for J&R Residence (E key to ride B1..ROOF!)
  let jrElevFloor = 1; // Starts at 1F!
  let jrElevCurY = JR_RESIDENCE.levels[1].y;
  let jrElevMoving = false;
  let jrPromptEl = null;

  function rideJRElevator(controller) {
    if (!controller || controller.mode !== 'walk') return false;
    const dElev = Math.hypot(controller.position.x - JR_RESIDENCE.elev.wx, controller.position.z - JR_RESIDENCE.elev.wz);
    if (dElev > 4.2) return false;
    const curFl = getJRResidenceFloorIdx(controller.position.y);
    jrElevFloor = (curFl + 1) % JR_RESIDENCE.levels.length;
    jrElevMoving = true;
    const targetLvl = JR_RESIDENCE.levels[jrElevFloor];
    const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
    if (toastEl) {
      toastEl.textContent = `🛗【J&R Residence 观光电梯】正在前往：${targetLvl.label}`;
      toastEl.classList.add('show');
      clearTimeout(window.__jrElevTimer);
      window.__jrElevTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
    }
    return true;
  }

  return {
    group: root,
    jrMansion: jrRef,
    rideJRElevator,
    update(dt, playerPos, controller, elapsed = 0) {
      if (jrRef && typeof jrRef.update === 'function') {
        jrRef.update(dt, elapsed, playerPos);
      }
      if (!jrRef || !jrRef.elevCab) return;
      const targetY = JR_RESIDENCE.levels[jrElevFloor].y;
      if (Math.abs(targetY - jrElevCurY) > 0.05) {
        const dir = Math.sign(targetY - jrElevCurY);
        jrElevCurY += dir * Math.min(Math.abs(targetY - jrElevCurY), dt * 7.2);
        jrRef.elevCab.position.y = jrElevCurY;
        if (controller && controller.mode === 'walk' && jrElevMoving) {
          const dE = Math.hypot(controller.position.x - JR_RESIDENCE.elev.wx, controller.position.z - JR_RESIDENCE.elev.wz);
          if (dE < 4.5) {
            controller.position.y = GROUND_Y + jrElevCurY;
            controller.vy = 0;
          }
        }
      } else {
        jrElevCurY = targetY;
        jrRef.elevCab.position.y = jrElevCurY;
        jrElevMoving = false;
      }

      // Show sleek interactive E-key prompt when standing near J&R Residence's Glass Elevator!
      if (typeof document !== 'undefined' && playerPos && controller?.mode === 'walk') {
        const dE = Math.hypot(playerPos.x - JR_RESIDENCE.elev.wx, playerPos.z - JR_RESIDENCE.elev.wz);
        if (dE < 4.0 && playerPos.y >= GROUND_Y - 7.0 && playerPos.y < GROUND_Y + 34) {
          if (!jrPromptEl) {
            jrPromptEl = document.createElement('div');
            jrPromptEl.style.cssText =
              'position:fixed;bottom:142px;left:50%;transform:translateX(-50%);padding:10px 22px;border-radius:999px;background:rgba(16,20,30,0.86);border:1px solid rgba(56,232,255,0.65);color:#f4f8ff;font:600 14px/1.2 "PingFang SC",sans-serif;z-index:26;pointer-events:none;backdrop-filter:blur(8px);box-shadow:0 8px 24px rgba(0,0,0,0.4);';
            document.body.appendChild(jrPromptEl);
          }
          const nextFl = (getJRResidenceFloorIdx(playerPos.y) + 1) % JR_RESIDENCE.levels.length;
          jrPromptEl.textContent = `按 E 键搭乘观光电梯 → ${JR_RESIDENCE.levels[nextFl].label}`;
          jrPromptEl.style.display = 'block';
        } else if (jrPromptEl) {
          jrPromptEl.style.display = 'none';
        }
      }
    }
  };
}
