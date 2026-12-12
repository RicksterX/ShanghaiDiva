import * as THREE from 'three';
import { GROUND_Y, JR_RESIDENCE, registerCollider } from './config.js';

function createJRPlaqueTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c0d12';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#e6c57a';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = '#fff5dc';
  ctx.font = 'italic bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('J&R PRIVATE ESTATE', 256, 60);

  ctx.fillStyle = '#d4bc8c';
  ctx.font = '600 18px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('A WORLD OF OUR OWN · JACKY & RICKY', 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGeminiLabelTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(18, 16, 20, 0.78)';
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 48, 24);
  ctx.fill();
  ctx.strokeStyle = '#e6c57a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff5dc';
  ctx.font = 'bold 24px "PingFang SC", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🐾 Gemini', 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Faithful 3D model of Jacky & Ricky's golden-tan & cream-chest pup Gemini!
function buildGeminiDog() {
  const dog = new THREE.Group();
  dog.name = 'GeminiDog';

  const coatGoldMat = new THREE.MeshStandardMaterial({ color: 0xd9a667, roughness: 0.76 });
  const coatCreamMat = new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.8 });
  const earDarkMat = new THREE.MeshStandardMaterial({ color: 0x9c6e3b, roughness: 0.82 });
  const earPinkMat = new THREE.MeshStandardMaterial({ color: 0xd99b93, roughness: 0.75 });
  const muzzleDarkMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.7 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x111012, roughness: 0.22, metalness: 0.15 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 0.12, metalness: 0.35 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0x6b1426, roughness: 0.55 });
  const tagGoldMat = new THREE.MeshStandardMaterial({ color: 0xe6c57a, emissive: 0x704e10, emissiveIntensity: 0.35, metalness: 0.9, roughness: 0.2 });

  // Torso (warm golden-tan back + soft creamy chest & belly)
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.48, 8, 14), coatGoldMat);
  body.rotation.x = Math.PI * 0.5;
  body.position.set(0, 0.44, 0);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.205, 14, 12), coatCreamMat);
  chest.scale.set(0.95, 1.05, 1.02);
  chest.position.set(0, 0.43, 0.23);
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.36, 6, 10), coatCreamMat);
  belly.rotation.x = Math.PI * 0.5;
  belly.position.set(0, 0.36, -0.02);
  dog.add(body, chest, belly);

  // Burgundy luxury collar + gold medallion tag
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.028, 8, 18), collarMat);
  collar.rotation.x = Math.PI * 0.42;
  collar.position.set(0, 0.56, 0.29);
  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 12), tagGoldMat);
  tag.rotation.x = Math.PI * 0.5;
  tag.position.set(0, 0.48, 0.41);
  dog.add(collar, tag);

  // Sculpted Head Group (turns & tilts adorably!)
  const headGrp = new THREE.Group();
  headGrp.position.set(0, 0.64, 0.34);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14), coatGoldMat);
  skull.scale.set(1.02, 0.96, 1.05);
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), coatCreamMat);
  cheekL.position.set(-0.085, -0.035, 0.055);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.085;
  // Tapered Snout + Dark Charcoal Chin + Glossy Black Nose
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.095, 0.17, 12), coatCreamMat);
  snout.rotation.x = Math.PI * 0.5;
  snout.position.set(0, -0.035, 0.16);
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), muzzleDarkMat);
  chin.scale.set(1.1, 0.72, 1.05);
  chin.position.set(0, -0.068, 0.21);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), noseMat);
  nose.scale.set(1.18, 0.88, 0.9);
  nose.position.set(0, -0.016, 0.25);

  // Soulful Round Dark Eyes + Tiny White Catchlights
  const eyeGeo = new THREE.SphereGeometry(0.024, 10, 8);
  const glintGeo = new THREE.SphereGeometry(0.007, 6, 6);
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const sx of [-0.072, 0.072]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(sx, 0.032, 0.132);
    const glint = new THREE.Mesh(glintGeo, glintMat);
    glint.position.set(sx * 0.95, 0.04, 0.153);
    headGrp.add(eye, glint);
  }

  // Crisp Upright Pointed Fox-Like Ears (tan outer + soft pink inner!)
  for (const sx of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.set(sx * 0.095, 0.145, -0.01);
    ear.rotation.z = -sx * 0.18;
    ear.rotation.x = 0.1;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.165, 6), earDarkMat);
    outer.scale.set(0.95, 1, 0.55);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.115, 5), earPinkMat);
    inner.scale.set(0.9, 1, 0.4);
    inner.position.set(0, -0.01, 0.018);
    ear.add(outer, inner);
    headGrp.add(ear);
  }
  headGrp.add(skull, cheekL, cheekR, snout, chin, nose);
  dog.add(headGrp);

  // 4 Articulated Legs with Cream Paws
  const legPivots = [];
  const legSpecs = [
    [-0.125, 0.34, 0.22],
    [0.125, 0.34, 0.22],
    [-0.13, 0.34, -0.22],
    [0.13, 0.34, -0.22]
  ];
  legSpecs.forEach(([lx, ly, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, ly, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.28, 8), coatGoldMat);
    upper.position.y = -0.14;
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 6), coatCreamMat);
    paw.scale.set(0.95, 0.65, 1.25);
    paw.position.set(0, -0.31, 0.02);
    pivot.add(upper, paw);
    dog.add(pivot);
    legPivots.push(pivot);
  });

  // Fluffy Curled-Up Wagging Tail!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.52, -0.32);
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.042, 8, 14, Math.PI * 1.15), coatGoldMat);
  tail.rotation.y = Math.PI * 0.5;
  tail.position.set(0, 0.09, -0.06);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), coatCreamMat);
  tailTip.position.set(0, 0.19, -0.02);
  tailPivot.add(tail, tailTip);
  dog.add(tailPivot);

  // Floating Cute Nametag Sprite ("🐾 Gemini")
  const labelSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: createGeminiLabelTexture(), transparent: true, depthTest: false })
  );
  labelSprite.scale.set(1.15, 0.29, 1);
  labelSprite.position.set(0, 1.12, 0.12);
  dog.add(labelSprite);

  return { group: dog, headGrp, legPivots, tailPivot };
}

function createRoofJRCrestTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 640);

  const cx = 512;
  const cy = 320;
  const rx = 470;
  const ry = 280;

  const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, rx);
  bg.addColorStop(0, '#271a38');
  bg.addColorStop(0.6, '#171322');
  bg.addColorStop(1, '#0f0e16');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = '#ffd980';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#ffe5a3';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 14, ry - 14, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(230, 195, 115, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 34, ry - 30, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const isMajor = i % 9 === 0;
    const rIn = isMajor ? 0.84 : 0.89;
    const rOut = 0.93;
    ctx.strokeStyle = isMajor ? '#ffe7ad' : 'rgba(230, 195, 115, 0.45)';
    ctx.lineWidth = isMajor ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rx * rIn, cy + Math.sin(a) * ry * rIn);
    ctx.lineTo(cx + Math.cos(a) * rx * rOut, cy + Math.sin(a) * ry * rOut);
    ctx.stroke();
  }

  ctx.shadowColor = '#ffcf6b';
  ctx.shadowBlur = 28;
  const goldGrad = ctx.createLinearGradient(cx - 240, cy - 120, cx + 240, cy + 100);
  goldGrad.addColorStop(0, '#fff7dc');
  goldGrad.addColorStop(0.45, '#f5d27a');
  goldGrad.addColorStop(1, '#fff1c2');
  ctx.fillStyle = goldGrad;
  ctx.font = 'italic bold 250px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('J & R', cx, cy - 18);

  ctx.shadowBlur = 10;
  ctx.fillStyle = '#e8cfa0';
  ctx.font = '600 26px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('J & R   P R I V A T E   E S T A T E   ·   A   W O R L D   O F   O U R   O W N', cx, cy + 150);
  ctx.restore();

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
      ctx.fillStyle = tones[Math.abs(row * 5 + col * 3) % tones.length];
      ctx.fillRect(col * 128 + shift + 1, row * plankH + 1, 126, plankH - 2);
      ctx.fillStyle = 'rgba(55, 30, 14, 0.14)';
      ctx.fillRect(col * 128 + shift + 4, row * plankH + 8, 118, 2);
    }
    ctx.fillStyle = 'rgba(42, 24, 12, 0.45)';
    ctx.fillRect(0, row * plankH, 256, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMirrorPoolTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#16354d');
  grad.addColorStop(0.45, '#1d4d6b');
  grad.addColorStop(1, '#122b40');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 95; i++) {
    const x = 18 + (i % 19) * 12;
    const y = 10 + Math.floor(i / 19) * 44 + (i % 3) * 8;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 224, 152, 0.34)' : 'rgba(130, 215, 245, 0.22)';
    ctx.fillRect(x, y, 6, 16);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDanceFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const cols = ['#ff3b9a', '#38e8ff', '#a855f7', '#ffd166', '#ff6b52', '#2ee59d'];
  const sq = 32;
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 8; col++) {
      ctx.fillStyle = cols[(r * 3 + col * 5) % cols.length];
      ctx.fillRect(col * sq + 2, r * sq + 2, sq - 4, sq - 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


function createBerlinGraffitiTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b1a20';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#ff1744';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(16, 98);
  ctx.bezierCurveTo(64, 18, 128, 114, 196, 30);
  ctx.stroke();
  ctx.fillStyle = '#ffe5a3';
  ctx.font = 'bold 30px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('THE UNDERGROUND', 16, 76);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


function createWaterfallTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(225, 250, 255, 0.85)');
  grad.addColorStop(0.5, 'rgba(130, 224, 245, 0.58)');
  grad.addColorStop(1, 'rgba(210, 248, 255, 0.88)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 160; i++) {
    const x = (i * 17) % 128;
    const y = (i * 37) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.75)' : 'rgba(180,242,255,0.45)';
    ctx.fillRect(x, y, 2, 16 + (i % 12));
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOrganicRoundedShape(w, d, cornerR) {
  const hw = w * 0.5;
  const hd = d * 0.5;
  const r = Math.min(cornerR, hw * 0.9, hd * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function tagRoom(obj, roomInfo) {
  obj.userData.jrRoom = roomInfo;
  obj.traverse((child) => {
    child.userData.jrRoom = roomInfo;
  });
  return obj;
}

/**
 * Jacky & Ricky's "J&R PRIVATE ESTATE" — Main 7-Level Futuristic Organic Luxury Mansion
 * Supports: Exploded View, Per-Floor Cutaway/Hide, Exterior Shell Toggle, Click-to-Inspect Rooms,
 * Interactive Secret Speakeasy Bookcase, Raiseable Disco Ball, Animated Waterfall & Rain, & 6 Living Modes!
 */
export function buildJRResidenceBlueprint(parentGroup, worldCx, worldCz, lx, lz, faceYaw = Math.PI) {
  const vg = new THREE.Group();
  vg.name = 'JRPrivateEstateMansion';
  vg.position.set(lx, 0, lz);
  vg.rotation.y = faceYaw;

  const levels = JR_RESIDENCE.levels;

  // 7 Explodable & Individually Hideable Floor Containers + Exterior Shell Tracking
  const floorGroups = levels.map((lvl, idx) => {
    const g = new THREE.Group();
    g.name = `JRFloor_${lvl.id}`;
    g.userData.floorIdx = idx;
    g.userData.floorId = lvl.id;
    vg.add(g);
    return g;
  });
  const exteriorShellMeshes = [];
  const facadeLedMats = [];
  const clubLaserMeshes = [];
  const interactiveMeshes = [];

  const registerRoomTrigger = (parent, w, h, d, x, y, z, roomInfo) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, depthWrite: false })
    );
    box.position.set(x, y, z);
    tagRoom(box, roomInfo);
    parent.add(box);
    interactiveMeshes.push(box);
    return box;
  };

  // Signature Futuristic Organic Luxury Materials
  const travertineMat = new THREE.MeshStandardMaterial({
    color: 0xe3ddd2,
    emissive: 0x262018,
    emissiveIntensity: 0.14,
    roughness: 0.42,
    metalness: 0.08,
    side: THREE.DoubleSide
  });
  const pureWhiteCeilMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xf4eee4,
    emissiveIntensity: 0.24,
    roughness: 0.46,
    side: THREE.DoubleSide
  });
  const warmGlowCeilMat = new THREE.MeshStandardMaterial({
    color: 0xfff0d4,
    emissive: 0xffc670,
    emissiveIntensity: 0.62,
    roughness: 0.35,
    side: THREE.DoubleSide
  });
  const warmRibbonLedMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });
  facadeLedMats.push(warmRibbonLedMat);

  const darkFrameMat = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.34, metalness: 0.74 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x23252c, roughness: 0.86, side: THREE.DoubleSide });
  const hardwoodMat = new THREE.MeshStandardMaterial({ map: createSolidHardwoodTexture(), roughness: 0.36, metalness: 0.06 });
  const warmMarbleMat = new THREE.MeshStandardMaterial({ color: 0xebe4d8, roughness: 0.3, metalness: 0.1 });
  const obsidianMarbleMat = new THREE.MeshStandardMaterial({ color: 0x16171e, roughness: 0.2, metalness: 0.4 });
  const burgundyVelvetMat = new THREE.MeshStandardMaterial({ color: 0x691828, roughness: 0.82 });
  const rivieraBlueMat = new THREE.MeshStandardMaterial({ color: 0x4b87a8, roughness: 0.75 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x6f492e, roughness: 0.65 });
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0x9e6338, roughness: 0.62 });
  const sofaCreamMat = new THREE.MeshStandardMaterial({ color: 0xf2ece2, roughness: 0.78 });
  const oliveBlanketMat = new THREE.MeshStandardMaterial({ color: 0x4c6648, roughness: 0.85 });
  const feltGreenMat = new THREE.MeshStandardMaterial({ color: 0x1c5c34, roughness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6c57a,
    emissive: 0x8c641c,
    emissiveIntensity: 0.44,
    roughness: 0.24,
    metalness: 0.88
  });
  const clearGlassMat = new THREE.MeshStandardMaterial({
    color: 0xd0e8f5,
    roughness: 0.06,
    metalness: 0.25,
    transparent: true,
    opacity: 0.19,
    side: THREE.DoubleSide
  });
  const purpleUfoMat = new THREE.MeshStandardMaterial({
    color: 0x451a75,
    emissive: 0xa04dff,
    emissiveIntensity: 1.55,
    roughness: 0.2,
    side: THREE.DoubleSide
  });
  const purpleRingMat = new THREE.MeshBasicMaterial({ color: 0xdfb3ff });
  const mirrorPoolTex = createMirrorPoolTexture();
  const mirrorPoolMat = new THREE.MeshStandardMaterial({
    map: mirrorPoolTex,
    emissiveMap: mirrorPoolTex,
    emissive: new THREE.Color(0x6ec2e0),
    emissiveIntensity: 0.55,
    roughness: 0.08,
    metalness: 0.48
  });
  const waterfallTex = createWaterfallTexture();
  const waterfallMat = new THREE.MeshBasicMaterial({
    map: waterfallTex,
    transparent: true,
    opacity: 0.76,
    side: THREE.DoubleSide
  });
  const leafDeepMat = new THREE.MeshStandardMaterial({ color: 0x1a4624, emissive: 0x0b2010, emissiveIntensity: 0.28, roughness: 0.84 });
  const leafDarkMat = new THREE.MeshStandardMaterial({ color: 0x245b2e, emissive: 0x102a14, emissiveIntensity: 0.34, roughness: 0.8 });
  const leafWarmMat = new THREE.MeshStandardMaterial({ color: 0x3b7436, emissive: 0x1e3814, emissiveIntensity: 0.42, roughness: 0.76 });
  const leafSunMat = new THREE.MeshStandardMaterial({ color: 0x528a40, emissive: 0x2c4218, emissiveIntensity: 0.45, roughness: 0.74 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3e2e23, roughness: 0.92 });
  const uplightHaloMat = new THREE.MeshBasicMaterial({
    color: 0xffd584,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  function addOrganicTierSlab(target, w, d, cornerR, y, cxOff = 0, czOff = 0, thick = 0.62, hasRail = true, mat = travertineMat) {
    const shape = createOrganicRoundedShape(w, d, cornerR);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.14, bevelSegments: 3, curveSegments: 18 });
    geo.rotateX(Math.PI * 0.5);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cxOff, y, czOff);
    target.add(mesh);

    const pts2d = shape.getPoints(48);
    const pts3d = pts2d.map((p) => new THREE.Vector3(cxOff + p.x, y - thick * 0.45, czOff + p.y));
    const rimCurve = new THREE.CatmullRomCurve3(pts3d, true);
    const ledRim = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 72, 0.075, 5, true), warmRibbonLedMat);
    target.add(ledRim);

    if (hasRail) {
      const railPts = pts2d.map((p) => new THREE.Vector3(cxOff + p.x * 0.97, y + 0.1, czOff + p.y * 0.97));
      const rPos = [];
      const rIdx = [];
      for (let i = 0; i < railPts.length; i++) {
        const p = railPts[i];
        rPos.push(p.x, p.y, p.z, p.x, p.y + 1.05, p.z);
        if (i < railPts.length - 1) {
          const b = i * 2;
          rIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
      rGeo.setIndex(rIdx);
      rGeo.computeVertexNormals();
      const railMesh = new THREE.Mesh(rGeo, clearGlassMat);
      target.add(railMesh);
      exteriorShellMeshes.push(railMesh);
    }
  }

  function addCurvedGlassEnvelope(target, w, d, cornerR, yBot, yTop, cxOff = 0, czOff = 0, mullionCount = 26, openDoorCenter = false) {
    const envGrp = new THREE.Group();
    const shape = createOrganicRoundedShape(w, d, cornerR);
    const pts2d = shape.getPoints(48);
    const h = yTop - yBot;
    const gPos = [];
    const gIdx = [];
    for (let i = 0; i < pts2d.length; i++) {
      const p = pts2d[i];
      const wx = cxOff + p.x;
      const wz = czOff + p.y;
      gPos.push(wx, yBot, wz, wx, yTop, wz);
      if (i < pts2d.length - 1) {
        const nextX = cxOff + pts2d[i + 1].x;
        const nextZ = czOff + pts2d[i + 1].y;
        const isFrontDoor = openDoorCenter && wz > d * 0.42 && nextZ > d * 0.42 && Math.abs((wx + nextX) * 0.5) < 3.6;
        const isBackGardenDoor = openDoorCenter && wz < -d * 0.42 && nextZ < -d * 0.42 && Math.abs((wx + nextX) * 0.5) < 3.4;
        if (!isFrontDoor && !isBackGardenDoor) {
          const b = i * 2;
          gIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
    }
    const gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPos, 3));
    gGeo.setIndex(gIdx);
    gGeo.computeVertexNormals();
    envGrp.add(new THREE.Mesh(gGeo, clearGlassMat));

    const step = Math.max(1, Math.floor(pts2d.length / mullionCount));
    for (let i = 0; i < pts2d.length; i += step) {
      const p = pts2d[i];
      const wx = cxOff + p.x;
      const wz = czOff + p.y;
      if (openDoorCenter && Math.abs(wz) > d * 0.42 && Math.abs(wx) < 3.4) continue;
      const mull = new THREE.Mesh(new THREE.BoxGeometry(0.12, h, 0.16), darkFrameMat);
      mull.position.set(wx, yBot + h * 0.5, wz);
      envGrp.add(mull);
    }
    target.add(envGrp);
    exteriorShellMeshes.push(envGrp);
  }

  function addTree(target, x, y, z, h, r, warm = false) {
    const tg = new THREE.Group();
    tg.position.set(x, y, z);
    const mainH = h * 0.56;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.085, r * 0.16, mainH, 8), trunkMat);
    tr.position.y = mainH * 0.5;
    tr.rotation.z = warm ? 0.045 : -0.04;
    tg.add(tr);

    const leafPalette = warm ? [leafWarmMat, leafSunMat, leafDarkMat] : [leafDeepMat, leafDarkMat, leafWarmMat];
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + (warm ? 0.45 : 0.12);
      const bLen = h * (0.28 + (b % 2) * 0.08);
      const tilt = 0.42 + (b % 2) * 0.14;
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.035, r * 0.075, bLen, 6), trunkMat);
      const startY = mainH * (0.72 + (b % 2) * 0.14);
      const tipX = Math.cos(ang) * Math.sin(tilt) * bLen;
      const tipZ = Math.sin(ang) * Math.sin(tilt) * bLen;
      const tipY = startY + Math.cos(tilt) * bLen;
      limb.position.set(tipX * 0.5, (startY + tipY) * 0.5, tipZ * 0.5);
      limb.rotation.set(Math.sin(ang) * tilt, 0, -Math.cos(ang) * tilt);
      tg.add(limb);

      const cloudR = r * (0.56 + (b % 2) * 0.14);
      const cloud = new THREE.Mesh(new THREE.IcosahedronGeometry(cloudR, 1), leafPalette[b % leafPalette.length]);
      cloud.scale.set(1.38, 0.54, 1.24);
      cloud.position.set(tipX * 1.08, tipY + cloudR * 0.18, tipZ * 1.08);
      cloud.rotation.set((b - 1.5) * 0.08, ang, 0);
      tg.add(cloud);
    }

    for (let t = 0; t < 2; t++) {
      const capR = r * (t === 0 ? 0.72 : 0.5);
      const cap = new THREE.Mesh(new THREE.IcosahedronGeometry(capR, 1), leafPalette[(t + 1) % leafPalette.length]);
      cap.scale.set(1.35, 0.52, 1.25);
      cap.position.set(t === 0 ? 0 : r * 0.24, h * (t === 0 ? 0.84 : 0.94), t === 0 ? 0 : -r * 0.18);
      tg.add(cap);
    }

    const basePlanter = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.42, r * 0.48, 0.24, 14), leafDeepMat);
    basePlanter.position.y = 0.12;
    const uplight = new THREE.Mesh(new THREE.CircleGeometry(r * 0.55, 14), uplightHaloMat);
    uplight.rotation.x = -Math.PI * 0.5;
    uplight.position.y = 0.26;
    tg.add(basePlanter, uplight);
    target.add(tg);
  }

  function addKingBed(target, x, y, z, accentMat = oliveBlanketMat, frameMat = teakMat) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.5, 3.2), frameMat);
    frame.position.set(x, y + 0.25, z);
    const mat = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.34, 3.0), sofaCreamMat);
    mat.position.set(x, y + 0.6, z);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.14, 1.4), accentMat);
    bl.position.set(x, y + 0.8, z + 0.7);
    const hb = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.45, 0.22), frameMat);
    hb.position.set(x, y + 0.9, z - 1.6);
    target.add(frame, mat, bl, hb);
  }

  // =========================================================================
  // 0. THE POOL CLUB (FRONT INFINITY POOL, SUNKEN BAR, FLOATING FIRE-BOWL & ORGANIC PIER!)
  // =========================================================================
  const hD = 9.2;
  const patioDeck = new THREE.Mesh(new THREE.BoxGeometry(35.0, 0.16, 15.5), new THREE.MeshStandardMaterial({ color: 0x767470, roughness: 0.72 }));
  patioDeck.position.set(0, 0.1, hD + 6.5);
  vg.add(patioDeck);

  const poolRim = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.24, 8.2), travertineMat);
  poolRim.position.set(2.4, 0.15, hD + 8.4);
  const poolWater = new THREE.Mesh(new THREE.PlaneGeometry(19.8, 7.6), mirrorPoolMat);
  poolWater.rotation.x = -Math.PI * 0.5;
  poolWater.position.set(2.4, 0.29, hD + 8.4);
  vg.add(poolRim, poolWater);

  // Sunken Poolside Swim-Up Bar + Bar Stools
  const swimBar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.85, 1.15), obsidianMarbleMat);
  swimBar.position.set(-4.6, 0.55, hD + 8.4);
  const swimBarTop = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.1, 1.25), goldMat);
  swimBarTop.position.set(-4.6, 1.0, hD + 8.4);
  vg.add(swimBar, swimBarTop);

  // Floating Sculptural Concrete Fire-Bowl with Animated Flame
  const bowlGrp = new THREE.Group();
  bowlGrp.position.set(9.2, 0.62, hD + 7.2);
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(1.65, 22, 12, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48),
    new THREE.MeshStandardMaterial({ color: 0x52514e, roughness: 0.72, side: THREE.DoubleSide })
  );
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.15, 8), new THREE.MeshBasicMaterial({ color: 0xffc03d }));
  flame.position.y = 0.55;
  const flameHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0xff8c24, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  flameHalo.position.y = 0.58;
  bowlGrp.add(bowl, flame, flameHalo);
  vg.add(bowlGrp);

  registerRoomTrigger(vg, 22, 2.2, 9.5, 2.4, 1.1, hD + 8.4, {
    name: 'The Pool Club · 无边际镜面泳池',
    floor: 'OUTDOOR · 庄园前庭',
    area: '260 m²',
    desc: '暗夜镜面无边际泳池、下沉式池畔酒吧、漂浮雕塑火盆与日光浴露台，与一楼迎宾大厅玻璃幕墙无缝相连。'
  });

  for (let i = 0; i < 2; i++) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 2.35), sofaCreamMat);
    ch.position.set(-8.2 + i * 2.1, 0.36, hD + 7.2);
    ch.rotation.y = 0.25;
    vg.add(ch);
  }
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 0.54), warmMarbleMat);
    step.position.set(0, 0.22 + s * 0.22, hD + 2.2 - s * 0.45);
    vg.add(step);
  }

  // Signature Organic Left Tree-Trunk Pier, Parabolic Arch & Swooping Poolside Ramp
  const pierGrp = new THREE.Group();
  const treePier = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.65, 10.6, 20), travertineMat);
  treePier.scale.set(1.25, 1, 0.85);
  treePier.position.set(-10.2, 6.2, hD - 0.8);
  const pierFlare = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 2.5, 3.2, 22), travertineMat);
  pierFlare.scale.set(1.15, 1, 0.72);
  pierFlare.position.set(-10.2, 12.6, hD - 0.5);
  pierGrp.add(treePier, pierFlare);

  const swoopPts = [
    new THREE.Vector3(-16.5, 5.9, hD - 2.0),
    new THREE.Vector3(-13.2, 6.1, hD + 0.6),
    new THREE.Vector3(-8.8, 5.4, hD + 1.4),
    new THREE.Vector3(-5.6, 2.8, hD + 2.2),
    new THREE.Vector3(-3.4, 0.35, hD + 3.4)
  ];
  const swoopCurve = new THREE.CatmullRomCurve3(swoopPts);
  const swoopArch = new THREE.Mesh(new THREE.TubeGeometry(swoopCurve, 48, 0.46, 8, false), travertineMat);
  swoopArch.scale.set(1, 0.72, 1);
  const swoopLed = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(swoopPts.map((p) => new THREE.Vector3(p.x, p.y - 0.14, p.z + 0.2))), 48, 0.075, 5, false),
    warmRibbonLedMat
  );
  const leftDiagCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-16.0, 6.0, hD - 1.5),
    new THREE.Vector3(-13.2, 11.2, hD - 0.2),
    new THREE.Vector3(-9.6, 15.6, hD + 0.4)
  ]);
  const leftDiagArch = new THREE.Mesh(new THREE.TubeGeometry(leftDiagCurve, 32, 0.65, 8, false), travertineMat);
  const leftDiagLed = new THREE.Mesh(new THREE.TubeGeometry(leftDiagCurve, 32, 0.08, 5, false), warmRibbonLedMat);
  leftDiagLed.position.set(0, -0.25, 0.35);
  pierGrp.add(swoopArch, swoopLed, leftDiagArch, leftDiagLed);
  vg.add(pierGrp);
  exteriorShellMeshes.push(pierGrp);

  // =========================================================================
  // LEVEL B1 (-5.20m): THE UNDERGROUND — 柏林地下电子音乐夜店 + 旋转书架秘密 Speakeasy + 暗室!
  // =========================================================================
  let secretBookcasePivot = null;
  {
    const g = floorGroups[0];
    const y = levels[0].y;
    const b1H = 5.4;
    const b1Floor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.25, 18), concreteMat);
    b1Floor.position.set(0, y - 0.12, 0);
    const b1Ceil = new THREE.Mesh(new THREE.BoxGeometry(28, 0.25, 18), concreteMat);
    b1Ceil.position.set(0, y + b1H, 0);
    const b1Walls = new THREE.Group();
    const b1Back = new THREE.Mesh(new THREE.BoxGeometry(28, b1H, 0.4), concreteMat);
    b1Back.position.set(0, y + b1H * 0.5, -9);
    const b1Front = b1Back.clone();
    b1Front.position.z = 9;
    const b1Left = new THREE.Mesh(new THREE.BoxGeometry(0.4, b1H, 18), concreteMat);
    b1Left.position.set(-14, y + b1H * 0.5, 0);
    const b1Right = b1Left.clone();
    b1Right.position.x = 14;
    b1Walls.add(b1Back, b1Front, b1Left, b1Right);
    exteriorShellMeshes.push(b1Walls);
    g.add(b1Floor, b1Ceil, b1Walls);

    // Berlin Graffiti, Pro DJ Booth, Surround Speaker Stacks & Central Dance Floor
    const graf = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 3.6), new THREE.MeshBasicMaterial({ map: createBerlinGraffitiTexture() }));
    graf.rotation.y = Math.PI * 0.5;
    graf.position.set(-13.7, y + 2.5, 2.0);
    const djStage = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.1, 2.0), obsidianMarbleMat);
    djStage.position.set(-0.5, y + 0.55, -6.5);
    const djLed = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.35), new THREE.MeshBasicMaterial({ color: 0xff1744 }));
    djLed.position.set(-0.5, y + 0.85, -5.48);
    // Surround Sound Speaker Stacks (4 corners of dance floor)
    for (const [sx, sz] of [[-5.6, -5.8], [4.6, -5.8], [-5.6, 5.2], [4.6, 5.2]]) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 1.0), darkFrameMat);
      spk.position.set(sx, y + 1.4, sz);
      g.add(spk);
    }

    // Main Industrial Bar + Rotating Secret Bookcase -> Hidden Speakeasy Bar!
    const barBack = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 0.45), new THREE.MeshBasicMaterial({ color: 0x8b1e4d }));
    barBack.position.set(-9.4, y + 1.8, -5.8);
    const barDesk = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.15, 1.2), obsidianMarbleMat);
    barDesk.position.set(-9.4, y + 0.58, -3.2);

    // Easter Egg: Secret Rotating Bookcase hiding the amber-lit Speakeasy Bar!
    secretBookcasePivot = new THREE.Group();
    secretBookcasePivot.position.set(-10.8, y, 4.4);
    const bookcase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.45), teakMat);
    bookcase.position.set(1.3, 1.6, 0);
    const bookGold = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.5), goldMat);
    bookGold.position.set(1.3, 1.6, 0.04);
    secretBookcasePivot.add(bookcase, bookGold);
    const speakeasyGlow = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 2.6), new THREE.MeshStandardMaterial({ color: 0x3b1a14, emissive: 0x8c4212, emissiveIntensity: 0.65 }));
    speakeasyGlow.position.set(-9.6, y + 1.4, 6.4);
    g.add(secretBookcasePivot, speakeasyGlow);

    // Crimson Dark Room Portal + VIP Lounge
    const drPortal = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.0, 2.6), new THREE.MeshBasicMaterial({ color: 0xff1438 }));
    drPortal.position.set(8.6, y + 1.5, 4.5);
    const vipSofa = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.78, 1.4), burgundyVelvetMat);
    vipSofa.position.set(9.8, y + 0.4, -3.5);
    g.add(graf, djStage, djLed, barBack, barDesk, drPortal, vipSofa);

    // Sweeping Red & Violet Berlin Techno Lasers
    const beamGeo = new THREE.ConeGeometry(1.3, 5.4, 10, 1, true);
    for (let b = 0; b < 8; b++) {
      const bm = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({
          color: b % 2 === 0 ? 0xff1744 : 0xa855f7,
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      bm.position.set(-4.6 + b * 1.35, y + 2.7, 0.4);
      bm.rotation.z = (b - 3.5) * 0.22;
      bm.userData.baseRotZ = bm.rotation.z;
      g.add(bm);
      clubLaserMeshes.push(bm);
    }

    registerRoomTrigger(g, 11, 4.2, 10, -0.5, y + 2.1, 0, {
      name: 'B1 · THE UNDERGROUND 柏林地下舞池',
      floor: 'B1 · 地下一层',
      area: '320 m²',
      desc: '柏林 Techno/House 风格私人地下俱乐部：粗犷清水混凝土、专业 DJ 台、红紫交错沉浸激光矩阵与环绕音响系统。'
    });
    registerRoomTrigger(g, 5.5, 3.6, 5.5, -9.6, y + 1.8, 5.8, {
      name: '彩蛋 · 旋转书架秘密 Speakeasy 酒吧',
      floor: 'B1 · 地下一层',
      area: '55 m²',
      desc: '隐藏在旋转书架背后的复古威士忌 Speakeasy 私密酒吧，可在庄园控制台一键旋转开启书架暗门。'
    });
    registerRoomTrigger(g, 5.0, 3.6, 5.0, 9.6, y + 1.8, 4.5, {
      name: 'B1 · Dark Room & 私人休息室',
      floor: 'B1 · 地下一层',
      area: '85 m²',
      desc: '全隔音绯红氛围暗室与酒红色丝绒 VIP 休息厅，独立宾客动线与住宅层完全声学隔离。'
    });
  }

  // =========================================================================
  // LEVEL 1F (+1.15m): THE GRAND ARRIVAL — 双层挑高迎宾大厅、雕塑旋转楼梯、SPA桑拿、冷水池、Gemini休息室!
  // =========================================================================
  {
    const g = floorGroups[1];
    const y = levels[1].y;
    addOrganicTierSlab(g, 33.2, 18.8, 7.2, y - 0.1, 0, 0, 0.95, false, travertineMat);
    const f1Wood = new THREE.Mesh(new THREE.BoxGeometry(27.0, 0.16, 15.2), hardwoodMat);
    f1Wood.position.set(0, y - 0.06, 0);
    const f1Ceil = new THREE.Mesh(new THREE.PlaneGeometry(26.5, 14.8), pureWhiteCeilMat);
    f1Ceil.rotation.x = Math.PI * 0.5;
    f1Ceil.position.set(0, levels[2].y - 0.15, 0);
    g.add(f1Wood, f1Ceil);

    // Grand Arrival Center Modern Art Sculpture on Marble Plinth!
    const artPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.9, 18), warmMarbleMat);
    artPlinth.position.set(0.4, y + 0.45, 5.4);
    const artSculpt = new THREE.Mesh(new THREE.TorusKnotGeometry(0.82, 0.2, 64, 12), goldMat);
    artSculpt.position.set(0.4, y + 1.95, 5.4);
    g.add(artPlinth, artSculpt);

    // Living Lounge, Open Kitchen, Coffee Bar, Private Gym + Cedar Sauna SPA + Cold Plunge + Gemini Pet Lounge!
    const sL = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.78, 1.3), sofaCreamMat);
    sL.position.set(-8.5, y + 0.4, 2.0);
    const kIsland = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.98, 4.8), warmMarbleMat);
    kIsland.position.set(8.6, y + 0.49, -1.8);
    // Cedar SPA Sauna Cabin & Cold Plunge Pool (Left-Rear Wing)
    const saunaBox = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.2, 3.4), cedarMat);
    saunaBox.position.set(-10.2, y + 1.6, -4.4);
    const coldPlunge = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 2.4), mirrorPoolMat);
    coldPlunge.position.set(-5.8, y + 0.28, -4.6);
    // Gemini's Luxury Indoor Pet Lounge (Right-Front Wing)
    const gemBed = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.35, 16), burgundyVelvetMat);
    gemBed.position.set(10.8, y + 0.18, 3.6);
    const gemArch = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.1, 8, 24, Math.PI), goldMat);
    gemArch.position.set(10.8, y + 0.35, 3.6);
    g.add(sL, kIsland, saunaBox, coldPlunge, gemBed, gemArch);

    // Curved Panoramic Glass Envelope (1F–3F continuous glass skin)
    addCurvedGlassEnvelope(g, 31.2, 17.6, 6.8, levels[1].y, levels[3].y + 4.8, 0, 0, 28, true);

    // White Sculptural Spiral Staircase winding up from 1F through 3F!
    for (let st = 0; st < 20; st++) {
      const a = st * 0.35;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 0.54), travertineMat);
      tread.position.set(-2.8 + Math.cos(a) * 1.45, y + 0.55 + st * 0.52, -1.2 + Math.sin(a) * 1.45);
      tread.rotation.y = -a;
      g.add(tread);
    }

    registerRoomTrigger(g, 10, 4.0, 8, 0.4, y + 2.0, 4.0, {
      name: '1F · THE GRAND ARRIVAL 迎宾大厅 & 旋转楼梯',
      floor: '1F · 首层',
      area: '185 m²',
      desc: '双层挑高迎宾大厅、金色流线现代艺术主雕塑、全实木地板与雕塑白色旋转楼梯，落地玻璃直通无边际泳池与庄园花园。'
    });
    registerRoomTrigger(g, 8.5, 3.6, 5.5, -8.5, y + 1.8, -4.4, {
      name: '1F · 私人健身房、雪松桑拿 SPA & 冷水池',
      floor: '1F · 首层',
      area: '110 m²',
      desc: '安缦级私人疗愈区：红雪松干蒸桑拿房、冰感冷水池与私密健身空间。'
    });
    registerRoomTrigger(g, 6.0, 3.6, 6.0, 10.2, y + 1.8, 2.2, {
      name: '1F · 开放式厨房、咖啡吧 & Gemini 专属休息室',
      floor: '1F · 首层',
      area: '125 m²',
      desc: '大理石中岛开放厨房、意式咖啡吧以及为爱犬 Gemini 打造的酒红丝绒金拱门专属休息区。'
    });
  }

  // =========================================================================
  // LEVEL 2F (+6.05m): THE SOCIAL CLUB — 16人正式餐厅、恒温酒窖、私人影院、台球黑胶室!
  // =========================================================================
  {
    const g = floorGroups[2];
    const y = levels[2].y;
    // Right & Left Curved Mezzanine Wings preserving the soaring center glass rainforest atrium!
    addOrganicTierSlab(g, 12.2, 16.4, 5.8, y, 10.6, 0.2, 0.65, true, travertineMat);
    addOrganicTierSlab(g, 11.6, 15.8, 5.5, y, -10.8, 0.2, 0.65, true, travertineMat);

    // 16-Seat Grand Formal Dining Table + Wine Cellar (Right Wing)
    const diningTable = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 7.6), obsidianMarbleMat);
    diningTable.position.set(10.6, y + 0.86, 0.4);
    const wineRack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.2, 5.2), new THREE.MeshStandardMaterial({ color: 0x3b121c, emissive: 0x701e2e, emissiveIntensity: 0.45 }));
    wineRack.position.set(14.6, y + 1.6, -1.2);
    // Billiards Table + Vinyl Listening Salon & Private Cinema Screen (Left Wing)
    const poolTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.84, 1.5), feltGreenMat);
    poolTable.position.set(-10.2, y + 0.45, 2.2);
    const cinemaScreen = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.6), new THREE.MeshBasicMaterial({ color: 0x2a3b66 }));
    cinemaScreen.position.set(-10.8, y + 2.0, -5.8);
    const cinemaSofa = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.78, 1.4), burgundyVelvetMat);
    cinemaSofa.position.set(-10.8, y + 0.4, -2.2);
    g.add(diningTable, wineRack, poolTable, cinemaScreen, cinemaSofa);

    registerRoomTrigger(g, 9.0, 3.6, 11.0, 10.8, y + 1.8, 0.2, {
      name: '2F · THE SOCIAL CLUB 16人正式餐厅 & 恒温酒窖',
      floor: '2F · 二层',
      area: '145 m²',
      desc: '私人会员俱乐部级社交东翼：可容纳 16 人的黑曜大理石正式宴会餐桌、鸡尾酒吧与恒温葡萄酒收藏室。'
    });
    registerRoomTrigger(g, 9.0, 3.6, 11.0, -10.8, y + 1.8, 0.2, {
      name: '2F · 私人影院、台球厅 & 黑胶聆听室',
      floor: '2F · 二层',
      area: '140 m²',
      desc: '西翼娱乐社交厅：环绕声私人影院、定制台球桌、黑胶唱片收藏墙与隐藏式卡拉 OK 房。'
    });
  }

  // =========================================================================
  // LEVEL 3F (+10.95m): THE LOST FOREST — 室内热带雨林、动态瀑布、生态水池、悬空步道、隐藏阅读角 & 模拟降雨!
  // =========================================================================
  let rainParticles = null;
  {
    const g = floorGroups[3];
    const y = levels[3].y;
    const f3Walk = new THREE.Mesh(new THREE.BoxGeometry(26.0, 0.14, 14.0), new THREE.MeshStandardMaterial({ color: 0x22542b, roughness: 0.92 }));
    f3Walk.position.set(0, y - 0.06, -0.4);
    g.add(f3Walk);

    // Soaring Multi-Story Indoor Tropical Rainforest Trees rising through the 3-story glass cathedral!
    addTree(g, -2.0, levels[1].y, 2.4, 14.2, 3.2, false);
    addTree(g, 2.5, levels[1].y, 1.5, 13.0, 2.9, true);
    addTree(g, -5.5, levels[1].y, 1.2, 11.0, 2.4, true);
    addTree(g, 5.6, levels[1].y, 2.5, 10.2, 2.2, false);

    // Animated Indoor Waterfall cascading into Circulating Ecological Pool + Secret Reading Nook behind waterfall!
    const wfMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.4), waterfallMat);
    wfMesh.position.set(0.2, y + 2.6, -3.2);
    const ecoPond = new THREE.Mesh(new THREE.CircleGeometry(3.8, 24), mirrorPoolMat);
    ecoPond.rotation.x = -Math.PI * 0.5;
    ecoPond.position.set(0.2, y + 0.08, -1.6);
    // Suspended Timber Skywalk Bridge crossing over the ecological pool!
    const skyBridge = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.16, 1.6), teakMat);
    skyBridge.position.set(0.2, y + 0.42, 1.8);
    // Hidden Reading Nook tucked right behind the waterfall + Forest Tea Pavilion
    const secretChair = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.72, 1.4), sofaCreamMat);
    secretChair.position.set(0.2, y + 0.36, -5.2);
    const fSofa = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.52, 8, 20, Math.PI * 1.25), sofaCreamMat);
    fSofa.rotation.x = Math.PI * 0.5;
    fSofa.position.set(-9.2, y + 0.5, 1.5);
    const teaTable = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 0.55, 16), teakMat);
    teaTable.position.set(9.4, y + 0.28, 1.2);
    g.add(wfMesh, ecoPond, skyBridge, secretChair, fSofa, teaTable);

    // Starry Ceiling Golden Halo Rings inside the Forest Cathedral
    for (const r of [4.4, 2.5]) {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 6, 36), warmRibbonLedMat);
      halo.rotation.x = Math.PI * 0.5;
      halo.position.set(0.2, levels[3].y + 4.4, 1.2);
      g.add(halo);
    }

    // Toggleable Simulated Indoor Rainforest Rain Particle System!
    const rainCount = 260;
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 20;
      rainPos[i * 3 + 1] = y + Math.random() * 4.6;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    rainParticles = new THREE.Points(
      rainGeo,
      new THREE.PointsMaterial({ color: 0xbceeff, size: 0.14, transparent: true, opacity: 0.65 })
    );
    rainParticles.visible = false; // Enabled in Private Retreat mode or via Studio toggle!
    g.add(rainParticles);

    registerRoomTrigger(g, 18, 4.4, 11, 0, y + 2.2, 0.2, {
      name: '3F · THE LOST FOREST 室内热带雨林 & 生态瀑布',
      floor: '3F · 三层生态核心',
      area: '360 m²',
      desc: '整层热带生态森林，含室内瀑布、循环生态水池、悬空木栈道、树冠茶室、星空穹顶与可调节模拟降雨系统，瀑布后方隐藏秘密阅读空间。'
    });
  }

  // =========================================================================
  // LEVEL 4F (+15.85m): THE PRIVATE RETREAT — 3大主题豪华客卧 (Jungle / Midnight / Riviera) + 森林悬空走廊!
  // =========================================================================
  {
    const g = floorGroups[4];
    const y = levels[4].y;
    addOrganicTierSlab(g, 31.2, 17.6, 6.6, y, 0.6, 0.2, 0.92, true, travertineMat);
    addCurvedGlassEnvelope(g, 26.2, 14.8, 5.8, y, levels[5].y, 1.0, 0, 22, false);
    const ceil4 = new THREE.Mesh(new THREE.PlaneGeometry(23.0, 12.2), warmGlowCeilMat);
    ceil4.rotation.x = Math.PI * 0.5;
    ceil4.position.set(1.0, levels[5].y - 0.2, 0);
    g.add(ceil4);

    // 3 Distinct Themed Guest Suites!
    addKingBed(g, -9.2, y, -0.8, oliveBlanketMat, teakMat);         // 1. The Jungle Suite
    addKingBed(g, 0.6, y, -2.6, burgundyVelvetMat, obsidianMarbleMat); // 2. The Midnight Suite
    addKingBed(g, 9.6, y, -0.8, rivieraBlueMat, warmMarbleMat);     // 3. The Riviera Suite
    // Cantilevered Glass Overlook Corridor facing 3F Lost Forest + Creative Study Desk
    const glassBridge4 = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.12, 1.8), clearGlassMat);
    glassBridge4.position.set(0.6, y + 0.1, 4.2);
    g.add(glassBridge4);
    addTree(g, -12.2, y, 1.4, 4.4, 1.9, false);
    addTree(g, -9.8, y, 3.8, 3.8, 1.6, true);

    registerRoomTrigger(g, 7.5, 3.6, 7.5, -9.2, y + 1.8, -0.4, {
      name: '4F · The Jungle Suite (热带自然客卧)',
      floor: '4F · 四层私密休憩层',
      area: '72 m²',
      desc: '柚木与苔藓绿织物打造的热带度假套房，带独立浴室、衣帽间与绿植景观阳台。'
    });
    registerRoomTrigger(g, 7.2, 3.6, 7.2, 0.6, y + 1.8, -2.2, {
      name: '4F · The Midnight Suite (深色现代艺术客卧)',
      floor: '4F · 四层私密休憩层',
      area: '76 m²',
      desc: '黑曜石与酒红丝绒碰撞的画廊级暗调套房，直连俯瞰三楼森林的悬空玻璃走廊。'
    });
    registerRoomTrigger(g, 7.5, 3.6, 7.5, 9.6, y + 1.8, -0.4, {
      name: '4F · The Riviera Suite (地中海度假客卧)',
      floor: '4F · 四层私密休憩层',
      area: '74 m²',
      desc: '象牙石材与蔚蓝海风织物的南法里维埃拉主题套房，配有共享家庭图书馆与创意工作室。'
    });
  }

  // =========================================================================
  // LEVEL 5F (+20.75m): THE PENTHOUSE — Jacky & Ricky 专属顶层主人套房 (双衣帽间/按摩浴池/香槟自动售卖机!)
  // =========================================================================
  {
    const g = floorGroups[5];
    const y = levels[5].y;
    addOrganicTierSlab(g, 26.2, 15.4, 6.2, y, 1.8, 0.2, 0.78, true, travertineMat);
    addCurvedGlassEnvelope(g, 21.4, 12.8, 5.2, y, levels[6].y, 2.0, 0, 18, false);
    const ceil5 = new THREE.Mesh(new THREE.PlaneGeometry(18.5, 10.6), warmGlowCeilMat);
    ceil5.rotation.x = Math.PI * 0.5;
    ceil5.position.set(2.0, levels[6].y - 0.2, 0);
    g.add(ceil5);

    // Oversized 270° Panoramic Master Bed + Jacky & Ricky Dual Walk-In Dressing Galleries!
    addKingBed(g, 1.6, y, 0.2, burgundyVelvetMat, obsidianMarbleMat);
    const jackyCloset = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 4.2), teakMat);
    jackyCloset.position.set(-5.8, y + 1.5, -2.2);
    const rickyCloset = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 4.2), warmMarbleMat);
    rickyCloset.position.set(8.6, y + 1.5, -2.2);
    // Heated Panoramic Jacuzzi on Sunset Terrace + Easter Egg: Champagne Vending Machine Art Installation!
    const jacuzzi = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.72, 20), mirrorPoolMat);
    jacuzzi.position.set(9.4, y + 0.42, 4.2);
    const champVend = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.2, 0.78), goldMat);
    champVend.position.set(-4.6, y + 1.1, 3.4);
    const champScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.2), new THREE.MeshBasicMaterial({ color: 0xffe4a8 }));
    champScreen.position.set(-4.6, y + 1.3, 3.81);
    g.add(jackyCloset, rickyCloset, jacuzzi, champVend, champScreen);

    registerRoomTrigger(g, 16, 4.0, 10, 1.8, y + 2.0, 0.2, {
      name: '5F · THE PENTHOUSE (Jacky & Ricky 主人套房)',
      floor: '5F · 顶层私人住宅',
      area: '340 m²',
      desc: '整层私密主人套房：270° 弧形全景主卧、Jacky & Ricky 独立双衣帽间、双人豪华大理石浴室、日落恒温按摩浴池与「香槟自动售卖机」艺术装置。'
    });
  }

  // =========================================================================
  // ROOFTOP (+25.65m): ABOVE THE CLOUDS — 专业DJ舞台、无边戏水池、可升降巨型迪斯科球 & 高空 J&R 徽标!
  // =========================================================================
  let rooftopDiscoBall = null;
  {
    const g = floorGroups[6];
    const y = levels[6].y;
    addOrganicTierSlab(g, 21.8, 13.6, 5.8, y, 2.4, 0, 0.68, true, travertineMat);

    const danceFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 6.4), new THREE.MeshBasicMaterial({ map: createDanceFloorTexture() }));
    danceFloor.rotation.x = -Math.PI * 0.5;
    danceFloor.position.set(2.4, y + 0.19, 1.4);
    const djBooth = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.2, 1.5), darkFrameMat);
    djBooth.position.set(2.4, y + 0.68, -3.4);
    const djGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.78), new THREE.MeshBasicMaterial({ color: 0xd946ef }));
    djGlow.position.set(2.4, y + 0.72, -2.62);
    // Rooftop Infinity Plunge Pool + Circular Sunset Sofa + Outdoor Fire Pit
    const roofPlunge = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 5.8), mirrorPoolMat);
    roofPlunge.position.set(9.4, y + 0.28, 0.8);
    const roofSofa = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.48, 8, 20, Math.PI * 1.35), sofaCreamMat);
    roofSofa.rotation.x = Math.PI * 0.5;
    roofSofa.position.set(-4.2, y + 0.52, -0.5);
    g.add(danceFloor, djBooth, djGlow, roofPlunge, roofSofa);

    // Raiseable / Lowerable Giant Mirror Disco Ball suspended beneath the UFO canopy!
    rooftopDiscoBall = new THREE.Group();
    rooftopDiscoBall.position.set(2.4, y + 3.2, 1.2);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 6), goldMat);
    cable.position.y = 1.1;
    const sphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.88, 2),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xd9a8ff, emissiveIntensity: 0.65, metalness: 0.96, roughness: 0.08 })
    );
    rooftopDiscoBall.add(cable, sphere);
    g.add(rooftopDiscoBall);

    addTree(g, -2.2, y, 2.2, 4.2, 1.85, true);

    // Floating Oval UFO Canopy + Purple Glow Underside + Sky-Visible Upright "J & R" Monogram Crest!
    const ufoY = y + 4.45;
    const ufoTop = new THREE.Mesh(new THREE.CylinderGeometry(9.8, 11.4, 0.72, 40), travertineMat);
    ufoTop.scale.set(1.16, 1, 0.72);
    ufoTop.position.set(2.8, ufoY, 0);
    const ufoPurple = new THREE.Mesh(new THREE.CylinderGeometry(10.2, 10.2, 0.16, 40), purpleUfoMat);
    ufoPurple.scale.set(1.14, 1, 0.70);
    ufoPurple.position.set(2.8, ufoY - 0.36, 0);
    const ufoGoldRim = new THREE.Mesh(new THREE.TorusGeometry(11.0, 0.11, 8, 52), warmRibbonLedMat);
    ufoGoldRim.rotation.x = Math.PI * 0.5;
    ufoGoldRim.scale.set(1.16, 0.72, 1);
    ufoGoldRim.position.set(2.8, ufoY - 0.24, 0);
    const ufoPurpleInner = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.09, 6, 36), purpleRingMat);
    ufoPurpleInner.rotation.x = Math.PI * 0.5;
    ufoPurpleInner.scale.set(1.12, 0.70, 1);
    ufoPurpleInner.position.set(2.8, ufoY - 0.45, 0);

    const roofCrestTex = createRoofJRCrestTexture();
    const roofCrest = new THREE.Mesh(
      new THREE.PlaneGeometry(19.6, 12.2),
      new THREE.MeshBasicMaterial({ map: roofCrestTex, transparent: true })
    );
    roofCrest.rotation.x = -Math.PI * 0.5;
    roofCrest.rotation.z = 0; // Upright from front approach!
    roofCrest.position.set(2.8, ufoY + 0.39, 0);
    const roofTopGoldHalo = new THREE.Mesh(new THREE.TorusGeometry(9.4, 0.12, 8, 52), warmRibbonLedMat);
    roofTopGoldHalo.rotation.x = Math.PI * 0.5;
    roofTopGoldHalo.scale.set(1.06, 0.65, 1);
    roofTopGoldHalo.position.set(2.8, ufoY + 0.42, 0);
    g.add(ufoTop, ufoPurple, ufoGoldRim, ufoPurpleInner, roofCrest, roofTopGoldHalo);

    for (const [cxOff, czOff] of [[-4.8, -2.6], [10.4, -2.6], [10.6, 2.8], [-4.6, 2.8]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.45, 10), darkFrameMat);
      col.position.set(cxOff, y + 2.22, czOff);
      g.add(col);
    }

    registerRoomTrigger(g, 19, 4.2, 11, 2.4, y + 2.1, 0, {
      name: 'ROOFTOP · ABOVE THE CLOUDS 屋顶电音露台',
      floor: 'ROOF · 屋顶层',
      area: '295 m²',
      desc: '360° 悬浮环形天棚（顶部带高空可见 J&R 金色徽标）、专业 DJ 舞台、屋顶无边戏水池、日落环形沙发与可升降巨型迪斯科球。'
    });
  }

  // CENTRAL PANORAMIC GLASS HOME ELEVATOR SHAFT (B1 <-> ROOF)
  const elevX = 0;
  const elevZ = -5.8;
  const shaftH = levels[6].y - levels[0].y + 3.2;
  const shaftMidY = (levels[6].y + levels[0].y) * 0.5 + 1.4;
  const shaftGlass = new THREE.Mesh(new THREE.BoxGeometry(3.2, shaftH, 3.2), clearGlassMat);
  shaftGlass.position.set(elevX, shaftMidY, elevZ);
  for (const sx of [-1.6, 1.6]) {
    for (const sz of [-1.6, 1.6]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, shaftH, 6), goldMat);
      post.position.set(elevX + sx, shaftMidY, elevZ + sz);
      vg.add(post);
    }
  }
  const jrElevCab = new THREE.Group();
  jrElevCab.position.set(elevX, levels[1].y, elevZ);
  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 2.9), darkFrameMat);
  const cabCeil = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 2.9), goldMat);
  cabCeil.position.y = 3.0;
  const cabLight = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 2.2), warmRibbonLedMat);
  cabLight.position.y = 2.88;
  jrElevCab.add(cabFloor, cabCeil, cabLight);
  vg.add(shaftGlass, jrElevCab);

  // Illuminated "J&R PRIVATE ESTATE" Monument Plaque at Poolside Entrance
  const jrPlaque = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.5, 0.32), darkFrameMat);
  jrPlaque.position.set(-10.8, 0.95, hD + 4.8);
  jrPlaque.rotation.y = 0.18;
  const jrFace = new THREE.Mesh(new THREE.PlaneGeometry(4.55, 1.28), new THREE.MeshBasicMaterial({ map: createJRPlaqueTexture() }));
  jrFace.position.set(0, 0.03, 0.18);
  jrPlaque.add(jrFace);
  vg.add(jrPlaque);

  parentGroup.add(vg);

  // Hollow Walk-In Perimeter Wall Colliders (Front AND Back garden doorways are OPEN!)
  const wCx = worldCx + lx;
  const wCz = worldCz + lz;
  registerCollider(wCx - 9.2, wCz + hD, 5.2, 0.5, 34.0, GROUND_Y - 6.0);
  registerCollider(wCx + 9.2, wCz + hD, 5.2, 0.5, 34.0, GROUND_Y - 6.0);
  registerCollider(wCx - 15.2, wCz, 0.5, hD, 34.0, GROUND_Y - 6.0);
  registerCollider(wCx + 15.2, wCz, 0.5, hD, 34.0, GROUND_Y - 6.0);
  registerCollider(wCx, wCz - hD, 14.5, 0.5, 29.0, GROUND_Y + 5.2);
  registerCollider(wCx, wCz - hD, 14.5, 0.5, 5.4, GROUND_Y - 6.0);

  // =========================================================================
  // GEMINI THE DOG — Autonomous 7-Floor Roaming Pup (can appear on ANY floor B1–ROOF!)
  // =========================================================================
  const gemini = buildGeminiDog();
  // Safe walkable roaming waypoints per floor (in local vg coordinates)
  const geminiFloorPaths = [
    // B1: The Underground
    [[-3.2, 2.5], [3.0, 2.2], [2.4, -2.5], [-4.5, -1.0], [0, 4.8]],
    // 1F: The Grand Arrival (living, lobby, Gemini lounge, pool doors)
    [[9.5, 3.4], [3.5, 4.8], [-3.2, 4.2], [-6.8, 1.2], [5.8, -1.2], [0.5, 1.8]],
    // 2F: The Social Club (East & West wings)
    [[10.2, 4.2], [11.5, -3.5], [8.6, 1.5], [10.8, 5.2]],
    // 3F: The Lost Forest (skywalk bridge, tea terrace, garden sofa)
    [[-6.5, 2.2], [0.2, 1.8], [6.8, 1.8], [8.2, -1.5], [-7.5, -1.2]],
    // 4F: The Private Retreat (glass overlook corridor & suites lounge)
    [[-5.2, 4.2], [0.6, 4.2], [6.2, 4.2], [4.5, 1.5], [-4.5, 1.5]],
    // 5F: The Penthouse (master suite & sunset terrace)
    [[-3.0, 3.6], [3.5, 3.8], [6.8, 1.8], [-2.5, -1.2], [1.5, 2.5]],
    // ROOF: Above the Clouds (DJ deck & sunset lounge)
    [[2.4, 3.2], [-2.2, 1.2], [6.2, 1.8], [1.0, -1.2], [4.8, 3.4]]
  ];
  let geminiFloorIdx = Math.floor(Math.random() * levels.length); // Can spawn on ANY floor!
  let geminiWpIdx = 0;
  let geminiPauseTimer = 0;
  let geminiFloorSwitchTimer = 24 + Math.random() * 14;
  let geminiGreetCooldown = 0;
  const geminiWorldPos = new THREE.Vector3();

  function placeGeminiOnFloor(flIdx) {
    geminiFloorIdx = Math.max(0, Math.min(levels.length - 1, flIdx));
    const pts = geminiFloorPaths[geminiFloorIdx];
    geminiWpIdx = Math.floor(Math.random() * pts.length);
    const [gx, gz] = pts[geminiWpIdx];
    floorGroups[geminiFloorIdx].add(gemini.group);
    gemini.group.position.set(gx, levels[geminiFloorIdx].y, gz);
    tagRoom(gemini.group, {
      name: '🐾 Gemini · 庄园首席小主人',
      floor: levels[geminiFloorIdx].label,
      area: '全屋 7 层自由巡逻',
      desc: 'Jacky & Ricky 最心爱的金黄色立耳小狗 Gemini，喜欢乘观光电梯在 B1 到屋顶的每一层闲逛、晒太阳和摇尾巴迎接你！'
    });
  }
  placeGeminiOnFloor(geminiFloorIdx);
  interactiveMeshes.push(gemini.group);

  // Interactive Mansion Controller State (Exploded View, Floor Cutaway, Modes, Easter Eggs!)
  const state = {
    explodeTarget: 0,
    explodeCurrent: 0,
    isolatedFloor: -1, // -1 = ALL, 0..6 = floor index
    shellHidden: false,
    lightsOn: true,
    lasersOn: true,
    rainOn: false,
    discoLowered: false,
    bookcaseOpen: false,
    mode: 'Golden Hour'
  };

  return {
    group: vg,
    elevCab: jrElevCab,
    interactiveMeshes,
    state,
    getGeminiInfo() {
      gemini.group.getWorldPosition(geminiWorldPos);
      return {
        floorIdx: geminiFloorIdx,
        floorId: levels[geminiFloorIdx].id,
        floorLabel: levels[geminiFloorIdx].label,
        worldPos: geminiWorldPos.clone()
      };
    },
    summonGeminiToFloor(flIdx) {
      placeGeminiOnFloor(flIdx);
    },
    setExplode(v) {
      state.explodeTarget = Math.max(0, Math.min(1, v));
    },
    setIsolatedFloor(idx) {
      state.isolatedFloor = idx;
      floorGroups.forEach((fg, i) => {
        fg.visible = idx < 0 || i <= idx;
      });
    },
    setShellHidden(hidden) {
      state.shellHidden = hidden;
      exteriorShellMeshes.forEach((m) => {
        m.visible = !hidden;
      });
    },
    setLightsOn(on) {
      state.lightsOn = on;
      warmRibbonLedMat.color.setHex(on ? 0xffe4a8 : 0x302b24);
      purpleUfoMat.emissiveIntensity = on ? 1.55 : 0.1;
      warmGlowCeilMat.emissiveIntensity = on ? 0.62 : 0.08;
    },
    setLasersOn(on) {
      state.lasersOn = on;
      clubLaserMeshes.forEach((m) => {
        m.visible = on;
      });
    },
    setRainOn(on) {
      state.rainOn = on;
      if (rainParticles) rainParticles.visible = on;
    },
    toggleDiscoBall() {
      state.discoLowered = !state.discoLowered;
      return state.discoLowered;
    },
    toggleBookcase() {
      state.bookcaseOpen = !state.bookcaseOpen;
      return state.bookcaseOpen;
    },
    applyMode(modeName) {
      state.mode = modeName;
      if (modeName === 'Everyday Life') {
        this.setLightsOn(true);
        this.setLasersOn(false);
        this.setRainOn(false);
        warmRibbonLedMat.color.setHex(0xfff1d6);
      } else if (modeName === 'Golden Hour') {
        this.setLightsOn(true);
        this.setLasersOn(false);
        this.setRainOn(false);
        warmRibbonLedMat.color.setHex(0xffd27d);
      } else if (modeName === 'Berlin Night') {
        this.setLightsOn(true);
        this.setLasersOn(true);
        this.setRainOn(false);
        state.discoLowered = true;
        warmRibbonLedMat.color.setHex(0xff2e63);
      } else if (modeName === 'Garden Gala') {
        this.setLightsOn(true);
        this.setLasersOn(false);
        this.setRainOn(false);
        warmRibbonLedMat.color.setHex(0xffe7aa);
      } else if (modeName === 'Christmas at J&R') {
        this.setLightsOn(true);
        this.setLasersOn(false);
        this.setRainOn(false);
        warmRibbonLedMat.color.setHex(0xffc94d);
      } else if (modeName === 'Private Retreat') {
        this.setLightsOn(true);
        this.setLasersOn(false);
        this.setRainOn(true);
        warmRibbonLedMat.color.setHex(0xb8f2d0);
      }
    },
    update(dt, elapsed, playerPos = null) {
      // Smooth Exploded View vertical separation!
      state.explodeCurrent += (state.explodeTarget - state.explodeCurrent) * Math.min(1, dt * 5.5);
      floorGroups.forEach((fg, idx) => {
        fg.position.y = (idx - 1) * state.explodeCurrent * 6.2;
      });

      // Autonomous 7-Floor Roaming & Adorable Animation for Gemini!
      geminiGreetCooldown = Math.max(0, geminiGreetCooldown - dt);
      geminiFloorSwitchTimer -= dt;
      gemini.group.getWorldPosition(geminiWorldPos);
      const distToPlayer = playerPos ? playerPos.distanceTo(geminiWorldPos) : 999;

      // Occasionally hop to another random floor (only when player isn't right next to Gemini!)
      if (geminiFloorSwitchTimer <= 0 && distToPlayer > 7.0) {
        let nextFl = Math.floor(Math.random() * levels.length);
        if (nextFl === geminiFloorIdx) nextFl = (nextFl + 1) % levels.length;
        placeGeminiOnFloor(nextFl);
        geminiFloorSwitchTimer = 26 + Math.random() * 18;
      }

      const pts = geminiFloorPaths[geminiFloorIdx];
      const [tx, tz] = pts[geminiWpIdx];
      const dx = tx - gemini.group.position.x;
      const dz = tz - gemini.group.position.z;
      const dist = Math.hypot(dx, dz);

      if (distToPlayer < 4.2) {
        // Player is right next to Gemini -> stop, face player, wag tail enthusiastically & do a happy bounce!
        const localPlayer = floorGroups[geminiFloorIdx].worldToLocal(playerPos.clone());
        const targetYaw = Math.atan2(localPlayer.x - gemini.group.position.x, localPlayer.z - gemini.group.position.z);
        gemini.group.rotation.y += (targetYaw - gemini.group.rotation.y) * Math.min(1, dt * 6);
        gemini.tailPivot.rotation.z = Math.sin(elapsed * 22) * 0.62;
        gemini.headGrp.rotation.z = Math.sin(elapsed * 3.5) * 0.16;
        gemini.group.position.y = levels[geminiFloorIdx].y + Math.abs(Math.sin(elapsed * 8.5)) * 0.14;
        gemini.legPivots.forEach((p) => { p.rotation.x *= 0.85; });

        if (geminiGreetCooldown <= 0 && typeof document !== 'undefined') {
          geminiGreetCooldown = 14;
          const toastEl = document.getElementById('toast');
          if (toastEl) {
            toastEl.textContent = `🐾 Gemini 摇着尾巴蹭了蹭你！「汪汪~ 欢迎回到 ${levels[geminiFloorIdx].id}！」`;
            toastEl.classList.add('show');
            clearTimeout(window.__geminiToastTimer);
            window.__geminiToastTimer = setTimeout(() => toastEl.classList.remove('show'), 3600);
          }
        }
      } else if (geminiPauseTimer > 0) {
        // Cute sniffing & looking around pause
        geminiPauseTimer -= dt;
        gemini.group.position.y = levels[geminiFloorIdx].y;
        gemini.tailPivot.rotation.z = Math.sin(elapsed * 8) * 0.28;
        gemini.headGrp.rotation.y = Math.sin(elapsed * 2.2) * 0.35;
        gemini.headGrp.rotation.x = 0.12 + Math.sin(elapsed * 4.0) * 0.08;
        gemini.legPivots.forEach((p) => { p.rotation.x *= 0.85; });
      } else if (dist < 0.45) {
        geminiWpIdx = (geminiWpIdx + 1) % pts.length;
        geminiPauseTimer = 1.6 + Math.random() * 2.4;
      } else {
        // Natural trotting gait along current floor!
        const speed = 1.65;
        const step = Math.min(dist, speed * dt);
        gemini.group.position.x += (dx / dist) * step;
        gemini.group.position.z += (dz / dist) * step;
        const moveYaw = Math.atan2(dx, dz);
        gemini.group.rotation.y = moveYaw;
        const stride = elapsed * 10.5;
        gemini.group.position.y = levels[geminiFloorIdx].y + Math.abs(Math.sin(stride)) * 0.045;
        gemini.legPivots[0].rotation.x = Math.sin(stride) * 0.55;
        gemini.legPivots[3].rotation.x = Math.sin(stride) * 0.55;
        gemini.legPivots[1].rotation.x = -Math.sin(stride) * 0.55;
        gemini.legPivots[2].rotation.x = -Math.sin(stride) * 0.55;
        gemini.tailPivot.rotation.z = Math.sin(elapsed * 12) * 0.38;
        gemini.headGrp.rotation.y *= 0.9;
        gemini.headGrp.rotation.x *= 0.9;
        gemini.headGrp.rotation.z *= 0.9;
      }

      // Animate Pool Fire-Bowl Flame
      flame.scale.set(1 + Math.sin(elapsed * 9) * 0.12, 1 + Math.cos(elapsed * 11) * 0.18, 1);

      // Animate 3F Indoor Waterfall scroll & Rain Particles
      waterfallTex.offset.y = (elapsed * 0.85) % 1;
      if (rainParticles && rainParticles.visible) {
        const pos = rainParticles.geometry.attributes.position;
        const baseY = levels[3].y;
        for (let i = 0; i < pos.count; i++) {
          let py = pos.getY(i) - dt * 5.2;
          if (py < baseY + 0.1) py = baseY + 4.5;
          pos.setY(i, py);
        }
        pos.needsUpdate = true;
      }

      // Animate Rooftop Disco Ball spin & vertical raise/lower
      if (rooftopDiscoBall) {
        const targetY = levels[6].y + (state.discoLowered ? 2.1 : 3.55);
        rooftopDiscoBall.position.y += (targetY - rooftopDiscoBall.position.y) * Math.min(1, dt * 4.5);
        rooftopDiscoBall.rotation.y += dt * (state.mode === 'Berlin Night' ? 1.8 : 0.55);
      }

      // Animate Secret Rotating Speakeasy Bookcase
      if (secretBookcasePivot) {
        const targetRot = state.bookcaseOpen ? -Math.PI * 0.58 : 0;
        secretBookcasePivot.rotation.y += (targetRot - secretBookcasePivot.rotation.y) * Math.min(1, dt * 4.5);
      }

      // Animate B1 Berlin Lasers & Music-Reactive Facade Pulse in Berlin Night mode
      if (state.lasersOn) {
        for (let i = 0; i < clubLaserMeshes.length; i++) {
          const bm = clubLaserMeshes[i];
          bm.rotation.z = bm.userData.baseRotZ + Math.sin(elapsed * 2.4 + i * 0.9) * 0.32;
        }
      }
      if (state.mode === 'Berlin Night' && state.lightsOn) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5.2);
        warmRibbonLedMat.color.setRGB(1.0, 0.18 + pulse * 0.35, 0.42 + (1 - pulse) * 0.48);
      }
    }
  };
}
