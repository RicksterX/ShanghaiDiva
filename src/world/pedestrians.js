import * as THREE from 'three';
import { GROUND_Y, getRiverBanks, BUND_PIER } from './config.js';

const AMBIENT_LINES = [
  '哇，外滩夜景真好看呀！',
  '刚练完胸肌，来江边吹吹风！',
  '前面南京路有健身餐，走一起去吃！',
  '陆家嘴这几栋高楼太震撼了！',
  '今天黄浦江的风吹着好舒服啊。',
  '阿拉上海真漂亮，兄弟你看那边！',
  '哎呀，今天外滩豪车好多呀！',
  '刚听说黄浦江边有巨星在唱歌呢！',
  '练完腿走路都有点发软，散散步。',
  '晚上亮灯以后魔都太帅了！',
  '走，去滨江大道来一组夜跑！',
  '今天状态不错，蛋白粉喝够了！'
];

const HIT_LINES = [
  '哎哟！慢点开呀兄弟！',
  '哇塞！差点把我的腹肌撞散了！',
  '哎呀妈呀，我的蛋白粉洒啦！',
  '师傅你看着点路啊！',
  '哇啊——飞起来啦！',
  '阿拉吃不消啦，开慢点呀！',
  '哟呵，这车劲儿还挺大！'
];

// 6 Diverse Realistic Skin Tones (Fair, East Asian, Golden Tan, Bronze Olive, Caramel, Deep Ebony)
const SKIN_TONES = [
  { name: 'fair',     base: '#f0cbb2', shadow: '#c99778', highlight: '#ffeadb', lip: '#c47b6e' },
  { name: 'asian',    base: '#dfa983', shadow: '#b37953', highlight: '#f7cfb0', lip: '#b36b5e' },
  { name: 'tan',      base: '#c98e63', shadow: '#996039', highlight: '#e3b088', lip: '#9e5c50' },
  { name: 'olive',    base: '#b3764c', shadow: '#804c29', highlight: '#cf966c', lip: '#8c4e43' },
  { name: 'brown',    base: '#8a5536', shadow: '#5e341c', highlight: '#aa7352', lip: '#6e3c34' },
  { name: 'ebony',    base: '#543321', shadow: '#331c10', highlight: '#734b35', lip: '#472822' }
];

// Procedural High-Definition Anatomical Torso PBR Texture (Pecs, 6-Pack Abs, Skin Sheen)
function createMuscularTorsoTexture(tone, hasChestHair = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Rich skin base with subtle vertical athletic lighting
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, tone.highlight);
  bg.addColorStop(0.45, tone.base);
  bg.addColorStop(1, tone.shadow);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Centerline sternum & linea alba shadow
  const centerLine = ctx.createLinearGradient(236, 0, 276, 0);
  centerLine.addColorStop(0, 'rgba(0,0,0,0)');
  centerLine.addColorStop(0.5, 'rgba(35, 16, 8, 0.32)');
  centerLine.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = centerLine;
  ctx.fillRect(236, 75, 40, 395);

  // Sculpted Pectoral shading & sunlit top highlights
  for (const sx of [168, 344]) {
    // Under-pec deep shadow curve
    const pecShad = ctx.createRadialGradient(sx, 175, 18, sx, 175, 86);
    pecShad.addColorStop(0, 'rgba(255, 240, 225, 0.24)');
    pecShad.addColorStop(0.68, 'rgba(0, 0, 0, 0)');
    pecShad.addColorStop(1, 'rgba(30, 12, 4, 0.34)');
    ctx.fillStyle = pecShad;
    ctx.beginPath();
    ctx.ellipse(sx, 155, 84, 58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle crisp under-pec fold line
    ctx.strokeStyle = 'rgba(40, 18, 8, 0.36)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(sx, 152, 62, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    // Realistic muted areola detail
    ctx.fillStyle = tone.shadow;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(sx + (sx < 256 ? -18 : 18), 180, 11, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Sculpted 6-Pack Abdominal definition (3 pairs of defined rectus abdominis blocks!)
  const abRows = [248, 314, 382];
  for (const ay of abRows) {
    for (const ax of [208, 304]) {
      const abGrad = ctx.createRadialGradient(ax, ay - 6, 4, ax, ay, 40);
      abGrad.addColorStop(0, 'rgba(255, 242, 228, 0.24)');
      abGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
      abGrad.addColorStop(1, 'rgba(30, 14, 6, 0.32)');
      ctx.fillStyle = abGrad;
      ctx.beginPath();
      ctx.ellipse(ax, ay, 40, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Oblique V-taper lines along waist sides
  ctx.strokeStyle = 'rgba(35, 16, 8, 0.26)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(118, 220);
  ctx.quadraticCurveTo(148, 340, 188, 455);
  ctx.moveTo(394, 220);
  ctx.quadraticCurveTo(364, 340, 324, 455);
  ctx.stroke();

  // Optional masculine chest hair shading (inspired by ref #2)
  if (hasChestHair) {
    ctx.fillStyle = 'rgba(24, 16, 12, 0.16)';
    for (let i = 0; i < 650; i++) {
      const hx = 140 + Math.random() * 232;
      const hy = 115 + Math.random() * 280;
      const distMid = Math.abs(hx - 256) / 130;
      if (hy > 220 && distMid > 0.38) continue;
      ctx.fillRect(hx, hy, 2, 5);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Procedural High-Definition Masculine Face Texture (Sharp Brows, Eyes, Jawline, Optional Stubble)
function createHandsomeFaceTexture(tone, hasStubble = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Smooth sculpted skin base with cheek/temple shading
  const rad = ctx.createRadialGradient(256, 236, 40, 256, 256, 240);
  rad.addColorStop(0, tone.highlight);
  rad.addColorStop(0.55, tone.base);
  rad.addColorStop(1, tone.shadow);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle masculine cheekbones & eye socket depth
  ctx.fillStyle = 'rgba(30, 14, 6, 0.14)';
  ctx.beginPath();
  ctx.ellipse(180, 228, 52, 26, 0.08, 0, Math.PI * 2);
  ctx.ellipse(332, 228, 52, 26, -0.08, 0, Math.PI * 2);
  ctx.fill();

  // Sharp confident dark masculine eyebrows
  ctx.fillStyle = '#181414';
  ctx.beginPath();
  ctx.moveTo(132, 200);
  ctx.quadraticCurveTo(180, 184, 226, 198);
  ctx.quadraticCurveTo(182, 204, 132, 208);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(380, 200);
  ctx.quadraticCurveTo(332, 184, 286, 198);
  ctx.quadraticCurveTo(330, 204, 380, 208);
  ctx.closePath();
  ctx.fill();

  // Crisp realistic masculine eyes with corneal light glint
  for (const ex of [182, 330]) {
    // Sclera
    ctx.fillStyle = '#f2f0ec';
    ctx.beginPath();
    ctx.ellipse(ex, 228, 25, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark iris
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.arc(ex, 228, 10.5, 0, Math.PI * 2);
    ctx.fill();

    // Pupil + crisp white specular glint
    ctx.fillStyle = '#090707';
    ctx.beginPath();
    ctx.arc(ex, 228, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 3.5, 224.5, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Strong upper eyelid crease
    ctx.strokeStyle = '#1a1210';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(ex, 232, 25, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }

  // Sculpted nose bridge highlight & shadow
  ctx.fillStyle = 'rgba(255, 245, 235, 0.22)';
  ctx.fillRect(249, 212, 14, 72);
  ctx.fillStyle = 'rgba(30, 14, 6, 0.22)';
  ctx.beginPath();
  ctx.ellipse(256, 294, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(25, 10, 4, 0.55)';
  ctx.beginPath();
  ctx.ellipse(242, 296, 7, 4, -0.2, 0, Math.PI * 2);
  ctx.ellipse(270, 296, 7, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Optional masculine light stubble / short mustache & chin shadow (inspired by ref #1 & #2)
  if (hasStubble) {
    ctx.fillStyle = 'rgba(26, 20, 18, 0.24)';
    ctx.beginPath();
    ctx.ellipse(256, 326, 44, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(256, 390, 56, 32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Defined masculine lips
  ctx.fillStyle = tone.lip;
  ctx.beginPath();
  ctx.moveTo(216, 344);
  ctx.quadraticCurveTo(256, 332, 296, 344);
  ctx.quadraticCurveTo(256, 366, 216, 344);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(38, 16, 14, 0.45)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(220, 345);
  ctx.quadraticCurveTo(256, 349, 292, 345);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

class ChineseSpeechManager {
  constructor() {
    this.enabled = true;
    this.voices = [];
    this.lastAmbientTime = -10;
    this.lastHitTime = -10;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        const all = window.speechSynthesis.getVoices();
        this.voices = all.filter((v) => v.lang && v.lang.toLowerCase().startsWith('zh'));
      };
      loadVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    }
  }

  setEnabled(on) {
    this.enabled = on;
    if (!on && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speak(text, { priority = false, pitch = 0.85, rate = 1.04, volume = 0.85 } = {}) {
    if (!this.enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const synth = window.speechSynthesis;
    if (priority) {
      synth.cancel();
    } else if (synth.speaking) {
      return;
    }

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'zh-CN';
    utter.pitch = pitch;
    utter.rate = rate;
    utter.volume = Math.max(0.15, Math.min(1.0, volume));
    if (this.voices.length > 0) {
      utter.voice = this.voices[Math.floor(Math.random() * this.voices.length)];
    }
    synth.speak(utter);
  }
}

export function buildPedestrians(scene, soundEngine) {
  const group = new THREE.Group();
  group.name = 'ShanghaiBuffPedestrians';

  const speech = new ChineseSpeechManager();

  // =========================================================================
  // PRE-BUILT SHARED HIGH-DEF SCULPTED GEOMETRIES & SKIN-TONE MATERIAL SETS
  // =========================================================================
  // Smooth anatomical sculpted primitives (zero blocky boxes!)
  const headGeo = new THREE.SphereGeometry(0.165, 20, 16);
  headGeo.scale(0.92, 1.12, 0.96);

  // Curved front face dome so the HD masculine face texture renders razor-sharp with zero UV seam!
  const faceGeo = new THREE.CircleGeometry(0.148, 28);
  const fPos = faceGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const fx = fPos.getX(i);
    const fy = fPos.getY(i);
    const r = Math.min(1, Math.hypot(fx, fy) / 0.148);
    fPos.setX(i, fx * 0.92);
    fPos.setY(i, fy * 1.1);
    fPos.setZ(i, Math.cos(r * Math.PI * 0.5) * 0.068);
  }
  faceGeo.computeVertexNormals();

  const hairCapGeo = new THREE.SphereGeometry(0.172, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56);
  hairCapGeo.scale(0.95, 1.08, 1.0);
  const hairTopTuftGeo = new THREE.SphereGeometry(0.13, 12, 10);
  hairTopTuftGeo.scale(1.12, 0.52, 1.05);

  const neckGeo = new THREE.CylinderGeometry(0.072, 0.095, 0.14, 14);
  const trapsGeo = new THREE.CylinderGeometry(0.11, 0.25, 0.13, 16);
  trapsGeo.scale(1.15, 1, 0.65);

  // Sculpted Broad V-Taper Muscular Torso (sleek anatomical relief, never bulbous)
  const upperTorsoGeo = new THREE.CylinderGeometry(0.245, 0.175, 0.58, 28);
  upperTorsoGeo.scale(1.12, 1, 0.68);
  const pecGeo = new THREE.SphereGeometry(0.118, 18, 14);
  pecGeo.scale(1.14, 0.78, 0.36);
  const abBlockGeo = new THREE.SphereGeometry(0.044, 12, 10);
  abBlockGeo.scale(1.12, 0.8, 0.24);

  // Muscular Shoulders, Biceps & Forearms
  const deltGeo = new THREE.SphereGeometry(0.095, 14, 12);
  deltGeo.scale(1.0, 1.08, 0.96);
  const bicepGeo = new THREE.CapsuleGeometry(0.068, 0.19, 8, 14);
  const forearmGeo = new THREE.CapsuleGeometry(0.052, 0.18, 8, 12);
  const handGeo = new THREE.SphereGeometry(0.048, 10, 8);

  // Muscular Quads, Calves & Shoes
  const pelvisGeo = new THREE.CylinderGeometry(0.175, 0.18, 0.19, 16);
  pelvisGeo.scale(1.08, 1, 0.76);
  const quadGeo = new THREE.CapsuleGeometry(0.096, 0.28, 8, 14);
  const calfGeo = new THREE.CapsuleGeometry(0.068, 0.27, 8, 12);
  const shoeGeo = new THREE.BoxGeometry(0.125, 0.09, 0.27);

  // Open Tailored Suit Jacket & White Shirt Lapels (Ref #2 inspired!)
  const jacketSideGeo = new THREE.CylinderGeometry(0.262, 0.196, 0.62, 20, 1, false, Math.PI * 0.22, Math.PI * 1.56);
  jacketSideGeo.scale(1.12, 1, 0.7);
  const jacketSleeveGeo = new THREE.CapsuleGeometry(0.075, 0.44, 8, 14);
  const lapelGeo = new THREE.BoxGeometry(0.042, 0.46, 0.045);

  // Draped White Gym / Onsen Towel around neck (Ref #3 inspired!)
  const towelNeckGeo = new THREE.TorusGeometry(0.125, 0.036, 10, 20, Math.PI * 1.3);
  const towelDropGeo = new THREE.BoxGeometry(0.088, 0.36, 0.036);

  // Sleek Round Glasses (Ref #3 right inspired!)
  const glassLensRingGeo = new THREE.TorusGeometry(0.032, 0.0045, 6, 16);

  // Build cached material packs per skin tone (glossy athletic skin + subtle SSS bounce + HD torso & face!)
  const skinPacks = SKIN_TONES.map((tone) => {
    const torsoTexClean = createMuscularTorsoTexture(tone, false);
    const torsoTexHairy = createMuscularTorsoTexture(tone, true);
    const faceTexClean = createHandsomeFaceTexture(tone, false);
    const faceTexStubble = createHandsomeFaceTexture(tone, true);

    const skinMat = new THREE.MeshStandardMaterial({
      color: tone.base,
      emissive: new THREE.Color(tone.base),
      emissiveIntensity: 0.12,
      roughness: 0.38,
      metalness: 0.05
    });
    const torsoMatClean = new THREE.MeshStandardMaterial({
      map: torsoTexClean,
      emissiveMap: torsoTexClean,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.14,
      roughness: 0.36,
      metalness: 0.06
    });
    const torsoMatHairy = new THREE.MeshStandardMaterial({
      map: torsoTexHairy,
      emissiveMap: torsoTexHairy,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.14,
      roughness: 0.42,
      metalness: 0.05
    });
    const faceMatClean = new THREE.MeshStandardMaterial({
      map: faceTexClean,
      emissiveMap: faceTexClean,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.18,
      roughness: 0.4,
      metalness: 0.04
    });
    const faceMatStubble = new THREE.MeshStandardMaterial({
      map: faceTexStubble,
      emissiveMap: faceTexStubble,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.18,
      roughness: 0.44,
      metalness: 0.04
    });
    return { skinMat, torsoMatClean, torsoMatHairy, faceMatClean, faceMatStubble };
  });

  // Diverse hair & outfit material palettes
  const hairMats = [
    new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.52 }), // Jet black (Ref #1, #2, #3L)
    new THREE.MeshStandardMaterial({ color: 0x1f1916, roughness: 0.58 }), // Deep espresso
    new THREE.MeshStandardMaterial({ color: 0xdcc592, roughness: 0.55 }), // Platinum blonde crop (Ref #3R!)
    new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 0.56 }), // Warm chestnut
    new THREE.MeshStandardMaterial({ color: 0x8c6d48, roughness: 0.54 })  // Dirty blonde
  ];
  const blazerMats = [
    new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.65 }), // Tailored charcoal-black (Ref #2!)
    new THREE.MeshStandardMaterial({ color: 0x18253a, roughness: 0.62 }), // Midnight navy
    new THREE.MeshStandardMaterial({ color: 0x2c2926, roughness: 0.68 })  // Espresso wool
  ];
  const shortsMats = [
    new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: 0x22324a, roughness: 0.74 }),
    new THREE.MeshStandardMaterial({ color: 0x3b3d44, roughness: 0.72 }),
    new THREE.MeshStandardMaterial({ color: 0x1b3a34, roughness: 0.74 }),
    new THREE.MeshStandardMaterial({ color: 0x5c222e, roughness: 0.72 })
  ];
  const whiteCottonMat = new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.78 });
  const dressShoeMat = new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.22, metalness: 0.45 });
  const sneakerMat = new THREE.MeshStandardMaterial({ color: 0xeceff4, roughness: 0.55 });
  const silverWatchMat = new THREE.MeshStandardMaterial({ color: 0xd8e0ec, roughness: 0.2, metalness: 0.9 });
  const glassesFrameMat = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.3, metalness: 0.7 });

  const pedestrians = [];

  function spawnBuffPedestrian(cfg) {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    // Pick diverse skin tone evenly across all 6 tones!
    const toneIdx = cfg.index % skinPacks.length;
    const pack = skinPacks[toneIdx];
    const hasStubble = Math.random() < 0.48;
    const hasChestHair = Math.random() < 0.28;
    const styleRoll = cfg.index % 3; // 0 = Shirtless Gym Buff (Ref #1), 1 = Open Blazer Suit Buff (Ref #2), 2 = Towel & Glasses Buff (Ref #3)
    const hairMat = styleRoll === 2 && Math.random() < 0.5
      ? hairMats[2] // Platinum blonde crop inspired by Ref #3 right!
      : hairMats[Math.floor(Math.random() * hairMats.length)];
    const shortsMat = shortsMats[Math.floor(Math.random() * shortsMats.length)];

    // --- UPPER BODY & MUSCULAR ANATOMY ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 1.24;
    rig.add(torsoGroup);

    const torsoMesh = new THREE.Mesh(
      upperTorsoGeo,
      hasChestHair ? pack.torsoMatHairy : pack.torsoMatClean
    );
    torsoMesh.rotation.y = Math.PI; // Align u=0.5 (pecs & 6-pack abs) squarely to +Z front!
    torsoMesh.castShadow = true;
    torsoGroup.add(torsoMesh);

    // Subtle smooth 3D Pectoral & Abdominal contour relief blended flush into torso
    for (const side of [-1, 1]) {
      const pec = new THREE.Mesh(pecGeo, pack.skinMat);
      pec.position.set(side * 0.112, 0.135, 0.136);
      torsoGroup.add(pec);
    }

    for (const rowY of [-0.015, -0.09, -0.165]) {
      for (const side of [-1, 1]) {
        const ab = new THREE.Mesh(abBlockGeo, pack.skinMat);
        ab.position.set(side * 0.052, rowY, 0.13);
        torsoGroup.add(ab);
      }
    }

    // Thick Trapezius & Muscular Neck
    const traps = new THREE.Mesh(trapsGeo, pack.skinMat);
    traps.position.set(0, 0.31, -0.01);
    torsoGroup.add(traps);

    const neck = new THREE.Mesh(neckGeo, pack.skinMat);
    neck.position.set(0, 0.39, 0.01);
    torsoGroup.add(neck);

    // Style-specific outfits inspired by the 3 reference photos:
    let jacketMat = null;
    if (styleRoll === 1) {
      // Ref #2: Open Tailored Suit Jacket draped over broad muscular chest & abs!
      jacketMat = blazerMats[Math.floor(Math.random() * blazerMats.length)];
      const jacket = new THREE.Mesh(jacketSideGeo, jacketMat);
      // Cylinder theta=0 (+Z front) is open gap, so jacket wraps back & sides exposing sculpted chest!
      jacket.castShadow = true;
      torsoGroup.add(jacket);

      // Crisp white open dress-shirt lapels framing his chest
      for (const side of [-1, 1]) {
        const lapel = new THREE.Mesh(lapelGeo, whiteCottonMat);
        lapel.position.set(side * 0.125, 0.02, 0.158);
        lapel.rotation.z = side * 0.09;
        torsoGroup.add(lapel);
      }
    } else if (styleRoll === 2) {
      // Ref #3: Crisp White Towel draped gracefully around neck & over pecs!
      const towelNeck = new THREE.Mesh(towelNeckGeo, whiteCottonMat);
      towelNeck.rotation.x = Math.PI / 2 + 0.15;
      towelNeck.rotation.z = Math.PI * 0.85;
      towelNeck.position.set(0, 0.32, 0.02);
      torsoGroup.add(towelNeck);

      for (const side of [-1, 1]) {
        const drop = new THREE.Mesh(towelDropGeo, whiteCottonMat);
        drop.position.set(side * 0.125, 0.11, 0.175);
        drop.rotation.x = -0.06;
        torsoGroup.add(drop);
      }
    }

    // --- HEAD, HD MASCULINE FACE, HAIR & OPTIONAL GLASSES ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.56, 0.015);
    torsoGroup.add(headGroup);

    const headMesh = new THREE.Mesh(headGeo, pack.skinMat);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    const faceMesh = new THREE.Mesh(faceGeo, hasStubble ? pack.faceMatStubble : pack.faceMatClean);
    faceMesh.position.set(0, -0.005, 0.105);
    headGroup.add(faceMesh);

    const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
    hairCap.position.set(0, 0.025, -0.01);
    headGroup.add(hairCap);

    const hairTuft = new THREE.Mesh(hairTopTuftGeo, hairMat);
    hairTuft.position.set(0, 0.155, 0.02);
    headGroup.add(hairTuft);

    // Optional sleek round glasses (inspired by Ref #3 right!)
    if (styleRoll === 2 && Math.random() < 0.55) {
      for (const gx of [-0.048, 0.048]) {
        const ring = new THREE.Mesh(glassLensRingGeo, glassesFrameMat);
        ring.position.set(gx, 0.012, 0.168);
        headGroup.add(ring);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.006, 0.006), glassesFrameMat);
      bridge.position.set(0, 0.014, 0.168);
      headGroup.add(bridge);
    }

    // --- MUSCULAR ARMS (DELTS, BICEPS, FOREARMS & WRISTWATCH) ---
    function createMuscularArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.31, 0.24, 0);

      if (styleRoll === 1 && jacketMat) {
        // Tailored suit jacket sleeve
        const sleeve = new THREE.Mesh(jacketSleeveGeo, jacketMat);
        sleeve.position.set(side * 0.02, -0.25, 0);
        sleeve.rotation.z = side * 0.06;
        shoulder.add(sleeve);

        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.06, 0.04, 12), whiteCottonMat);
        cuff.position.set(side * 0.035, -0.49, 0);
        shoulder.add(cuff);
      } else {
        // Bare sculpted deltoid + bulging bicep + defined forearm!
        const delt = new THREE.Mesh(deltGeo, pack.skinMat);
        shoulder.add(delt);

        const bicep = new THREE.Mesh(bicepGeo, pack.skinMat);
        bicep.position.set(side * 0.015, -0.17, 0);
        bicep.rotation.z = side * 0.07;
        bicep.castShadow = true;
        shoulder.add(bicep);

        const forearm = new THREE.Mesh(forearmGeo, pack.skinMat);
        forearm.position.set(side * 0.032, -0.41, 0.02);
        forearm.rotation.x = -0.12;
        shoulder.add(forearm);
      }

      // Metallic silver wristwatch on left wrist!
      if (side === -1) {
        const watch = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.01, 6, 16), silverWatchMat);
        watch.rotation.x = Math.PI / 2;
        watch.position.set(side * 0.034, -0.5, 0.025);
        shoulder.add(watch);
      }

      const hand = new THREE.Mesh(handGeo, pack.skinMat);
      hand.position.set(side * 0.035, -0.55, 0.03);
      shoulder.add(hand);

      torsoGroup.add(shoulder);
      return shoulder;
    }

    const leftArm = createMuscularArm(-1);
    const rightArm = createMuscularArm(1);

    // --- ATHLETIC SHORTS & POWERFUL MUSCULAR LEGS ---
    const pelvis = new THREE.Mesh(pelvisGeo, shortsMat);
    pelvis.position.y = 0.88;
    rig.add(pelvis);

    const shoeMat = styleRoll === 1 ? dressShoeMat : sneakerMat;

    function createMuscularLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.135, 0.86, 0);

      // Shorts upper thigh cover + massive muscular quad!
      const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.098, 0.24, 14), shortsMat);
      shortLeg.position.y = -0.12;
      hip.add(shortLeg);

      const quad = new THREE.Mesh(quadGeo, pack.skinMat);
      quad.position.y = -0.26;
      quad.castShadow = true;
      hip.add(quad);

      const calf = new THREE.Mesh(calfGeo, pack.skinMat);
      calf.position.y = -0.6;
      hip.add(calf);

      // Athletic socks
      const sock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.062, 0.056, 0.16, 12),
        styleRoll === 1 ? dressShoeMat : whiteCottonMat
      );
      sock.position.y = -0.74;
      hip.add(sock);

      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.82, 0.055);
      hip.add(shoe);

      rig.add(hip);
      return hip;
    }

    const leftLeg = createMuscularLeg(-1);
    const rightLeg = createMuscularLeg(1);

    // Heroic buff stature (~1.84m - 2.02m tall!)
    const heightScale = 1.02 + Math.random() * 0.11;
    rig.scale.setScalar(heightScale);

    root.position.set(cfg.x, GROUND_Y, cfg.z);
    group.add(root);

    pedestrians.push({
      root,
      rig,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      route: cfg.route,
      t: cfg.t,
      dir: Math.random() < 0.5 ? 1 : -1,
      lateralOffset: cfg.lateralOffset,
      walkSpeed: 1.5 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      // Deep masculine Chinese voice pitch range
      voicePitch: 0.7 + Math.random() * 0.28,
      voiceRate: 0.98 + Math.random() * 0.18,
      chatCooldown: Math.random() * 3.5,
      state: 'walking',
      vel: new THREE.Vector3(),
      spin: new THREE.Vector3(),
      stateTimer: 0
    });
  }

  function evalRoutePos(route, t, lateralOffset) {
    if (route === 'bund') {
      const z = -260 + t * 580;
      const { west } = getRiverBanks(z);
      // STRICTLY on Bund Promenade [4..17] or Heritage Sidewalk [46..52] (roadway is [21..43]!)
      return { x: west - lateralOffset, z, y: GROUND_Y };
    }
    if (route === 'binjiang') {
      const z = -240 + t * 540;
      const { east } = getRiverBanks(z);
      // STRICTLY on Binjiang Waterfront Park [5..22] or East Sidewalk [52..57] (roadway is [27..49]!)
      return { x: east + lateralOffset, z, y: GROUND_Y };
    }
    if (route === 'nanjing') {
      const x = -215 - t * 530;
      // STRICTLY on North (-46.8) or South (-73.2) raised granite sidewalks (roadway is [-71..-49]!)
      const z = -60 + lateralOffset;
      return { x, z, y: GROUND_Y };
    }
    if (route === 'lujiazui') {
      const a = t * Math.PI * 2;
      // STRICTLY inside Central Park Garden [20..32] or Outer Sidewalk [58..62] (roadway is [36..55]!)
      const r = lateralOffset;
      return { x: 285 + Math.cos(a) * r, z: -35 + Math.sin(a) * r, y: GROUND_Y };
    }
    if (route === 'pier') {
      // Tourists strolling & waiting for shuttle cruise boats on The Bund Floating Pier!
      const z = BUND_PIER.z - 21 + t * 42;
      const { west } = getRiverBanks(z);
      return { x: west + lateralOffset, z, y: BUND_PIER.deckY };
    }
    // Century Avenue: STRICTLY on outer pedestrian sidewalks (±17..±20m from 28m roadway!)
    const dx = 635;
    const dz = 285;
    const len = Math.hypot(dx, dz);
    const nx = -dz / len;
    const nz = dx / len;
    const x = 315 + t * 410 + nx * lateralOffset;
    const z = -22 + t * 184 + nz * lateralOffset;
    return { x, z, y: GROUND_Y };
  }

  // Spawn 124 HD Muscular Pedestrians STRICTLY on sidewalks, promenades, gardens & Bund Pier (ZERO in road lanes!)
  let idx = 0;
  // 1. The Bund Waterfront Promenade & Heritage Sidewalk (40 pedestrians)
  for (let i = 0; i < 40; i++) {
    const t = (i / 40 + Math.random() * 0.02) % 1;
    // 70% on wide Bund viewing promenade (west - 5..17), 30% on heritage building sidewalk (west - 46..51)
    const lat = i % 10 < 7 ? 5 + Math.random() * 12 : 46 + Math.random() * 5;
    const p = evalRoutePos('bund', t, lat);
    spawnBuffPedestrian({ ...p, route: 'bund', t, lateralOffset: lat, index: idx++ });
  }
  // 2. Nanjing East Road North & South Sidewalks (28 pedestrians)
  for (let i = 0; i < 28; i++) {
    const t = Math.random();
    const side = i % 2 === 0 ? 1 : -1;
    const lat = side * (12.4 + Math.random() * 2.2); // z = -47.6..-45.4 or -74.6..-72.4
    const p = evalRoutePos('nanjing', t, lat);
    spawnBuffPedestrian({ ...p, route: 'nanjing', t, lateralOffset: lat, index: idx++ });
  }
  // 3. Lujiazui Binjiang Riverside Promenade & Sidewalk (24 pedestrians)
  for (let i = 0; i < 24; i++) {
    const t = Math.random();
    const lat = i % 4 < 3 ? 6 + Math.random() * 15 : 52 + Math.random() * 4.5;
    const p = evalRoutePos('binjiang', t, lat);
    spawnBuffPedestrian({ ...p, route: 'binjiang', t, lateralOffset: lat, index: idx++ });
  }
  // 4. Mingzhu Roundabout Garden / Outer Sidewalk & Century Ave Sidewalks (20 pedestrians)
  for (let i = 0; i < 20; i++) {
    const route = i < 10 ? 'lujiazui' : 'century';
    const t = Math.random();
    const lat =
      route === 'lujiazui'
        ? (i % 2 === 0 ? 22 + Math.random() * 9 : 58 + Math.random() * 3.5)
        : (i % 2 === 0 ? 1 : -1) * (17.2 + Math.random() * 3.0);
    const p = evalRoutePos(route, t, lat);
    spawnBuffPedestrian({ ...p, route, t, lateralOffset: lat, index: idx++ });
  }
  // 5. Bund Cruise Pier Boarding Tourists (12 pedestrians waiting & boarding shuttle ferries!)
  for (let i = 0; i < 12; i++) {
    const t = (i / 12 + Math.random() * 0.05) % 1;
    const lat = 6 + Math.random() * 11; // On the floating teak pier wharf (west + 6..17)
    const p = evalRoutePos('pier', t, lat);
    spawnBuffPedestrian({ ...p, route: 'pier', t, lateralOffset: lat, index: idx++ });
  }

  scene.add(group);

  function knockDownPedestrian(ped, vehiclePos, vehicleVelX, vehicleVelZ, vehicleSpeed, mode) {
    ped.state = 'knocked';
    ped.stateTimer = 0;

    let dx = ped.root.position.x - vehiclePos.x;
    let dz = ped.root.position.z - vehiclePos.z;
    const dLen = Math.hypot(dx, dz) || 1;
    dx /= dLen;
    dz /= dLen;

    const power = mode === 'car' ? Math.max(10, vehicleSpeed * 0.72) :
                  mode === 'heli' ? 14 :
                  mode === 'bike' ? Math.max(7, vehicleSpeed * 0.62) :
                  mode === 'boat' ? Math.max(8, vehicleSpeed * 0.55) :
                  Math.max(5.5, vehicleSpeed * 0.55);

    ped.vel.set(
      dx * power * 0.55 + vehicleVelX * 0.65,
      Math.min(13.5, 4.2 + power * 0.28),
      dz * power * 0.55 + vehicleVelZ * 0.65
    );

    ped.spin.set(
      (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 5),
      (Math.random() - 0.5) * 6,
      (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 5)
    );

    // Pure spoken Chinese exclamation (no subtitle bubble!) + impact sound
    const line = HIT_LINES[Math.floor(Math.random() * HIT_LINES.length)];
    soundEngine?.triggerImpact?.(vehicleSpeed);

    const now = performance.now() * 0.001;
    if (now - speech.lastHitTime > 0.85) {
      speech.lastHitTime = now;
      speech.speak(line, {
        priority: true,
        pitch: Math.min(1.15, ped.voicePitch + 0.14),
        rate: 1.18,
        volume: 0.95
      });
    }
  }

  return {
    group,
    count: pedestrians.length,
    setAudioEnabled(on) {
      speech.setEnabled(on);
    },
    update(dt, time, playerInfo) {
      const clampedDt = Math.min(dt, 0.05);
      const { pos: pPos, yaw: pYaw, speed: pSpeed, mode: pMode, active: playerActive } = playerInfo;

      const hitRadius =
        pMode === 'car' ? 2.65 :
        pMode === 'heli' ? 4.4 :
        pMode === 'boat' ? 3.2 :
        pMode === 'bike' ? 1.55 :
        1.15;
      const minHitSpeed = pMode === 'walk' ? 4.5 : pMode === 'heli' ? 0.5 : 2.2;
      const vehVelX = Math.sin(pYaw) * pSpeed;
      const vehVelZ = Math.cos(pYaw) * pSpeed;

      let closestTalkingCandidate = null;
      let closestDist = 25;

      for (let i = 0; i < pedestrians.length; i++) {
        const ped = pedestrians[i];

        if (ped.state === 'walking') {
          const routeLen = ped.route === 'pier' ? 44 : ped.route === 'lujiazui' ? 320 : 540;
          const stepT = (ped.walkSpeed * clampedDt) / routeLen;
          ped.t += stepT * ped.dir;
          if (ped.route === 'lujiazui') {
            ped.t = (ped.t + 1) % 1;
          } else {
            if (ped.t > 0.99) { ped.t = 0.99; ped.dir = -1; }
            if (ped.t < 0.01) { ped.t = 0.01; ped.dir = 1; }
          }

          const prevX = ped.root.position.x;
          const prevZ = ped.root.position.z;
          const next = evalRoutePos(ped.route, ped.t, ped.lateralOffset);
          const floorY = next.y ?? GROUND_Y;

          const dxRoute = next.x - prevX;
          const dzRoute = next.z - prevZ;
          const distRoute = Math.hypot(dxRoute, dzRoute);
          if (distRoute > 0.35) {
            const step = Math.min(distRoute, ped.walkSpeed * clampedDt * 1.45);
            ped.root.position.set(
              prevX + (dxRoute / distRoute) * step,
              floorY,
              prevZ + (dzRoute / distRoute) * step
            );
          } else {
            ped.root.position.set(next.x, floorY, next.z);
          }

          const mvX = ped.root.position.x - prevX;
          const mvZ = ped.root.position.z - prevZ;
          if (Math.abs(mvX) + Math.abs(mvZ) > 0.0001) {
            ped.root.rotation.y = Math.atan2(mvX, mvZ);
          }

          // Confident athletic swagger walk stride
          const sw = Math.sin(time * (4.4 + ped.walkSpeed) + ped.phase) * 0.48;
          ped.leftLeg.rotation.x = sw;
          ped.rightLeg.rotation.x = -sw;
          ped.leftArm.rotation.x = -sw * 0.65;
          ped.rightArm.rotation.x = sw * 0.65;

          if (playerActive) {
            const dx = ped.root.position.x - pPos.x;
            const dz = ped.root.position.z - pPos.z;
            const distXZ = Math.hypot(dx, dz);
            const dy = Math.abs(pPos.y - ped.root.position.y);

            const verticalHit = pMode === 'heli' ? dy < 4.8 : dy < 3.0;
            if (distXZ < hitRadius && verticalHit && Math.abs(pSpeed) >= minHitSpeed) {
              knockDownPedestrian(ped, pPos, vehVelX, vehVelZ, Math.abs(pSpeed), pMode);
              continue;
            }

            ped.chatCooldown = Math.max(0, ped.chatCooldown - clampedDt);
            if (distXZ < closestDist && dy < 16 && ped.chatCooldown <= 0) {
              closestDist = distXZ;
              closestTalkingCandidate = ped;
            }
          }
        } else if (ped.state === 'knocked') {
          ped.vel.y -= 24 * clampedDt;
          ped.root.position.addScaledVector(ped.vel, clampedDt);

          ped.rig.rotation.x += ped.spin.x * clampedDt;
          ped.rig.rotation.y += ped.spin.y * clampedDt;
          ped.rig.rotation.z += ped.spin.z * clampedDt;

          ped.leftArm.rotation.x = -1.55;
          ped.rightArm.rotation.x = -1.75;
          ped.leftLeg.rotation.x = 0.6;
          ped.rightLeg.rotation.x = -0.6;

          if (ped.root.position.y <= GROUND_Y + 0.25) {
            ped.root.position.y = GROUND_Y + 0.25;
            if (Math.abs(ped.vel.y) > 3.2) {
              ped.vel.y = -ped.vel.y * 0.36;
              ped.vel.x *= 0.58;
              ped.vel.z *= 0.58;
              ped.spin.multiplyScalar(0.5);
            } else {
              ped.vel.set(0, 0, 0);
              ped.state = 'down';
              ped.stateTimer = 0;
              ped.rig.rotation.set(Math.PI / 2, ped.rig.rotation.y, 0);
              ped.rig.position.y = 0.22;
            }
          }
        } else if (ped.state === 'down') {
          ped.stateTimer += clampedDt;
          if (ped.stateTimer > 3.4) {
            ped.state = 'recovering';
            ped.stateTimer = 0;
          }
        } else if (ped.state === 'recovering') {
          ped.stateTimer += clampedDt;
          const prog = Math.min(1, ped.stateTimer / 0.85);
          const recoverY = ped.route === 'pier' ? BUND_PIER.deckY : GROUND_Y;
          ped.rig.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, 0, prog);
          ped.rig.rotation.z = THREE.MathUtils.lerp(ped.rig.rotation.z, 0, prog);
          ped.rig.position.y = THREE.MathUtils.lerp(0.22, 0, prog);
          ped.root.position.y = recoverY;
          if (prog >= 1) {
            ped.rig.rotation.set(0, 0, 0);
            ped.rig.position.set(0, 0, 0);
            ped.state = 'walking';
            ped.chatCooldown = 4.0;
          }
        }
      }

      // Spoken proximity Chinese voice only (no floating subtitle sprites!)
      if (closestTalkingCandidate) {
        const now = performance.now() * 0.001;
        if (now - speech.lastAmbientTime > 3.4) {
          speech.lastAmbientTime = now;
          const line = AMBIENT_LINES[Math.floor(Math.random() * AMBIENT_LINES.length)];
          closestTalkingCandidate.chatCooldown = 9.0;
          const vol = THREE.MathUtils.clamp(1.0 - closestDist / 28, 0.25, 0.95);
          speech.speak(line, {
            priority: false,
            pitch: closestTalkingCandidate.voicePitch,
            rate: closestTalkingCandidate.voiceRate,
            volume: vol
          });
        }
      }
    }
  };
}
