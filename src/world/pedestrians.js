import * as THREE from 'three';
import { GROUND_Y, getRiverBanks, BUND_PIER } from './config.js';

const AMBIENT_LINES = [
  '哇，外滩夜景真好看呀！',
  '刚跑完五公里，江边吹风太舒服了！',
  '前面南京路有好吃的，走一起去！',
  '陆家嘴这几栋高楼太震撼了！',
  '骑共享单车逛外滩真是太惬意啦。',
  '阿拉上海真漂亮，兄弟你看那边！',
  '哎呀，今天外滩豪车好多呀！',
  '刚听说黄浦江边有巨星在唱歌呢！',
  '晚上亮灯以后魔都太赛博朋克了！',
  '走，去滨江大道来一组夜跑！',
  '今天配速不错，状态拉满！',
  '下班骑个小蓝车回家，风好凉爽。'
];

const HIT_LINES = [
  '哎哟！慢点开呀兄弟！',
  '哇塞！差点把我撞飞了！',
  '师傅你看着点路啊！',
  '哎哟！我的共享单车！',
  '慢点啊！我正在刷夜跑配速呢！',
  '哇啊——飞起来啦！',
  '阿拉吃不消啦，开慢点呀！'
];

// 6 Diverse Realistic Skin Tones
const SKIN_TONES = [
  { name: 'fair',  base: '#f0cbb2', shadow: '#c99778', highlight: '#ffeadb', lip: '#c47b6e' },
  { name: 'asian', base: '#dfa983', shadow: '#b37953', highlight: '#f7cfb0', lip: '#b36b5e' },
  { name: 'tan',   base: '#c98e63', shadow: '#996039', highlight: '#e3b088', lip: '#9e5c50' },
  { name: 'olive', base: '#b3764c', shadow: '#804c29', highlight: '#cf966c', lip: '#8c4e43' },
  { name: 'brown', base: '#8a5536', shadow: '#5e341c', highlight: '#aa7352', lip: '#6e3c34' },
  { name: 'ebony', base: '#543321', shadow: '#331c10', highlight: '#734b35', lip: '#472822' }
];

// Procedural High-Definition Anatomical Torso PBR Texture
function createMuscularTorsoTexture(tone, hasChestHair = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, tone.highlight);
  bg.addColorStop(0.45, tone.base);
  bg.addColorStop(1, tone.shadow);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  const centerLine = ctx.createLinearGradient(236, 0, 276, 0);
  centerLine.addColorStop(0, 'rgba(0,0,0,0)');
  centerLine.addColorStop(0.5, 'rgba(35, 16, 8, 0.32)');
  centerLine.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = centerLine;
  ctx.fillRect(236, 75, 40, 395);

  for (const sx of [168, 344]) {
    const pecShad = ctx.createRadialGradient(sx, 175, 18, sx, 175, 86);
    pecShad.addColorStop(0, 'rgba(255, 240, 225, 0.24)');
    pecShad.addColorStop(0.68, 'rgba(0, 0, 0, 0)');
    pecShad.addColorStop(1, 'rgba(30, 12, 4, 0.34)');
    ctx.fillStyle = pecShad;
    ctx.beginPath();
    ctx.ellipse(sx, 155, 84, 58, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(40, 18, 8, 0.36)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(sx, 152, 62, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    ctx.fillStyle = tone.shadow;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(sx + (sx < 256 ? -18 : 18), 180, 11, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  for (const ay of [248, 314, 382]) {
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

  if (hasChestHair) {
    ctx.fillStyle = 'rgba(24, 16, 12, 0.16)';
    for (let i = 0; i < 650; i++) {
      const hx = 140 + Math.random() * 232;
      const hy = 115 + Math.random() * 280;
      if (hy > 220 && Math.abs(hx - 256) / 130 > 0.38) continue;
      ctx.fillRect(hx, hy, 2, 5);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Procedural High-Definition Masculine Face Texture
function createHandsomeFaceTexture(tone, hasStubble = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const rad = ctx.createRadialGradient(256, 236, 40, 256, 256, 240);
  rad.addColorStop(0, tone.highlight);
  rad.addColorStop(0.55, tone.base);
  rad.addColorStop(1, tone.shadow);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = 'rgba(30, 14, 6, 0.14)';
  ctx.beginPath();
  ctx.ellipse(180, 228, 52, 26, 0.08, 0, Math.PI * 2);
  ctx.ellipse(332, 228, 52, 26, -0.08, 0, Math.PI * 2);
  ctx.fill();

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

  for (const ex of [182, 330]) {
    ctx.fillStyle = '#f2f0ec';
    ctx.beginPath();
    ctx.ellipse(ex, 228, 25, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.arc(ex, 228, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090707';
    ctx.beginPath();
    ctx.arc(ex, 228, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 3.5, 224.5, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1a1210';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(ex, 232, 25, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }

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

  if (hasStubble) {
    ctx.fillStyle = 'rgba(26, 20, 18, 0.24)';
    ctx.beginPath();
    ctx.ellipse(256, 326, 44, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(256, 390, 56, 32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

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
  group.name = 'ShanghaiDiversePedestriansAndCyclists';

  const speech = new ChineseSpeechManager();

  // =========================================================================
  // SHARED SCULPTED GEOMETRIES (Blazing 100+ FPS for 136 Diverse Citizens!)
  // =========================================================================
  const headGeo = new THREE.SphereGeometry(0.165, 18, 14);
  headGeo.scale(0.92, 1.12, 0.96);

  const faceGeo = new THREE.CircleGeometry(0.148, 24);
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

  const hairCapGeo = new THREE.SphereGeometry(0.172, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56);
  hairCapGeo.scale(0.95, 1.08, 1.0);
  const hairTopTuftGeo = new THREE.SphereGeometry(0.13, 12, 8);
  hairTopTuftGeo.scale(1.12, 0.52, 1.05);
  const capBrimGeo = new THREE.BoxGeometry(0.24, 0.028, 0.17);
  const headbandGeo = new THREE.TorusGeometry(0.158, 0.022, 6, 20);
  headbandGeo.rotateX(Math.PI / 2);

  const neckGeo = new THREE.CylinderGeometry(0.072, 0.095, 0.14, 12);
  const trapsGeo = new THREE.CylinderGeometry(0.11, 0.25, 0.13, 14);
  trapsGeo.scale(1.15, 1, 0.65);

  const upperTorsoGeo = new THREE.CylinderGeometry(0.245, 0.175, 0.58, 24);
  upperTorsoGeo.scale(1.12, 1, 0.68);
  const clothingTorsoGeo = new THREE.CylinderGeometry(0.258, 0.192, 0.6, 20);
  clothingTorsoGeo.scale(1.12, 1, 0.71);
  const tankTopGeo = new THREE.CylinderGeometry(0.248, 0.185, 0.56, 20);
  tankTopGeo.scale(1.11, 1, 0.7);
  const trenchSkirtGeo = new THREE.CylinderGeometry(0.2, 0.28, 0.48, 18, 1, true);
  trenchSkirtGeo.scale(1.1, 1, 0.74);
  const hoodGeo = new THREE.TorusGeometry(0.15, 0.055, 8, 16);
  hoodGeo.rotateX(Math.PI / 2 + 0.22);
  const tieGeo = new THREE.BoxGeometry(0.052, 0.36, 0.03);
  const stripeGeo = new THREE.BoxGeometry(0.46, 0.07, 0.36);
  const backpackGeo = new THREE.BoxGeometry(0.34, 0.42, 0.16);

  const pecGeo = new THREE.SphereGeometry(0.116, 14, 12);
  pecGeo.scale(1.14, 0.78, 0.36);
  const abBlockGeo = new THREE.SphereGeometry(0.044, 10, 8);
  abBlockGeo.scale(1.12, 0.8, 0.24);

  const deltGeo = new THREE.SphereGeometry(0.094, 12, 10);
  const bicepGeo = new THREE.CapsuleGeometry(0.066, 0.19, 6, 12);
  const forearmGeo = new THREE.CapsuleGeometry(0.052, 0.18, 6, 10);
  const longSleeveGeo = new THREE.CapsuleGeometry(0.074, 0.44, 6, 12);
  const shortSleeveGeo = new THREE.CapsuleGeometry(0.082, 0.16, 6, 12);
  const handGeo = new THREE.SphereGeometry(0.048, 8, 8);

  const pelvisGeo = new THREE.CylinderGeometry(0.175, 0.18, 0.19, 14);
  pelvisGeo.scale(1.08, 1, 0.76);
  const quadGeo = new THREE.CapsuleGeometry(0.094, 0.28, 6, 12);
  const calfGeo = new THREE.CapsuleGeometry(0.068, 0.27, 6, 10);
  const pantLegGeo = new THREE.CylinderGeometry(0.105, 0.078, 0.74, 12);
  const shortLegGeo = new THREE.CylinderGeometry(0.105, 0.098, 0.25, 12);
  const shoeGeo = new THREE.BoxGeometry(0.125, 0.09, 0.27);

  const jacketOpenGeo = new THREE.CylinderGeometry(0.262, 0.196, 0.62, 18, 1, false, Math.PI * 0.22, Math.PI * 1.56);
  jacketOpenGeo.scale(1.12, 1, 0.7);
  const lapelGeo = new THREE.BoxGeometry(0.042, 0.46, 0.045);
  const towelNeckGeo = new THREE.TorusGeometry(0.125, 0.036, 8, 18, Math.PI * 1.3);
  const towelDropGeo = new THREE.BoxGeometry(0.088, 0.36, 0.036);
  const glassRingGeo = new THREE.TorusGeometry(0.032, 0.0045, 6, 14);

  // Shared Bike Geometries for Live NPC Cyclists!
  const npcBikeWheelGeo = new THREE.TorusGeometry(0.38, 0.055, 8, 20);
  npcBikeWheelGeo.rotateY(Math.PI / 2);
  const npcBikeBarGeo = new THREE.CylinderGeometry(0.034, 0.034, 1.18, 8);
  const npcBikeSeatPostGeo = new THREE.CylinderGeometry(0.03, 0.035, 0.68, 8);
  const npcBikeForkGeo = new THREE.CylinderGeometry(0.03, 0.032, 0.86, 8);
  const npcBikeHandleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.74, 8);
  npcBikeHandleGeo.rotateZ(Math.PI / 2);
  const npcBikeBasketGeo = new THREE.BoxGeometry(0.36, 0.26, 0.3);
  const npcBikeSaddleGeo = new THREE.BoxGeometry(0.22, 0.08, 0.32);

  // Build cached skin tone material packs
  const skinPacks = SKIN_TONES.map((tone) => {
    const torsoTexClean = createMuscularTorsoTexture(tone, false);
    const torsoTexHairy = createMuscularTorsoTexture(tone, true);
    const faceTexClean = createHandsomeFaceTexture(tone, false);
    const faceTexStubble = createHandsomeFaceTexture(tone, true);

    return {
      skinMat: new THREE.MeshStandardMaterial({
        color: tone.base,
        emissive: new THREE.Color(tone.base),
        emissiveIntensity: 0.12,
        roughness: 0.38,
        metalness: 0.05
      }),
      torsoMatClean: new THREE.MeshStandardMaterial({
        map: torsoTexClean,
        emissiveMap: torsoTexClean,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.14,
        roughness: 0.36,
        metalness: 0.06
      }),
      torsoMatHairy: new THREE.MeshStandardMaterial({
        map: torsoTexHairy,
        emissiveMap: torsoTexHairy,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.14,
        roughness: 0.42,
        metalness: 0.05
      }),
      faceMatClean: new THREE.MeshStandardMaterial({
        map: faceTexClean,
        emissiveMap: faceTexClean,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.18,
        roughness: 0.4,
        metalness: 0.04
      }),
      faceMatStubble: new THREE.MeshStandardMaterial({
        map: faceTexStubble,
        emissiveMap: faceTexStubble,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.18,
        roughness: 0.44,
        metalness: 0.04
      })
    };
  });

  // Rich Shanghai Wardrobe Material Palettes!
  const mkMat = (hex, rough = 0.68, metal = 0.06, doubleSide = false) =>
    new THREE.MeshStandardMaterial({
      color: hex,
      roughness: rough,
      metalness: metal,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide
    });

  const hairMats = [mkMat(0x111114, 0.52), mkMat(0x211916, 0.58), mkMat(0xdcc592, 0.55), mkMat(0x4a3222, 0.56), mkMat(0x8c6d48, 0.54)];
  const blazerMats = [mkMat(0x161922, 0.62), mkMat(0x182844, 0.6), mkMat(0x363230, 0.65), mkMat(0x2d3540, 0.62)];
  const trenchMats = [mkMat(0xc4a478, 0.68, 0.05, true), mkMat(0x2a2e38, 0.66, 0.05, true), mkMat(0x4c5848, 0.68, 0.05, true)];
  const hoodieMats = [mkMat(0x8c1e34, 0.78), mkMat(0x1f5c4a, 0.78), mkMat(0xe8e4dc, 0.78), mkMat(0x2456a8, 0.78), mkMat(0x2c303a, 0.78), mkMat(0xd47a2a, 0.78)];
  const shirtMats = [mkMat(0x82b8e8, 0.72), mkMat(0x7ca68c, 0.74), mkMat(0xf4f5f7, 0.72), mkMat(0xd48464, 0.74), mkMat(0x263858, 0.72), mkMat(0xe8d08e, 0.72)];
  const runnerMats = [mkMat(0x1494ff, 0.52), mkMat(0x34d968, 0.52), mkMat(0xff5a36, 0.52), mkMat(0xffc424, 0.52), mkMat(0x1f2430, 0.55), mkMat(0x9b48ff, 0.52)];
  const tankMats = [mkMat(0x151820, 0.68), mkMat(0xf2f4f8, 0.68), mkMat(0xc4243c, 0.68), mkMat(0x2a5c44, 0.68), mkMat(0x1c7ed6, 0.68)];
  const pantsMats = [mkMat(0x181c26, 0.76), mkMat(0x28364a, 0.76), mkMat(0x464850, 0.76), mkMat(0x9e8b72, 0.76), mkMat(0x1e2c26, 0.76)];
  const tieMats = [mkMat(0xc81e34, 0.45), mkMat(0x1c52a8, 0.45), mkMat(0xd4a438, 0.45)];
  const whiteCottonMat = mkMat(0xf4f5f7, 0.76);
  const dressShoeMat = mkMat(0x101216, 0.24, 0.45);
  const sneakerMat = mkMat(0xeceff4, 0.52);
  const neonSneakerMat = new THREE.MeshStandardMaterial({ color: 0x38e8ff, emissive: 0x1688aa, emissiveIntensity: 0.4, roughness: 0.45 });
  const silverWatchMat = mkMat(0xd8e0ec, 0.2, 0.9);
  const glassesFrameMat = mkMat(0x121418, 0.3, 0.7);
  const backpackMat = mkMat(0x222938, 0.75);

  // Iconic Shanghai Shared Bike Materials (Hellobike Blue #159eff & Meituan Yellow #ffcc00!)
  const helloBlueMat = mkMat(0x159eff, 0.26, 0.6);
  const meituanYellowMat = mkMat(0xffcc00, 0.28, 0.52);
  const bikeTireMat = mkMat(0x171a22, 0.85);
  const bikeSilverMat = mkMat(0xd8e0ea, 0.28, 0.8);
  const bikeHeadLampMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const bikeTailLampMat = new THREE.MeshBasicMaterial({ color: 0xff2440 });

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // Build an articulated 3D Shanghai Shared Bike for NPC cyclists!
  function createNpcSharedBike(isBlue) {
    const bg = new THREE.Group();
    const frameMat = isBlue ? helloBlueMat : meituanYellowMat;

    const rearWheel = new THREE.Mesh(npcBikeWheelGeo, bikeTireMat);
    rearWheel.position.set(0, 0.4, -0.62);
    const frontWheel = new THREE.Mesh(npcBikeWheelGeo, bikeTireMat);
    frontWheel.position.set(0, 0.4, 0.62);
    bg.add(rearWheel, frontWheel);

    const mainBar = new THREE.Mesh(npcBikeBarGeo, frameMat);
    mainBar.rotation.x = Math.PI / 2 - 0.18;
    mainBar.position.set(0, 0.76, 0);
    bg.add(mainBar);

    const seatPost = new THREE.Mesh(npcBikeSeatPostGeo, frameMat);
    seatPost.rotation.x = -0.22;
    seatPost.position.set(0, 0.78, -0.3);
    bg.add(seatPost);

    const saddle = new THREE.Mesh(npcBikeSaddleGeo, bikeTireMat);
    saddle.position.set(0, 1.12, -0.35);
    bg.add(saddle);

    const fork = new THREE.Mesh(npcBikeForkGeo, frameMat);
    fork.rotation.x = -0.2;
    fork.position.set(0, 0.8, 0.52);
    bg.add(fork);

    const handlebar = new THREE.Mesh(npcBikeHandleGeo, bikeSilverMat);
    handlebar.position.set(0, 1.2, 0.44);
    bg.add(handlebar);

    const basket = new THREE.Mesh(npcBikeBasketGeo, frameMat);
    basket.position.set(0, 1.0, 0.72);
    bg.add(basket);

    const headLamp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), bikeHeadLampMat);
    headLamp.position.set(0, 1.02, 0.88);
    const tailLamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), bikeTailLampMat);
    tailLamp.position.set(0, 0.84, -0.84);
    bg.add(headLamp, tailLamp);

    return { group: bg, frontWheel, rearWheel };
  }

  const pedestrians = [];

  // 8 Diverse Outfits tailored to movement activity!
  const WALK_OUTFITS = ['suit_full', 'trench_coat', 'street_hoodie', 'casual_shirt', 'suit_open', 'towel_casual', 'gym_tank', 'shirtless'];
  const JOG_OUTFITS = ['runner_tech', 'gym_tank', 'shirtless', 'runner_tech', 'street_hoodie'];
  const CYCLE_OUTFITS = ['street_hoodie', 'casual_shirt', 'runner_tech', 'suit_full', 'gym_tank', 'trench_coat'];

  function spawnCitizen(cfg) {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    const activity = cfg.activity; // 'walk' | 'jog' | 'cycle'
    const outfitPool = activity === 'jog' ? JOG_OUTFITS : activity === 'cycle' ? CYCLE_OUTFITS : WALK_OUTFITS;
    const outfit = outfitPool[cfg.index % outfitPool.length];

    const pack = skinPacks[cfg.index % skinPacks.length];
    const hasStubble = Math.random() < 0.45;
    const hasChestHair = Math.random() < 0.25;
    const hairMat = outfit === 'towel_casual' && Math.random() < 0.5 ? hairMats[2] : pick(hairMats);
    const bottomMat = pick(pantsMats);

    // Choose top/sleeve styling based on outfit!
    const isBareTorso = outfit === 'shirtless' || outfit === 'suit_open' || outfit === 'towel_casual';
    const isLongPants = outfit === 'suit_full' || outfit === 'trench_coat' || outfit === 'casual_shirt' || outfit === 'street_hoodie';
    const isLongSleeve = outfit === 'suit_full' || outfit === 'suit_open' || outfit === 'trench_coat' || outfit === 'street_hoodie';
    const isShortSleeve = outfit === 'casual_shirt' || outfit === 'runner_tech';

    let topMat = null;
    if (outfit === 'suit_full' || outfit === 'suit_open') topMat = pick(blazerMats);
    else if (outfit === 'trench_coat') topMat = pick(trenchMats);
    else if (outfit === 'street_hoodie') topMat = pick(hoodieMats);
    else if (outfit === 'casual_shirt') topMat = pick(shirtMats);
    else if (outfit === 'runner_tech') topMat = pick(runnerMats);
    else if (outfit === 'gym_tank') topMat = pick(tankMats);

    // --- UPPER BODY & OUTFIT ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 1.24;
    rig.add(torsoGroup);

    if (isBareTorso) {
      const torsoMesh = new THREE.Mesh(upperTorsoGeo, hasChestHair ? pack.torsoMatHairy : pack.torsoMatClean);
      torsoMesh.rotation.y = Math.PI;
      torsoMesh.castShadow = true;
      torsoGroup.add(torsoMesh);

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
    } else {
      const clothedMesh = new THREE.Mesh(outfit === 'gym_tank' ? tankTopGeo : clothingTorsoGeo, topMat);
      clothedMesh.castShadow = true;
      torsoGroup.add(clothedMesh);
    }

    const traps = new THREE.Mesh(trapsGeo, isBareTorso || outfit === 'gym_tank' ? pack.skinMat : topMat);
    traps.position.set(0, 0.31, -0.01);
    torsoGroup.add(traps);

    const neck = new THREE.Mesh(neckGeo, pack.skinMat);
    neck.position.set(0, 0.39, 0.01);
    torsoGroup.add(neck);

    // Outfit-specific iconic details & accessories!
    if (outfit === 'suit_full') {
      // Crisp white shirt V-front + silk tie + lapels
      const shirtFront = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.04), whiteCottonMat);
      shirtFront.position.set(0, 0.14, 0.156);
      torsoGroup.add(shirtFront);
      const tie = new THREE.Mesh(tieGeo, pick(tieMats));
      tie.position.set(0, 0.11, 0.172);
      torsoGroup.add(tie);
    } else if (outfit === 'suit_open') {
      const jacket = new THREE.Mesh(jacketOpenGeo, topMat);
      jacket.castShadow = true;
      torsoGroup.add(jacket);
      for (const side of [-1, 1]) {
        const lapel = new THREE.Mesh(lapelGeo, whiteCottonMat);
        lapel.position.set(side * 0.125, 0.02, 0.158);
        lapel.rotation.z = side * 0.09;
        torsoGroup.add(lapel);
      }
    } else if (outfit === 'trench_coat') {
      // Flowing lower trench coat skirt + waist belt + collar lapels
      const coatSkirt = new THREE.Mesh(trenchSkirtGeo, topMat);
      coatSkirt.position.y = -0.36;
      torsoGroup.add(coatSkirt);
      const belt = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.026, 6, 18), dressShoeMat);
      belt.rotation.x = Math.PI / 2;
      belt.position.y = -0.12;
      torsoGroup.add(belt);
    } else if (outfit === 'street_hoodie') {
      const hood = new THREE.Mesh(hoodGeo, topMat);
      hood.position.set(0, 0.32, -0.05);
      torsoGroup.add(hood);
      if (Math.random() < 0.55) {
        const packBag = new THREE.Mesh(backpackGeo, backpackMat);
        packBag.position.set(0, 0.04, -0.22);
        torsoGroup.add(packBag);
      }
    } else if (outfit === 'runner_tech') {
      // Bright reflective chest sport stripe
      const stripe = new THREE.Mesh(stripeGeo, whiteCottonMat);
      stripe.position.set(0, 0.09, 0.01);
      torsoGroup.add(stripe);
    } else if (outfit === 'towel_casual') {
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
    } else if (outfit === 'casual_shirt' && Math.random() < 0.45) {
      const packBag = new THREE.Mesh(backpackGeo, backpackMat);
      packBag.position.set(0, 0.04, -0.22);
      torsoGroup.add(packBag);
    }

    // --- HEAD, HD MASCULINE FACE, HAIR, CAP / HEADBAND / GLASSES ---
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

    // Stylish headwear variety: baseball cap for street/cyclists, athletic headband for joggers, round glasses!
    if ((outfit === 'street_hoodie' || activity === 'cycle') && Math.random() < 0.42) {
      const capMat = pick(hoodieMats);
      const capCrown = new THREE.Mesh(hairCapGeo, capMat);
      capCrown.scale.set(1.06, 1.06, 1.06);
      capCrown.position.set(0, 0.045, 0);
      const brim = new THREE.Mesh(capBrimGeo, capMat);
      brim.position.set(0, 0.08, 0.17);
      headGroup.add(capCrown, brim);
    } else if (activity === 'jog' && Math.random() < 0.5) {
      const hb = new THREE.Mesh(headbandGeo, pick(runnerMats));
      hb.position.set(0, 0.08, 0.005);
      headGroup.add(hb);
    }

    if ((outfit === 'towel_casual' || outfit === 'suit_full' || outfit === 'casual_shirt') && Math.random() < 0.35) {
      for (const gx of [-0.048, 0.048]) {
        const ring = new THREE.Mesh(glassRingGeo, glassesFrameMat);
        ring.position.set(gx, 0.012, 0.168);
        headGroup.add(ring);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.006, 0.006), glassesFrameMat);
      bridge.position.set(0, 0.014, 0.168);
      headGroup.add(bridge);
    }

    // --- MUSCULAR / CLOTHED ARMS ---
    function createArm(side) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.31, 0.24, 0);

      if (isLongSleeve) {
        const slv = new THREE.Mesh(longSleeveGeo, topMat);
        slv.position.set(side * 0.02, -0.25, 0);
        slv.rotation.z = side * 0.06;
        shoulder.add(slv);
        if (outfit === 'suit_full' || outfit === 'suit_open') {
          const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.058, 0.04, 10), whiteCottonMat);
          cuff.position.set(side * 0.035, -0.49, 0);
          shoulder.add(cuff);
        }
      } else {
        if (isShortSleeve) {
          const sSlv = new THREE.Mesh(shortSleeveGeo, topMat);
          sSlv.position.set(side * 0.01, -0.1, 0);
          shoulder.add(sSlv);
        } else {
          const delt = new THREE.Mesh(deltGeo, pack.skinMat);
          shoulder.add(delt);
        }
        const bicep = new THREE.Mesh(bicepGeo, pack.skinMat);
        bicep.position.set(side * 0.015, -0.17, 0);
        bicep.rotation.z = side * 0.07;
        shoulder.add(bicep);

        const forearm = new THREE.Mesh(forearmGeo, pack.skinMat);
        forearm.position.set(side * 0.032, -0.41, 0.02);
        forearm.rotation.x = -0.12;
        shoulder.add(forearm);
      }

      if (side === -1) {
        const watch = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.009, 6, 14), silverWatchMat);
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

    const leftArm = createArm(-1);
    const rightArm = createArm(1);

    // --- LEGS (TAILORED TROUSERS vs ATHLETIC SHORTS) & SHOES ---
    const pelvis = new THREE.Mesh(pelvisGeo, bottomMat);
    pelvis.position.y = 0.88;
    rig.add(pelvis);

    const shoeMat =
      outfit === 'suit_full' || outfit === 'suit_open' || outfit === 'trench_coat'
        ? dressShoeMat
        : activity === 'jog'
          ? neonSneakerMat
          : sneakerMat;

    function createLeg(side) {
      const hip = new THREE.Group();
      hip.position.set(side * 0.135, 0.86, 0);

      if (isLongPants) {
        const pant = new THREE.Mesh(pantLegGeo, bottomMat);
        pant.position.y = -0.39;
        pant.castShadow = true;
        hip.add(pant);
      } else {
        const shortLeg = new THREE.Mesh(shortLegGeo, bottomMat);
        shortLeg.position.y = -0.12;
        hip.add(shortLeg);

        const quad = new THREE.Mesh(quadGeo, pack.skinMat);
        quad.position.y = -0.26;
        hip.add(quad);

        const calf = new THREE.Mesh(calfGeo, pack.skinMat);
        calf.position.y = -0.6;
        hip.add(calf);

        const sock = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.054, 0.16, 10),
          whiteCottonMat
        );
        sock.position.y = -0.74;
        hip.add(sock);
      }

      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.position.set(0, -0.82, 0.055);
      hip.add(shoe);

      rig.add(hip);
      return hip;
    }

    const leftLeg = createLeg(-1);
    const rightLeg = createLeg(1);

    // Attach real 3D Shared Bike (Hellobike Blue or Meituan Yellow!) if this citizen is a cyclist!
    let bikeObj = null;
    if (activity === 'cycle') {
      // Mix Hellobike Blue & Meituan Yellow evenly in BOTH lane directions!
      const isBlue = (cfg.index + Math.floor(cfg.index / 2)) % 2 === 0;
      bikeObj = createNpcSharedBike(isBlue);
      rig.add(bikeObj.group);

      // Seat rider naturally on the bike saddle reaching forward to handlebars!
      torsoGroup.position.set(0, 1.54, -0.22);
      torsoGroup.rotation.x = 0.28;
      pelvis.position.set(0, 1.18, -0.32);
      leftLeg.position.set(-0.14, 1.15, -0.32);
      rightLeg.position.set(0.14, 1.15, -0.32);
      leftArm.rotation.x = -1.05;
      rightArm.rotation.x = -1.05;
      leftArm.rotation.z = -0.08;
      rightArm.rotation.z = 0.08;
    }

    const heightScale = activity === 'cycle' ? 1.0 : 1.0 + Math.random() * 0.12;
    rig.scale.setScalar(heightScale);

    root.position.set(cfg.x, cfg.y ?? GROUND_Y, cfg.z);
    group.add(root);

    const baseSpeed =
      activity === 'cycle'
        ? 5.8 + Math.random() * 2.4
        : activity === 'jog'
          ? 3.5 + Math.random() * 1.25
          : 1.35 + Math.random() * 0.95;

    pedestrians.push({
      root,
      rig,
      torsoGroup,
      leftLeg,
      rightLeg,
      leftArm,
      rightArm,
      bikeObj,
      activity,
      route: cfg.route,
      t: cfg.t,
      dir: cfg.dir ?? (Math.random() < 0.5 ? 1 : -1),
      lateralOffset: cfg.lateralOffset,
      walkSpeed: baseSpeed,
      phase: Math.random() * Math.PI * 2,
      voicePitch: 0.72 + Math.random() * 0.28,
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
      return { x: west - lateralOffset, z, y: GROUND_Y };
    }
    if (route === 'binjiang') {
      const z = -240 + t * 540;
      const { east } = getRiverBanks(z);
      return { x: east + lateralOffset, z, y: GROUND_Y };
    }
    if (route === 'nanjing') {
      const x = -215 - t * 530;
      const z = -60 + lateralOffset;
      return { x, z, y: GROUND_Y };
    }
    if (route === 'lujiazui') {
      const a = t * Math.PI * 2;
      const r = lateralOffset;
      return { x: 285 + Math.cos(a) * r, z: -35 + Math.sin(a) * r, y: GROUND_Y };
    }
    if (route === 'pier') {
      const z = BUND_PIER.z - 21 + t * 42;
      const { west } = getRiverBanks(z);
      return { x: west + lateralOffset, z, y: BUND_PIER.deckY };
    }
    // Century Avenue
    const dx = 635;
    const dz = 285;
    const len = Math.hypot(dx, dz);
    const nx = -dz / len;
    const nz = dx / len;
    const x = 315 + t * 410 + nx * lateralOffset;
    const z = -22 + t * 184 + nz * lateralOffset;
    return { x, z, y: GROUND_Y };
  }

  // =========================================================================
  // SPAWN 142 LIVELY CITIZENS: WALKERS + JOGGERS + SHARED-BIKE CYCLISTS!
  // Strict pedestrian-vehicle separation maintained across all corridors!
  // =========================================================================
  let idx = 0;

  // 1. The Bund Waterfront Promenade & Heritage Sidewalk (30 walkers + 14 joggers!)
  for (let i = 0; i < 44; i++) {
    const t = (i / 44 + Math.random() * 0.02) % 1;
    const isJog = i % 3 === 0;
    const lat = isJog
      ? 5.0 + Math.random() * 8.2 // Joggers run along wide scenic Bund promenade clear of lamp posts!
      : i % 10 < 7
        ? 4.5 + Math.random() * 9.0
        : 46 + Math.random() * 5;
    const p = evalRoutePos('bund', t, lat);
    spawnCitizen({ ...p, route: 'bund', t, lateralOffset: lat, activity: isJog ? 'jog' : 'walk', index: idx++ });
  }

  // 2. Nanjing East Road North & South Sidewalks (20 walkers + 8 joggers)
  for (let i = 0; i < 28; i++) {
    const t = Math.random();
    const side = i % 2 === 0 ? 1 : -1;
    const lat = side * (12.6 + Math.random() * 2.0);
    const isJog = i % 4 === 0;
    const p = evalRoutePos('nanjing', t, lat);
    spawnCitizen({ ...p, route: 'nanjing', t, lateralOffset: lat, activity: isJog ? 'jog' : 'walk', index: idx++ });
  }

  // 3. Lujiazui Binjiang Riverside Promenade & Park (14 walkers + 10 joggers!)
  for (let i = 0; i < 24; i++) {
    const t = Math.random();
    const isJog = i % 5 < 2;
    const lat = isJog ? 7 + Math.random() * 12 : i % 4 < 3 ? 6 + Math.random() * 15 : 52 + Math.random() * 4.5;
    const p = evalRoutePos('binjiang', t, lat);
    spawnCitizen({ ...p, route: 'binjiang', t, lateralOffset: lat, activity: isJog ? 'jog' : 'walk', index: idx++ });
  }

  // 4. Mingzhu Roundabout Garden / Sidewalk & Century Ave Sidewalks (12 walkers + 6 joggers)
  for (let i = 0; i < 18; i++) {
    const route = i < 9 ? 'lujiazui' : 'century';
    const t = Math.random();
    const isJog = i % 3 === 0;
    const lat =
      route === 'lujiazui'
        ? (i % 2 === 0 ? 22 + Math.random() * 9 : 58 + Math.random() * 3.5)
        : (i % 2 === 0 ? 1 : -1) * (17.5 + Math.random() * 2.8);
    const p = evalRoutePos(route, t, lat);
    spawnCitizen({ ...p, route, t, lateralOffset: lat, activity: isJog ? 'jog' : 'walk', index: idx++ });
  }

  // 5. Bund Cruise Pier Boarding Tourists (10 walkers)
  for (let i = 0; i < 10; i++) {
    const t = (i / 10 + Math.random() * 0.05) % 1;
    const lat = 6 + Math.random() * 11;
    const p = evalRoutePos('pier', t, lat);
    spawnCitizen({ ...p, route: 'pier', t, lateralOffset: lat, activity: 'walk', index: idx++ });
  }

  // 6. DEDICATED NON-MOTORIZED BIKE LANES — 28 LIVE SHARED-BIKE CYCLISTS (哈啰蓝 & 美团黄)!
  // Bund Bike Lanes (just outside white lane barriers at west - 21.8 & west - 42.2)
  for (let i = 0; i < 10; i++) {
    const t = i / 10 + Math.random() * 0.04;
    const dir = i % 2 === 0 ? 1 : -1;
    const lat = dir > 0 ? 21.7 : 42.3;
    const p = evalRoutePos('bund', t, lat);
    spawnCitizen({ ...p, route: 'bund', t, dir, lateralOffset: lat, activity: 'cycle', index: idx++ });
  }
  // Nanjing East Road Bike Lanes (z = -51.4 & -68.6, cleanly inside outer bike strip!)
  for (let i = 0; i < 6; i++) {
    const t = i / 6 + Math.random() * 0.05;
    const dir = i % 2 === 0 ? 1 : -1;
    const lat = dir > 0 ? -9.1 : 9.1;
    const p = evalRoutePos('nanjing', t, lat);
    spawnCitizen({ ...p, route: 'nanjing', t, dir, lateralOffset: lat, activity: 'cycle', index: idx++ });
  }
  // Binjiang Avenue & Century Avenue Bike Lanes (Pudong side!)
  for (let i = 0; i < 8; i++) {
    const t = i / 8 + Math.random() * 0.05;
    const dir = i % 2 === 0 ? 1 : -1;
    const lat = dir > 0 ? 27.8 : 48.2;
    const p = evalRoutePos('binjiang', t, lat);
    spawnCitizen({ ...p, route: 'binjiang', t, dir, lateralOffset: lat, activity: 'cycle', index: idx++ });
  }
  for (let i = 0; i < 4; i++) {
    const t = i / 4 + Math.random() * 0.08;
    const dir = i % 2 === 0 ? 1 : -1;
    const lat = dir > 0 ? 15.6 : -15.6;
    const p = evalRoutePos('century', t, lat);
    spawnCitizen({ ...p, route: 'century', t, dir, lateralOffset: lat, activity: 'cycle', index: idx++ });
  }

  // Disable per-limb shadow casting on 142 pedestrians (~710 shadow draw calls saved every frame!)
  group.traverse((obj) => {
    if (obj.isMesh) obj.castShadow = false;
  });

  const isMobileDevice =
    /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (window.innerWidth <= 860 && navigator.maxTouchPoints > 0);
  const pedVisibleDist = isMobileDevice ? 165 : 260;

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
          if (playerActive && pPos) {
            const dPlayer = Math.hypot(ped.root.position.x - pPos.x, ped.root.position.z - pPos.z);
            const inView = dPlayer < pedVisibleDist;
            ped.root.visible = inView;
            if (!inView) continue;
          } else {
            ped.root.visible = true;
          }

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

          // Activity-Specific Animations: Walk vs Energetic Jog vs Shared-Bike Cycling!
          if (ped.activity === 'cycle' && ped.bikeObj) {
            const wheelSpin = ped.walkSpeed * clampedDt * 2.5;
            ped.bikeObj.frontWheel.rotation.x += wheelSpin;
            ped.bikeObj.rearWheel.rotation.x += wheelSpin;
            const pedal = time * 8.5 + ped.phase;
            ped.leftLeg.rotation.x = -0.55 + Math.sin(pedal) * 0.48;
            ped.rightLeg.rotation.x = -0.55 - Math.sin(pedal) * 0.48;
            ped.torsoGroup.rotation.z = Math.sin(pedal) * 0.04;
          } else if (ped.activity === 'jog') {
            const runCycle = time * (8.5 + ped.walkSpeed * 0.8) + ped.phase;
            const sw = Math.sin(runCycle);
            ped.leftLeg.rotation.x = sw * 0.88;
            ped.rightLeg.rotation.x = -sw * 0.88;
            ped.leftArm.rotation.x = -sw * 0.95 - 0.35;
            ped.rightArm.rotation.x = sw * 0.95 - 0.35;
            ped.torsoGroup.rotation.x = 0.16;
            ped.rig.position.y = Math.abs(Math.cos(runCycle)) * 0.14;
          } else {
            const sw = Math.sin(time * (4.4 + ped.walkSpeed) + ped.phase) * 0.46;
            ped.leftLeg.rotation.x = sw;
            ped.rightLeg.rotation.x = -sw;
            ped.leftArm.rotation.x = -sw * 0.65;
            ped.rightArm.rotation.x = sw * 0.65;
            ped.torsoGroup.rotation.x = 0;
            ped.rig.position.y = 0;
          }

          if (playerActive) {
            // Politely step aside whenever the civilized Shanghai Sightseeing Bus glides nearby!
            const bPos = playerInfo?.busPos;
            if (bPos) {
              const bdx = ped.root.position.x - bPos.x;
              const bdz = ped.root.position.z - bPos.z;
              const bDist = Math.hypot(bdx, bdz);
              if (bDist < 7.5 && bDist > 0.01) {
                const push = ((7.5 - bDist) / 7.5) * clampedDt * 5.2;
                ped.root.position.x += (bdx / bDist) * push;
                ped.root.position.z += (bdz / bDist) * push;
              }
            }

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
            if (ped.activity === 'cycle') {
              ped.leftArm.rotation.x = -1.05;
              ped.rightArm.rotation.x = -1.05;
            }
            ped.state = 'walking';
            ped.chatCooldown = 4.0;
          }
        }
      }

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
