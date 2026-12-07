import * as THREE from 'three';

// =========================================================================
// UNIFIED HIGH-CRAFT PROCEDURAL HUMAN ENGINE (Phase 1 Realism Upgrade)
// - Anatomical LatheGeometry male & female torsos (neck -> shoulders -> chest -> waist -> hips)
// - Cached 256x256 procedural high-detail facial textures (eyes w/ catchlights, brows, nose, lips, blush)
// - Cached procedural fabric textures (spa waffle, lace trim, silk sheen, tailored wool)
// - Multi-layered sculpted hair styles (swept undercut, layered waves, chic ponytail, bob)
// - Articulated 2-joint limbs (shoulder+elbow+hand, hip+knee+foot/shoe)
// - Ultra-lightweight soft ground contact shadow to anchor every figure realistically!
// =========================================================================

const faceTexCache = new Map();
const fabricTexCache = new Map();
let contactShadowTex = null;
let maleTorsoGeo = null;
let femaleTorsoGeo = null;
let neckGeo = null;
let headGeo = null;
let noseGeo = null;
let scleraGeo = null;
let irisGeo = null;
let glintGeo = null;
let browGeo = null;
let lipGeo = null;
let earGeo = null;

const scleraMat = new THREE.MeshBasicMaterial({ color: 0xfbfaf8 });
const irisMatDark = new THREE.MeshBasicMaterial({ color: 0x1a1414 });
const irisMatBrown = new THREE.MeshBasicMaterial({ color: 0x3b261c });
const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const browMatShared = new THREE.MeshStandardMaterial({ color: 0x221815, roughness: 0.78 });
const lipMatFemA = new THREE.MeshStandardMaterial({ color: 0xd15266, roughness: 0.35 });
const lipMatFemB = new THREE.MeshStandardMaterial({ color: 0xd96b5c, roughness: 0.35 });
const lipMatMale = new THREE.MeshStandardMaterial({ color: 0xb67264, roughness: 0.55 });

function hexToCss(hex) {
  return '#' + (hex & 0xffffff).toString(16).padStart(6, '0');
}

function getContactShadowTexture() {
  if (contactShadowTex) return contactShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(8, 6, 12, 0.48)');
  g.addColorStop(0.55, 'rgba(8, 6, 12, 0.22)');
  g.addColorStop(1, 'rgba(8, 6, 12, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  contactShadowTex = new THREE.CanvasTexture(c);
  return contactShadowTex;
}

export function createContactShadow(radius = 0.42) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.85
    })
  );
  m.rotation.x = -Math.PI * 0.5;
  m.position.y = 0.025;
  return m;
}

function getFaceTexture(skinHex = 0xf2cba6, isFemale = false, variant = 0) {
  const key = `${skinHex}_${isFemale ? 'f' : 'm'}_${variant % 3}`;
  if (faceTexCache.has(key)) return faceTexCache.get(key);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Base warm skin tone
  const baseCss = hexToCss(skinHex);
  ctx.fillStyle = baseCss;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle facial warmth gradient around the front face area (centered at u=0.5 -> x=128, v=0.5 -> y=128)
  const faceGrad = ctx.createRadialGradient(128, 126, 10, 128, 130, 68);
  faceGrad.addColorStop(0, 'rgba(255, 245, 234, 0.22)');
  faceGrad.addColorStop(0.7, 'rgba(210, 145, 110, 0.06)');
  faceGrad.addColorStop(1, 'rgba(130, 75, 50, 0.14)');
  ctx.fillStyle = faceGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft cheek blush (warmer rose for female, subtle healthy tone for male)
  for (const cx of [100, 156]) {
    const blush = ctx.createRadialGradient(cx, 138, 2, cx, 138, 15);
    blush.addColorStop(0, isFemale ? 'rgba(235, 118, 128, 0.34)' : 'rgba(215, 120, 95, 0.16)');
    blush.addColorStop(1, 'rgba(235, 118, 128, 0)');
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cx, 138, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive Eyes (sclera + dark iris + crisp catchlights + upper lash line)
  const eyeY = 122;
  for (const ex of [108, 148]) {
    // Soft upper eyelid shadow
    ctx.fillStyle = 'rgba(95, 58, 45, 0.22)';
    ctx.beginPath();
    ctx.ellipse(ex, eyeY - 1, 9.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sclera
    ctx.fillStyle = '#faf8f6';
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 8.2, isFemale ? 4.8 : 4.1, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris
    ctx.fillStyle = variant % 3 === 2 ? '#3a2b20' : '#1d1614';
    ctx.beginPath();
    ctx.arc(ex, eyeY + 0.3, isFemale ? 4.0 : 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Crisp dual specular catchlights (instantly brings eyes to life!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 1.4, eyeY - 1.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 1.5, eyeY + 1.1, 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Upper lash line / eyeliner
    ctx.strokeStyle = '#1b1414';
    ctx.lineWidth = isFemale ? 2.1 : 1.5;
    ctx.beginPath();
    ctx.arc(ex, eyeY + 1.2, 8.5, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }

  // Sculpted Eyebrows
  ctx.strokeStyle = '#251a16';
  ctx.lineWidth = isFemale ? 2.0 : 2.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(98, 111);
  ctx.quadraticCurveTo(108, 107.5, 118, 110.5);
  ctx.moveTo(138, 110.5);
  ctx.quadraticCurveTo(148, 107.5, 158, 111);
  ctx.stroke();

  // Subtle nose bridge highlight & nose tip shadow
  ctx.fillStyle = 'rgba(255, 248, 240, 0.25)';
  ctx.fillRect(126.5, 121, 3, 15);
  ctx.fillStyle = 'rgba(135, 82, 60, 0.28)';
  ctx.beginPath();
  ctx.ellipse(128, 138, 4.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural Lips (soft rose-coral for female, natural muted tone for male)
  ctx.fillStyle = isFemale
    ? (variant % 2 === 0 ? '#cc5866' : '#d66e64')
    : '#b57264';
  ctx.beginPath();
  ctx.moveTo(118, 151);
  ctx.quadraticCurveTo(128, 146.8, 138, 151);
  ctx.quadraticCurveTo(128, 156.5, 118, 151);
  ctx.fill();
  // Subtle lower lip gloss highlight
  ctx.fillStyle = 'rgba(255, 240, 238, 0.35)';
  ctx.beginPath();
  ctx.ellipse(128, 152.5, 4.2, 1.1, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  faceTexCache.set(key, tex);
  return tex;
}

export function getFabricTexture(baseHex = 0xf2eadc, pattern = 'waffle') {
  const key = `${baseHex}_${pattern}`;
  if (fabricTexCache.has(key)) return fabricTexCache.get(key);

  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = hexToCss(baseHex);
  ctx.fillRect(0, 0, 128, 128);

  if (pattern === 'waffle') {
    ctx.strokeStyle = 'rgba(60, 45, 32, 0.14)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 128; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }
  } else if (pattern === 'lace') {
    ctx.strokeStyle = 'rgba(255, 245, 238, 0.42)';
    ctx.lineWidth = 1.2;
    for (let y = 8; y < 128; y += 16) {
      for (let x = 8; x < 128; x += 16) {
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  } else if (pattern === 'tailored') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    for (let i = 0; i < 128; i += 4) {
      ctx.fillRect(i, 0, 1, 128);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  fabricTexCache.set(key, tex);
  return tex;
}

function getAnatomicalTorsoGeo(isFemale) {
  if (isFemale && femaleTorsoGeo) return femaleTorsoGeo;
  if (!isFemale && maleTorsoGeo) return maleTorsoGeo;

  // Profile from pelvis (y = 0) up to base of neck (y = 0.56)
  const pts = isFemale
    ? [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.155, 0.04),  // lower hip
        new THREE.Vector2(0.172, 0.12),  // curved hip
        new THREE.Vector2(0.132, 0.24),  // slender waist
        new THREE.Vector2(0.152, 0.34),  // ribcage
        new THREE.Vector2(0.172, 0.42),  // bust contour
        new THREE.Vector2(0.168, 0.50),  // graceful shoulder
        new THREE.Vector2(0.088, 0.55),  // collarbone taper
        new THREE.Vector2(0.052, 0.57)   // neck base
      ]
    : [
        new THREE.Vector2(0.01, 0.0),
        new THREE.Vector2(0.162, 0.04),  // pelvis
        new THREE.Vector2(0.168, 0.14),  // hip
        new THREE.Vector2(0.158, 0.25),  // athletic waist
        new THREE.Vector2(0.186, 0.38),  // chest / lats
        new THREE.Vector2(0.205, 0.48),  // broad shoulders
        new THREE.Vector2(0.185, 0.53),  // trapezius
        new THREE.Vector2(0.095, 0.56),  // collarbone
        new THREE.Vector2(0.062, 0.58)   // neck base
      ];

  const geo = new THREE.LatheGeometry(pts, 18);
  geo.scale(1.0, 1.0, 0.72); // Natural oval human front-to-back cross section!
  if (isFemale) femaleTorsoGeo = geo;
  else maleTorsoGeo = geo;
  return geo;
}

function getSharedHeadAndNeck() {
  if (!headGeo) {
    headGeo = new THREE.SphereGeometry(0.128, 16, 14);
    headGeo.scale(0.92, 1.08, 0.96); // Natural oval human skull & jawline proportion
    headGeo.rotateY(-Math.PI * 0.5); // Align u=0.5 (painted face) directly onto +Z!
  }
  if (!neckGeo) {
    neckGeo = new THREE.CylinderGeometry(0.048, 0.058, 0.11, 10);
  }
  if (!noseGeo) {
    noseGeo = new THREE.ConeGeometry(0.017, 0.044, 6);
    noseGeo.rotateX(Math.PI * 0.42);
    scleraGeo = new THREE.SphereGeometry(0.019, 8, 6);
    scleraGeo.scale(1.22, 0.72, 0.45);
    irisGeo = new THREE.SphereGeometry(0.0115, 8, 6);
    irisGeo.scale(1.0, 1.0, 0.45);
    glintGeo = new THREE.SphereGeometry(0.0042, 6, 4);
    browGeo = new THREE.BoxGeometry(0.036, 0.0085, 0.009);
    lipGeo = new THREE.CapsuleGeometry(0.0095, 0.026, 4, 8);
    lipGeo.rotateZ(Math.PI * 0.5);
    lipGeo.scale(1.0, 0.75, 0.62);
    earGeo = new THREE.SphereGeometry(0.024, 8, 6);
    earGeo.scale(0.42, 1.12, 0.68);
  }
  return { headGeo, neckGeo };
}

function createSculptedHair(isFemale, hairColor = 0x1c1718, styleIdx = 0) {
  const g = new THREE.Group();
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.62, metalness: 0.12 });

  // Raised hairline crown tilted slightly back so forehead, eyebrows & eyes are 100% uncovered!
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.136, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hairMat
  );
  crown.scale.set(0.95, 1.06, 1.0);
  crown.rotation.x = -0.24;
  crown.position.set(0, 0.026, -0.014);
  g.add(crown);

  if (isFemale) {
    if (styleIdx % 2 === 0) {
      // Flowing layered wavy long hair draping behind shoulders + soft side framing locks
      const backFall = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.155, 0.34, 12), hairMat);
      backFall.scale.set(0.95, 1, 0.62);
      backFall.position.set(0, -0.11, -0.082);
      const lockL = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.18, 4, 8), hairMat);
      lockL.position.set(-0.108, -0.05, 0.01);
      lockL.rotation.z = 0.14;
      const lockR = lockL.clone();
      lockR.position.x = 0.108;
      lockR.rotation.z = -0.14;
      g.add(backFall, lockL, lockR);
    } else {
      // Chic high ponytail / bun silhouette
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), hairMat);
      bun.position.set(0, 0.12, -0.1);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 8), hairMat);
      tail.rotation.x = Math.PI + 0.25;
      tail.position.set(0, -0.01, -0.15);
      g.add(bun, tail);
    }
  } else {
    // Modern sculpted male hair (textured swept top + crisp back taper, forehead cleanly visible!)
    const quiff = new THREE.Mesh(new THREE.SphereGeometry(0.102, 10, 8), hairMat);
    quiff.scale.set(0.96, 0.52, 1.05);
    quiff.position.set(0, 0.122, 0.01);
    const nape = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.08), hairMat);
    nape.position.set(0, -0.03, -0.098);
    g.add(quiff, nape);
  }
  return g;
}

/**
 * Reusable 3D Sculpted Head with 3D Nose, Expressive 3D Eyes w/ Catchlights, 3D Eyebrows, 3D Lips, 3D Ears & Raised Hair!
 */
export function createDetailedHead({
  isFemale = false,
  skinColor = 0xf0c6a2,
  hairColor = 0x1c1718,
  variant = 0,
  includeNeck = true
} = {}) {
  const { headGeo: hGeo, neckGeo: nGeo } = getSharedHeadAndNeck();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.48, metalness: 0.04 });
  const faceMat = new THREE.MeshStandardMaterial({
    map: getFaceTexture(skinColor, isFemale, variant),
    roughness: 0.45,
    metalness: 0.03
  });

  const headGroup = new THREE.Group();
  const baseY = includeNeck ? 0.18 : 0;

  if (includeNeck) {
    const neck = new THREE.Mesh(nGeo, skinMat);
    neck.position.y = 0.05;
    headGroup.add(neck);
  }

  const head = new THREE.Mesh(hGeo, faceMat);
  head.position.y = baseY;
  headGroup.add(head);

  // 3D Sculpted Nose (bridge + tip)
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.position.set(0, baseY - 0.008, 0.122);
  headGroup.add(nose);

  // 3D Expressive Eyes (sclera + iris + bright catchlight) & Sculpted Eyebrows!
  const iMat = variant % 3 === 2 ? irisMatBrown : irisMatDark;
  for (const side of [-1, 1]) {
    const ex = side * 0.044;
    const eyeY = baseY + 0.018;
    const sclera = new THREE.Mesh(scleraGeo, scleraMat);
    sclera.position.set(ex, eyeY, 0.109);
    const iris = new THREE.Mesh(irisGeo, iMat);
    iris.position.set(ex, eyeY, 0.116);
    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.position.set(ex - 0.004, eyeY + 0.004, 0.121);
    const brow = new THREE.Mesh(browGeo, browMatShared);
    brow.scale.y = isFemale ? 0.78 : 1.15;
    brow.position.set(ex, eyeY + 0.028, 0.111);
    brow.rotation.z = side * (isFemale ? -0.1 : -0.06);
    headGroup.add(sclera, iris, glint, brow);
  }

  // 3D Contoured Lips
  const lip = new THREE.Mesh(
    lipGeo,
    isFemale ? (variant % 2 === 0 ? lipMatFemA : lipMatFemB) : lipMatMale
  );
  lip.position.set(0, baseY - 0.048, 0.113);
  headGroup.add(lip);

  // 3D Left & Right Ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(side * 0.114, baseY - 0.004, -0.006);
    headGroup.add(ear);
  }

  // Multi-layered Hair with raised hairline
  const hair = createSculptedHair(isFemale, hairColor, variant);
  hair.position.y = baseY;
  headGroup.add(hair);

  return headGroup;
}

/**
 * Create a realistic, proportion-accurate, articulated 3D human figure!
 * Supports standing/walking AND seated poses, with clothing styles:
 *   'casual' | 'robe' | 'uniform' | 'swim' | 'lingerie' | 'bare'
 */
export function createRealisticHuman({
  isFemale = false,
  skinColor = 0xf0c6a2,
  hairColor = 0x1c1718,
  topColor = 0x2c221d,
  bottomColor = 0x1a181f,
  accentColor = 0xd4a65a,
  shoeColor = 0x1b1a20,
  outfit = 'casual',
  pose = 'standing',
  variant = 0,
  shadow = true
} = {}) {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.48, metalness: 0.04 });
  const faceMat = new THREE.MeshStandardMaterial({
    map: getFaceTexture(skinColor, isFemale, variant),
    roughness: 0.45,
    metalness: 0.03
  });

  const isBareUpper = outfit === 'swim' || outfit === 'bare' || outfit === 'lingerie' || outfit === 'towel';
  const topTex =
    outfit === 'robe'
      ? getFabricTexture(topColor, 'waffle')
      : outfit === 'uniform'
        ? getFabricTexture(topColor, 'tailored')
        : outfit === 'lingerie'
          ? getFabricTexture(topColor, 'lace')
          : null;

  const topMat = new THREE.MeshStandardMaterial({
    color: topTex ? 0xffffff : topColor,
    map: topTex,
    roughness: outfit === 'robe' ? 0.85 : outfit === 'lingerie' ? 0.45 : 0.62,
    metalness: outfit === 'lingerie' ? 0.14 : 0.06
  });
  const bottomMat = new THREE.MeshStandardMaterial({
    color: bottomColor,
    roughness: outfit === 'lingerie' || outfit === 'swim' ? 0.48 : 0.72,
    metalness: 0.08
  });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35, metalness: 0.55 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.42, metalness: 0.2 });

  const { headGeo: hGeo, neckGeo: nGeo } = getSharedHeadAndNeck();
  const torsoGeo = getAnatomicalTorsoGeo(isFemale);

  // Soft Ground Contact Shadow (for standing figures!)
  if (shadow && pose === 'standing') {
    root.add(createContactShadow(0.38));
  }

  // --- TORSO + NECK + SCULPTED HEAD ---
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = pose === 'seated' ? 0.06 : 0.82;

  const torsoMesh = new THREE.Mesh(torsoGeo, isBareUpper ? skinMat : topMat);
  torsoGroup.add(torsoMesh);

  // Subtle sculpted athletic musculature for bare-upper male figures (pectorals, abs & deltoid definition!)
  if (!isFemale && isBareUpper) {
    for (const side of [-1, 1]) {
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 10), skinMat);
      pec.scale.set(1.12, 0.78, 0.56);
      pec.position.set(side * 0.082, 0.405, 0.105);
      torsoGroup.add(pec);
    }
    for (let row = 0; row < 3; row++) {
      for (const side of [-1, 1]) {
        const ab = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), skinMat);
        ab.scale.set(1.18, 0.82, 0.42);
        ab.position.set(side * 0.044, 0.285 - row * 0.068, 0.11);
        torsoGroup.add(ab);
      }
    }
  }

  // Outfit-specific realistic detailing
  if (outfit === 'towel') {
    const towelTex = getFabricTexture(bottomColor || 0xf4eee4, 'waffle');
    const towelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: towelTex, roughness: 0.88 });
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.198, 0.44, 18), towelMat);
    wrap.scale.set(1, 1, 0.78);
    wrap.position.y = -0.06;
    const foldRim = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.024, 8, 20), towelMat);
    foldRim.rotation.x = Math.PI * 0.5;
    foldRim.scale.set(1, 0.78, 1);
    foldRim.position.y = 0.155;
    torsoGroup.add(wrap, foldRim);
  } else if (outfit === 'robe') {
    // Plush spa robe waist sash + overlapping lapel & lower skirt hem
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.18, 0.08, 16), accentMat);
    sash.scale.set(1, 1, 0.74);
    sash.position.y = 0.24;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.24, 0.42, 16), topMat);
    skirt.scale.set(1, 1, 0.76);
    skirt.position.y = -0.18;
    torsoGroup.add(sash, skirt);
  } else if (outfit === 'uniform') {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 16), accentMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 0.54;
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.17, 0.055, 16), accentMat);
    belt.scale.set(1, 1, 0.74);
    belt.position.y = 0.22;
    torsoGroup.add(collar, belt);
  } else if (outfit === 'swim') {
    const briefs = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.145, 0.16, 14), bottomMat);
    briefs.scale.set(1, 1, 0.75);
    briefs.position.y = 0.08;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.015, 6, 18), accentMat);
    band.rotation.x = Math.PI * 0.5;
    band.scale.set(1, 0.75, 1);
    band.position.y = 0.155;
    torsoGroup.add(briefs, band);
  } else if (outfit === 'lingerie') {
    const briefs = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.142, 0.15, 14), topMat);
    briefs.scale.set(1, 1, 0.75);
    briefs.position.y = 0.08;
    const topBand = new THREE.Mesh(new THREE.CylinderGeometry(0.176, 0.165, 0.14, 16), topMat);
    topBand.scale.set(1, 1, 0.76);
    topBand.position.y = 0.41;
    const laceRim = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.013, 6, 18), accentMat);
    laceRim.rotation.x = Math.PI * 0.5;
    laceRim.scale.set(1, 0.76, 1);
    laceRim.position.y = 0.475;
    torsoGroup.add(briefs, topBand, laceRim);
  }

  // Neck + Sculpted 3D Head with 3D Eyes, Nose, Brows, Lips, Ears & Raised Hair!
  const headGroup = createDetailedHead({ isFemale, skinColor, hairColor, variant, includeNeck: true });
  headGroup.position.set(0, 0.57, 0);
  torsoGroup.add(headGroup);
  root.add(torsoGroup);

  // --- ARTICULATED TWO-JOINT ARMS (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand) ---
  const shoulderX = isFemale ? 0.195 : 0.228;
  const armMat = outfit === 'robe' || outfit === 'uniform' ? topMat : skinMat;
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * shoulderX, 0.48, 0);
    if (!isFemale && isBareUpper) {
      const delt = new THREE.Mesh(new THREE.SphereGeometry(0.064, 10, 8), skinMat);
      delt.scale.set(1.0, 1.08, 0.92);
      delt.position.set(-side * 0.012, -0.01, 0);
      shoulder.add(delt);
    }
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(!isFemale && isBareUpper ? 0.05 : 0.044, 0.2, 4, 8), armMat);
    upper.position.y = -0.12;
    const elbow = new THREE.Group();
    elbow.position.y = -0.25;
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.19, 4, 8), outfit === 'uniform' ? topMat : skinMat);
    forearm.position.y = -0.11;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), skinMat);
    hand.scale.set(0.85, 1.15, 0.65);
    hand.position.y = -0.24;
    elbow.add(forearm, hand);
    shoulder.add(upper, elbow);
    torsoGroup.add(shoulder);
    return { shoulder, elbow };
  }
  const armL = buildArm(-1);
  const armR = buildArm(1);

  // --- ARTICULATED TWO-JOINT LEGS (Hip -> Thigh -> Knee -> Calf -> Foot/Shoe) ---
  const hipX = isFemale ? 0.095 : 0.105;
  const legBare = outfit === 'swim' || outfit === 'lingerie' || outfit === 'bare' || outfit === 'towel';
  const thighMat = legBare ? skinMat : outfit === 'robe' ? skinMat : bottomMat;
  const calfMat = legBare || outfit === 'robe' ? skinMat : bottomMat;

  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * hipX, pose === 'seated' ? 0.1 : 0.84, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(isFemale ? 0.064 : 0.068, 0.28, 4, 8), thighMat);
    thigh.position.y = -0.18;
    const knee = new THREE.Group();
    knee.position.y = -0.39;
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.28, 4, 8), calfMat);
    calf.position.y = -0.18;
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.088, 0.068, 0.19),
      legBare ? skinMat : shoeMat
    );
    foot.position.set(0, -0.39, 0.045);
    knee.add(calf, foot);
    hip.add(thigh, knee);
    root.add(hip);
    return { hip, knee };
  }
  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  if (pose === 'seated') {
    torsoGroup.rotation.x = -0.06;
    legL.hip.rotation.x = -Math.PI * 0.48;
    legR.hip.rotation.x = -Math.PI * 0.48;
    legL.knee.rotation.x = Math.PI * 0.46;
    legR.knee.rotation.x = Math.PI * 0.46;
    armL.shoulder.rotation.x = -0.25;
    armR.shoulder.rotation.x = -0.25;
    armL.elbow.rotation.x = -0.35;
    armR.elbow.rotation.x = -0.35;
  }

  return {
    group: root,
    torsoGroup,
    headGroup,
    leftLeg: legL.hip,
    rightLeg: legR.hip,
    leftKnee: legL.knee,
    rightKnee: legR.knee,
    leftArm: armL.shoulder,
    rightArm: armR.shoulder,
    leftElbow: armL.elbow,
    rightElbow: armR.elbow
  };
}
