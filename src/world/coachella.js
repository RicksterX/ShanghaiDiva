import * as THREE from 'three';
import { GROUND_Y, COACHELLA, registerCollider } from './config.js';
import { createDetailedHead, createRealisticHuman } from './humanFactory.js';

function createFestivalBannerTexture(title, sub, colors = ['#ff5ca8', '#ff9f43', '#ffd166', '#38e8ff'], bg = '#1a0b24') {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, bg);
  grad.addColorStop(0.5, '#2b1038');
  grad.addColorStop(1, bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  // Rainbow desert-sunset border bar
  const barGrad = ctx.createLinearGradient(0, 0, 1024, 0);
  colors.forEach((col, i) => barGrad.addColorStop(i / Math.max(1, colors.length - 1), col));
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, 1024, 14);
  ctx.fillRect(0, 242, 1024, 14);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = colors[0];
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 84px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(title, 512, sub ? 104 : 128);

  if (sub) {
    ctx.shadowBlur = 10;
    ctx.fillStyle = colors[2] || '#ffd166';
    ctx.font = '700 34px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(sub, 512, 184);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStageVisualTexture(theme = 'main') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 512, 256);
  if (theme === 'sahara') {
    g.addColorStop(0, '#091538');
    g.addColorStop(0.5, '#3d0e66');
    g.addColorStop(1, '#ff1f8f');
  } else if (theme === 'outdoor') {
    g.addColorStop(0, '#ff6b4a');
    g.addColorStop(0.5, '#c43e7c');
    g.addColorStop(1, '#261447');
  } else {
    g.addColorStop(0, '#ff5188');
    g.addColorStop(0.45, '#ff9a3c');
    g.addColorStop(0.85, '#7a2ff0');
    g.addColorStop(1, '#1c154a');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Retro desert-sunset sun disc & palm horizon silhouette
  ctx.fillStyle = theme === 'sahara' ? 'rgba(56, 232, 255, 0.72)' : 'rgba(255, 224, 130, 0.85)';
  ctx.beginPath();
  ctx.arc(256, 128, 72, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal synthwave scanlines
  ctx.fillStyle = 'rgba(20, 8, 36, 0.35)';
  for (let y = 110; y < 256; y += 12) {
    ctx.fillRect(0, y, 512, 4);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(theme === 'sahara' ? 'SAHARA' : theme === 'outdoor' ? 'OUTDOOR THEATRE' : 'COACHELLA', 256, 132);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPoloGrassTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3c7a38';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle manicured Empire Polo Club mowing stripes
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = (x / 64) % 2 === 0 ? 'rgba(255, 255, 210, 0.06)' : 'rgba(15, 45, 18, 0.08)';
    ctx.fillRect(x, 0, 64, 512);
  }
  // Organic grass texture grain
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120, 195, 85, 0.14)' : 'rgba(30, 72, 32, 0.14)';
    ctx.fillRect((i * 83) % 512, (i * 157) % 512, 6, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCoachellaFestival(scene) {
  const { cx, cz, halfW, halfD } = COACHELLA; // 210m x 164m Waterfront Polo Grounds in Southern Lujiazui!
  const root = new THREE.Group();
  root.position.set(cx, GROUND_Y, cz);

  // Shared materials
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1b1d28, roughness: 0.38, metalness: 0.78 });
  const stageDeckMat = new THREE.MeshStandardMaterial({ color: 0x161420, roughness: 0.55, metalness: 0.25 });
  const sandPathMat = new THREE.MeshStandardMaterial({ color: 0xd8c3a2, roughness: 0.92 });
  const tentCanvasMat = new THREE.MeshStandardMaterial({ color: 0xf4eee6, roughness: 0.75, side: THREE.DoubleSide });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c6e46, roughness: 0.78 });
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x70543a, roughness: 0.92 });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.75, side: THREE.DoubleSide });

  const neonPinkMat = new THREE.MeshStandardMaterial({ color: 0xff4da6, emissive: 0xff2e97, emissiveIntensity: 0.95 });
  const neonCyanMat = new THREE.MeshStandardMaterial({ color: 0x38e8ff, emissive: 0x00d4ff, emissiveIntensity: 0.9 });
  const neonGoldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffae34, emissiveIntensity: 0.95 });
  const neonCoralMat = new THREE.MeshStandardMaterial({ color: 0xff6b52, emissive: 0xff4d32, emissiveIntensity: 0.9 });

  const animatedBeams = [];
  const animatedDancers = [];
  const animatedBalloons = [];

  // ── 1. EMPIRE POLO CLUB LUSH WATERFRONT LAWN & WALKING PATHWAYS ────────────
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(halfW * 2, 0.16, halfD * 2),
    new THREE.MeshStandardMaterial({ map: createPoloGrassTexture(), roughness: 0.92 })
  );
  lawn.position.set(0, 0.04, 0);
  lawn.receiveShadow = true;
  root.add(lawn);

  // Sandy-terracotta desert festival promenades connecting Main Entry -> Spectra -> Main Stage / Sahara / Ferris Wheel!
  const mainPromenade = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.75, 0.06, 9.5), sandPathMat);
  mainPromenade.position.set(0, 0.13, 0);
  const crossPromenade = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.06, halfD * 1.65), sandPathMat);
  crossPromenade.position.set(0, 0.13, 0);
  root.add(mainPromenade, crossPromenade);

  // Low festive wooden/rope perimeter fencing along North, East & South (leaving West waterfront open to Huangpu views!)
  const fencePosts = [
    [-halfW + 2, -halfD + 2, halfW * 2 - 4, 0.25], // North
    [-halfW + 2, halfD - 2, halfW * 2 - 4, 0.25]   // South
  ];
  for (const [fx, fz, fw, fd] of fencePosts) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(fw, 1.1, fd), woodMat);
    rail.position.set(0, 0.55, fz);
    root.add(rail);
  }

  // Helper: Tall California Date Palm Tree (iconic Coachella skyline silhouette!)
  function addPalmTree(px, pz, h = 11.5) {
    const g = new THREE.Group();
    g.position.set(px, 0.12, pz);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, h, 7), palmTrunkMat);
    trunk.position.y = h * 0.5;
    trunk.rotation.z = Math.sin(px + pz) * 0.05;
    g.add(trunk);
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.95, 4.4, 5), palmLeafMat);
      frond.scale.set(0.65, 1, 0.22);
      frond.position.set(Math.cos(a) * 1.6, h - 0.15, Math.sin(a) * 1.6);
      frond.rotation.z = -Math.PI * 0.42;
      frond.rotation.y = -a;
      g.add(frond);
    }
    root.add(g);
  }

  // Iconic Palm-Tree Boulevards lining the perimeter & central walkways!
  const palmSpots = [
    [-92, -68], [-92, -40], [-92, -12], [-92, 16], [-92, 68],
    [94, -64], [94, -36], [94, -8], [94, 58],
    [-46, -12], [-22, -12], [22, -12], [46, -12],
    [-46, 12], [-22, 12], [22, 12], [46, 12],
    [-12, -44], [12, -44], [-12, 34], [12, 34]
  ];
  for (const [px, pz] of palmSpots) {
    addPalmTree(px, pz, 10.5 + ((Math.abs(px + pz) * 7) % 4));
  }

  // Helper: Stylized Festivalgoer in Boho/Rave Festival Fashion!
  const festColors = [0xff4da6, 0x38e8ff, 0xffd166, 0xff6b52, 0xa855f7, 0x2ee59d, 0xffffff];
  const festSkins = [0xf2cba6, 0xe4b58f, 0xc89164, 0xf6d5b8];
  function addFestivalCrowd(centerX, centerZ, count, spreadX, spreadZ, faceYaw) {
    for (let i = 0; i < count; i++) {
      const rx = ((Math.sin(i * 19.3 + centerX) * 0.5)) * spreadX;
      const rz = ((Math.cos(i * 31.7 + centerZ) * 0.5)) * spreadZ;
      const fg = new THREE.Group();
      fg.position.set(centerX + rx, 0.14, centerZ + rz);
      fg.rotation.y = faceYaw + Math.sin(i * 3.1) * 0.35;

      const topMat = new THREE.MeshStandardMaterial({ color: festColors[i % festColors.length], roughness: 0.6 });
      const btmMat = new THREE.MeshStandardMaterial({ color: 0x222638, roughness: 0.8 });
      const skMat = new THREE.MeshStandardMaterial({ color: festSkins[i % festSkins.length], roughness: 0.55 });

      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.78, 6), btmMat);
      legs.position.y = 0.39;
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.62, 7), topMat);
      torso.position.y = 1.06;
      const head = createDetailedHead({
        isFemale: i % 2 === 1,
        skinColor: festSkins[i % festSkins.length],
        hairColor: i % 3 === 0 ? 0x2c1d18 : 0x1a1518,
        variant: i,
        includeNeck: false
      });
      head.position.y = 1.54;
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.52, 6), skMat);
      armL.position.set(-0.26, 1.38, 0);
      armL.rotation.z = 0.35;
      const armR = armL.clone();
      armR.position.x = 0.26;
      armR.rotation.z = -0.35;
      fg.add(legs, torso, head, armL, armR);
      root.add(fg);
      animatedDancers.push({ group: fg, armL, armR, baseY: 0.14, phase: i * 1.15 + centerX * 0.1 });
    }
  }

  // ── 2. COACHELLA MAIN ENTRANCE ARCHWAY (South-East Main Gate: lx = +86, lz = +52) ──
  {
    const gate = new THREE.Group();
    gate.position.set(82, 0, 56);
    gate.rotation.y = -Math.PI * 0.25;
    for (const gx of [-8.5, 8.5]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9.5, 1.4), steelMat);
      pillar.position.set(gx, 4.75, 0);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 9.2, 1.5), neonPinkMat);
      strip.position.set(gx, 4.75, 0);
      gate.add(pillar, strip);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(18.6, 3.4, 1.5), steelMat);
    header.position.set(0, 9.8, 0);
    const signTex = createFestivalBannerTexture('COACHELLA', 'SHANGHAI WATERFRONT · MUSIC & ARTS');
    const signF = new THREE.Mesh(new THREE.PlaneGeometry(17.8, 3.1), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
    signF.position.set(0, 9.8, 0.8);
    const signB = signF.clone();
    signB.position.z = -0.8;
    signB.rotation.y = Math.PI;
    gate.add(header, signF, signB);
    root.add(gate);
  }

  // ── 3. COACHELLA STAGE (Iconic Giant Main Stage — North-West Waterfront: lx = -58, lz = -54) ──
  {
    const st = new THREE.Group();
    st.position.set(-56, 0, -52);
    st.rotation.y = Math.PI * 0.18; // Angled slightly SE toward the massive central lawn!

    // Wide Panoramic Stage Deck (44m wide x 14m deep)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(44, 2.2, 14), stageDeckMat);
    deck.position.set(0, 1.1, 0);
    st.add(deck);
    registerCollider(cx - 56, cz - 52, 20, 7, 16, GROUND_Y);

    // Towering Curved Main Stage Steel Truss Frame & Roof Canopy (18m tall!)
    for (const tx of [-20, -10, 10, 20]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 17.5, 1.1), steelMat);
      tower.position.set(tx, 8.75, -5.5);
      st.add(tower);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(44.5, 1.4, 14.5), steelMat);
    roof.position.set(0, 17.8, 0);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(44.8, 0.35, 0.35), neonCoralMat);
    roofTrim.position.set(0, 17.1, 7.2);
    st.add(roof, roofTrim);

    // Giant Panoramic Center LED Screen + Twin Flanking Jumbotrons!
    const mainScreenTex = createStageVisualTexture('main');
    const mainScreenMat = new THREE.MeshBasicMaterial({ map: mainScreenTex });
    const centerLed = new THREE.Mesh(new THREE.PlaneGeometry(24, 11.5), mainScreenMat);
    centerLed.position.set(0, 9.4, -4.6);
    const wingL = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 9.0), mainScreenMat);
    wingL.position.set(-16.8, 8.8, -2.5);
    wingL.rotation.y = 0.22;
    const wingR = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 9.0), mainScreenMat);
    wingR.position.set(16.8, 8.8, -2.5);
    wingR.rotation.y = -0.22;
    st.add(centerLed, wingL, wingR);

    // Marquee Header Banner
    const mBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 3.2),
      new THREE.MeshBasicMaterial({ map: createFestivalBannerTexture('COACHELLA STAGE', 'MAIN STAGE · LIVE HEADLINER') })
    );
    mBanner.position.set(0, 19.6, 6.8);
    st.add(mBanner);

    // Sweeping Volumetric Concert Stage Beams!
    const beamGeo = new THREE.ConeGeometry(3.2, 24, 10, 1, true);
    beamGeo.translate(0, -12, 0);
    for (let b = 0; b < 6; b++) {
      const bCol = [0xff4da6, 0x38e8ff, 0xffd166][b % 3];
      const beam = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({
          color: bCol,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      beam.position.set(-15 + b * 6, 17.0, 5.8);
      st.add(beam);
      animatedBeams.push({ mesh: beam, phase: b * 0.9, speed: 1.1 });
    }
    root.add(st);

    // Lively Main Stage Crowd enjoying the headliner!
    addFestivalCrowd(-44, -22, 28, 34, 22, -Math.PI * 0.82);
  }

  // ── 4. OUTDOOR THEATRE (North-Center: lx = +36, lz = -58) ──────────────────
  {
    const ot = new THREE.Group();
    ot.position.set(36, 0, -58);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(28, 1.8, 10), stageDeckMat);
    deck.position.y = 0.9;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(28.5, 1.0, 10.5), steelMat);
    canopy.position.y = 12.2;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(28.8, 0.28, 0.28), neonGoldMat);
    trim.position.set(0, 11.7, 5.2);
    for (const sx of [-13.2, 13.2]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 12.2, 0.9), steelMat);
      col.position.set(sx, 6.1, -4.2);
      ot.add(col);
    }
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 8.2),
      new THREE.MeshBasicMaterial({ map: createStageVisualTexture('outdoor') })
    );
    screen.position.set(0, 6.6, -3.8);
    ot.add(deck, canopy, trim, screen);
    root.add(ot);
    registerCollider(cx + 36, cz - 58, 13.5, 4.8, 12, GROUND_Y);

    addFestivalCrowd(36, -34, 16, 22, 16, Math.PI);
  }

  // ── 5. SAHARA TENT (Iconic Mega Curved EDM Hangar — East Wing: lx = +60, lz = +14) ──
  {
    const sah = new THREE.Group();
    sah.position.set(60, 0, 12);
    sah.rotation.y = -Math.PI * 0.5; // Opens West toward the main polo field!

    // Arched Mega Hangar Roof (Half-Cylinder Shell, 34m wide x 24m deep x 14m tall!)
    const archShell = new THREE.Mesh(
      new THREE.CylinderGeometry(14.5, 14.5, 26, 20, 1, true, 0, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x1e1834, roughness: 0.45, metalness: 0.55, side: THREE.DoubleSide })
    );
    archShell.rotation.z = Math.PI * 0.5;
    archShell.rotation.y = Math.PI * 0.5;
    archShell.position.y = 0.2;
    sah.add(archShell);

    // 4 Glowing Neon-Cyan & Magenta Overhead LED Arch Rings inside the Sahara Tent!
    for (let r = 0; r < 4; r++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(13.8, 0.22, 8, 28, Math.PI),
        r % 2 === 0 ? neonCyanMat : neonPinkMat
      );
      ring.position.set(0, 0.2, -9.5 + r * 6.3);
      sah.add(ring);
    }

    // Elevated Sahara EDM DJ Stage & Visual Wall at the back of the hangar
    const djStage = new THREE.Mesh(new THREE.BoxGeometry(16, 1.8, 5.5), stageDeckMat);
    djStage.position.set(0, 0.9, -9.5);
    const djScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 8.5),
      new THREE.MeshBasicMaterial({ map: createStageVisualTexture('sahara') })
    );
    djScreen.position.set(0, 6.2, -12.0);
    const sBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 2.4),
      new THREE.MeshBasicMaterial({ map: createFestivalBannerTexture('SAHARA TENT', 'PROGRESSIVE HOUSE · EDM ARENA', ['#38e8ff', '#a855f7', '#ff2e97']) })
    );
    sBanner.position.set(0, 13.8, 12.8);
    sah.add(djStage, djScreen, sBanner);
    root.add(sah);

    addFestivalCrowd(58, 12, 18, 16, 18, Math.PI * 0.5);
  }

  // ── 6. MOJAVE / YUMA TENT (White Peaked Festival Tent — South-Center: lx = -8, lz = +56) ──
  {
    const tent = new THREE.Group();
    tent.position.set(-8, 0, 56);
    const peak = new THREE.Mesh(new THREE.ConeGeometry(13.5, 8.5, 8, 1, true), tentCanvasMat);
    peak.position.y = 8.4;
    tent.add(peak);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.4, 6), steelMat);
      pole.position.set(Math.cos(a) * 12.2, 2.2, Math.sin(a) * 12.2);
      tent.add(pole);
    }
    const yumaSign = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 2.1),
      new THREE.MeshBasicMaterial({ map: createFestivalBannerTexture('MOJAVE · YUMA', 'INDIE · UNDERGROUND HOUSE', ['#a855f7', '#ff6b52', '#ffd166']) })
    );
    yumaSign.position.set(0, 5.2, -12.4);
    yumaSign.rotation.y = Math.PI;
    tent.add(yumaSign);
    root.add(tent);
  }

  // ── 7. LE GRANDE WHEEL — THE ICONIC 42m COACHELLA FERRIS WHEEL (South-West Waterfront: lx = -66, lz = +42) ──
  const ferrisWheelSpin = new THREE.Group();
  {
    const fwBase = new THREE.Group();
    fwBase.position.set(-66, 0, 42);
    fwBase.rotation.y = Math.PI * 0.15;

    // Twin A-frame white-steel support legs rising to hub at y = 23m!
    const wheelHubY = 23.0;
    const wheelR = 18.5;
    const whiteSteelMat = new THREE.MeshStandardMaterial({ color: 0xf0f2f8, roughness: 0.3, metalness: 0.55 });
    for (const sz of [-2.4, 2.4]) {
      for (const tilt of [-0.28, 0.28]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 25.0, 8), whiteSteelMat);
        leg.position.set(tilt * 19.5, 11.8, sz);
        leg.rotation.z = tilt;
        fwBase.add(leg);
      }
    }

    ferrisWheelSpin.position.set(0, wheelHubY, 0);
    // Double structural outer rims + glowing pink/gold LED rims!
    for (const rz of [-1.4, 1.4]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.24, 8, 48), whiteSteelMat);
      rim.position.z = rz;
      const ledRim = new THREE.Mesh(new THREE.TorusGeometry(wheelR - 0.55, 0.14, 8, 48), rz > 0 ? neonPinkMat : neonGoldMat);
      ledRim.position.z = rz;
      ferrisWheelSpin.add(rim, ledRim);
    }
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.55, 0.16, 8, 36), neonCyanMat);
    ferrisWheelSpin.add(innerRim);

    // 16 Radial Spokes + 16 Pastel-Glowing Gondolas!
    const gondolaCols = [0xff5ca8, 0xff9f43, 0x38e8ff, 0xffd166, 0xa855f7];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, wheelR * 2, 5), whiteSteelMat);
      spoke.rotation.z = a;
      ferrisWheelSpin.add(spoke);

      const gx = Math.cos(a) * wheelR;
      const gy = Math.sin(a) * wheelR;
      const gond = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.9, 2.2),
        new THREE.MeshStandardMaterial({
          color: gondolaCols[i % gondolaCols.length],
          emissive: gondolaCols[i % gondolaCols.length],
          emissiveIntensity: 0.45,
          roughness: 0.3
        })
      );
      gond.position.set(gx, gy, 0);
      ferrisWheelSpin.add(gond);
    }
    fwBase.add(ferrisWheelSpin);
    root.add(fwBase);
  }

  // ── 8. SPECTRA RAINBOW LIGHT PAVILION (Iconic 20.5m Tall Cylindrical Stained-Glass Spiral Pavilion — Reference-Matched!) ──
  {
    const spectra = new THREE.Group();
    spectra.position.set(-4, 0.12, -2);
    const spH = 20.5;   // ~20m tall cylindrical rainbow light pavilion
    const spR = 7.2;    // 14.4m outer diameter
    const spCoreR = 3.6; // 7.2m inner cylindrical core
    const turns = 6.5;

    // Seamless 360° full-spectrum rainbow stained-glass gradient texture!
    const spCanvas = document.createElement('canvas');
    spCanvas.width = 512;
    spCanvas.height = 128;
    const spCtx = spCanvas.getContext('2d');
    for (let x = 0; x < 512; x++) {
      const hue = (x / 512) * 360;
      spCtx.fillStyle = `hsl(${hue}, 92%, 52%)`;
      spCtx.fillRect(x, 0, 2, 128);
    }
    const spRainbowTex = new THREE.CanvasTexture(spCanvas);
    spRainbowTex.wrapS = THREE.RepeatWrapping;
    spRainbowTex.colorSpace = THREE.SRGBColorSpace;

    const spWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f8fa, roughness: 0.28, metalness: 0.18 });
    const spOuterGlassMat = new THREE.MeshStandardMaterial({
      map: spRainbowTex,
      emissiveMap: spRainbowTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.36,
      transparent: true,
      opacity: 0.56,
      roughness: 0.12,
      metalness: 0.18,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const spCoreMat = new THREE.MeshStandardMaterial({
      map: spRainbowTex,
      emissiveMap: spRainbowTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.42,
      roughness: 0.25,
      metalness: 0.12
    });

    // Inner rainbow core cylinder + translucent outer rainbow stained-glass cylinder (leaving open ground-level doorway!)
    const coreCyl = new THREE.Mesh(new THREE.CylinderGeometry(spCoreR, spCoreR, spH - 0.4, 36), spCoreMat);
    coreCyl.position.y = spH * 0.5;
    const outerGlass = new THREE.Mesh(new THREE.CylinderGeometry(spR - 0.05, spR - 0.05, spH - 0.2, 48, 1, true), spOuterGlassMat);
    outerGlass.position.y = spH * 0.5;
    // White base plinth + top ring cap
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(spR + 0.18, spR + 0.25, 0.36, 48), spWhiteMat);
    baseRing.position.y = 0.18;
    const topRim = new THREE.Mesh(new THREE.TorusGeometry(spR, 0.16, 8, 48), spWhiteMat);
    topRim.rotation.x = Math.PI * 0.5;
    topRim.position.y = spH;
    spectra.add(coreCyl, outerGlass, baseRing, topRim);

    // 24 Crisp White Vertical Steel Mullions evenly spaced around the cylinder (exact grid from photo!)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const mull = new THREE.Mesh(new THREE.BoxGeometry(0.16, spH, 0.2), spWhiteMat);
      mull.position.set(Math.cos(a) * (spR + 0.02), spH * 0.5, Math.sin(a) * (spR + 0.02));
      mull.rotation.y = -a;
      spectra.add(mull);
    }

    // Continuous Helical White Exterior Structural Rib spiraling 6.5 turns up the facade (exact slanted bands from photo!)
    const helixPts = [];
    const totalHelixSegs = 160;
    for (let i = 0; i <= totalHelixSegs; i++) {
      const t = i / totalHelixSegs;
      const ang = t * turns * Math.PI * 2;
      const y = 0.35 + t * (spH - 0.55);
      helixPts.push(new THREE.Vector3(Math.cos(ang) * (spR + 0.06), y, Math.sin(ang) * (spR + 0.06)));
    }
    const helixCurve = new THREE.CatmullRomCurve3(helixPts);
    const helixTube = new THREE.Mesh(new THREE.TubeGeometry(helixCurve, 180, 0.14, 6, false), spWhiteMat);
    spectra.add(helixTube);

    // Interior White Spiral Walkway Ramp Plates + Handrails + 18 Visitors strolling inside (visible through the rainbow glass!)
    const rampSteps = 78;
    const rampMidR = (spCoreR + spR) * 0.5;
    const rampW = spR - spCoreR - 0.15;
    for (let i = 0; i < rampSteps; i++) {
      const t = i / rampSteps;
      const ang = t * turns * Math.PI * 2;
      const y = 0.4 + t * (spH - 1.2);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(rampW, 0.16, 1.35), spWhiteMat);
      seg.position.set(Math.cos(ang) * rampMidR, y, Math.sin(ang) * rampMidR);
      seg.rotation.y = -ang;
      seg.rotation.x = 0.085;
      spectra.add(seg);

      // Silhouetted festival visitors strolling at various heights inside the rainbow spiral ramp!
      if (i % 4 === 2 && i < rampSteps - 3) {
        const vR = spCoreR + 1.1 + (i % 3) * 0.65;
        const vis = createRealisticHuman({
          isFemale: i % 2 === 0,
          topColor: [0x1c1e26, 0xf2e8dc, 0x3b4d6b, 0xd94878][i % 4],
          bottomColor: 0x161820,
          outfit: 'casual',
          variant: i,
          shadow: false
        });
        vis.group.position.set(Math.cos(ang) * vR, y + 0.1, Math.sin(ang) * vR);
        vis.group.rotation.y = -ang + Math.PI;
        spectra.add(vis.group);
      }
    }

    // Crisp White Open Ground-Level Entrance Portal Box on South-East side (matches bottom-right of photo!)
    const entryPortal = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.35), spWhiteMat);
    entryPortal.position.set(Math.cos(0.45) * (spR + 0.1), 1.65, Math.sin(0.45) * (spR + 0.1));
    entryPortal.rotation.y = -0.45 + Math.PI * 0.5;
    spectra.add(entryPortal);

    root.add(spectra);
    registerCollider(cx - 4, cz - 2, spR + 0.3, spR + 0.3, spH + 1, GROUND_Y);
  }

  // ── 9. FLOATING RAINBOW BALLOON CHAIN (Iconic Coachella Sky Art soaring 34m high!) ──
  {
    const bCols = [0xff4d6d, 0xff9f43, 0xffd166, 0x2ee59d, 0x38e8ff, 0xa855f7, 0xff5ca8];
    for (let i = 0; i < 14; i++) {
      const bx = -24 + i * 3.8;
      const by = 14 + Math.sin((i / 13) * Math.PI) * 18;
      const bz = 14 + Math.cos(i * 0.5) * 4;
      const bMat = new THREE.MeshStandardMaterial({
        color: bCols[i % bCols.length],
        emissive: bCols[i % bCols.length],
        emissiveIntensity: 0.52,
        roughness: 0.2
      });
      const bal = new THREE.Mesh(new THREE.SphereGeometry(1.45, 12, 10), bMat);
      bal.position.set(bx, by, bz);
      root.add(bal);
      animatedBalloons.push({ mesh: bal, baseY: by, phase: i * 0.55 });
    }
  }

  // ── 10. INDIO CENTRAL MARKET & BEER GARDEN (Center-East: lx = +24, lz = +14) ──
  {
    const mkt = new THREE.Group();
    mkt.position.set(22, 0.12, 22);
    for (let i = 0; i < 4; i++) {
      const stall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 3.2), woodMat);
      stall.position.set(-9 + i * 6.2, 1.6, -5.5);
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, 0.28, 4.0),
        i % 2 === 0 ? neonCoralMat : neonGoldMat
      );
      awning.position.set(-9 + i * 6.2, 3.35, -5.0);
      mkt.add(stall, awning);
    }
    // Picnic tables & warm string lights
    for (let p = 0; p < 5; p++) {
      const tbl = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.78, 1.4), woodMat);
      tbl.position.set(-10 + p * 5.0, 0.4, 2.0);
      mkt.add(tbl);
    }
    const mktSign = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 2.0),
      new THREE.MeshBasicMaterial({ map: createFestivalBannerTexture('INDIO CENTRAL MARKET', 'FOOD · CRAFT COCKTAILS · SHADE LOUNGE') })
    );
    mktSign.position.set(0, 5.2, -5.5);
    mkt.add(mktSign);
    root.add(mkt);
  }

  scene.add(root);

  return {
    group: root,
    update(dt, elapsed, nightFactor, playerPos = null) {
      const dist = playerPos ? Math.hypot(playerPos.x - cx, playerPos.z - cz) : 0;
      if (dist > 480) return;

      // Rotate the iconic 42m Coachella Ferris Wheel smoothly!
      ferrisWheelSpin.rotation.z = elapsed * 0.14;

      // Sweep concert stage volumetric beams
      for (const b of animatedBeams) {
        b.mesh.rotation.z = Math.sin(elapsed * b.speed + b.phase) * 0.42;
        b.mesh.rotation.x = 0.28 + Math.cos(elapsed * 0.8 + b.phase) * 0.18;
      }

      // Gentle breeze drift on the floating rainbow balloon chain
      for (const bal of animatedBalloons) {
        bal.mesh.position.y = bal.baseY + Math.sin(elapsed * 1.3 + bal.phase) * 0.65;
      }

      // Lively dancing festival crowds (only when player is within 240m for performance!)
      if (dist < 240) {
        for (const d of animatedDancers) {
          const hop = Math.abs(Math.sin(elapsed * 6.2 + d.phase)) * 0.14;
          d.group.position.y = d.baseY + hop;
          d.armL.rotation.z = 0.35 + Math.sin(elapsed * 6.2 + d.phase) * 0.35;
          d.armR.rotation.z = -0.35 - Math.sin(elapsed * 6.2 + d.phase) * 0.35;
        }
      }
    }
  };
}
