import * as THREE from 'three';
import { GROUND_Y, CLUB_GEMINI, CLUB_ELEVATOR, getClubLevelY, registerCollider } from './config.js';
import { createRealisticHuman } from './humanFactory.js';
import { playNeuralVoice } from '../audio/voicePlayer.js';

// Helper: Rui Chen real-portrait face texture (loads ./rui-chen.jpg seamlessly!)
function createRuiChenFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  function paintBase() {
    const grad = ctx.createRadialGradient(128, 124, 16, 128, 128, 130);
    grad.addColorStop(0, '#f2c19c');
    grad.addColorStop(0.7, '#df9f74');
    grad.addColorStop(1, '#c4835b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Stylish warm fallback features (eyes, cute freckles, coral glossy lips)
    ctx.strokeStyle = '#241816';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(80, 114);
    ctx.quadraticCurveTo(96, 108, 112, 114);
    ctx.moveTo(144, 114);
    ctx.quadraticCurveTo(160, 108, 176, 114);
    ctx.stroke();

    ctx.fillStyle = '#c85848';
    ctx.beginPath();
    ctx.ellipse(128, 176, 19, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  paintBase();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    paintBase();
    // Crop Rui Chen's real face cleanly from beneath the navy cap brim down to her chin
    const sx = img.width * 0.49;
    const sy = img.height * 0.275;
    const sw = img.width * 0.235;
    const sh = img.height * 0.145;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(128, 128, 96, 108, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, 24, 18, 208, 218);
    ctx.restore();
    tex.needsUpdate = true;
  };
  img.src = './rui-chen.jpg';
  return tex;
}

// Helper: Earthy brown/olive camo cargo pants texture matching Rui Chen's poster outfit!
function createCamoPantsTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7c6b56';
  ctx.fillRect(0, 0, 256, 256);
  const blobs = ['#4d4134', '#9e8d76', '#332c24', '#665947', '#b2a188'];
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = blobs[i % blobs.length];
    const x = Math.abs((Math.sin(i * 19.3) * 43758) % 1) * 256;
    const y = Math.abs((Math.sin(i * 47.7) * 24634) % 1) * 256;
    const rx = 14 + (i % 5) * 9;
    const ry = 10 + (i % 4) * 7;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 6) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

// Helper: Navy blue baseball cap front logo texture (white stylized street graffiti script!)
function createCapLogoTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b2852';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#f4f7ff';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Stylized graffiti-script street logo on cap crown
  ctx.beginPath();
  ctx.moveTo(48, 76);
  ctx.bezierCurveTo(72, 34, 110, 88, 132, 46);
  ctx.bezierCurveTo(154, 84, 186, 36, 210, 72);
  ctx.moveTo(82, 92);
  ctx.lineTo(176, 42);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: Build 3D Rui Chen — Club Gemini's Iconic Street-Chic Beauty Bouncer & Ticket Checker!
function buildRuiChenBouncer() {
  const fig = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe3a882, roughness: 0.5 });
  const blackTopMat = new THREE.MeshStandardMaterial({ color: 0x131318, roughness: 0.55 });
  const creamSweatMat = new THREE.MeshStandardMaterial({ color: 0xede5d8, roughness: 0.78 });
  const camoMat = new THREE.MeshStandardMaterial({ map: createCamoPantsTexture(), roughness: 0.78 });
  const navyCapMat = new THREE.MeshStandardMaterial({ color: 0x1b2852, roughness: 0.62 });
  const capLogoMat = new THREE.MeshStandardMaterial({ map: createCapLogoTexture(), roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1b1514, roughness: 0.45 });
  const furBagMat = new THREE.MeshStandardMaterial({ color: 0x121216, roughness: 0.92 });
  const faceMat = new THREE.MeshStandardMaterial({ map: createRuiChenFaceTexture(), roughness: 0.48 });

  // --- LOWER BODY: EARTHY CAMO CARGO PANTS & SNEAKERS ---
  const hipBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.185, 0.22, 14), camoMat);
  hipBase.scale.set(1.06, 1, 0.82);
  hipBase.position.y = 0.88;
  fig.add(hipBase);

  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.082, 0.80, 12), camoMat);
    leg.position.set(sx * 0.105, 0.44, 0);
    leg.castShadow = true;
    fig.add(leg);
    // Cargo side pocket detail
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.12), camoMat);
    pocket.position.set(sx * 0.17, 0.54, 0.01);
    fig.add(pocket);
    // White streetwear sneaker
    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.09, 0.23),
      new THREE.MeshStandardMaterial({ color: 0xedeae4, roughness: 0.5 })
    );
    shoe.position.set(sx * 0.105, 0.045, 0.04);
    fig.add(shoe);
  }

  // --- ICONIC CREAM SWEATSHIRT TIED AROUND HER WAIST (with front knotted sleeves!) ---
  const waistWrap = new THREE.Mesh(new THREE.TorusGeometry(0.188, 0.068, 10, 18), creamSweatMat);
  waistWrap.rotation.x = Math.PI / 2;
  waistWrap.scale.set(1.05, 0.88, 1.15);
  waistWrap.position.y = 0.92;
  fig.add(waistWrap);

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.072, 10, 8), creamSweatMat);
  knot.position.set(0.02, 0.91, 0.20);
  fig.add(knot);
  for (const sx of [-1, 1]) {
    const sleeveDrape = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.34, 8), creamSweatMat);
    sleeveDrape.position.set(sx * 0.09, 0.74, 0.19);
    sleeveDrape.rotation.z = sx * 0.22;
    sleeveDrape.rotation.x = -0.12;
    fig.add(sleeveDrape);
  }

  // --- UPPER BODY: BLACK KEYHOLE HALTER TANK TOP (with signature vertical chest cutout!) ---
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.24;
  fig.add(torsoGroup);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.142, 0.48, 14), blackTopMat);
  torso.scale.set(1.04, 1, 0.74);
  torso.castShadow = true;
  torsoGroup.add(torso);

  // Subtle curved halter neckline & signature vertical skin keyhole cutout down center chest!
  const keyholeSkin = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.21, 0.04), skinMat);
  keyholeSkin.position.set(0, 0.09, 0.115);
  torsoGroup.add(keyholeSkin);

  // Bare sculpted shoulders & neck
  const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.165, 0.11, 12), skinMat);
  shoulders.position.set(0, 0.27, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.062, 0.11, 10), skinMat);
  neck.position.set(0, 0.35, 0.01);
  torsoGroup.add(shoulders, neck);

  // --- FLUFFY BLACK FAUX-FUR SHOULDER BAG ON LEFT SHOULDER! ---
  const bagStrap = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.014, 6, 16), blackTopMat);
  bagStrap.rotation.y = Math.PI / 2;
  bagStrap.position.set(-0.20, 0.08, 0.0);
  torsoGroup.add(bagStrap);
  const bagCenter = new THREE.Vector3(-0.23, -0.14, -0.02);
  const bagCore = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), furBagMat);
  bagCore.position.copy(bagCenter);
  torsoGroup.add(bagCore);
  for (let p = 0; p < 7; p++) {
    const a = (p / 7) * Math.PI * 2;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), furBagMat);
    puff.position.set(bagCenter.x + Math.cos(a) * 0.08, bagCenter.y + Math.sin(a) * 0.08, bagCenter.z + (p % 2 ? 0.05 : -0.05));
    torsoGroup.add(puff);
  }

  // --- HEAD, REAL PORTRAIT FACE, FLOWING DARK HAIR & NAVY BLUE BASEBALL CAP! ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.50, 0.01);
  torsoGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.138, 16, 14), skinMat);
  head.scale.set(0.94, 1.05, 0.96);
  head.castShadow = true;
  headGroup.add(head);

  const facePlate = new THREE.Mesh(
    new THREE.SphereGeometry(0.139, 16, 14, -Math.PI * 0.4, Math.PI * 0.8, Math.PI * 0.2, Math.PI * 0.62),
    faceMat
  );
  facePlate.scale.set(0.95, 1.05, 0.98);
  facePlate.rotation.y = Math.PI / 2;
  headGroup.add(facePlate);

  // Flowing long straight dark-brown/black hair cascading down her back & framing shoulders!
  const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.175, 0.46, 12, 1, false, Math.PI * 0.65, Math.PI * 0.7), hairMat);
  backHair.position.set(0, -0.18, -0.04);
  headGroup.add(backHair);
  for (const sx of [-1, 1]) {
    const sideLock = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.40, 8), hairMat);
    sideLock.position.set(sx * 0.125, -0.16, 0.01);
    sideLock.rotation.z = sx * 0.14;
    headGroup.add(sideLock);
  }

  // Iconic Navy Blue Baseball Cap + Curved Brim + White Graffiti Front Logo!
  const capCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.148, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
    navyCapMat
  );
  capCrown.position.set(0, 0.03, -0.005);
  headGroup.add(capCrown);

  const capLogo = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.068), capLogoMat);
  capLogo.position.set(0, 0.095, 0.136);
  capLogo.rotation.x = -0.28;
  headGroup.add(capLogo);

  const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.018, 14, 1, false, -Math.PI * 0.42, Math.PI * 0.84), navyCapMat);
  capBrim.position.set(0, 0.042, 0.095);
  capBrim.rotation.x = 0.12;
  headGroup.add(capBrim);

  // --- ARMS: LEFT HAND CONFIDENTLY ON HIP | RIGHT HAND HOLDING GLOWING TICKET SCANNER! ---
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.21, 0.18, 0);
  const laUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.24, 8), skinMat);
  laUpper.position.set(-0.04, -0.11, 0);
  laUpper.rotation.z = -0.35;
  const laLower = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.24, 8), skinMat);
  laLower.position.set(-0.02, -0.26, 0.06);
  laLower.rotation.z = 0.65;
  laLower.rotation.x = -0.3;
  leftArm.add(laUpper, laLower);
  torsoGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.21, 0.18, 0);
  const raMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.48, 8), skinMat);
  raMesh.position.y = -0.23;
  rightArm.add(raMesh);

  // Handheld Electronic QR Ticket Scanner + Pulsing Green Scan Beam!
  const scannerBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.14, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x161a24, metalness: 0.6, roughness: 0.3 })
  );
  scannerBody.position.set(0, -0.49, 0.06);
  scannerBody.rotation.x = -Math.PI * 0.35;
  const scanBeamMat = new THREE.MeshBasicMaterial({
    color: 0x18ff72,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const scanBeam = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 8, 1, true), scanBeamMat);
  scanBeam.rotation.x = -Math.PI * 0.5;
  scanBeam.position.set(0, -0.50, 0.42);
  rightArm.add(scannerBody, scanBeam);
  torsoGroup.add(rightArm);

  fig.scale.setScalar(1.06);
  return { group: fig, torsoGroup, headGroup, rightArm, leftArm, scanBeamMat };
}

// Helper: crisp Progress Pride Flag texture (6 rainbow stripes + inclusive trans/BIPOC chevron!)
function createProgressPrideFlagTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');

  const stripes = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787'];
  const sh = c.height / stripes.length;
  stripes.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * sh, c.width, sh + 1);
  });

  // Inclusive Progress Pride hoist chevron layers (outer -> inner)
  const chevrons = [
    { col: '#111111', tip: 225 },
    { col: '#613915', tip: 192 },
    { col: '#5bcefa', tip: 159 },
    { col: '#f5a9b8', tip: 126 },
    { col: '#ffffff', tip: 93 }
  ];
  for (const ch of chevrons) {
    ctx.fillStyle = ch.col;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(ch.tip, c.height * 0.5);
    ctx.lineTo(0, c.height);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: Luxury Black-Gold & Rainbow JR Lifestyle Group & Founders Plaque (Jacky Yu & Ricky Xin)
function createJRLifestylePlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');

  // Deep obsidian luxury velvet background
  const bg = ctx.createLinearGradient(0, 0, 0, 640);
  bg.addColorStop(0, '#0e0a18');
  bg.addColorStop(0.55, '#181024');
  bg.addColorStop(1, '#0b0812');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 640);

  // Champagne-gold luxury double border
  ctx.strokeStyle = '#f2cc78';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 484, 612);
  ctx.strokeStyle = 'rgba(242, 204, 120, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 460, 588);

  // JR Luxury Gold Crest Monogram
  ctx.strokeStyle = '#ffd982';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(256, 118, 56, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ffbe4a';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#ffe59c';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('JR', 256, 120);

  ctx.shadowBlur = 10;
  ctx.fillStyle = '#f8d788';
  ctx.font = 'bold 34px -apple-system, sans-serif';
  ctx.fillText('JR LIFESTYLE', 256, 214);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#bfa980';
  ctx.font = '600 17px -apple-system, sans-serif';
  ctx.fillText('SHANGHAI LIFESTYLE & NIGHTLIFE GROUP', 256, 248);

  // Subtle gold divider line
  ctx.fillStyle = '#f2cc78';
  ctx.fillRect(96, 276, 320, 2);

  // Flagship Club Title
  ctx.shadowColor = '#ff4da6';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('CLUB GEMINI ♊', 256, 330);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ff9be0';
  ctx.font = 'bold 20px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('JR LIFESTYLE 旗下旗舰 QUEER CLUB', 256, 372);

  // Founders Section (Jacky Yu & Ricky Xin)
  ctx.fillStyle = '#f2cc78';
  ctx.font = 'bold 20px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('FOUNDERS · 联合主理人', 256, 434);

  ctx.shadowColor = '#ffd978';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px -apple-system, sans-serif';
  ctx.fillText('JACKY YU', 256, 482);
  ctx.fillStyle = '#ff72c6';
  ctx.font = 'bold 24px -apple-system, sans-serif';
  ctx.fillText('×', 256, 514);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px -apple-system, sans-serif';
  ctx.fillText('RICKY XIN', 256, 546);

  // Pride Rainbow Bottom Bar
  const stripes = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787'];
  const sw = 440 / stripes.length;
  stripes.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(36 + i * sw, 586, sw + 1, 14);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: 1F Founders' Signature Cocktail Menu Texture
function createFoundersCocktailMenuTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#140c1c';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = '#ffbe55';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 364);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 28px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText('JR LIFESTYLE · 主理人特调酒单', 256, 54);

  ctx.textAlign = 'left';
  const drinks = [
    { name: "★ Jacky's Sunset Negroni", desc: '主理人 Jacky Yu 招牌落日内格罗尼', col: '#ff8a4c' },
    { name: "★ Ricky's Electric Gimlet", desc: '主理人 Ricky Xin 霓虹青柠金汤力', col: '#48e5ff' },
    { name: '🌈 Gemini Pride Rainbow Spritz', desc: '双子彩虹限定气泡特调 · Love Wins', col: '#ff66cc' }
  ];
  drinks.forEach((d, idx) => {
    const y = 122 + idx * 82;
    ctx.fillStyle = d.col;
    ctx.font = 'bold 25px -apple-system, sans-serif';
    ctx.fillText(d.name, 42, y);
    ctx.fillStyle = '#dfd4eb';
    ctx.font = '500 19px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(d.desc, 42, y + 32);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: crisp neon signage texture on canvas
function createNeonSignTexture(title, subtitle, borderColors = ['#ff2e63', '#ffe600', '#00e5ff'], bg = '#12081c') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 192);

  // Rainbow / gradient neon border
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  borderColors.forEach((col, idx) => grad.addColorStop(idx / Math.max(1, borderColors.length - 1), col));
  ctx.strokeStyle = grad;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = borderColors[0];
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 50px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(title, 256, 76, 468);

  if (subtitle) {
    ctx.shadowColor = borderColors[borderColors.length - 1];
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffe8a8';
    ctx.font = 'bold 26px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(subtitle, 256, 138, 468);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: soft billowing smoke sprite texture for 3F Darkroom Maze
function createSmokeTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(210, 160, 255, 0.55)');
  g.addColorStop(0.42, 'rgba(138, 72, 220, 0.28)');
  g.addColorStop(0.78, 'rgba(74, 30, 145, 0.10)');
  g.addColorStop(1, 'rgba(30, 10, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: Afterlife-inspired Melodic Techno panoramic LED visual texture
function createMelodicVisualTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#070a1e');
  bg.addColorStop(0.5, '#130b36');
  bg.addColorStop(1, '#040814');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Concentric luminous cosmic portal rings
  for (let r = 22; r <= 125; r += 16) {
    ctx.strokeStyle = r % 32 === 6 ? 'rgba(56, 232, 255, 0.78)' : 'rgba(176, 92, 255, 0.65)';
    ctx.lineWidth = r === 70 ? 4 : 2;
    ctx.beginPath();
    ctx.arc(256, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Horizon cyber grid
  ctx.strokeStyle = 'rgba(0, 224, 255, 0.32)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 256);
    ctx.lineTo(256 + (x - 256) * 0.28, 140);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#38e8ff';
  ctx.shadowBlur = 14;
  ctx.font = 'bold 34px -apple-system, sans-serif';
  ctx.fillText('MELODIC TECHNO', 256, 42);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper: adorable fur-toned canvas texture for 中华田园犬 exterior walls
function createDogFurTexture(baseHex = '#e2a137', accentHex = '#c98424') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  // Soft warm fur architectural brush strokes
  for (let i = 0; i < 650; i++) {
    const x = Math.abs((Math.sin(i * 12.98) * 43758.5) % 1) * 256;
    const y = Math.abs((Math.sin(i * 78.23) * 24634.6) % 1) * 256;
    ctx.fillStyle = i % 2 === 0 ? accentHex : 'rgba(255, 232, 180, 0.26)';
    ctx.fillRect(x, y, 3, 14);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

// Helper: stylized bathhouse/club patron wrapped in a small white waist towel (for 3F maze corners!)
function createTowelFigure(skinColor = 0xe8bc96, hairColor = 0x1c181d) {
  const fig = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.58 });
  const towelMat = new THREE.MeshStandardMaterial({
    color: 0xf7f5f0,
    emissive: 0x261838,
    emissiveIntensity: 0.3,
    roughness: 0.85
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.7 });

  // Upper bare torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.148, 0.56, 12), skinMat);
  torso.position.y = 1.18;
  fig.add(torso);

  // Small white waist towel wrapped neatly around hips + folded top waistband + front tucked fold
  const towelWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.205, 0.44, 14), towelMat);
  towelWrap.position.y = 0.78;
  const towelRim = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.03, 8, 16), towelMat);
  towelRim.rotation.x = Math.PI / 2;
  towelRim.position.y = 0.99;
  const towelFlap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.04), towelMat);
  towelFlap.position.set(0.05, 0.78, 0.195);
  fig.add(towelWrap, towelRim, towelFlap);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 10), skinMat);
  head.position.y = 1.60;
  fig.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.152, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.position.set(0, 1.63, -0.01);
  fig.add(hair);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.23, 1.40, 0);
  const laMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.52, 8), skinMat);
  laMesh.position.y = -0.24;
  leftArm.add(laMesh);
  fig.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.23, 1.40, 0);
  const raMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.52, 8), skinMat);
  raMesh.position.y = -0.24;
  rightArm.add(raMesh);
  fig.add(rightArm);

  for (const sx of [-0.088, 0.088]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.052, 0.62, 8), skinMat);
    leg.position.set(sx, 0.31, 0);
    fig.add(leg);
  }

  return { group: fig, leftArm, rightArm, head };
}

// Helper: realistic articulated clubber / performer humanoid figure
let clubFigCounter = 0;
function createClubFigure(shirtColor, pantsColor, skinColor = 0xe8bc96, isPerformer = false) {
  const idx = clubFigCounter++;
  const h = createRealisticHuman({
    isFemale: isPerformer ? false : idx % 4 === 3,
    skinColor,
    hairColor: idx % 3 === 0 ? 0x1a1518 : idx % 3 === 1 ? 0x2c1e18 : 0x141418,
    topColor: shirtColor,
    bottomColor: pantsColor,
    accentColor: isPerformer ? 0xffd166 : 0x38e8ff,
    outfit: 'casual',
    variant: idx
  });
  return { group: h.group, leftArm: h.leftArm, rightArm: h.rightArm, head: h.headGroup };
}

export function buildClubGemini(scene, soundEngine = null) {
  const root = new THREE.Group();
  root.name = 'ClubGemini';
  const { cx, cz, halfW, halfD, floorH, floors } = CLUB_GEMINI;
  const totalH = floorH * floors; // 26.0m
  root.position.set(cx, GROUND_Y, cz);

  // Helper to register collider in local coordinates relative to Club Gemini origin
  function addLocalWall(lx, ly, lz, w, h, d, mat, collide = true, castShadow = false) {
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

  // Shared materials
  const dogFurTex = createDogFurTexture('#e5a336', '#c9801e');
  const dogYellowMat = new THREE.MeshStandardMaterial({
    map: dogFurTex,
    color: 0xf2b544,
    roughness: 0.62,
    metalness: 0.05
  });
  const dogWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xfff7e8,
    roughness: 0.55,
    metalness: 0.04
  });
  const dogDarkMat = new THREE.MeshStandardMaterial({
    color: 0x16141a,
    roughness: 0.22,
    metalness: 0.4
  });
  const dogPinkMat = new THREE.MeshStandardMaterial({
    color: 0xff9db4,
    roughness: 0.52
  });
  const interiorDarkWallMat = new THREE.MeshStandardMaterial({
    color: 0x1a1526,
    roughness: 0.78,
    metalness: 0.15
  });
  const glassRailMat = new THREE.MeshStandardMaterial({
    color: 0x9ceeff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.6,
    side: THREE.DoubleSide
  });
  const rainbowColors = [0xff2e63, 0xff8c1a, 0xffe600, 0x00e676, 0x00c8ff, 0x9d4edd];
  const rainbowMats = rainbowColors.map(
    (col) =>
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.85,
        roughness: 0.2
      })
  );

  // =========================================================================
  // 1. EXTERIOR 5-STORY STRUCTURE — 中华田园犬 (黄狗白面) ARCHITECTURAL SHELL!
  // =========================================================================
  // Front Plaza (East side facing The Bund & Waibaidu Bridge)
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0x262232, roughness: 0.72 });
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 30), plazaMat);
  plaza.position.set(halfW + 7.5, 0.11, 0);
  plaza.receiveShadow = true;
  root.add(plaza);

  // Glowing 6-Stripe Rainbow Pride Walkway Carpet leading straight into Floor 1!
  const prideCarpetColors = [0xe40303, 0xff8c00, 0xffed00, 0x008026, 0x004dff, 0x750787];
  const stripeW = 5.4 / prideCarpetColors.length;
  prideCarpetColors.forEach((col, i) => {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(13.5, 0.27, stripeW),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.42,
        roughness: 0.55
      })
    );
    strip.position.set(halfW + 6.0, 0.135, -2.7 + (i + 0.5) * stripeW);
    root.add(strip);
  });

  // Grand Semi-Circular 6-Band Glowing 3D Rainbow Arch spanning over the Front Entrance Plaza!
  for (let i = 0; i < prideCarpetColors.length; i++) {
    const archR = 4.6 + i * 0.24;
    const archMat = new THREE.MeshStandardMaterial({
      color: prideCarpetColors[i],
      emissive: prideCarpetColors[i],
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const arch = new THREE.Mesh(new THREE.TorusGeometry(archR, 0.11, 8, 32, Math.PI), archMat);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(halfW + 9.2, 0.25, 0);
    root.add(arch);
  }

  // Animated Waving Progress Pride Flags & JR Lifestyle Founder Monolith on the Front Plaza!
  const prideFlagTex = createProgressPrideFlagTexture();
  const prideFlagMat = new THREE.MeshStandardMaterial({
    map: prideFlagTex,
    emissiveMap: prideFlagTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.35,
    roughness: 0.55,
    side: THREE.DoubleSide
  });
  const chromePoleMat = new THREE.MeshStandardMaterial({ color: 0xdce4ee, metalness: 0.88, roughness: 0.2 });
  const wavingFlags = [];

  function addPrideFlagPole(lx, ly, lz, poleH = 8.2, flagW = 3.4, flagH = 2.15) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, poleH, 10), chromePoleMat);
    pole.position.set(lx, ly + poleH * 0.5, lz);
    const finial = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffd770, metalness: 0.85, roughness: 0.2 })
    );
    finial.position.set(lx, ly + poleH + 0.12, lz);
    root.add(pole, finial);

    const pivot = new THREE.Group();
    pivot.position.set(lx, ly + poleH - flagH * 0.52, lz);
    const fGeo = new THREE.PlaneGeometry(flagW, flagH, 8, 2);
    fGeo.translate(flagW * 0.5, 0, 0);
    const flagMesh = new THREE.Mesh(fGeo, prideFlagMat);
    pivot.add(flagMesh);
    root.add(pivot);
    wavingFlags.push({ pivot, geo: fGeo, phase: lx * 0.3 + lz * 0.5 });
  }

  // Twin tall Progress Pride Flagpoles flanking the Rainbow Entrance Plaza!
  addPrideFlagPole(halfW + 11.4, 0.2, -7.2, 8.8, 3.6, 2.25);
  addPrideFlagPole(halfW + 11.4, 0.2, 7.2, 8.8, 3.6, 2.25);

  // Luxury Black-Gold "JR LIFESTYLE · 主理人 Jacky Yu & Ricky Xin" VIP Monolith Totem at South Plaza Entrance!
  const jrPlaqueTex = createJRLifestylePlaqueTexture();
  const jrPlaqueMat = new THREE.MeshStandardMaterial({
    map: jrPlaqueTex,
    emissiveMap: jrPlaqueTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.85,
    roughness: 0.25
  });
  const jrTotemBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.85, 2.55), dogDarkMat);
  jrTotemBase.position.set(halfW + 11.6, 2.05, 4.4);
  jrTotemBase.rotation.y = -0.22;
  const jrTotemFace = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 3.0), jrPlaqueMat);
  jrTotemFace.position.set(0.29, 0.2, 0);
  jrTotemFace.rotation.y = Math.PI / 2;
  jrTotemBase.add(jrTotemFace);
  root.add(jrTotemBase);
  registerCollider(cx + halfW + 11.6, cz + 4.4, 0.65, 1.35, 3.8, GROUND_Y);

  // Glowing Queer Pride "LOVE IS LOVE 🌈" Photo Check-In Neon Sign at North Plaza Entrance!
  const queerSignTex = createNeonSignTexture('LOVE IS LOVE 🌈', 'QUEER PRIDE · BE YOURSELF', [
    '#ff2e63',
    '#ff9100',
    '#ffe600',
    '#00e676',
    '#00c8ff',
    '#a855f7'
  ]);
  const queerStand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 3.4), dogDarkMat);
  queerStand.position.set(halfW + 11.6, 1.72, -4.5);
  queerStand.rotation.y = 0.22;
  const queerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.35),
    new THREE.MeshBasicMaterial({ map: queerSignTex, side: THREE.DoubleSide })
  );
  queerFace.position.set(0.25, 0.55, 0);
  queerFace.rotation.y = Math.PI / 2;
  queerStand.add(queerFace);
  root.add(queerStand);
  registerCollider(cx + halfW + 11.6, cz - 4.5, 0.65, 1.75, 3.2, GROUND_Y);

  // Solid Exterior Shell Walls (Thick 0.8m walls so exterior is yellow dog, interior is club!)
  // West Rear Wall (all 5 floors)
  addLocalWall(-halfW, 0, 0, 0.9, totalH, halfD * 2 + 0.8, dogYellowMat, true, true);
  // North Side Wall (Floors 1-4 full; Floor 5 West half full, East terrace low glass railing!)
  addLocalWall(0, 0, -halfD, halfW * 2, floorH * 4, 0.9, dogYellowMat, true, true);
  addLocalWall(-halfW * 0.46, floorH * 4, -halfD, halfW * 1.08, floorH, 0.9, dogYellowMat, true, true);
  // South Side Wall (Floors 1-4 full; Floor 5 West half full, East terrace low glass railing!)
  addLocalWall(0, 0, halfD, halfW * 2, floorH * 4, 0.9, dogYellowMat, true, true);
  addLocalWall(-halfW * 0.46, floorH * 4, halfD, halfW * 1.08, floorH, 0.9, dogYellowMat, true, true);

  // East Front Facade (Facing +X, The Bund & Waibaidu Bridge!):
  // Floor 1 has HUGE 6.4m OPEN DOORWAY (lz in [-3.2, +3.2]) so player walks straight in!
  addLocalWall(halfW, 0, -8.1, 0.9, floorH, 9.8, dogYellowMat, true, true);
  addLocalWall(halfW, 0, 8.1, 0.9, floorH, 9.8, dogYellowMat, true, true);
  // Floors 2-4 East Front Facade (full wall with panoramic dog face!)
  addLocalWall(halfW, floorH, 0, 0.9, floorH * 3, halfD * 2, dogYellowMat, true, true);

  // Roof over West Half of 5F (Hard Techno Hall: lx in [-16, +1.4]), leaving East Half OPEN SKY TERRACE!
  const roofWest = new THREE.Mesh(new THREE.BoxGeometry(halfW + 1.8, 0.7, halfD * 2 + 1.0), dogYellowMat);
  roofWest.position.set(-halfW * 0.46, totalH + 0.35, 0);
  roofWest.castShadow = true;
  root.add(roofWest);

  // -------------------------------------------------------------------------
  // ICONIC 中华田园犬 (黄狗白面) SCULPTED FACADE FEATURES ON EAST FRONT (+X)!
  // -------------------------------------------------------------------------
  const faceX = halfW + 0.55;

  // Creamy-White Dog Face Mask (白面 — leaves 1F 6.4m entrance doorway completely open & unobstructed!)
  const whiteUpperMask = new THREE.Mesh(new THREE.BoxGeometry(0.45, floorH * 1.9, 19.5), dogWhiteMat);
  whiteUpperMask.position.set(faceX, floorH * 1.95, 0);
  root.add(whiteUpperMask);
  // White lower cheek pillars framing the open 1F entrance doorway
  for (const sz of [-1, 1]) {
    const lowerCheek = new THREE.Mesh(new THREE.BoxGeometry(0.45, floorH, 6.4), dogWhiteMat);
    lowerCheek.position.set(faceX, floorH * 0.5, sz * 6.6);
    root.add(lowerCheek);
  }

  // Rounded creamy-white cheek puffs on Left & Right of the face!
  for (const sz of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(5.8, 16, 12), dogWhiteMat);
    cheek.scale.set(0.28, 1.08, 1.05);
    cheek.position.set(faceX + 0.3, floorH * 1.65, sz * 6.4);
    root.add(cheek);
  }
  // White forehead blaze strip rising between the eyes!
  const blaze = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 3.8), dogWhiteMat);
  blaze.position.set(faceX + 0.15, floorH * 3.1, 0);
  root.add(blaze);

  // Sculpted 3D Projecting Creamy-White Snout / Muzzle Canopy above the 1F Open Entrance!
  const snout = new THREE.Mesh(new THREE.SphereGeometry(4.4, 18, 14), dogWhiteMat);
  snout.scale.set(0.85, 0.62, 1.25);
  snout.position.set(faceX + 2.2, floorH + 2.2, 0);
  snout.castShadow = true;
  root.add(snout);

  // Cute Glossy Black Dog Nose sitting right atop the snout!
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.75, 16, 12), dogDarkMat);
  nose.scale.set(0.75, 0.65, 1.15);
  nose.position.set(faceX + 5.2, floorH + 3.1, 0);
  root.add(nose);
  // Subtle nose highlight glint
  const noseGlint = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  noseGlint.position.set(faceX + 6.3, floorH + 3.6, -0.5);
  root.add(noseGlint);

  // Happy Smiling Dog Mouth Curves flanking the Entrance Canopy!
  for (const sz of [-1, 1]) {
    const smile = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.22, 8, 18, Math.PI * 0.72), dogDarkMat);
    smile.rotation.y = Math.PI / 2;
    smile.rotation.z = Math.PI * 1.15;
    smile.position.set(faceX + 4.4, floorH + 1.1, sz * 1.55);
    root.add(smile);
  }
  // Cute cheerful pink dog tongue peeking just above the doorway!
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 10), dogPinkMat);
  tongue.scale.set(0.55, 1.1, 0.85);
  tongue.position.set(faceX + 4.2, floorH - 0.1, 0);
  root.add(tongue);

  // Two Big Glossy Expressive Puppy Eyes + Catchlights + Classic 中华田园犬 Golden Eyebrow Dots!
  const eyeCatchMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const browDotMat = new THREE.MeshStandardMaterial({ color: 0xffe5aa, roughness: 0.5 });
  for (const sz of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(2.15, 18, 14), dogDarkMat);
    eye.scale.set(0.45, 1.05, 1.0);
    eye.position.set(faceX + 0.55, floorH * 2.85, sz * 5.6);
    root.add(eye);

    // Big glossy anime-style catchlight + secondary sparkle in each dog eye
    const glint1 = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 10), eyeCatchMat);
    glint1.position.set(faceX + 1.38, floorH * 2.85 + 0.65, sz * 5.6 - 0.45);
    const glint2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), eyeCatchMat);
    glint2.position.set(faceX + 1.38, floorH * 2.85 - 0.55, sz * 5.6 + 0.5);
    root.add(glint1, glint2);

    // Adorable golden-cream "四眼" eyebrow spot above each eye (iconic Chinese rural dog trait!)
    const brow = new THREE.Mesh(new THREE.SphereGeometry(1.05, 12, 10), browDotMat);
    brow.scale.set(0.35, 0.72, 1.1);
    brow.position.set(faceX + 0.45, floorH * 3.45, sz * 5.2);
    root.add(brow);
  }

  // Two GIANT Perky 中华田园犬 Triangular Ears Crowning the Solid 5F Roof (zero overhang over open terrace!)
  for (const sz of [-1, 1]) {
    const earGroup = new THREE.Group();
    earGroup.position.set(-1.5, totalH - 0.2, sz * 8.6);
    earGroup.rotation.x = sz * 0.22; // Perky outward tilt!
    earGroup.rotation.z = -0.08;

    const earOuter = new THREE.Mesh(new THREE.ConeGeometry(4.4, 9.6, 4), dogYellowMat);
    earOuter.rotation.y = Math.PI / 4;
    earOuter.scale.set(0.65, 1, 1.15);
    earOuter.position.y = 4.6;
    earOuter.castShadow = true;
    earGroup.add(earOuter);

    // Soft pink inner-ear triangle facing East (+X)
    const earInner = new THREE.Mesh(new THREE.ConeGeometry(2.7, 6.4, 3), dogPinkMat);
    earInner.rotation.y = Math.PI / 6;
    earInner.scale.set(0.25, 1, 1.0);
    earInner.position.set(1.55, 3.8, 0);
    earGroup.add(earInner);

    root.add(earGroup);
  }

  // Two Sculpted Dog Front Paws (Yellow legs + Creamy-White Toes!) flanking the Entrance Plaza!
  for (const sz of [-1, 1]) {
    const paw = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.2, 4.4), dogYellowMat);
    paw.position.set(halfW + 2.6, 1.1, sz * 8.2);
    paw.castShadow = true;
    root.add(paw);
    // 3 white rounded dog toes per paw
    for (const tz of [-1.25, 0, 1.25]) {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), dogWhiteMat);
      toe.scale.set(1.25, 0.82, 0.85);
      toe.position.set(halfW + 5.3, 0.85, sz * 8.2 + tz);
      root.add(toe);
    }
    registerCollider(cx + halfW + 2.6, cz + sz * 8.2, 2.9, 2.3, 2.4, GROUND_Y);
  }

  // Curled Golden Dog Tail Sculpture on the West Rear Facade (animated gentle wag!)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(-halfW - 0.4, 5.5, 0);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-4.2, 3.8, 0.8),
    new THREE.Vector3(-5.8, 9.5, -0.5),
    new THREE.Vector3(-2.6, 13.8, 0)
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 20, 1.55, 10, false), dogYellowMat);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(1.55, 10, 10), dogWhiteMat);
  tailTip.position.set(-2.6, 13.8, 0);
  tailPivot.add(tailTip);
  root.add(tailPivot);

  // Pride Rainbow Architectural Neon Cornice Bands wrapping exterior floors!
  for (let f = 1; f <= 4; f++) {
    const mat = rainbowMats[(f - 1) % rainbowMats.length];
    const stripE = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, halfD * 2 + 1.2), mat);
    stripE.position.set(halfW + 0.6, f * floorH, 0);
    const stripN = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 1.2, 0.36, 0.32), mat);
    stripN.position.set(0, f * floorH, -halfD - 0.55);
    const stripS = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 1.2, 0.36, 0.32), mat);
    stripS.position.set(0, f * floorH, halfD + 0.55);
    root.add(stripE, stripN, stripS);
  }

  // Rainbow Glowing Entrance Archway framing the 1F Open Doorway!
  for (let i = 0; i < rainbowMats.length; i++) {
    const offset = i * 0.22;
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.2, 6.8 + offset * 2), rainbowMats[i]);
    archTop.position.set(halfW + 0.65, 4.45 + offset * 0.5, 0);
    root.add(archTop);
  }

  // =========================================================================
  // 1B. RUI CHEN BEAUTY BOUNCER CHECK-IN PODIUM & NIGHTTIME LONG QUEUE!
  //     (美女保安 Rui Chen 门口检票 + 每晚红丝绒长队循环检票入场!)
  // =========================================================================
  const ruiChen = buildRuiChenBouncer();
  ruiChen.group.position.set(halfW + 4.4, 0.22, 2.55);
  ruiChen.group.rotation.y = Math.PI * 0.62; // Facing East-North-East toward approaching queue & player!
  root.add(ruiChen.group);

  // Sleek VIP Check-In Podium beside Rui Chen + Glowing "THE NAUGHTY LIST · RUI CHEN" Poster Display!
  const podiumBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 1.35), dogDarkMat);
  podiumBox.position.set(halfW + 4.5, 0.79, 3.85);
  const podiumTrim = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 1.42), rainbowMats[0]);
  podiumTrim.position.set(halfW + 4.5, 1.38, 3.85);
  const tabletGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.34),
    new THREE.MeshBasicMaterial({ color: 0x38f0ff })
  );
  tabletGlow.rotation.x = -Math.PI / 2 + 0.25;
  tabletGlow.position.set(halfW + 4.5, 1.44, 3.78);
  root.add(podiumBox, podiumTrim, tabletGlow);

  // Illuminated Event Poster Stand featuring Rui Chen's real uploaded poster right beside the check-in desk!
  const posterTex = new THREE.TextureLoader().load('./rui-chen.jpg');
  posterTex.colorSpace = THREE.SRGBColorSpace;
  const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 1.62), dogDarkMat);
  posterFrame.position.set(halfW + 4.6, 1.42, 5.45);
  posterFrame.rotation.y = -0.32;
  const posterFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 2.2),
    new THREE.MeshStandardMaterial({
      map: posterTex,
      emissiveMap: posterTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.45,
      roughness: 0.3
    })
  );
  posterFace.position.set(0.10, 0, 0);
  posterFace.rotation.y = Math.PI / 2;
  posterFrame.add(posterFace);
  root.add(posterFrame);

  // Dedicated Warm Spotlight illuminating Rui Chen & Check-in Podium at night!
  const bouncerSpot = new THREE.PointLight(0xffe0c2, 16, 14, 1.4);
  bouncerSpot.position.set(halfW + 5.4, 3.6, 2.8);
  root.add(bouncerSpot);

  // =========================================================================
  // NIGHTTIME RIGHT-SIDE SMOKING & CHATTING CROWD (Club Gemini 建筑右侧夜间抽烟闲聊人群!)
  //   Positioned right along the North/Right sidewalk beside the entrance (lz in [-halfD-2.5 .. -halfD-8.0])
  // =========================================================================
  const nightSmokersGroup = new THREE.Group();
  root.add(nightSmokersGroup);
  const ashtrayMetalMat = new THREE.MeshStandardMaterial({ color: 0xb8c2d0, roughness: 0.25, metalness: 0.85 });
  const cigWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf6f6f6 });
  const cigEmberMat = new THREE.MeshBasicMaterial({ color: 0xff5218 });
  const smokeWispMat = new THREE.MeshBasicMaterial({ color: 0xe6ecf5, transparent: true, opacity: 0.28, depthWrite: false });
  const smokeGeo = new THREE.SphereGeometry(0.11, 6, 6);

  // 2 Sleek Stainless-Steel Outdoor Ashtray Bollards (户外吸烟柱) on the right side of Club Gemini!
  for (const [ax, az] of [[halfW - 1.5, -halfD - 3.6], [halfW - 8.5, -halfD - 4.4]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.05, 10), ashtrayMetalMat);
    post.position.set(ax, 0.52, az);
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.08, 10), new THREE.MeshStandardMaterial({ color: 0x1e222b, roughness: 0.4 }));
    tray.position.set(ax, 1.06, az);
    nightSmokersGroup.add(post, tray);
  }

  // 9 Stylish Clubgoers gathered in 3 relaxed chatting circles, holding glowing cigarettes w/ rising smoke wisps!
  const smokerSpecs = [
    // Circle 1 (near front-right corner ashtray)
    { x: halfW - 0.6, z: -halfD - 2.9, yaw: -2.2, fem: false, top: 0x181a24, smoke: true },
    { x: halfW - 2.3, z: -halfD - 3.1, yaw: 1.3, fem: true, top: 0xd92688, smoke: true },
    { x: halfW - 1.4, z: -halfD - 4.8, yaw: 0.15, fem: false, top: 0x2a2438, smoke: false },
    // Circle 2 (mid right sidewalk)
    { x: halfW - 6.8, z: -halfD - 3.4, yaw: -1.8, fem: false, top: 0x1c2b3a, smoke: true },
    { x: halfW - 8.4, z: -halfD - 3.2, yaw: 1.7, fem: false, top: 0x3b182e, smoke: false },
    { x: halfW - 7.6, z: -halfD - 5.2, yaw: 0.0, fem: true, top: 0x141820, smoke: true },
    // Circle 3 (outer sidewalk chatting)
    { x: halfW + 1.8, z: -halfD - 5.4, yaw: -1.2, fem: false, top: 0x222026, smoke: true },
    { x: halfW + 3.2, z: -halfD - 4.8, yaw: -2.4, fem: true, top: 0x284b68, smoke: false },
    { x: halfW - 4.5, z: -halfD - 6.0, yaw: 0.6, fem: false, top: 0x161c24, smoke: true }
  ];
  const clubSmokers = [];
  const clubSmokeWisps = [];
  smokerSpecs.forEach((sp, idx) => {
    const h = createRealisticHuman({
      isFemale: sp.fem,
      topColor: sp.top,
      bottomColor: 0x14161c,
      accentColor: idx % 2 === 0 ? 0xff2e97 : 0x38e8ff,
      outfit: 'casual',
      variant: idx + 11
    });
    h.group.position.set(sp.x, 0.05, sp.z);
    h.group.rotation.y = sp.yaw;
    nightSmokersGroup.add(h.group);

    let ember = null;
    if (sp.smoke) {
      // Raise right hand casually holding a glowing cigarette!
      h.rightArm.rotation.x = -0.75;
      h.rightElbow.rotation.x = -0.85;
      const cig = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.095, 6), cigWhiteMat);
      cig.rotation.x = Math.PI * 0.5;
      cig.position.set(0, -0.25, 0.05);
      ember = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), cigEmberMat);
      ember.position.set(0, -0.25, 0.1);
      h.rightElbow.add(cig, ember);

      // 2 curling cigarette smoke wisps drifting up into the night air!
      for (let w = 0; w < 2; w++) {
        const wisp = new THREE.Mesh(smokeGeo, smokeWispMat);
        nightSmokersGroup.add(wisp);
        clubSmokeWisps.push({
          mesh: wisp,
          bx: sp.x + Math.sin(sp.yaw) * 0.32,
          bz: sp.z + Math.cos(sp.yaw) * 0.32,
          phase: idx * 1.3 + w * 1.4
        });
      }
    }
    clubSmokers.push({ h, ember, phase: idx * 1.15, smoke: sp.smoke });
  });
  const CLUB_SMOKE_LINES = [
    '今晚二楼 DJ 炸场了，出来抽根烟歇会儿再进去蹦！',
    '兄弟借个火呗？待会儿听说五楼露台还有 Hard Techno 专场呢！',
    '刚在舞池跳出一身汗，在外面抽根烟吹吹晚风太爽了！',
    '哈哈今天 Club Gemini 人超多，等会儿咱们再去三楼看看！'
  ];
  let lastSmokerChatTime = -15;
  let smokerLineIdx = 0;

  // Floor-by-floor flirtatious male guest dialogues inside Club Gemini (B1–5F!)
  const CLUB_FLOOR_DIALOGUES = {
    '-1': {
      tag: 'B1 地下室型男',
      prefix: 'cg_b1',
      lines: [
        '胆子不小嘛，居然逛到 B1 来了……看来今晚你是想玩点刺激的？',
        '地下室的红光打在你脸上，简直让人移不开眼。',
        '别那么拘谨，到这儿来的都是懂享受的人，慢慢逛，我随时在。'
      ]
    },
    '0': {
      tag: '1F 清吧帅哥',
      prefix: 'cg_1f',
      lines: [
        '帅哥，一个人来的？你今天这身穿搭太犯规了，坐下来喝一杯呗？',
        '别光站着看呀，我刚点了两杯金汤力，刚好缺个陪我碰杯的人。',
        '你眼神这么勾人，是故意来把我魂勾走的吧？'
      ]
    },
    '1': {
      tag: '2F 舞池帅哥',
      prefix: 'cg_2f',
      lines: [
        '帅哥跳得这么带感，靠近点，别跟我隔那么远嘛！',
        '这首节奏一响我就盯上你了，今晚舞池最亮眼的就是你。',
        '怎么，光放电不过来一起跳？再看我可要主动拉你进舞池啦！'
      ]
    },
    '2': {
      tag: '3F 迷宫暗室帅哥',
      prefix: 'cg_3f',
      lines: [
        '嘘……三楼这么暗，不小心撞进我怀里我可不负责哦。',
        '迷路了吗？不如跟着我走，这儿的角落我可比你熟多了。',
        '在暗处看你轮廓都这么迷人，要不要找个安静点的角落聊聊？'
      ]
    },
    '3': {
      tag: '4F 电音区帅哥',
      prefix: 'cg_4f',
      lines: [
        '这鼓点敲得人心跳加速……还是说，是因为你走过来了？',
        '帅哥，你身上的香水味好上头，能凑近再闻一下吗？',
        '今晚别太早回去，四楼的氛围才刚刚热起来呢。'
      ]
    },
    '4': {
      tag: '5F 露台帅哥',
      prefix: 'cg_5f',
      lines: [
        '外滩夜景再好看，也没你靠在栏杆边吹风的样子好看。',
        '里面太吵了，来露台吹吹风？顺便把微信留一个给我呗。',
        '楼顶风有点凉，要不要站我旁边，我帮你挡挡风？'
      ]
    }
  };
  const floorLineCounters = { '-1': 0, '0': 0, '1': 0, '2': 0, '3': 0, '4': 0 };
  let lastInsideFlirtTime = -15;
  let lastFlirtFloor = null;

  // Velvet Rope Stanchions & 16-Person Dynamic Nighttime Club Queue (appears every evening/night!)
  const nightQueueGroup = new THREE.Group();
  root.add(nightQueueGroup);

  const goldPostMat = new THREE.MeshStandardMaterial({ color: 0xffd268, metalness: 0.88, roughness: 0.22 });
  const velvetRopeMat = new THREE.MeshStandardMaterial({ color: 0xc91438, roughness: 0.72 });
  const stanchionPts = [
    [halfW + 6.4, 3.6], [halfW + 9.4, 3.6], [halfW + 12.6, 3.8],
    [halfW + 14.2, 6.4], [halfW + 14.2, 9.6], [halfW + 14.2, 12.8]
  ];
  for (let i = 0; i < stanchionPts.length; i++) {
    const [sx, sz] = stanchionPts[i];
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.05, 8), goldPostMat);
    post.position.set(sx, 0.74, sz);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 10), goldPostMat);
    base.position.set(sx, 0.26, sz);
    nightQueueGroup.add(post, base);

    if (i < stanchionPts.length - 1) {
      const [nx, nz] = stanchionPts[i + 1];
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 1.12, sz),
        new THREE.Vector3((sx + nx) * 0.5, 0.84, (sz + nz) * 0.5),
        new THREE.Vector3(nx, 1.12, nz)
      ]);
      const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.032, 6, false), velvetRopeMat);
      nightQueueGroup.add(rope);
    }
  }

  // Winding Nighttime Queue Path leading right up to Rui Chen's Ticket Scanner -> then into Club Gemini 1F!
  const queueSlots = [];
  // Slot 0: walking inside 1F doorway after getting scanned!
  // Slot 1: right in front of Rui Chen getting QR ticket scanned!
  // Slots 2..16: long lively club queue snaking East & South along the velvet ropes!
  queueSlots.push({ x: halfW - 1.5, z: 0.9, rotY: -Math.PI * 0.5 }); // Entering 1F!
  queueSlots.push({ x: halfW + 5.6, z: 1.9, rotY: -Math.PI * 0.42 }); // Getting scanned by Rui Chen!
  for (let k = 0; k < 5; k++) {
    queueSlots.push({ x: halfW + 7.2 + k * 1.45, z: 2.25 + (k % 2) * 0.16, rotY: -Math.PI * 0.5 });
  }
  for (let k = 0; k < 9; k++) {
    queueSlots.push({ x: halfW + 13.0 + (k % 2) * 0.35, z: 4.1 + k * 1.18, rotY: Math.PI });
  }

  const phoneGlowMat = new THREE.MeshBasicMaterial({ color: 0x9cf4ff });
  const queueColors = [0xff2e97, 0x38e8ff, 0xffbe2e, 0x9b5de5, 0x22c55e, 0xf97316, 0xec4899, 0xe2e8f0];
  const queueSkins = [0xf2caa8, 0xe2b08a, 0xc98f60, 0xf5d4b6, 0xd49d72];
  const queueGuests = [];

  for (let i = 0; i < queueSlots.length - 1; i++) {
    const guest = createClubFigure(
      queueColors[i % queueColors.length],
      i % 2 === 0 ? 0x161822 : 0x2a2238,
      queueSkins[i % queueSkins.length]
    );
    // Glowing smartphone in right hand (showing QR ticket when approaching Rui Chen!)
    const phone = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.13, 0.02), phoneGlowMat);
    phone.position.set(0, -0.52, 0.05);
    guest.rightArm.add(phone);
    nightQueueGroup.add(guest.group);
    queueGuests.push({ fig: guest, slotOffset: i, phase: i * 0.75 });
  }

  // Giant Illuminated Neon Marquee Signs: "JR LIFESTYLE · CLUB GEMINI ♊" (Front Entrance + Rooftop!)
  const mainSignTex = createNeonSignTexture('CLUB GEMINI ♊', 'JR LIFESTYLE · 主理人 JACKY YU & RICKY XIN', [
    '#ff2e63',
    '#ff9100',
    '#ffe600',
    '#00e676',
    '#00c8ff',
    '#a855f7'
  ]);
  const roofSignTex = createNeonSignTexture('JR LIFESTYLE · CLUB GEMINI ♊', 'QUEER PRIDE · JACKY YU × RICKY XIN', [
    '#ff2e63',
    '#ff9100',
    '#ffe600',
    '#00e676',
    '#00c8ff',
    '#a855f7'
  ]);
  const mainSignMat = new THREE.MeshStandardMaterial({
    map: mainSignTex,
    emissiveMap: mainSignTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.55,
    roughness: 0.25
  });
  const roofSignMat = new THREE.MeshStandardMaterial({
    map: roofSignTex,
    emissiveMap: roofSignTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.6,
    roughness: 0.25
  });
  // Entrance marquee cleanly framed inside the open 1F doorway header (zero cheek/tongue clipping!)
  const entSign = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.55, 6.4), mainSignMat);
  entSign.position.set(halfW + 0.95, 4.45, 0);
  root.add(entSign);

  // Giant Rooftop Crown Billboard facing East & North (clearly readable from Waibaidu Bridge!)
  const roofSign = new THREE.Mesh(new THREE.BoxGeometry(0.7, 4.5, 15.2), roofSignMat);
  roofSign.position.set(1.5, totalH + 2.6, 0);
  root.add(roofSign);

  // =========================================================================
  // 2. FLOOR SLABS & ENCLOSED ARCHITECTURAL STAIRWELL (封闭式楼梯间 B1 & 1F–5F!)
  // =========================================================================
  const floorSlabColors = [0x2a1f1b, 0x151126, 0x100a1c, 0x0b1022, 0x1b141a];
  for (let f = -1; f < floors; f++) {
    const y = f * floorH;
    const slabMat = new THREE.MeshStandardMaterial({
      color: f === -1 ? 0x12090c : floorSlabColors[f],
      roughness: f === -1 ? 0.48 : f === 0 ? 0.55 : 0.42,
      metalness: f === -1 || f === 3 || f === 4 ? 0.35 : 0.15
    });

    if (f === -1) {
      // B1 solid underground concrete floor slab
      const slab = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - 0.6, 0.28, halfD * 2 - 0.6), slabMat);
      slab.position.set(0, y - 0.14, 0);
      slab.receiveShadow = true;
      root.add(slab);
    } else {
      // Main hall slab South of stairwell (lz in [-6.2, +12.7])
      const mainD = halfD - 0.3 - -6.2; // 18.9m
      const mainSlab = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - 0.6, 0.26, mainD), slabMat);
      mainSlab.position.set(0, f === 0 ? 0.04 : y - 0.12, -6.2 + mainD * 0.5);
      mainSlab.receiveShadow = true;
      root.add(mainSlab);

      // West Stair Landing (lx in [-15.7, -10.3], lz in [-12.7, -6.2])
      const westLand = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.26, 6.5), slabMat);
      westLand.position.set(-13.0, f === 0 ? 0.04 : y - 0.12, -9.45);
      root.add(westLand);

      // East Stair Landing (lx in [+9.3, +15.7], lz in [-12.7, -6.2])
      const eastLand = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.26, 6.5), slabMat);
      eastLand.position.set(12.5, f === 0 ? 0.04 : y - 0.12, -9.45);
      root.add(eastLand);

      // Solid slab on the NON-cutout lane of the stairwell!
      if (f === 1 || f === 3) {
        // Cutout is Ramp A (outer north); keep inner Ramp B lane solid!
        const stripB = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.26, 3.1), slabMat);
        stripB.position.set(-0.5, y - 0.12, -7.7);
        root.add(stripB);
      } else {
        // Cutout is Ramp B (inner north, incl. 1F->B1 descent); keep outer Ramp A lane solid!
        const stripA = new THREE.Mesh(new THREE.BoxGeometry(20.0, 0.26, 3.1), slabMat);
        stripA.position.set(-0.5, f === 0 ? 0.04 : y - 0.12, -10.9);
        root.add(stripA);
      }
    }
  }

  // --- ENCLOSED STAIRWELL CONCRETE PARTITION WALLS, DOORWAYS & 5F BULKHEAD ---
  const stairwellWallMat = new THREE.MeshStandardMaterial({
    color: 0x242636,
    roughness: 0.78,
    metalness: 0.14
  });
  const doorFrameMat = new THREE.MeshStandardMaterial({
    color: 0x12141c,
    roughness: 0.42,
    metalness: 0.65
  });
  const stairCeilingLightMat = new THREE.MeshBasicMaterial({ color: 0xfff0d8 });

  // 1) Center concrete dividing wall between Up (Ramp A) & Down (Ramp B) flights across B1 & Floors 1-4!
  addLocalWall(-0.5, -floorH, -9.3, 19.6, floorH * 5, 0.32, stairwellWallMat, true);

  // 2) 5F Rooftop Enclosed Stairwell Bulkhead (East wall, North East extension & Solid Roof over Stairwell!)
  addLocalWall(halfW * 0.54, floorH * 4, -halfD, halfW * 0.92, floorH, 0.9, dogYellowMat, true, true);
  addLocalWall(halfW, floorH * 4, -9.5, 0.9, floorH, 7.0, dogYellowMat, true, true);
  const stairPenthouseRoof = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.8, 0.55, 7.6), dogYellowMat);
  stairPenthouseRoof.position.set(0, totalH + 0.28, -9.5);
  stairPenthouseRoof.castShadow = true;
  root.add(stairPenthouseRoof);

  // 3) Full Floor-to-Ceiling Acoustic Separation Wall at lz = -6.0 on B1 & ALL 5 Floors with Framed Doorway Portals!
  const crimsonAccentMat = new THREE.MeshStandardMaterial({
    color: 0xd91026,
    emissive: 0xcc0c22,
    emissiveIntensity: 1.9,
    roughness: 0.2
  });
  const doorSpecs = [
    { f: -1, side: 'west', hallTitle: '楼梯间 STAIRS ↑', hallSub: '↑ 返回 1F 清吧 · 2F–5F', insideTitle: 'B1 暗红皮革地下室', insideSub: 'DARK TECHNO · LEATHER VAULT' },
    { f: 0, side: 'east', hallTitle: '楼梯间 STAIRS', hallSub: '↑ 2F–5F · ↓ B1 皮革地下室', insideTitle: '1F 清吧 LOUNGE', insideSub: '← 出口 / ↑ 2F / ↓ B1' },
    { f: 1, side: 'west', hallTitle: '楼梯间 STAIRS', hallSub: '↑ 3F 迷宫 TRANCE · ↓ 1F', insideTitle: '2F 蹦迪舞池 🌈', insideSub: '进入舞池 → / 往 3F ↑' },
    { f: 2, side: 'east', hallTitle: '楼梯间 STAIRS', hallSub: '↑ 4F MELODIC · ↓ 2F', insideTitle: '3F 迷宫暗室 TRANCE', insideSub: '进入暗室 → / 往 4F ↑' },
    { f: 3, side: 'west', hallTitle: '楼梯间 STAIRS', hallSub: '↑ 5F HARD TECHNO & 露台', insideTitle: '4F MELODIC TECHNO', insideSub: '进入专场 → / 往 5F ↑' },
    { f: 4, side: 'east', hallTitle: '楼梯间 STAIRS ↓', hallSub: '返回 1F–4F & B1 各楼层', insideTitle: '5F 江景露台 & HARD TECHNO', insideSub: '走出露台流行现场 →' }
  ];

  for (const ds of doorSpecs) {
    const fy = ds.f * floorH;
    const doorW = 3.4;
    const doorH = 3.35;
    const doorCx = ds.side === 'east' ? 11.9 : -12.5;
    const doorLeft = doorCx - doorW * 0.5;
    const doorRight = doorCx + doorW * 0.5;

    // Solid acoustic wall segments left & right of doorway (collision active per-floor!)
    const leftSpan = doorLeft - (-halfW + 0.4);
    if (leftSpan > 0.2) {
      addLocalWall(-halfW + 0.4 + leftSpan * 0.5, fy, -6.0, leftSpan, floorH, 0.42, stairwellWallMat, true);
    }
    const rightSpan = halfW - 0.4 - doorRight;
    if (rightSpan > 0.2) {
      addLocalWall(doorRight + rightSpan * 0.5, fy, -6.0, rightSpan, floorH, 0.42, stairwellWallMat, true);
    }
    // Solid header lintel above doorway (y = doorH .. floorH)
    const lintelH = floorH - doorH;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.2, lintelH, 0.44), stairwellWallMat);
    lintel.position.set(doorCx, fy + doorH + lintelH * 0.5, -6.0);
    root.add(lintel);

    // Sleek dark-steel architectural doorway frame + neon accent trim
    const accentMat = ds.f === -1 ? crimsonAccentMat : rainbowMats[ds.f % rainbowMats.length];
    for (const sx of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, doorH, 0.52), doorFrameMat);
      jamb.position.set(doorCx + sx * (doorW * 0.5 + 0.06), fy + doorH * 0.5, -6.0);
      root.add(jamb);
    }
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.36, 0.16, 0.54), accentMat);
    frameTop.position.set(doorCx, fy + doorH + 0.06, -6.0);
    root.add(frameTop);

    // Non-mirrored overhead directional sign facing INTO the Club Hall (+Z)!
    const hallSignTex = createNeonSignTexture(
      ds.hallTitle,
      ds.hallSub,
      ds.f === -1 ? ['#ff2442', '#ff8899'] : ['#38e8ff', '#ff52b8'],
      ds.f === -1 ? '#1a060a' : '#0f1222'
    );
    const hallSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.3, 1.05),
      new THREE.MeshBasicMaterial({ map: hallSignTex })
    );
    hallSign.position.set(doorCx, fy + doorH + 0.82, -5.74);
    root.add(hallSign);

    // Non-mirrored overhead exit sign facing INSIDE the Enclosed Stairwell (-Z)!
    const inSignTex = createNeonSignTexture(
      ds.insideTitle,
      ds.insideSub,
      ds.f === -1 ? ['#ff1e3c', '#ff6677'] : ['#00e676', '#38e8ff'],
      ds.f === -1 ? '#1a060a' : '#0d191e'
    );
    const inSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.3, 1.05),
      new THREE.MeshBasicMaterial({ map: inSignTex })
    );
    inSign.position.set(doorCx, fy + doorH + 0.82, -6.26);
    inSign.rotation.y = Math.PI;
    root.add(inSign);

    // Bold Floor Level Graphic on North Stairwell Landing Wall (B1 / 1F / 2F / 3F / 4F / 5F)
    const lvlLabel = ds.f === -1 ? 'B1' : `${ds.f + 1}F`;
    const lvlTex = createNeonSignTexture(
      lvlLabel,
      ds.insideTitle,
      ds.f === -1 ? ['#ff1a35', '#cc1028'] : ['#ffd257', '#38e8ff'],
      ds.f === -1 ? '#1a0508' : '#151828'
    );
    const lvlSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6, 1.4),
      new THREE.MeshBasicMaterial({ map: lvlTex })
    );
    lvlSign.position.set(doorCx, fy + 2.6, -halfD + 0.52);
    root.add(lvlSign);

    // Bright recessed ceiling strip light inside every enclosed stairwell landing!
    const lampFixture = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.12, 0.45),
      ds.f === -1 ? crimsonAccentMat : stairCeilingLightMat
    );
    lampFixture.position.set(doorCx, fy + floorH - 0.3, -9.4);
    root.add(lampFixture);
    const stairPt = new THREE.PointLight(ds.f === -1 ? 0xd91026 : 0xffe8c8, ds.f === -1 ? 14 : 12, 16, 1.45);
    stairPt.position.set(doorCx, fy + floorH - 0.65, -9.4);
    root.add(stairPt);
  }

  // Crimson directional sign inside 1F stairwell pointing straight down Ramp B to B1 Leather Basement!
  const b1DownTex = createNeonSignTexture('↓ B1 暗红皮革地下室', 'DARK TECHNO · LEATHER VAULT', ['#ff1e3a', '#ff7084'], '#1b0509');
  const b1DownSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 0.95),
    new THREE.MeshBasicMaterial({ map: b1DownTex, side: THREE.DoubleSide })
  );
  b1DownSign.position.set(9.1, 3.15, -7.7);
  b1DownSign.rotation.y = Math.PI * 0.5;
  root.add(b1DownSign);

  // Build 5 Solid Enclosed Concrete Staircase Flights (B1->1F + 1F->5F w/ opaque soffits + neon nosing!)
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x262838, roughness: 0.58, metalness: 0.28 });
  const stairSoffitMat = new THREE.MeshStandardMaterial({ color: 0x1d1f2d, roughness: 0.82 });

  for (let f = -1; f < 4; f++) {
    const isRampA = f === 0 || f === 2;
    const laneZ = isRampA ? -10.9 : -7.7;
    const stepsCount = 20;
    const neonMat = f === -1 ? crimsonAccentMat : rainbowMats[(f + 1) % rainbowMats.length];

    // Solid opaque concrete sloped underside slab (soffit) under every stair flight!
    const rLen = Math.hypot(20.0, floorH);
    const slopeAng = (isRampA ? -1 : 1) * Math.atan2(floorH, 20.0);
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(rLen + 0.4, 0.34, 2.95), stairSoffitMat);
    soffit.position.set(-0.5, (f + 0.5) * floorH - 0.34, laneZ);
    soffit.rotation.z = slopeAng;
    root.add(soffit);

    for (let s = 0; s < stepsCount; s++) {
      const t = (s + 0.5) / stepsCount;
      const sx = isRampA ? 9.5 - t * 20.0 : -10.5 + t * 20.0;
      const sy = (f + t) * floorH;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.32, 2.9), stepMat);
      tread.position.set(sx, sy - 0.16, laneZ);
      root.add(tread);

      // Glowing neon step nosing strip (makes climbing super clear & stylish!)
      const nosing = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 2.85), neonMat);
      nosing.position.set(sx + (isRampA ? 0.5 : -0.5), sy - 0.02, laneZ);
      root.add(nosing);
    }

    // Sloped wall-mounted illuminated handrail inside the enclosed stair corridor
    const rail = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.1, 0.1), neonMat);
    rail.position.set(-0.5, (f + 0.5) * floorH + 0.95, isRampA ? -9.55 : -6.32);
    rail.rotation.z = slopeAng;
    root.add(rail);
  }

  // Animated collections for update()
  const discoTiles = [];
  const dancers2F = [];
  const smokeClouds3F = [];
  const bubbles3F = [];
  const patrons3F = [];
  const lasers4F = [];
  const ravers4F = [];
  const strobes5F = [];
  const ravers5F = [];
  const popPerformers = [];
  const popNotes = [];
  const b1Swings = [];
  const b1Patrons = [];
  const b1CrimsonLights = [];
  const b1Group = new THREE.Group();
  root.add(b1Group);
  let mirrorBall = null;
  let mirrorSpotGroup = null;
  let melodicPortalRing = null;

  // =========================================================================
  // 3. FLOOR 1 (y = 0) — 清吧 CHILL COCKTAIL LOUNGE BAR!
  // =========================================================================
  {
    const y0 = 0;
    const warmLight1 = new THREE.PointLight(0xffb566, 28, 32, 1.35);
    warmLight1.position.set(-4, y0 + 4.2, 3);
    const warmLight2 = new THREE.PointLight(0xff9844, 24, 28, 1.35);
    warmLight2.position.set(8, y0 + 4.2, 2);
    root.add(warmLight1, warmLight2);

    // Curved illuminated cocktail bar counter along West side
    const barMat = new THREE.MeshStandardMaterial({ color: 0x3b2318, roughness: 0.4, metalness: 0.2 });
    const marbleTopMat = new THREE.MeshStandardMaterial({
      color: 0xfff0dc,
      emissive: 0xffb35c,
      emissiveIntensity: 0.28,
      roughness: 0.25
    });
    addLocalWall(-10.5, y0, 3.2, 1.3, 1.15, 11.5, barMat, true);
    const barTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 11.8), marbleTopMat);
    barTop.position.set(-10.5, y0 + 1.22, 3.2);
    root.add(barTop);

    // Glowing backlit liquor bottle wall behind the bartender!
    const bottleShelfGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 3.4, 10.6),
      new THREE.MeshStandardMaterial({ color: 0xffc878, emissive: 0xffa638, emissiveIntensity: 1.15 })
    );
    bottleShelfGlow.position.set(-14.8, y0 + 2.3, 3.2);
    root.add(bottleShelfGlow);

    const bottleColors = [0xff6b35, 0x38d9a9, 0xffd43b, 0xff4d88, 0x4dabf7];
    for (let row = 0; row < 3; row++) {
      for (let b = 0; b < 11; b++) {
        const btl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 0.44, 6),
          new THREE.MeshStandardMaterial({
            color: bottleColors[(row + b) % bottleColors.length],
            emissive: bottleColors[(row + b) % bottleColors.length],
            emissiveIntensity: 0.55,
            roughness: 0.15
          })
        );
        btl.position.set(-14.4, y0 + 1.4 + row * 0.9, -1.3 + b * 0.9);
        root.add(btl);
      }
    }

    // Bartender behind the counter
    const bartender = createClubFigure(0x1f2430, 0x14161e, 0xecc29c);
    bartender.group.position.set(-12.6, y0, 3.2);
    bartender.group.rotation.y = Math.PI / 2;
    root.add(bartender.group);

    // 5 Cozy Lounge Cocktail Tables + Warm Glowing Table Lamps + Velvet Sofas + Lounge Patrons
    const tablePos = [
      { x: -3.5, z: -1.0 },
      { x: -3.5, z: 7.2 },
      { x: 4.0, z: -1.5 },
      { x: 4.0, z: 7.5 },
      { x: 9.5, z: 7.8 }
    ];
    const sofaMat = new THREE.MeshStandardMaterial({ color: 0x6b1d45, roughness: 0.78 });
    const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xffdfa0 });

    tablePos.forEach((tp, idx) => {
      const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.08, 14), marbleTopMat);
      tbl.position.set(tp.x, y0 + 0.82, tp.z);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.25, 0.82, 8), dogDarkMat);
      leg.position.set(tp.x, y0 + 0.41, tp.z);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), lampGlowMat);
      lamp.position.set(tp.x, y0 + 1.02, tp.z);
      root.add(tbl, leg, lamp);

      // Velvet booth sofa & warm hanging Edison pendant
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.85, 0.9), sofaMat);
      sofa.position.set(tp.x, y0 + 0.42, tp.z + 1.45);
      root.add(sofa);

      const pendant = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), lampGlowMat);
      pendant.position.set(tp.x, y0 + 3.85, tp.z);
      root.add(pendant);

      // Chatting lounge guest
      const guest = createClubFigure(
        [0xe63946, 0x457b9d, 0xf4a261, 0x9b5de5, 0x2a9d8f][idx % 5],
        0x1d1e2a,
        idx % 2 === 0 ? 0xf1c9a5 : 0xc68b59
      );
      guest.group.position.set(tp.x - 1.15, y0, tp.z + 0.2);
      guest.group.rotation.y = Math.PI * 0.4;
      root.add(guest.group);
    });

    // 1F Lounge Bar glowing wall sign + Progress Pride Flag + JR Lifestyle Founders Wall & Signature Cocktail Menu!
    const s1Tex = createNeonSignTexture('1F · 清吧 LOUNGE', 'JR LIFESTYLE · QUEER COCKTAIL BAR', [
      '#ff2e63',
      '#ffb347',
      '#00e5ff'
    ]);
    const s1 = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.9), new THREE.MeshBasicMaterial({ map: s1Tex }));
    s1.position.set(-15.2, y0 + 4.15, 3.2);
    s1.rotation.y = Math.PI / 2;
    root.add(s1);

    // Progress Pride Flag hanging proudly beside the 1F bar!
    const barPrideFlag = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1), prideFlagMat);
    barPrideFlag.position.set(-15.15, y0 + 2.75, -4.2);
    barPrideFlag.rotation.y = Math.PI / 2;
    root.add(barPrideFlag);

    // 1F South Wall: JR Lifestyle Luxury Founder Honor Plaque (Jacky Yu & Ricky Xin) + Signature Cocktail Menu!
    const jrWallPlaque = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.85), jrPlaqueMat);
    jrWallPlaque.position.set(2.5, y0 + 2.55, halfD - 0.55);
    jrWallPlaque.rotation.y = Math.PI;
    root.add(jrWallPlaque);

    const cocktailMenuTex = createFoundersCocktailMenuTexture();
    const cocktailMenu = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 3.3),
      new THREE.MeshBasicMaterial({ map: cocktailMenuTex })
    );
    cocktailMenu.position.set(-3.2, y0 + 2.55, halfD - 0.55);
    cocktailMenu.rotation.y = Math.PI;
    root.add(cocktailMenu);

    // Glowing Rainbow Pride Neon Bar Accent along the 1F South wall
    const prideBarNeon = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 1.6),
      new THREE.MeshBasicMaterial({ map: queerSignTex })
    );
    prideBarNeon.position.set(8.8, y0 + 2.7, halfD - 0.55);
    prideBarNeon.rotation.y = Math.PI;
    root.add(prideBarNeon);
  }

  // =========================================================================
  // 4. FLOOR 2 (y = 5.2) — 蹦迪舞池 DISCO RAVE DANCEFLOOR!
  // =========================================================================
  {
    const y2 = floorH;
    const discoLight1 = new THREE.PointLight(0xff38b8, 10, 28, 1.4);
    discoLight1.position.set(0, y2 + 4.3, 3.2);
    const discoLight2 = new THREE.PointLight(0x38e8ff, 8, 26, 1.4);
    discoLight2.position.set(7, y2 + 4.2, 4.0);
    root.add(discoLight1, discoLight2);

    // 48 Moody RGB Checkerboard LED Dancefloor Tiles (soft club glow — zero blinding bloom!)
    const tileGeo = new THREE.PlaneGeometry(2.45, 2.45);
    tileGeo.rotateX(-Math.PI / 2);
    for (let gx = 0; gx < 8; gx++) {
      for (let gz = 0; gz < 6; gz++) {
        const col = rainbowColors[(gx + gz) % rainbowColors.length];
        const tMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(col).multiplyScalar(0.45),
          emissive: col,
          emissiveIntensity: 0.24,
          roughness: 0.38,
          metalness: 0.22
        });
        const tile = new THREE.Mesh(tileGeo, tMat);
        tile.position.set(-7.5 + gx * 2.65, y2 + 0.04, -3.2 + gz * 2.65);
        root.add(tile);
        discoTiles.push({ mat: tMat, phase: gx * 0.55 + gz * 0.75 });
      }
    }

    // Giant Spinning Faceted Chrome Disco Mirrorball + Sweeping Light Cones!
    mirrorBall = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.35, 2),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffe4ff,
        emissiveIntensity: 0.2,
        metalness: 0.98,
        roughness: 0.1,
        flatShading: true
      })
    );
    mirrorBall.position.set(2.0, y2 + 3.85, 3.2);
    root.add(mirrorBall);

    mirrorSpotGroup = new THREE.Group();
    mirrorSpotGroup.position.set(2.0, y2 + 3.85, 3.2);
    const spotConeGeo = new THREE.ConeGeometry(2.6, 5.2, 10, 1, true);
    spotConeGeo.translate(0, -2.6, 0);
    for (let i = 0; i < 4; i++) {
      const sCol = rainbowColors[i % rainbowColors.length];
      const cone = new THREE.Mesh(
        spotConeGeo,
        new THREE.MeshBasicMaterial({
          color: sCol,
          transparent: true,
          opacity: 0.08,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      const a = (i / 4) * Math.PI * 2;
      cone.rotation.z = 0.68;
      cone.rotation.y = a;
      mirrorSpotGroup.add(cone);
    }
    root.add(mirrorSpotGroup);

    // Elevated West DJ Booth + Equalizer Sign + JR Lifestyle Front Banner + Overhead Pride Rainbow Ceiling Ribbons!
    addLocalWall(-13.2, y2, 3.2, 2.2, 1.35, 5.6, interiorDarkWallMat, true);
    const djSignTex = createNeonSignTexture('2F · 蹦迪舞池 🌈', 'JR LIFESTYLE · QUEER PRIDE ANTHEMS', [
      '#ff2e63',
      '#ffe600',
      '#00e676',
      '#38e8ff',
      '#a855f7'
    ]);
    const djWall = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.45), new THREE.MeshBasicMaterial({ map: djSignTex }));
    djWall.position.set(-15.2, y2 + 3.1, 3.2);
    djWall.rotation.y = Math.PI / 2;
    root.add(djWall);

    // Front glowing DJ booth fascia: JR LIFESTYLE × JACKY YU & RICKY XIN
    const djFrontTex = createNeonSignTexture('JR LIFESTYLE', 'JACKY YU × RICKY XIN · CLUB GEMINI', ['#ff4da6', '#ffd257', '#38e8ff']);
    const djFront = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.15), new THREE.MeshBasicMaterial({ map: djFrontTex }));
    djFront.position.set(-12.05, y2 + 0.72, 3.2);
    djFront.rotation.y = Math.PI / 2;
    root.add(djFront);

    // 6 Overhead Hanging Rainbow Pride Ceiling Ribbons spanning the 2F dancefloor (softened club glow!)
    for (let i = 0; i < rainbowColors.length; i++) {
      const softRibMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(rainbowColors[i]).multiplyScalar(0.55),
        emissive: rainbowColors[i],
        emissiveIntensity: 0.42,
        roughness: 0.35
      });
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(20.5, 0.1, 0.55), softRibMat);
      ribbon.position.set(1.5, y2 + floorH - 0.42, -2.5 + i * 2.2);
      root.add(ribbon);
    }
    // Progress Pride Flag hanging on 2F South wall
    const flag2F = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), prideFlagMat);
    flag2F.position.set(1.5, y2 + 2.75, halfD - 0.55);
    flag2F.rotation.y = Math.PI;
    root.add(flag2F);

    const dj2 = createClubFigure(0xff2e97, 0x161622, 0xf2c8a2, true);
    dj2.group.position.set(-14.4, y2 + 0.2, 3.2);
    dj2.group.rotation.y = Math.PI / 2;
    root.add(dj2.group);
    dancers2F.push({ fig: dj2, phase: 0, baseY: y2 + 0.2 });

    // 8 Energetic Dancing Clubgoers on the RGB Dancefloor!
    const danceSpots = [
      [-6.0, 0.5], [-4.5, 5.2], [-1.0, -1.2], [0.5, 4.8],
      [3.5, 1.2], [5.8, 6.2], [8.5, 0.2], [9.2, 5.5]
    ];
    danceSpots.forEach(([dx, dz], i) => {
      const fig = createClubFigure(rainbowColors[i % rainbowColors.length], 0x1a1a28, i % 3 === 0 ? 0xc68b59 : 0xf0c59e);
      fig.group.position.set(dx, y2, dz);
      fig.group.rotation.y = -Math.PI * 0.5 + (i % 3 - 1) * 0.5;
      root.add(fig.group);
      dancers2F.push({ fig, phase: i * 0.9, baseY: y2 });
    });
  }

  // =========================================================================
  // 5. FLOOR 3 (y = 10.4) — 迷宫状暗室 (烟雾缭绕 + 梦幻泡泡!)
  // =========================================================================
  {
    const y3 = floorH * 2;
    // Deep moody ultraviolet blacklight ambience
    const uvLight1 = new THREE.PointLight(0x8838ff, 22, 28, 1.4);
    uvLight1.position.set(-6, y3 + 4.1, 3.5);
    const uvLight2 = new THREE.PointLight(0xd926a9, 20, 26, 1.4);
    uvLight2.position.set(7, y3 + 4.1, 4.5);
    root.add(uvLight1, uvLight2);

    const mazeWallMat = new THREE.MeshStandardMaterial({
      color: 0x150c24,
      emissive: 0x220a3d,
      emissiveIntensity: 0.45,
      roughness: 0.85
    });
    const uvStripMat = new THREE.MeshBasicMaterial({ color: 0xb966ff });
    const holeRimMat = new THREE.MeshStandardMaterial({
      color: 0xff5ce6,
      emissive: 0xd926ff,
      emissiveIntensity: 1.35,
      roughness: 0.3
    });

    // Helper: 3D Maze Partition Board with real extruded circular cutouts (scattered Gloryhole openings!)
    function addPerforatedMazeWall(mw) {
      const wallH = floorH - 0.3;
      const isAlongZ = mw.d > mw.w;
      const span = isAlongZ ? mw.d : mw.w;
      const thick = isAlongZ ? mw.w : mw.d;

      const shape = new THREE.Shape();
      shape.moveTo(-span * 0.5, 0);
      shape.lineTo(span * 0.5, 0);
      shape.lineTo(span * 0.5, wallH);
      shape.lineTo(-span * 0.5, wallH);
      shape.closePath();

      for (const h of mw.holes) {
        const hp = new THREE.Path();
        hp.absarc(h.u, h.y, h.r, 0, Math.PI * 2, true);
        shape.holes.push(hp);
      }

      const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 18 });
      geo.translate(0, 0, -thick * 0.5);
      const mesh = new THREE.Mesh(geo, mazeWallMat);
      mesh.position.set(mw.lx, y3, mw.lz);
      if (isAlongZ) mesh.rotation.y = Math.PI / 2;
      mesh.receiveShadow = true;
      root.add(mesh);

      // Register solid collision for this partition board ONLY on 3F
      registerCollider(cx + mw.lx, cz + mw.lz, mw.w * 0.5, mw.d * 0.5, wallH, GROUND_Y + y3);

      // Subtle glowing UV trim rings framing each circular wall opening on both sides!
      for (const h of mw.holes) {
        const ringGeo = new THREE.TorusGeometry(h.r, 0.026, 8, 24);
        for (const side of [-1, 1]) {
          const ring = new THREE.Mesh(ringGeo, holeRimMat);
          if (isAlongZ) {
            ring.position.set(mw.lx + side * (thick * 0.5 + 0.015), y3 + h.y, mw.lz - h.u);
            ring.rotation.y = Math.PI / 2;
          } else {
            ring.position.set(mw.lx + h.u, y3 + h.y, mw.lz + side * (thick * 0.5 + 0.015));
          }
          root.add(ring);
        }
      }

      // Glowing UV blacklight strip along top & floor trim of each maze corridor!
      const strip = new THREE.Mesh(new THREE.BoxGeometry(mw.w + 0.1, 0.1, mw.d + 0.1), uvStripMat);
      strip.position.set(mw.lx, y3 + 0.16, mw.lz);
      root.add(strip);
      const topTube = new THREE.Mesh(new THREE.BoxGeometry(mw.w + 0.1, 0.12, mw.d + 0.1), uvStripMat);
      topTube.position.set(mw.lx, y3 + floorH - 0.5, mw.lz);
      root.add(topTube);
    }

    // 5 Real Navigable 3D Maze Partition Walls with scattered circular openings (Gloryholes)!
    const mazeWalls = [
      {
        lx: 6.5, lz: 1.5, w: 0.55, d: 12.5,
        holes: [{ u: -3.2, y: 1.18, r: 0.21 }, { u: 2.6, y: 1.24, r: 0.19 }]
      },
      {
        lx: 0.5, lz: 6.2, w: 0.55, d: 12.2,
        holes: [{ u: -2.4, y: 1.15, r: 0.22 }, { u: 3.1, y: 1.22, r: 0.20 }]
      },
      {
        lx: -5.8, lz: 0.6, w: 0.55, d: 12.5,
        holes: [{ u: -1.8, y: 1.20, r: 0.20 }, { u: 3.6, y: 1.16, r: 0.22 }]
      },
      {
        lx: -10.8, lz: 7.4, w: 8.6, d: 0.55,
        holes: [{ u: -1.6, y: 1.18, r: 0.21 }, { u: 2.0, y: 1.24, r: 0.19 }]
      },
      {
        lx: 3.4, lz: -1.5, w: 6.2, d: 0.55,
        holes: [{ u: 0.3, y: 1.20, r: 0.21 }]
      }
    ];
    for (const mw of mazeWalls) {
      addPerforatedMazeWall(mw);
    }

    // 3 Stylized Patrons wrapped in small white waist towels standing in scattered 3F maze corners!
    const towelCorners = [
      { x: -9.5, z: 10.8, rotY: Math.PI * 0.28, skin: 0xf0c6a2, hair: 0x1a161d },
      { x: 3.6, z: 10.8, rotY: Math.PI * 0.88, skin: 0xc98e5e, hair: 0x241c18 },
      { x: -3.0, z: -3.2, rotY: -Math.PI * 0.18, skin: 0xe3b289, hair: 0x181820 }
    ];
    towelCorners.forEach((tc, i) => {
      const tf = createTowelFigure(tc.skin, tc.hair);
      tf.group.position.set(tc.x, y3, tc.z);
      tf.group.rotation.y = tc.rotY;
      root.add(tf.group);
      // Soft moody corner spotlight so towel-wrapped patrons stand out gently in the smoky maze!
      const cornerGlow = new THREE.PointLight(0xd980ff, 9, 8.5, 1.5);
      cornerGlow.position.set(tc.x, y3 + 2.4, tc.z);
      root.add(cornerGlow);
      patrons3F.push({ fig: tf, baseY: y3, phase: i * 1.4 });
    });

    // Glowing Darkroom Trance Sign
    const s3Tex = createNeonSignTexture('3F · 迷宫暗室 TRANCE', '138 BPM TRANCE · SMOKE & BUBBLES', ['#b966ff', '#ff38b8', '#38e8ff']);
    const s3 = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.8), new THREE.MeshBasicMaterial({ map: s3Tex }));
    s3.position.set(15.2, y3 + 3.2, 2.5);
    s3.rotation.y = -Math.PI / 2;
    root.add(s3);

    // 烟雾缭绕: 46 Soft Translucent Swirling Volumetric Smoke Cloud Sprites!
    const smokeTex = createSmokeTexture();
    for (let i = 0; i < 46; i++) {
      const sMat = new THREE.SpriteMaterial({
        map: smokeTex,
        color: i % 3 === 0 ? 0xd28cff : i % 3 === 1 ? 0xff70d9 : 0x7a68ff,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const sp = new THREE.Sprite(sMat);
      const bx = -13.5 + ((i * 7.3) % 27);
      const bz = -4.8 + ((i * 5.1) % 16.5);
      const by = y3 + 0.9 + (i % 5) * 0.65;
      const sc = 3.2 + (i % 4) * 1.1;
      sp.scale.set(sc, sc * 0.72, 1);
      sp.position.set(bx, by, bz);
      root.add(sp);
      smokeClouds3F.push({ sp, bx, by, bz, phase: i * 0.7, speed: 0.35 + (i % 4) * 0.12 });
    }

    // 有泡泡: 72 Shimmering Iridescent Floating 3D Soap Bubbles drifting upward through the Maze!
    const bubbleGeo = new THREE.SphereGeometry(1, 14, 12);
    const bubbleColors = [0x99f6ff, 0xffa8f8, 0xb8b8ff, 0x80ffea, 0xffd6ff];
    const bubbleMats = bubbleColors.map(
      (col) =>
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.62,
          transparent: true,
          opacity: 0.52,
          roughness: 0.05,
          metalness: 0.85
        })
    );
    for (let i = 0; i < 72; i++) {
      const r = 0.14 + (i % 5) * 0.065;
      const bMesh = new THREE.Mesh(bubbleGeo, bubbleMats[i % bubbleMats.length]);
      bMesh.scale.setScalar(r);
      const bx = -14.0 + ((i * 3.7) % 28.0);
      const bz = -5.2 + ((i * 2.9) % 17.2);
      const startOff = (i / 72) * (floorH - 0.8);
      bMesh.position.set(bx, y3 + 0.4 + startOff, bz);
      root.add(bMesh);
      bubbles3F.push({
        mesh: bMesh,
        bx,
        bz,
        baseY: y3 + 0.35,
        spanH: floorH - 0.75,
        offset: startOff,
        riseSpeed: 0.48 + (i % 5) * 0.14,
        phase: i * 1.1
      });
    }
  }

  // =========================================================================
  // 6. FLOOR 4 (y = 15.6) — MELODIC TECHNO 专场 (Afterlife Audiovisual Hall!)
  // =========================================================================
  {
    const y4 = floorH * 3;
    const melLight1 = new THREE.PointLight(0x2ce8ff, 30, 34, 1.3);
    melLight1.position.set(-6, y4 + 4.2, 3.2);
    const melLight2 = new THREE.PointLight(0x9b4dff, 26, 30, 1.3);
    melLight2.position.set(6, y4 + 4.2, 3.2);
    root.add(melLight1, melLight2);

    // Massive Floor-to-Ceiling Panoramic Melodic Techno LED Visual Wall on West Side!
    const melTex = createMelodicVisualTexture();
    const melWall = new THREE.Mesh(
      new THREE.PlaneGeometry(17.5, 4.6),
      new THREE.MeshBasicMaterial({ map: melTex })
    );
    melWall.position.set(-15.35, y4 + 2.55, 3.2);
    melWall.rotation.y = Math.PI / 2;
    root.add(melWall);

    // Hypnotic Rotating Glowing 3D Cosmic Portal Ring floating in front of the DJ!
    melodicPortalRing = new THREE.Group();
    melodicPortalRing.position.set(-13.8, y4 + 2.7, 3.2);
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.08, 10, 36),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff })
    );
    ring1.rotation.y = Math.PI / 2;
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.06, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0xb85cff })
    );
    ring2.rotation.y = Math.PI / 2;
    melodicPortalRing.add(ring1, ring2);
    root.add(melodicPortalRing);

    // Minimalist Monolith Melodic Techno DJ Console
    addLocalWall(-12.2, y4, 3.2, 1.5, 1.25, 4.6, dogDarkMat, true);
    const dj4 = createClubFigure(0x111522, 0x0c0e16, 0xedc3a0, true);
    dj4.group.position.set(-13.3, y4 + 0.1, 3.2);
    dj4.group.rotation.y = Math.PI / 2;
    root.add(dj4.group);
    ravers4F.push({ fig: dj4, phase: 0, baseY: y4 + 0.1 });

    // 6 Sweeping Volumetric Cyan & Violet Laser Fan Beams!
    const laserGeo = new THREE.ConeGeometry(0.42, 22, 8, 1, true);
    laserGeo.rotateZ(-Math.PI / 2);
    laserGeo.translate(11, 0, 0);
    for (let i = 0; i < 6; i++) {
      const lCol = i % 2 === 0 ? 0x26e8ff : 0xb24dff;
      const lMesh = new THREE.Mesh(
        laserGeo,
        new THREE.MeshBasicMaterial({
          color: lCol,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
      );
      lMesh.position.set(-14.6, y4 + 4.3, -2.5 + i * 2.3);
      root.add(lMesh);
      lasers4F.push({ mesh: lMesh, baseZ: -2.5 + i * 2.3, phase: i * 0.85 });
    }

    // 8 Swaying Melodic Techno Ravers
    const spots4 = [
      [-6.5, 0.5], [-5.2, 5.8], [-1.8, 2.2], [0.8, 6.8],
      [3.5, -0.4], [5.8, 4.4], [9.2, 1.8], [10.4, 7.2]
    ];
    spots4.forEach(([rx, rz], i) => {
      const fig = createClubFigure(i % 2 === 0 ? 0x161926 : 0x281c40, 0x10121a, i % 3 === 0 ? 0xd09868 : 0xf2caa8);
      fig.group.position.set(rx, y4, rz);
      fig.group.rotation.y = -Math.PI * 0.5;
      root.add(fig.group);
      ravers4F.push({ fig, phase: i * 0.72, baseY: y4 });
    });
  }

  // =========================================================================
  // 7. FLOOR 5 (y = 20.8) — WEST: HARD TECHNO 专场 | EAST: 江景露台 + 流行音乐现场!
  // =========================================================================
  {
    const y5 = floorH * 4;

    // Divider wall between West Hard Techno Bunker & East Open-Air Terrace (with wide 6.8m open archway!)
    addLocalWall(1.4, y5, -5.2, 0.65, floorH, 2.8, interiorDarkWallMat, true);
    addLocalWall(1.4, y5, 9.6, 0.65, floorH, 6.4, interiorDarkWallMat, true);
    const archHeader = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.1, 10.6), interiorDarkWallMat);
    archHeader.position.set(1.4, y5 + floorH - 0.55, 1.4);
    root.add(archHeader);

    // --- 7A. WEST HALF: INDUSTRIAL HARD TECHNO WAREHOUSE BUNKER (148 BPM!) ---
    const hardRedLight = new THREE.PointLight(0xff142e, 34, 24, 1.3);
    hardRedLight.position.set(-7.5, y5 + 4.2, 3.2);
    root.add(hardRedLight);

    const hSignTex = createNeonSignTexture('5F · HARD TECHNO', '148 BPM INDUSTRIAL WAREHOUSE', ['#ff142e', '#ffffff'], '#120306');
    const hSign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.4), new THREE.MeshBasicMaterial({ map: hSignTex }));
    hSign.position.set(-15.3, y5 + 3.2, 3.2);
    hSign.rotation.y = Math.PI / 2;
    root.add(hSign);

    // Industrial Steel Cage DJ Rig + Strobing Red/White Vertical Light Bars!
    addLocalWall(-12.5, y5, 3.2, 1.6, 1.3, 4.4, dogDarkMat, true);
    for (let i = 0; i < 8; i++) {
      const stMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xff142e : 0xffffff });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.1, 0.18), stMat);
      const bx = i === 4 ? -10.2 : -14.6 + (i % 4) * 4.5;
      bar.position.set(bx, y5 + 2.2, i < 4 ? -4.2 : 11.2);
      root.add(bar);
      strobes5F.push({ mat: stMat, isRed: i % 2 === 0, idx: i });
    }

    const dj5 = createClubFigure(0x141418, 0x0c0c10, 0xedc3a0, true);
    dj5.group.position.set(-13.8, y5 + 0.1, 3.2);
    dj5.group.rotation.y = Math.PI / 2;
    root.add(dj5.group);
    ravers5F.push({ fig: dj5, phase: 0, baseY: y5 + 0.1 });

    const hardSpots = [
      [-9.2, 0.2], [-8.4, 6.0], [-5.2, 1.8], [-4.5, 7.6], [-1.8, 3.5]
    ];
    hardSpots.forEach(([rx, rz], i) => {
      const fig = createClubFigure(0x18151c, 0x0d0d12, i % 2 === 0 ? 0xeab992 : 0xc68b59);
      fig.group.position.set(rx, y5, rz);
      fig.group.rotation.y = -Math.PI * 0.5;
      root.add(fig.group);
      ravers5F.push({ fig, phase: i * 1.2, baseY: y5 });
    });

    // --- 7B. EAST HALF: OPEN-AIR RIVERVIEW SKY TERRACE + LIVE POP MUSIC STAGE! ---
    // Transparent Glass Safety Railings around East & South Open-Air Terrace Perimeter (North side is now enclosed 5F stairwell bulkhead!)
    addLocalWall(halfW, y5, 3.5, 0.25, 1.25, 19.0, glassRailMat, true);
    addLocalWall(8.7, y5, halfD, 14.6, 1.25, 0.25, glassRailMat, true);

    // Warm Golden Terrace Overhead String Lights (Festoon bulbs!)
    const terraceLight = new THREE.PointLight(0xffcf78, 30, 28, 1.25);
    terraceLight.position.set(9.0, y5 + 4.6, 2.5);
    root.add(terraceLight);

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x262832, metalness: 0.7, roughness: 0.3 });
    for (const [px, pz] of [[2.2, -5.2], [15.4, -5.2], [2.2, 12.2], [15.4, 12.2]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.4, 8), poleMat);
      pole.position.set(px, y5 + 2.2, pz);
      root.add(pole);
    }
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    for (let s = 0; s < 3; s++) {
      const sz = -3.8 + s * 6.5;
      for (let b = 0; b <= 8; b++) {
        const t = b / 8;
        const bx = 2.4 + t * 12.8;
        const sag = Math.sin(t * Math.PI) * 0.55;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), bulbMat);
        bulb.position.set(bx, y5 + 4.2 - sag, sz);
        root.add(bulb);
      }
    }

    // LIVE POP MUSIC PERFORMANCE STAGE on South-East Sky Terrace!
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0x281838,
      emissive: 0x45124a,
      emissiveIntensity: 0.45,
      roughness: 0.4
    });
    const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.55, 5.4), stageMat);
    stageDeck.position.set(9.2, y5 + 0.275, 8.8);
    root.add(stageDeck);

    // Glowing Pink, Gold & Rainbow Pop Stage Backdrop crediting JR Lifestyle & Founders Jacky Yu & Ricky Xin!
    const popTex = createNeonSignTexture('LIVE POP 🎤 · 《BAD BOY》', 'JR LIFESTYLE · JACKY YU & RICKY XIN', [
      '#ff2e63',
      '#ff9100',
      '#ffe600',
      '#00e676',
      '#38e8ff',
      '#a855f7'
    ], '#210a2e');
    const popBack = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.75), new THREE.MeshBasicMaterial({ map: popTex, side: THREE.DoubleSide }));
    popBack.position.set(9.2, y5 + 2.4, 11.4);
    popBack.rotation.y = Math.PI;
    root.add(popBack);

    // Twin Waving Progress Pride Flags flying on the 5F Open-Air Sky Terrace waterfront corners!
    addPrideFlagPole(halfW - 0.8, y5, -4.6, 5.4, 2.8, 1.75);
    addPrideFlagPole(halfW - 0.8, y5, 11.4, 5.4, 2.8, 1.75);

    // Glowing Rainbow Pride Arch & "LOVE IS LOVE" Check-In Frame on 5F Sky Terrace North-East corner!
    for (let i = 0; i < 3; i++) {
      const tArch = new THREE.Mesh(
        new THREE.TorusGeometry(2.1 + i * 0.16, 0.06, 8, 28, Math.PI),
        rainbowMats[i * 2]
      );
      tArch.position.set(6.5, y5 + 0.25, -3.2);
      root.add(tArch);
    }

    // Warm Pink/Gold Stage Spotlights
    const popSpot = new THREE.PointLight(0xff74c6, 26, 18, 1.3);
    popSpot.position.set(9.2, y5 + 3.6, 6.2);
    root.add(popSpot);

    // 1) Animated Live Pop Lead Singer + Glowing Mic Stand!
    const singer = createClubFigure(0xff4da6, 0xffffff, 0xf6d0b1, true);
    singer.group.position.set(9.2, y5 + 0.55, 8.0);
    singer.group.rotation.y = Math.PI; // Facing terrace audience & Waibaidu Bridge!
    root.add(singer.group);
    popPerformers.push({ fig: singer, role: 'singer', baseY: y5 + 0.55, phase: 0 });

    const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.45, 6), poleMat);
    micPole.position.set(9.2, y5 + 1.28, 7.45);
    const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffdf78 }));
    micHead.position.set(9.2, y5 + 2.02, 7.45);
    root.add(micPole, micHead);

    // 2) Live Electric Guitarist!
    const guitarist = createClubFigure(0x38e8ff, 0x1e2438, 0xe8bc96, true);
    guitarist.group.position.set(6.5, y5 + 0.55, 8.8);
    guitarist.group.rotation.y = Math.PI * 0.85;
    const guitar = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.3, 0.09),
      new THREE.MeshStandardMaterial({ color: 0xff4568, emissive: 0xaa1030, emissiveIntensity: 0.45 })
    );
    guitar.position.set(0.08, 1.05, 0.22);
    guitar.rotation.z = -0.3;
    guitarist.group.add(guitar);
    root.add(guitarist.group);
    popPerformers.push({ fig: guitarist, role: 'guitar', baseY: y5 + 0.55, phase: 1.5 });

    // 3) Live Keyboardist + Illuminated Synth Stand!
    const keybPlayer = createClubFigure(0xffc93c, 0x1d1b2c, 0xd49c6e, true);
    keybPlayer.group.position.set(11.9, y5 + 0.55, 8.8);
    keybPlayer.group.rotation.y = -Math.PI * 0.85;
    root.add(keybPlayer.group);
    popPerformers.push({ fig: keybPlayer, role: 'keys', baseY: y5 + 0.55, phase: 2.8 });

    const synthBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.12, 0.45),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x52e8ff, emissiveIntensity: 0.7 })
    );
    synthBoard.position.set(11.6, y5 + 1.55, 8.1);
    root.add(synthBoard);

    // Cheering Terrace Audience & Cocktail High-Tables!
    const audienceSpots = [
      [5.5, 3.2], [8.2, 2.5], [10.8, 3.0], [13.2, 2.2], [7.2, -1.2], [11.8, -1.8]
    ];
    audienceSpots.forEach(([ax, az], i) => {
      const fan = createClubFigure(rainbowColors[i % rainbowColors.length], 0x222536, i % 2 === 0 ? 0xf2caa8 : 0xd29768);
      fan.group.position.set(ax, y5, az);
      fan.group.rotation.y = 0; // Facing South toward the Pop Stage!
      root.add(fan.group);
      popPerformers.push({ fig: fan, role: 'fan', baseY: y5, phase: i * 0.85 });
    });

    // Floating Musical Sparkle Orbs rising over the Live Pop Stage!
    const noteGeo = new THREE.OctahedronGeometry(0.16, 0);
    for (let i = 0; i < 16; i++) {
      const nMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffdf70 : 0xff66cc,
        transparent: true,
        opacity: 0.85
      });
      const nm = new THREE.Mesh(noteGeo, nMat);
      const bx = 5.8 + (i / 16) * 6.8;
      const bz = 7.4 + (i % 3) * 1.1;
      nm.position.set(bx, y5 + 1.8 + (i % 4) * 0.7, bz);
      root.add(nm);
      popNotes.push({ mesh: nm, bx, bz, baseY: y5 + 1.4, phase: i * 0.65 });
    }
  }

  // =========================================================================
  // 8. B1 BASEMENT — 暗红皮革地下室 · LEATHER VAULT · DARK TECHNO!
  //    (Dim crimson lighting, glossy leather beds, hanging swings & hammocks,
  //     wall-mounted whips & steel chains, and leather-clad techno patrons!)
  // =========================================================================
  {
    const yB1 = -floorH;

    const b1WallMat = new THREE.MeshStandardMaterial({ color: 0x160b0e, roughness: 0.72, metalness: 0.2 });
    const leatherBlackMat = new THREE.MeshStandardMaterial({
      color: 0x111014,
      roughness: 0.24,
      metalness: 0.32
    });
    const leatherCrimsonMat = new THREE.MeshStandardMaterial({
      color: 0x5c0a16,
      roughness: 0.3,
      metalness: 0.22
    });
    const chainSteelMat = new THREE.MeshStandardMaterial({
      color: 0x8f98a6,
      roughness: 0.32,
      metalness: 0.88
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x1b1d24,
      roughness: 0.42,
      metalness: 0.78
    });
    const dimRedNeonMat = new THREE.MeshStandardMaterial({
      color: 0xff1632,
      emissive: 0xcc0a20,
      emissiveIntensity: 1.7,
      roughness: 0.25
    });

    // Enclosed B1 perimeter concrete walls on all 4 sides (collision active only at B1 elevation!)
    addLocalWall(0, yB1, -halfD, halfW * 2, floorH, 0.9, b1WallMat, true);
    addLocalWall(0, yB1, halfD, halfW * 2, floorH, 0.9, b1WallMat, true);
    addLocalWall(-halfW, yB1, 0, 0.9, floorH, halfD * 2, b1WallMat, true);
    addLocalWall(halfW, yB1, 0, 0.9, floorH, halfD * 2, b1WallMat, true);

    // Industrial steel ceiling I-beams running across the B1 vault
    for (let bx = -12; bx <= 12; bx += 6) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 18.6), darkSteelMat);
      beam.position.set(bx, yB1 + floorH - 0.32, 3.2);
      root.add(beam);
    }

    // Dim Crimson Overhead & Wall Lighting (昏暗的红色灯光)
    const redGlow1 = new THREE.PointLight(0xd90b24, 24, 24, 1.55);
    redGlow1.position.set(-7.5, yB1 + floorH - 0.85, 3.5);
    const redGlow2 = new THREE.PointLight(0xc2081e, 22, 24, 1.55);
    redGlow2.position.set(6.5, yB1 + floorH - 0.85, 3.5);
    const redGlow3 = new THREE.PointLight(0x9e0618, 16, 18, 1.6);
    redGlow3.position.set(0, yB1 + floorH - 0.85, 9.8);
    root.add(redGlow1, redGlow2, redGlow3);
    b1CrimsonLights.push(redGlow1, redGlow2, redGlow3);

    // Subtle crimson LED floor perimeter strips & glowing red wall sconces
    for (const sx of [-halfW + 0.55, halfW - 0.55]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 17.5), dimRedNeonMat);
      strip.position.set(sx, yB1 + 0.08, 3.2);
      root.add(strip);
      for (const sz of [-2.0, 3.5, 9.0]) {
        const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 0.14), dimRedNeonMat);
        sconce.position.set(sx, yB1 + 2.4, sz);
        root.add(sconce);
      }
    }

    // Main Neon Sign on South Wall: "B1 LEATHER VAULT · DARK TECHNO"
    const b1SignTex = createNeonSignTexture('B1 · LEATHER VAULT', 'DARK TECHNO UNDERGROUND', ['#ff1632', '#b3001b'], '#140306');
    const b1WallSign = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 1.85),
      new THREE.MeshBasicMaterial({ map: b1SignTex })
    );
    b1WallSign.position.set(0, yB1 + 3.45, halfD - 0.52);
    b1WallSign.rotation.y = Math.PI;
    root.add(b1WallSign);

    // Helper: Build a lightweight industrial steel chain (1 steel cable + 4 bold anchor links = 5x fewer draw calls!)
    const linkGeo = new THREE.TorusGeometry(0.08, 0.024, 6, 8);
    function addSteelChain(parent, cxL, topY, czL, length) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, length, 6), chainSteelMat);
      rod.position.set(cxL, topY - length * 0.5, czL);
      parent.add(rod);
      const rings = 4;
      for (let i = 0; i < rings; i++) {
        const link = new THREE.Mesh(linkGeo, chainSteelMat);
        link.position.set(cxL, topY - ((i + 0.5) / rings) * length, czL);
        link.rotation.y = i % 2 === 0 ? 0 : Math.PI * 0.5;
        parent.add(link);
      }
    }

    // ── A. 3 Glossy Black-Leather Platform Beds (皮革床) ─────────────────────
    const bedSpots = [
      { x: -11.5, z: 2.2, rotY: Math.PI * 0.5 },
      { x: -8.2, z: 9.2, rotY: Math.PI * 0.5 },
      { x: 0.2, z: 9.8, rotY: 0 }
    ];
    for (const bs of bedSpots) {
      const bed = new THREE.Group();
      bed.position.set(bs.x, yB1, bs.z);
      bed.rotation.y = bs.rotY;

      // Heavy black-steel platform base + 4 corner steel anchor posts
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.38, 2.4), darkSteelMat);
      frame.position.y = 0.22;
      bed.add(frame);

      // Glossy tufted black leather mattress + crimson leather accent bolster pillows
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.36, 2.24), leatherBlackMat);
      mattress.position.y = 0.56;
      bed.add(mattress);

      const headboard = new THREE.Mesh(new THREE.BoxGeometry(3.15, 1.35, 0.22), leatherBlackMat);
      headboard.position.set(0, 0.92, -1.16);
      bed.add(headboard);

      // Crimson leather studs / trim along headboard
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 0.25), leatherCrimsonMat);
      trim.position.set(0, 1.48, -1.16);
      bed.add(trim);

      for (const px of [-0.72, 0.72]) {
        const pillow = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.95, 10), leatherCrimsonMat);
        pillow.rotation.z = Math.PI * 0.5;
        pillow.position.set(px, 0.82, -0.78);
        bed.add(pillow);
      }

      // 4 Corner steel canopy posts with silver tie-down rings
      for (const sx of [-1.52, 1.52]) {
        for (const sz of [-1.12, 1.12]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 8), darkSteelMat);
          post.position.set(sx, 1.15, sz);
          bed.add(post);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 6, 12), chainSteelMat);
          ring.position.set(sx, 1.95, sz);
          bed.add(ring);
        }
      }
      b1Group.add(bed);
    }

    // ── B. 2 Suspended Black-Leather Swings (铁链皮革秋千) ──────────────────
    const swingSpots = [
      { x: -3.2, z: 0.4, phase: 0.0 },
      { x: 3.4, z: 0.4, phase: 1.9 }
    ];
    for (const sw of swingSpots) {
      const pivot = new THREE.Group();
      pivot.position.set(sw.x, yB1 + floorH - 0.35, sw.z);

      // Ceiling steel anchor plate
      const anchor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.45), darkSteelMat);
      pivot.add(anchor);

      // Twin hanging industrial steel chains
      addSteelChain(pivot, -0.58, -0.1, 0, 2.75);
      addSteelChain(pivot, 0.58, -0.1, 0, 2.75);

      // Curved glossy black leather swing seat + crimson side straps
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.14, 0.56), leatherBlackMat);
      seat.position.set(0, -2.85, 0);
      pivot.add(seat);
      const backStrap = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.42, 0.08), leatherCrimsonMat);
      backStrap.position.set(0, -2.42, -0.26);
      pivot.add(backStrap);

      b1Group.add(pivot);
      b1Swings.push({ pivot, phase: sw.phase, amp: 0.075 });
    }

    // ── C. 2 Suspended Leather Hammocks / Slings (铁链皮革吊床) ──────────────
    const hammockSpots = [
      { x: -3.8, z: 5.2, rotY: 0.18, phase: 0.9 },
      { x: 4.0, z: 5.4, rotY: -0.22, phase: 2.7 }
    ];
    for (const hm of hammockSpots) {
      const pivot = new THREE.Group();
      pivot.position.set(hm.x, yB1 + floorH - 0.35, hm.z);
      pivot.rotation.y = hm.rotY;

      // 4-point steel chains supporting the leather hammock cradle
      addSteelChain(pivot, -1.18, -0.1, -0.35, 2.45);
      addSteelChain(pivot, -1.18, -0.1, 0.35, 2.45);
      addSteelChain(pivot, 1.18, -0.1, -0.35, 2.45);
      addSteelChain(pivot, 1.18, -0.1, 0.35, 2.45);

      // Steel spreader bars at head & foot
      for (const sx of [-1.18, 1.18]) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 8), chainSteelMat);
        bar.rotation.x = Math.PI * 0.5;
        bar.position.set(sx, -2.55, 0);
        pivot.add(bar);
      }

      // Gently curved black-leather hammock bed (catenary sling curve)
      const curvePts = [
        new THREE.Vector3(-1.18, -2.55, 0),
        new THREE.Vector3(-0.55, -2.86, 0),
        new THREE.Vector3(0, -2.96, 0),
        new THREE.Vector3(0.55, -2.86, 0),
        new THREE.Vector3(1.18, -2.55, 0)
      ];
      const slingGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 16, 0.22, 8, false);
      const sling = new THREE.Mesh(slingGeo, leatherBlackMat);
      sling.scale.set(1, 0.42, 2.1);
      pivot.add(sling);

      // Crimson headrest pad
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.72), leatherCrimsonMat);
      pad.position.set(-0.78, -2.68, 0);
      pad.rotation.z = -0.28;
      pivot.add(pad);

      b1Group.add(pivot);
      b1Swings.push({ pivot, phase: hm.phase, amp: 0.05 });
    }

    // ── D. Hanging Steel Chains & Wall-Mounted Leather Whips (铁链与皮鞭架) ──
    const decorChains = [
      [-8.5, -2.5, 3.2], [-6.8, -4.2, 2.6], [0.0, -3.5, 2.9],
      [7.8, -3.2, 3.1], [9.5, 7.8, 3.4], [-7.2, 10.6, 2.8]
    ];
    for (const [cxL, czL, len] of decorChains) {
      addSteelChain(b1Group, cxL, yB1 + floorH - 0.3, czL, len);
    }

    // Wall-mounted Leather Whip Racks (皮鞭展示架) along East & South walls
    function addWhipRack(rx, rz, rotY) {
      const rack = new THREE.Group();
      rack.position.set(rx, yB1 + 2.1, rz);
      rack.rotation.y = rotY;

      const board = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.24, 0.14), darkSteelMat);
      board.position.y = 0.65;
      rack.add(board);

      for (let i = 0; i < 6; i++) {
        const wx = -1.15 + i * 0.46;
        // Braided leather whip handle
        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.024, 0.42, 8),
          i % 2 === 0 ? leatherBlackMat : leatherCrimsonMat
        );
        handle.position.set(wx, 0.38, 0.09);
        rack.add(handle);

        // Curved hanging leather whip lash
        const whipCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(wx, 0.18, 0.09),
          new THREE.Vector3(wx + (i % 2 === 0 ? 0.08 : -0.08), -0.32, 0.12),
          new THREE.Vector3(wx + (i % 2 === 0 ? -0.05 : 0.06), -0.82, 0.08),
          new THREE.Vector3(wx + (i % 2 === 0 ? 0.06 : -0.05), -1.18, 0.1)
        ]);
        const lash = new THREE.Mesh(
          new THREE.TubeGeometry(whipCurve, 10, 0.016, 6, false),
          i % 3 === 0 ? leatherCrimsonMat : leatherBlackMat
        );
        rack.add(lash);
      }
      b1Group.add(rack);
    }
    addWhipRack(7.5, halfD - 0.56, Math.PI);
    addWhipRack(-6.5, halfD - 0.56, Math.PI);
    addWhipRack(halfW - 0.56, 8.2, -Math.PI * 0.5);

    // ── E. Dark Techno Underground DJ Booth & Subwoofer Stacks ───────────────
    addLocalWall(11.8, yB1, 2.2, 2.2, 1.15, 4.8, darkSteelMat, true);
    const djRedTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 4.6), dimRedNeonMat);
    djRedTrim.position.set(10.68, yB1 + 1.05, 2.2);
    root.add(djRedTrim);

    // Dual black industrial subwoofer stacks flanking the DJ booth
    for (const sz of [-1.2, 5.6]) {
      addLocalWall(12.2, yB1, sz, 1.5, 2.6, 1.5, darkSteelMat, true);
      const subRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.05, 8, 18), dimRedNeonMat);
      subRing.rotation.y = Math.PI * 0.5;
      subRing.position.set(11.42, yB1 + 1.4, sz);
      root.add(subRing);
    }

    // ── F. 8 Leather-Clad Underground Club Patrons + Leather DJ (全员皮革服装!) ─
    function createLeatherPatron(skinCol, hasCap = true) {
      const fig = createClubFigure(0x111014, 0x0d0c10, skinCol, false);
      // Upgrade torso & legs to glossy black leather + metallic silver harness straps!
      fig.group.traverse((m) => {
        if (m.isMesh && m.material?.color) {
          const hex = m.material.color.getHex();
          if (hex === 0x111014 || hex === 0x0d0c10) {
            m.material = leatherBlackMat;
          }
        }
      });
      // Iconic cross-chest leather harness & silver center O-ring
      const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.28), leatherCrimsonMat);
      strap1.position.set(0, 1.24, 0);
      strap1.rotation.z = 0.58;
      const strap2 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.28), leatherCrimsonMat);
      strap2.position.set(0, 1.24, 0);
      strap2.rotation.z = -0.58;
      const chestRing = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 6, 12), chainSteelMat);
      chestRing.position.set(0, 1.24, 0.145);
      fig.group.add(strap1, strap2, chestRing);

      if (hasCap) {
        // Sleek glossy black leather biker/club cap with visor
        const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.145, 0.11, 12), leatherBlackMat);
        capCrown.position.set(0, 1.76, 0);
        const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.14), leatherBlackMat);
        capBrim.position.set(0, 1.71, 0.13);
        fig.group.add(capCrown, capBrim);
      }
      return fig;
    }

    const b1CrowdSpots = [
      { x: 13.4, z: 2.2, yaw: -Math.PI * 0.5, skin: 0xe6ba95, cap: true, isDj: true },
      { x: 7.4, z: 1.5, yaw: Math.PI * 0.45, skin: 0xd9a276, cap: true },
      { x: 7.6, z: 3.6, yaw: Math.PI * 0.55, skin: 0xf2c9a5, cap: false },
      { x: 5.5, z: -1.8, yaw: Math.PI * 0.35, skin: 0xc88d5e, cap: true },
      { x: -0.2, z: -1.6, yaw: 0.2, skin: 0xebb994, cap: true },
      { x: -6.8, z: 2.6, yaw: Math.PI * 0.65, skin: 0xf4cfa8, cap: false },
      { x: -6.6, z: 6.2, yaw: -Math.PI * 0.45, skin: 0xd49b6c, cap: true },
      { x: 1.8, z: 7.4, yaw: Math.PI * 0.85, skin: 0xe8bc96, cap: true }
    ];
    b1CrowdSpots.forEach((sp, i) => {
      const pat = createLeatherPatron(sp.skin, sp.cap);
      pat.group.position.set(sp.x, yB1, sp.z);
      pat.group.rotation.y = sp.yaw;
      b1Group.add(pat.group);
      b1Patrons.push({ fig: pat, baseY: yB1, phase: i * 0.9, isDj: Boolean(sp.isDj) });
    });
  }

  // Collect all 17 interior/entrance PointLights once for zero-cost distance culling!
  const clubPointLights = [];
  root.traverse((obj) => {
    if (obj.isPointLight) clubPointLights.push(obj);
  });

  // =========================================================================
  // 8. WALK-IN CORNER NEON GLASS ELEVATOR (SW Corner Flush Wall, B1–5F!)
  // =========================================================================
  const elX = CLUB_ELEVATOR.lx;
  const elZ = CLUB_ELEVATOR.lz;
  const elHW = CLUB_ELEVATOR.halfW;
  const elHD = CLUB_ELEVATOR.halfD;
  const shaftBotY = -floorH;
  const shaftH = totalH + floorH; // B1 (-5.2) through 5F roof (+26.0) = 31.2m
  const elevSteelMat = new THREE.MeshStandardMaterial({ color: 0x14151f, roughness: 0.35, metalness: 0.78 });
  const elevNeonMat = new THREE.MeshStandardMaterial({
    color: 0xff4da6,
    emissive: 0xff2e97,
    emissiveIntensity: 0.85,
    roughness: 0.25
  });
  const elevGlassMat = new THREE.MeshStandardMaterial({
    color: 0x9cd8ff,
    transparent: true,
    opacity: 0.26,
    roughness: 0.1,
    metalness: 0.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // 4 Vertical Steel & Neon Corner Posts spanning B1..5F
  for (const [sx, sz] of [[-elHW, -elHD], [elHW, -elHD], [-elHW, elHD], [elHW, elHD]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, shaftH, 0.16), elevSteelMat);
    post.position.set(elX + sx, shaftBotY + shaftH * 0.5, elZ + sz);
    root.add(post);
  }
  // Vertical neon accent strip on the East doorway frame
  for (const sz of [-elHD, elHD]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.06, shaftH, 0.06), elevNeonMat);
    strip.position.set(elX + elHW + 0.06, shaftBotY + shaftH * 0.5, elZ + sz);
    root.add(strip);
  }
  // Shaft North, West & South smoked glass enclosure panels
  const shaftW = new THREE.Mesh(new THREE.BoxGeometry(0.08, shaftH, elHD * 2), elevGlassMat);
  shaftW.position.set(elX - elHW, shaftBotY + shaftH * 0.5, elZ);
  const shaftN = new THREE.Mesh(new THREE.BoxGeometry(elHW * 2, shaftH, 0.08), elevGlassMat);
  shaftN.position.set(elX, shaftBotY + shaftH * 0.5, elZ - elHD);
  const shaftS = new THREE.Mesh(new THREE.BoxGeometry(elHW * 2, shaftH, 0.08), elevGlassMat);
  shaftS.position.set(elX, shaftBotY + shaftH * 0.5, elZ + elHD);
  root.add(shaftW, shaftN, shaftS);

  // Per-floor East landing headers & neon elevator signage (B1 through 5F!)
  for (let f = -1; f < floors; f++) {
    const ly = f * floorH;
    const fTag = f === -1 ? 'B1' : `${f + 1}F`;
    const header = new THREE.Mesh(new THREE.BoxGeometry(0.18, floorH - 2.65, elHD * 2), elevSteelMat);
    header.position.set(elX + elHW, ly + 2.65 + (floorH - 2.65) * 0.5, elZ);
    root.add(header);
    const eSignTex = createNeonSignTexture(`🛗 ${fTag} 直达电梯`, 'B1–5F · 步入选择楼层', ['#ff4da6', '#38e8ff'], '#120c1a');
    const eSign = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.62), new THREE.MeshBasicMaterial({ map: eSignTex }));
    eSign.position.set(elX + elHW + 0.12, ly + 3.15, elZ);
    eSign.rotation.y = Math.PI * 0.5;
    root.add(eSign);
  }

  // Moving Walk-In Elevator Cab (Dark Marble Floor + Backlit Ceiling + Twin East Sliding Glass Doors!)
  const elevatorCab = new THREE.Group();
  elevatorCab.position.set(elX, CLUB_ELEVATOR.currentY, elZ);
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(elHW * 2 - 0.14, 0.14, elHD * 2 - 0.14), elevSteelMat);
  cabFloor.position.y = 0.04;
  const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(elHW * 2 - 0.14, 0.14, elHD * 2 - 0.14), elevSteelMat);
  cabCeil.position.y = 2.62;
  const cabLight = new THREE.Mesh(new THREE.BoxGeometry(elHW * 1.4, 0.05, elHD * 1.4), elevNeonMat);
  cabLight.position.y = 2.53;
  const cabDoorL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.48, elHD - 0.08), elevGlassMat);
  cabDoorL.position.set(elHW - 0.06, 1.32, -elHD * 0.5);
  const cabDoorR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.48, elHD - 0.08), elevGlassMat);
  cabDoorR.position.set(elHW - 0.06, 1.32, elHD * 0.5);
  elevatorCab.add(cabFloor, cabCeil, cabLight, cabDoorL, cabDoorR);
  root.add(elevatorCab);

  let elevTargetY = getClubLevelY(CLUB_ELEVATOR.targetFloor);
  let elevDoorOpen = 1;
  let lastRuiChatTime = -20;

  scene.add(root);

  return {
    group: root,
    goToFloor(floorIdx) {
      const clamped = Math.max(-1, Math.min(floors - 1, floorIdx));
      CLUB_ELEVATOR.targetFloor = clamped;
      elevTargetY = getClubLevelY(clamped);
    },
    getElevatorState() {
      const moving = Math.abs(elevTargetY - CLUB_ELEVATOR.currentY) > 0.06;
      return {
        currentY: CLUB_ELEVATOR.currentY,
        targetFloor: CLUB_ELEVATOR.targetFloor,
        moving
      };
    },
    update(dt, time, beatEnergy = 0.5, nightFactor = 0.85, playerPos = null) {
      // Smooth B1–5F Corner Elevator Motion & Automatic East Sliding Doors!
      const dyElev = elevTargetY - CLUB_ELEVATOR.currentY;
      const isMovingElev = Math.abs(dyElev) > 0.04;
      if (isMovingElev) {
        CLUB_ELEVATOR.currentY += Math.sign(dyElev) * Math.min(Math.abs(dyElev), dt * 9.2);
      } else {
        CLUB_ELEVATOR.currentY = elevTargetY;
      }
      elevatorCab.position.y = CLUB_ELEVATOR.currentY;
      const targetDoor = isMovingElev ? 0 : 1;
      elevDoorOpen = THREE.MathUtils.lerp(elevDoorOpen, targetDoor, Math.min(1, dt * 6.5));
      const dSlide = elevDoorOpen * (elHD - 0.16);
      cabDoorL.position.z = -elHD * 0.5 - dSlide;
      cabDoorR.position.z = elHD * 0.5 + dSlide;
      cabDoorL.visible = elevDoorOpen < 0.96;
      cabDoorR.visible = elevDoorOpen < 0.96;
      const distToClub = playerPos
        ? Math.hypot(playerPos.x - CLUB_GEMINI.cx, playerPos.z - CLUB_GEMINI.cz)
        : 0;
      const nearLights = distToClub < 78;
      for (let i = 0; i < clubPointLights.length; i++) {
        clubPointLights[i].visible = nearLights;
      }
      // Completely cull B1 basement props & leather patrons whenever player is outside or on upper floors!
      b1Group.visible = distToClub < 65 && (!playerPos || playerPos.y < GROUND_Y + 3.0);

      // Skip heavy flag vertex uploads & indoor crowd animations when player is far away
      if (distToClub > 105) {
        nightQueueGroup.visible = false;
        nightSmokersGroup.visible = false;
        return;
      }

      // 1. Exterior happy dog tail gentle wag + Waving Progress Pride Flags in the Huangpu breeze!
      tailPivot.rotation.z = Math.sin(time * 2.4) * 0.14;
      for (let i = 0; i < wavingFlags.length; i++) {
        const wf = wavingFlags[i];
        wf.pivot.rotation.y = Math.sin(time * 1.9 + wf.phase) * 0.26;
        const pos = wf.geo.attributes.position;
        for (let v = 0; v < pos.count; v++) {
          const vx = pos.getX(v);
          pos.setZ(v, Math.sin(vx * 2.1 - time * 5.2 + wf.phase) * 0.14 * (vx / 3.2));
        }
        pos.needsUpdate = true;
      }

      // 1B. Rui Chen Beauty Bouncer Ticket-Checking Animation, Nighttime Queue & Right-Side Smoking Crowd!
      const isNightQueueTime = nightFactor > 0.32;
      nightQueueGroup.visible = isNightQueueTime;
      nightSmokersGroup.visible = isNightQueueTime;
      bouncerSpot.intensity = THREE.MathUtils.lerp(4, 18, nightFactor);

      if (isNightQueueTime) {
        // Animate smoking gestures, glowing cigarette ember puffs & rising curling smoke wisps!
        for (const sm of clubSmokers) {
          if (sm.smoke) {
            const puff = Math.sin(time * 1.15 + sm.phase);
            sm.h.rightArm.rotation.x = -0.68 - Math.max(0, puff) * 0.45;
            sm.h.rightElbow.rotation.x = -0.78 - Math.max(0, puff) * 0.55;
            if (sm.ember) sm.ember.scale.setScalar(0.85 + Math.max(0, puff) * 0.65);
          } else {
            sm.h.leftArm.rotation.x = -0.25 + Math.sin(time * 2.4 + sm.phase) * 0.22;
            sm.h.rightArm.rotation.x = -0.2 + Math.cos(time * 2.1 + sm.phase) * 0.2;
          }
        }
        for (const sw of clubSmokeWisps) {
          const cyc = (time * 0.55 + sw.phase) % 2.2;
          sw.mesh.position.set(
            sw.bx + Math.sin(time * 1.8 + sw.phase) * 0.16,
            1.45 + cyc * 0.68,
            sw.bz + Math.cos(time * 1.5 + sw.phase) * 0.14
          );
          sw.mesh.scale.setScalar(0.55 + (cyc / 2.2) * 1.35);
        }
        // Proximity natural Neural AI clubber chat when walking past the right-side smoking crowd!
        if (playerPos && time - lastSmokerChatTime > 8.5) {
          const dSmoke = Math.hypot(playerPos.x - (cx + halfW - 3.0), playerPos.z - (cz - halfD - 4.5));
          if (dSmoke < 9.5 && playerPos.y < GROUND_Y + 4.5) {
            lastSmokerChatTime = time;
            const idx = smokerLineIdx % CLUB_SMOKE_LINES.length;
            smokerLineIdx++;
            const line = CLUB_SMOKE_LINES[idx];
            const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
            if (toastEl) {
              toastEl.textContent = `🚬【Club Gemini 门外潮人】“${line}”`;
              toastEl.classList.add('show');
              clearTimeout(window.__cgSmokeTimer);
              window.__cgSmokeTimer = setTimeout(() => toastEl.classList.remove('show'), 4600);
            }
            if (!soundEngine || soundEngine.enabled) {
              playNeuralVoice(soundEngine, `club_smoke_${idx}`, line, { reverb: false, volume: 0.92 });
            }
          }
        }
      }

      // Floor-aware flirtatious male guest Neural AI banter while exploring Club Gemini B1–5F!
      if (playerPos) {
        const pLx = playerPos.x - cx;
        const pLz = playerPos.z - cz;
        const pRelY = playerPos.y - GROUND_Y;
        const insideClubNow = Math.abs(pLx) < halfW - 0.5 && Math.abs(pLz) < halfD - 0.5 && pRelY >= -5.5 && pRelY <= floors * floorH + 2;
        if (insideClubNow) {
          const flIdx = pRelY < -1.8 ? -1 : Math.min(floors - 1, Math.max(0, Math.floor((pRelY + 1.5) / floorH)));
          const flKey = String(flIdx);
          const floorChanged = flKey !== lastFlirtFloor;
          const minGap = floorChanged ? 3.2 : 10.5;
          if (time - lastInsideFlirtTime > minGap) {
            const cfg = CLUB_FLOOR_DIALOGUES[flKey];
            if (cfg) {
              lastInsideFlirtTime = time;
              lastFlirtFloor = flKey;
              const idx = floorLineCounters[flKey] % cfg.lines.length;
              floorLineCounters[flKey]++;
              const line = cfg.lines[idx];
              const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
              if (toastEl) {
                toastEl.textContent = `💋【Club Gemini · ${cfg.tag}】“${line}”`;
                toastEl.classList.add('show');
                clearTimeout(window.__cgFlirtTimer);
                window.__cgFlirtTimer = setTimeout(() => toastEl.classList.remove('show'), 5000);
              }
              if (!soundEngine || soundEngine.enabled) {
                playNeuralVoice(soundEngine, `${cfg.prefix}_${idx}`, line, { reverb: true, volume: 0.95 });
              }
            }
          }
        } else {
          lastFlirtFloor = null;
        }
      }

      // Subtle cool club groove sway for Rui Chen
      ruiChen.torsoGroup.position.y = 1.24 + Math.sin(time * 3.8) * 0.025;
      ruiChen.torsoGroup.rotation.z = Math.sin(time * 1.9) * 0.04;

      if (isNightQueueTime) {
        // Every 5.4s a guest gets scanned by Rui Chen, walks inside 1F, and the whole 15-person queue advances!
        const cyclePeriod = 5.4;
        const cycleCount = Math.floor(time / cyclePeriod);
        const phase = (time % cyclePeriod) / cyclePeriod;
        // Phase 0.00..0.48: Rui Chen scans front guest's QR ticket (green laser beam flashes!)
        // Phase 0.48..0.95: Front guest walks into Club Gemini 1F & entire line steps forward 1 slot!
        const isScanning = phase > 0.12 && phase < 0.44;
        const moveT = phase > 0.48 ? Math.min(1, (phase - 0.48) / 0.44) : 0;
        const smoothMove = moveT * moveT * (3 - 2 * moveT);

        // Animate Rui Chen lifting scanner & flashing green QR scan beam, then waving guest in!
        if (isScanning) {
          ruiChen.rightArm.rotation.x = -1.15 + Math.sin(time * 8) * 0.08;
          ruiChen.scanBeamMat.opacity = 0.35 + Math.sin(time * 24) * 0.25;
        } else if (phase >= 0.44 && phase < 0.68) {
          // Friendly wave ushering the guest inside!
          ruiChen.rightArm.rotation.x = -1.45;
          ruiChen.rightArm.rotation.z = -0.35 + Math.sin(time * 12) * 0.22;
          ruiChen.scanBeamMat.opacity = 0;
        } else {
          ruiChen.rightArm.rotation.x = -0.35 + Math.sin(time * 2.2) * 0.08;
          ruiChen.rightArm.rotation.z = 0;
          ruiChen.scanBeamMat.opacity = 0;
        }

        const totalSlots = queueSlots.length - 1;
        for (let i = 0; i < queueGuests.length; i++) {
          const qg = queueGuests[i];
          const curSlotIdx = ((qg.slotOffset - cycleCount) % totalSlots + totalSlots) % totalSlots;
          // curSlotIdx = 0 is right in front of Rui Chen (slot 1 -> advances to slot 0 entering door!)
          const fromSlot = queueSlots[curSlotIdx + 1];
          const toSlot = queueSlots[curSlotIdx];

          const gx = THREE.MathUtils.lerp(fromSlot.x, toSlot.x, smoothMove);
          const gz = THREE.MathUtils.lerp(fromSlot.z, toSlot.z, smoothMove);
          const gyaw = THREE.MathUtils.lerp(fromSlot.rotY, toSlot.rotY, smoothMove);
          const walkingBob = moveT > 0 && moveT < 1 ? Math.abs(Math.sin(time * 10 + qg.phase)) * 0.08 : 0;

          qg.fig.group.position.set(gx, 0.22 + walkingBob, gz);
          qg.fig.group.rotation.y = gyaw;

          // Front guest raises glowing phone QR ticket for Rui Chen to scan!
          if (curSlotIdx === 0 && phase < 0.50) {
            qg.fig.rightArm.rotation.x = -1.25;
            qg.fig.leftArm.rotation.x = -0.15;
          } else {
            qg.fig.rightArm.rotation.x = Math.sin(time * 2.5 + qg.phase) * 0.14 - 0.35;
            qg.fig.leftArm.rotation.x = Math.cos(time * 2.1 + qg.phase) * 0.12;
          }
        }
      } else {
        // Daytime: Rui Chen stands coolly on duty & turns head gently toward nearby player!
        ruiChen.rightArm.rotation.x = -0.25 + Math.sin(time * 1.8) * 0.06;
        ruiChen.rightArm.rotation.z = 0;
        ruiChen.scanBeamMat.opacity = 0;
      }

      // Friendly head turn & iconic sassy voice line when player walks right up to Rui Chen!
      if (playerPos) {
        const dx = playerPos.x - (cx + halfW + 4.4);
        const dz = playerPos.z - (cz + 2.55);
        const dRui = Math.hypot(dx, dz);
        if (dRui < 10) {
          ruiChen.headGroup.rotation.y = THREE.MathUtils.clamp(Math.atan2(dx, dz) - Math.PI * 0.62, -0.65, 0.65);
          if (dRui < 7.5 && playerPos.y < GROUND_Y + 4.5 && time - lastRuiChatTime > 10.0) {
            lastRuiChatTime = time;
            const ruiLine = '我可是上海最美拉拉，别惹我。';
            const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
            if (toastEl) {
              toastEl.textContent = `🕶️【Club Gemini 美女保安 Rui】“${ruiLine}”`;
              toastEl.classList.add('show');
              clearTimeout(window.__cgRuiTimer);
              window.__cgRuiTimer = setTimeout(() => toastEl.classList.remove('show'), 4600);
            }
            if (!soundEngine || soundEngine.enabled) {
              playNeuralVoice(soundEngine, 'club_rui_0', ruiLine, { reverb: false, volume: 0.98 });
            }
          }
        } else {
          ruiChen.headGroup.rotation.y = Math.sin(time * 0.9) * 0.22;
        }
      }

      // 2. 2F Disco RGB Floor Tiles (moody vibrant club pulse — comfortable, not glaring!) + Mirrorball + Dancers!
      for (let i = 0; i < discoTiles.length; i++) {
        const dtile = discoTiles[i];
        const pulse = 0.5 + 0.5 * Math.sin(time * 4.2 + dtile.phase);
        dtile.mat.emissiveIntensity = 0.14 + pulse * 0.22 + beatEnergy * 0.14;
      }
      if (mirrorBall) mirrorBall.rotation.y = time * 0.85;
      if (mirrorSpotGroup) mirrorSpotGroup.rotation.y = -time * 0.65;
      for (const d of dancers2F) {
        const bounce = Math.abs(Math.sin(time * 6.6 + d.phase)) * (0.14 + beatEnergy * 0.12);
        d.fig.group.position.y = d.baseY + bounce;
        d.fig.leftArm.rotation.x = -2.2 + Math.sin(time * 6.6 + d.phase) * 0.55;
        d.fig.rightArm.rotation.x = -2.2 - Math.sin(time * 6.6 + d.phase) * 0.55;
      }

      // 3. 3F Darkroom Maze: Swirling Smoke & Rising Iridescent Bubbles!
      for (const s of smokeClouds3F) {
        s.sp.position.x = s.bx + Math.sin(time * s.speed + s.phase) * 1.15;
        s.sp.position.z = s.bz + Math.cos(time * s.speed * 0.8 + s.phase) * 1.15;
        s.sp.position.y = s.by + Math.sin(time * 0.6 + s.phase) * 0.28;
        s.sp.material.opacity = 0.24 + 0.14 * Math.sin(time * 0.9 + s.phase);
      }
      for (const b of bubbles3F) {
        b.offset = (b.offset + dt * b.riseSpeed) % b.spanH;
        b.mesh.position.y = b.baseY + b.offset;
        b.mesh.position.x = b.bx + Math.sin(time * 1.7 + b.phase) * 0.36;
        b.mesh.position.z = b.bz + Math.cos(time * 1.4 + b.phase) * 0.36;
      }
      for (const p3 of patrons3F) {
        p3.fig.group.position.y = p3.baseY + Math.abs(Math.sin(time * 4.2 + p3.phase)) * 0.04;
        p3.fig.leftArm.rotation.z = 0.08 + Math.sin(time * 1.8 + p3.phase) * 0.06;
        p3.fig.rightArm.rotation.z = -0.08 - Math.cos(time * 1.8 + p3.phase) * 0.06;
        p3.fig.head.rotation.y = Math.sin(time * 1.1 + p3.phase) * 0.25;
      }

      // 4. 4F Melodic Techno Portal Ring + Sweeping Lasers + Swaying Ravers!
      if (melodicPortalRing) {
        melodicPortalRing.rotation.x = time * 0.45;
        const sc = 1.0 + beatEnergy * 0.12;
        melodicPortalRing.scale.setScalar(sc);
      }
      for (const l of lasers4F) {
        l.mesh.rotation.y = Math.sin(time * 1.3 + l.phase) * 0.36;
        l.mesh.rotation.z = -0.14 + Math.cos(time * 0.95 + l.phase) * 0.16;
      }
      for (const r of ravers4F) {
        r.fig.group.position.y = r.baseY + Math.abs(Math.sin(time * 6.2 + r.phase)) * 0.1;
        r.fig.leftArm.rotation.x = -1.7 + Math.sin(time * 3.1 + r.phase) * 0.45;
        r.fig.rightArm.rotation.x = -1.7 + Math.cos(time * 3.1 + r.phase) * 0.45;
      }

      // 5. 5F Hard Techno Strobes & Fist-Pumping Ravers!
      const strobeFlash = Math.sin(time * 24) > 0.25;
      for (const st of strobes5F) {
        st.mat.color.setHex(
          st.isRed
            ? strobeFlash ? 0xff1438 : 0x520410
            : !strobeFlash ? 0xffffff : 0x262632
        );
      }
      for (const r of ravers5F) {
        r.fig.group.position.y = r.baseY + Math.abs(Math.sin(time * 9.5 + r.phase)) * 0.16;
        r.fig.rightArm.rotation.x = -2.6 + Math.sin(time * 9.5 + r.phase) * 0.65;
        r.fig.leftArm.rotation.x = -1.2 + Math.cos(time * 9.5 + r.phase) * 0.4;
      }

      // 6. 5F Open-Air Sky Terrace Live Pop Band & Floating Musical Sparkles!
      for (const p of popPerformers) {
        if (p.role === 'singer') {
          p.fig.group.position.y = p.baseY + Math.abs(Math.sin(time * 5.2)) * 0.1;
          p.fig.rightArm.rotation.x = -1.35 + Math.sin(time * 3.8) * 0.25;
          p.fig.leftArm.rotation.x = -2.0 + Math.sin(time * 4.5) * 0.55;
        } else if (p.role === 'guitar') {
          p.fig.group.rotation.z = Math.sin(time * 4.2 + p.phase) * 0.08;
          p.fig.rightArm.rotation.x = -1.1 + Math.sin(time * 8.4) * 0.35;
        } else if (p.role === 'keys') {
          p.fig.leftArm.rotation.x = -1.1 + Math.sin(time * 7.2) * 0.25;
          p.fig.rightArm.rotation.x = -1.1 - Math.sin(time * 7.2) * 0.25;
        } else {
          // Cheering audience waving hands in the air!
          p.fig.group.position.y = p.baseY + Math.abs(Math.sin(time * 5.6 + p.phase)) * 0.1;
          p.fig.leftArm.rotation.x = -2.4 + Math.sin(time * 5.6 + p.phase) * 0.45;
          p.fig.rightArm.rotation.x = -2.4 + Math.sin(time * 5.6 + p.phase + 0.4) * 0.45;
        }
      }
      for (const n of popNotes) {
        const cyc = (time * 0.85 + n.phase) % 3.2;
        n.mesh.position.y = n.baseY + cyc;
        n.mesh.position.x = n.bx + Math.sin(time * 2.2 + n.phase) * 0.28;
        n.mesh.rotation.y = time * 2.5 + n.phase;
        n.mesh.material.opacity = Math.sin((cyc / 3.2) * Math.PI) * 0.9;
      }

      // 7. B1 Dark Techno Leather Vault: Swaying Chain Swings/Hammocks, Crimson Heartbeat & Leather Patrons!
      const b1Pulse = 0.78 + beatEnergy * 0.48;
      for (let i = 0; i < b1CrimsonLights.length; i++) {
        b1CrimsonLights[i].intensity = (i === 2 ? 15 : 22) * b1Pulse;
      }
      for (const sw of b1Swings) {
        sw.pivot.rotation.z = Math.sin(time * 1.15 + sw.phase) * sw.amp;
        sw.pivot.rotation.x = Math.cos(time * 0.85 + sw.phase) * sw.amp * 0.6;
      }
      for (const p of b1Patrons) {
        const groove = Math.sin(time * 6.8 + p.phase);
        p.fig.group.position.y = p.baseY + Math.abs(groove) * (p.isDj ? 0.05 : 0.08);
        p.fig.rightArm.rotation.x = p.isDj ? -0.95 + groove * 0.25 : -0.75 + groove * 0.45;
        p.fig.leftArm.rotation.x = p.isDj ? -0.95 - groove * 0.25 : -0.45 - groove * 0.35;
      }
    }
  };
}
