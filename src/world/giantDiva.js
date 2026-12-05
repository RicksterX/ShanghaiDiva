import * as THREE from 'three';
import { GROUND_Y } from './config.js';
import { DIVA_TRACKS } from '../audio/divaSong.js';

// Create glittering haute-couture fabric textures for all 4 distinct Diva outfits!
function createOutfitTexture(style = 'opera') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  if (style === 'opera') {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#c81d66');
    grad.addColorStop(0.45, '#8a0f4d');
    grad.addColorStop(0.8, '#4a0b3a');
    grad.addColorStop(1, '#260824');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 1600; i++) {
      const px = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * 512;
      const py = Math.abs((Math.sin(i * 78.233) * 24634.6345) % 1) * 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 138, 0.92)' : i % 3 === 1 ? 'rgba(255, 118, 194, 0.85)' : 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(px, py, 1.3 + (i % 4) * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'disco') {
    // Holographic Silver-Chrome & Electric-Cyan Mirrorball Tiles!
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#4cf0ff');
    grad.addColorStop(0.35, '#d6e8ff');
    grad.addColorStop(0.7, '#b552ff');
    grad.addColorStop(1, '#2ae2ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const tile = 24;
    for (let y = 0; y < 512; y += tile) {
      for (let x = 0; x < 512; x += tile) {
        const lum = 0.45 + 0.55 * Math.abs(Math.sin((x + y * 3) * 0.17));
        ctx.fillStyle = lum > 0.78 ? 'rgba(255,255,255,0.72)' : lum < 0.58 ? 'rgba(18,28,60,0.42)' : 'rgba(90,235,255,0.38)';
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      }
    }
  } else if (style === 'jazz') {
    // 1930s Shanghai Gatsby Black Velvet & Champagne-Gold Art Deco Scallop Beading!
    ctx.fillStyle = '#141218';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#f2c76e';
    ctx.lineWidth = 4;
    for (let row = 0; row < 560; row += 48) {
      const shift = (row / 48) % 2 === 0 ? 0 : 32;
      for (let col = -32; col < 560; col += 64) {
        for (let r = 10; r <= 30; r += 10) {
          ctx.beginPath();
          ctx.arc(col + shift, row, r, Math.PI, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
    // Sparkling gold pearl beads
    for (let i = 0; i < 600; i++) {
      const px = Math.abs((Math.sin(i * 19.3) * 14321.1) % 1) * 512;
      const py = Math.abs((Math.sin(i * 41.7) * 29113.7) % 1) * 512;
      ctx.fillStyle = i % 2 === 0 ? '#ffe59c' : '#ffcf5c';
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'wuniang') {
    // Exotic Persian-Meets-Cyber-Rave Ultraviolet, Hot-Magenta & Gold Jewel-Scale Fabric!
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#7209b7');
    grad.addColorStop(0.35, '#f72585');
    grad.addColorStop(0.7, '#4361ee');
    grad.addColorStop(1, '#ffbe0b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Ornate golden diamond-mesh & jewel-coin belly-dance embroidery
    ctx.strokeStyle = 'rgba(255, 224, 110, 0.85)';
    ctx.lineWidth = 3.5;
    for (let i = -512; i < 1024; i += 44) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 512, 512);
      ctx.moveTo(i + 512, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
    }
    for (let y = 22; y < 512; y += 44) {
      for (let x = 22; x < 512; x += 44) {
        ctx.fillStyle = (x + y) % 88 === 0 ? '#38f9ff' : '#ffe46b';
        ctx.beginPath();
        ctx.arc(x, y, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Guofeng Imperial Vermilion-Red, Obsidian & Gold Phoenix-Cloud Brocade!
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#c8162a');
    grad.addColorStop(0.5, '#8f0d1c');
    grad.addColorStop(0.85, '#3b0912');
    grad.addColorStop(1, '#1a060b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Ornate golden auspicious cloud & phoenix embroidery
    ctx.strokeStyle = '#ffd566';
    ctx.lineWidth = 4.5;
    for (let row = 36; row < 512; row += 72) {
      for (let col = 28; col < 512; col += 90) {
        ctx.beginPath();
        ctx.arc(col, row, 20, Math.PI * 0.15, Math.PI * 1.55);
        ctx.arc(col + 28, row + 8, 14, Math.PI * 0.85, Math.PI * 2.15);
        ctx.stroke();
      }
    }
    // Imperial gold & jade hem embroidery border
    ctx.fillStyle = '#2ad9b4';
    ctx.fillRect(0, 448, 512, 18);
    ctx.fillStyle = '#ffd666';
    ctx.fillRect(0, 466, 512, 46);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Create glowing musical note sprite texture (♪, ♫, ♬, ✦)
function createMusicNoteTexture(symbol, color) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 84px -apple-system, sans-serif';
  ctx.shadowColor = color;
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(symbol, 64, 66);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.55;
  ctx.fillText(symbol, 64, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Load user's uploaded photo and crop & feather-blend cleanly into a crisp 512x512 face oval
function createFeatheredFaceTexture(imageUrl) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm skin placeholder while loading
  ctx.fillStyle = '#d9a489';
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    ctx.clearRect(0, 0, 512, 512);

    // Draw face cropped tightly around the expressive portrait face region
    // Uploaded portrait has face nicely centered around x: 13%..87%, y: 17%..81%
    const sx = img.width * 0.13;
    const sy = img.height * 0.17;
    const sw = img.width * 0.74;
    const sh = img.height * 0.64;

    ctx.save();
    // Smooth oval clip with soft feather
    ctx.beginPath();
    ctx.ellipse(256, 256, 238, 246, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, 10, 4, 492, 504);
    ctx.restore();

    // Soft radial edge feather so the face melts naturally into the sculpted 3D head & glam hair
    const edgeGrad = ctx.createRadialGradient(256, 256, 178, 256, 256, 246);
    edgeGrad.addColorStop(0, 'rgba(220, 165, 138, 0)');
    edgeGrad.addColorStop(0.72, 'rgba(220, 165, 138, 0.08)');
    edgeGrad.addColorStop(1, 'rgba(216, 158, 132, 0.92)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, 512, 512);

    tex.needsUpdate = true;
  };
  img.src = imageUrl;

  return tex;
}

export function buildGiantDiva(scene) {
  const root = new THREE.Group();
  root.name = 'GiantSuperstarDiva';
  root.visible = false;

  // Grand Skyscraper Scale (~235m tall, towering right next to Jin Mao & Oriental Pearl!)
  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xdca48a,
    roughness: 0.52,
    metalness: 0.05
  });
  const sequinTex = createOutfitTexture('opera');
  const discoTex = createOutfitTexture('disco');
  const jazzTex = createOutfitTexture('jazz');
  const guofengTex = createOutfitTexture('guofeng');
  const wuniangTex = createOutfitTexture('wuniang');

  const gownMat = new THREE.MeshStandardMaterial({
    map: sequinTex,
    emissiveMap: sequinTex,
    emissive: new THREE.Color(0xff4fa3),
    emissiveIntensity: 0.52,
    roughness: 0.28,
    metalness: 0.58
  });
  const discoMat = new THREE.MeshStandardMaterial({
    map: discoTex,
    emissiveMap: discoTex,
    emissive: new THREE.Color(0x52e8ff),
    emissiveIntensity: 0.85,
    roughness: 0.14,
    metalness: 0.92,
    side: THREE.DoubleSide
  });
  const jazzMat = new THREE.MeshStandardMaterial({
    map: jazzTex,
    emissiveMap: jazzTex,
    emissive: new THREE.Color(0xffbe52),
    emissiveIntensity: 0.65,
    roughness: 0.34,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const guofengMat = new THREE.MeshStandardMaterial({
    map: guofengTex,
    emissiveMap: guofengTex,
    emissive: new THREE.Color(0xff3b52),
    emissiveIntensity: 0.72,
    roughness: 0.32,
    metalness: 0.55,
    side: THREE.DoubleSide
  });
  const wuniangMat = new THREE.MeshStandardMaterial({
    map: wuniangTex,
    emissiveMap: wuniangTex,
    emissive: new THREE.Color(0xff32c8),
    emissiveIntensity: 0.78,
    roughness: 0.24,
    metalness: 0.78,
    side: THREE.DoubleSide
  });
  const wuniangSilkMat = new THREE.MeshStandardMaterial({
    color: 0xff38c8,
    emissive: 0xb81ee6,
    emissiveIntensity: 0.85,
    roughness: 0.22,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xffe468,
    emissive: 0xff28c8,
    emissiveIntensity: 1.45,
    roughness: 0.18,
    side: THREE.DoubleSide
  });
  const jadeSilkMat = new THREE.MeshStandardMaterial({
    color: 0x30f0c8,
    emissive: 0x1ac8a8,
    emissiveIntensity: 1.4,
    roughness: 0.28,
    side: THREE.DoubleSide
  });
  const whiteFeatherMat = new THREE.MeshStandardMaterial({
    color: 0xfbf8f2,
    emissive: 0xffe4bc,
    emissiveIntensity: 0.45,
    roughness: 0.85
  });
  const blackSatinMat = new THREE.MeshStandardMaterial({
    color: 0x16141a,
    roughness: 0.32,
    metalness: 0.35
  });
  const cyanNeonMat = new THREE.MeshStandardMaterial({
    color: 0x5cf2ff,
    emissive: 0x24dcff,
    emissiveIntensity: 2.3,
    roughness: 0.18
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffd778,
    emissive: 0xffae2e,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.9
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1e1118,
    emissive: 0x2a0c1e,
    emissiveIntensity: 0.25,
    roughness: 0.32,
    metalness: 0.45
  });
  const neonPinkMat = new THREE.MeshStandardMaterial({
    color: 0xff5eb8,
    emissive: 0xff2288,
    emissiveIntensity: 2.2,
    roughness: 0.2
  });
  const diamondMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x9ef0ff,
    emissiveIntensity: 2.5,
    roughness: 0.08,
    metalness: 0.9
  });

  // Track all toggleable outfit groups by trackId so switching songs transforms her ENTIRE look!
  const outfitParts = { opera: [], disco: [], jazz: [], guofeng: [], wuniang: [] };
  function registerOutfitPart(styleId, obj) {
    obj.visible = styleId === 'opera';
    outfitParts[styleId].push(obj);
    return obj;
  }

  // =========================================================================
  // 1. LEGS & TOWERING SPARKLY STILETTO HIGH HEELS (y = 0 to 105m)
  // =========================================================================
  function createLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 10.5, 108, 0);

    // Thigh
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 5.2, 50, 16), skinMat);
    thigh.position.y = -25;
    thigh.castShadow = true;
    hip.add(thigh);

    // Calf
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 3.4, 48, 16), skinMat);
    calf.position.y = -72;
    hip.add(calf);

    // Glamorous High-Heel Stiletto Boot/Shoe!
    const shoeBase = new THREE.Mesh(new THREE.BoxGeometry(8.5, 6.5, 18), gownMat);
    shoeBase.position.set(0, -101, 4.5);
    hip.add(shoeBase);

    const stilettoHeel = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.8, 14, 10), goldMat);
    stilettoHeel.position.set(0, -101, -4.5);
    hip.add(stilettoHeel);

    const glowingSole = new THREE.Mesh(new THREE.BoxGeometry(9.0, 1.4, 18.5), neonPinkMat);
    glowingSole.position.set(0, -104.5, 4.5);
    hip.add(glowingSole);

    // Disco Style Exclusive: Knee-High Metallic Silver-Cyan Platform Go-Go Boots!
    const discoBoot = new THREE.Group();
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 4.4, 48, 16), discoMat);
    bootShaft.position.y = -74;
    const bootRing = new THREE.Mesh(new THREE.TorusGeometry(5.9, 0.75, 8, 20), cyanNeonMat);
    bootRing.rotation.x = Math.PI / 2;
    bootRing.position.y = -50;
    discoBoot.add(bootShaft, bootRing);
    hip.add(registerOutfitPart('disco', discoBoot));

    // Wuniang Exclusive: Glowing Neon-Gold & Ultraviolet Dancer Ankle Cuffs!
    const wnAnkle = new THREE.Group();
    for (const ay of [-82, -88]) {
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.75, 8, 20), ribbonMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = ay;
      wnAnkle.add(cuff);
    }
    hip.add(registerOutfitPart('wuniang', wnAnkle));

    return hip;
  }

  const leftLeg = createLeg(-1);
  const rightLeg = createLeg(1);
  bodyRoot.add(leftLeg, rightLeg);

  // =========================================================================
  // 2. FOUR COMPLETELY DISTINCT HAUTE-COUTURE OUTFITS (Instant Switch per Song!)
  // =========================================================================
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 108, 0);
  bodyRoot.add(torsoGroup);

  // --- OUTFIT 1: 🎭 OPERA POP — Royal Crimson-Magenta Ballgown & Feather Puffs ---
  const operaOutfit = registerOutfitPart('opera', new THREE.Group());
  torsoGroup.add(operaOutfit);

  const skirtMat = new THREE.MeshStandardMaterial({
    map: sequinTex,
    emissiveMap: sequinTex,
    emissive: new THREE.Color(0xff4299),
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.58,
    side: THREE.DoubleSide
  });
  const skirtBack = new THREE.Mesh(
    new THREE.CylinderGeometry(15.5, 42, 98, 28, 1, true, Math.PI * 0.26, Math.PI * 1.48),
    skirtMat
  );
  skirtBack.position.y = -48;
  skirtBack.rotation.y = Math.PI;
  operaOutfit.add(skirtBack);

  const hemRing = new THREE.Mesh(new THREE.TorusGeometry(42, 1.5, 10, 48, Math.PI * 1.48), goldMat);
  hemRing.rotation.x = Math.PI / 2;
  hemRing.rotation.z = Math.PI * 0.26;
  hemRing.position.y = -97;
  operaOutfit.add(hemRing);

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 15.8, 22, 20), gownMat);
  waist.position.y = 11;
  operaOutfit.add(waist);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(12.8, 1.8, 10, 32), goldMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 14;
  operaOutfit.add(belt);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(17.5, 12.2, 34, 20), gownMat);
  chest.position.y = 38;
  chest.scale.set(1.08, 1, 0.78);
  chest.castShadow = true;
  operaOutfit.add(chest);

  for (const side of [-1, 1]) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(11.5, 1), neonPinkMat);
    puff.position.set(side * 21, 53, -1);
    puff.scale.set(1.1, 0.88, 0.95);
    operaOutfit.add(puff);
  }
  const collarNecklace = new THREE.Mesh(new THREE.TorusGeometry(9.2, 1.5, 10, 28), diamondMat);
  collarNecklace.rotation.x = Math.PI / 2 + 0.15;
  collarNecklace.position.set(0, 56, 1.5);
  operaOutfit.add(collarNecklace);

  // --- OUTFIT 2: 🪩 DISCO EDM — Cyber-Chrome Mirrorball Bodysuit, Mini-Skirt & Winged Pauldrons! ---
  const discoOutfit = registerOutfitPart('disco', new THREE.Group());
  torsoGroup.add(discoOutfit);

  const discoBody = new THREE.Mesh(new THREE.CylinderGeometry(17.2, 13.0, 52, 24), discoMat);
  discoBody.position.y = 29;
  discoBody.scale.set(1.06, 1, 0.78);
  discoOutfit.add(discoBody);

  // Flared Holographic Pleated Mini-Skirt (short & energetic!)
  const miniSkirt = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 31, 34, 28, 1, true), discoMat);
  miniSkirt.position.y = -14;
  discoOutfit.add(miniSkirt);
  const miniHem = new THREE.Mesh(new THREE.TorusGeometry(31, 1.35, 10, 40), cyanNeonMat);
  miniHem.rotation.x = Math.PI / 2;
  miniHem.position.y = -31;
  discoOutfit.add(miniHem);

  // Futuristic Winged Chrome Shoulder Pauldrons & Neon Belt
  const discoBelt = new THREE.Mesh(new THREE.TorusGeometry(13.6, 1.6, 10, 32), cyanNeonMat);
  discoBelt.rotation.x = Math.PI / 2;
  discoBelt.position.y = 7;
  discoOutfit.add(discoBelt);
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.ConeGeometry(11.5, 24, 4), discoMat);
    wing.position.set(side * 24, 54, -2);
    wing.rotation.z = -side * 1.08;
    discoOutfit.add(wing);
  }

  // --- OUTFIT 3: 🎷 SHANGHAI JAZZ — 1930s Gatsby Gold-Black Fringe Dress & White Feather Boa! ---
  const jazzOutfit = registerOutfitPart('jazz', new THREE.Group());
  torsoGroup.add(jazzOutfit);

  const jazzBodice = new THREE.Mesh(new THREE.CylinderGeometry(16.8, 13.5, 56, 24), jazzMat);
  jazzBodice.position.y = 28;
  jazzBodice.scale.set(1.04, 1, 0.78);
  jazzOutfit.add(jazzBodice);

  // Sleek Gatsby Fringe Flapper/Qipao Skirt with 4 shimmering golden tassel tiers!
  const jazzSkirt = new THREE.Mesh(new THREE.CylinderGeometry(14.8, 19.5, 62, 24), jazzMat);
  jazzSkirt.position.y = -30;
  jazzOutfit.add(jazzSkirt);
  for (const fy of [-6, -24, -42, -60]) {
    const r = 15.6 + (-fy / 60) * 4.4;
    const fringe = new THREE.Mesh(new THREE.TorusGeometry(r, 1.3, 8, 36), goldMat);
    fringe.rotation.x = Math.PI / 2;
    fringe.position.y = fy;
    jazzOutfit.add(fringe);
  }

  // Luxurious Fluffy Snow-White 1930s Vintage Feather Boa draped around her shoulders!
  for (let i = 0; i < 12; i++) {
    const a = -0.35 + (i / 11) * (Math.PI + 0.7);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(7.2, 12, 10), whiteFeatherMat);
    puff.position.set(Math.cos(a) * 21, 51 - Math.abs(Math.sin(a)) * 4, Math.sin(a) * 14 - 4);
    jazzOutfit.add(puff);
  }
  // Long white pearl necklace strand
  const pearlStrand = new THREE.Mesh(new THREE.TorusGeometry(11.2, 0.85, 8, 28), whiteFeatherMat);
  pearlStrand.position.set(0, 41, 13.5);
  pearlStrand.rotation.x = 0.2;
  jazzOutfit.add(pearlStrand);

  // --- OUTFIT 4: 🏮 GUOFENG CYBERPUNK — Imperial Red-Gold Hanfu Ruqun, Jade Sash & Fairy Pibo! ---
  const guofengOutfit = registerOutfitPart('guofeng', new THREE.Group());
  torsoGroup.add(guofengOutfit);

  // Imperial High-Waisted Ruqun (齐胸襦裙) Bodice + Wide Flowing Pleated Ceremonial Skirt!
  const hfBodice = new THREE.Mesh(new THREE.CylinderGeometry(17.4, 15.2, 42, 24), guofengMat);
  hfBodice.position.y = 35;
  hfBodice.scale.set(1.06, 1, 0.8);
  guofengOutfit.add(hfBodice);

  const hfSkirt = new THREE.Mesh(new THREE.CylinderGeometry(16.2, 46, 106, 32, 1, true), guofengMat);
  hfSkirt.position.y = -38;
  guofengOutfit.add(hfSkirt);

  // Glowing Jade-Cyan High-Waist Satin Sash & Long Trailing Silk Ribbons (玉青飘带)
  const jadeSash = new THREE.Mesh(new THREE.TorusGeometry(16.8, 2.4, 10, 36), jadeSilkMat);
  jadeSash.rotation.x = Math.PI / 2;
  jadeSash.position.y = 22;
  guofengOutfit.add(jadeSash);

  for (const sx of [-7.5, 7.5]) {
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(4.2, 74, 1.2), jadeSilkMat);
    ribbon.position.set(sx, -16, 16.5);
    ribbon.rotation.z = sx * 0.015;
    guofengOutfit.add(ribbon);
  }

  // Dunhuang Floating Golden Fairy Shawl (飞天披帛) arching majestically behind her shoulders!
  const piboArc = new THREE.Mesh(new THREE.TorusGeometry(36, 2.2, 10, 40, Math.PI * 1.18), goldMat);
  piboArc.position.set(0, 58, -14);
  piboArc.rotation.z = -Math.PI * 0.09;
  guofengOutfit.add(piboArc);

  // --- OUTFIT 5: 💃 WUNIANG (舞娘) — Exotic Neon Belly-Dance Crop Top, Gold Coin Belt & Swirling Sheer Skirt! ---
  const wuniangOutfit = registerOutfitPart('wuniang', new THREE.Group());
  torsoGroup.add(wuniangOutfit);

  // Sculpted Bare Midriff Belly + Sparkling Bejeweled Violet-Gold Halter Crop Top!
  const wnMidriff = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 14.5, 22, 20), skinMat);
  wnMidriff.position.y = 11;
  wnMidriff.scale.set(1.04, 1, 0.78);
  wuniangOutfit.add(wnMidriff);

  const wnCropTop = new THREE.Mesh(new THREE.CylinderGeometry(17.6, 13.0, 28, 24), wuniangMat);
  wnCropTop.position.y = 39;
  wnCropTop.scale.set(1.08, 1, 0.8);
  wuniangOutfit.add(wnCropTop);

  // Exotic Golden Belly-Chain & Jangling Coin Hip-Scarf Belt!
  const bellyChain = new THREE.Mesh(new THREE.TorusGeometry(13.0, 0.9, 8, 32), goldMat);
  bellyChain.rotation.x = Math.PI / 2;
  bellyChain.position.y = 14;
  wuniangOutfit.add(bellyChain);

  const coinBelt = new THREE.Mesh(new THREE.TorusGeometry(15.6, 2.2, 10, 36), goldMat);
  coinBelt.rotation.x = Math.PI / 2;
  coinBelt.position.y = 1;
  wuniangOutfit.add(coinBelt);
  for (let ci = 0; ci < 16; ci++) {
    const a = (ci / 16) * Math.PI * 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(2.0, 0), ci % 2 === 0 ? cyanNeonMat : goldMat);
    gem.position.set(Math.cos(a) * 16.5, -2.8, Math.sin(a) * 16.5);
    wuniangOutfit.add(gem);
  }

  // Dramatic Layered Swirling Translucent Neon-Silk Dancer Skirt (flares open in front!)
  const wnSkirtOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(15.2, 46, 76, 32, 1, true, Math.PI * 0.3, Math.PI * 1.4),
    wuniangSilkMat
  );
  wnSkirtOuter.position.y = -38;
  wnSkirtOuter.rotation.y = Math.PI;
  wuniangOutfit.add(wnSkirtOuter);

  const wnSkirtInner = new THREE.Mesh(
    new THREE.CylinderGeometry(15.5, 32, 42, 28, 1, true),
    wuniangMat
  );
  wnSkirtInner.position.y = -19;
  wuniangOutfit.add(wnSkirtInner);

  // Glowing Neon Shoulder Armlets & Back Dance Halo Wings!
  for (const side of [-1, 1]) {
    const shGem = new THREE.Mesh(new THREE.OctahedronGeometry(5.5, 0), cyanNeonMat);
    shGem.position.set(side * 20, 52, 0);
    wuniangOutfit.add(shGem);
  }

  // Neck (shared across all outfits)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.8, 16, 16), skinMat);
  neck.position.set(0, 62, 0);
  torsoGroup.add(neck);

  // =========================================================================
  // 3. EXPRESSIVE SCULPTED HEAD WITH USER'S UPLOADED PHOTO + DIVA HAIR & TIARA!
  // =========================================================================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 82, 0); // Head center at ~190m high (crown reaches ~232m!)
  torsoGroup.add(headGroup);

  // Base sculpted 3D cranium
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(16.5, 28, 22), skinMat);
  cranium.scale.set(0.92, 1.16, 0.94);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Sculpted Front 3D Face Dome (zero UV distortion — user's uploaded singing face shines front & center!)
  const faceGeo = new THREE.CircleGeometry(16.8, 40);
  const fPos = faceGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const fx = fPos.getX(i);
    const fy = fPos.getY(i);
    const r = Math.min(1, Math.hypot(fx, fy) / 16.8);
    // Bulge cleanly forward into a 3D contoured oval face
    const bulgeZ = Math.cos(r * Math.PI * 0.5) * 7.8;
    fPos.setX(i, fx * 0.94);
    fPos.setY(i, fy * 1.15);
    fPos.setZ(i, bulgeZ);
  }
  faceGeo.computeVertexNormals();

  const faceTex = createFeatheredFaceTexture('/diva-face.jpg');
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    emissiveMap: faceTex,
    emissive: new THREE.Color(0xfff0e8),
    emissiveIntensity: 0.62, // Brightly lit like she's under a concert follow-spot!
    transparent: true,
    roughness: 0.42,
    metalness: 0.04
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.set(0, 0.5, 11.2);
  headGroup.add(faceMesh);

  // Voluminous Flowing Glamorous Superstar Diva Hair framing the face & cascading down back!
  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(18.6, 24, 18), hairMat);
  hairCrown.scale.set(1.06, 1.08, 1.05);
  hairCrown.position.set(0, 4.5, -4.5);
  headGroup.add(hairCrown);

  // Flowing side glamour waves (carefully positioned to frame the cheeks without covering the face!)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const curl = new THREE.Mesh(new THREE.SphereGeometry(8.5 - i * 0.6, 14, 12), hairMat);
      curl.scale.set(0.85, 1.45, 0.95);
      curl.position.set(side * (16.5 + i * 1.5), 6 - i * 11, -2 - i * 2.2);
      headGroup.add(curl);
    }
    // Giant sparkling diamond hoop earrings!
    const earring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.55, 8, 20), diamondMat);
    earring.position.set(side * 16.5, -5.5, 2.5);
    earring.rotation.y = Math.PI / 2;
    headGroup.add(earring);
  }

  // Long cascading layered Hollywood Diva hair waves down her back & shoulders
  const backHairGroup = new THREE.Group();
  for (let row = 0; row < 4; row++) {
    for (let col = -2; col <= 2; col++) {
      const wave = new THREE.Mesh(
        new THREE.SphereGeometry(9.2 - row * 0.55, 14, 12),
        hairMat
      );
      wave.scale.set(1.0, 1.55, 0.85);
      wave.position.set(
        col * (7.5 + row * 0.8),
        6 - row * 12.5,
        -12 - row * 1.4 - Math.abs(col) * 1.2
      );
      backHairGroup.add(wave);
    }
  }
  headGroup.add(backHairGroup);

  // 1. OPERA HEADPIECE: Sparkling Golden & Diamond Superstar Diva Tiara / Crown!
  const tiaraGroup = registerOutfitPart('opera', new THREE.Group());
  tiaraGroup.position.set(0, 19.5, 4.5);
  tiaraGroup.rotation.x = -0.18;
  const tiaraBand = new THREE.Mesh(new THREE.TorusGeometry(11.5, 1.15, 8, 28, Math.PI * 1.15), goldMat);
  tiaraBand.rotation.x = Math.PI / 2;
  tiaraBand.rotation.z = -Math.PI * 0.08;
  tiaraGroup.add(tiaraBand);

  for (let i = -2; i <= 2; i++) {
    const a = i * 0.42;
    const h = 10.5 - Math.abs(i) * 2.4;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.7, h, 4), goldMat);
    spire.position.set(Math.sin(a) * 11, h / 2, Math.cos(a) * 11 - 4);
    tiaraGroup.add(spire);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(i === 0 ? 2.6 : 1.6, 0), diamondMat);
    gem.position.set(Math.sin(a) * 11, h + 1.4, Math.cos(a) * 11 - 4);
    tiaraGroup.add(gem);
  }
  headGroup.add(tiaraGroup);

  // 2. DISCO HEADPIECE: Floating Holographic Neon Mirrorball Halo & Star Band!
  const discoHead = registerOutfitPart('disco', new THREE.Group());
  const discoHalo = new THREE.Mesh(new THREE.TorusGeometry(24, 1.2, 10, 40), cyanNeonMat);
  discoHalo.position.set(0, 10, -10);
  discoHead.add(discoHalo);
  const mirrorBallCrown = new THREE.Mesh(new THREE.IcosahedronGeometry(7.2, 1), discoMat);
  mirrorBallCrown.position.set(0, 27, 0);
  discoHead.add(mirrorBallCrown);
  headGroup.add(discoHead);

  // 3. JAZZ HEADPIECE: Chic 1930s Pearl & Crimson Plume Fascinator Headband!
  const jazzHead = registerOutfitPart('jazz', new THREE.Group());
  const jazzBand = new THREE.Mesh(new THREE.TorusGeometry(16.2, 1.35, 8, 32), goldMat);
  jazzBand.rotation.x = Math.PI / 2 + 0.25;
  jazzBand.position.set(0, 14, 2);
  jazzHead.add(jazzBand);
  for (let p = 0; p < 3; p++) {
    const plume = new THREE.Mesh(new THREE.ConeGeometry(3.2, 19, 6), p === 1 ? whiteFeatherMat : neonPinkMat);
    plume.position.set(13 + p * 2.8, 22 + p * 1.5, 4);
    plume.rotation.z = -0.45 - p * 0.18;
    jazzHead.add(plume);
  }
  headGroup.add(jazzHead);

  // 4. GUOFENG HEADPIECE: Ornate Golden Imperial Phoenix Crown (凤冠步摇)!
  const gfHead = registerOutfitPart('guofeng', new THREE.Group());
  const gfCrown = new THREE.Mesh(new THREE.CylinderGeometry(14, 12, 8.5, 16, 1, true), goldMat);
  gfCrown.position.set(0, 21, 1);
  gfHead.add(gfCrown);
  const gfCenterFan = new THREE.Mesh(new THREE.CircleGeometry(13, 18, 0, Math.PI), goldMat);
  gfCenterFan.position.set(0, 23, 4);
  gfHead.add(gfCenterFan);
  const gfJadeGem = new THREE.Mesh(new THREE.OctahedronGeometry(4.2, 0), jadeSilkMat);
  gfJadeGem.position.set(0, 27, 6);
  gfHead.add(gfJadeGem);
  // Long Golden Hairpin Tassels (步摇流苏) dangling on both sides!
  for (const side of [-1, 1]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 16, 8), goldMat);
    pin.rotation.z = side * 0.65;
    pin.position.set(side * 18, 23, 2);
    gfHead.add(pin);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.2, 14, 8), jadeSilkMat);
    tassel.position.set(side * 22, 12, 3);
    gfHead.add(tassel);
  }
  headGroup.add(gfHead);

  // 5. WUNIANG HEADPIECE: Exotic Persian Bejeweled Golden Forehead Chain & Glowing Neon Star Crown!
  const wnHead = registerOutfitPart('wuniang', new THREE.Group());
  const wnBand = new THREE.Mesh(new THREE.TorusGeometry(16.6, 1.15, 8, 36), goldMat);
  wnBand.rotation.x = Math.PI / 2 + 0.14;
  wnBand.position.set(0, 13.5, 2.5);
  wnHead.add(wnBand);
  // Central glowing turquoise forehead teardrop jewel (波斯眉心蓝宝石!)
  const bindiGem = new THREE.Mesh(new THREE.OctahedronGeometry(3.2, 0), cyanNeonMat);
  bindiGem.position.set(0, 12.2, 18.8);
  wnHead.add(bindiGem);
  // Sweeping neon-violet starburst crown plumes behind her head
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.34;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(2.2, 18 - Math.abs(i) * 2.2, 4), i % 2 === 0 ? ribbonMat : cyanNeonMat);
    ray.position.set(Math.sin(a) * 16, 22 + Math.cos(a) * 7, -4);
    ray.rotation.z = -a;
    wnHead.add(ray);
  }
  headGroup.add(wnHead);

  // =========================================================================
  // 4. ANIMATED ARMS & SPARKLING STAGE MICROPHONE
  // =========================================================================
  // Right Arm (holding giant glowing golden microphone near singing mouth!)
  const rightShoulder = new THREE.Group();
  rightShoulder.position.set(22, 51, 0);
  torsoGroup.add(rightShoulder);

  const rUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.8, 36, 14), skinMat);
  rUpperArm.position.set(4, -14, 10);
  rUpperArm.rotation.x = -0.68;
  rUpperArm.rotation.z = 0.25;
  rightShoulder.add(rUpperArm);

  const rForearm = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.0, 34, 14), skinMat);
  rForearm.position.set(-4, 4, 24);
  rForearm.rotation.x = 0.72;
  rForearm.rotation.z = 0.65;
  rightShoulder.add(rForearm);

  // Sparkling Long Opera Glove Accent + Diamond Microphone
  const micGroup = new THREE.Group();
  micGroup.position.set(-14, 21, 27);
  micGroup.rotation.set(0.7, 0.3, 0.45);
  const micHandle = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.1, 14, 12), goldMat);
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 14), diamondMat);
  micHead.position.y = 8.2;
  const micHalo = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.45, 8, 24), neonPinkMat);
  micHalo.position.y = 8.2;
  micHalo.rotation.x = Math.PI / 2;
  micGroup.add(micHandle, micHead, micHalo);
  rightShoulder.add(micGroup);

  // Left Arm (sweeping dramatic operatic belting gestures!)
  const leftShoulder = new THREE.Group();
  leftShoulder.position.set(-22, 51, 0);
  torsoGroup.add(leftShoulder);

  const lArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 3.0, 62, 14), skinMat);
  lArmMesh.position.set(-14, -16, 12);
  lArmMesh.rotation.z = -0.58;
  lArmMesh.rotation.x = -0.45;
  leftShoulder.add(lArmMesh);

  const lGlove = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 2.8, 30, 14), gownMat);
  lGlove.position.set(-22, -28, 19);
  lGlove.rotation.z = -0.58;
  lGlove.rotation.x = -0.45;
  leftShoulder.add(registerOutfitPart('opera', lGlove));

  // Jazz Style Long Black Satin Opera Glove on left arm
  const lJazzGlove = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 2.9, 34, 14), blackSatinMat);
  lJazzGlove.position.set(-21, -26, 18);
  lJazzGlove.rotation.z = -0.58;
  lJazzGlove.rotation.x = -0.45;
  leftShoulder.add(registerOutfitPart('jazz', lJazzGlove));

  // Guofeng Exclusive: Dramatic Flowing Crimson-Gold & Jade Water-Sleeves (飘逸水袖) on BOTH arms!
  const lWaterSleeve = new THREE.Group();
  const lSleeveMain = new THREE.Mesh(new THREE.ConeGeometry(14, 52, 12, 1, true), guofengMat);
  lSleeveMain.position.set(-20, -34, 16);
  lSleeveMain.rotation.z = -0.45;
  const lSleeveTrail = new THREE.Mesh(new THREE.PlaneGeometry(14, 56), jadeSilkMat);
  lSleeveTrail.position.set(-28, -56, 22);
  lWaterSleeve.add(lSleeveMain, lSleeveTrail);
  leftShoulder.add(registerOutfitPart('guofeng', lWaterSleeve));

  const rWaterSleeve = new THREE.Group();
  const rSleeveMain = new THREE.Mesh(new THREE.ConeGeometry(13, 44, 12, 1, true), guofengMat);
  rSleeveMain.position.set(2, -16, 16);
  rSleeveMain.rotation.x = -0.4;
  const rSleeveTrail = new THREE.Mesh(new THREE.PlaneGeometry(12, 46), jadeSilkMat);
  rSleeveTrail.position.set(-4, -36, 26);
  rWaterSleeve.add(rSleeveMain, rSleeveTrail);
  rightShoulder.add(registerOutfitPart('guofeng', rWaterSleeve));

  // Wuniang Exclusive: THE ICONIC 《舞娘》 SWIRLING 3D GLOWING GYMNASTICS RIBBON (发光彩带舞丝带!)
  const wuniangRibbonGroup = new THREE.Group();
  wuniangRibbonGroup.position.set(-30, -40, 26);
  const ribPts = [];
  for (let ri = 0; ri <= 36; ri++) {
    const u = ri / 36;
    const ang = u * Math.PI * 4.5;
    const rad = 6 + u * 34;
    ribPts.push(new THREE.Vector3(Math.cos(ang) * rad - u * 18, Math.sin(u * Math.PI * 2.5) * 18 - u * 36, Math.sin(ang) * rad));
  }
  const ribCurve = new THREE.CatmullRomCurve3(ribPts);
  const ribMesh = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 48, 2.2, 6, false), ribbonMat);
  const ribWand = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 16, 8), goldMat);
  ribWand.rotation.z = -0.6;
  wuniangRibbonGroup.add(ribWand, ribMesh);
  leftShoulder.add(registerOutfitPart('wuniang', wuniangRibbonGroup));

  // Magical Costume Quick-Change Sparkle Burst Ring!
  const burstRingMat = new THREE.MeshBasicMaterial({
    color: 0xffe89c,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const burstRing = new THREE.Mesh(new THREE.TorusGeometry(28, 3.2, 10, 48), burstRingMat);
  burstRing.rotation.x = Math.PI / 2;
  burstRing.position.y = 120;
  root.add(burstRing);

  // =========================================================================
  // 5. CONCERT STAGE AURA: SPOTLIGHTS, FLOATING MUSICAL NOTES & FOOTSTEP RINGS
  // =========================================================================
  // Sweeping sky concert spotlight cones beaming down on the Diva!
  const spotGeo = new THREE.ConeGeometry(54, 360, 24, 1, true);
  spotGeo.translate(0, -180, 0);
  const pinkSpotMat = new THREE.MeshBasicMaterial({
    color: 0xff4fa3,
    transparent: true,
    opacity: 0.045,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const goldSpotMat = new THREE.MeshBasicMaterial({
    color: 0xffd275,
    transparent: true,
    opacity: 0.04,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const spot1 = new THREE.Mesh(spotGeo, pinkSpotMat);
  spot1.position.set(0, 340, 0);
  spot1.rotation.z = 0.16;
  const spot2 = new THREE.Mesh(spotGeo, goldSpotMat);
  spot2.position.set(0, 340, 0);
  spot2.rotation.z = -0.16;
  root.add(spot1, spot2);

  // Dedicated bright concert illumination light on the Diva's face!
  const divaLight = new THREE.PointLight(0xffd2f0, 3.5, 360, 1.1);
  divaLight.position.set(0, 195, 55);
  root.add(divaLight);

  // Luminous Ground Stage Shockwave Ring pulsing under her heels
  const stageRingMat = new THREE.MeshBasicMaterial({
    color: 0xff4fa3,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const stageRing = new THREE.Mesh(new THREE.RingGeometry(24, 34, 48), stageRingMat);
  stageRing.rotation.x = -Math.PI / 2;
  stageRing.position.y = 1.2;
  root.add(stageRing);

  // 28 Floating Glowing 3D Musical Notes billowing from her singing voice!
  const noteSymbols = [
    { sym: '♪', col: '#ff5eb8' },
    { sym: '♫', col: '#ffd66e' },
    { sym: '♬', col: '#56f0ff' },
    { sym: '✦', col: '#ffffff' }
  ];
  const noteTextures = noteSymbols.map((n) => createMusicNoteTexture(n.sym, n.col));
  const noteSprites = [];
  for (let i = 0; i < 28; i++) {
    const mat = new THREE.SpriteMaterial({
      map: noteTextures[i % noteTextures.length],
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sp = new THREE.Sprite(mat);
    const scale = 12 + (i % 4) * 4.5;
    sp.scale.set(scale, scale, 1);
    root.add(sp);
    noteSprites.push({
      sprite: sp,
      phase: (i / 28) * Math.PI * 2,
      life: (i / 28),
      radius: 24 + (i % 5) * 14,
      speed: 0.16 + (i % 3) * 0.04
    });
  }

  // Interactive Eye-Contact Sparkle & Affectionate Heart/Star Particles floating from Diva's gaze toward the Helicopter!
  const gazeHeartTex = createMusicNoteTexture('♥', '#ff5eb8');
  const gazeStarTex = createMusicNoteTexture('✦', '#ffe68c');
  const gazeSparkles = [];
  for (let i = 0; i < 10; i++) {
    const smat = new THREE.SpriteMaterial({
      map: i % 2 === 0 ? gazeHeartTex : gazeStarTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sp = new THREE.Sprite(smat);
    sp.scale.set(9.5, 9.5, 1);
    scene.add(sp); // World space so particles glide cleanly from Diva's face right to the orbiting helicopter!
    gazeSparkles.push({
      sprite: sp,
      t: i / 10,
      arcOffset: (i % 2 === 0 ? 1 : -1) * (8 + (i % 3) * 6)
    });
  }

  // Subtle starlight eye-glint sparkles attached to Diva's head that twinkle when she locks eyes with the helicopter!
  const eyeGlintMat = new THREE.SpriteMaterial({
    map: gazeStarTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const leftEyeGlint = new THREE.Sprite(eyeGlintMat);
  leftEyeGlint.scale.set(6.5, 6.5, 1);
  leftEyeGlint.position.set(-5.2, 4.2, 20.5);
  const rightEyeGlint = new THREE.Sprite(eyeGlintMat);
  rightEyeGlint.scale.set(6.5, 6.5, 1);
  rightEyeGlint.position.set(5.2, 4.2, 20.5);
  headGroup.add(leftEyeGlint, rightEyeGlint);

  // Grand Open Huangpu Waterfront Catwalk Loop (zero skyscraper clipping — flanked by The Bund & Lujiazui!)
  const walkCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(42, GROUND_Y, 270),
      new THREE.Vector3(68, GROUND_Y, 85),
      new THREE.Vector3(55, GROUND_Y, -110),
      new THREE.Vector3(18, GROUND_Y, -255),
      new THREE.Vector3(-42, GROUND_Y, -165),
      new THREE.Vector3(-38, GROUND_Y, 35),
      new THREE.Vector3(-12, GROUND_Y, 225)
    ],
    true
  );

  scene.add(root);

  let active = false;
  let pathT = 0.14; // Spawns majestically in the center of the Huangpu Bund-Lujiazui panorama!
  let appearProgress = 0;
  let walkCycle = 0;
  let currentOutfitId = 'opera';
  let outfitBurstTimer = 0;
  const curPos = new THREE.Vector3(100, GROUND_Y, 55);
  const nextPos = new THREE.Vector3();
  const targetSpot1Col = new THREE.Color(0xff4fa3);
  const targetSpot2Col = new THREE.Color(0xffd275);
  const targetRingCol = new THREE.Color(0xff4fa3);
  const targetGownCol = new THREE.Color(0xff4fa3);

  function applyOutfitStyle(styleId) {
    if (!outfitParts[styleId] || currentOutfitId === styleId) return;
    currentOutfitId = styleId;
    for (const k of Object.keys(outfitParts)) {
      const show = k === styleId;
      for (const obj of outfitParts[k]) obj.visible = show;
    }
    outfitBurstTimer = 1.0; // Trigger magical golden quick-change sparkle wave!
  }

  return {
    root,
    position: curPos,
    isActive() {
      return active;
    },
    setActive(on) {
      active = on;
      if (on) {
        root.visible = true;
        pathT = 0.14; // Grand entrance right in front of The Bund & Citigroup Tower!
        appearProgress = 0;
        walkCurve.getPointAt(pathT, curPos);
        root.position.copy(curPos);
      } else {
        root.visible = false;
        for (const gs of gazeSparkles) gs.sprite.visible = false;
      }
    },
    getPosition() {
      return curPos;
    },
    update(dt, time, perfState = {}, viewerInfo = null) {
      if (!active) return;

      const vocalEnergy = typeof perfState === 'number' ? perfState : (perfState.vocalEnergy ?? 0.5);
      const bassEnergy = perfState.bassEnergy ?? vocalEnergy;
      const beatPhase = perfState.beatPhase ?? ((time * 1.5) % 1);
      const beatCount = perfState.beatCount ?? (time * 1.5);
      const trackId = perfState.trackId ?? 'opera';

      // Instant Magical Couture Outfit Swap whenever song genre changes!
      if (trackId !== currentOutfitId) {
        applyOutfitStyle(trackId);
      }
      if (outfitBurstTimer > 0) {
        outfitBurstTimer = Math.max(0, outfitBurstTimer - dt * 1.45);
        const prog = 1 - outfitBurstTimer;
        burstRing.position.y = 30 + prog * 195;
        const sc = 0.8 + Math.sin(prog * Math.PI) * 1.6;
        burstRing.scale.set(sc, sc, 1);
        burstRingMat.opacity = Math.sin(prog * Math.PI) * 0.9;
      } else {
        burstRingMat.opacity = 0;
      }
      // Spin Disco Mirrorball Crown & Wuniang Neon Gymnastics Ribbon!
      if (trackId === 'disco') {
        mirrorBallCrown.rotation.y += dt * 2.8;
        discoHalo.rotation.z = time * 1.6;
      } else if (trackId === 'wuniang') {
        wuniangRibbonGroup.rotation.y += dt * (4.2 + bassEnergy * 3.5);
        wuniangRibbonGroup.rotation.z = Math.sin(time * 5.2) * 0.55;
        ribbonMat.emissive.setHSL((time * 0.45) % 1, 0.96, 0.56);
        wuniangSilkMat.emissive.setHSL((time * 0.35 + 0.5) % 1, 0.92, 0.52);
      }

      // Smoothly transition stage spotlights, ring & gown glow to active song genre palette!
      const meta = DIVA_TRACKS.find((t) => t.id === trackId) || DIVA_TRACKS[0];
      targetSpot1Col.setHex(meta.spot1);
      targetSpot2Col.setHex(meta.spot2);
      targetRingCol.setHex(meta.ring);
      targetGownCol.setHex(meta.gown);
      const colLerp = Math.min(1, dt * 4);
      pinkSpotMat.color.lerp(targetSpot1Col, colLerp);
      goldSpotMat.color.lerp(targetSpot2Col, colLerp);
      stageRingMat.color.lerp(targetRingCol, colLerp);
      gownMat.emissive.lerp(targetGownCol, colLerp);
      skirtMat.emissive.lerp(targetGownCol, colLerp);
      divaLight.color.lerp(targetSpot1Col, colLerp * 0.5);

      // Dramatic glowing scale-in entrance over 1.2s
      appearProgress = Math.min(1, appearProgress + dt * 0.9);
      const easeOut = 1 - Math.pow(1 - appearProgress, 3);
      bodyRoot.scale.setScalar(0.05 + easeOut * 0.95);

      // Majestic patrol speed varies subtly with musical genre!
      const patrolRate = trackId === 'disco' ? 0.022 : trackId === 'jazz' ? 0.013 : 0.017;
      pathT = (pathT + dt * patrolRate) % 1;
      walkCurve.getPointAt(pathT, curPos);
      walkCurve.getPointAt((pathT + 0.005) % 1, nextPos);
      root.position.copy(curPos);

      const targetYaw = Math.atan2(nextPos.x - curPos.x, nextPos.z - curPos.z);
      root.rotation.y = targetYaw;

      // Smoothly lerp all dance joints so switching genres mid-song blends seamlessly!
      const jLerp = Math.min(1, dt * 9);
      const beatRad = beatCount * Math.PI; // alternates every beat
      const halfBeatRad = beatCount * Math.PI * 0.5;
      const beatPulse = Math.pow(1 - beatPhase, 2); // sharp punch right on every musical beat!

      // Default target pose variables
      let spinY = 0;
      let torsoY = 108;
      let torsoRotX = 0;
      let torsoRotY = 0;
      let torsoRotZ = 0;
      let skirtRotZ = 0;
      let lLegX = 0;
      let rLegX = 0;
      let lArmX = 0;
      let lArmZ = -0.25;
      let rArmX = -0.08;
      let rArmZ = 0;
      let headX = -0.06;
      let headY = 0;
      let headZ = 0;

      if (trackId === 'opera') {
        // 🎭 OPERA POP: Majestic runway catwalk + soaring dramatic belting arm sweep!
        walkCycle += dt * 3.0;
        const stride = Math.sin(walkCycle);
        lLegX = stride * 0.42;
        rLegX = -stride * 0.42;
        torsoY = 108 + Math.abs(Math.cos(walkCycle)) * 4.5;
        torsoRotZ = Math.sin(walkCycle) * 0.055;
        torsoRotY = Math.sin(walkCycle) * 0.08;
        skirtRotZ = -Math.sin(walkCycle) * 0.09;

        const vibrato = Math.sin(time * 24) * 0.016 * vocalEnergy;
        headX = -0.08 - vocalEnergy * 0.16 + vibrato;
        headY = Math.sin(time * 1.1) * 0.22;
        headZ = Math.sin(time * 1.4) * 0.07;

        rArmX = -0.08 - vocalEnergy * 0.16;
        lArmZ = -0.25 - vocalEnergy * 0.72 + Math.sin(time * 1.8) * 0.18;
        lArmX = -0.18 - vocalEnergy * 0.38;
      } else if (trackId === 'disco') {
        // 🪩 DISCO EDM: High-energy beat-synced Saturday Night Fever sky-pointing + hip pops!
        const pump = Math.sin(beatRad); // flips +1 / -1 every beat
        lLegX = pump * 0.48;
        rLegX = -pump * 0.48;

        // Sharp club kick-drum knee bounce + sassy hip pop!
        torsoY = 104 + beatPulse * 9.5;
        torsoRotY = pump * 0.34;
        torsoRotZ = pump * 0.16;
        torsoRotX = -0.05 + beatPulse * 0.08;
        skirtRotZ = -pump * 0.24;

        // Iconic Disco Sky-Pointing! Left arm shoots diagonally UP high into the sky, then snaps down-across!
        const pointUp = Math.sin(halfBeatRad);
        lArmZ = pointUp > 0 ? -1.42 - beatPulse * 0.28 : 0.15 + beatPulse * 0.18;
        lArmX = pointUp > 0 ? -0.45 : 0.55;

        // Right arm pumps the mic rhythmically on the kick drum!
        rArmX = -0.18 - beatPulse * 0.28;
        rArmZ = pump * 0.16;

        // Funky upbeat head bob & groove!
        headX = -0.04 + beatPulse * 0.14;
        headY = -pump * 0.26;
        headZ = pump * 0.14;
      } else if (trackId === 'jazz') {
        // 🎷 SHANGHAI SWING JAZZ: Sultry slow figure-8 hip sway, leaned-back cabaret poise & finger-snap groove!
        const sway = Math.sin(halfBeatRad);
        const snapBeat = Math.pow(Math.max(0, Math.sin(beatRad)), 4); // accents beats 2 & 4!

        lLegX = sway * 0.26;
        rLegX = -sway * 0.26;

        // Smooth glamorous lounge lean-back + figure-8 sway
        torsoY = 107 + Math.sin(beatRad) * 2.8;
        torsoRotX = -0.12 - vocalEnergy * 0.07; // cool smoky lean back
        torsoRotZ = sway * 0.14;
        torsoRotY = Math.cos(halfBeatRad) * 0.22;
        skirtRotZ = -sway * 0.16;

        // Sultry Jazz-hand / finger-snap groove on beats 2 & 4!
        lArmZ = -0.58 - snapBeat * 0.32;
        lArmX = -0.62 - snapBeat * 0.28;
        rArmX = -0.12 - vocalEnergy * 0.12;
        rArmZ = sway * 0.08;

        // Cool laid-back lounge head nod
        headX = 0.06 + snapBeat * 0.14;
        headY = -sway * 0.3;
        headZ = sway * 0.16;
      } else if (trackId === 'guofeng') {
        // 🏮 GUOFENG CYBERPUNK: Graceful flowing water-sleeve (水袖) arcs + 360° Diva Twirl Spin every 8 beats!
        const bar8 = (beatCount % 8) / 8; // 0..1 every 8 beats
        // Graceful smooth 360° pirouette spin during beats 6..8!
        if (bar8 > 0.72) {
          const spT = (bar8 - 0.72) / 0.28;
          const smoothSpin = spT * spT * (3 - 2 * spT);
          spinY = smoothSpin * Math.PI * 2;
        }

        const wave = Math.sin(halfBeatRad);
        const wave2 = Math.cos(halfBeatRad);
        lLegX = Math.sin(beatRad * 0.5) * 0.34;
        rLegX = -Math.sin(beatRad * 0.5) * 0.34;

        // Poised classical dip & flowing ribbon torso arch
        torsoY = 106.5 - Math.abs(wave) * 5.0 + beatPulse * 3.5;
        torsoRotY = wave * 0.28;
        torsoRotZ = wave2 * 0.11;
        skirtRotZ = -wave2 * 0.22;

        // Sweeping figure-8 Water-Sleeve (水袖) arm choreography!
        lArmZ = -0.95 + wave * 0.58;
        lArmX = -0.35 + wave2 * 0.55;
        rArmX = -0.22 + wave * 0.32;
        rArmZ = 0.28 + wave2 * 0.35;

        headX = -0.05 + wave2 * 0.12;
        headY = wave * 0.32;
        headZ = -wave2 * 0.1;
      } else if (trackId === 'wuniang') {
        // 💃 WUNIANG (舞娘): "旋转、跳跃、我闭着眼！" — High-energy rhythmic leaps, continuous pirouette spins & ribbon twirling!
        const bar4 = (beatCount % 4) / 4;
        // Dramatic rhythmic 360° pirouette spin every 4 beats + soaring leap on bass drops!
        if (bar4 > 0.52) {
          const spT = (bar4 - 0.52) / 0.48;
          spinY = (spT * spT * (3 - 2 * spT)) * Math.PI * 2;
        }

        const leap = Math.pow(Math.max(0, Math.sin(beatRad)), 2) * (10 + bassEnergy * 18);
        const hipShake = Math.sin(beatRad * 2);
        lLegX = Math.sin(beatRad) * 0.55;
        rLegX = -Math.sin(beatRad) * 0.55;

        // Soaring athletic jump + sexy belly-dance hip roll!
        torsoY = 107 + leap;
        torsoRotY = hipShake * 0.36;
        torsoRotZ = Math.sin(beatRad) * 0.18;
        torsoRotX = -0.06 + bassEnergy * 0.1;
        skirtRotZ = -hipShake * 0.28;

        // Left arm whips the giant glowing gymnastics ribbon in huge overhead figure-8 circles!
        lArmZ = -1.25 + Math.sin(time * 5.0) * 0.55;
        lArmX = -0.5 + Math.cos(time * 5.0) * 0.55;
        rArmX = -0.15 - vocalEnergy * 0.25;
        rArmZ = hipShake * 0.18;

        headX = -0.06 + bassEnergy * 0.12;
        headY = Math.sin(beatRad) * 0.24;
        headZ = -Math.sin(beatRad) * 0.16;
      }

      // =====================================================================
      // INTERACTIVE EYE-CONTACT & GAZE TRACKING WITH THE ORBITING HELICOPTER!
      // =====================================================================
      let makingEyeContact = false;
      const headWorldX = curPos.x;
      const headWorldY = curPos.y + 190;
      const headWorldZ = curPos.z;

      if (viewerInfo && viewerInfo.pos && (viewerInfo.isHeli || viewerInfo.isOrbiting)) {
        const dx = viewerInfo.pos.x - headWorldX;
        const dy = viewerInfo.pos.y - headWorldY;
        const dz = viewerInfo.pos.z - headWorldZ;
        const distXZ = Math.hypot(dx, dz);

        if (distXZ > 20 && distXZ < 520) {
          const worldYawToHeli = Math.atan2(dx, dz);
          const worldPitchToHeli = THREE.MathUtils.clamp(-Math.atan2(dy, distXZ), -0.45, 0.45);
          // Shortest signed relative yaw from Diva's current facing direction
          let relYaw = worldYawToHeli - (root.rotation.y + spinY);
          while (relYaw > Math.PI) relYaw -= Math.PI * 2;
          while (relYaw < -Math.PI) relYaw += Math.PI * 2;

          // Diva notices the helicopter! She gently angles her upper torso & locks her eyes straight onto it!
          const torsoTurn = THREE.MathUtils.clamp(relYaw * 0.36, -0.52, 0.52);
          const remainingHeadYaw = THREE.MathUtils.clamp(relYaw - torsoTurn, -1.25, 1.25);

          torsoRotY = torsoRotY * 0.45 + torsoTurn;
          headY = remainingHeadYaw;
          headX = worldPitchToHeli + Math.sin(time * 2.2) * 0.04;

          // Direct front/side eye-contact zone (|relYaw| < ~110°): playful head-tilt, wink-nod & flirty glance!
          if (Math.abs(relYaw) < 1.9) {
            makingEyeContact = true;
            // Charming sassy Diva head-tilt & rhythmic nod acknowledging the helicopter every few seconds!
            const flirtCycle = Math.sin(time * 1.45);
            headZ = flirtCycle * 0.16;
            const wavePhase = (time * 0.32) % 1;
            if (wavePhase < 0.25 && trackId !== 'disco') {
              // Playful little diva acknowledgment wave with her free hand toward the helicopter!
              const wOsc = Math.sin(time * 9.0) * 0.24;
              lArmZ = -1.18 + wOsc;
              lArmX = -0.55;
            }
          }
        }
      }

      // Twinkling starlight eye-glint & floating heart/star sparkles sent from Diva's gaze toward your helicopter!
      const glintTarget = makingEyeContact ? (0.45 + 0.45 * Math.abs(Math.sin(time * 4.5))) : 0;
      eyeGlintMat.opacity = THREE.MathUtils.lerp(eyeGlintMat.opacity, glintTarget, Math.min(1, dt * 6));

      for (const gs of gazeSparkles) {
        if (makingEyeContact && viewerInfo?.pos) {
          gs.sprite.visible = true;
          gs.t = (gs.t + dt * 0.36) % 1;
          const p = gs.t;
          const sx = headWorldX + Math.sin(root.rotation.y + spinY + headY) * 18;
          const sz = headWorldZ + Math.cos(root.rotation.y + spinY + headY) * 18;
          const px = THREE.MathUtils.lerp(sx, viewerInfo.pos.x, p) + Math.sin(p * Math.PI * 2) * gs.arcOffset;
          const py = THREE.MathUtils.lerp(headWorldY - 4, viewerInfo.pos.y + 8, p) + Math.sin(p * Math.PI) * 18;
          const pz = THREE.MathUtils.lerp(sz, viewerInfo.pos.z, p) + Math.cos(p * Math.PI * 2) * gs.arcOffset;
          gs.sprite.position.set(px, py, pz);
          gs.sprite.material.opacity = Math.sin(p * Math.PI) * 0.72;
        } else {
          gs.sprite.visible = false;
        }
      }

      // Apply smooth interpolated choreography transforms
      bodyRoot.rotation.y = spinY;
      torsoGroup.position.y = THREE.MathUtils.lerp(torsoGroup.position.y, torsoY, jLerp);
      torsoGroup.rotation.x = THREE.MathUtils.lerp(torsoGroup.rotation.x, torsoRotX, jLerp);
      torsoGroup.rotation.y = THREE.MathUtils.lerp(torsoGroup.rotation.y, torsoRotY, jLerp);
      torsoGroup.rotation.z = THREE.MathUtils.lerp(torsoGroup.rotation.z, torsoRotZ, jLerp);
      skirtBack.rotation.z = THREE.MathUtils.lerp(skirtBack.rotation.z, skirtRotZ, jLerp);

      leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, lLegX, jLerp);
      rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, rLegX, jLerp);
      leftShoulder.rotation.x = THREE.MathUtils.lerp(leftShoulder.rotation.x, lArmX, jLerp);
      leftShoulder.rotation.z = THREE.MathUtils.lerp(leftShoulder.rotation.z, lArmZ, jLerp);
      rightShoulder.rotation.x = THREE.MathUtils.lerp(rightShoulder.rotation.x, rArmX, jLerp);
      rightShoulder.rotation.z = THREE.MathUtils.lerp(rightShoulder.rotation.z, rArmZ, jLerp);

      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, headX, jLerp);
      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, headY, jLerp);
      headGroup.rotation.z = THREE.MathUtils.lerp(headGroup.rotation.z, headZ, jLerp);

      // Microphone, spotlights & stage ring pulse directly on the musical beat!
      micHalo.scale.setScalar(1.0 + vocalEnergy * 0.4 + beatPulse * 0.3);
      micHalo.rotation.z = time * (trackId === 'disco' ? 5.2 : 2.5);
      const spotSpeed = trackId === 'disco' ? 1.85 : trackId === 'guofeng' ? 1.1 : 0.65;
      spot1.rotation.y = time * spotSpeed;
      spot2.rotation.y = -time * (spotSpeed * 0.85);
      pinkSpotMat.opacity = 0.024 + vocalEnergy * 0.036 + beatPulse * 0.025;
      goldSpotMat.opacity = 0.022 + vocalEnergy * 0.032 + beatPulse * 0.022;
      divaLight.intensity = 2.6 + vocalEnergy * 2.0 + beatPulse * 0.9;

      // Stage shockwave ring locks to the beat!
      const rScale = 0.8 + beatPhase * 1.75;
      stageRing.scale.set(rScale, rScale, 1);
      stageRingMat.opacity = (1 - beatPhase) * 0.78;

      // Floating glowing musical notes billowing faster during energetic genres!
      const noteBoost = trackId === 'disco' ? 1.55 : trackId === 'guofeng' ? 1.25 : 1.0;
      for (const n of noteSprites) {
        n.life = (n.life + dt * n.speed * noteBoost * (0.7 + vocalEnergy * 0.8)) % 1;
        const angle = n.phase + n.life * Math.PI * 2.4;
        const spread = n.radius * (0.4 + n.life * 1.45);
        n.sprite.position.set(
          Math.cos(angle) * spread,
          178 + n.life * 135,
          18 + Math.sin(angle) * spread
        );
        const fade = Math.sin(n.life * Math.PI);
        n.sprite.material.opacity = fade * (0.55 + vocalEnergy * 0.45);
      }
    }
  };
}
