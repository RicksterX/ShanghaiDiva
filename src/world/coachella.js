import * as THREE from 'three';
import { GROUND_Y, COACHELLA, SPECTRA_TOWER, registerCollider } from './config.js';
import { createDetailedHead, createRealisticHuman } from './humanFactory.js';
import { playNeuralVoice } from '../audio/voicePlayer.js';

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

export function buildCoachellaFestival(scene, soundEngine = null) {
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
  const animatedLasers = [];
  const animatedPyro = [];
  const fireworkShows = [];
  let yumaDiscoShark = null;
  let yumaMirrorball = null;
  let yumaRayFan = null;
  let astronautGroup = null;
  let astronautHead = null;
  let butterflyWingL = null;
  let butterflyWingR = null;
  const ferrisGondolas = [];
  const ferrisLedMats = [];
  let gagaVideoDisc = null;
  let gagaQueenFigure = null;
  const saharaKineticPods = [];
  let confettiInst = null;
  const confettiData = [];
  const stageFogClouds = [];
  const doLabMistDrops = [];
  const selfieFlashes = [];
  const selfieSpots = [];
  let lastSelfieChatTime = -20;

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
    [-76, -68], [-76, -40], [-76, -12], [-76, 16], [-76, 68],
    [76, -64], [76, -36], [76, -8], [76, 58],
    [-42, -12], [-20, -12], [20, -12], [42, -12],
    [-42, 12], [-20, 12], [20, 12], [42, 12],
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

  // ── 2. COACHELLA MAIN ENTRANCE ARCHWAY (South-East Main Gate: lx = +68, lz = +56) ──
  {
    const gate = new THREE.Group();
    gate.position.set(68, 0, 56);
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

  // ── 3. COACHELLA MAIN STAGE — LADY GAGA 2025 "MAYHEM IN THE DESERT" GOTHIC OPERA HOUSE (Es Devlin, 56m x 24m!) ──
  {
    const st = new THREE.Group();
    st.position.set(-46, 0, -52);
    st.rotation.y = Math.PI * 0.18; // Angled SE toward the massive central polo field!

    // Procedural High-Contrast Alexander McQueen Black-and-White Chessboard Stage Floor Texture!
    const chCan = document.createElement('canvas');
    chCan.width = 512;
    chCan.height = 512;
    const chCtx = chCan.getContext('2d');
    const sq = 64;
    for (let ry = 0; ry < 8; ry++) {
      for (let rx = 0; rx < 8; rx++) {
        chCtx.fillStyle = (rx + ry) % 2 === 0 ? '#f0ede6' : '#0f0e14';
        chCtx.fillRect(rx * sq, ry * sq, sq, sq);
      }
    }
    const chessTex = new THREE.CanvasTexture(chCan);
    chessTex.wrapS = THREE.RepeatWrapping;
    chessTex.wrapT = THREE.RepeatWrapping;
    chessTex.repeat.set(3, 1.5);
    chessTex.colorSpace = THREE.SRGBColorSpace;

    // Procedural Gothic Crimson & Gold "MAYHEM" Opera Backdrop LED Visual Texture!
    const gmCan = document.createElement('canvas');
    gmCan.width = 512;
    gmCan.height = 256;
    const gmCtx = gmCan.getContext('2d');
    const gmGrad = gmCtx.createRadialGradient(256, 128, 16, 256, 128, 250);
    gmGrad.addColorStop(0, '#ff1e38');
    gmGrad.addColorStop(0.45, '#7a0518');
    gmGrad.addColorStop(0.8, '#1b0309');
    gmGrad.addColorStop(1, '#080306');
    gmCtx.fillStyle = gmGrad;
    gmCtx.fillRect(0, 0, 512, 256);
    // Gothic cathedral stained-glass rose window arches on LED wall!
    gmCtx.strokeStyle = 'rgba(255, 205, 115, 0.72)';
    gmCtx.lineWidth = 4;
    gmCtx.beginPath();
    gmCtx.arc(256, 128, 92, 0, Math.PI * 2);
    gmCtx.stroke();
    gmCtx.beginPath();
    gmCtx.arc(256, 128, 62, 0, Math.PI * 2);
    gmCtx.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      gmCtx.beginPath();
      gmCtx.moveTo(256, 128);
      gmCtx.lineTo(256 + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
      gmCtx.stroke();
    }
    gmCtx.fillStyle = '#fff1d6';
    gmCtx.font = 'bold 54px Georgia, serif';
    gmCtx.textAlign = 'center';
    gmCtx.fillText('MAYHEM', 256, 144);
    gmCtx.font = 'bold 18px "Helvetica Neue", Arial, sans-serif';
    gmCtx.fillStyle = '#ff9aa8';
    gmCtx.fillText('THE ART OF PERSONAL CHAOS · COACHELLA 2025', 256, 226);
    const gagaLedTex = new THREE.CanvasTexture(gmCan);
    gagaLedTex.colorSpace = THREE.SRGBColorSpace;

    const gothicStoneMat = new THREE.MeshStandardMaterial({ color: 0x2a242b, roughness: 0.72, metalness: 0.22 });
    const gothicTrimMat = new THREE.MeshStandardMaterial({ color: 0x453b42, roughness: 0.58, metalness: 0.3 });
    const velvetRedMat = new THREE.MeshStandardMaterial({
      color: 0xa6081c,
      emissive: 0x4a020c,
      emissiveIntensity: 0.55,
      roughness: 0.55
    });
    const crimsonGlowMat = new THREE.MeshBasicMaterial({ color: 0xff1e38 });
    const operaGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe6be70,
      emissive: 0xb87b22,
      emissiveIntensity: 0.52,
      roughness: 0.3,
      metalness: 0.85
    });
    const chessFloorMat = new THREE.MeshStandardMaterial({ map: chessTex, roughness: 0.35, metalness: 0.14 });

    // 1) Monumental Chessboard Stage Deck (40m x 16m) + Extended 13m T-Shaped Gothic Catwalk Runway!
    const deckBase = new THREE.Mesh(new THREE.BoxGeometry(40, 2.2, 16), gothicStoneMat);
    deckBase.position.set(0, 1.1, 0);
    const deckChess = new THREE.Mesh(new THREE.PlaneGeometry(38.8, 15.2), chessFloorMat);
    deckChess.rotation.x = -Math.PI * 0.5;
    deckChess.position.set(0, 2.24, 0);
    const catwalkBase = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.1, 13.5), gothicStoneMat);
    catwalkBase.position.set(0, 1.05, 14.5);
    const catwalkChess = new THREE.Mesh(new THREE.PlaneGeometry(6.0, 13.2), chessFloorMat);
    catwalkChess.rotation.x = -Math.PI * 0.5;
    catwalkChess.position.set(0, 2.14, 14.5);
    const catwalkTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 13.6), crimsonGlowMat);
    catwalkTrimL.position.set(-3.2, 2.14, 14.5);
    const catwalkTrimR = catwalkTrimL.clone();
    catwalkTrimR.position.x = 3.2;
    st.add(deckBase, deckChess, catwalkBase, catwalkChess, catwalkTrimL, catwalkTrimR);
    registerCollider(cx - 46, cz - 52, 24, 8, 22, GROUND_Y);

    // 2) Towering 2-Story Gothic Opera House / Colosseum Proscenium Arch & Flanking Box Loggias!
    for (const side of [-1, 1]) {
      // Colosseum-style 2-tier arched opera box tower flanking the main stage (x = ±15.5m)
      const tower = new THREE.Mesh(new THREE.BoxGeometry(9.2, 19.5, 11.5), gothicStoneMat);
      tower.position.set(side * 16.5, 9.75, -1.8);
      st.add(tower);

      // 2 tiers × 2 illuminated crimson opera-house arched boxes per side!
      for (let tier = 0; tier < 2; tier++) {
        const ty = 5.6 + tier * 7.2;
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.55, 12.0), gothicTrimMat);
        cornice.position.set(side * 16.5, ty + 3.4, -1.8);
        st.add(cornice);

        for (const bxOff of [-2.2, 2.2]) {
          const boxGlow = new THREE.Mesh(
            new THREE.PlaneGeometry(3.1, 4.4),
            new THREE.MeshBasicMaterial({ color: tier === 0 ? 0x990b1f : 0xc9142c })
          );
          boxGlow.position.set(side * 16.5 + bxOff, ty, 4.02);
          const archTop = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.22, 6, 14, Math.PI), operaGoldMat);
          archTop.position.set(side * 16.5 + bxOff, ty + 2.1, 4.06);
          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.8, 8), gothicTrimMat);
          pillar.position.set(side * 16.5 + bxOff - 1.65, ty, 4.1);
          st.add(boxGlow, archTop, pillar);
        }
      }

      // Massive Flanking Panoramic Wing IMAG LED Screens (10.5m x 10.0m, extending total span to 56m!)
      const imagFrame = new THREE.Mesh(new THREE.BoxGeometry(11.0, 10.6, 0.65), gothicStoneMat);
      imagFrame.position.set(side * 26.8, 9.2, 0.4);
      imagFrame.rotation.y = -side * 0.24;
      const imagLed = new THREE.Mesh(
        new THREE.PlaneGeometry(10.2, 9.6),
        new THREE.MeshBasicMaterial({ map: gagaLedTex })
      );
      imagLed.position.set(0, 0, 0.36);
      imagFrame.add(imagLed);
      st.add(imagFrame);
    }

    // Grand Classical Opera House Proscenium Entablature & Stepped Crown Parapet (clean, symmetrical, no spikes!)
    const entablature = new THREE.Mesh(new THREE.BoxGeometry(43.0, 2.2, 13.0), gothicStoneMat);
    entablature.position.set(0, 20.4, -1.5);
    const goldFrieze = new THREE.Mesh(new THREE.BoxGeometry(43.4, 0.36, 0.36), operaGoldMat);
    goldFrieze.position.set(0, 19.4, 5.1);
    const crownLedge = new THREE.Mesh(new THREE.BoxGeometry(44.2, 0.65, 13.6), gothicTrimMat);
    crownLedge.position.set(0, 21.8, -1.5);
    const crownCrest = new THREE.Mesh(new THREE.BoxGeometry(24.0, 1.1, 2.2), gothicStoneMat);
    crownCrest.position.set(0, 22.65, 3.8);
    const crownGoldTop = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.24, 2.35), operaGoldMat);
    crownGoldTop.position.set(0, 23.25, 3.8);
    st.add(entablature, goldFrieze, crownLedge, crownCrest, crownGoldTop);

    // Giant Upstage Gothic Cathedral LED Wall (24m x 15.5m)
    const upstageLed = new THREE.Mesh(
      new THREE.PlaneGeometry(24.0, 15.5),
      new THREE.MeshBasicMaterial({ map: gagaLedTex })
    );
    upstageLed.position.set(0, 10.6, -6.2);
    st.add(upstageLed);

    // Glowing "COACHELLA · MAYHEM IN THE DESERT" Opera Marquee
    const mBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(22.0, 2.8),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('COACHELLA · MAYHEM', 'LADY GAGA · GOTHIC OPERA HOUSE 2025', ['#ff1e38', '#e6be70', '#ff4da6'])
      })
    );
    mBanner.position.set(0, 20.5, 5.2);
    st.add(mBanner);

    // 3) ES DEVLIN'S FLOATING KINETIC VIDEO-DISC HALO ROOF (11m Glowing Eclipse Disc hovering overhead!)
    const vDisc = new THREE.Group();
    vDisc.position.set(0, 16.6, 2.2);
    const discPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.6, 0.32, 32),
      new THREE.MeshStandardMaterial({
        color: 0x1a060b,
        emissive: 0xff1e38,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.75
      })
    );
    const discRim = new THREE.Mesh(new THREE.TorusGeometry(5.65, 0.22, 8, 36), operaGoldMat);
    discRim.rotation.x = Math.PI * 0.5;
    vDisc.add(discPlate, discRim);
    st.add(vDisc);
    gagaVideoDisc = vDisc;

    // 4) THE ICONIC 3-STORY SCARLET VELVET HOOP-SKIRT BIRD CAGE & LADY GAGA ("Bloody Mary / Abracadabra")!
    const cageGroup = new THREE.Group();
    cageGroup.position.set(0, 2.24, 0.5);

    // Sweeping Scarlet Velvet Drapery Skirt & Open Structural Steel Birdcage Hoops (7.4m tall!)
    const cageH = 7.2;
    for (let r = 0; r < 5; r++) {
      const u = r / 4;
      const rad = THREE.MathUtils.lerp(4.4, 1.35, u);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.11, 6, 24), steelMat);
      hoop.rotation.x = Math.PI * 0.5;
      hoop.position.y = 0.6 + u * (cageH - 0.8);
      cageGroup.add(hoop);
    }
    // 10 Curved Wrought-Iron Birdcage Bars
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, cageH + 0.5, 5), steelMat);
      bar.position.set(Math.cos(a) * 2.85, cageH * 0.5, Math.sin(a) * 2.85);
      bar.rotation.z = Math.cos(a) * 0.36;
      bar.rotation.x = -Math.sin(a) * 0.36;
      cageGroup.add(bar);
    }
    // Sweeping Scarlet Velvet Outer Drapery Panels (framing the back & sides so dancers inside the cage are clearly visible!)
    const velvetCloak = new THREE.Mesh(
      new THREE.CylinderGeometry(1.38, 4.55, cageH, 20, 1, true, Math.PI * 0.35, Math.PI * 1.3),
      velvetRedMat
    );
    velvetCloak.position.y = cageH * 0.5;
    cageGroup.add(velvetCloak);

    // 5 Trapped Gothic Backup Dancers performing INSIDE the Giant Scarlet Hoop-Skirt Cage!
    for (let d = 0; d < 5; d++) {
      const a = -Math.PI * 0.35 + (d / 4) * Math.PI * 0.7;
      const cd = createRealisticHuman({
        topColor: d % 2 === 0 ? 0x111015 : 0xf4eee6,
        bottomColor: 0x0d0c12,
        outfit: 'party',
        variant: 20 + d,
        shadow: false
      });
      cd.group.position.set(Math.sin(a) * 2.1, 0, Math.cos(a) * 2.1);
      cageGroup.add(cd.group);
      animatedDancers.push({ group: cd.group, armL: cd.leftArm, armR: cd.rightArm, baseY: 0, phase: d * 1.2 });
    }

    // LADY GAGA Sovereignly Perched Atop the 3-Story Scarlet Velvet Cage (y = 7.3m above stage!)
    const gaga = createRealisticHuman({
      topColor: 0xc80a22,
      bottomColor: 0x8c0416,
      hairColor: 0xf7f2d0, // Iconic platinum blonde!
      outfit: 'party',
      isFemale: true,
      variant: 1,
      shadow: false
    });
    gaga.group.position.set(0, cageH + 0.05, 0);
    gaga.group.scale.setScalar(1.32); // Heroic theatrical presence!
    // Dramatic Elizabethan Scarlet Ruffled Collar & Spiky Gothic Gold Crown!
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.32, 0.38, 12, 1, true), velvetRedMat);
    collar.position.y = 1.46;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 6), operaGoldMat);
    crown.position.y = 1.92;
    gaga.group.add(collar, crown);
    cageGroup.add(gaga.group);
    gagaQueenFigure = gaga;

    // Blood-Red Overhead God-Ray Spotlight shining directly down onto Lady Gaga!
    const godRay = new THREE.Mesh(
      new THREE.ConeGeometry(4.8, 15.0, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xff1e38,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );
    godRay.position.set(0, 9.2, 0);
    cageGroup.add(godRay);
    st.add(cageGroup);

    // 5) 6 Living Chess-Piece Gothic Backup Dancers performing down the Black-and-White Catwalk!
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const dancer = createRealisticHuman({
        topColor: i % 2 === 0 ? 0xf2efe8 : 0x141219,
        bottomColor: i % 2 === 0 ? 0x141219 : 0x990b1f,
        outfit: 'party',
        variant: 30 + i,
        shadow: false
      });
      dancer.group.position.set(side * 1.75, 2.15, 9.5 + row * 3.8);
      st.add(dancer.group);
      animatedDancers.push({ group: dancer.group, armL: dancer.leftArm, armR: dancer.rightArm, baseY: 2.15, phase: i * 0.9 });
    }

    // Sweeping Gothic Crimson & Gold Volumetric Opera Stage Beams!
    const beamGeo = new THREE.ConeGeometry(3.0, 22, 10, 1, true);
    beamGeo.translate(0, -11, 0);
    for (let b = 0; b < 6; b++) {
      const bCol = [0xff1e38, 0xffd166, 0xfff0e6][b % 3];
      const beam = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({
          color: bCol,
          transparent: true,
          opacity: 0.16,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      beam.position.set(-14 + b * 5.6, 19.2, 4.8);
      st.add(beam);
      animatedBeams.push({ mesh: beam, phase: b * 0.9, speed: 1.05 });
    }
    root.add(st);

    // Lively Main Stage Crowd surrounding the Gothic Catwalk!
    addFestivalCrowd(-36, -20, 28, 30, 22, -Math.PI * 0.82);
  }

  // ── 4. OUTDOOR THEATRE — AUTHENTIC COACHELLA 2ND HEADLINE STAGE (44m Winged Span, Curved Arch & 3-Screen IMAG!) ──
  {
    const ot = new THREE.Group();
    ot.position.set(36, 0, -58);

    // 1) Wide Headline Performance Deck (38m wide x 13m deep) + Front Subwoofer Wall
    const deck = new THREE.Mesh(new THREE.BoxGeometry(38, 2.1, 13), stageDeckMat);
    deck.position.y = 1.05;
    ot.add(deck);

    const subMat = new THREE.MeshStandardMaterial({ color: 0x0e1017, roughness: 0.75, metalness: 0.3 });
    for (let i = 0; i < 8; i++) {
      const sub = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 1.3), subMat);
      sub.position.set(-14 + i * 4.0, 0.68, 6.75);
      ot.add(sub);
    }
    const lipTrim = new THREE.Mesh(new THREE.BoxGeometry(38.2, 0.16, 0.16), neonGoldMat);
    lipTrim.position.set(0, 2.12, 6.52);
    ot.add(lipTrim);

    // 2) Sweeping Curved Arched Roof Canopy (28m center span curving up to 16.8m!)
    const archSegs = 12;
    const archW = 28;
    for (let i = 0; i < archSegs; i++) {
      const u0 = i / archSegs;
      const u1 = (i + 1) / archSegs;
      const x0 = (u0 - 0.5) * archW;
      const x1 = (u1 - 0.5) * archW;
      const y0 = 14.2 + Math.sin(u0 * Math.PI) * 2.6;
      const y1 = 14.2 + Math.sin(u1 * Math.PI) * 2.6;
      const segW = Math.hypot(x1 - x0, y1 - y0) + 0.12;
      const ang = Math.atan2(y1 - y0, x1 - x0);
      const mx = (x0 + x1) * 0.5;
      const my = (y0 + y1) * 0.5;

      const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.72, 13.4), steelMat);
      roofPanel.position.set(mx, my, 0);
      roofPanel.rotation.z = ang;
      ot.add(roofPanel);

      // Glowing golden-coral LED fascia ribbon along the front curved arch!
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.24, 0.24), i % 2 === 0 ? neonGoldMat : neonCoralMat);
      fascia.position.set(mx, my - 0.36, 6.75);
      fascia.rotation.z = ang;
      ot.add(fascia);
    }

    // 3) Heavy-Duty Steel Box-Truss Wing Towers + Diagonal Structural Braces (total 44m span!)
    for (const side of [-1, 1]) {
      // Main vertical tower legs supporting the curved canopy
      for (const tz of [-5.6, 5.2]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.85, 14.4, 0.85), steelMat);
        leg.position.set(side * 13.8, 7.2, tz);
        ot.add(leg);
      }
      // Outer angled wing truss frame (extending out to ±22m!)
      const outerTower = new THREE.Mesh(new THREE.BoxGeometry(0.9, 13.0, 0.9), steelMat);
      outerTower.position.set(side * 21.8, 6.5, -1.8);
      const topWingBeam = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.7, 0.9), steelMat);
      topWingBeam.position.set(side * 17.8, 12.8, -1.8);
      topWingBeam.rotation.z = -side * 0.12;
      const diagBrace = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.5, 0.45), steelMat);
      diagBrace.position.set(side * 17.8, 8.8, -1.8);
      diagBrace.rotation.z = side * 0.62;
      ot.add(outerTower, topWingBeam, diagBrace);

      // Hanging Curved "Banana" Line-Array PA Speaker Clusters (7 stacked cabinets per side!)
      for (let k = 0; k < 7; k++) {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 1.05), subMat);
        cab.position.set(side * 12.2, 12.6 - k * 0.64, 4.4 - k * 0.14);
        cab.rotation.x = k * 0.06;
        ot.add(cab);
      }

      // Vertical Solaris Blinder / Strobe Light Bars on inner wing columns!
      for (let b = 0; b < 5; b++) {
        const blinder = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.55, 0.25),
          b % 2 === 0 ? neonGoldMat : neonCyanMat
        );
        blinder.position.set(side * 13.8, 4.2 + b * 2.1, 5.7);
        ot.add(blinder);
      }
    }

    // 4) Panoramic 3-Screen Digital Scenic LED System (Recessed Main Wall + 2 Angled Side-Wing IMAG Screens!)
    const outdoorVisualTex = createStageVisualTexture('outdoor');
    const centerScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(23.5, 10.2),
      new THREE.MeshBasicMaterial({ map: outdoorVisualTex })
    );
    centerScreen.position.set(0, 7.6, -5.2);
    ot.add(centerScreen);

    for (const side of [-1, 1]) {
      const imagFrame = new THREE.Mesh(new THREE.BoxGeometry(9.6, 7.8, 0.45), steelMat);
      imagFrame.position.set(side * 18.2, 7.4, -1.2);
      imagFrame.rotation.y = -side * 0.26;
      const imagScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(9.0, 7.2),
        new THREE.MeshBasicMaterial({ map: outdoorVisualTex })
      );
      imagScreen.position.set(0, 0, 0.26);
      imagFrame.add(imagScreen);
      ot.add(imagFrame);
    }

    // Illuminated Overhead "OUTDOOR THEATRE" Crown Marquee atop the curved arch!
    const otBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(17.5, 2.5),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('OUTDOOR THEATRE', 'COACHELLA LIVE · INDIE & FUNK HEADLINERS', ['#ffd166', '#ff6b52', '#ff4da6'])
      })
    );
    otBanner.position.set(0, 17.8, 6.4);
    ot.add(otBanner);

    // 5) Live 4-Piece Indie-Funk Band Performing on the Stage Deck!
    const bandSpecs = [
      { x: 0, z: 2.2, col: 0xffd166, variant: 3 },    // Lead Vocalist at front mic
      { x: -5.2, z: 1.0, col: 0x38e8ff, variant: 7 }, // Lead Guitarist
      { x: 5.2, z: 1.0, col: 0xff4da6, variant: 11 }, // Bassist
      { x: 0, z: -2.2, col: 0xff6b52, variant: 15 }   // Drummer on riser
    ];
    const drumRiser = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.7, 2.8), steelMat);
    drumRiser.position.set(0, 2.45, -2.2);
    ot.add(drumRiser);
    for (let i = 0; i < bandSpecs.length; i++) {
      const bs = bandSpecs[i];
      const by = i === 3 ? 2.8 : 2.1;
      const mus = createRealisticHuman({
        topColor: bs.col,
        bottomColor: 0x161822,
        outfit: 'street',
        variant: bs.variant,
        shadow: false
      });
      mus.group.position.set(bs.x, by, bs.z);
      ot.add(mus.group);
      animatedDancers.push({ group: mus.group, armL: mus.leftArm, armR: mus.rightArm, baseY: by, phase: i * 1.4 });
    }

    root.add(ot);
    registerCollider(cx + 36, cz - 58, 21.5, 6.5, 16, GROUND_Y);

    addFestivalCrowd(36, -34, 16, 22, 16, Math.PI);
  }

  // ── 5. SAHARA TENT — 2024–2025 MEGA-HANGAR ARENA (32m x 32m x 16.5m, 9 Steel Arch Ribs, Solar System Light Pods & Winged LED Wall!) ──
  {
    const sah = new THREE.Group();
    sah.position.set(58, 0, 12);
    sah.rotation.y = -Math.PI * 0.5; // Opens West toward the main polo field!

    const hangarR = 16.2;
    const hangarLen = 32;
    const hangarMat = new THREE.MeshStandardMaterial({
      color: 0x151226,
      roughness: 0.42,
      metalness: 0.62,
      side: THREE.DoubleSide
    });
    const ribSteelMat = new THREE.MeshStandardMaterial({ color: 0x262c3a, roughness: 0.38, metalness: 0.82 });
    const subMat = new THREE.MeshStandardMaterial({ color: 0x0d0f16, roughness: 0.75, metalness: 0.3 });

    // 1) Colossal Half-Cylinder Tent Shell: Crisp White Exterior Membrane + Dark Blackout Interior!
    const outerWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6fa,
      roughness: 0.52,
      metalness: 0.08,
      side: THREE.FrontSide
    });
    const innerDarkMat = new THREE.MeshStandardMaterial({
      color: 0x141224,
      roughness: 0.45,
      metalness: 0.55,
      side: THREE.BackSide
    });
    const archOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(hangarR, hangarR, hangarLen, 26, 1, true, 0, Math.PI),
      outerWhiteMat
    );
    archOuter.rotation.z = Math.PI * 0.5;
    archOuter.rotation.y = Math.PI * 0.5;
    archOuter.position.y = 0.2;

    const archInner = new THREE.Mesh(
      new THREE.CylinderGeometry(hangarR - 0.14, hangarR - 0.14, hangarLen - 0.1, 26, 1, true, 0, Math.PI),
      innerDarkMat
    );
    archInner.rotation.z = Math.PI * 0.5;
    archInner.rotation.y = Math.PI * 0.5;
    archInner.position.y = 0.2;
    sah.add(archOuter, archInner);

    // 9 Heavy-Duty Structural Steel Arch Ribs + Inner Glowing Pixel-Mapped Neon LED Arches!
    const archCols = [neonCyanMat, neonPinkMat, neonGoldMat];
    for (let r = 0; r < 9; r++) {
      const rz = -14.8 + (r / 8) * 29.6;
      const outerRib = new THREE.Mesh(
        new THREE.TorusGeometry(hangarR + 0.28, 0.34, 6, 30, Math.PI),
        ribSteelMat
      );
      outerRib.position.set(0, 0.2, rz);
      const innerLedRib = new THREE.Mesh(
        new THREE.TorusGeometry(hangarR - 0.55, 0.16, 6, 30, Math.PI),
        archCols[r % archCols.length]
      );
      innerLedRib.position.set(0, 0.2, rz);
      sah.add(outerRib, innerLedRib);
    }

    // 2) Overhead "Solar System" Kinetic Light Pods & Linear Finger-Truss Bridges!
    const podConfigs = [
      { z: -4.5, y: 12.6, r: 3.4, col: 0x00f0ff },
      { z: 3.2,  y: 13.0, r: 4.2, col: 0xff2e97 },
      { z: 10.2, y: 12.4, r: 3.0, col: 0x39ff14 }
    ];
    for (let p = 0; p < podConfigs.length; p++) {
      const pc = podConfigs[p];
      const pod = new THREE.Group();
      pod.position.set(0, pc.y, pc.z);
      const ringMat = new THREE.MeshBasicMaterial({ color: pc.col });
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(pc.r, 0.14, 8, 28), ringMat);
      outerRing.rotation.x = Math.PI * 0.5;
      const innerSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.75, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      pod.add(outerRing, innerSphere);
      sah.add(pod);
      saharaKineticPods.push({ group: pod, baseY: pc.y, phase: p * 1.9 });
    }

    // Twin Overhead Linear Finger-Truss Bridges with Glowing Strobe Nodes extending over dancefloor!
    for (const sx of [-6.4, 6.4]) {
      const fTruss = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 22), ribSteelMat);
      fTruss.position.set(sx, 12.8, 0.5);
      sah.add(fTruss);
      for (let n = 0; n < 7; n++) {
        const node = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.22, 0.65),
          n % 2 === 0 ? neonCyanMat : neonPinkMat
        );
        node.position.set(sx, 12.45, -8.5 + n * 3.0);
        sah.add(node);
      }
    }

    // 3) Massive Sweeping Wing-Shaped Panoramic LED Backdrop filling the entire hangar back arch!
    const sahVisualTex = createStageVisualTexture('sahara');
    const sahVisualMat = new THREE.MeshBasicMaterial({ map: sahVisualTex });
    const centerWall = new THREE.Mesh(new THREE.PlaneGeometry(19.5, 10.8), sahVisualMat);
    centerWall.position.set(0, 7.0, -14.2);
    sah.add(centerWall);
    for (const side of [-1, 1]) {
      const wingLed = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 8.8), sahVisualMat);
      wingLed.position.set(side * 12.2, 6.2, -12.4);
      wingLed.rotation.y = -side * 0.42;
      const wingTrim = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.16, 0.16), side > 0 ? neonCyanMat : neonPinkMat);
      wingTrim.position.set(0, 4.45, 0.08);
      wingLed.add(wingTrim);
      sah.add(wingLed);

      // Suspended Curved Line-Array PA Speaker Clusters flanking the stage!
      for (let k = 0; k < 6; k++) {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 0.95), subMat);
        cab.position.set(side * 9.8, 11.4 - k * 0.58, -9.2 - k * 0.12);
        cab.rotation.x = k * 0.06;
        sah.add(cab);
      }
    }

    // 4) Superstar Floating EDM DJ Monolith + Hands-Up Live DJ + Front Bass Subwoofer Wall!
    const djStage = new THREE.Mesh(new THREE.BoxGeometry(22, 2.0, 6.5), stageDeckMat);
    djStage.position.set(0, 1.0, -11.2);
    const djMonolith = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.35, 1.6), ribSteelMat);
    djMonolith.position.set(0, 2.68, -9.6);
    const djEqPanel = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.05), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    djEqPanel.position.set(0, 2.68, -8.78);
    sah.add(djStage, djMonolith, djEqPanel);

    // Front Stacked Bass Subwoofers
    for (let i = 0; i < 6; i++) {
      const sub = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.25, 1.2), subMat);
      sub.position.set(-8.5 + i * 3.4, 0.62, -7.6);
      sah.add(sub);
    }

    // Hands-Up Superstar EDM DJ hyping the Sahara Arena!
    const sahDj = createRealisticHuman({
      topColor: 0x12141e,
      bottomColor: 0x0c0e14,
      outfit: 'street',
      variant: 9,
      shadow: false
    });
    sahDj.group.position.set(0, 2.0, -10.5);
    sahDj.group.scale.setScalar(1.18);
    sah.add(sahDj.group);
    animatedDancers.push({ group: sahDj.group, armL: sahDj.leftArm, armR: sahDj.rightArm, baseY: 2.0, phase: 0.7 });

    const sBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(16.5, 2.6),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('SAHARA TENT', 'COACHELLA 2025 · EDM & HIP-HOP ARENA', ['#00f0ff', '#a855f7', '#ff2e97'])
      })
    );
    sBanner.position.set(0, 15.8, 16.0);
    sah.add(sBanner);
    root.add(sah);

    addFestivalCrowd(50, 12, 22, 18, 20, Math.PI * 0.5);
  }

  // ── 6. YUMA TENT — WALK-IN UNDERGROUND HOUSE PAVILION & ICONIC DISCO SHARK! (lx = +2, lz = +56) ──
  {
    const yW = 36;
    const yD = 28;
    const yWallH = 7.4;
    const yRidgeH = 11.8;
    const yCx = 2;
    const yCz = 56;

    // Procedural Mirrorball Faceted Silver Tile Texture (for Giant Disco Shark & Center Mirrorball!)
    const mCanvas = document.createElement('canvas');
    mCanvas.width = 256;
    mCanvas.height = 256;
    const mCtx = mCanvas.getContext('2d');
    mCtx.fillStyle = '#8fa8bd';
    mCtx.fillRect(0, 0, 256, 256);
    for (let ry = 0; ry < 256; ry += 8) {
      for (let rx = 0; rx < 256; rx += 8) {
        const v = Math.abs(Math.sin(rx * 12.9 + ry * 78.2) * 43758) % 1;
        const lum = Math.floor(135 + v * 120);
        mCtx.fillStyle = v > 0.82 ? '#e6fbff' : `rgb(${lum},${lum + 10},${Math.min(255, lum + 22)})`;
        mCtx.fillRect(rx + 1, ry + 1, 6, 6);
      }
    }
    const mirrorTex = new THREE.CanvasTexture(mCanvas);
    mirrorTex.wrapS = THREE.RepeatWrapping;
    mirrorTex.wrapT = THREE.RepeatWrapping;
    mirrorTex.repeat.set(3, 2);
    mirrorTex.colorSpace = THREE.SRGBColorSpace;

    // Procedural Dark Indigo Starry Mirrorball-Reflection Ceiling Texture!
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 512;
    sCanvas.height = 512;
    const sCtx = sCanvas.getContext('2d');
    const sGrad = sCtx.createLinearGradient(0, 0, 0, 512);
    sGrad.addColorStop(0, '#040916');
    sGrad.addColorStop(0.5, '#071329');
    sGrad.addColorStop(1, '#040916');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 650; i++) {
      const sx = (Math.abs(Math.sin(i * 19.3) * 43758) % 1) * 512;
      const sy = (Math.abs(Math.cos(i * 31.7) * 24634) % 1) * 512;
      const r = 0.8 + (i % 4) * 0.65;
      sCtx.fillStyle = i % 5 === 0 ? '#7df9ff' : i % 7 === 0 ? '#ffd8f4' : '#ffffff';
      sCtx.beginPath();
      sCtx.arc(sx, sy, r, 0, Math.PI * 2);
      sCtx.fill();
    }
    const starCeilTex = new THREE.CanvasTexture(sCanvas);
    starCeilTex.wrapS = THREE.RepeatWrapping;
    starCeilTex.wrapT = THREE.RepeatWrapping;
    starCeilTex.repeat.set(3, 2);
    starCeilTex.colorSpace = THREE.SRGBColorSpace;

    const tent = new THREE.Group();
    tent.position.set(yCx, 0, yCz);

    const yumaBlackMat = new THREE.MeshStandardMaterial({ color: 0x0b0e18, roughness: 0.78, metalness: 0.25, side: THREE.DoubleSide });
    const yumaStarMat = new THREE.MeshStandardMaterial({
      map: starCeilTex,
      emissiveMap: starCeilTex,
      emissive: new THREE.Color(0x9cecff),
      emissiveIntensity: 0.95,
      roughness: 0.5,
      side: THREE.DoubleSide
    });
    const yumaFloorMat = new THREE.MeshStandardMaterial({ color: 0x1b171b, roughness: 0.42, metalness: 0.22 });
    const discoMirrorMat = new THREE.MeshStandardMaterial({
      map: mirrorTex,
      emissiveMap: mirrorTex,
      emissive: new THREE.Color(0x9be8ff),
      emissiveIntensity: 0.55,
      roughness: 0.14,
      metalness: 0.92
    });
    const yumaCyanTubeMat = new THREE.MeshBasicMaterial({ color: 0x8ef7ff });
    const yumaPinkTubeMat = new THREE.MeshBasicMaterial({ color: 0xff45a8 });

    // 1) Dark Hardwood Club Dancefloor (walk-in!)
    const yFloor = new THREE.Mesh(new THREE.BoxGeometry(yW - 0.4, 0.18, yD - 0.4), yumaFloorMat);
    yFloor.position.set(0, 0.12, 0);
    yFloor.receiveShadow = true;
    tent.add(yFloor);

    // 2) Authentic White-Exterior / Blackout-Interior Warehouse Tent Walls + Sealed Gable Ends!
    const yumaOuterWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf3f5f9, roughness: 0.52, metalness: 0.08 });
    const addDoubleFacedWall = (w, h, d, x, y, z) => {
      // Crisp white exterior shell + pitch-black blackout interior liner!
      const outer = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), yumaOuterWhiteMat);
      outer.position.set(x, y, z);
      tent.add(outer);
    };
    addDoubleFacedWall(yW, yWallH, 0.55, 0, yWallH * 0.5, yD * 0.5);
    addDoubleFacedWall(0.55, yWallH, yD, -yW * 0.5, yWallH * 0.5, 0);
    addDoubleFacedWall(0.55, yWallH, yD, yW * 0.5, yWallH * 0.5, 0);
    // North Entrance Side Panels flanking a sleek 8m walk-in club entrance portal
    addDoubleFacedWall(14, yWallH, 0.55, -11, yWallH * 0.5, -yD * 0.5);
    addDoubleFacedWall(14, yWallH, 0.55, 11, yWallH * 0.5, -yD * 0.5);
    addDoubleFacedWall(8.4, yWallH - 3.8, 0.55, 0, 3.8 + (yWallH - 3.8) * 0.5, -yD * 0.5);

    // Pitch-black acoustic blackout drapery lining ALL interior walls (no light bleed!)
    const inBack = new THREE.Mesh(new THREE.PlaneGeometry(yW - 0.6, yWallH - 0.2), yumaBlackMat);
    inBack.position.set(0, yWallH * 0.5, yD * 0.5 - 0.3);
    inBack.rotation.y = Math.PI;
    const inLeft = new THREE.Mesh(new THREE.PlaneGeometry(yD - 0.6, yWallH - 0.2), yumaBlackMat);
    inLeft.position.set(-yW * 0.5 + 0.3, yWallH * 0.5, 0);
    inLeft.rotation.y = Math.PI * 0.5;
    const inRight = new THREE.Mesh(new THREE.PlaneGeometry(yD - 0.6, yWallH - 0.2), yumaBlackMat);
    inRight.position.set(yW * 0.5 - 0.3, yWallH * 0.5, 0);
    inRight.rotation.y = -Math.PI * 0.5;
    const inFrontL = new THREE.Mesh(new THREE.PlaneGeometry(13.8, yWallH - 0.2), yumaBlackMat);
    inFrontL.position.set(-11, yWallH * 0.5, -yD * 0.5 + 0.3);
    const inFrontR = new THREE.Mesh(new THREE.PlaneGeometry(13.8, yWallH - 0.2), yumaBlackMat);
    inFrontR.position.set(11, yWallH * 0.5, -yD * 0.5 + 0.3);
    tent.add(inBack, inLeft, inRight, inFrontL, inFrontR);

    // Covered Dark-Club Walk-In Entrance Vestibule on North Portal (blocks light leak & feels like real Yuma entry!)
    const vestRoof = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.35, 3.6), yumaOuterWhiteMat);
    vestRoof.position.set(0, 3.95, -yD * 0.5 - 1.7);
    const vestSideL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.85, 3.6), yumaOuterWhiteMat);
    vestSideL.position.set(-4.05, 1.92, -yD * 0.5 - 1.7);
    const vestSideR = vestSideL.clone();
    vestSideR.position.x = 4.05;
    tent.add(vestRoof, vestSideL, vestSideR);

    // Perimeter Wall Colliders (keeping the 8m North walk-in entrance 100% open!)
    registerCollider(cx + yCx, cz + yCz + yD * 0.5, yW * 0.5, 0.5, yWallH, GROUND_Y);
    registerCollider(cx + yCx - yW * 0.5, cz + yCz, 0.5, yD * 0.5, yWallH, GROUND_Y);
    registerCollider(cx + yCx + yW * 0.5, cz + yCz, 0.5, yD * 0.5, yWallH, GROUND_Y);
    registerCollider(cx + yCx - 11, cz + yCz - yD * 0.5, 7, 0.5, yWallH, GROUND_Y);
    registerCollider(cx + yCx + 11, cz + yCz - yD * 0.5, 7, 0.5, yWallH, GROUND_Y);

    // 3) Airtight Pitched White Tent Roof + Closed Triangular Gable End-Walls + Starry Interior Ceiling!
    const slopeRun = yW * 0.5;
    const slopeRise = yRidgeH - yWallH;
    const slopeLen = Math.hypot(slopeRun, slopeRise) + 0.5;
    const slopeAng = Math.atan2(slopeRise, slopeRun);
    for (const side of [-1, 1]) {
      // Solid opaque white exterior pitched roof slab (using BoxGeometry rotated cleanly around Z!)
      const outerRoof = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.28, yD + 0.6), yumaOuterWhiteMat);
      outerRoof.position.set(side * slopeRun * 0.5, yWallH + slopeRise * 0.5 + 0.14, 0);
      outerRoof.rotation.z = -side * slopeAng;
      tent.add(outerRoof);

      // Starry dark-indigo interior ceiling liner right underneath the roof slab
      const innerCeil = new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.3, 0.08, yD - 0.3), yumaStarMat);
      innerCeil.position.set(side * slopeRun * 0.5, yWallH + slopeRise * 0.5 - 0.06, 0);
      innerCeil.rotation.z = -side * slopeAng;
      tent.add(innerCeil);

      // Crisp cyan-white LED light bars tucked cleanly along interior sloped roof trusses!
      for (const lz of [-8, -2.5, 3, 8.5]) {
        const tube = new THREE.Mesh(new THREE.BoxGeometry(slopeLen * 0.62, 0.1, 0.1), yumaCyanTubeMat);
        tube.position.set(side * slopeRun * 0.48, yWallH + slopeRise * 0.5 - 0.22, lz);
        tube.rotation.z = -side * slopeAng;
        tent.add(tube);
      }
    }

    // Sealed Triangular Gable End-Walls (North & South) so the tent roof is 100% airtight!
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-slopeRun, 0);
    gableShape.lineTo(slopeRun, 0);
    gableShape.lineTo(0, slopeRise);
    gableShape.closePath();
    const gableGeo = new THREE.ShapeGeometry(gableShape);
    for (const gz of [-yD * 0.5, yD * 0.5]) {
      const outerGable = new THREE.Mesh(gableGeo, yumaOuterWhiteMat);
      outerGable.position.set(0, yWallH, gz + (gz > 0 ? 0.28 : -0.28));
      if (gz < 0) outerGable.rotation.y = Math.PI;
      const innerGable = new THREE.Mesh(gableGeo, yumaBlackMat);
      innerGable.position.set(0, yWallH, gz + (gz > 0 ? -0.28 : 0.28));
      if (gz > 0) innerGable.rotation.y = Math.PI;
      tent.add(outerGable, innerGable);
    }

    // Glowing "YUMA TENT" Entrance Marquee mounted cleanly above the North Walk-In Vestibule!
    const yumaSign = new THREE.Mesh(
      new THREE.PlaneGeometry(11.5, 2.0),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('YUMA TENT', 'UNDERGROUND HOUSE · DISCO SHARK', ['#00d4ff', '#a855f7', '#ff2e97'])
      })
    );
    yumaSign.position.set(0, 5.55, -yD * 0.5 - 0.34);
    yumaSign.rotation.y = Math.PI;
    tent.add(yumaSign);

    // 4) THE LEGENDARY GIANT SUSPENDED MIRRORBALL DISCO SHARK (标志性悬浮镜面大白鲨!)
    const shark = new THREE.Group();
    shark.position.set(0, 8.2, -1.2);
    shark.rotation.y = Math.PI * 0.22;

    // Streamlined sculpted shark torso (9.2m long!)
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.38, 18, 14), discoMirrorMat);
    body.scale.set(3.2, 0.92, 0.88);
    shark.add(body);
    // Pointed Great White snout
    const snout = new THREE.Mesh(new THREE.ConeGeometry(1.12, 2.6, 12), discoMirrorMat);
    snout.rotation.z = -Math.PI * 0.5;
    snout.position.set(3.55, -0.08, 0);
    shark.add(snout);
    // Tapered tail peduncle
    const tailStalk = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.6, 12), discoMirrorMat);
    tailStalk.rotation.z = Math.PI * 0.5;
    tailStalk.position.set(-3.8, 0.05, 0);
    shark.add(tailStalk);
    // Iconic Crescent Tail Fluke (upper + lower lobes)
    const upperFluke = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6, 5), discoMirrorMat);
    upperFluke.scale.set(0.35, 1, 0.75);
    upperFluke.position.set(-5.5, 0.95, 0);
    upperFluke.rotation.z = 0.42;
    const lowerFluke = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.9, 5), discoMirrorMat);
    lowerFluke.scale.set(0.35, 1, 0.75);
    lowerFluke.position.set(-5.35, -0.68, 0);
    lowerFluke.rotation.z = Math.PI - 0.48;
    shark.add(upperFluke, lowerFluke);
    // Iconic Tall Curved Dorsal Fin
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.72, 2.25, 5), discoMirrorMat);
    dorsal.scale.set(0.85, 1, 0.22);
    dorsal.position.set(0.45, 1.55, 0);
    dorsal.rotation.z = 0.26;
    shark.add(dorsal);
    // Swept Pectoral Fins (Left & Right)
    for (const side of [-1, 1]) {
      const pec = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.45, 5), discoMirrorMat);
      pec.scale.set(0.85, 1, 0.18);
      pec.position.set(1.15, -0.62, side * 1.45);
      pec.rotation.x = side * 1.18;
      pec.rotation.z = 0.35;
      shark.add(pec);
    }
    // 4 Steel Rigging Cables suspending the Disco Shark from the ridge truss
    const cableMat = new THREE.MeshBasicMaterial({ color: 0xb8d4e8 });
    for (const [cxOff, czOff] of [[1.4, 0.4], [1.4, -0.4], [-1.8, 0.35], [-1.8, -0.35]]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.4, 4), cableMat);
      cable.position.set(cxOff, 1.85, czOff);
      shark.add(cable);
    }
    tent.add(shark);
    yumaDiscoShark = shark;

    // Twin Dramatic Cyan-White Volumetric Spotlights bathing the Disco Shark strictly INSIDE the tent!
    const sharkSpotGeo = new THREE.ConeGeometry(2.5, 9.2, 14, 1, true);
    const sharkSpotMat = new THREE.MeshBasicMaterial({
      color: 0xaef6ff,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    for (const side of [-1, 1]) {
      const sp = new THREE.Mesh(sharkSpotGeo, sharkSpotMat);
      sp.position.set(side * 5.2, 7.9, -1.2);
      sp.rotation.z = side * Math.PI * 0.44;
      tent.add(sp);
    }

    // 5) Giant Spinning Center Mirrorball + Contained Interior Starburst Light Beams!
    const mBall = new THREE.Mesh(new THREE.SphereGeometry(1.1, 18, 14), discoMirrorMat);
    mBall.position.set(0, 7.2, -5.6);
    tent.add(mBall);
    yumaMirrorball = mBall;

    const rayFan = new THREE.Group();
    rayFan.position.set(0, 7.2, -5.6);
    const rayGeo = new THREE.CylinderGeometry(0.035, 0.26, 6.4, 5, 1, true);
    rayGeo.translate(0, -3.2, 0);
    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xd8f8ff,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    for (let r = 0; r < 10; r++) {
      const a = (r / 10) * Math.PI * 2;
      const ray = new THREE.Mesh(rayGeo, rayMat);
      ray.rotation.z = Math.cos(a) * 0.78;
      ray.rotation.x = Math.sin(a) * 0.78;
      rayFan.add(ray);
    }
    tent.add(rayFan);
    yumaRayFan = rayFan;

    // 6) PRO UNDERGROUND CLUB B2B DJ BOOTH (South End, facing North toward the crowd!)
    const booth = new THREE.Group();
    booth.position.set(0, 0.2, 10.6);
    const riser = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.85, 3.0), steelMat);
    riser.position.y = 0.425;
    const desk = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.05, 1.15), steelMat);
    desk.position.set(0, 1.35, -0.65);
    const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(6.85, 0.08, 0.08), yumaCyanTubeMat);
    deskTrim.position.set(0, 1.86, -1.24);
    const deskPinkTrim = new THREE.Mesh(new THREE.BoxGeometry(6.85, 0.08, 0.08), yumaPinkTubeMat);
    deskPinkTrim.position.set(0, 0.92, -1.24);
    booth.add(riser, desk, deskTrim, deskPinkTrim);

    // 4 Glowing Pioneer CDJ Turntables + Central Mixer
    const cdjMat = new THREE.MeshBasicMaterial({ color: 0xdcf7ff });
    const jogMat = new THREE.MeshBasicMaterial({ color: 0x38e8ff });
    for (const dx of [-2.3, -1.25, 1.25, 2.3]) {
      const deckPad = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.65), yumaBlackMat);
      deckPad.position.set(dx, 1.92, -0.65);
      const jog = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.21, 14), jogMat);
      jog.rotation.x = -Math.PI * 0.5;
      jog.position.set(dx, 1.97, -0.55);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22), cdjMat);
      screen.rotation.x = -Math.PI * 0.4;
      screen.position.set(dx, 2.0, -0.86);
      booth.add(deckPad, jog, screen);
    }
    const mixer = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.68), yumaBlackMat);
    mixer.position.set(0, 1.92, -0.65);
    const mixerGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.42), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    mixerGlow.rotation.x = -Math.PI * 0.5;
    mixerGlow.position.set(0, 1.98, -0.65);
    booth.add(mixer, mixerGlow);

    // Twin B2B Underground Club DJs (matching the iconic photo: patterned shirt + white cap graphic tee!)
    for (let d = 0; d < 2; d++) {
      const dj = createRealisticHuman({
        topColor: d === 0 ? 0xd9e6f2 : 0xf4f8fc,
        bottomColor: 0x12151e,
        outfit: 'street',
        variant: 14 + d,
        shadow: false
      });
      dj.group.position.set(d === 0 ? -1.15 : 1.15, 0.85, 0.25);
      dj.group.rotation.y = Math.PI; // Facing north toward the crowd!
      if (d === 1) {
        // White baseball cap on right-side DJ
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
        cap.position.y = 1.66;
        dj.group.add(cap);
      }
      booth.add(dj.group);
      animatedDancers.push({ group: dj.group, armL: dj.leftArm, armR: dj.rightArm, baseY: 0.85, phase: d * 1.9 });
    }
    tent.add(booth);
    registerCollider(cx + yCx, cz + yCz + 10.6, 4.2, 1.5, 2.4, GROUND_Y);

    // Perimeter Lounge Benches along Left & Right Tent Walls
    const loungeMat = new THREE.MeshStandardMaterial({ color: 0xd8dce6, roughness: 0.65 });
    for (const side of [-1, 1]) {
      for (const lz of [-6, 0, 6]) {
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 4.2), loungeMat);
        sofa.position.set(side * (yW * 0.5 - 1.1), 0.52, lz);
        tent.add(sofa);
      }
    }

    root.add(tent);

    // Packed Indoor Yuma Underground Dancefloor Crowd (42 fans facing the B2B DJ booth!)
    addFestivalCrowd(yCx, yCz - 1.5, 42, 26, 16, 0);
  }

  // ── 7. LA GRANDE XL — AUTHENTIC 46m COACHELLA FERRIS WHEEL (36 Upright Glass Gondolas + Palm Hub Emblem + Dynamic LED Spokes!) ──
  const ferrisWheelSpin = new THREE.Group();
  {
    const fwBase = new THREE.Group();
    fwBase.position.set(-54, 0, 42);
    fwBase.rotation.y = Math.PI * 0.15;

    const wheelHubY = 25.5;
    const wheelR = 20.5; // Reaches 46.0m total height (~150ft authentic La Grande XL!)
    const whiteSteelMat = new THREE.MeshStandardMaterial({ color: 0xf4f6fb, roughness: 0.28, metalness: 0.58 });
    const glassCabinMat = new THREE.MeshStandardMaterial({
      color: 0xdff6ff,
      emissive: 0xffd28a,
      emissiveIntensity: 0.42,
      roughness: 0.12,
      metalness: 0.35,
      transparent: true,
      opacity: 0.82
    });

    // Twin heavy-duty white-steel A-frame support legs + horizontal base tie-beams
    for (const sz of [-2.8, 2.8]) {
      for (const tilt of [-0.27, 0.27]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.54, 27.6, 10), whiteSteelMat);
        leg.position.set(tilt * 21.0, 13.0, sz);
        leg.rotation.z = tilt;
        fwBase.add(leg);
      }
      const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.55, 0.55), whiteSteelMat);
      tieBeam.position.set(0, 1.8, sz);
      fwBase.add(tieBeam);
    }

    // Elevated Illuminated Boarding Platform Deck + "LA GRANDE XL" Entry Marquee
    const boardDeck = new THREE.Mesh(new THREE.BoxGeometry(14.0, 1.5, 6.6), steelMat);
    boardDeck.position.set(0, 0.75, 0);
    const boardTrim = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.14, 6.8), neonGoldMat);
    boardTrim.position.set(0, 1.52, 0);
    const boardSign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.5, 1.65),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('LA GRANDE XL', 'COACHELLA FERRIS WHEEL · 150 FT', ['#ff4da6', '#ffd166', '#38e8ff'])
      })
    );
    boardSign.position.set(0, 4.4, 3.6);
    fwBase.add(boardDeck, boardTrim, boardSign);

    // Custom Illuminated Coachella Center Hub Medallion ("The Cake Topper" — Palm Tree & Desert Sunset!)
    const hubCan = document.createElement('canvas');
    hubCan.width = 512;
    hubCan.height = 512;
    const hCtx = hubCan.getContext('2d');
    const hGrad = hCtx.createRadialGradient(256, 256, 20, 256, 256, 250);
    hGrad.addColorStop(0, '#fff2b2');
    hGrad.addColorStop(0.35, '#ff7b54');
    hGrad.addColorStop(0.7, '#ff2e97');
    hGrad.addColorStop(1, '#2b1055');
    hCtx.fillStyle = hGrad;
    hCtx.beginPath();
    hCtx.arc(256, 256, 248, 0, Math.PI * 2);
    hCtx.fill();
    // Bright neon outer ring
    hCtx.strokeStyle = '#38e8ff';
    hCtx.lineWidth = 14;
    hCtx.beginPath();
    hCtx.arc(256, 256, 236, 0, Math.PI * 2);
    hCtx.stroke();
    // Iconic Palm Tree Silhouette right in the center!
    hCtx.fillStyle = '#140c24';
    hCtx.beginPath();
    hCtx.moveTo(244, 415);
    hCtx.quadraticCurveTo(256, 300, 252, 175);
    hCtx.lineTo(268, 175);
    hCtx.quadraticCurveTo(268, 300, 280, 415);
    hCtx.closePath();
    hCtx.fill();
    for (let f = 0; f < 7; f++) {
      const ang = -Math.PI * 0.9 + (f / 6) * Math.PI * 1.15;
      hCtx.beginPath();
      hCtx.moveTo(260, 178);
      hCtx.quadraticCurveTo(
        260 + Math.cos(ang) * 70,
        155 + Math.sin(ang) * 45,
        260 + Math.cos(ang) * 125,
        185 + Math.sin(ang) * 95
      );
      hCtx.lineWidth = 14;
      hCtx.strokeStyle = '#140c24';
      hCtx.stroke();
    }
    hCtx.fillStyle = '#ffffff';
    hCtx.font = 'bold 46px "Helvetica Neue", Arial, sans-serif';
    hCtx.textAlign = 'center';
    hCtx.fillText('COACHELLA', 256, 455);

    const hubTex = new THREE.CanvasTexture(hubCan);
    hubTex.colorSpace = THREE.SRGBColorSpace;
    const hubLogoMat = new THREE.MeshBasicMaterial({ map: hubTex });

    // Stationary Center Hub Medallion (front & back faces!)
    const hubDrum = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.1, 4.6, 28), whiteSteelMat);
    hubDrum.rotation.x = Math.PI * 0.5;
    hubDrum.position.set(0, wheelHubY, 0);
    const hubFront = new THREE.Mesh(new THREE.CircleGeometry(4.0, 28), hubLogoMat);
    hubFront.position.set(0, wheelHubY, 2.34);
    const hubBack = new THREE.Mesh(new THREE.CircleGeometry(4.0, 28), hubLogoMat);
    hubBack.rotation.y = Math.PI;
    hubBack.position.set(0, wheelHubY, -2.34);
    fwBase.add(hubDrum, hubFront, hubBack);

    // Spinning Wheel Assembly with 6 Programmable Color-Cycling LED Channels!
    ferrisWheelSpin.position.set(0, wheelHubY, 0);
    const ledPalette = [0xff2e97, 0xffd166, 0x00f0ff, 0xa855f7, 0xff6b52, 0x2ee59d];
    for (let c = 0; c < ledPalette.length; c++) {
      ferrisLedMats.push(new THREE.MeshBasicMaterial({ color: ledPalette[c] }));
    }

    // Double structural white-steel rims + 3 concentric programmable LED light rings!
    for (const rz of [-1.65, 1.65]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.24, 8, 54), whiteSteelMat);
      rim.position.z = rz;
      const ledOuter = new THREE.Mesh(new THREE.TorusGeometry(wheelR - 0.55, 0.14, 6, 54), ferrisLedMats[rz > 0 ? 0 : 1]);
      ledOuter.position.z = rz;
      const ledMid = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.66, 0.14, 6, 42), ferrisLedMats[rz > 0 ? 2 : 3]);
      ledMid.position.z = rz;
      const ledInner = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.36, 0.12, 6, 32), ferrisLedMats[4]);
      ledInner.position.z = rz;
      ferrisWheelSpin.add(rim, ledOuter, ledMid, ledInner);
    }

    // 36 Radiant Programmable LED Spokes + 36 Upright White-Framed Panoramic Glass Gondolas!
    const spokeGeo = new THREE.CylinderGeometry(0.06, 0.06, wheelR - 3.6, 5);
    const ledSpokeGeo = new THREE.BoxGeometry(0.11, wheelR - 4.0, 0.11);
    const gondRoofGeo = new THREE.BoxGeometry(1.55, 0.24, 1.85);
    const gondGlassGeo = new THREE.BoxGeometry(1.42, 1.15, 1.72);
    const gondBaseGeo = new THREE.BoxGeometry(1.52, 0.42, 1.82);
    const gondHangerGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.72, 5);

    const numGondolas = 36;
    for (let i = 0; i < numGondolas; i++) {
      const a = (i / numGondolas) * Math.PI * 2;
      const midR = (wheelR + 3.6) * 0.5;
      const ledMat = ferrisLedMats[i % ferrisLedMats.length];

      // Twin structural spokes + glowing LED strip along front & back spokes
      for (const rz of [-1.55, 1.55]) {
        const spoke = new THREE.Mesh(spokeGeo, whiteSteelMat);
        spoke.position.set(Math.cos(a) * midR, Math.sin(a) * midR, rz);
        spoke.rotation.z = a - Math.PI * 0.5;
        ferrisWheelSpin.add(spoke);

        const ledStrip = new THREE.Mesh(ledSpokeGeo, ledMat);
        ledStrip.position.set(Math.cos(a) * midR, Math.sin(a) * midR, rz + (rz > 0 ? 0.12 : -0.12));
        ledStrip.rotation.z = a - Math.PI * 0.5;
        ferrisWheelSpin.add(ledStrip);
      }

      // Gravity-leveled upright panoramic glass gondola capsule!
      const gond = new THREE.Group();
      gond.position.set(Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0);
      const hanger = new THREE.Mesh(gondHangerGeo, whiteSteelMat);
      hanger.position.y = -0.36;
      const gRoof = new THREE.Mesh(gondRoofGeo, whiteSteelMat);
      gRoof.position.y = -0.78;
      const gGlass = new THREE.Mesh(gondGlassGeo, glassCabinMat);
      gGlass.position.y = -1.45;
      const gBase = new THREE.Mesh(gondBaseGeo, whiteSteelMat);
      gBase.position.y = -2.18;
      gond.add(hanger, gRoof, gGlass, gBase);
      ferrisWheelSpin.add(gond);
      ferrisGondolas.push(gond);
    }

    fwBase.add(ferrisWheelSpin);
    root.add(fwBase);
    registerCollider(cx - 54, cz + 42, 7.5, 4.0, 26, GROUND_Y);
  }

  // ── 8. SPECTRA RAINBOW LIGHT PAVILION — 100% WALK-IN 7-STORY SPIRAL OBSERVATION TOWER (NEWSUBSTANCE, 2018+) ──
  {
    const spectra = new THREE.Group();
    spectra.position.set(-4, 0, -2);
    const spH = SPECTRA_TOWER.height;     // 20.4m tall cylindrical rainbow light pavilion
    const spR = SPECTRA_TOWER.outerR;     // 7.2m outer radius (14.4m diameter)
    const spCoreR = SPECTRA_TOWER.coreR;  // 3.55m inner rainbow core radius
    const turns = SPECTRA_TOWER.turns;    // 6 smooth walkable spiral turns (3.2m headroom per turn!)
    const risePerTurn = SPECTRA_TOWER.risePerTurn;
    const topDeckH = 0.25 + turns * risePerTurn; // 19.45m above GROUND_Y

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

    const spWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f8fa, roughness: 0.28, metalness: 0.18, side: THREE.DoubleSide });
    const spOuterGlassMat = new THREE.MeshStandardMaterial({
      map: spRainbowTex,
      emissiveMap: spRainbowTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.36,
      transparent: true,
      opacity: 0.50,
      roughness: 0.12,
      metalness: 0.18,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const spCoreMat = new THREE.MeshStandardMaterial({
      map: spRainbowTex,
      emissiveMap: spRainbowTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.12
    });

    // Inner rainbow core cylinder (rises cleanly up to rooftop floor!)
    const coreCyl = new THREE.Mesh(new THREE.CylinderGeometry(spCoreR, spCoreR, topDeckH - 0.05, 36), spCoreMat);
    coreCyl.position.y = (topDeckH - 0.05) * 0.5;

    // Outer translucent rainbow stained-glass cylinder:
    // Upper section (y = 3.4m .. spH) wraps full 360°; lower ground ring leaves East doorway (ang in [-0.26..+0.26]) OPEN!
    const upperGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(spR - 0.05, spR - 0.05, spH - 3.4, 48, 1, true),
      spOuterGlassMat
    );
    upperGlass.position.y = 3.4 + (spH - 3.4) * 0.5;
    // Lower ground glass (CylinderGeometry theta=0 is +Z, so East +X is theta=PI/2; skip [PI/2-0.28 .. PI/2+0.28])
    const lowerGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(spR - 0.05, spR - 0.05, 3.4, 44, 1, true, Math.PI * 0.5 + 0.28, Math.PI * 2 - 0.56),
      spOuterGlassMat
    );
    lowerGlass.position.y = 1.7;

    // Rooftop 360° Panoramic Observation Deck Floor + Rainbow Safety Parapet Ring!
    const roofDeck = new THREE.Mesh(new THREE.CylinderGeometry(spR - 0.08, spR - 0.08, 0.24, 48), spWhiteMat);
    roofDeck.position.y = topDeckH - 0.12;
    const roofParapet = new THREE.Mesh(
      new THREE.CylinderGeometry(spR - 0.06, spR - 0.06, 1.15, 48, 1, true),
      spOuterGlassMat
    );
    roofParapet.position.y = topDeckH + 0.58;
    const topRim = new THREE.Mesh(new THREE.TorusGeometry(spR, 0.16, 8, 48), spWhiteMat);
    topRim.rotation.x = Math.PI * 0.5;
    topRim.position.y = topDeckH + 1.18;
    spectra.add(coreCyl, upperGlass, lowerGlass, roofDeck, roofParapet, topRim);

    // 24 Crisp White Vertical Steel Mullions evenly spaced around the cylinder (skipping the East doorway!)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const isDoor = a < 0.26 || a > Math.PI * 2 - 0.26;
      const mH = isDoor ? spH - 3.4 : spH;
      const mY = isDoor ? 3.4 + mH * 0.5 : spH * 0.5;
      const mull = new THREE.Mesh(new THREE.BoxGeometry(0.16, mH, 0.2), spWhiteMat);
      mull.position.set(Math.cos(a) * (spR + 0.02), mY, Math.sin(a) * (spR + 0.02));
      mull.rotation.y = -a;
      spectra.add(mull);
    }

    // Continuous Smooth Helical Walkable Spiral Ramp Ribbon (180 segments climbing 6 full turns!)
    const rampSteps = 180;
    const rampPos = [];
    const rampIdx = [];
    const helixPts = [];
    for (let i = 0; i <= rampSteps; i++) {
      const t = i / rampSteps;
      const ang = t * turns * Math.PI * 2;
      const y = 0.25 + t * turns * risePerTurn;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      rampPos.push(cosA * spCoreR, y, sinA * spCoreR);
      rampPos.push(cosA * (spR - 0.08), y, sinA * (spR - 0.08));
      helixPts.push(new THREE.Vector3(cosA * (spR + 0.06), y, sinA * (spR + 0.06)));
      if (i < rampSteps) {
        const b = i * 2;
        rampIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const rampGeo = new THREE.BufferGeometry();
    rampGeo.setAttribute('position', new THREE.Float32BufferAttribute(rampPos, 3));
    rampGeo.setIndex(rampIdx);
    rampGeo.computeVertexNormals();
    const rampMesh = new THREE.Mesh(rampGeo, spWhiteMat);
    rampMesh.receiveShadow = true;
    spectra.add(rampMesh);

    const helixCurve = new THREE.CatmullRomCurve3(helixPts);
    const helixTube = new THREE.Mesh(new THREE.TubeGeometry(helixCurve, 180, 0.14, 6, false), spWhiteMat);
    spectra.add(helixTube);

    // Silhouetted festival visitors strolling along the walkable rainbow spiral ramp & rooftop deck!
    for (let i = 0; i < 16; i++) {
      const t = 0.08 + (i / 16) * 0.88;
      const ang = t * turns * Math.PI * 2;
      const y = 0.25 + t * turns * risePerTurn;
      const vR = spCoreR + 1.0 + (i % 3) * 0.72;
      const vis = createRealisticHuman({
        isFemale: i % 2 === 0,
        topColor: [0x1c1e26, 0xf2e8dc, 0x3b4d6b, 0xd94878][i % 4],
        bottomColor: 0x161820,
        outfit: 'casual',
        variant: i,
        shadow: false
      });
      vis.group.position.set(Math.cos(ang) * vR, y + 0.04, Math.sin(ang) * vR);
      vis.group.rotation.y = -ang + Math.PI;
      spectra.add(vis.group);
    }

    // Crisp White Open Ground-Level Walk-In Entrance Frame on East Side (ang = 0, +X!)
    const portalGrp = new THREE.Group();
    portalGrp.position.set(spR + 0.1, 0, 0);
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.5, 0.35), spWhiteMat);
    postL.position.set(0, 1.75, -1.75);
    const postR = postL.clone();
    postR.position.z = 1.75;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 3.85), spWhiteMat);
    lintel.position.set(0, 3.45, 0);
    const spSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 0.85),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('SPECTRA', 'WALK IN · 360° ROOFTOP', ['#ff4da6', '#ffd166', '#38e8ff'])
      })
    );
    spSign.rotation.y = Math.PI * 0.5;
    spSign.position.set(0.28, 3.95, 0);
    portalGrp.add(postL, postR, lintel, spSign);
    spectra.add(portalGrp);

    root.add(spectra);
    // Smooth radial circular-annulus collision for Spectra is handled directly in VehicleController!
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

  // ── 10B. ICONIC HISTORICAL COACHELLA ART INSTALLATIONS (历届科切拉传奇艺术装置群!) ──
  // 1) ESCAPE VELOCITY — 15m GIANT FLOATING ASTRONAUT (Poetic Kinetics, 2014 / 2019) at (lx=-30, lz=+16)
  {
    const astro = new THREE.Group();
    astro.position.set(-30, 0.14, 16);
    astro.rotation.y = Math.PI * 0.22;

    const suitMat = new THREE.MeshStandardMaterial({ color: 0xebeef4, roughness: 0.42, metalness: 0.14 });
    const jointMat = new THREE.MeshStandardMaterial({ color: 0x383e4c, roughness: 0.65, metalness: 0.35 });
    const accentRedMat = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.45 });

    // Glowing cosmic projection-mapped helmet visor texture!
    const vCan = document.createElement('canvas');
    vCan.width = 256;
    vCan.height = 128;
    const vCtx = vCan.getContext('2d');
    const vg = vCtx.createLinearGradient(0, 0, 256, 128);
    vg.addColorStop(0, '#00f0ff');
    vg.addColorStop(0.45, '#ff4da6');
    vg.addColorStop(0.8, '#ffd166');
    vg.addColorStop(1, '#3b82f6');
    vCtx.fillStyle = vg;
    vCtx.fillRect(0, 0, 256, 128);
    vCtx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 45; i++) {
      vCtx.beginPath();
      vCtx.arc((i * 53) % 256, (i * 29) % 128, 1.5 + (i % 3), 0, Math.PI * 2);
      vCtx.fill();
    }
    const visorTex = new THREE.CanvasTexture(vCan);
    visorTex.colorSpace = THREE.SRGBColorSpace;
    const visorMat = new THREE.MeshStandardMaterial({
      map: visorTex,
      emissiveMap: visorTex,
      emissive: new THREE.Color(0x99f6ff),
      emissiveIntensity: 1.25,
      roughness: 0.12,
      metalness: 0.85
    });

    // Steel hydraulic support base (like the real Poetic Kinetics forklift rig)
    const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.8, 12), steelMat);
    basePlinth.position.y = 0.4;
    astro.add(basePlinth);

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 1.2;
    bodyPivot.rotation.x = 0.12; // Iconic weightless forward lean!

    // Boots & bulky spacesuit legs
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.82, 4.6, 10), suitMat);
      leg.position.set(side * 1.35, 2.3, side > 0 ? 0.35 : -0.35);
      leg.rotation.x = side > 0 ? -0.18 : 0.16;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.0, 2.5), jointMat);
      boot.position.set(side * 1.35, 0.4, side > 0 ? 0.95 : -0.6);
      bodyPivot.add(leg, boot);
    }
    // Torso, PLSS backpack & illuminated chest control pack
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 1.85, 4.8, 14), suitMat);
    torso.position.set(0, 6.7, 0);
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.4, 1.8), suitMat);
    backpack.position.set(0, 7.1, -1.9);
    const chestPack = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 0.7), jointMat);
    chestPack.position.set(0, 7.2, 2.05);
    const chestLed = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), new THREE.MeshBasicMaterial({ color: 0x38e8ff }));
    chestLed.position.set(0, 7.2, 2.42);
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.14, 6, 18), accentRedMat);
    stripe.rotation.x = Math.PI * 0.5;
    stripe.position.y = 5.0;
    bodyPivot.add(torso, backpack, chestPack, chestLed, stripe);

    // Reaching spacesuit arms
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.62, 4.4, 10), suitMat);
      arm.position.set(side * 2.95, 7.4, 0.95);
      arm.rotation.z = side * 0.48;
      arm.rotation.x = -0.58;
      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.72, 10, 8), jointMat);
      glove.position.set(side * 3.85, 6.1, 2.45);
      bodyPivot.add(arm, glove);
    }

    // Giant Iconic Helmet & Projection-Mapped Visor
    const headGrp = new THREE.Group();
    headGrp.position.set(0, 10.6, 0.2);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(2.15, 18, 16), suitMat);
    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(2.04, 18, 14, -Math.PI * 0.38, Math.PI * 0.76, Math.PI * 0.22, Math.PI * 0.52),
      visorMat
    );
    visor.position.z = 0.26;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.22, 8, 20), accentRedMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = -1.65;
    headGrp.add(helmet, visor, collar);
    bodyPivot.add(headGrp);

    astro.add(bodyPivot);
    root.add(astro);
    astronautGroup = bodyPivot;
    astronautHead = headGrp;
    registerCollider(cx - 30, cz + 16, 3.4, 3.4, 15, GROUND_Y);
  }

  // 2) SARBALÉ KE — 12 RAINBOW BAOBAB TOWERS (Francis Kéré, 2019) at (lx=+8, lz=-30)
  {
    const sk = new THREE.Group();
    sk.position.set(8, 0.12, -30);
    const towerPalette = [0xff5e5b, 0xffbe0b, 0x3a86ff, 0x00d4ff, 0xff2e97, 0x2ec4b6, 0xfb5607, 0x8338ec];
    const towerDefs = [
      // 4 tall central sanctuary towers
      [0, 0, 2.1, 15.2], [3.6, -2.0, 1.8, 13.8], [-3.4, -2.2, 1.8, 13.4], [0.2, 3.8, 1.75, 12.8],
      // 8 outer radial ring towers
      [6.8, 1.8, 1.45, 10.4], [-6.6, 1.6, 1.45, 10.0], [5.8, -5.8, 1.35, 9.5], [-5.8, -5.6, 1.35, 9.2],
      [4.2, 6.4, 1.3, 8.8], [-4.2, 6.2, 1.3, 8.6], [0, -7.2, 1.4, 10.8], [8.2, -2.4, 1.25, 8.2]
    ];
    towerDefs.forEach(([tx, tz, rad, h], idx) => {
      const col = towerPalette[idx % towerPalette.length];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.34,
        roughness: 0.58,
        side: THREE.DoubleSide
      });
      // Tapered open-top baobab cylinder + glowing geometric crown ring
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.72, rad, h, 10, 1, true), mat);
      cyl.position.set(tx, h * 0.5, tz);
      const crown = new THREE.Mesh(
        new THREE.TorusGeometry(rad * 0.72, 0.14, 6, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff0b8 })
      );
      crown.rotation.x = Math.PI * 0.5;
      crown.position.set(tx, h, tz);
      sk.add(cyl, crown);
    });
    root.add(sk);
    registerCollider(cx + 8, cz - 30, 5.5, 5.5, 15, GROUND_Y);
  }

  // 3) ETHEREA — 3 TRANSLUCENT BAROQUE WIREFRAME DOMES (Edoardo Tresoldi, 2018) at (lx=-66, lz=-10)
  {
    const eth = new THREE.Group();
    eth.position.set(-66, 0.12, -10);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xb8e6ff,
      wireframe: true,
      transparent: true,
      opacity: 0.58
    });
    const glowEdgeMat = new THREE.MeshBasicMaterial({
      color: 0xe6f7ff,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending
    });

    const pavConfigs = [
      { ox: 0, oz: 0, w: 8.6, h: 9.0, domeR: 3.6 },
      { ox: 0, oz: -10.5, w: 6.4, h: 6.8, domeR: 2.7 },
      { ox: 0, oz: 10.5, w: 6.4, h: 6.8, domeR: 2.7 }
    ];
    for (const p of pavConfigs) {
      const pg = new THREE.Group();
      pg.position.set(p.ox, 0, p.oz);
      // 4 wireframe classical corner colonnade piers
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, p.h, 6, 4), wireMat);
          col.position.set(sx * p.w * 0.46, p.h * 0.5, sz * p.w * 0.46);
          pg.add(col);
        }
      }
      // Wireframe neoclassical cornice box + Baroque dome & lantern finial
      const entab = new THREE.Mesh(new THREE.BoxGeometry(p.w, 1.3, p.w, 4, 1, 4), wireMat);
      entab.position.y = p.h + 0.65;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(p.domeR, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), wireMat);
      dome.position.y = p.h + 1.3;
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 1.8, 8, 2), wireMat);
      finial.position.y = p.h + 1.3 + p.domeR + 0.8;
      const baseRing = new THREE.Mesh(new THREE.RingGeometry(p.w * 0.42, p.w * 0.5, 4), glowEdgeMat);
      baseRing.rotation.x = -Math.PI * 0.5;
      baseRing.rotation.z = Math.PI * 0.25;
      baseRing.position.y = 0.06;
      pg.add(entab, dome, finial, baseRing);
      eth.add(pg);
    }
    root.add(eth);
  }

  // 4) PAPILIO MERRACULOUS — GIANT NEON BUTTERFLY (Poetic Kinetics, 2015) at (lx=+54, lz=-30)
  {
    const bfly = new THREE.Group();
    bfly.position.set(54, 0.12, -30);
    bfly.rotation.y = -Math.PI * 0.25;

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.55, 6.2, 8), steelMat);
    ped.position.y = 3.1;
    const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 4.6, 8), neonGoldMat);
    bBody.rotation.x = Math.PI * 0.42;
    bBody.position.set(0, 6.8, 0);
    bfly.add(ped, bBody);

    // Stained-glass neon wing texture
    const wCan = document.createElement('canvas');
    wCan.width = 256;
    wCan.height = 256;
    const wCtx = wCan.getContext('2d');
    const wg = wCtx.createRadialGradient(40, 128, 12, 130, 128, 150);
    wg.addColorStop(0, '#ffd166');
    wg.addColorStop(0.45, '#ff2e97');
    wg.addColorStop(0.8, '#00f0ff');
    wg.addColorStop(1, '#7c3aed');
    wCtx.fillStyle = wg;
    wCtx.fillRect(0, 0, 256, 256);
    wCtx.strokeStyle = '#111118';
    wCtx.lineWidth = 8;
    for (let r = 0; r < 6; r++) {
      wCtx.beginPath();
      wCtx.moveTo(0, 128);
      wCtx.lineTo(256, r * 50);
      wCtx.stroke();
    }
    const wingTex = new THREE.CanvasTexture(wCan);
    wingTex.colorSpace = THREE.SRGBColorSpace;
    const wingMat = new THREE.MeshBasicMaterial({ map: wingTex, side: THREE.DoubleSide });

    const makeWing = (side) => {
      const wgPivot = new THREE.Group();
      wgPivot.position.set(0, 6.8, 0);
      const upper = new THREE.Mesh(new THREE.CircleGeometry(3.6, 14), wingMat);
      upper.scale.set(1.35, 0.92, 1);
      upper.position.set(side * 4.2, 1.4, -0.4);
      const lower = new THREE.Mesh(new THREE.CircleGeometry(2.5, 12), wingMat);
      lower.scale.set(1.1, 1.0, 1);
      lower.position.set(side * 3.1, -1.35, 0.5);
      wgPivot.add(upper, lower);
      return wgPivot;
    };
    butterflyWingL = makeWing(-1);
    butterflyWingR = makeWing(1);
    bfly.add(butterflyWingL, butterflyWingR);
    root.add(bfly);
  }

  // 5) COLOSSAL CACTI — POP-ART RAINBOW SAGUARO CACTI (Office Kovacs, 2019) at (lx=+50, lz=+52)
  {
    const cacti = new THREE.Group();
    cacti.position.set(50, 0.12, 52);
    const cactusDefs = [
      [0, 0, 11.5, 1.15, 0xff5ca8, 0x38e8ff],
      [-5.2, 2.2, 8.8, 0.95, 0xffd166, 0xff6b52],
      [4.8, -1.8, 9.4, 1.0, 0x2ee59d, 0xa855f7],
      [-2.8, -4.6, 7.6, 0.85, 0x38e8ff, 0xffd166],
      [3.4, 4.4, 7.2, 0.82, 0xa855f7, 0xff4da6]
    ];
    for (const [cxOff, czOff, h, r, col1, col2] of cactusDefs) {
      const cg = new THREE.Group();
      cg.position.set(cxOff, 0, czOff);
      cg.rotation.y = cxOff * 0.4;
      const cMat1 = new THREE.MeshStandardMaterial({ color: col1, emissive: col1, emissiveIntensity: 0.36, roughness: 0.52 });
      const cMat2 = new THREE.MeshStandardMaterial({ color: col2, emissive: col2, emissiveIntensity: 0.42, roughness: 0.48 });

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r, h, 8), cMat1);
      trunk.position.y = h * 0.5;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.88, 8, 6), cMat2);
      cap.position.y = h;
      cg.add(trunk, cap);

      // Left & right stylized saguaro arms
      for (const side of [-1, 1]) {
        const armH = h * (side > 0 ? 0.44 : 0.34);
        const armY = h * (side > 0 ? 0.38 : 0.5);
        const horiz = new THREE.Mesh(new THREE.BoxGeometry(r * 2.1, r * 1.15, r * 1.15), cMat2);
        horiz.position.set(side * r * 1.45, armY, 0);
        const vert = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.58, r * 0.62, armH, 8), cMat1);
        vert.position.set(side * r * 2.35, armY + armH * 0.5, 0);
        const aCap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.58, 8, 6), cMat2);
        aCap.position.set(side * r * 2.35, armY + armH, 0);
        cg.add(horiz, vert, aCap);
      }
      cacti.add(cg);
    }
    root.add(cacti);
  }

  // ── 11. PACKED FESTIVAL CROWDS WITH GLOWSTICKS & RAVE TOTEMS (热闹狂欢人潮!) ──
  {
    // Extra energetic crowds across ALL 4 stages + Central Spectra & Ferris Wheel Lawn!
    addFestivalCrowd(-42, -16, 36, 36, 26, -Math.PI * 0.82); // Coachella Stage Main Pit
    addFestivalCrowd(34, -28, 24, 26, 20, Math.PI);          // Outdoor Theatre Pit
    addFestivalCrowd(44, 12, 26, 20, 22, Math.PI * 0.5);     // Sahara Tent Rave Crowd
    addFestivalCrowd(-14, 10, 18, 32, 22, -Math.PI * 0.35);  // Central Spectra & Ferris Lawn

    // Glowing handheld rave glowsticks attached to 65% of the dancing fans!
    const stickGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.42, 5);
    const stickMats = [0xff4da6, 0x38e8ff, 0x2ee59d, 0xffd166, 0xa855f7].map(
      (col) => new THREE.MeshBasicMaterial({ color: col })
    );
    for (let i = 0; i < animatedDancers.length; i++) {
      if (i % 3 === 0) continue;
      const d = animatedDancers[i];
      const mat = stickMats[i % stickMats.length];
      const stL = new THREE.Mesh(stickGeo, mat);
      stL.position.set(0, 0.28, 0);
      d.armL.add(stL);
      const stR = new THREE.Mesh(stickGeo, mat);
      stR.position.set(0, 0.28, 0);
      d.armR.add(stR);
    }

    // Colorful illuminated festival totems & flags bobbing above the crowds!
    const totemCoords = [
      [-48, -22, 0xff4da6], [-32, -18, 0x38e8ff], [-38, -8, 0xffd166],
      [28, -32, 0x2ee59d], [42, -26, 0xff6b52],
      [48, 6, 0xa855f7], [42, 18, 0x38e8ff], [-10, 44, 0xff4da6]
    ];
    for (const [tx, tz, col] of totemCoords) {
      const tg = new THREE.Group();
      tg.position.set(tx, 0.14, tz);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 4.4, 6), steelMat);
      pole.position.y = 2.2;
      const sign = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.65, 0),
        new THREE.MeshBasicMaterial({ color: col })
      );
      sign.position.y = 4.6;
      tg.add(pole, sign);
      root.add(tg);
      animatedBalloons.push({ mesh: sign, baseY: 4.6, phase: tx * 0.2 + tz * 0.1 });
    }
  }

  // ── 12. MULTI-STAGE VOLUMETRIC CONCERT LASER SHOW (柔和不刺眼，优雅扫过观众区舞池!) ──
  {
    const addStageLaserFan = (originX, originY, originZ, baseYaw, count, colors, length, spreadRad, tiltForward, emitterWidth = 14, speedMul = 1.0) => {
      const geo = new THREE.CylinderGeometry(0.03, 0.16, length, 6, 1, true);
      geo.translate(0, -length * 0.5, 0); // Pivot at overhead rig; points down (-Y)
      const cosY = Math.cos(baseYaw);
      const sinY = Math.sin(baseYaw);
      for (let i = 0; i < count; i++) {
        const col = colors[i % colors.length];
        const mat = new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        });
        const u = count > 1 ? i / (count - 1) - 0.5 : 0;
        const off = u * emitterWidth;
        const pivot = new THREE.Group();
        pivot.position.set(originX + cosY * off, originY, originZ - sinY * off);
        pivot.rotation.y = baseYaw;
        const beam = new THREE.Mesh(geo, mat);
        pivot.add(beam);
        root.add(pivot);
        const spread = u * spreadRad;
        animatedLasers.push({
          mesh: beam,
          mat,
          baseZ: spread,
          baseX: -tiltForward, // Tilts -Y beam forward (+Z) gracefully out over the audience pit!
          sweepZ: spreadRad * 0.28,
          sweepX: 0.18,
          speed: (1.35 + (i % 3) * 0.4) * speedMul,
          phase: i * 0.72 + originX * 0.05
        });
      }
    };

    // 1) COACHELLA STAGE — Sleek crimson/gold/rose lasers spread wide across proscenium & sweeping out over the audience pit!
    addStageLaserFan(-45, 19.2, -47, Math.PI * 0.18, 10, [0xff1e38, 0xffd166, 0xff66a3, 0xff5252], 35, 0.92, 0.64, 24, 1.0);
    // 2) OUTDOOR THEATRE — Warm gold/coral/sky lasers sweeping over the outdoor audience crowd!
    addStageLaserFan(36, 15.4, -52, 0, 8, [0xffd166, 0xff6b52, 0x38e8ff, 0xff4da6], 30, 0.85, 0.58, 20, 0.85);
    // 3) SAHARA TENT — Sleek cyan/magenta rave lasers sweeping across the Sahara dancefloor!
    addStageLaserFan(58, 12.6, 12, -Math.PI * 0.5, 8, [0x00f5ff, 0xff1e8e, 0x39ff14, 0xffe600], 22, 0.74, 0.44, 16, 1.35);
    // 4) YUMA TENT — Strictly contained interior cyan/violet lasers inside Yuma Tent (zero light leak!)
    addStageLaserFan(2, 7.6, 62, Math.PI, 6, [0x00f0ff, 0xa855f7, 0xff2e97, 0xd8f8ff], 9.8, 0.55, 0.22, 8, 1.15);
  }

  // ── 13. STAGE PYROTECHNIC FLAME JETS (舞台前排节奏火焰喷射器!) ──
  {
    const flameGeo = new THREE.ConeGeometry(0.95, 7.2, 7);
    flameGeo.translate(0, 3.6, 0);
    const flameMatOuter = new THREE.MeshBasicMaterial({
      color: 0xff6a00,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const flameMatCore = new THREE.MeshBasicMaterial({
      color: 0xfff08a,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const addFlameJet = (fx, fy, fz, phase) => {
      const g = new THREE.Group();
      g.position.set(fx, fy, fz);
      const outer = new THREE.Mesh(flameGeo, flameMatOuter);
      const core = new THREE.Mesh(flameGeo, flameMatCore);
      core.scale.set(0.52, 0.78, 0.52);
      g.add(outer, core);
      root.add(g);
      animatedPyro.push({ group: g, phase });
    };

    // 6 flame cannons across Coachella Stage front lip
    for (let i = 0; i < 6; i++) {
      const t = (i / 5 - 0.5) * 32;
      const cosA = Math.cos(Math.PI * 0.18);
      const sinA = Math.sin(Math.PI * 0.18);
      addFlameJet(-46 + t * cosA + 6.8 * sinA, 2.2, -52 - t * sinA + 6.8 * cosA, i * 0.35);
    }
    // 4 flame cannons flanking Sahara Tent front mouth
    for (const dz of [-10, -4, 4, 10]) {
      addFlameJet(43.5, 0.8, 12 + dz, dz * 0.12);
    }
  }

  // ── 14. SPECTACULAR SKY-HIGH AERIAL FIREWORKS SHOW (高空科切拉焰火盛典!) ──
  {
    const fwLaunchSites = [
      { x: -56, z: -66, peakY: 56, period: 4.8, offset: 0.0, colA: 0xff3b9a, colB: 0xffe066 },
      { x: -34, z: -64, peakY: 64, period: 5.4, offset: 1.7, colA: 0x00f0ff, colB: 0xff66cc },
      { x: 36,  z: -70, peakY: 54, period: 5.1, offset: 2.9, colA: 0xffd166, colB: 0xff5e42 },
      { x: 64,  z: 8,   peakY: 58, period: 4.6, offset: 0.9, colA: 0x39ff14, colB: 0x00e5ff },
      { x: -52, z: 38,  peakY: 52, period: 5.8, offset: 3.6, colA: 0xb94dff, colB: 0xffd166 },
      { x: -4,  z: -36, peakY: 68, period: 6.2, offset: 4.4, colA: 0xff4da6, colB: 0x38e8ff }
    ];

    const sparkGeo = new THREE.SphereGeometry(0.48, 6, 5);
    const rocketGeo = new THREE.CylinderGeometry(0.14, 0.24, 2.2, 6);

    for (const cfg of fwLaunchSites) {
      const rocketMat = new THREE.MeshBasicMaterial({
        color: 0xfff3b0,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const rocket = new THREE.Mesh(rocketGeo, rocketMat);
      root.add(rocket);

      const flashMat = new THREE.MeshBasicMaterial({
        color: cfg.colA,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const flash = new THREE.Mesh(new THREE.SphereGeometry(2.8, 10, 8), flashMat);
      root.add(flash);

      const matA = new THREE.MeshBasicMaterial({
        color: cfg.colA,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const matB = new THREE.MeshBasicMaterial({
        color: cfg.colB,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      // 32 radial starburst sparks arranged evenly on a Fibonacci sphere
      const sparks = [];
      const nSparks = 32;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < nSparks; i++) {
        const y = 1 - (i / (nSparks - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        const speed = 15 + (i % 4) * 3.5;
        const mesh = new THREE.Mesh(sparkGeo, i % 2 === 0 ? matA : matB);
        root.add(mesh);
        sparks.push({
          mesh,
          vx: Math.cos(theta) * r * speed,
          vy: y * speed,
          vz: Math.sin(theta) * r * speed
        });
      }

      fireworkShows.push({ cfg, rocket, rocketMat, flash, flashMat, matA, matB, sparks });
    }
  }

  // ── 15. FESTIVE OVERHEAD NEON STRING-LIGHT CANOPIES ALONG PROMENADES ──
  {
    const bulbGeo = new THREE.SphereGeometry(0.26, 6, 6);
    const bulbMats = [neonGoldMat, neonPinkMat, neonCyanMat, neonCoralMat];
    for (let i = -4; i <= 4; i++) {
      const lx = i * 16;
      const postA = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 6.2, 6), woodMat);
      postA.position.set(lx, 3.1, -6.0);
      const postB = postA.clone();
      postB.position.set(lx, 3.1, 6.0);
      root.add(postA, postB);
      for (let b = 0; b <= 6; b++) {
        const u = b / 6;
        const bz = -6.0 + u * 12.0;
        const sag = Math.sin(u * Math.PI) * 1.1;
        const bulb = new THREE.Mesh(bulbGeo, bulbMats[(Math.abs(i) + b) % bulbMats.length]);
        bulb.position.set(lx, 6.0 - sag, bz);
        root.add(bulb);
      }
    }
  }

  // ── 16. HEADLINER CONFETTI STORM & ROLLING STAGE DRY-ICE FOG (彩带纸屑雨 + 舞台干冰烟雾!) ──
  {
    const confettiCount = 260;
    const confettiGeo = new THREE.PlaneGeometry(0.42, 0.22);
    const confettiMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92
    });
    confettiInst = new THREE.InstancedMesh(confettiGeo, confettiMat, confettiCount);
    const gagaPalette = [0xff1e38, 0xffd166, 0xfff5e6, 0xff4da6];
    const saharaPalette = [0x00f0ff, 0xff2e97, 0x39ff14, 0xffd166];
    const cCol = new THREE.Color();

    for (let i = 0; i < confettiCount; i++) {
      const isGaga = i < 160;
      const baseX = isGaga ? -40 + ((i * 19.3) % 38) - 19 : 50 + ((i * 23.7) % 24) - 12;
      const baseZ = isGaga ? -30 + ((i * 31.1) % 34) - 17 : 12 + ((i * 29.3) % 26) - 13;
      const maxH = isGaga ? 22.0 : 14.5;
      const pal = isGaga ? gagaPalette : saharaPalette;
      cCol.setHex(pal[i % pal.length]);
      confettiInst.setColorAt(i, cCol);

      confettiData.push({
        baseX,
        baseZ,
        maxH,
        phase: (i * 0.37) % 1,
        speed: 0.085 + (i % 5) * 0.018,
        swayAmp: 0.8 + (i % 4) * 0.35,
        spinX: 2.2 + (i % 6) * 0.65,
        spinY: 1.8 + (i % 5) * 0.55
      });
    }
    if (confettiInst.instanceColor) confettiInst.instanceColor.needsUpdate = true;
    root.add(confettiInst);

    // Soft Rolling Low-Lying Stage Dry-Ice Fog Texture (radial misty puff!)
    const fogCan = document.createElement('canvas');
    fogCan.width = 128;
    fogCan.height = 128;
    const fCtx = fogCan.getContext('2d');
    const fg = fCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
    fg.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    fg.addColorStop(0.5, 'rgba(255, 255, 255, 0.22)');
    fg.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    fCtx.fillStyle = fg;
    fCtx.fillRect(0, 0, 128, 128);
    const fogTex = new THREE.CanvasTexture(fogCan);

    const gagaFogMat = new THREE.MeshBasicMaterial({
      map: fogTex,
      color: 0xff8a9d,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const saharaFogMat = new THREE.MeshBasicMaterial({
      map: fogTex,
      color: 0x7ef3ff,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    const fogGeo = new THREE.PlaneGeometry(14, 14);
    fogGeo.rotateX(-Math.PI * 0.5);

    // 10 rolling crimson-tinted dry-ice mist billows across Lady Gaga's Stage Apron & Catwalk
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(fogGeo, gagaFogMat);
      const fx = -44 + (i % 5 - 2) * 7.5;
      const fz = -44 + Math.floor(i / 5) * 9.5;
      m.position.set(fx, 1.35 + (i % 3) * 0.45, fz);
      root.add(m);
      stageFogClouds.push({ mesh: m, baseX: fx, baseZ: fz, baseY: m.position.y, phase: i * 1.15, dir: i % 2 === 0 ? 1 : -1 });
    }
    // 6 rolling electric-cyan dry-ice mist billows along Sahara Tent DJ Pit
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(fogGeo, saharaFogMat);
      const fx = 52 + (i % 2) * 6.0;
      const fz = 2 + (i % 3) * 9.5;
      m.position.set(fx, 1.2 + (i % 2) * 0.4, fz);
      root.add(m);
      stageFogClouds.push({ mesh: m, baseX: fx, baseZ: fz, baseY: m.position.y, phase: i * 1.4 + 2.0, dir: -1 });
    }
  }

  // ── 17. ICONIC FESTIVAL INFRASTRUCTURE: 3D COACHELLA SIGN, FOH TOWER, DO LAB MIST PAVILION & WATER REFILL ──
  // 1) Giant 3D Illuminated "COACHELLA" Photo Landmark Sign at Main Entrance Plaza (lx=+34, lz=+40)
  {
    const signGrp = new THREE.Group();
    signGrp.position.set(34, 0.12, 40);
    signGrp.rotation.y = -Math.PI * 0.22;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(18.4, 0.65, 2.6), new THREE.MeshStandardMaterial({ color: 0x2a2634, roughness: 0.7 }));
    plinth.position.y = 0.325;
    const plinthLed = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.1, 2.7), neonGoldMat);
    plinthLed.position.y = 0.66;
    signGrp.add(plinth, plinthLed);

    const letters = 'COACHELLA';
    const letterCols = [0xff4da6, 0xff6b52, 0xffd166, 0x2ee59d, 0x38e8ff, 0xa855f7, 0xff4da6, 0xffd166, 0x38e8ff];
    for (let i = 0; i < letters.length; i++) {
      const lc = document.createElement('canvas');
      lc.width = 128;
      lc.height = 160;
      const lctx = lc.getContext('2d');
      lctx.fillStyle = '#181422';
      lctx.fillRect(0, 0, 128, 160);
      lctx.strokeStyle = '#' + letterCols[i].toString(16).padStart(6, '0');
      lctx.lineWidth = 10;
      lctx.strokeRect(8, 8, 112, 144);
      lctx.fillStyle = '#ffffff';
      lctx.shadowColor = lctx.strokeStyle;
      lctx.shadowBlur = 16;
      lctx.font = '900 104px "Helvetica Neue", Arial, sans-serif';
      lctx.textAlign = 'center';
      lctx.textBaseline = 'middle';
      lctx.fillText(letters[i], 64, 86);
      const lTex = new THREE.CanvasTexture(lc);
      lTex.colorSpace = THREE.SRGBColorSpace;
      const lMat = new THREE.MeshBasicMaterial({ map: lTex });
      const sideMat = new THREE.MeshStandardMaterial({
        color: letterCols[i],
        emissive: letterCols[i],
        emissiveIntensity: 0.55,
        roughness: 0.35
      });
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(1.72, 2.75, 0.52),
        [sideMat, sideMat, sideMat, sideMat, lMat, lMat]
      );
      block.position.set(-7.6 + i * 1.9, 2.08, 0);
      signGrp.add(block);
    }
    root.add(signGrp);
    registerCollider(cx + 34, cz + 40, 7.5, 2.2, 3.6, GROUND_Y);
  }

  // 2) Authentic 2-Story FOH (Front of House) Sound & Lighting Control Tower (lx=-26, lz=-10)
  {
    const foh = new THREE.Group();
    foh.position.set(-26, 0.12, -10);
    foh.rotation.y = Math.PI * 0.18;

    const deck1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 4.6), steelMat);
    deck1.position.y = 1.0;
    const deck2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 4.6), steelMat);
    deck2.position.y = 4.2;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 5.0), steelMat);
    roof.position.y = 6.8;
    foh.add(deck1, deck2, roof);

    for (const sx of [-3.2, 3.2]) {
      for (const sz of [-2.1, 2.1]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 6.8, 6), steelMat);
        col.position.set(sx, 3.4, sz);
        foh.add(col);
      }
    }

    // Glowing GrandMA3 Lighting & Sound Mixing Consoles on 1st Level!
    const consoleDesk = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.9, 1.1), steelMat);
    consoleDesk.position.set(0, 1.62, -1.0);
    const screen1 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
    screen1.position.set(-1.2, 2.28, -1.0);
    screen1.rotation.x = -0.35;
    const screen2 = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.55), new THREE.MeshBasicMaterial({ color: 0xff4da6 }));
    screen2.position.set(1.2, 2.28, -1.0);
    screen2.rotation.x = -0.35;
    foh.add(consoleDesk, screen1, screen2);

    // Top-Level Follow-Spot Cannons aimed straight at Lady Gaga's Main Stage!
    for (const sx of [-1.6, 1.6]) {
      const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.25, 8), steelMat);
      spot.rotation.x = Math.PI * 0.44;
      spot.position.set(sx, 5.15, -1.6);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.22, 10), new THREE.MeshBasicMaterial({ color: 0xfff5cc }));
      lens.position.set(sx, 5.25, -2.24);
      lens.rotation.y = Math.PI;
      foh.add(spot, lens);
    }

    const fohSign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.05),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('FOH · CONTROL', 'SOUND · LIGHTING · PYRO', ['#38e8ff', '#ffd166'])
      })
    );
    fohSign.position.set(0, 6.95, 2.55);
    foh.add(fohSign);
    root.add(foh);
    registerCollider(cx - 26, cz - 10, 3.6, 2.6, 7.2, GROUND_Y);
  }

  // 3) DO LAB PSYCHEDELIC ORGANIC MISTING PAVILION (Coachella's Iconic Cooling Oasis at lx=-28, lz=+54)
  {
    const dolab = new THREE.Group();
    dolab.position.set(-28, 0.12, 54);

    const floorPad = new THREE.Mesh(
      new THREE.CylinderGeometry(9.2, 9.5, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: 0x212936, roughness: 0.7 })
    );
    floorPad.position.y = 0.08;
    dolab.add(floorPad);

    // 6 Sweeping Organic Multi-Color Tensile Canopy Petals arching 8.8m high!
    const petalCols = [0xff4da6, 0x00f0ff, 0xffd166, 0xa855f7, 0x2ee59d, 0xff6b52];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pMat = new THREE.MeshStandardMaterial({
        color: petalCols[i],
        emissive: petalCols[i],
        emissiveIntensity: 0.35,
        roughness: 0.55,
        side: THREE.DoubleSide
      });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.2, 6), steelMat);
      pole.position.set(Math.cos(a) * 8.4, 3.1, Math.sin(a) * 8.4);
      pole.rotation.z = -Math.cos(a) * 0.22;
      pole.rotation.x = Math.sin(a) * 0.22;

      const petal = new THREE.Mesh(new THREE.ConeGeometry(4.8, 7.6, 4, 1, true), pMat);
      petal.scale.set(1.15, 1, 0.45);
      petal.position.set(Math.cos(a) * 4.4, 6.8, Math.sin(a) * 4.4);
      petal.rotation.y = -a + Math.PI * 0.5;
      petal.rotation.z = 0.55;
      dolab.add(pole, petal);
    }

    // Center Overhead Misting Ring & Animated Cooling Water-Mist Cloud Puffs!
    const mistRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.12, 6, 24), neonCyanMat);
    mistRing.rotation.x = Math.PI * 0.5;
    mistRing.position.y = 6.2;
    dolab.add(mistRing);

    const mistMat = new THREE.MeshBasicMaterial({
      color: 0xcff8ff,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mistGeo = new THREE.SphereGeometry(0.95, 8, 6);
    for (let m = 0; m < 16; m++) {
      const a = (m / 16) * Math.PI * 2;
      const r = 1.4 + (m % 3) * 1.4;
      const drop = new THREE.Mesh(mistGeo, mistMat);
      drop.position.set(Math.cos(a) * r, 1.5 + (m % 5), Math.sin(a) * r);
      dolab.add(drop);
      doLabMistDrops.push({ mesh: drop, rx: Math.cos(a) * r, rz: Math.sin(a) * r, phase: (m * 0.27) % 1 });
    }

    const dlSign = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 1.5),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('THE DO LAB', 'COOLING MIST · SURPRISE DJ SETS', ['#2ee59d', '#00f0ff', '#ff4da6'])
      })
    );
    dlSign.position.set(0, 5.2, -8.5);
    dlSign.rotation.y = Math.PI;
    dolab.add(dlSign);
    root.add(dolab);
  }

  // 4) COLORFUL TENSILE SHADE SAILS LOUNGE & FREE WATER REFILL STATION (lx=+24, lz=+4)
  {
    const oasis = new THREE.Group();
    oasis.position.set(24, 0.12, 4);

    // 3 Overlapping Triangular Pastel Shade Sails
    const sailColors = [0xff7eb3, 0x38e8ff, 0xffd166];
    const sailCenters = [[-5.5, 0], [0, -2.5], [5.5, 0]];
    for (let s = 0; s < 3; s++) {
      const [sx, sz] = sailCenters[s];
      const sail = new THREE.Mesh(
        new THREE.CircleGeometry(4.8, 3),
        new THREE.MeshStandardMaterial({
          color: sailColors[s],
          emissive: sailColors[s],
          emissiveIntensity: 0.22,
          roughness: 0.65,
          side: THREE.DoubleSide
        })
      );
      sail.rotation.x = -Math.PI * 0.5 + (s - 1) * 0.14;
      sail.rotation.z = s * 0.9;
      sail.position.set(sx, 4.6 + (s % 2) * 0.5, sz);
      oasis.add(sail);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.0, 6), steelMat);
      pole.position.set(sx + (s - 1) * 2.4, 2.5, sz + 2.2);
      oasis.add(pole);
    }

    // Iconic Coachella "FREE WATER REFILL" Hydration Bar!
    const barMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.45 });
    const counter = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.15, 1.4), barMat);
    counter.position.set(0, 0.58, -4.2);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.6, 0.3), whiteMat);
    backWall.position.set(0, 1.3, -4.9);
    const waterSign = new THREE.Mesh(
      new THREE.PlaneGeometry(8.2, 1.35),
      new THREE.MeshBasicMaterial({
        map: createFestivalBannerTexture('FREE WATER REFILL', 'STAY HYDRATED · COACHELLA OASIS', ['#00f0ff', '#38bdf8', '#2ee59d'])
      })
    );
    waterSign.position.set(0, 3.25, -4.72);
    oasis.add(counter, backWall, waterSign);

    // 6 Chrome Push-Faucet Taps along the hydration counter
    for (let f = 0; f < 6; f++) {
      const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 6), steelMat);
      tap.position.set(-3.2 + f * 1.28, 1.35, -4.45);
      oasis.add(tap);
    }
    root.add(oasis);
  }

  // ── 18. SELFIE PHOTO-SPOT INFLUENCERS & PROXIMITY AI FESTIVAL BANTER (网红拍照打卡潮人!) ──
  {
    const phoneGeo = new THREE.BoxGeometry(0.09, 0.16, 0.02);
    const phoneMat = new THREE.MeshBasicMaterial({ color: 0xe8f9ff });
    const flashGeo = new THREE.SphereGeometry(0.18, 6, 5);

    const addSelfieCluster = (id, tag, centerX, centerZ, faceYaw, peopleCount, lines) => {
      const spot = {
        id,
        tag,
        worldX: cx + centerX,
        worldZ: cz + centerZ,
        lines,
        lineIdx: 0
      };
      selfieSpots.push(spot);

      for (let i = 0; i < peopleCount; i++) {
        const isPhotographer = i === 0;
        const offX = isPhotographer ? Math.sin(faceYaw) * 2.1 : (i - 1.5) * 1.15 * Math.cos(faceYaw);
        const offZ = isPhotographer ? Math.cos(faceYaw) * 2.1 : -(i - 1.5) * 1.15 * Math.sin(faceYaw);
        const person = createRealisticHuman({
          topColor: [0xff5ca8, 0x38e8ff, 0xffd166, 0xa855f7][(i + Math.abs(Math.round(centerX))) % 4],
          bottomColor: i % 2 === 0 ? 0xf2e8d5 : 0x1e2230,
          outfit: i % 2 === 0 ? 'party' : 'street',
          isFemale: i % 2 === 0,
          variant: 40 + i + Math.abs(Math.round(centerZ)) % 10,
          shadow: false
        });
        person.group.position.set(centerX + offX, 0.14, centerZ + offZ);
        person.group.rotation.y = isPhotographer ? faceYaw + Math.PI : faceYaw + (i - 1.5) * 0.18;

        if (isPhotographer) {
          // Holding up a glowing smartphone with periodic camera-flash pops!
          person.rightArm.rotation.x = -1.35;
          person.leftArm.rotation.x = -1.15;
          const phone = new THREE.Mesh(phoneGeo, phoneMat);
          phone.position.set(0, -0.54, 0.12);
          person.rightArm.add(phone);

          const fMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          const flash = new THREE.Mesh(flashGeo, fMat);
          flash.position.set(0, -0.54, 0.16);
          person.rightArm.add(flash);
          selfieFlashes.push({ mesh: flash, mat: fMat, phase: centerX * 0.13 + centerZ * 0.07 });
        } else {
          // Striking peace-sign / raised-hand selfie pose!
          person.rightArm.rotation.z = -1.1;
          person.rightArm.rotation.x = -0.35;
          person.leftArm.rotation.z = 0.42;
        }
        root.add(person.group);
      }
    };

    // 1) In front of Giant Floating Astronaut (lx=-25, lz=+22)
    addSelfieCluster('astro', '🚀 宇航员打卡潮人', -25, 22, Math.PI * 0.22, 4, [
      { id: 'coachella_chat_astro_0', text: '天哪，这宇航员也太出片了吧！快帮我蹲低一点拍，把后面摩天轮也带进去！' },
      { id: 'coachella_chat_astro_1', text: '等一下等一下，刚才那张闭眼了！再来一张，我发小红书就靠今天了！' }
    ]);
    // 2) In front of La Grande XL Ferris Wheel (lx=-46, lz=+48)
    addSelfieCluster('wheel', '🎡 摩天轮自拍乐迷', -46, 48, Math.PI * 0.18, 4, [
      { id: 'coachella_chat_wheel_0', text: '摩天轮亮灯的这一刻真的绝了，感觉一秒穿越到加州沙漠！' },
      { id: 'coachella_chat_wheel_1', text: '姐妹快看主舞台，Lady Gaga 那个三层红裙子鸟笼都要炸场了，拍完赶紧冲！' }
    ]);
    // 3) In front of Colossal Rainbow Cacti (lx=+45, lz=+46)
    addSelfieCluster('cacti', '🌵 彩虹仙人掌博主', 45, 46, -Math.PI * 0.72, 3, [
      { id: 'coachella_chat_cacti_0', text: '这排彩虹仙人掌好可爱啊，穿波西米亚风站这儿拍简直杂志封面！' },
      { id: 'coachella_chat_cacti_1', text: '刚才在 Yuma 帐篷里看那条镜面大白鲨蹦迪，腿都跳酸了，先在这拍两张歇会儿。' }
    ]);
    // 4) In front of Giant 3D COACHELLA Sign (lx=+31, lz=+35)
    addSelfieCluster('sign', '📸 COACHELLA 字牌打卡党', 31, 35, -Math.PI * 0.22, 3, [
      { id: 'coachella_chat_sign_0', text: '一进门先和 COACHELLA 大字牌合个影！今晚主舞台和 Sahara 我一个都不想错过！' },
      { id: 'coachella_chat_sign_1', text: '听说旁边免费补水站冰水随便接，先去灌满再去 Do LaB 喷个水雾降温！' }
    ]);
  }

  const confettiDummy = new THREE.Object3D();

  scene.add(root);

  return {
    group: root,
    update(dt, elapsed, nightFactor, playerPos = null) {
      const dist = playerPos ? Math.hypot(playerPos.x - cx, playerPos.z - cz) : 0;
      if (dist > 620) return;

      // Rotate the iconic 46m La Grande XL Ferris Wheel + keep all 36 glass gondolas upright + animate rainbow LED spokes!
      const wheelAngle = elapsed * 0.14;
      ferrisWheelSpin.rotation.z = wheelAngle;
      for (let i = 0; i < ferrisGondolas.length; i++) {
        ferrisGondolas[i].rotation.z = -wheelAngle;
      }
      for (let c = 0; c < ferrisLedMats.length; c++) {
        const hue = (elapsed * 0.08 + c / ferrisLedMats.length) % 1;
        ferrisLedMats[c].color.setHSL(hue, 0.96, 0.62);
      }

      // Animate Yuma Tent's Legendary Suspended Disco Shark & Spinning Center Mirrorball!
      if (yumaDiscoShark) {
        yumaDiscoShark.position.y = 8.2 + Math.sin(elapsed * 1.1) * 0.28;
        yumaDiscoShark.rotation.y = Math.PI * 0.22 + Math.sin(elapsed * 0.55) * 0.22;
        yumaDiscoShark.rotation.z = Math.sin(elapsed * 0.85) * 0.06;
      }
      if (yumaMirrorball) {
        yumaMirrorball.rotation.y = elapsed * 0.65;
      }
      if (yumaRayFan) {
        yumaRayFan.rotation.y = elapsed * 0.42;
      }
      // Animate Giant Floating Astronaut (Poetic Kinetics) & Giant Neon Butterfly!
      if (astronautGroup) {
        astronautGroup.position.y = 1.2 + Math.sin(elapsed * 0.9) * 0.42;
        astronautGroup.rotation.z = Math.sin(elapsed * 0.6) * 0.04;
      }
      if (astronautHead) {
        astronautHead.rotation.y = Math.sin(elapsed * 0.55) * 0.38;
      }
      if (butterflyWingL && butterflyWingR) {
        const flap = 0.25 + Math.sin(elapsed * 2.2) * 0.38;
        butterflyWingL.rotation.y = flap;
        butterflyWingR.rotation.y = -flap;
      }

      // Animate Es Devlin's Kinetic Video-Disc Halo & Lady Gaga atop the 3-Story Scarlet Birdcage!
      if (gagaVideoDisc) {
        gagaVideoDisc.rotation.x = Math.sin(elapsed * 0.7) * 0.28;
        gagaVideoDisc.rotation.z = Math.cos(elapsed * 0.55) * 0.18;
      }
      if (gagaQueenFigure) {
        gagaQueenFigure.leftArm.rotation.z = 1.15 + Math.sin(elapsed * 3.1) * 0.25;
        gagaQueenFigure.rightArm.rotation.z = -1.15 - Math.sin(elapsed * 3.1) * 0.25;
        gagaQueenFigure.group.rotation.y = Math.sin(elapsed * 0.9) * 0.28;
      }
      // Animate Sahara Mega-Hangar "Solar System" Kinetic Overhead Light Pods!
      for (let p = 0; p < saharaKineticPods.length; p++) {
        const pod = saharaKineticPods[p];
        pod.group.position.y = pod.baseY + Math.sin(elapsed * 1.6 + pod.phase) * 0.85;
        pod.group.rotation.z = Math.sin(elapsed * 1.1 + pod.phase) * 0.22;
      }
      // Sweep concert stage volumetric beams
      for (const b of animatedBeams) {
        b.mesh.rotation.z = Math.sin(elapsed * b.speed + b.phase) * 0.45;
        b.mesh.rotation.x = 0.28 + Math.cos(elapsed * 0.8 + b.phase) * 0.18;
      }

      // Sweep multi-stage neon laser arrays (soft, non-glaring beams sweeping over audience!)
      const laserIntensity = 0.15 + nightFactor * 0.13;
      for (let i = 0; i < animatedLasers.length; i++) {
        const l = animatedLasers[i];
        l.mesh.rotation.z = l.baseZ + Math.sin(elapsed * l.speed + l.phase) * l.sweepZ;
        l.mesh.rotation.x = l.baseX + Math.cos(elapsed * l.speed * 0.65 + l.phase) * l.sweepX;
        l.mat.opacity = laserIntensity * (0.76 + 0.24 * Math.sin(elapsed * 7.5 + l.phase));
      }

      // Rhythm-pulsing stage pyrotechnic flame jets!
      const beatCycle = (elapsed * 2.08) % 4.0; // Burst every 4 beats!
      const burstEnv = beatCycle < 0.72 ? Math.sin((beatCycle / 0.72) * Math.PI) : 0;
      for (let i = 0; i < animatedPyro.length; i++) {
        const p = animatedPyro[i];
        const flicker = 0.85 + 0.15 * Math.sin(elapsed * 32 + p.phase * 7);
        const hScale = Math.max(0.01, burstEnv * flicker);
        p.group.visible = burstEnv > 0.02;
        if (p.group.visible) {
          p.group.scale.set(0.75 + 0.35 * hScale, hScale, 0.75 + 0.35 * hScale);
        }
      }

      // Animate 6 staggered sky-high multi-burst aerial fireworks!
      for (let f = 0; f < fireworkShows.length; f++) {
        const fw = fireworkShows[f];
        const { x, z, peakY, period, offset } = fw.cfg;
        const phase = ((elapsed + offset) % period) / period;

        if (phase < 0.24) {
          // Rising comet rocket
          const u = phase / 0.24;
          const easeY = 14 + (peakY - 14) * (1 - Math.pow(1 - u, 2));
          fw.rocket.visible = true;
          fw.rocket.position.set(x, easeY, z);
          fw.rocketMat.opacity = 0.95;
          fw.flash.visible = false;
          for (let s = 0; s < fw.sparks.length; s++) fw.sparks[s].mesh.visible = false;
        } else if (phase < 0.86) {
          // Radiant starburst explosion & shimmering gravity droop
          const u = (phase - 0.24) / 0.62;
          const expand = 1 - Math.pow(1 - u, 2.2);
          const fade = Math.max(0, 1 - Math.pow(u, 1.55));
          fw.rocket.visible = false;

          // Bright core flash right at burst moment
          fw.flash.visible = u < 0.22;
          if (fw.flash.visible) {
            const fu = u / 0.22;
            fw.flash.position.set(x, peakY, z);
            fw.flash.scale.setScalar(0.6 + fu * 2.8);
            fw.flashMat.opacity = (1 - fu) * 0.85;
          }

          fw.matA.opacity = fade * (0.82 + 0.18 * Math.sin(elapsed * 26 + f));
          fw.matB.opacity = fade * (0.82 + 0.18 * Math.cos(elapsed * 24 + f));
          const sparkScale = Math.max(0.18, (1.15 - u * 0.8));
          const gravDrop = u * u * 11.5;

          for (let s = 0; s < fw.sparks.length; s++) {
            const sp = fw.sparks[s];
            sp.mesh.visible = true;
            sp.mesh.position.set(
              x + sp.vx * expand,
              peakY + sp.vy * expand - gravDrop,
              z + sp.vz * expand
            );
            sp.mesh.scale.setScalar(sparkScale);
          }
        } else {
          // Brief pause before next launch
          fw.rocket.visible = false;
          fw.flash.visible = false;
          for (let s = 0; s < fw.sparks.length; s++) fw.sparks[s].mesh.visible = false;
        }
      }

      // Gentle breeze drift on the floating rainbow balloon chain & festival totems
      for (const bal of animatedBalloons) {
        bal.mesh.position.y = bal.baseY + Math.sin(elapsed * 1.5 + bal.phase) * 0.6;
      }

      // Fluttering Metallic Confetti Storm over Lady Gaga Main Stage & Sahara Tent!
      if (confettiInst && dist < 340) {
        for (let i = 0; i < confettiData.length; i++) {
          const c = confettiData[i];
          const fallT = (elapsed * c.speed + c.phase) % 1;
          const cy = c.maxH * (1 - fallT) + 0.6;
          const cxOff = Math.sin(elapsed * 2.1 + c.phase * 12) * c.swayAmp;
          const czOff = Math.cos(elapsed * 1.7 + c.phase * 10) * c.swayAmp;
          confettiDummy.position.set(c.baseX + cxOff, cy, c.baseZ + czOff);
          confettiDummy.rotation.set(elapsed * c.spinX + i, elapsed * c.spinY + i, elapsed * 1.5);
          confettiDummy.scale.setScalar(1.0);
          confettiDummy.updateMatrix();
          confettiInst.setMatrixAt(i, confettiDummy.matrix);
        }
        confettiInst.instanceMatrix.needsUpdate = true;
      }

      // Rolling Low-Lying Stage Dry-Ice Fog Billows!
      if (dist < 320) {
        for (let i = 0; i < stageFogClouds.length; i++) {
          const f = stageFogClouds[i];
          f.mesh.position.x = f.baseX + Math.sin(elapsed * 0.55 + f.phase) * 2.4;
          f.mesh.position.z = f.baseZ + Math.cos(elapsed * 0.48 + f.phase) * 2.2;
          f.mesh.rotation.y = elapsed * 0.18 * f.dir + f.phase;
          const s = 0.88 + 0.22 * Math.sin(elapsed * 0.9 + f.phase);
          f.mesh.scale.set(s, 1, s);
        }
      }

      // Animate Do LaB Cooling Water-Mist Puffs drifting gently down!
      if (dist < 260) {
        for (let m = 0; m < doLabMistDrops.length; m++) {
          const md = doLabMistDrops[m];
          const t = (elapsed * 0.28 + md.phase) % 1;
          md.mesh.position.set(
            md.rx + Math.sin(elapsed * 1.4 + m) * 0.45,
            6.1 - t * 5.2,
            md.rz + Math.cos(elapsed * 1.2 + m) * 0.45
          );
          const sc = 0.55 + t * 0.95;
          md.mesh.scale.setScalar(sc);
        }
      }

      // Smartphone camera-flash pops & proximity Neural AI festivalgoer selfie banter!
      if (dist < 220) {
        for (let f = 0; f < selfieFlashes.length; f++) {
          const fl = selfieFlashes[f];
          const cyc = (elapsed * 0.42 + fl.phase) % 1;
          const isPop = cyc < 0.055;
          fl.mesh.visible = isPop;
          if (isPop) {
            const u = cyc / 0.055;
            fl.mat.opacity = Math.sin(u * Math.PI) * 0.95;
            fl.mesh.scale.setScalar(0.8 + Math.sin(u * Math.PI) * 1.4);
          }
        }
        if (playerPos && elapsed - lastSelfieChatTime > 9.5 && playerPos.y < GROUND_Y + 5.5) {
          for (let s = 0; s < selfieSpots.length; s++) {
            const sp = selfieSpots[s];
            if (Math.hypot(playerPos.x - sp.worldX, playerPos.z - sp.worldZ) < 9.5) {
              lastSelfieChatTime = elapsed;
              const clip = sp.lines[sp.lineIdx % sp.lines.length];
              sp.lineIdx++;
              const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
              if (toastEl) {
                toastEl.textContent = `${sp.tag}：“${clip.text}”`;
                toastEl.classList.add('show');
                clearTimeout(window.__coachellaSelfieTimer);
                window.__coachellaSelfieTimer = setTimeout(() => toastEl.classList.remove('show'), 5000);
              }
              if (!soundEngine || soundEngine.enabled) {
                playNeuralVoice(soundEngine, clip.id, clip.text, { reverb: false, volume: 0.96 });
              }
              break;
            }
          }
        }
      }

      // Lively dancing festival crowds waving glowsticks!
      if (dist < 280) {
        for (const d of animatedDancers) {
          const hop = Math.abs(Math.sin(elapsed * 6.8 + d.phase)) * 0.17;
          d.group.position.y = d.baseY + hop;
          d.armL.rotation.z = 0.45 + Math.sin(elapsed * 6.8 + d.phase) * 0.45;
          d.armR.rotation.z = -0.45 - Math.sin(elapsed * 6.8 + d.phase) * 0.45;
        }
      }
    }
  };
}
