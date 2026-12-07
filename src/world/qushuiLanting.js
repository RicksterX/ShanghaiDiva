import * as THREE from 'three';
import { GROUND_Y, QUSHUI, QUSHUI_ELEVATOR, getQuShuiLevelY, registerCollider } from './config.js';
import { createRealisticHuman, createDetailedHead } from './humanFactory.js';
import { playNeuralVoice } from '../audio/voicePlayer.js';

function createZenSignTexture(title, sub = '', bg = '#1c1510', fg = '#f6dfb0', accent = '#d4a65a') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = fg;
  ctx.font = 'bold 40px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, sub ? 60 : 80);
  if (sub) {
    ctx.fillStyle = accent;
    ctx.font = '600 21px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillText(sub, 256, 114);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Neo-Chinese Ink-Wash Mountain & Golden Moon Feature Screen Texture for Lobby Reception Backdrop
function createZenLandscapeWallTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm parchment-silk amber backlit gradient (clean, uniform luxury glow with no bright dot!)
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#2a1f16');
  bg.addColorStop(0.45, '#59422c');
  bg.addColorStop(0.85, '#8f6b43');
  bg.addColorStop(1, '#c99c5e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Layered misty Chinese ink-wash mountain silhouettes
  const layers = [
    { col: 'rgba(42, 32, 24, 0.45)', baseY: 310, amp: 95, freq: 0.0055, ph: 0.4 },
    { col: 'rgba(28, 21, 16, 0.68)', baseY: 365, amp: 80, freq: 0.0075, ph: 1.9 },
    { col: 'rgba(16, 12, 10, 0.88)', baseY: 425, amp: 58, freq: 0.0095, ph: 3.2 }
  ];
  for (const ly of layers) {
    ctx.fillStyle = ly.col;
    ctx.beginPath();
    ctx.moveTo(0, 512);
    for (let x = 0; x <= 1024; x += 16) {
      const y = ly.baseY - Math.abs(Math.sin(x * ly.freq + ly.ph)) * ly.amp - Math.sin(x * ly.freq * 2.1) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1024, 512);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle gold frame & calligraphy brand title
  ctx.strokeStyle = '#e5b869';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 996, 484);
  ctx.fillStyle = '#fff0cb';
  ctx.font = 'bold 58px "PingFang SC", "Songti SC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('曲 水 兰 亭', 512, 108);
  ctx.fillStyle = '#e5c17b';
  ctx.font = '600 22px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('QU SHUI LAN TING · SHANGHAI THERMAL RESORT', 512, 146);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const QUSHUI_DIALOGUES = {
  concierge: {
    label: '迎宾礼宾',
    pitch: 1.12,
    lines: [
      '晚上好贵宾，欢迎光临曲水兰亭！您的智能手环已备好，请这边换鞋入内。',
      '一楼是挑高汤泉与干湿蒸，二楼海鲜水果全天不限量，祝您度过惬意时光！',
      '贵宾您好，东北角有直达电梯可以自由前往二楼美食区和四楼篝火露台哦。'
    ]
  },
  attendant: {
    label: '浴场服务生',
    pitch: 1.05,
    lines: [
      '贵宾您好，刚烘好的热毛巾和一次性浴服都备好了，有需要随时叫我。',
      '旁边就是戴森洗护梳妆区，洗完澡记得去二楼吃车厘子和现开海胆哦！',
      '您好，地面有恒温地暖，小心脚下湿滑，祝您泡汤愉快！'
    ]
  },
  changer: {
    label: '更衣区客人',
    pitch: 0.96,
    lines: [
      '这儿的双层智能更衣柜真方便，手环一碰就开，地板还是暖烘烘的地暖！',
      '刚泡完澡浑身轻松，换身浴服赶紧上二楼实现榴莲和牡丹虾自由！',
      '戴森吹风机配海蓝之谜护肤品，这配置在上海洗浴界真是天花板了。'
    ]
  },
  soaker: {
    label: '汤池客人',
    pitch: 1.0,
    lines: [
      '哇，这个汤池水温刚刚好，水下灯光一打太治愈了，根本不想出去！',
      '在上海忙了一周，来曲水兰亭泡个碳酸泉，简直像出国度假一样舒服！',
      '头顶这挑高木格栅天花真气派，一边泡汤一边看大屏电视太惬意了。'
    ]
  },
  sauna: {
    label: '干蒸房客人',
    pitch: 0.9,
    lines: [
      '哎你们听说了吗？刚才干蒸房门口好像有暴露狂出没，吓我一跳！',
      '小伙子，练的挺好啊，让我看看下面不？',
      '刚看见个不围毛巾到处晃悠的暴露狂，快叫经理来管管吧！',
      '呼……这芬兰干蒸太解乏了，出一身透汗再去旁边冲个冷水池，绝了！'
    ]
  },
  scrub_master: {
    label: '搓澡师傅',
    pitch: 0.84,
    lines: [
      '老板，这力度合适吗？咱用的是高阶红酒牛奶助浴，搓完皮肤滑溜溜的！',
      '来，放松躺好，再给您按按肩颈，保证您今晚睡个好觉！',
      '咱曲水兰亭的恒温玉石床都是单人独立隔断，舒服又私密！'
    ]
  },
  diner: {
    label: '美食区食客',
    pitch: 1.02,
    lines: [
      '这牡丹虾、海胆和车厘子也太新鲜了，泡完澡穿着浴衣吃顿海鲜自助简直人生巅峰！',
      '来来来干杯！现煎和牛配冰镇白葡萄酒，今天不回去了，晚上直接住四楼！',
      '榴莲都是现开的金枕，甜得像冰淇淋一样，再去拿两盘三文鱼和哈根达斯！'
    ]
  },
  waiter: {
    label: '餐厅服务员',
    pitch: 1.08,
    lines: [
      '贵宾您好，小心烫哦！刚出锅的现煮海鲜粥和现煎和牛铁板烧为您端来了。',
      '酒水吧台有现调鸡尾酒和精酿啤酒，需要帮您续一杯冰镇香槟吗？',
      '祝您用餐愉快！水果岛刚补了一批新鲜车厘子和晴王葡萄，欢迎品尝！'
    ]
  },
  robot: {
    label: '传菜机器人',
    pitch: 1.38,
    lines: [
      '滴——曲水兰亭智能传菜员为您服务，请慢用您的海胆刺身和金枕榴莲哦！',
      '滴滴，请让一让，本宝宝正在给圆桌贵宾配送鲜活大闸蟹和红酒！',
      '任务完成！祝各位贵宾吃好喝好，记得去三楼电竞和汗蒸区玩耍哦！'
    ]
  },
  gamer: {
    label: '电竞黑房玩家',
    pitch: 0.94,
    lines: [
      '快上快上！五杀拿下了！泡完汤泉来曲水兰亭开黑手感简直丝滑！',
      '这高配主机加霓虹氛围，比外面网咖舒服十倍，打完这局去喝杯特调！',
      '等会儿咱们再去旁边打两局美式台球和迷你保龄球！'
    ]
  },
  sports: {
    label: '潮玩休闲客人',
    pitch: 0.98,
    lines: [
      '漂亮！一杆进洞！这室内模拟高尔夫打起来真过瘾！',
      '刚在美式台球桌赢了两局，曲水兰亭三楼简直是年轻人的快乐老家。'
    ]
  },
  ktv: {
    label: 'KTV棋牌客人',
    pitch: 1.06,
    lines: [
      '自摸清一色！哈哈今晚聚会太开心了，唱完这首我们下二楼吃夜宵！',
      '杜比音效包厢隔音真好，来点一首《舞娘》嗨起来！'
    ]
  },
  sauna3: {
    label: '主题汗蒸客人',
    pitch: 1.04,
    lines: [
      '刚从喜马拉雅盐砖房出来，再钻进零下五度冰雪屋，冰火两重天太绝了！',
      '星空窑洞和木质树屋休息格拍照好出片，躺在这儿看书太治愈了。'
    ]
  },
  spa: {
    label: '4F SPA理疗师',
    pitch: 1.14,
    lines: [
      '贵宾您好，泰式古法芳疗静音套房已为您点好檀香精油，请轻步入内。',
      '四楼全程采用静音设计，理疗后还为您准备了温热的手工桂花茶歇。'
    ]
  },
  foot: {
    label: '影院足道客人',
    pitch: 0.92,
    lines: [
      '躺在零重力真皮沙发上，一边看巨幕电影一边做头等舱足道，舒服得快睡着了……',
      '四楼真的太安静了，晚上打算直接睡旁边的静音太空舱！'
    ]
  },
  terrace4: {
    label: '4F 篝火露台贵宾',
    pitch: 0.96,
    lines: [
      '吹着黄浦江的晚风，烤着恒温篝火喝一杯单一麦芽威士忌，这夜景无敌了！',
      '从曲水兰亭四楼露台看南外滩和陆家嘴，感觉整座上海都在脚下。'
    ]
  }
};

// Luxury Polished Large-Format Veined Marble Floor Texture for 1F Bathing Hall & Lobby (大理石地面!)
function createMarbleFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm polished ivory-taupe stone tile base
  const g = ctx.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#ddd4c6');
  g.addColorStop(0.5, '#cec2b1');
  g.addColorStop(1, '#d8cebe');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle organic flowing marble veining
  let seed = 42197;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 36; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 250, 242, 0.35)' : 'rgba(98, 82, 68, 0.16)';
    ctx.lineWidth = 1.2 + rnd() * 4.2;
    ctx.beginPath();
    let x = rnd() * 512;
    let y = rnd() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rnd() - 0.35) * 130;
      y += (rnd() - 0.5) * 95;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Crisp 2x2 large-format marble slab joints with delicate bronze inlay sheen
  ctx.strokeStyle = 'rgba(135, 112, 82, 0.38)';
  ctx.lineWidth = 3;
  for (let p = 0; p < 512; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reference-Matched Warm Mocha-Beige Veined Luxury Marble Stone Wall Texture
function createVeinedMarbleTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Rich warm taupe/mocha travertine marble base
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#847160');
  grad.addColorStop(0.5, '#6e5c4c');
  grad.addColorStop(1, '#7c6957');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Organic flowing cream & dark-umber marble veins
  let seed = 88421;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 42; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(235, 220, 200, 0.16)' : 'rgba(42, 30, 22, 0.18)';
    ctx.lineWidth = 1.5 + rnd() * 5.5;
    ctx.beginPath();
    let x = rnd() * 512;
    let y = rnd() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s++) {
      x += (rnd() - 0.35) * 140;
      y += (rnd() - 0.5) * 90;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Subtle architectural stone slab joints
  ctx.strokeStyle = 'rgba(38, 28, 20, 0.28)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  for (let x = 0; x < 512; x += 256) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reference-Matched Geometric Coffered Slatted Timber Ceiling Texture (几何木格栅藻井天花!)
function createSlattedCeilingTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Deep recessed shadow backing
  ctx.fillStyle = '#2d2520';
  ctx.fillRect(0, 0, 512, 512);

  // Diagonal slatted light-wood louvers in 4 coffered quadrants
  ctx.strokeStyle = '#c8b8a6';
  ctx.lineWidth = 5;
  for (let i = -512; i < 1024; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  // Heavy dark timber architectural coffer beams framing the diagonal slats
  ctx.strokeStyle = '#4a3c32';
  ctx.lineWidth = 24;
  ctx.strokeRect(12, 12, 488, 488);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(512, 512);
  ctx.moveTo(512, 0);
  ctx.lineTo(0, 512);
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  // Warm recessed inner cove glow lines
  ctx.strokeStyle = 'rgba(255, 224, 170, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 464, 464);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reference-Matched Tall Illuminated Vertical Frosted-Glass Wall Lightbox Texture
function createVerticalLightboxTexture() {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 384;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#c8baa8');
  g.addColorStop(0.55, '#f2dfc2');
  g.addColorStop(1, '#fff1cf');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 160, 384);

  // Soft floating warm amber botanical / lantern orbs inside the frosted panel
  const orbs = [[50, 150, 16, '#c86a28'], [105, 195, 14, '#b84a20'], [62, 255, 18, '#d98236'], [110, 290, 12, '#a6421c']];
  for (const [ox, oy, or, col] of orbs) {
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.arc(ox, oy, or, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#5c4a3c';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 152, 376);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reference-Matched Poolside HD Scenic TV Screen Texture (池畔风景电视大屏!)
function createPoolsideScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 288;
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, 180);
  sky.addColorStop(0, '#4ea8de');
  sky.addColorStop(1, '#bde0fe');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 180);
  ctx.fillStyle = '#2d6a4f';
  ctx.fillRect(0, 175, 512, 113);
  // Cherry blossom canopy silhouette (matches the scenic TV in the reference photo!)
  const blossoms = [[140, 120, 75, '#ffb3c6'], [240, 105, 88, '#ffc8dd'], [350, 125, 72, '#ffafcc'], [290, 150, 60, '#ffe5ec']];
  for (const [bx, by, br, col] of blossoms) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#14161c';
  ctx.lineWidth = 14;
  ctx.strokeRect(0, 0, 512, 288);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Traditional Neo-Chinese / Onsen Split Fabric Curtain Texture (布艺门帘: 男汤 / 女汤)
function createNorenTexture(bg = '#1c2b40', accent = '#d9bc8a') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Minimalist luxury woven linen base with gentle top-to-bottom drape shading
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, bg);
  g.addColorStop(1, '#121216');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);
  ctx.globalAlpha = 0.24;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);
  ctx.globalAlpha = 1.0;

  // Fine horizontal & vertical natural linen weave grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.032)';
  for (let y = 0; y < 512; y += 5) ctx.fillRect(0, y, 256, 1.5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.045)';
  for (let x = 0; x < 256; x += 8) ctx.fillRect(x, 0, 1, 512);

  // Ultra-minimalist whisper-thin champagne-gold hem accent near bottom (zero text, pure Kyoto/Aman zen!)
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(20, 474, 216, 3);
  ctx.globalAlpha = 0.22;
  ctx.fillRect(20, 482, 216, 1.5);
  ctx.globalAlpha = 1.0;

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Relaxed Bather Soaking Shoulder-Deep in Thermal Pool (泡池里泡浴的客人 + 头顶温泉白毛巾!)
function createPoolSoaker(skinColor = 0xf0c6a2, hasTowel = true) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.45 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1717, roughness: 0.78 });
  const towelMat = new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.85 });

  // Shoulders & upper chest emerging calmly from the warm thermal water + 3D Detailed Head!
  const shoulders = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.24, 4, 8), skinMat);
  shoulders.rotation.z = Math.PI * 0.5;
  shoulders.position.y = 0.08;
  const head = createDetailedHead({ isFemale: !hasTowel, skinColor, hairColor: 0x1a1717, includeNeck: false });
  head.position.y = 0.34;
  g.add(shoulders, head);

  if (hasTowel) {
    // Classic folded white onsen towel resting on top of head!
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.16), towelMat);
    towel.position.set(0, 0.49, 0);
    g.add(towel);
  }
  return g;
}

// Seated Bathhouse Guest Wearing Spa Bathrobe / Yukata at 2F Dining Table (穿浴衣吃饭的客人!)
function createSeatedRobedDiner(robeColor = 0xf2eadc, skinColor = 0xf0c6a2) {
  const g = new THREE.Group();
  const robeMat = new THREE.MeshStandardMaterial({ color: robeColor, roughness: 0.72 });
  const sashMat = new THREE.MeshStandardMaterial({ color: 0xb89660, roughness: 0.65 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.52 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1717, roughness: 0.8 });

  // Dining chair seat & backrest
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x3b2c24, roughness: 0.55 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.5), chairMat);
  seat.position.set(0, 0.46, -0.05);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.08), chairMat);
  back.position.set(0, 0.76, -0.28);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, 0.44, 8), new THREE.MeshStandardMaterial({ color: 0xc99c58, metalness: 0.75, roughness: 0.3 }));
  leg.position.set(0, 0.22, -0.05);
  g.add(seat, back, leg);

  // Robed seated torso + waist sash + lap
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.56, 10), robeMat);
  torso.position.set(0, 0.78, -0.04);
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.2, 0.08, 10), sashMat);
  sash.position.set(0, 0.66, -0.04);
  const lap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.44), robeMat);
  lap.position.set(0, 0.55, 0.14);
  const head = createDetailedHead({
    isFemale: robeColor === 0xf2dde2 || robeColor === 0xf2eadc,
    skinColor,
    hairColor: 0x1a1717,
    includeNeck: false
  });
  head.position.set(0, 1.18, -0.04);
  // Arms reaching forward toward the dishes & wine glass
  for (const sx of [-0.21, 0.21]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.36, 4, 8), robeMat);
    arm.position.set(sx, 0.84, 0.16);
    arm.rotation.x = -1.05;
    g.add(arm);
  }
  g.add(torso, sash, lap, head);
  return g;
}

// Smart Multi-Tier Food Delivery Robot (Pudu / BellaBot Style 智能传菜机器人!)
function createFoodDeliveryRobot() {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.24, metalness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1e28, roughness: 0.42, metalness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a65a, roughness: 0.3, metalness: 0.75 });
  const cyanGlowMat = new THREE.MeshBasicMaterial({ color: 0x38f2ff });

  // Rolling motorized base with glowing cyan LED ring
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.26, 16), darkMat);
  base.position.y = 0.14;
  const baseLed = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 6, 20), cyanGlowMat);
  baseLed.rotation.x = Math.PI * 0.5;
  baseLed.position.y = 0.14;
  g.add(base, baseLed);

  // Twin sleek side pillars supporting 3 illuminated food delivery trays
  for (const sx of [-0.24, 0.24]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.05, 0.14), whiteMat);
    pillar.position.set(sx, 0.76, -0.06);
    g.add(pillar);
  }
  const dishColors = [0xff595e, 0xffca3a, 0x8ac926, 0xff924c];
  for (let t = 0; t < 3; t++) {
    const ty = 0.46 + t * 0.29;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.42), whiteMat);
    tray.position.set(0, ty, 0.02);
    const trayRim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.02, 0.44), goldMat);
    trayRim.position.set(0, ty - 0.01, 0.02);
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.12, 0.06, 10),
      new THREE.MeshStandardMaterial({ color: dishColors[t % dishColors.length], roughness: 0.4 })
    );
    plate.position.set(t % 2 === 0 ? -0.08 : 0.08, ty + 0.05, 0.02);
    g.add(tray, trayRim, plate);
  }

  // Cute Digital Face Display Screen on Top ("^ ‿ ^" smiling robot face!)
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.22), whiteMat);
  headBox.position.set(0, 1.38, -0.02);
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 256;
  faceCanvas.height = 128;
  const fctx = faceCanvas.getContext('2d');
  fctx.fillStyle = '#0c1322';
  fctx.fillRect(0, 0, 256, 128);
  fctx.fillStyle = '#42f5ff';
  fctx.font = 'bold 64px sans-serif';
  fctx.textAlign = 'center';
  fctx.textBaseline = 'middle';
  fctx.fillText('^ ‿ ^', 128, 66);
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const faceScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.2),
    new THREE.MeshBasicMaterial({ map: faceTex })
  );
  faceScreen.position.set(0, 1.38, 0.095);
  g.add(headBox, faceScreen);

  return g;
}

// Towel-Wrapped Guest Changing Clothes in Locker Room (裹着毛巾换衣服的人!)
function createTowelChangingGuest(isFemale = false, skinColor = 0xf0c6a2) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.5 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1717, roughness: 0.78 });
  const towelMat = new THREE.MeshStandardMaterial({ color: isFemale ? 0xfff4f0 : 0xf6f6f2, roughness: 0.85 });

  // Bare lower legs & spa slippers
  for (const sx of [-0.1, 0.1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.72, 8), skinMat);
    leg.position.set(sx, 0.36, 0);
    g.add(leg);
  }

  // Upper torso + wrapped bath towel (waist wrap for men, chest-to-knee bath wrap for women)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.54, 10), skinMat);
  torso.position.y = 1.12;
  g.add(torso);

  const towelWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(isFemale ? 0.19 : 0.175, isFemale ? 0.22 : 0.2, isFemale ? 0.82 : 0.46, 12),
    towelMat
  );
  towelWrap.position.y = isFemale ? 0.92 : 0.72;
  g.add(towelWrap);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.138, 10, 10), skinMat);
  head.position.y = 1.54;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.145, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 1.57;
  g.add(head, hair);

  // Animated arms reaching toward locker / changing clothes
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.22, 1.32, 0);
  const lMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.44, 4, 8), skinMat);
  lMesh.position.set(0, -0.22, 0.08);
  leftArm.add(lMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.22, 1.32, 0);
  const rMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.44, 4, 8), skinMat);
  rMesh.position.set(0, -0.22, 0.12);
  rightArm.add(rMesh);

  g.add(leftArm, rightArm);
  return { group: g, leftArm, rightArm };
}

// Walking Luxury Spa Attendant / Service Staff (High-Craft Realistic Human + Neo-Chinese Uniform & Brass Towel Tray!)
let qsStaffCounter = 0;
function createSpaAttendant(isFemale = false, skinColor = 0xebc09a) {
  const h = createRealisticHuman({
    isFemale,
    skinColor,
    hairColor: 0x1a1516,
    topColor: isFemale ? 0x4a2530 : 0x2c221d,
    bottomColor: 0x1a181a,
    accentColor: 0xd4a65a,
    outfit: 'uniform',
    variant: qsStaffCounter++
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd4a65a, roughness: 0.35, metalness: 0.65 });
  const towelMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.85 });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.3), trimMat);
  tray.position.set(0, 1.04, 0.34);
  const foldedTowel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.22), towelMat);
  foldedTowel.position.set(0, 1.12, 0.34);
  h.group.add(tray, foldedTowel);
  h.leftArm.rotation.x = -0.55;
  h.rightArm.rotation.x = -0.55;
  h.leftElbow.rotation.x = -0.65;
  h.rightElbow.rotation.x = -0.65;
  return { group: h.group, leftLeg: h.leftLeg, rightLeg: h.rightLeg };
}

// Interactive Bare Bathhouse Guest inside Finnish Dry Sauna (Realistic Human seated & standing poses!)
let qsSaunaCounter = 0;
function createSeatedSaunaGuest(isFemale = false, skinColor = 0xf0c6a2) {
  const v = qsSaunaCounter++;
  const g = new THREE.Group();
  const seated = createRealisticHuman({
    isFemale,
    skinColor,
    hairColor: 0x1a1717,
    bottomColor: 0xf4eee4,
    outfit: 'towel',
    pose: 'seated',
    variant: v,
    shadow: false
  });
  const standing = createRealisticHuman({
    isFemale,
    skinColor,
    hairColor: 0x1a1717,
    bottomColor: 0xf4eee4,
    outfit: 'towel',
    pose: 'standing',
    variant: v,
    shadow: true
  });
  standing.group.visible = false;
  g.add(seated.group, standing.group);
  return {
    group: g,
    seatGroup: seated.group,
    standGroup: standing.group,
    leftLeg: standing.leftLeg,
    rightLeg: standing.rightLeg,
    leftArm: standing.leftArm,
    rightArm: standing.rightArm
  };
}



// Compact Parked Luxury Sedan / SUV for Valet Drop-Off & VIP Parking Bays
function createParkedLuxuryCar(bodyColor = 0x151820, isSuv = false) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.2, metalness: 0.8 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f1826, roughness: 0.08, metalness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.85 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff4d6 });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2840 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.05, isSuv ? 0.82 : 0.64, 4.75), bodyMat);
  body.position.y = isSuv ? 0.72 : 0.58;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, isSuv ? 0.68 : 0.52, isSuv ? 2.65 : 2.15), glassMat);
  cabin.position.set(0, isSuv ? 1.42 : 1.12, -0.15);
  const headL = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.14, 0.08), headMat);
  headL.position.set(0, 0.62, 2.38);
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.08), tailMat);
  tailL.position.set(0, 0.66, -2.38);
  g.add(body, cabin, headL, tailL);

  const wGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.26, 10);
  wGeo.rotateZ(Math.PI * 0.5);
  for (const [wx, wz] of [[-1.02, 1.42], [1.02, 1.42], [-1.02, -1.42], [1.02, -1.42]]) {
    const w = new THREE.Mesh(wGeo, tireMat);
    w.position.set(wx, 0.35, wz);
    g.add(w);
  }
  return g;
}



let qsRobeCounter = 0;
function createRobeGuest(robeColor = 0xe8dfd0, skinColor = 0xf0c8a4) {
  const idx = qsRobeCounter++;
  const h = createRealisticHuman({
    isFemale: idx % 2 === 1,
    skinColor,
    hairColor: idx % 3 === 0 ? 0x1b1818 : 0x2c1d18,
    topColor: robeColor,
    bottomColor: robeColor,
    accentColor: 0xb89660,
    outfit: 'robe',
    variant: idx
  });
  return h.group;
}



// Realistic Bathhouse Guest Lying on Heated Jade Scrub Bed (搓澡床上的客人 — 支持仰卧 supine / 俯卧 prone!)
let qsLyingCounter = 0;
function createLyingBathGuest(skinColor = 0xf0c6a2, isFemale = false, prone = false) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.46, metalness: 0.04 });
  const towelMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.86 });

  // Detailed 3D Head resting on ergonomic spa neck bolster (face up for supine, turned comfortably to side for prone!)
  const head = createDetailedHead({ isFemale, skinColor, hairColor: 0x181515, variant: qsLyingCounter++, includeNeck: true });
  if (prone) {
    head.rotation.x = Math.PI * 0.5;
    head.rotation.z = 0.72;
    head.position.set(0, 0.13, -0.64);
  } else {
    head.rotation.x = -Math.PI * 0.5;
    head.position.set(0, 0.14, -0.62);
  }
  g.add(head);

  // Athletic sculpted upper torso & hips lying flat along Z
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(isFemale ? 0.15 : 0.175, 0.48, 6, 12),
    skinMat
  );
  torso.rotation.x = Math.PI * 0.5;
  torso.scale.set(1.18, 1.0, 0.72);
  torso.position.set(0, 0.125, -0.22);
  g.add(torso);

  if (!isFemale) {
    if (prone) {
      // Sculpted upper-back latissimus & shoulder deltoid contours for prone (俯卧) posture
      for (const sx of [-1, 1]) {
        const backLat = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), skinMat);
        backLat.scale.set(1.05, 0.52, 1.15);
        backLat.position.set(sx * 0.09, 0.215, -0.32);
        const delt = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), skinMat);
        delt.position.set(sx * 0.22, 0.15, -0.4);
        g.add(backLat, delt);
      }
    } else {
      // Sculpted male pectorals, deltoid shoulders & subtle abdominal contour for supine (仰卧) posture
      for (const sx of [-1, 1]) {
        const pec = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), skinMat);
        pec.scale.set(1.1, 0.55, 0.82);
        pec.position.set(sx * 0.082, 0.225, -0.35);
        const delt = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), skinMat);
        delt.position.set(sx * 0.22, 0.15, -0.4);
        g.add(pec, delt);
      }
      for (let r = 0; r < 2; r++) {
        for (const sx of [-1, 1]) {
          const ab = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), skinMat);
          ab.scale.set(1.15, 0.45, 0.85);
          ab.position.set(sx * 0.046, 0.222, -0.2 + r * 0.08);
          g.add(ab);
        }
      }
    }
  }

  // Naturally draped warm cotton spa towel across the waist/hips
  const hipTowel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.34), towelMat);
  hipTowel.position.set(0, 0.165, 0.06);
  g.add(hipTowel);

  // Athletic arms resting comfortably along sides (slightly bent forward when prone!)
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(isFemale ? 0.05 : 0.058, 0.52, 4, 8), skinMat);
    arm.rotation.x = Math.PI * 0.5;
    arm.position.set(sx * 0.25, 0.11, prone ? -0.24 : -0.16);
    g.add(arm);
  }

  // Sculpted thighs & calves extended smoothly down the heated jade bed
  for (const sx of [-1, 1]) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(isFemale ? 0.07 : 0.078, 0.32, 4, 8), skinMat);
    thigh.rotation.x = Math.PI * 0.5;
    thigh.position.set(sx * 0.115, 0.11, 0.32);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(isFemale ? 0.052 : 0.058, 0.32, 4, 8), skinMat);
    calf.rotation.x = Math.PI * 0.5;
    calf.position.set(sx * 0.11, 0.095, 0.68);
    g.add(thigh, calf);
  }

  return g;
}



// Standing Bathhouse Scrub Master (搓澡师傅) with waterproof apron & red scrub mitt!
function createScrubMaster(isFemale = false, skinColor = 0xe8ba94) {
  const g = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: isFemale ? 0xd46a88 : 0x3b485c, roughness: 0.65 });
  const apronMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.32, metalness: 0.15 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x222630, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1b1818, roughness: 0.8 });
  const mittMat = new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.6 }); // Iconic red 搓澡巾!

  // Legs
  for (const sx of [-0.11, 0.11]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.78, 8), pantsMat);
    leg.position.set(sx, 0.39, 0);
    g.add(leg);
  }

  // Torso + waterproof bathhouse apron
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), shirtMat);
  torso.position.set(0, 1.06, 0);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.76, 0.06), apronMat);
  apron.position.set(0, 0.86, 0.14);
  g.add(torso, apron);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), skinMat);
  head.position.set(0, 1.5, 0);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.148, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 1.53, 0);
  g.add(head, hair);

  // Animated Left & Right Scrubbing Arms reaching over the stone bed
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.26, 1.28, 0.04);
  const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.46, 4, 8), skinMat);
  lArm.position.set(0, -0.24, 0.12);
  lArm.rotation.x = -0.65;
  leftArmPivot.add(lArm);
  g.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.26, 1.28, 0.04);
  const rArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.46, 4, 8), skinMat);
  rArm.position.set(0, -0.24, 0.14);
  rArm.rotation.x = -0.78;
  // Iconic red bath scrub mitt on right hand!
  const mitt = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.09), mittMat);
  mitt.position.set(0, -0.44, 0.34);
  rightArmPivot.add(rArm, mitt);
  g.add(rightArmPivot);

  return { group: g, leftArmPivot, rightArmPivot };
}

export function buildQuShuiLanTing(scene, soundEngine = null) {
  const root = new THREE.Group();
  root.name = 'QuShuiLanTing';
  const { cx, cz, halfW, halfD, floor1H, floorH, floors } = QUSHUI; // 80m x 68m, Double-Height 10.4m 1F + 3x5.4m = 26.6m!
  const totalH = floor1H + floorH * (floors - 1);
  root.position.set(cx, GROUND_Y, cz);

  // Entire 4-floor interior auto-culls when player is > 135m away (zero outdoor GPU Draw Calls!)
  const interiorGroup = new THREE.Group();
  root.add(interiorGroup);

  // Shared Neo-Chinese Luxury Materials
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xebe3d5, roughness: 0.26, metalness: 0.12 });
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x252328, roughness: 0.62, metalness: 0.18 });
  const warmWoodMat = new THREE.MeshStandardMaterial({ color: 0x7b5436, roughness: 0.55, metalness: 0.08 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x452d1e, roughness: 0.6, metalness: 0.1 });
  const bronzeGoldMat = new THREE.MeshStandardMaterial({ color: 0xc99c58, roughness: 0.3, metalness: 0.78 });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffdfaa,
    emissive: 0xffc66e,
    emissiveIntensity: 1.3,
    roughness: 0.25
  });
  const softCeilingGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff0d2 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x8cc2d8,
    transparent: true,
    opacity: 0.26,
    roughness: 0.12,
    metalness: 0.55,
    side: THREE.DoubleSide
  });

  function addWall(parent, lx, ly, lz, w, h, d, mat, collide = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(lx, ly + h * 0.5, lz);
    parent.add(m);
    if (collide) {
      registerCollider(cx + lx, cz + lz, w * 0.5, d * 0.5, h, GROUND_Y + ly);
    }
    return m;
  }

  function addSign(parent, lx, ly, lz, w, h, rotY, title, sub = '', bg = '#1c1510', fg = '#f6dfb0', accent = '#d4a65a') {
    const tex = createZenSignTexture(title, sub, bg, fg, accent);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    m.position.set(lx, ly, lz);
    m.rotation.y = rotY;
    parent.add(m);
    return m;
  }

  // =========================================================================
  // 1. GRAND 4-STORY NEO-CHINESE EXTERIOR SHELL, VALET DROP-OFF & VIP PARKING!
  // =========================================================================
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(23.5, 0.22, 68), darkSlateMat);
  plaza.position.set(halfW + 11.4, 0.11, 0);
  root.add(plaza);

  // Valet Porte-Cochère Canopy + Warm Gold Columns
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(12, 0.7, 20), darkSlateMat);
  canopy.position.set(halfW + 5.8, 5.0, 0);
  root.add(canopy);
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.15, 20.2), warmGlowMat);
  canopyTrim.position.set(halfW + 5.8, 4.62, 0);
  root.add(canopyTrim);

  for (const pz of [-8.8, 8.8]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.0, 0.8), bronzeGoldMat);
    col.position.set(halfW + 10.6, 2.5, pz);
    root.add(col);
  }

  // --- DEDICATED VALET DROP-OFF LANE (尊享下客区) right under the Porte-Cochère! ---
  const dropCarpet = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.04, 15.0),
    new THREE.MeshStandardMaterial({ color: 0x5c1824, roughness: 0.75 })
  );
  dropCarpet.position.set(halfW + 2.4, 0.24, 0);
  root.add(dropCarpet);

  // Glowing gold driveway edge lines framing the drop-off lane
  for (const lxLine of [halfW + 4.8, halfW + 9.6]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 24.0), warmGlowMat);
    line.position.set(lxLine, 0.23, 0);
    root.add(line);
  }
  addSign(root, halfW + 11.0, 2.2, -10.8, 4.2, 1.05, Math.PI * 0.5, '尊享下客区', 'VALET DROP-OFF ZONE');

  // Parked Executive Black Luxury Sedan in the Drop-Off Lane!
  const dropCar = createParkedLuxuryCar(0x12151e, false);
  dropCar.position.set(halfW + 7.2, 0.22, -4.5);
  root.add(dropCar);

  // --- 4 EXCLUSIVE VIP PARKING BAYS (曲水兰亭专属 VIP 停车位 — South-East Forecourt!) ---
  const stripeMat = new THREE.MeshBasicMaterial({ color: 0xf4d58d });
  const stopMat = new THREE.MeshStandardMaterial({ color: 0xd9a846, roughness: 0.5 });
  const bayStartZ = 12.5;
  const baySpacing = 3.8;
  for (let b = 0; b <= 4; b++) {
    const sz = bayStartZ + b * baySpacing;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.03, 0.14), stripeMat);
    stripe.position.set(halfW + 17.5, 0.23, sz);
    root.add(stripe);
    if (b < 4) {
      const wheelStop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 2.2), stopMat);
      wheelStop.position.set(halfW + 15.0, 0.3, sz + baySpacing * 0.5);
      root.add(wheelStop);
    }
  }
  addSign(root, halfW + 14.4, 2.4, bayStartZ + 7.6, 5.2, 1.15, Math.PI * 0.5, '曲水兰亭 · VIP 专属停车位', 'RESERVED PARKING (空位可停)');
  // 2 Parked Luxury Guest Vehicles in Bays 1 & 4 (leaving Bays 2 & 3 open for the player's supercar!)
  const vipCar1 = createParkedLuxuryCar(0xb89660, false);
  vipCar1.position.set(halfW + 17.6, 0.22, bayStartZ + baySpacing * 0.5);
  vipCar1.rotation.y = -Math.PI * 0.5;
  const vipCar2 = createParkedLuxuryCar(0x182b48, true);
  vipCar2.position.set(halfW + 17.6, 0.22, bayStartZ + baySpacing * 3.5);
  vipCar2.rotation.y = -Math.PI * 0.5;
  root.add(vipCar1, vipCar2);

  // --- AUTOMATIC SENSING SLIDING GLASS ENTRANCE DOORS (自动感应玻璃移门!) ---
  const autoDoorGlassMat = new THREE.MeshStandardMaterial({
    color: 0xc2e6f5,
    transparent: true,
    opacity: 0.32,
    roughness: 0.08,
    metalness: 0.45,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  // Fixed bronze-framed outer sidelight glass panels (lz in [-5..-2.5] and [+2.5..+5])
  for (const szSide of [-3.75, 3.75]) {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.55, 2.45), autoDoorGlassMat);
    sideGlass.position.set(halfW, 2.38, szSide);
    const sideFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 2.55), bronzeGoldMat);
    sideFrameTop.position.set(halfW, 4.65, szSide);
    root.add(sideGlass, sideFrameTop);
  }
  // Overhead motion-sensor header bar
  const sensorBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 10.2), darkSlateMat);
  sensorBar.position.set(halfW, 4.78, 0);
  root.add(sensorBar);

  // Twin Automatic Sliding Glass Doors (lz in [-2.5..+2.5], slide wide open when player approaches!)
  const autoDoorL = new THREE.Group();
  autoDoorL.position.set(halfW + 0.08, 0, -1.25);
  const autoDoorR = new THREE.Group();
  autoDoorR.position.set(halfW + 0.08, 0, 1.25);
  for (const dg of [autoDoorL, autoDoorR]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.52, 2.48), autoDoorGlassMat);
    pane.position.y = 2.36;
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 2.46), bronzeGoldMat);
    goldBand.position.y = 1.45;
    const edgeStile = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.52, 0.08), bronzeGoldMat);
    edgeStile.position.set(0, 2.36, dg === autoDoorL ? 1.22 : -1.22);
    dg.add(pane, goldBand, edgeStile);
    root.add(dg);
  }
  let autoDoorOpen = 0;

  // Flanking Zen Reflection Ponds & Bamboo Groves outside the Grand Lobby
  const pondWaterMat = new THREE.MeshStandardMaterial({
    color: 0x1a5c6b,
    emissive: 0x0f3b48,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.4
  });
  const bambooMat = new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.7 });
  for (const side of [-1, 1]) {
    const pond = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.28, 19.5), pondWaterMat);
    pond.position.set(halfW + 6.5, 0.24, side * 21.5);
    root.add(pond);
    for (let b = 0; b < 6; b++) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.5 + (b % 3) * 0.8, 6), bambooMat);
      stalk.position.set(halfW + 3.0 + b * 1.3, 2.3, side * 30.8);
      root.add(stalk);
    }
  }

  // Grand Exterior Illuminated Signage
  addSign(root, halfW + 11.9, 5.95, 0, 13.5, 2.8, Math.PI * 0.5, '曲 水 兰 亭', 'QU SHUI LAN TING · 奢华汤泉度假村', '#1a120c', '#ffe9ba', '#e5b869');
  addSign(root, halfW + 0.65, totalH + 2.4, 0, 20.0, 3.8, Math.PI * 0.5, '曲 水 兰 亭 · 南外滩', '4F THERMAL SPA · BUFFET · LOUNGE', '#18110b', '#ffebb8', '#e8b962');
  addSign(root, 0, totalH + 2.4, -halfD - 0.65, 20.0, 3.8, Math.PI, '曲 水 兰 亭', 'QU SHUI LAN TING · SHANGHAI', '#18110b', '#ffebb8', '#e8b962');

  // Outer Perimeter Walls across all 4 Floors
  addWall(root, 0, 0, -halfD, halfW * 2, totalH, 0.8, darkSlateMat, true);
  addWall(root, 0, 0, halfD, halfW * 2, totalH, 0.8, darkSlateMat, true);
  addWall(root, -halfW, 0, 0, 0.8, totalH, halfD * 2, darkSlateMat, true);

  // East Facade: Double-Height 10.4m 1F has 10m wide grand lobby entrance (lz in [-5, +5])
  addWall(root, halfW, 0, -19.5, 0.8, floor1H, 29.0, marbleMat, true);
  addWall(root, halfW, 0, 19.5, 0.8, floor1H, 29.0, marbleMat, true);
  addWall(root, halfW, 5.2, 0, 0.8, floor1H - 5.2, 10.2, glassMat, false); // Upper glazed transom over grand entrance
  // 2F & 3F East glazed facade
  addWall(root, halfW, getQuShuiLevelY(1), 0, 0.6, floorH * 2, halfD * 2, glassMat, true);
  // 4F East Open-Air Rooftop Terrace Glass Balustrade
  addWall(root, halfW, getQuShuiLevelY(3), 0, 0.25, 1.25, halfD * 2, glassMat, true);

  // Vertical Bronze Louver Fins & Glowing Cornice Bands
  const louverGeo = new THREE.BoxGeometry(0.28, floor1H + floorH * 2 - 1.0, 0.24);
  for (let lz = -halfD + 2.5; lz <= halfD - 2.5; lz += 4.2) {
    if (Math.abs(lz) < 6.0) continue;
    const fin = new THREE.Mesh(louverGeo, bronzeGoldMat);
    fin.position.set(halfW + 0.55, (floor1H + floorH * 2) * 0.5, lz);
    root.add(fin);
  }
  for (let f = 1; f <= 4; f++) {
    const bandY = getQuShuiLevelY(f);
    const bandE = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, halfD * 2 + 0.8), warmGlowMat);
    bandE.position.set(halfW + 0.55, bandY, 0);
    root.add(bandE);
    const bandS = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.8, 0.22, 0.35), warmGlowMat);
    bandS.position.set(0, bandY, halfD + 0.45);
    root.add(bandS);
  }

  // Roof Canopy over 4F Indoor Zone (leaves East terrace lx > 18 open-air!)
  const roofIndoor = new THREE.Mesh(new THREE.BoxGeometry(58.5, 0.55, halfD * 2 + 0.8), darkSlateMat);
  roofIndoor.position.set(-11.0, totalH + 0.28, 0);
  root.add(roofIndoor);

  // =========================================================================
  // 2. FLOOR SLABS (1F WET ZONE MARBLE + LOBBY & LOCKER ROOMS SOLID HARDWOOD!) & STAIRCASE
  // =========================================================================
  function createSolidWoodFloorTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8b623f';
    ctx.fillRect(0, 0, 512, 512);
    const plankCount = 8;
    const plankH = 512 / plankCount;
    const tones = ['#966b46', '#8a5f3c', '#9e734d', '#825836', '#926742', '#875c39'];
    for (let r = 0; r < plankCount; r++) {
      const y = r * plankH;
      const offset = (r % 2) * 180 + (r % 3) * 60;
      for (let seg = -1; seg <= 2; seg++) {
        const x = seg * 256 + (offset % 256) - 128;
        ctx.fillStyle = tones[(r * 3 + seg + 6) % tones.length];
        ctx.fillRect(x, y + 1, 255, plankH - 2);
        // Fine natural woodgrain fibers
        ctx.strokeStyle = 'rgba(46, 26, 12, 0.14)';
        ctx.lineWidth = 1.2;
        for (let g = 0; g < 6; g++) {
          const gy = y + 8 + g * ((plankH - 14) / 6);
          ctx.beginPath();
          ctx.moveTo(x, gy);
          ctx.bezierCurveTo(x + 85, gy + (g % 2 ? 2.5 : -2.5), x + 170, gy - (g % 2 ? 2 : -2), x + 255, gy);
          ctx.stroke();
        }
        // Subtle vertical butt-joint seam
        ctx.fillStyle = 'rgba(34, 20, 10, 0.45)';
        ctx.fillRect(x, y, 2, plankH);
      }
      // Crisp horizontal plank bevel seam
      ctx.fillStyle = 'rgba(34, 20, 10, 0.5)';
      ctx.fillRect(0, y, 512, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(9, 18);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const marbleFloorMat = new THREE.MeshStandardMaterial({
    map: createMarbleFloorTexture(),
    roughness: 0.18,
    metalness: 0.14
  });
  const solidWoodFloorMat = new THREE.MeshStandardMaterial({
    map: createSolidWoodFloorTexture(),
    roughness: 0.36,
    metalness: 0.08
  });
  const floorColors = [0xdfd5c5, 0x332720, 0x1d1b28, 0x2a231e];
  for (let f = 0; f < floors; f++) {
    const fy = getQuShuiLevelY(f);
    const fMat =
      f === 0
        ? marbleFloorMat
        : new THREE.MeshStandardMaterial({
            color: floorColors[f],
            roughness: 0.45,
            metalness: 0.1
          });

    if (f === 0) {
      // Wet Bathing Zone (lx in [-39.6, +8.0]) keeps waterproof veined marble;
      // Dry Locker Rooms + 1F Welcome Lobby (lx in [+8.0, +39.6]) feature warm solid hardwood plank flooring!
      const wetSlab = new THREE.Mesh(new THREE.BoxGeometry(47.6, 0.24, halfD * 2 - 0.8), marbleFloorMat);
      wetSlab.position.set(-15.8, 0.1, 0);
      const dryWoodSlab = new THREE.Mesh(new THREE.BoxGeometry(31.6, 0.24, halfD * 2 - 0.8), solidWoodFloorMat);
      dryWoodSlab.position.set(23.8, 0.1, 0);
      root.add(wetSlab, dryWoodSlab);
    } else {
      // Main floor South of stairwell (lz in [-25.0, +33.6]), split cleanly around the Flush NE Wall Elevator Shaft (lx in [33.7, 37.9], lz in [-24.7, -20.5])!
      const mainWest = new THREE.Mesh(new THREE.BoxGeometry(73.3, 0.26, 58.6), fMat);
      mainWest.position.set(-2.95, fy - 0.12, 4.3);
      const mainEast = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.26, 58.6), fMat);
      mainEast.position.set(38.75, fy - 0.12, 4.3);
      const elevSouth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.26, 54.1), fMat);
      elevSouth.position.set(35.8, fy - 0.12, 6.55);
      root.add(mainWest, mainEast, elevSouth);

      // West & East Stair Landings (lz in [-33.6, -25.0])
      const westLand = new THREE.Mesh(new THREE.BoxGeometry(27.6, 0.26, 8.6), fMat);
      westLand.position.set(-25.8, fy - 0.12, -29.3);
      const eastLand = new THREE.Mesh(new THREE.BoxGeometry(23.6, 0.26, 8.6), fMat);
      eastLand.position.set(27.8, fy - 0.12, -29.3);
      root.add(westLand, eastLand);

      if (f === 1 || f === 3) {
        const stripB = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.26, 3.4), fMat);
        stripB.position.set(2.0, fy - 0.12, -27.0);
        root.add(stripB);
      } else {
        const stripA = new THREE.Mesh(new THREE.BoxGeometry(28.0, 0.26, 3.4), fMat);
        stripA.position.set(2.0, fy - 0.12, -30.5);
        root.add(stripA);
      }
    }

    // Soft warm recessed ceiling light strips on every floor
    if (f < 3) {
      const ceilY = getQuShuiLevelY(f + 1) - 0.28;
      for (const lz of [-18, 0, 18]) {
        const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(58, 0.08, 0.5), softCeilingGlowMat);
        lightStrip.position.set(0, ceilY, lz);
        interiorGroup.add(lightStrip);
      }
    }
  }

  // 3 Grand Zen Marble Stair Flights (1F->2F climbs 10.4m double-height; 2F->3F & 3F->4F climb 5.4m!)
  const stepMat = new THREE.MeshStandardMaterial({ color: 0x3b312a, roughness: 0.45 });
  for (let f = 0; f < 3; f++) {
    const isRampA = f === 0 || f === 2;
    const laneZ = isRampA ? -30.5 : -27.0;
    const yStart = getQuShuiLevelY(f);
    const yEnd = getQuShuiLevelY(f + 1);
    const rise = yEnd - yStart;
    const rLen = Math.hypot(28.0, rise);
    const slopeAng = (isRampA ? -1 : 1) * Math.atan2(rise, 28.0);

    const soffit = new THREE.Mesh(new THREE.BoxGeometry(rLen + 0.4, 0.34, 3.2), darkWoodMat);
    soffit.position.set(2.0, yStart + rise * 0.5 - 0.34, laneZ);
    soffit.rotation.z = slopeAng;
    root.add(soffit);

    const stepsCount = 32;
    for (let s = 0; s < stepsCount; s++) {
      const t = (s + 0.5) / stepsCount;
      const sx = isRampA ? 16.0 - t * 28.0 : -12.0 + t * 28.0;
      const sy = yStart + t * rise;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(28.0 / stepsCount + 0.1, 0.3, 3.1), stepMat);
      tread.position.set(sx, sy - 0.15, laneZ);
      root.add(tread);
    }

    const rail = new THREE.Mesh(new THREE.BoxGeometry(rLen, 0.09, 0.09), warmGlowMat);
    rail.position.set(2.0, yStart + rise * 0.5 + 0.95, isRampA ? -28.9 : -25.4);
    rail.rotation.z = slopeAng;
    root.add(rail);
  }

  // --- ENCLOSED STAIRWELL ARCHITECTURAL WALLS & FRAMED DOORWAYS ON ALL 4 FLOORS (封闭式楼梯间!) ---
  // 1) Center dividing wall between Ramp A & Ramp B flights (1F -> 4F)
  addWall(root, 2.0, 0, -28.75, 27.6, getQuShuiLevelY(3), 0.34, marbleMat, true);
  // 2) Solid roof capping the 4F stairwell
  const stairRoof = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 + 0.4, 0.5, 9.4), darkSlateMat);
  stairRoof.position.set(0, totalH + 0.28, -29.3);
  root.add(stairRoof);

  // 3) Full Floor-to-Ceiling Enclosed Stairwell Partition Wall along lz = -24.8 on ALL 4 Floors with 3.8m Framed Doorways!
  const stairDoors = [
    { f: 0, doorCx: 22.0, title: '1F 封闭楼梯间 · STAIRS ↑', sub: '↑ 2F 环球自助 · 3F 潮玩 · 4F SPA', inside: '1F 挑高迎宾大堂' },
    { f: 1, doorCx: -18.0, title: '2F 封闭楼梯间 · STAIRS', sub: '↑ 3F 电竞汗蒸 · ↓ 1F 大堂', inside: '2F 环球美食与社交层' },
    { f: 2, doorCx: 22.0, title: '3F 封闭楼梯间 · STAIRS', sub: '↑ 4F 奢华SPA · ↓ 2F 美食', inside: '3F 全能潮玩与汗蒸' },
    { f: 3, doorCx: -18.0, title: '4F 封闭楼梯间 · STAIRS ↓', sub: '↓ 返回 1F–3F 各楼层', inside: '4F 奢华SPA与篝火露台' }
  ];
  for (const sd of stairDoors) {
    const fy = getQuShuiLevelY(sd.f);
    const fHeight = sd.f === 0 ? floor1H : floorH;
    const doorW = 3.8;
    const doorH = 3.45;
    const dLeft = sd.doorCx - doorW * 0.5;
    const dRight = sd.doorCx + doorW * 0.5;

    const leftSpan = dLeft - (-halfW + 0.4);
    if (leftSpan > 0.2) addWall(root, -halfW + 0.4 + leftSpan * 0.5, fy, -24.8, leftSpan, fHeight, 0.44, marbleMat, true);
    const rightSpan = halfW - 0.4 - dRight;
    if (rightSpan > 0.2) addWall(root, dRight + rightSpan * 0.5, fy, -24.8, rightSpan, fHeight, 0.44, marbleMat, true);
    addWall(root, sd.doorCx, fy + doorH, -24.8, doorW + 0.2, fHeight - doorH, 0.46, marbleMat, false);

    // Bronze architectural door frame + warm gold header trim
    for (const sx of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, doorH, 0.54), bronzeGoldMat);
      jamb.position.set(sd.doorCx + sx * (doorW * 0.5 + 0.06), fy + doorH * 0.5, -24.8);
      interiorGroup.add(jamb);
    }
    const headerBar = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.36, 0.16, 0.56), warmGlowMat);
    headerBar.position.set(sd.doorCx, fy + doorH + 0.06, -24.8);
    interiorGroup.add(headerBar);

    addSign(interiorGroup, sd.doorCx, fy + doorH + 0.95, -24.48, 5.8, 1.3, 0, sd.title, sd.sub);
    addSign(interiorGroup, sd.doorCx, fy + doorH + 0.95, -25.12, 5.2, 1.2, Math.PI, sd.inside, '走出楼梯间 →');
  }

  // =========================================================================
  // 2B. WALKABLE INTERACTIVE 4-FLOOR LUXURY ELEVATOR (可步入直达电梯 1F–4F!)
  //     Located at (lx = 29.5, lz = -17.5), open walk-in entrance facing South (+Z)!
  // =========================================================================
  const elX = QUSHUI_ELEVATOR.lx;
  const elZ = QUSHUI_ELEVATOR.lz;
  const elHW = QUSHUI_ELEVATOR.halfW; // 1.9m (3.8m wide cab!)
  const elHD = QUSHUI_ELEVATOR.halfD; // 1.9m

  const b1H = QUSHUI.b1H; // 6.2m Secret B1 Private VIP Suites underground level!
  const elShaftH = totalH + b1H;

  // 3 Enclosed Glass-and-Bronze Shaft Walls (North, West, East) spanning Secret B1 through 4F!
  addWall(root, elX, -b1H, elZ - elHD - 0.15, elHW * 2 + 0.4, elShaftH, 0.28, glassMat, true);
  addWall(root, elX - elHW - 0.15, -b1H, elZ, 0.28, elShaftH, elHD * 2 + 0.3, glassMat, true);
  addWall(root, elX + elHW + 0.15, -b1H, elZ, 0.28, elShaftH, elHD * 2 + 0.3, glassMat, true);

  // 4 Vertical Champagne-Gold Corner Steel Columns framing the elevator shaft (B1..4F)
  for (const cxOff of [-elHW - 0.14, elHW + 0.14]) {
    for (const czOff of [-elHD - 0.14, elHD + 0.14]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, elShaftH, 0.24), bronzeGoldMat);
      col.position.set(elX + cxOff, -b1H + elShaftH * 0.5, elZ + czOff);
      root.add(col);
    }
  }

  // South-Facing Elevator Landing Portals on Secret B1 & ALL 4 Floors (open 3.2m walk-in doorway + header sign!)
  for (let f = -1; f < floors; f++) {
    const fy = getQuShuiLevelY(f);
    const fHeight = f === -1 ? b1H : f === 0 ? floor1H : floorH;
    const dH = 3.15;
    // Spandrel wall above doorway up to next floor
    addWall(root, elX, fy + dH, elZ + elHD + 0.12, elHW * 2 + 0.4, fHeight - dH, 0.24, darkSlateMat, false);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(elHW * 2 + 0.4, 0.14, 0.3), warmGlowMat);
    topTrim.position.set(elX, fy + dH + 0.06, elZ + elHD + 0.14);
    interiorGroup.add(topTrim);
    const fLabel = f === -1 ? 'B1 隐秘尊享层' : `${f + 1}F`;
    addSign(
      interiorGroup,
      elX,
      fy + dH + 0.72,
      elZ + elHD + 0.28,
      3.8,
      0.95,
      0,
      `奢华直达电梯 · ${fLabel}`,
      '步入轿厢自由选择 B1–4F'
    );
  }

  // Moving 3D Luxury Elevator Cab (polished marble floor, warm backlit ceiling, brass handrails, sliding glass doors!)
  const elevatorCab = new THREE.Group();
  elevatorCab.position.set(elX, 0, elZ);
  root.add(elevatorCab);

  const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(elHW * 2 - 0.08, 0.16, elHD * 2 - 0.08), marbleFloorMat);
  cabFloor.position.y = 0.08;
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(elHW * 2 - 0.08, 0.14, elHD * 2 - 0.08), darkWoodMat);
  cabRoof.position.y = 3.08;
  const cabCeilGlow = new THREE.Mesh(new THREE.BoxGeometry(elHW * 1.5, 0.05, elHD * 1.5), softCeilingGlowMat);
  cabCeilGlow.position.y = 2.98;
  // Brass interior handrails along North/West/East walls + Illuminated Floor Button Panel on East wall!
  const railN = new THREE.Mesh(new THREE.BoxGeometry(elHW * 1.7, 0.07, 0.07), bronzeGoldMat);
  railN.position.set(0, 1.05, -elHD + 0.18);
  const btnPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.38), bronzeGoldMat);
  btnPanel.position.set(elHW - 0.12, 1.32, 0.65);
  elevatorCab.add(cabFloor, cabRoof, cabCeilGlow, railN, btnPanel);

  // Dual Sliding Bronze-Framed Glass Cab Doors on South face (+Z)
  const cabDoorL = new THREE.Mesh(new THREE.BoxGeometry(elHW - 0.12, 2.95, 0.08), glassMat);
  cabDoorL.position.set(-elHW * 0.5, 1.55, elHD - 0.08);
  const cabDoorR = new THREE.Mesh(new THREE.BoxGeometry(elHW - 0.12, 2.95, 0.08), glassMat);
  cabDoorR.position.set(elHW * 0.5, 1.55, elHD - 0.08);
  elevatorCab.add(cabDoorL, cabDoorR);

  let elevTargetY = 0;
  let elevDoorOpen = 1.0; // 1 = fully open, 0 = closed while moving
  QUSHUI_ELEVATOR.currentY = 0;
  QUSHUI_ELEVATOR.targetFloor = 0;

  // Animated collections
  const steamWisps = [];
  const fireFlames = [];
  const poolMaterials = [];
  const ceilingWaterfalls = [];
  const scrubMasters = [];
  const norenPanels = [];
  const poolSoakers = [];
  const saunaDoors = [];
  const saunaRoomsLive = [];
  const changingGuests = [];
  const walkingStaff = [];
  const deliveryRobots = [];
  const dialogSpeakers = [];
  const hydrationBars = [];
  let lastHydrationTime = -20;
  let lobbyGreeter = null;
  const lobbyGreeterState = {
    homeX: 33.4,
    homeZ: -3.2,
    homeYaw: Math.PI * 0.5,
    greeted: false,
    bowTimer: 0,
    speaker: { role: 'concierge', x: 33.4, y: 0.22, z: -3.2, obj: null, gender: 'f', lineIdx: 0 }
  };
  let lastSpeakTime = -10;
  let lastRoleSpoken = '';
  let zhVoices = [];

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    const loadVoices = () => {
      zhVoices = window.speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith('zh'));
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
  }

  function registerSpeaker(role, x, y, z, obj = null, gender = null) {
    dialogSpeakers.push({ role, x, y, z, obj, gender, lineIdx: Math.floor(Math.random() * 3) });
  }

  function speakRoleLine(speaker) {
    const cfg = QUSHUI_DIALOGUES[speaker.role];
    if (!cfg) return;
    const idx = speaker.lineIdx % cfg.lines.length;
    const line = cfg.lines[idx];
    speaker.lineIdx++;

    // Show crisp floating subtitle in HUD toast so dialogue is always readable!
    const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
    if (toastEl) {
      toastEl.textContent = `💬【${cfg.label}】“${line}”`;
      toastEl.classList.add('show');
      clearTimeout(window.__qsToastTimer);
      window.__qsToastTimer = setTimeout(() => toastEl.classList.remove('show'), 4600);
    }

    if (soundEngine && !soundEngine.enabled) return;
    // Match voice gender strictly: Men's bath wing = male Neural voices, Women's bath wing = female Neural voices!
    let voiceKey = `qs_${speaker.role}_${idx}`;
    if (speaker.role === 'attendant' && speaker.gender === 'm') {
      voiceKey = `qs_attendant_m_${idx}`;
    } else if (
      speaker.gender === 'f' &&
      (speaker.role === 'changer' || speaker.role === 'soaker' || speaker.role === 'sauna' || speaker.role === 'scrub_master')
    ) {
      voiceKey = `qs_${speaker.role}_f_${idx}`;
    }
    const isWetArea = speaker.role === 'soaker' || speaker.role === 'sauna' || speaker.role === 'scrub_master';
    playNeuralVoice(soundEngine, voiceKey, line, {
      reverb: isWetArea || speaker.role === 'concierge' || speaker.role === 'spa',
      volume: 1.0,
      fallbackPitch: cfg.pitch
    });
  }

  // =========================================================================
  // 3. 1F: 三重彻底干湿与私密分区 (10.4m 宏伟挑高!)
  //    东侧 (lx in [+20, +40]): 挑高迎宾大堂、换鞋区、直达电梯 & 封闭楼梯口
  //    中段 (lx in [+8, +20]):  独立隔断男女智能更衣柜区 & 戴森洗护梳妆区 (干区!)
  //    西侧 (lx in [-40, +8]):  男女私密挑高沐浴汤泉大厅、雪松干蒸房 & 恒温石床搓澡区 (湿区!)
  // =========================================================================
  {
    const y1 = 0.22;

    // --- 3A-1) OUTER LOBBY-TO-LOCKER PRIVACY WALL at lx = +20.0 (1:1 Equal Men's & Women's Wings split at lz = +4.6!) ---
    //   Men's Portal:   lz in [-14.0, -10.0] (center -12.0)
    //   Women's Portal: lz in [+14.5, +18.5] (center +16.5)
    const splitZ = 4.6; // Exact midpoint of [-24.8, +34.0] -> Men's & Women's wings are BOTH exactly 29.4m deep (1,764 m² each)!
    addWall(root, 20.0, 0, -19.4, 0.55, floor1H, 10.8, marbleMat, true);   // North of Men's door (-24.8 .. -14.0)
    addWall(root, 20.0, 0, 2.25, 0.55, floor1H, 24.5, marbleMat, true);    // Center solid lobby backdrop (-10.0 .. +14.5)
    addWall(root, 20.0, 0, 26.25, 0.55, floor1H, 15.5, marbleMat, true);   // South of Women's door (+18.5 .. +34.0)
    addWall(root, 20.0, 3.4, -12.0, 0.6, floor1H - 3.4, 4.2, marbleMat, false);
    addWall(root, 20.0, 3.4, 16.5, 0.6, floor1H - 3.4, 4.2, marbleMat, false);

    // --- 3A-2) INNER LOCKER-TO-BATHING PRIVACY WALL at lx = +8.0 (separating Dry Locker Rooms from Wet Baths!) ---
    //   Men's Wet-Zone Portal:   lz in [-18.4, -14.4] (center -16.4)
    //   Women's Wet-Zone Portal: lz in [+23.6, +27.6] (center +25.6)
    addWall(root, 8.0, 0, -21.6, 0.5, floor1H, 6.4, marbleMat, true);      // North of Men's wet door (-24.8 .. -18.4)
    addWall(root, 8.0, 0, splitZ, 0.5, floor1H, 38.0, marbleMat, true);    // Center solid dry/wet divider (-14.4 .. +23.6)
    addWall(root, 8.0, 0, 30.8, 0.5, floor1H, 6.4, marbleMat, true);       // South of Women's wet door (+27.6 .. +34.0)
    addWall(root, 8.0, 3.4, -16.4, 0.54, floor1H - 3.4, 4.2, marbleMat, false);
    addWall(root, 8.0, 3.4, 25.6, 0.54, floor1H - 3.4, 4.2, marbleMat, false);

    // Architectural Luxury Zen Privacy Baffle Screens (高端禅意光影影壁屏风) just inside the Wet-Zone portals at lx = +5.2!
    const baffleStoneMat = new THREE.MeshStandardMaterial({ color: 0x3b312a, roughness: 0.34, metalness: 0.18 });
    const baffleGlassMat = new THREE.MeshStandardMaterial({
      color: 0xf0dfbe,
      emissive: 0xd99b4e,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.78,
      roughness: 0.32,
      metalness: 0.12
    });
    const baffleBranchMat = new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.8 });
    const baffleLeafMat = new THREE.MeshStandardMaterial({ color: 0x456b48, roughness: 0.75 });
    for (const bZ of [-16.4, 25.6]) {
      // Invisible collider matching the screen footprint so player walks cleanly around either side
      registerCollider(cx + 5.2, cz + bZ, 0.28, 2.35, 3.8, GROUND_Y);

      // Sleek brushed-bronze portal jambs framing the lx = +8.0 doorway opening
      for (const jOff of [-2.05, 2.05]) {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.45, 0.14), bronzeGoldMat);
        jamb.position.set(8.0, 1.72, bZ + jOff);
        interiorGroup.add(jamb);
      }

      // Floating dark-stone plinth base with warm amber recessed under-glow wash
      const bGlow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 4.5), warmGlowMat);
      bGlow.position.set(5.2, y1 + 0.04, bZ);
      const bPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 4.7), baffleStoneMat);
      bPlinth.position.set(5.2, y1 + 0.2, bZ);
      // Outer brushed-bronze architectural frame (4.7m wide x 3.65m tall)
      const bTopBar = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 4.75), bronzeGoldMat);
      bTopBar.position.set(5.2, y1 + 3.68, bZ);
      for (const pOff of [-2.32, -1.25, 1.25, 2.32]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.42, 0.1), bronzeGoldMat);
        post.position.set(5.2, y1 + 1.98, bZ + pOff);
        interiorGroup.add(post);
      }
      // Flanking vertical fluted walnut & bronze slat wings (light & steam filter softly through!)
      for (const side of [-1, 1]) {
        for (let sl = 0; sl < 5; sl++) {
          const sz = bZ + side * (1.42 + sl * 0.2);
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.32, 0.065), sl % 2 === 0 ? darkWoodMat : bronzeGoldMat);
          slat.position.set(5.2, y1 + 1.98, sz);
          interiorGroup.add(slat);
        }
      }
      // Central backlit translucent amber-frosted architectural glass panel
      const bCenterGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.3, 2.42), baffleGlassMat);
      bCenterGlass.position.set(5.2, y1 + 1.98, bZ);
      // Recessed warm bronze Zen halo ring + sculpted dark-stone flower pedestal & bonsai branch on East face!
      const bHalo = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.035, 8, 32), warmGlowMat);
      bHalo.rotation.y = Math.PI * 0.5;
      bHalo.position.set(5.32, y1 + 2.05, bZ);
      const bPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.88, 12), baffleStoneMat);
      bPedestal.position.set(5.65, y1 + 0.44, bZ);
      const bVase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.36, 12), bronzeGoldMat);
      bVase.position.set(5.65, y1 + 1.06, bZ);
      const bBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.038, 0.92, 6), baffleBranchMat);
      bBranch.position.set(5.65, y1 + 1.56, bZ + 0.06);
      bBranch.rotation.x = 0.24;
      const bFoliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 1), baffleLeafMat);
      bFoliage.scale.set(0.85, 0.55, 1.35);
      bFoliage.position.set(5.65, y1 + 1.98, bZ + 0.22);
      interiorGroup.add(bGlow, bPlinth, bTopBar, bCenterGlass, bHalo, bPedestal, bVase, bBranch, bFoliage);
    }

    // Solid Double-Height Central Gender Separation Wall at lz = +4.6 (Exact 1:1 Equal Men's & Women's Bathhouses!)
    addWall(root, -10.0, 0, splitZ, 60.0, floor1H, 0.55, marbleMat, true);

    // --- 3B) ULTRA-LUXURY SCULPTED MARBLE WELCOME LOBBY & RECEPTION (East Wing lx in [+20, +40]) ---
    // 1) Soaring 6.6m Double-Height Backlit Ink-Wash Mountain & Golden Moon Feature Screen!
    const zenScreenTex = createZenLandscapeWallTexture();
    const zenScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 6.6),
      new THREE.MeshBasicMaterial({ map: zenScreenTex })
    );
    zenScreen.position.set(20.36, 4.4, 0);
    zenScreen.rotation.y = Math.PI * 0.5;
    interiorGroup.add(zenScreen);

    // Bronze architectural lattice pillars framing the ink-wash landscape screen
    for (const fz of [-7.35, 7.35]) {
      const fCol = new THREE.Mesh(new THREE.BoxGeometry(0.28, 7.2, 0.28), bronzeGoldMat);
      fCol.position.set(20.42, 4.2, fz);
      interiorGroup.add(fCol);
    }

    // 2) Architectural Sculpted Reception Desk (深胡桃木竖向格栅 + 透光黄玉石嵌板 + 深脉纹大理石悬浮台面!)
    const onyxGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffd280,
      emissive: 0xe69c38,
      emissiveIntensity: 0.92,
      roughness: 0.18,
      metalness: 0.12
    });
    const darkMarbleCounterMat = new THREE.MeshStandardMaterial({
      color: 0x2a2420,
      roughness: 0.16,
      metalness: 0.28
    });

    // Recessed toe-kick base with warm golden floor wash strip
    addWall(interiorGroup, 27.5, 0, 0, 2.2, 1.12, 11.4, darkWoodMat, true);
    const kickGlow = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.1, 11.2), warmGlowMat);
    kickGlow.position.set(27.55, y1 + 0.05, 0);
    // Cantilevered dark-marble countertop slab + thin gold accent inlay
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.14, 12.0), darkMarbleCounterMat);
    counterTop.position.set(27.6, y1 + 1.14, 0);
    const counterGoldEdge = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.04, 12.04), bronzeGoldMat);
    counterGoldEdge.position.set(27.6, y1 + 1.08, 0);
    // Illuminated Honey-Onyx centerpiece stone panel inset on front of desk
    const onyxFront = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.82, 5.4), onyxGlowMat);
    onyxFront.position.set(28.64, y1 + 0.62, 0);
    interiorGroup.add(kickGlow, counterTop, counterGoldEdge, onyxFront);

    // Vertical fluted walnut & bronze ribs flanking the onyx centerpiece on the front apron
    for (const side of [-1, 1]) {
      for (let i = 0; i < 8; i++) {
        const rz = side * (3.0 + i * 0.34);
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.96, 0.14), i % 2 === 0 ? bronzeGoldMat : darkWoodMat);
        rib.position.set(28.64, y1 + 0.6, rz);
        interiorGroup.add(rib);
      }
    }

    // Twin Designer Brass Reception Table Lamps + Smart Wristband Charging Dock on the Countertop!
    for (const lzLamp of [-4.2, 4.2]) {
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.06, 12), bronzeGoldMat);
      lBase.position.set(27.9, y1 + 1.24, lzLamp);
      const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), bronzeGoldMat);
      lStem.position.set(27.9, y1 + 1.46, lzLamp);
      const lShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.22, 14), warmGlowMat);
      lShade.position.set(27.9, y1 + 1.72, lzLamp);
      interiorGroup.add(lBase, lStem, lShade);
    }
    const bandTray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.72), bronzeGoldMat);
    bandTray.position.set(28.1, y1 + 1.24, 0);
    interiorGroup.add(bandTray);

    // Sculpted Zen Bonsai Planters flanking both ends of the Luxury Reception Desk!
    const bonsaiLeavesMat = new THREE.MeshStandardMaterial({ color: 0x2c6b36, roughness: 0.78 });
    for (const bz of [-7.4, 7.4]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.52, 0.75, 14), darkMarbleCounterMat);
      pot.position.set(27.5, y1 + 0.38, bz);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.35, 8), darkWoodMat);
      trunk.position.set(27.5, y1 + 1.25, bz);
      trunk.rotation.z = 0.16;
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), bonsaiLeavesMat);
      crown.scale.set(1.3, 0.65, 1.2);
      crown.position.set(27.35, y1 + 2.05, bz);
      interiorGroup.add(pot, trunk, crown);
    }

    // Detailed Heated Shoe-Change Lounge (独立换鞋区 · 恒温加热鞋柜、实木分格柜门、黄铜拉手、热风拖鞋格 & 真皮换鞋凳!)
    addWall(interiorGroup, 33.8, 0, 21.0, 1.15, 2.7, 12.2, darkWoodMat, true);
    const shoeCabTrimTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 12.35), bronzeGoldMat);
    shoeCabTrimTop.position.set(33.74, y1 + 2.68, 21.0);
    const shoeCabKickGlow = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.08, 12.1), warmGlowMat);
    shoeCabKickGlow.position.set(33.76, y1 + 0.05, 21.0);
    interiorGroup.add(shoeCabTrimTop, shoeCabKickGlow);

    const doorPanelMat = new THREE.MeshStandardMaterial({ color: 0x5c3c26, roughness: 0.46, metalness: 0.08 });
    const slipperIvoryMat = new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.82 });
    const leatherBenchMat = new THREE.MeshStandardMaterial({ color: 0x6b4228, roughness: 0.42, metalness: 0.12 });
    const cabFaceX = 33.18;

    // 8 columns x 4 tiers of custom heated shoe locker compartments (middle 2 columns have open heated slipper cubbies!)
    for (let col = 0; col < 8; col++) {
      const czDoor = 15.65 + col * 1.52;
      const isSlipperBay = col === 3 || col === 4;
      for (let tier = 0; tier < 4; tier++) {
        const cyDoor = y1 + 0.44 + tier * 0.6;
        if (isSlipperBay && (tier === 1 || tier === 2)) {
          // Open recessed heated slipper niche with warm LED strip & 3 neat pairs of plush warm spa slippers!
          const nicheBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 1.38), darkMarbleCounterMat);
          nicheBack.position.set(cabFaceX + 0.04, cyDoor, czDoor);
          const nicheLight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 1.32), warmGlowMat);
          nicheLight.position.set(cabFaceX - 0.02, cyDoor + 0.22, czDoor);
          const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 1.42), bronzeGoldMat);
          shelf.position.set(cabFaceX - 0.04, cyDoor - 0.24, czDoor);
          interiorGroup.add(nicheBack, nicheLight, shelf);
          for (let sp = 0; sp < 3; sp++) {
            const sz = czDoor - 0.42 + sp * 0.42;
            for (const footOff of [-0.075, 0.075]) {
              const slip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.1), slipperIvoryMat);
              slip.position.set(cabFaceX - 0.06, cyDoor - 0.18, sz + footOff);
              interiorGroup.add(slip);
            }
          }
        } else {
          // Individual walnut locker door + brushed-brass vertical handle + illuminated number badge + heated vent slot!
          const door = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 1.38), doorPanelMat);
          door.position.set(cabFaceX, cyDoor, czDoor);
          const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.03), bronzeGoldMat);
          handle.position.set(cabFaceX - 0.06, cyDoor, czDoor + 0.52);
          const numPlate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 0.16), warmGlowMat);
          numPlate.position.set(cabFaceX - 0.05, cyDoor + 0.16, czDoor - 0.48);
          const ventSlot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.65), darkSlateMat);
          ventSlot.position.set(cabFaceX - 0.045, cyDoor - 0.19, czDoor);
          interiorGroup.add(door, handle, numPlate, ventSlot);
        }
      }
      // Vertical brushed-bronze mullion between locker columns
      const vDiv = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.55, 0.04), bronzeGoldMat);
      vDiv.position.set(cabFaceX - 0.01, y1 + 1.35, czDoor - 0.76);
      interiorGroup.add(vDiv);
    }

    // Luxury Upholstered Tufted Leather Valet Shoe-Changing Bench + Brass Legs + Floor Slipper Trays!
    const benchBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 9.8), darkWoodMat);
    benchBase.position.set(29.5, y1 + 0.34, 21.0);
    const benchCushion = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.18, 9.85), leatherBenchMat);
    benchCushion.position.set(29.5, y1 + 0.49, 21.0);
    interiorGroup.add(benchBase, benchCushion);
    for (const lzLeg of [16.4, 19.5, 22.5, 25.6]) {
      for (const lxLeg of [28.9, 30.1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.32, 8), bronzeGoldMat);
        leg.position.set(lxLeg, y1 + 0.16, lzLeg);
        interiorGroup.add(leg);
      }
      // Plush guest slipper pair neatly staged on a brass tray in front of the bench!
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.03, 0.56), bronzeGoldMat);
      tray.position.set(30.65, y1 + 0.02, lzLeg);
      const slL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.11), slipperIvoryMat);
      slL.position.set(30.65, y1 + 0.06, lzLeg - 0.1);
      const slR = slL.clone();
      slR.position.z = lzLeg + 0.1;
      interiorGroup.add(tray, slL, slR);
    }
    addSign(interiorGroup, 33.08, 3.35, 21.0, 6.2, 1.2, -Math.PI * 0.5, '独立换鞋区 · 恒温加热鞋柜', 'VALET · HEATED SHOE CABINETS');

    // Prominent Separate Entrance Portal Signs on the Lobby West Wall (lx = +20.0)!
    addSign(interiorGroup, 20.45, 4.15, -12.0, 5.2, 1.35, Math.PI * 0.5, '男宾更衣与沐浴入口 →', 'MEN\'S LOCKER & THERMAL BATH', '#101d2c', '#bce4ff', '#48b8ff');
    addSign(interiorGroup, 20.45, 4.15, 16.5, 5.2, 1.35, Math.PI * 0.5, '女宾更衣与沐浴入口 →', 'WOMEN\'S LOCKER & THERMAL BATH', '#2b121e', '#ffd4e8', '#ff7ab8');

    // Minimalist 2-Panel Text-Free Split Linen Fabric Curtains (极简双片素雅棉麻门帘) at lx = +20.05!
    for (const isFem of [false, true]) {
      const doorZ = isFem ? 16.5 : -12.0;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 4.2, 8), bronzeGoldMat);
      rod.rotation.x = Math.PI * 0.5;
      rod.position.set(20.05, 3.36, doorZ);
      interiorGroup.add(rod);

      const bgHex = isFem ? '#5c2330' : '#1b2b40';
      const panelTex = createNorenTexture(bgHex, '#d9bc8a');
      const panelMat = new THREE.MeshStandardMaterial({
        map: panelTex,
        roughness: 0.9,
        side: THREE.DoubleSide
      });
      for (let p = 0; p < 2; p++) {
        const pivot = new THREE.Group();
        pivot.position.set(20.05, 3.34, doorZ + (p === 0 ? -0.98 : 0.98));
        const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.88), panelMat);
        panel.rotation.y = Math.PI * 0.5;
        panel.position.y = -0.95;
        pivot.add(panel);
        interiorGroup.add(pivot);
        norenPanels.push({ pivot, phase: p * 1.1 + (isFem ? 1.8 : 0) });
      }
    }

    // Welcoming Receptionists behind the sculpted counter + guests in the Lobby (with proximity Chinese dialogue!)
    for (const [gx, gz, gy, isConcierge] of [
      [25.6, -2.6, Math.PI * 0.5, true],
      [25.6, 2.6, Math.PI * 0.5, true],
      [31.5, -8.5, -0.6, false],
      [30.5, 11.0, 0.8, false]
    ]) {
      const g = createRobeGuest(isConcierge ? 0x2c211b : 0xf2eadc);
      g.position.set(gx, y1, gz);
      g.rotation.y = gy;
      interiorGroup.add(g);
      if (isConcierge) registerSpeaker('concierge', gx, y1, gz);
    }

    // Dedicated 1F Lobby Welcome Attendant who walks forward to greet the player immediately upon entering!
    lobbyGreeter = createSpaAttendant(true, 0xf2cba6);
    lobbyGreeter.group.position.set(lobbyGreeterState.homeX, y1, lobbyGreeterState.homeZ);
    lobbyGreeter.group.rotation.y = lobbyGreeterState.homeYaw;
    lobbyGreeterState.speaker.obj = lobbyGreeter.group;
    interiorGroup.add(lobbyGreeter.group);

    // --- 3C) HELPER TO BUILD COMPLETE PRIVATE BATHHOUSE WING (Reference-Matched Luxury Marble, Coffered Ceiling & Underwater-Lit Pool!) ---
    function createCedarPlankTexture() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#a86736';
      ctx.fillRect(0, 0, 512, 512);
      const planks = 12;
      const ph = 512 / planks;
      const shades = ['#b4713d', '#9e5e2f', '#bc7a45', '#a56534', '#ad6c3a', '#965629'];
      for (let i = 0; i < planks; i++) {
        const y = i * ph;
        ctx.fillStyle = shades[i % shades.length];
        ctx.fillRect(0, y + 1.5, 512, ph - 3);
        // Natural warm cedar grain streaks + occasional timber knots
        ctx.strokeStyle = 'rgba(62, 30, 10, 0.22)';
        ctx.lineWidth = 1.2;
        for (let g = 0; g < 5; g++) {
          const gy = y + 6 + g * ((ph - 12) / 5);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(170, gy + ((i + g) % 2 ? 2.2 : -2.2), 340, gy - ((i + g) % 2 ? 1.8 : -1.8), 512, gy);
          ctx.stroke();
        }
        if (i % 3 === 1) {
          ctx.fillStyle = 'rgba(72, 34, 12, 0.35)';
          ctx.beginPath();
          ctx.ellipse(90 + (i * 113) % 340, y + ph * 0.5, 11, 4.5, 0.08, 0, Math.PI * 2);
          ctx.fill();
        }
        // Deep tongue-and-groove horizontal shadow seam
        ctx.fillStyle = 'rgba(42, 18, 6, 0.65)';
        ctx.fillRect(0, y, 512, 2.5);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 2);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }

    const steamGeo = new THREE.SphereGeometry(0.65, 7, 7);
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false });
    const cedarPlankTex = createCedarPlankTexture();
    const cedarMat = new THREE.MeshStandardMaterial({ map: cedarPlankTex, roughness: 0.62, metalness: 0.05 });
    const walnutWallMat = new THREE.MeshStandardMaterial({ map: createSolidWoodFloorTexture(), color: 0xb89678, roughness: 0.52, metalness: 0.06 });
    const brassLampMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });
    const veinedMarbleTex = createVeinedMarbleTexture();
    const veinedMarbleMat = new THREE.MeshStandardMaterial({
      map: veinedMarbleTex,
      roughness: 0.34,
      metalness: 0.14
    });
    const cofferedCeilingMat = new THREE.MeshStandardMaterial({
      map: createSlattedCeilingTexture(),
      roughness: 0.62,
      metalness: 0.08
    });
    const lightboxMat = new THREE.MeshBasicMaterial({ map: createVerticalLightboxTexture() });
    const poolsideTvMat = new THREE.MeshBasicMaterial({ map: createPoolsideScreenTexture() });
    const chromeRailMat = new THREE.MeshStandardMaterial({ color: 0xe2eaf2, roughness: 0.18, metalness: 0.92 });
    const ribbedStoneMat = new THREE.MeshStandardMaterial({ color: 0xbba996, roughness: 0.55, metalness: 0.08 });
    const poolEdgeMarbleMat = new THREE.MeshStandardMaterial({ color: 0x5c4b3f, roughness: 0.28, metalness: 0.16 });
    const underwaterLampMat = new THREE.MeshBasicMaterial({ color: 0xdcfbff });

    function buildPrivateBathWing(isFemale) {
      const s = isFemale ? 1 : -1; // +1 = South Women's Wing ([+4.6..+34.0]), -1 = North Men's Wing ([-24.8..+4.6])
      const zOf = (d) => splitZ + s * d; // 1:1 Mirror-symmetric coordinate helper (d in [0..29.4m] from central wall!)
      const zMid = zOf(14.7);

      // 0) Reference-Matched Luxury Spa Architecture (Identical 29.4m x 60m = 1,764 m² on BOTH Men's & Women's Wings!):
      const wallFaceZ = zOf(0.34);
      const wingDepth = 29.0;
      const wingCenterZ = zOf(14.7);

      // Coffered Diagonal Slatted Timber Ceiling soaring at 10.22m double-height over Wet Bathing Hall (lx in [-40, +8])!
      const cofferCeiling = new THREE.Mesh(new THREE.PlaneGeometry(47.2, wingDepth), cofferedCeilingMat);
      cofferCeiling.rotation.x = Math.PI * 0.5;
      cofferCeiling.position.set(-16.0, floor1H - 0.18, wingCenterZ);
      interiorGroup.add(cofferCeiling);

      // Rich Veined Mocha Marble Cladding rising full 10.2m double-height along Central Divider Wall!
      const marbleWallCenter = new THREE.Mesh(new THREE.PlaneGeometry(47.2, floor1H - 0.2), veinedMarbleMat);
      marbleWallCenter.position.set(-16.0, floor1H * 0.5, wallFaceZ);
      if (!isFemale) marbleWallCenter.rotation.y = Math.PI;
      interiorGroup.add(marbleWallCenter);

      // Warm Golden Indirect Cove-Light Wash at Top of 10.4m Marble Wall
      const coveTop = new THREE.Mesh(new THREE.BoxGeometry(46.5, 0.14, 0.14), warmGlowMat);
      coveTop.position.set(-16.0, floor1H - 0.3, wallFaceZ + s * 0.05);
      interiorGroup.add(coveTop);

      // 4 Tall Illuminated Vertical Frosted-Glass Art Lightboxes soaring in the upper gallery (matches reference photo!)
      for (let i = 0; i < 4; i++) {
        const lxBox = -23.5 + i * 3.8;
        const lb = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.1), lightboxMat);
        lb.position.set(lxBox, y1 + 6.45, wallFaceZ + s * 0.07);
        if (!isFemale) lb.rotation.y = Math.PI;
        interiorGroup.add(lb);
      }

      // Clear wall face for unobstructed luxury gallery mural & clean marble architecture!

      const archFrame = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.16, 8, 20, Math.PI), marbleMat);
      archFrame.position.set(-20.5, y1 + 1.65, wallFaceZ + s * 0.12);
      const archGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.0), warmGlowMat);
      archGlow.position.set(-20.5, y1 + 1.5, wallFaceZ + s * 0.06);
      if (!isFemale) archGlow.rotation.y = Math.PI;
      interiorGroup.add(archFrame, archGlow);

      // Wide Horizontal Ribbed Stone Relief Panel on Upper Right Wall + Poolside Scenic HD TV Screen!
      const reliefPanel = new THREE.Mesh(new THREE.BoxGeometry(12.5, 2.55, 0.18), ribbedStoneMat);
      reliefPanel.position.set(0.5, y1 + 6.75, wallFaceZ + s * 0.1);
      const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.7), poolsideTvMat);
      tvScreen.position.set(1.2, y1 + 1.85, wallFaceZ + s * 0.12);
      if (!isFemale) tvScreen.rotation.y = Math.PI;
      interiorGroup.add(reliefPanel, tvScreen);

      // Men's Bathing Hall Prominent Framed Backlit Onsen Feature Mural (男宾沐浴区大理石主墙面巨幅汤泉艺术画!)
      if (!isFemale) {
        const menArtTex = new THREE.TextureLoader().load('./qushui-men-onsen.jpg');
        menArtTex.colorSpace = THREE.SRGBColorSpace;
        const artW = 7.6;
        const artH = 4.28; // Crisp 16:9 aspect ratio matching the photograph!
        const artX = -10.2;
        const artY = y1 + 2.45;
        const artZ = wallFaceZ + s * 0.16;

        // Subtle brushed-bronze luxury gallery frame + warm waterproof recessed back-glow
        const artBackGlow = new THREE.Mesh(new THREE.BoxGeometry(artW + 0.42, artH + 0.42, 0.06), warmGlowMat);
        artBackGlow.position.set(artX, artY, artZ + 0.06);
        const artFrame = new THREE.Mesh(new THREE.BoxGeometry(artW + 0.24, artH + 0.24, 0.12), bronzeGoldMat);
        artFrame.position.set(artX, artY, artZ + 0.02);
        const artPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(artW, artH),
          new THREE.MeshStandardMaterial({
            map: menArtTex,
            emissive: new THREE.Color(0xffffff),
            emissiveMap: menArtTex,
            emissiveIntensity: 0.35,
            roughness: 0.32,
            metalness: 0.05
          })
        );
        artPlane.position.set(artX, artY, artZ - 0.05);
        artPlane.rotation.y = Math.PI; // Facing North (-Z) directly into the Men's Thermal Bathing Hall!
        interiorGroup.add(artBackGlow, artFrame, artPlane);
      }

      // 1) DEDICATED WALLED LOCKER ROOM & REFINED DYSON VANITY HALL (独立隔断更衣柜区: lx in [+8, +20]!)
      //    Cleanly separated from BOTH the Welcome Lobby (lx > 20) AND the Wet Thermal Bathing Hall (lx < 8)!
      const wetDoorZ = zOf(21.0); // -16.4 Men, +25.6 Women
      addSign(
        interiorGroup,
        8.35,
        3.9,
        wetDoorZ,
        4.6,
        1.1,
        Math.PI * 0.5,
        isFemale ? '进入女宾汤泉沐浴区 →' : '进入男宾汤泉沐浴区 →',
        'WET THERMAL POOLS · SAUNA · SCRUB'
      );

      // Rows of TWO-TIER Double-Decker Luxury Smart Lockers (双层智能感应更衣柜!) along lx = +9.0 & lx = +19.0
      const rfidGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd97d });
      function addTwoTierLockerBank(bx, bz, lenZ, faceDirX) {
        addWall(interiorGroup, bx, 0, bz, 1.1, 2.48, lenZ, darkWoodMat, true);
        const faceX = bx + faceDirX * 0.56;
        // Top cornice, bottom plinth & iconic champagne-gold HORIZONTAL MID-DIVIDER splitting Upper & Lower tiers!
        for (const railY of [0.1, 1.26, 2.42]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, lenZ - 0.1), bronzeGoldMat);
          rail.position.set(faceX, y1 + railY, bz);
          interiorGroup.add(rail);
        }
        // Individual Upper & Lower door seams, brass handles & illuminated RFID lock pads!
        const doors = Math.max(4, Math.round(lenZ / 0.95));
        const stepZ = (lenZ - 0.3) / doors;
        for (let d = 0; d < doors; d++) {
          const dz = bz - (lenZ - 0.3) * 0.5 + (d + 0.5) * stepZ;
          // Vertical door seam groove
          const seam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.34, 0.03), darkSlateMat);
          seam.position.set(faceX, y1 + 1.24, dz - stepZ * 0.5);
          interiorGroup.add(seam);
          // Upper tier handle & RFID badge (y = 1.65) + Lower tier handle & RFID badge (y = 0.85)
          for (const tierY of [0.85, 1.68]) {
            const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.035), bronzeGoldMat);
            handle.position.set(faceX + faceDirX * 0.02, y1 + tierY, dz + stepZ * 0.28);
            const rfid = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.06), rfidGlowMat);
            rfid.position.set(faceX + faceDirX * 0.02, y1 + tierY + 0.18, dz + stepZ * 0.28);
            interiorGroup.add(handle, rfid);
          }
        }
      }

      // Upper-Wall Warm Walnut Cladding (y in [3.4..10.4] above portals so ALL doorways stay 100% open!) + Coffered Ceiling!
      const upperH = floor1H - 3.4;
      const upperY = 3.4 + upperH * 0.5;
      const lockCladW = new THREE.Mesh(new THREE.PlaneGeometry(wingDepth, upperH), walnutWallMat);
      lockCladW.rotation.y = Math.PI * 0.5;
      lockCladW.position.set(8.28, upperY, wingCenterZ);
      const lockCladE = new THREE.Mesh(new THREE.PlaneGeometry(wingDepth, upperH), walnutWallMat);
      lockCladE.rotation.y = -Math.PI * 0.5;
      lockCladE.position.set(19.72, upperY, wingCenterZ);
      const lockCladCenter = new THREE.Mesh(new THREE.PlaneGeometry(11.6, floor1H - 0.2), walnutWallMat);
      lockCladCenter.position.set(14.0, floor1H * 0.5, wallFaceZ);
      if (!isFemale) lockCladCenter.rotation.y = Math.PI;
      const lockCeil = new THREE.Mesh(new THREE.PlaneGeometry(11.8, wingDepth), cofferedCeilingMat);
      lockCeil.rotation.x = Math.PI * 0.5;
      lockCeil.position.set(14.0, floor1H - 0.18, wingCenterZ);
      const lockCoveW = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, wingDepth - 1.0), warmGlowMat);
      lockCoveW.position.set(8.36, 3.45, wingCenterZ);
      const lockCoveE = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, wingDepth - 1.0), warmGlowMat);
      lockCoveE.position.set(19.64, 3.45, wingCenterZ);
      interiorGroup.add(lockCladW, lockCladE, lockCladCenter, lockCeil, lockCoveW, lockCoveE);

      // Dense Full-Perimeter Banks of TWO-TIER Smart Lockers covering BOTH West (lx=9.0) & East (lx=19.0) walls!
      const westBanks = [
        { z: zOf(6.0), len: 8.2 },
        { z: zOf(14.6), len: 7.8 },
        { z: zOf(26.1), len: 4.8 }
      ];
      for (const wb of westBanks) {
        addTwoTierLockerBank(9.0, wb.z, wb.len, 1); // Facing East (+X) into locker aisle
      }
      const eastBanks = isFemale
        ? [
            { z: 9.6, len: 8.8 },
            { z: 26.0, len: 13.6 }
          ]
        : [
            { z: -2.2, len: 12.6 },
            { z: -19.3, len: 9.6 }
          ];
      for (const eb of eastBanks) {
        addTwoTierLockerBank(19.0, eb.z, eb.len, -1); // Facing West (-X) into locker aisle
      }

      // SILK YUKATA HANGING DISPLAY BOUTIQUE (真丝浴衣自选展示区 — 挂满多色真丝浴衣供客人自由挑选!)
      const rackZ = zOf(28.55); // -23.95 Men, +33.15 Women
      const rackDir = isFemale ? -1 : 1; // Faces inward into the locker room!
      const rackBack = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.1, 0.25), darkWoodMat);
      rackBack.position.set(14.0, y1 + 1.55, rackZ);
      const rackTopCanopy = new THREE.Mesh(new THREE.BoxGeometry(7.7, 0.16, 1.05), darkWoodMat);
      rackTopCanopy.position.set(14.0, y1 + 3.05, rackZ + rackDir * 0.42);
      const rackGlowBar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 0.14), warmGlowMat);
      rackGlowBar.position.set(14.0, y1 + 2.94, rackZ + rackDir * 0.62);
      const rackPlinth = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.34, 0.92), darkMarbleCounterMat);
      rackPlinth.position.set(14.0, y1 + 0.17, rackZ + rackDir * 0.4);
      const hangerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 7.1, 10), bronzeGoldMat);
      hangerRod.rotation.z = Math.PI * 0.5;
      hangerRod.position.set(14.0, y1 + 2.38, rackZ + rackDir * 0.52);
      for (const sx of [10.45, 17.55]) {
        const sidePost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.1, 0.95), bronzeGoldMat);
        sidePost.position.set(sx, y1 + 1.55, rackZ + rackDir * 0.42);
        interiorGroup.add(sidePost);
      }
      interiorGroup.add(rackBack, rackTopCanopy, rackGlowBar, rackPlinth, hangerRod);

      // 12 Hanging Silk Yukata Robes on Wooden Hangers in Luxury Colorways!
      const silkPalette = isFemale
        ? [0xfaf3e6, 0xe8b4c4, 0xd9c29c, 0xa8cbb8, 0xc9b8e0, 0xf2c6b4]
        : [0x2c3e58, 0xd8cbb8, 0x3b424c, 0x7b8c7c, 0x5c4a3e, 0xe6dfd3];
      const obiMat = new THREE.MeshStandardMaterial({ color: 0xc99c58, roughness: 0.35, metalness: 0.25 });
      for (let ri = 0; ri < 12; ri++) {
        const rx = 10.95 + ri * 0.555;
        const rMat = new THREE.MeshStandardMaterial({
          color: silkPalette[ri % silkPalette.length],
          roughness: 0.24,
          metalness: 0.14
        });
        const rg = new THREE.Group();
        rg.position.set(rx, y1 + 2.36, rackZ + rackDir * 0.52);
        // Brass hanger hook + curved wood shoulder hanger
        const hook = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 10, Math.PI), bronzeGoldMat);
        hook.position.y = 0.01;
        const hangerBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.035), warmWoodMat);
        hangerBar.position.y = -0.05;
        // Draped silk yukata torso + wide kimono sleeves + waist obi sash!
        const robeBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.22, 0.1), rMat);
        robeBody.position.y = -0.68;
        const sleeveL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.09), rMat);
        sleeveL.position.set(-0.21, -0.32, 0);
        sleeveL.rotation.z = 0.14;
        const sleeveR = sleeveL.clone();
        sleeveR.position.x = 0.21;
        sleeveR.rotation.z = -0.14;
        const sash = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.12), obiMat);
        sash.position.y = -0.58;
        rg.add(hook, hangerBar, robeBody, sleeveL, sleeveR, sash);
        interiorGroup.add(rg);
      }

      // Neat stacks of freshly pressed folded silk robes on the marble display plinth below!
      for (let st = 0; st < 5; st++) {
        const sx = 11.4 + st * 1.3;
        for (let lv = 0; lv < 3; lv++) {
          const fold = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.075, 0.34),
            new THREE.MeshStandardMaterial({ color: silkPalette[(st + lv) % silkPalette.length], roughness: 0.32 })
          );
          fold.position.set(sx, y1 + 0.38 + lv * 0.08, rackZ + rackDir * 0.52);
          interiorGroup.add(fold);
        }
      }

      addSign(
        interiorGroup,
        14.0,
        y1 + 3.72,
        rackZ + rackDir * 0.18,
        5.8,
        1.05,
        isFemale ? Math.PI : 0,
        '真丝浴衣 · 自由挑选区',
        'SILK YUKATA SELECTION · 每日高温消毒 · 任选花色'
      );

      // Central Plush Leather Changing Bench (更衣软包长凳)
      const benchZ = zOf(11.5);
      const changeBench = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.48, 6.8), new THREE.MeshStandardMaterial({ color: 0x5c4230, roughness: 0.45 }));
      changeBench.position.set(14.0, y1 + 0.24, benchZ);
      const benchBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 6.4), bronzeGoldMat);
      benchBase.position.set(14.0, y1 + 0.08, benchZ);
      interiorGroup.add(changeBench, benchBase);

      // 3 Towel-Wrapped Guests Changing Clothes in Front of Lockers (裹着毛巾换衣服的客人!)
      const changerSpots = [
        { x: 10.25, z: zOf(6.2), yaw: -Math.PI * 0.5 },
        { x: 10.25, z: zOf(14.8), yaw: -Math.PI * 0.5 },
        { x: 17.65, z: zOf(7.4), yaw: Math.PI * 0.5 }
      ];
      changerSpots.forEach((cs, idx) => {
        const cg = createTowelChangingGuest(isFemale, idx % 2 === 0 ? 0xf2cba6 : 0xe4b58f);
        cg.group.position.set(cs.x, y1, cs.z);
        cg.group.rotation.y = cs.yaw;
        interiorGroup.add(cg.group);
        changingGuests.push({ guest: cg, phase: idx * 1.7 + (isFemale ? 2.4 : 0) });
        registerSpeaker('changer', cs.x, y1, cs.z, null, isFemale ? 'f' : 'm');
      });

      // 2 Animated Spa Attendants / Service Staff patrolling the Locker Room walkways (走动的服务生!)
      const staffPaths = [
        { x: 12.1, zA: zOf(4.8), zB: zOf(20.5), speed: 0.105, phase: isFemale ? 0.0 : 1.1 },
        { x: 16.0, zA: zOf(5.2), zB: zOf(19.5), speed: 0.095, phase: isFemale ? 2.3 : 3.4 }
      ];
      staffPaths.forEach((sp, idx) => {
        const st = createSpaAttendant(isFemale, idx % 2 === 0 ? 0xebc09a : 0xdba87e);
        st.group.position.set(sp.x, y1, (sp.zA + sp.zB) * 0.5);
        interiorGroup.add(st.group);
        walkingStaff.push({ staff: st, ...sp, t: (idx * 0.45) % 1 });
        registerSpeaker('attendant', sp.x, y1, (sp.zA + sp.zB) * 0.5, st.group, isFemale ? 'f' : 'm');
      });

      // Refined 4-Station Dyson & Aesop/La Mer Vanity Counter neatly placed inside the Dry Locker Room!
      const vanityZ = zOf(1.15);
      const vanityBackZ = zOf(0.48);
      const vanityFrontZ = vanityZ + s * 0.95;

      const vanBase = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.84, 1.05), darkWoodMat);
      vanBase.position.set(14.0, y1 + 0.42, vanityZ);
      const vanTop = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.1, 1.18), veinedMarbleMat);
      vanTop.position.set(14.0, y1 + 0.89, vanityZ);
      const vanBack = new THREE.Mesh(new THREE.BoxGeometry(10.0, 2.45, 0.12), darkSlateMat);
      vanBack.position.set(14.0, y1 + 2.05, vanityBackZ);
      interiorGroup.add(vanBase, vanTop, vanBack);

      const mirrorGlassMat = new THREE.MeshStandardMaterial({ color: 0x202834, roughness: 0.08, metalness: 0.92 });
      const basinWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f5f0, roughness: 0.18, metalness: 0.06 });
      const dysonPinkMat = new THREE.MeshStandardMaterial({ color: 0xd93878, roughness: 0.25, metalness: 0.72 });
      const dysonSilverMat = new THREE.MeshStandardMaterial({ color: 0xc8d0da, roughness: 0.22, metalness: 0.85 });
      const aesopAmberMat = new THREE.MeshStandardMaterial({ color: 0x6b320e, roughness: 0.22, metalness: 0.18 });
      const lamerGreenMat = new THREE.MeshStandardMaterial({ color: 0x1e6b48, roughness: 0.2, metalness: 0.35 });
      const stoolLeatherMat = new THREE.MeshStandardMaterial({ color: 0x5c4230, roughness: 0.45 });

      for (let v = 0; v < 4; v++) {
        const vx = 10.55 + v * 2.3;

        const mDisc = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), mirrorGlassMat);
        mDisc.position.set(vx, y1 + 1.85, vanityBackZ + s * 0.08);
        if (!isFemale) mDisc.rotation.y = Math.PI;
        const mRim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.024, 8, 28), warmGlowMat);
        mRim.position.set(vx, y1 + 1.85, vanityBackZ + s * 0.09);
        interiorGroup.add(mDisc, mRim);

        const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.16, 14), basinWhiteMat);
        basin.position.set(vx, y1 + 1.01, vanityZ + s * 0.05);
        const faucetStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), bronzeGoldMat);
        faucetStem.position.set(vx, y1 + 1.08, vanityZ - s * 0.28);
        const faucetSpout = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 6, 12, Math.PI), bronzeGoldMat);
        faucetSpout.rotation.y = Math.PI * 0.5;
        faucetSpout.position.set(vx, y1 + 1.22, vanityZ - s * 0.2);
        interiorGroup.add(basin, faucetStem, faucetSpout);

        const dysonGroup = new THREE.Group();
        dysonGroup.position.set(vx + 0.52, y1 + 1.06, vanityZ + s * 0.12);
        const dStand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.03, 10), bronzeGoldMat);
        dStand.position.y = -0.1;
        const dHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.22, 8), dysonSilverMat);
        const dHead = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.022, 8, 14), dysonPinkMat);
        dHead.position.set(0, 0.12, 0);
        dysonGroup.add(dStand, dHandle, dHead);
        interiorGroup.add(dysonGroup);

        const aesop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.16, 8), aesopAmberMat);
        aesop.position.set(vx - 0.45, y1 + 1.02, vanityZ - s * 0.12);
        const lamer = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 8), isFemale ? lamerGreenMat : basinWhiteMat);
        lamer.position.set(vx - 0.58, y1 + 0.98, vanityZ - s * 0.06);
        const towel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.18), basinWhiteMat);
        towel.position.set(vx - 0.48, y1 + 0.96, vanityZ + s * 0.18);
        interiorGroup.add(aesop, lamer, towel);

        const stoolBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.18, 0.48, 10), bronzeGoldMat);
        stoolBase.position.set(vx, y1 + 0.24, vanityFrontZ);
        const stoolPad = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 14), stoolLeatherMat);
        stoolPad.position.set(vx, y1 + 0.52, vanityFrontZ);
        interiorGroup.add(stoolBase, stoolPad);
      }

      addSign(
        interiorGroup,
        14.0,
        3.65,
        vanityBackZ + s * 0.14,
        6.2,
        1.05,
        isFemale ? 0 : Math.PI,
        isFemale ? '女宾独立更衣柜 · 戴森梳妆区' : '男宾独立更衣柜 · 戴森洗护区',
        isFemale ? 'DYSON · LA MER · 智能感应更衣柜' : 'DYSON · AESOP · 智能感应更衣柜'
      );

      // 2) GRAND EXPANSIVE RECTANGULAR AQUA UNDERWATER-LIT MAIN THERMAL POOL (Identical 18.5m x 13.5m on BOTH wings!)
      const mainPoolZ = zOf(11.8);
      const mainPoolW = 18.5;
      const mainPoolD = 13.5;

      // Rich mocha-marble coping border around the grand rectangular turquoise pool
      const borderN = new THREE.Mesh(new THREE.BoxGeometry(mainPoolW + 1.2, 0.42, 0.6), poolEdgeMarbleMat);
      borderN.position.set(-7.0, y1 + 0.21, mainPoolZ - mainPoolD * 0.5 - 0.25);
      const borderS = new THREE.Mesh(new THREE.BoxGeometry(mainPoolW + 1.2, 0.42, 0.6), poolEdgeMarbleMat);
      borderS.position.set(-7.0, y1 + 0.21, mainPoolZ + mainPoolD * 0.5 + 0.25);
      const borderW = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, mainPoolD + 1.2), poolEdgeMarbleMat);
      borderW.position.set(-7.0 - mainPoolW * 0.5 - 0.25, y1 + 0.21, mainPoolZ);
      const borderE = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.42, mainPoolD + 1.2), poolEdgeMarbleMat);
      borderE.position.set(-7.0 + mainPoolW * 0.5 + 0.25, y1 + 0.21, mainPoolZ);
      interiorGroup.add(borderN, borderS, borderW, borderE);

      // Luminous turquoise-aqua water surface with glowing underwater LED spotlight pads!
      const mainWaterMat = new THREE.MeshStandardMaterial({
        color: 0x22c8e0,
        emissive: 0x0e9ab8,
        emissiveIntensity: 0.72,
        roughness: 0.1,
        metalness: 0.28
      });
      const mainWater = new THREE.Mesh(new THREE.BoxGeometry(mainPoolW, 0.32, mainPoolD), mainWaterMat);
      mainWater.position.set(-7.0, y1 + 0.18, mainPoolZ);
      interiorGroup.add(mainWater);
      poolMaterials.push({ mat: mainWaterMat, phase: isFemale ? 1.4 : 0.0 });

      // 4 Bright Underwater Pool Light Pads glowing through the turquoise water (exact reference look!)
      for (const lxOff of [-5.2, 5.2]) {
        for (const lzOff of [-3.2, 3.2]) {
          const lampPad = new THREE.Mesh(new THREE.CircleGeometry(1.15, 16), underwaterLampMat);
          lampPad.rotation.x = -Math.PI * 0.5;
          lampPad.position.set(-7.0 + lxOff, y1 + 0.35, mainPoolZ + lzOff);
          interiorGroup.add(lampPad);
        }
      }

      // ARTISTIC CEILING WATERFALL FEATURE (天幕艺术水景 — 从 10.2m 挑高天花板倾泻而下一注晶莹涓流，注入主汤池中心!)
      const wfTopY = floor1H - 0.22;
      const wfBotY = y1 + 0.34;
      const wfH = wfTopY - wfBotY;
      // Sculpted Brushed-Bronze Ceiling Oculus Ring + Warm Halo Light framing the falling water!
      const wfOculus = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 10, 28), bronzeGoldMat);
      wfOculus.rotation.x = Math.PI * 0.5;
      wfOculus.position.set(-7.0, wfTopY, mainPoolZ);
      const wfHalo = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.045, 8, 24), warmGlowMat);
      wfHalo.rotation.x = Math.PI * 0.5;
      wfHalo.position.set(-7.0, wfTopY - 0.02, mainPoolZ);
      const wfNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.28, 14), bronzeGoldMat);
      wfNozzle.position.set(-7.0, wfTopY - 0.12, mainPoolZ);
      interiorGroup.add(wfOculus, wfHalo, wfNozzle);

      // Procedural vertical shimmering water-streak texture (scrolls downward smoothly every frame!)
      const wfCanvas = document.createElement('canvas');
      wfCanvas.width = 128;
      wfCanvas.height = 256;
      const wfCtx = wfCanvas.getContext('2d');
      wfCtx.clearRect(0, 0, 128, 256);
      wfCtx.fillStyle = 'rgba(185, 246, 255, 0.32)';
      wfCtx.fillRect(0, 0, 128, 256);
      for (let st = 0; st < 28; st++) {
        const sx = (st * 19) % 128;
        const sy = (st * 47) % 256;
        const sh = 42 + (st % 4) * 26;
        const grad = wfCtx.createLinearGradient(0, sy, 0, sy + sh);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.5, st % 2 === 0 ? 'rgba(255, 255, 255, 0.92)' : 'rgba(165, 244, 255, 0.78)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        wfCtx.fillStyle = grad;
        wfCtx.fillRect(sx, sy, 3 + (st % 3) * 2, sh);
      }
      const wfCoreTex = new THREE.CanvasTexture(wfCanvas);
      wfCoreTex.wrapS = THREE.RepeatWrapping;
      wfCoreTex.wrapT = THREE.RepeatWrapping;
      wfCoreTex.repeat.set(2, 4);
      const wfVeilTex = wfCoreTex.clone();
      wfVeilTex.needsUpdate = true;
      wfVeilTex.repeat.set(3, 3);

      const wfCoreMat = new THREE.MeshBasicMaterial({
        map: wfCoreTex,
        color: 0xe6fbff,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const wfVeilMat = new THREE.MeshBasicMaterial({
        map: wfVeilTex,
        color: 0x9cf2ff,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const wfCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, wfH, 16, 1, true), wfCoreMat);
      wfCore.position.set(-7.0, wfBotY + wfH * 0.5, mainPoolZ);
      const wfVeil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, wfH, 16, 1, true), wfVeilMat);
      wfVeil.position.set(-7.0, wfBotY + wfH * 0.5, mainPoolZ);
      // Glowing frothy splash crown right where the stream strikes the pool center!
      const wfSplash = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 12, 8),
        new THREE.MeshBasicMaterial({ color: 0xe8fdff, transparent: true, opacity: 0.65, depthWrite: false })
      );
      wfSplash.scale.set(1.25, 0.45, 1.25);
      wfSplash.position.set(-7.0, wfBotY + 0.06, mainPoolZ);
      interiorGroup.add(wfCore, wfVeil, wfSplash);

      // 3 Animated Concentric Expanding Water Ripple Rings radiating outward from the center splash!
      const wfRipples = [];
      for (let ri = 0; ri < 3; ri++) {
        const ripMat = new THREE.MeshBasicMaterial({
          color: 0xd8fcff,
          transparent: true,
          opacity: 0.7,
          depthWrite: false
        });
        const rip = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.028, 6, 32), ripMat);
        rip.rotation.x = Math.PI * 0.5;
        rip.position.set(-7.0, wfBotY + 0.03, mainPoolZ);
        interiorGroup.add(rip);
        wfRipples.push({ mesh: rip, mat: ripMat, phase: ri / 3 });
      }
      ceilingWaterfalls.push({ coreTex: wfCoreTex, veilTex: wfVeilTex, splash: wfSplash, ripples: wfRipples, phase: isFemale ? 1.5 : 0 });

      // Soft rising mist wisps at the waterfall impact center
      for (let mi = 0; mi < 2; mi++) {
        const mSp = new THREE.Mesh(steamGeo, steamMat);
        mSp.position.set(-7.0, wfBotY + 0.45, mainPoolZ);
        interiorGroup.add(mSp);
        steamWisps.push({ mesh: mSp, bx: -7.0, bz: mainPoolZ, baseY: wfBotY + 0.35, phase: mi * 1.2 + (isFemale ? 2.0 : 0.4) });
      }

      // Iconic Curved Stainless-Steel Arch Entry Handrail (不锈钢弧形入水扶手 — right from reference photo!)
      const entryArch = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.055, 8, 24, Math.PI), chromeRailMat);
      entryArch.position.set(1.8, y1 + 0.35, mainPoolZ - s * 2.5);
      entryArch.rotation.y = Math.PI * 0.5;
      interiorGroup.add(entryArch);

      // Rising soft steam wisps & 3 relaxed bathers soaking in the grand turquoise main pool!
      for (let b = 0; b < 3; b++) {
        const bx = -12.5 + b * 5.2;
        const bz = mainPoolZ + (b % 2 === 0 ? -2.2 : 2.4);
        const soaker = createPoolSoaker(b % 2 === 0 ? 0xf2cba6 : 0xe4b58f, b !== 1);
        soaker.position.set(bx, y1 + 0.32, bz);
        soaker.rotation.y = b * 1.4;
        interiorGroup.add(soaker);
        poolSoakers.push({ group: soaker, baseY: y1 + 0.32, phase: b * 1.9 + (isFemale ? 2.2 : 0) });
        registerSpeaker('soaker', bx, y1, bz, null, isFemale ? 'f' : 'm');

        const sp = new THREE.Mesh(steamGeo, steamMat);
        sp.position.set(bx, y1 + 1.0, bz);
        interiorGroup.add(sp);
        steamWisps.push({ mesh: sp, bx, bz, baseY: y1 + 0.65, phase: b * 1.5 + (isFemale ? 2.8 : 0) });
      }

      // Elevated Side Terraced Specialty Spa Pools (Identical 7.0m x 5.2m on BOTH wings!)
      const sidePoolZ = zOf(23.5);
      const sidePools = isFemale
        ? [
            { x: -12.5, z: sidePoolZ, w: 7.0, d: 5.2, col: 0xf4f8ff, em: 0xcce2ff, name: '微气泡丝绢泉', sub: '39°C SILK SPRING' },
            { x: -3.2, z: sidePoolZ, w: 7.0, d: 5.2, col: 0xf27ea8, em: 0xb83868, name: '玫瑰精油美颜池', sub: '40°C ROSE AROMA' }
          ]
        : [
            { x: -12.5, z: sidePoolZ, w: 7.0, d: 5.2, col: 0xd98a36, em: 0x9c5514, name: '中药养生池', sub: '41°C HERBAL POOL' },
            { x: -3.2, z: sidePoolZ, w: 7.0, d: 5.2, col: 0x2674ff, em: 0x1044b8, name: '12℃ 冷水池', sub: '12°C COLD PLUNGE' }
          ];

      sidePools.forEach((ps, idx) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(ps.w + 0.7, 0.56, ps.d + 0.7), poolEdgeMarbleMat);
        frame.position.set(ps.x, y1 + 0.28, ps.z);
        const wMat = new THREE.MeshStandardMaterial({
          color: ps.col,
          emissive: ps.em,
          emissiveIntensity: 0.62,
          roughness: 0.12,
          metalness: 0.25
        });
        const water = new THREE.Mesh(new THREE.BoxGeometry(ps.w, 0.42, ps.d), wMat);
        water.position.set(ps.x, y1 + 0.36, ps.z);
        interiorGroup.add(frame, water);
        poolMaterials.push({ mat: wMat, phase: idx * 1.4 + (isFemale ? 2.5 : 0.4) });
        addSign(interiorGroup, ps.x, y1 + 2.65, ps.z, 3.8, 0.85, Math.PI * 0.5, ps.name, ps.sub);

        if (!ps.name.includes('冷水')) {
          const soaker = createPoolSoaker(0xefc5a0, true);
          soaker.position.set(ps.x + 1.1, y1 + 0.54, ps.z);
          soaker.rotation.y = -Math.PI * 0.4;
          interiorGroup.add(soaker);
          poolSoakers.push({ group: soaker, baseY: y1 + 0.54, phase: idx * 2.3 + (isFemale ? 1.1 : 0) });
        }
      });

      // 3) SIDE-BY-SIDE FINNISH DRY SAUNA + HERBAL STEAM ROOM (干蒸房与湿蒸房并列紧贴墙角、同向开门、浅纵深留足步行空间!)
      const roomD = 4.4; // Compact 4.4m depth leaving a wide 4.2m+ open promenade in front of both doors!
      const roomH = 3.8;
      const roomZ = zOf(26.8); // Flush against outer corner wall (+33.6 Women / -24.4 Men)!
      const roomBackZ = roomZ + s * roomD * 0.5;
      const roomFrontZ = roomZ - s * roomD * 0.5; // Both entrances face directly inward into the main bathing hall!

      // --- 3A) FINNISH DRY SAUNA (Left/West bay: x in [-39.2, -31.2]) ---
      const sCx = -35.2;
      const sW = 8.0;
      addWall(interiorGroup, sCx, 0, roomBackZ, sW, roomH, 0.26, cedarMat, true);
      addWall(interiorGroup, sCx - sW * 0.5, 0, roomZ, 0.26, roomH, roomD, cedarMat, true);
      addWall(interiorGroup, sCx + sW * 0.5, 0, roomZ, 0.26, roomH, roomD, cedarMat, true);
      const saunaRoof = new THREE.Mesh(new THREE.BoxGeometry(sW + 0.2, 0.22, roomD + 0.2), cedarMat);
      saunaRoof.position.set(sCx, roomH, roomZ);
      interiorGroup.add(saunaRoof);

      // Front Glass & Cedar Wall facing inward (same direction as Steam Room!) with Hinged Glass Door
      addWall(interiorGroup, sCx - 2.65, 0, roomFrontZ, 2.7, roomH, 0.22, glassMat, true);
      addWall(interiorGroup, sCx + 2.65, 0, roomFrontZ, 2.7, roomH, 0.22, glassMat, true);
      addWall(interiorGroup, sCx, 2.75, roomFrontZ, 2.6, roomH - 2.75, 0.24, cedarMat, false);
      addSign(
        interiorGroup,
        sCx,
        3.25,
        roomFrontZ - s * 0.22,
        4.6,
        0.95,
        isFemale ? Math.PI : 0,
        '芬兰干蒸房 · 红雪松实木',
        'FINNISH DRY SAUNA · 85°C · 推门步入'
      );

      // Hinged Tempered-Glass & Cedar Sauna Door (opens automatically on approach!)
      const doorPivot = new THREE.Group();
      doorPivot.position.set(sCx - 1.24, 0, roomFrontZ);
      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.68, 0.08), autoDoorGlassMat);
      doorGlass.position.set(1.22, 1.36, 0);
      const doorTopFrame = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.12, 0.14), cedarMat);
      doorTopFrame.position.set(1.22, 2.68, 0);
      const doorBotFrame = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.14, 0.14), cedarMat);
      doorBotFrame.position.set(1.22, 0.08, 0);
      const doorHandleOut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.65, 8), cedarMat);
      doorHandleOut.position.set(2.2, 1.22, -s * 0.1);
      const doorHandleIn = doorHandleOut.clone();
      doorHandleIn.position.z = s * 0.1;
      doorPivot.add(doorGlass, doorTopFrame, doorBotFrame, doorHandleOut, doorHandleIn);
      interiorGroup.add(doorPivot);
      saunaDoors.push({ pivot: doorPivot, doorX: sCx, doorZ: roomFrontZ, angle: 0 });

      // Inside Dry Sauna: 2-Tier Stepped Cedar Benches along back wall + Slatted Backrest + Duckboard Floor!
      const benchHigh = new THREE.Mesh(new THREE.BoxGeometry(sW - 0.8, 1.0, 0.92), cedarMat);
      benchHigh.position.set(sCx, y1 + 0.5, roomBackZ - s * 0.62);
      const benchLow = new THREE.Mesh(new THREE.BoxGeometry(sW - 0.8, 0.5, 0.88), cedarMat);
      benchLow.position.set(sCx, y1 + 0.25, roomBackZ - s * 1.48);
      const saunaGlowStrip = new THREE.Mesh(new THREE.BoxGeometry(sW - 1.2, 0.1, 0.1), warmGlowMat);
      saunaGlowStrip.position.set(sCx, y1 + 0.14, roomBackZ - s * 1.94);
      interiorGroup.add(benchLow, benchHigh, saunaGlowStrip);

      // Slatted Cedar Ergonomic Backrest Rails + Hidden Amber Backlight along Back Cedar Wall!
      const backGlow = new THREE.Mesh(new THREE.BoxGeometry(sW - 1.0, 0.12, 0.06), warmGlowMat);
      backGlow.position.set(sCx, y1 + 1.88, roomBackZ - s * 0.18);
      interiorGroup.add(backGlow);
      for (let br = 0; br < 4; br++) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(sW - 0.9, 0.1, 0.07), cedarMat);
        rail.position.set(sCx, y1 + 1.48 + br * 0.16, roomBackZ - s * 0.24);
        interiorGroup.add(rail);
      }

      // Solid Cedar Slatted Duckboard Floor Mat across front walkway inside sauna
      for (let ds = 0; ds < 6; ds++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(sW - 1.0, 0.04, 0.24), cedarMat);
        slat.position.set(sCx, y1 + 0.025, roomFrontZ + s * (0.45 + ds * 0.3));
        interiorGroup.add(slat);
      }

      // Volcanic-Stone Finnish Sauna Stove + Cedar Guardrail + Wooden Bucket & Ladle + Brass Thermo & Sand Timer!
      const stoveX = sCx + 2.75;
      const stoveZ = roomFrontZ + s * 1.1;
      const stoveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 1.02, 12), darkSlateMat);
      stoveBody.position.set(stoveX, y1 + 0.51, stoveZ);
      const hotRocks = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({ color: 0xff4500, emissive: 0xff2a00, emissiveIntensity: 1.5, roughness: 0.7 })
      );
      hotRocks.scale.set(1.0, 0.5, 1.0);
      hotRocks.position.set(stoveX, y1 + 1.08, stoveZ);
      const stoveGuard = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.042, 8, 20), cedarMat);
      stoveGuard.rotation.x = Math.PI * 0.5;
      stoveGuard.position.set(stoveX, y1 + 0.94, stoveZ);
      const saunaBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.25, 12), cedarMat);
      saunaBucket.position.set(sCx + 1.6, y1 + 0.62, roomBackZ - s * 1.48);
      const bucketHoop = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.012, 6, 14), bronzeGoldMat);
      bucketHoop.rotation.x = Math.PI * 0.5;
      bucketHoop.position.set(sCx + 1.6, y1 + 0.64, roomBackZ - s * 1.48);
      const ladle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), warmWoodMat);
      ladle.position.set(sCx + 1.66, y1 + 0.82, roomBackZ - s * 1.48);
      ladle.rotation.z = -0.45;
      const thermoRim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 16), bronzeGoldMat);
      thermoRim.rotation.z = Math.PI * 0.5;
      thermoRim.position.set(sCx - sW * 0.5 + 0.18, y1 + 2.15, roomZ);
      const thermoFace = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), new THREE.MeshBasicMaterial({ color: 0xfff8e6 }));
      thermoFace.rotation.y = Math.PI * 0.5;
      thermoFace.position.set(sCx - sW * 0.5 + 0.21, y1 + 2.15, roomZ);
      const sandFrame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.14), cedarMat);
      sandFrame.position.set(sCx - sW * 0.5 + 0.18, y1 + 2.15, roomZ - s * 0.55);
      const sandGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 8), warmGlowMat);
      sandGlass.position.set(sCx - sW * 0.5 + 0.21, y1 + 2.15, roomZ - s * 0.55);
      interiorGroup.add(stoveBody, hotRocks, stoveGuard, saunaBucket, bucketHoop, ladle, thermoRim, thermoFace, sandFrame, sandGlass);

      // 3 Interactive Towel-Wrapped Guests inside the Dry Sauna (face inward toward doorway; stand up when player enters!)
      const saunaGuestSpots = [
        { x: sCx - 2.1, y: y1 + 1.0, z: roomBackZ - s * 0.65, skin: 0xf2cba6, offAng: -0.9 },
        { x: sCx + 0.4, y: y1 + 1.0, z: roomBackZ - s * 0.65, skin: 0xe6ba94, offAng: 0.9 },
        { x: sCx - 0.85, y: y1 + 0.5, z: roomBackZ - s * 1.48, skin: 0xf4d2b4, offAng: 2.6 }
      ];
      const thisRoomGuests = [];
      saunaGuestSpots.forEach((sg, idx) => {
        const bather = createSeatedSaunaGuest(isFemale, sg.skin);
        bather.group.position.set(sg.x, sg.y, sg.z);
        bather.group.rotation.y = isFemale ? Math.PI : 0; // Facing directly toward the glass doorway!
        interiorGroup.add(bather.group);
        registerSpeaker('sauna', sg.x, y1, sg.z, bather.group, isFemale ? 'f' : 'm');
        thisRoomGuests.push({
          bather,
          seatX: sg.x,
          seatY: sg.y,
          seatZ: sg.z,
          offAng: sg.offAng,
          phase: idx * 1.9 + (isFemale ? 2.4 : 0),
          standing: false
        });
      });
      saunaRoomsLive.push({
        minX: sCx - sW * 0.5 + 0.35,
        maxX: sCx + sW * 0.5 - 0.35,
        walkMinX: sCx - 2.8,
        walkMaxX: sCx + 1.6,
        minZ: Math.min(roomBackZ, roomFrontZ) + 0.25,
        maxZ: Math.max(roomBackZ, roomFrontZ) - 0.25,
        walkMinZ: isFemale ? roomFrontZ + 0.65 : roomFrontZ - 1.65,
        walkMaxZ: isFemale ? roomFrontZ + 1.65 : roomFrontZ - 0.65,
        floorY: y1,
        guests: thisRoomGuests
      });

      // --- 3B) WALKABLE HERBAL STEAM ROOM (Right/East bay side-by-side: x in [-31.0, -23.0], SAME door direction!) ---
      const stCx = -27.0;
      const stZ = roomZ;
      const stW = 8.0;
      const stD = roomD;
      const stH = roomH;
      const steamTileMat = new THREE.MeshStandardMaterial({ color: 0x1e383b, roughness: 0.26, metalness: 0.28 });
      const steamBenchMat = new THREE.MeshStandardMaterial({ color: 0xdce8e8, roughness: 0.2, metalness: 0.14 });
      const steamGlowMat = new THREE.MeshBasicMaterial({ color: 0x62f2ff });
      const steamDoorFaceZ = roomFrontZ; // Flush side-by-side with Dry Sauna door!
      const steamBackZ = roomBackZ;

      // Solid Back, West & East mosaic-tiled steam walls + ceiling
      addWall(interiorGroup, stCx, 0, steamBackZ, stW, stH, 0.26, steamTileMat, true);
      addWall(interiorGroup, stCx - stW * 0.5, 0, stZ, 0.26, stH, stD, steamTileMat, true);
      addWall(interiorGroup, stCx + stW * 0.5, 0, stZ, 0.26, stH, stD, steamTileMat, true);
      const stRoof = new THREE.Mesh(new THREE.BoxGeometry(stW + 0.2, 0.24, stD + 0.2), steamTileMat);
      stRoof.position.set(stCx, stH, stZ);
      interiorGroup.add(stRoof);

      // Front Frosted-Glass Steam Wall with Hinged Walk-In Glass Door (同向推门步入湿蒸房!)
      addWall(interiorGroup, stCx - 2.65, 0, steamDoorFaceZ, 2.7, stH, 0.22, glassMat, true);
      addWall(interiorGroup, stCx + 2.65, 0, steamDoorFaceZ, 2.7, stH, 0.22, glassMat, true);
      addWall(interiorGroup, stCx, 2.75, steamDoorFaceZ, 2.6, stH - 2.75, 0.24, steamTileMat, false);
      addSign(
        interiorGroup,
        stCx,
        3.25,
        steamDoorFaceZ - s * 0.22,
        4.6,
        0.95,
        isFemale ? Math.PI : 0,
        '草本湿蒸房 · 水雾缭绕',
        'HERBAL STEAM ROOM · 48°C · 100% 湿度 · 推门步入',
        '#0f2428',
        '#d8fbff',
        '#52e5f5'
      );

      // Hinged Tempered-Glass Steam Room Door (opens automatically on approach!)
      const stDoorPivot = new THREE.Group();
      stDoorPivot.position.set(stCx - 1.24, 0, steamDoorFaceZ);
      const stDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.68, 0.08), autoDoorGlassMat);
      stDoorGlass.position.set(1.22, 1.36, 0);
      const stDoorTop = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.1, 0.14), chromeRailMat);
      stDoorTop.position.set(1.22, 2.68, 0);
      const stDoorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.62, 8), chromeRailMat);
      stDoorHandle.position.set(2.2, 1.22, -s * 0.1);
      stDoorPivot.add(stDoorGlass, stDoorTop, stDoorHandle);
      interiorGroup.add(stDoorPivot);
      saunaDoors.push({ pivot: stDoorPivot, doorX: stCx, doorZ: steamDoorFaceZ, angle: 0 });

      // Heated L-Shaped Marble Steam Benches + Glowing Cyan-Turquoise Under-Bench LED Strip + Herbal Steam Vent!
      const stBenchBack = new THREE.Mesh(new THREE.BoxGeometry(stW - 0.8, 0.56, 0.96), steamBenchMat);
      stBenchBack.position.set(stCx, y1 + 0.28, steamBackZ - s * 0.65);
      const stBenchSide = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, stD - 1.6), steamBenchMat);
      stBenchSide.position.set(stCx + stW * 0.5 - 0.65, y1 + 0.28, stZ);
      const stGlowStrip = new THREE.Mesh(new THREE.BoxGeometry(stW - 1.2, 0.08, 0.08), steamGlowMat);
      stGlowStrip.position.set(stCx, y1 + 0.1, steamBackZ - s * 1.18);
      const steamVent = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.22, 12), chromeRailMat);
      steamVent.position.set(stCx - 2.3, y1 + 0.11, steamBackZ - s * 1.45);
      interiorGroup.add(stBenchBack, stBenchSide, stGlowStrip, steamVent);

      // Soft Volumetric Misty Haze Layer + 16 Dense Rising & Swirling Steam Clouds filling the Herbal Steam Room!
      const mistCloudMat = new THREE.MeshBasicMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.24, depthWrite: false });
      const mistVol = new THREE.Mesh(new THREE.BoxGeometry(stW - 0.6, stH - 0.5, stD - 0.6), new THREE.MeshBasicMaterial({
        color: 0xdff9ff,
        transparent: true,
        opacity: 0.13,
        depthWrite: false
      }));
      mistVol.position.set(stCx, y1 + stH * 0.48, stZ);
      interiorGroup.add(mistVol);
      for (let m = 0; m < 16; m++) {
        const mx = stCx - 2.8 + (m % 4) * 1.85;
        const mz = stZ - 1.2 + Math.floor(m / 4) * 0.8;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.82 + (m % 3) * 0.2, 8, 7), mistCloudMat);
        puff.scale.set(1.35, 0.72, 1.35);
        puff.position.set(mx, y1 + 0.65 + (m % 3) * 0.55, mz);
        interiorGroup.add(puff);
        steamWisps.push({ mesh: puff, bx: mx, bz: mz, baseY: y1 + 0.55 + (m % 3) * 0.45, phase: m * 0.85 + (isFemale ? 1.5 : 0) });
      }

      // 2 Relaxed Towel-Wrapped Guests enjoying the misty Herbal Steam Room!
      for (const [gxOff, gSkin] of [[-1.3, 0xf2cba6], [1.1, 0xe4b58f]]) {
        const stGuest = createRealisticHuman({
          isFemale,
          skinColor: gSkin,
          hairColor: 0x1b1717,
          bottomColor: 0xf4eee4,
          outfit: 'towel',
          pose: 'seated',
          variant: qsSaunaCounter++,
          shadow: false
        });
        stGuest.group.position.set(stCx + gxOff, y1 + 0.56, steamBackZ - s * 0.68);
        stGuest.group.rotation.y = isFemale ? Math.PI : 0;
        interiorGroup.add(stGuest.group);
        registerSpeaker('sauna', stCx + gxOff, y1, steamBackZ - s * 0.68, null, isFemale ? 'f' : 'm');
      }

      // 3.5) INDIVIDUAL PRIVATE SOAKING TUBS (独立单人私汤泡池 — 1:1 Mirror-Equal 4 Tubs on BOTH Wings!)
      const soloX = -24.2;
      const soloZs = [zOf(4.2), zOf(8.4), zOf(12.6), zOf(16.8)];
      const soloTubMat = new THREE.MeshStandardMaterial({ color: 0xd8cbb8, roughness: 0.24, metalness: 0.12 });
      const soloFrameMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.32, metalness: 0.85 });
      const frostedGlassMat = new THREE.MeshStandardMaterial({
        color: 0xf4f0e8,
        transparent: true,
        opacity: 0.72,
        roughness: 0.42,
        metalness: 0.08,
        side: THREE.DoubleSide
      });
      const soloWaterMat = new THREE.MeshStandardMaterial({
        color: 0x3ee4f2,
        emissive: 0x16b8cf,
        emissiveIntensity: 0.82,
        roughness: 0.08,
        metalness: 0.22
      });
      poolMaterials.push({ mat: soloWaterMat, phase: isFemale ? 2.1 : 0.7 });
      const pebbleBedMat = new THREE.MeshStandardMaterial({ color: 0x3b3630, roughness: 0.92 });
      const sconceGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe9b0 });
      const waterStreamMat = new THREE.MeshBasicMaterial({ color: 0xc8fbff, transparent: true, opacity: 0.72 });

      // Continuous recessed pebble-bed trench + stone walkway step along the solo tub row
      const soloSpan = Math.abs(soloZs[soloZs.length - 1] - soloZs[0]) + 3.2;
      const soloMidZ = (soloZs[0] + soloZs[soloZs.length - 1]) * 0.5;
      const pebbleTrench = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.08, soloSpan), pebbleBedMat);
      pebbleTrench.position.set(soloX, y1 + 0.04, soloMidZ);
      const soloStep = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, soloSpan), poolEdgeMarbleMat);
      soloStep.position.set(soloX + 1.9, y1 + 0.07, soloMidZ);
      interiorGroup.add(pebbleTrench, soloStep);

      soloZs.forEach((sz, idx) => {
        // Floating warm golden LED under-glow illuminating the pebble bed beneath each solo tub!
        const baseGlow = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.1, 2.06), warmGlowMat);
        baseGlow.position.set(soloX, y1 + 0.12, sz);
        // Sculpted champagne-stone freestanding square soaking tub with smooth outer walls
        const tubShell = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.68, 2.22), soloTubMat);
        tubShell.position.set(soloX, y1 + 0.48, sz);
        // Luminous turquoise-aqua water surface inside the tub
        const tubWater = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.12, 1.94), soloWaterMat);
        tubWater.position.set(soloX, y1 + 0.78, sz);
        // Subtle chrome water spout + gentle falling water stream into the solo tub!
        const spout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.1), chromeRailMat);
        spout.position.set(soloX - 1.05, y1 + 1.05, sz);
        const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.28, 6), waterStreamMat);
        stream.position.set(soloX - 0.94, y1 + 0.9, sz);
        // Sleek twin-post black-steel & light-oak entry handrail on front edge (matches reference photo!)
        for (const rzOff of [-0.26, 0.26]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.02, 8), soloFrameMat);
          post.position.set(soloX + 1.24, y1 + 0.56, sz + 0.65 + rzOff);
          interiorGroup.add(post);
        }
        const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.68), soloTubMat);
        railBar.position.set(soloX + 1.24, y1 + 1.08, sz + 0.65);
        // Warm circular alabaster wall sconce beside each tub
        const sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 14), sconceGlowMat);
        sconce.rotation.z = Math.PI * 0.5;
        sconce.position.set(soloX - 1.24, y1 + 2.25, sz);
        interiorGroup.add(baseGlow, tubShell, tubWater, spout, stream, railBar, sconce);

        // Tall Black-Steel Framed Frosted/Fluted Privacy Glass Divider Screens between tubs!
        const divZ = sz - s * 2.1;
        const divFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.75, 0.06), soloFrameMat);
        divFrameL.position.set(soloX - 1.15, y1 + 1.38, divZ);
        const divFrameR = divFrameL.clone();
        divFrameR.position.x = soloX + 1.15;
        const divTop = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.06, 0.06), soloFrameMat);
        divTop.position.set(soloX, y1 + 2.74, divZ);
        const divGlass = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.95, 0.04), frostedGlassMat);
        divGlass.position.set(soloX, y1 + 1.72, divZ);
        interiorGroup.add(divFrameL, divFrameR, divTop, divGlass);

        // 2 out of 4 solo tubs have a relaxed soaking guest + rising soft steam wisps!
        if (idx === 0 || idx === 2) {
          const soloSoaker = createPoolSoaker(idx === 0 ? 0xf2cba6 : 0xe4b58f, idx === 0);
          soloSoaker.position.set(soloX, y1 + 0.72, sz);
          soloSoaker.rotation.y = Math.PI * 0.5; // Facing East toward the grand main pool!
          interiorGroup.add(soloSoaker);
          poolSoakers.push({ group: soloSoaker, baseY: y1 + 0.72, phase: idx * 2.1 + (isFemale ? 1.6 : 0.3) });
          registerSpeaker('soaker', soloX, y1, sz, null, isFemale ? 'f' : 'm');

          const sp = new THREE.Mesh(steamGeo, steamMat);
          sp.position.set(soloX, y1 + 1.25, sz);
          interiorGroup.add(sp);
          steamWisps.push({ mesh: sp, bx: soloX, bz: sz, baseY: y1 + 1.0, phase: idx * 1.7 + (isFemale ? 2.1 : 0) });
        }
      });

      // 4) ULTRA-LUXURY CORNER-TUCKED 6-BED HEATED JADE-MARBLE SCRUB SANCTUARY (1:1 Mirror-Equal 6 Beds on BOTH Wings!)
      const scrubCount = 6;
      const scrubStartZ = zOf(2.4);
      const scrubStepZ = s * 3.35;
      const scrubX = -36.5;
      const scrubSignZ = scrubStartZ + scrubStepZ * 2.5;
      const scrubSpanZ = Math.abs(scrubStepZ) * scrubCount + 1.2;

      // Full-height Backlit Veined-Marble Feature Wall + Overhead Slatted Walnut Canopy Pergola with Indirect Amber Glow!
      const scrubBackWall = new THREE.Mesh(new THREE.PlaneGeometry(scrubSpanZ, 4.4), veinedMarbleMat);
      scrubBackWall.rotation.y = Math.PI * 0.5;
      scrubBackWall.position.set(-39.35, y1 + 2.2, scrubSignZ);
      const scrubWallCoveTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, scrubSpanZ - 0.4), warmGlowMat);
      scrubWallCoveTop.position.set(-39.28, y1 + 3.45, scrubSignZ);
      const scrubCanopyFrame = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.18, scrubSpanZ), darkWoodMat);
      scrubCanopyFrame.position.set(-36.5, y1 + 3.55, scrubSignZ);
      const scrubCanopyTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, scrubSpanZ + 0.1), bronzeGoldMat);
      scrubCanopyTrim.position.set(-33.6, y1 + 3.55, scrubSignZ);
      const scrubCanopyGlow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, scrubSpanZ - 0.6), warmGlowMat);
      scrubCanopyGlow.position.set(-33.8, y1 + 3.42, scrubSignZ);
      interiorGroup.add(scrubBackWall, scrubWallCoveTop, scrubCanopyFrame, scrubCanopyTrim, scrubCanopyGlow);

      addSign(
        interiorGroup,
        -33.5,
        3.95,
        scrubSignZ,
        6.6,
        1.15,
        Math.PI * 0.5,
        isFemale ? '女宾尊享独立搓澡区 · 6床恒温玉石床' : '男宾尊享独立搓澡区 · 6床恒温玉石床',
        '红酒 · 牛奶 · 精油高阶助浴 · 私人独立隔间'
      );

      const jadeBedMat = new THREE.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.18, metalness: 0.16 });
      const pillowLeatherMat = new THREE.MeshStandardMaterial({ color: 0x4a3428, roughness: 0.45 });
      const towelFoldMat = new THREE.MeshStandardMaterial({ color: 0xfaf5eb, roughness: 0.85 });
      const wineBottleMat = new THREE.MeshStandardMaterial({ color: 0x7a1228, roughness: 0.15, metalness: 0.2 });
      const milkBottleMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.2 });

      for (let i = 0; i < scrubCount; i++) {
        const bz = scrubStartZ + i * scrubStepZ;

        // Luxury Black-Bronze Framed Frosted-Glass + Walnut Slatted Partition Screen between adjacent scrub bays!
        if (i < scrubCount - 1) {
          const divZ = bz + scrubStepZ * 0.5;
          const divBase = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.95, 0.16), darkWoodMat);
          divBase.position.set(-36.6, y1 + 0.48, divZ);
          const divGlass = new THREE.Mesh(new THREE.BoxGeometry(5.3, 1.85, 0.06), frostedGlassMat);
          divGlass.position.set(-36.6, y1 + 1.88, divZ);
          const divRailMid = new THREE.Mesh(new THREE.BoxGeometry(5.55, 0.08, 0.18), bronzeGoldMat);
          divRailMid.position.set(-36.6, y1 + 0.96, divZ);
          const divRailTop = divRailMid.clone();
          divRailTop.position.y = y1 + 2.82;
          const divEndPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.45, 0.16), soloFrameMat);
          divEndPost.position.set(-33.85, y1 + 1.72, divZ);
          interiorGroup.add(divBase, divGlass, divRailMid, divRailTop, divEndPost);
        }

        // Sculpted Floating Heated Jade-Marble Scrub Bed w/ Recessed Warm LED Under-Glow & Bronze Plinth Trim!
        const bedGlow = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.92), warmGlowMat);
        bedGlow.position.set(scrubX, y1 + 0.08, bz);
        const bedPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.58, 0.88), darkMarbleCounterMat);
        bedPlinth.position.set(scrubX, y1 + 0.34, bz);
        const stoneBed = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.18, 1.14), jadeBedMat);
        stoneBed.position.set(scrubX, y1 + 0.7, bz);
        const bedGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.04, 1.16), bronzeGoldMat);
        bedGoldTrim.position.set(scrubX, y1 + 0.61, bz);
        // Ergonomic dark-leather neck bolster pillow + neatly folded warm ivory towel at foot of bed
        const pillow = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.64, 10), pillowLeatherMat);
        pillow.rotation.x = Math.PI * 0.5;
        pillow.position.set(scrubX - 0.84, y1 + 0.85, bz);
        const footTowel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.56), towelFoldMat);
        footTowel.position.set(scrubX + 0.92, y1 + 0.83, bz);

        // Wall-Mounted Brushed-Bronze Rainfall Rinse Shower & Mixer Valve + Warm Sconce on West Wall behind each bed!
        const showerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.55, 8), bronzeGoldMat);
        showerPipe.position.set(-39.22, y1 + 1.65, bz - s * 0.45);
        const showerHead = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 12), bronzeGoldMat);
        showerHead.position.set(-38.92, y1 + 2.42, bz - s * 0.45);
        const baySconce = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12), sconceGlowMat);
        baySconce.rotation.z = Math.PI * 0.5;
        baySconce.position.set(-39.26, y1 + 2.35, bz + s * 0.45);

        // Bespoke Brass & Marble Amenities Trolley (红酒/牛奶/精油助浴瓶 + 雪松木桶) beside each bed!
        const trolleyTop = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.42), jadeBedMat);
        trolleyTop.position.set(scrubX - 0.82, y1 + 0.68, bz - s * 0.82);
        const trolleyLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.66, 8), bronzeGoldMat);
        trolleyLeg.position.set(scrubX - 0.82, y1 + 0.34, bz - s * 0.82);
        const wineBtl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.24, 8), wineBottleMat);
        wineBtl.position.set(scrubX - 0.94, y1 + 0.82, bz - s * 0.82);
        const milkBtl = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.2, 8), milkBottleMat);
        milkBtl.position.set(scrubX - 0.72, y1 + 0.8, bz - s * 0.82);
        const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.3, 10), cedarMat);
        bucket.position.set(scrubX - 0.25, y1 + 0.16, bz - s * 0.82);
        interiorGroup.add(
          bedGlow, bedPlinth, stoneBed, bedGoldTrim, pillow, footTowel,
          showerPipe, showerHead, baySconce, trolleyTop, trolleyLeg, wineBtl, milkBtl, bucket
        );

        // Leave 2 out of 6 beds empty/available (i = 1, 4); alternate supine (仰卧: i = 0, 3) & prone (俯卧: i = 2, 5)!
        const isOccupied = i !== 1 && i !== 4;
        if (isOccupied) {
          const isProne = i === 2 || i === 5;
          const guestSkins = [0xf2cba6, 0xe8bc96, 0xf6d5b8];
          const guest = createLyingBathGuest(guestSkins[i % guestSkins.length], isFemale, isProne);
          guest.position.set(scrubX, y1 + 0.79, bz);
          guest.rotation.y = Math.PI * 0.5;
          interiorGroup.add(guest);

          // Standing Scrub Master (搓澡师傅) right beside occupied beds, animated scrubbing!
          const master = createScrubMaster(isFemale, i % 2 === 0 ? 0xe4b58f : 0xd6a278);
          const masterZ = bz + s * 0.86;
          master.group.position.set(scrubX + 0.15, y1, masterZ);
          master.group.rotation.y = isFemale ? Math.PI : 0; // Facing directly toward the guest on the stone bed!
          interiorGroup.add(master.group);
          scrubMasters.push({ master, phase: i * 1.15 + (isFemale ? 2.5 : 0) });
          if (i === 0 || i === 2) {
            registerSpeaker('scrub_master', scrubX + 0.15, y1, masterZ, null, isFemale ? 'f' : 'm');
          }
        }
      }

      // 5) LUXURY BATHHOUSE BEVERAGE & FRESH FRUIT HYDRATION BAR (沐浴区 · 冰饮鲜果补水吧 — 1:1 Mirror-Equal!)
      const barX = 6.6;
      const barZ = zOf(8.2);
      addWall(interiorGroup, barX, 0, barZ, 1.45, 0.96, 5.8, darkWoodMat, true);
      const barTop = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.1, 6.0), darkMarbleCounterMat);
      barTop.position.set(barX - 0.06, y1 + 0.98, barZ);
      const barKick = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 5.7), warmGlowMat);
      barKick.position.set(barX - 0.04, y1 + 0.04, barZ);
      interiorGroup.add(barTop, barKick);

      // Illuminated Chilled Beverage Display Fridge (恒温冰饮柜 — 依云/Voss/巴黎水/鲜椰青/电解质饮品!)
      const fridgeZ = barZ - s * 1.95;
      const fridgeBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.05, 1.45), darkSlateMat);
      fridgeBody.position.set(barX + 0.16, y1 + 1.02, fridgeZ);
      const fridgeGlow = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 1.72, 1.24),
        new THREE.MeshBasicMaterial({ color: 0xe6f8ff })
      );
      fridgeGlow.position.set(barX - 0.28, y1 + 1.1, fridgeZ);
      const fridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.82, 1.32), glassMat);
      fridgeGlass.position.set(barX - 0.34, y1 + 1.1, fridgeZ);
      interiorGroup.add(fridgeBody, fridgeGlow, fridgeGlass);

      // Stocked rows of colorful chilled drink bottles inside & on the counter
      const bottleCols = [0x38bdf8, 0x22c55e, 0xfbbf24, 0xf472b6, 0xe0f2fe];
      for (let row = 0; row < 3; row++) {
        for (let bi = 0; bi < 5; bi++) {
          const bMat = new THREE.MeshStandardMaterial({
            color: bottleCols[(bi + row) % bottleCols.length],
            roughness: 0.16,
            metalness: 0.18
          });
          const btl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.24, 8), bMat);
          btl.position.set(barX - 0.14, y1 + 0.56 + row * 0.44, fridgeZ - 0.44 + bi * 0.22);
          interiorGroup.add(btl);
        }
      }

      // Self-Serve Iced Lemon-Mint Water Dispenser & Chilled Glasses (冰镇柠檬薄荷水桶 + 玻璃杯!)
      const dispBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.14, 12), bronzeGoldMat);
      dispBase.position.set(barX - 0.18, y1 + 1.1, barZ - s * 0.55);
      const dispJar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.46, 14),
        new THREE.MeshStandardMaterial({ color: 0xd9f7ff, transparent: true, opacity: 0.55, roughness: 0.08 })
      );
      dispJar.position.set(barX - 0.18, y1 + 1.38, barZ - s * 0.55);
      const dispWater = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.17, 0.34, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff59d, transparent: true, opacity: 0.65 })
      );
      dispWater.position.set(barX - 0.18, y1 + 1.32, barZ - s * 0.55);
      interiorGroup.add(dispBase, dispJar, dispWater);
      for (let gi = 0; gi < 4; gi++) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.12, 8), glassMat);
        cup.position.set(barX - 0.46, y1 + 1.09, barZ - s * 0.85 + gi * 0.14);
        interiorGroup.add(cup);
      }

      // Twin Crushed-Ice Fruit Bowls piled with Watermelon, Cantaloupe, Shine Muscat Grapes & Cherries + Fresh Coconuts!
      const iceMat = new THREE.MeshStandardMaterial({ color: 0xeef9ff, roughness: 0.22, metalness: 0.1 });
      const fruitMats = [
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 }), // Watermelon / Cherries
        new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.32 }), // Shine Muscat Grapes
        new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.38 }), // Cantaloupe / Orange
        new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.25 })  // Dark Cherries
      ];
      for (const fzOff of [s * 0.65, s * 1.85]) {
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.32, 0.18, 16), bronzeGoldMat);
        bowl.position.set(barX - 0.15, y1 + 1.12, barZ + fzOff);
        const iceBed = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.4, 0.06, 14), iceMat);
        iceBed.position.set(barX - 0.15, y1 + 1.2, barZ + fzOff);
        interiorGroup.add(bowl, iceBed);
        for (let fi = 0; fi < 9; fi++) {
          const ang = (fi / 9) * Math.PI * 2;
          const rF = fi === 0 ? 0 : 0.16 + (fi % 2) * 0.11;
          const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 7), fruitMats[fi % fruitMats.length]);
          fruit.position.set(
            barX - 0.15 + Math.cos(ang) * rF,
            y1 + 1.27 + (fi === 0 ? 0.06 : 0),
            barZ + fzOff + Math.sin(ang) * rF
          );
          interiorGroup.add(fruit);
        }
      }
      // Fresh Young Coconuts w/ Straws ready to grab!
      const cocoMat = new THREE.MeshStandardMaterial({ color: 0xf5f0dc, roughness: 0.65 });
      for (let ci = 0; ci < 3; ci++) {
        const coco = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), cocoMat);
        coco.position.set(barX - 0.42, y1 + 1.13, barZ + s * (0.05 + ci * 0.24));
        const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.18, 6), fruitMats[1]);
        straw.position.set(barX - 0.42, y1 + 1.26, barZ + s * (0.05 + ci * 0.24));
        straw.rotation.z = 0.22;
        interiorGroup.add(coco, straw);
      }

      addSign(
        interiorGroup,
        7.62,
        y1 + 2.75,
        barZ,
        5.2,
        1.05,
        -Math.PI * 0.5,
        '沐浴区 · 冰饮鲜果补水吧',
        '依云 · 巴黎水 · 鲜椰青 · 鲜切水果无限畅饮',
        '#142228',
        '#e8fff8',
        '#4ee4c4'
      );
      hydrationBars.push({ x: barX - 1.2, y: y1, z: barZ, isFemale });
    }

    buildPrivateBathWing(false); // North Wing: 男宾沐浴 & 搓澡区
    buildPrivateBathWing(true);  // South Wing: 女宾沐浴 & 搓澡区
  }

  // =========================================================================
  // 3.5 SHARED LUXURY SOFT-FURNISHING HELPERS (2F / 3F / 4F 软装舒适度套件)
  // =========================================================================
  const travertinePotMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb8, roughness: 0.72, metalness: 0.05 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x382b22, roughness: 0.95 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.88 });
  const oliveLeafMat = new THREE.MeshStandardMaterial({ color: 0x597352, roughness: 0.78 });
  const ficusLeafMat = new THREE.MeshStandardMaterial({ color: 0x3b6340, roughness: 0.75 });
  const linenShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfff3dc,
    emissive: 0xffc87a,
    emissiveIntensity: 0.85,
    roughness: 0.45
  });
  const alabasterOrbMat = new THREE.MeshStandardMaterial({
    color: 0xfff6e5,
    emissive: 0xffd28e,
    emissiveIntensity: 1.05,
    roughness: 0.25
  });
  const ceramicTeaMat = new THREE.MeshStandardMaterial({ color: 0xf0e8da, roughness: 0.28, metalness: 0.08 });
  const candleGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xffa834,
    emissiveIntensity: 1.6
  });

  function addPottedTree(x, y, z, scale = 1.0, style = 'olive') {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * scale, 0.36 * scale, 0.68 * scale, 12), travertinePotMat);
    pot.position.y = 0.34 * scale;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.46 * scale, 0.03 * scale, 6, 16), bronzeGoldMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 0.67 * scale;
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * scale, 0.42 * scale, 0.06 * scale, 10), soilMat);
    soil.position.y = 0.65 * scale;
    g.add(pot, rim, soil);

    if (style === 'bamboo') {
      for (let b = 0; b < 5; b++) {
        const a = (b / 5) * Math.PI * 2;
        const r = 0.14 * scale;
        const h = (2.5 + (b % 3) * 0.45) * scale;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * scale, 0.042 * scale, h, 6), bambooMat);
        stalk.position.set(Math.cos(a) * r, 0.65 * scale + h * 0.5, Math.sin(a) * r);
        stalk.rotation.z = (b % 2 === 0 ? 1 : -1) * 0.04;
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.36 * scale, 8, 6), oliveLeafMat);
        tuft.scale.set(1.25, 0.65, 1.25);
        tuft.position.set(Math.cos(a) * r * 1.4, 0.65 * scale + h * 0.92, Math.sin(a) * r * 1.4);
        g.add(stalk, tuft);
      }
    } else {
      const leafMat = style === 'ficus' ? ficusLeafMat : oliveLeafMat;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * scale, 0.11 * scale, 1.85 * scale, 7), trunkMat);
      trunk.position.y = 1.52 * scale;
      g.add(trunk);
      const puffs = [
        [0, 2.55, 0, 0.88],
        [-0.48, 2.28, 0.34, 0.62],
        [0.52, 2.34, -0.28, 0.64],
        [0.12, 2.86, 0.22, 0.56]
      ];
      for (const [px, py, pz, pr] of puffs) {
        const foliage = new THREE.Mesh(new THREE.SphereGeometry(pr * scale, 9, 7), leafMat);
        foliage.scale.set(1.15, 0.78, 1.15);
        foliage.position.set(px * scale, py * scale, pz * scale);
        g.add(foliage);
      }
    }
    interiorGroup.add(g);
  }

  function addRug(x, y, z, w, d, colorHex = 0xcbbba6, borderHex = 0x8f7a62) {
    const rugMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.94, metalness: 0.02 });
    const trimMat = new THREE.MeshStandardMaterial({ color: borderHex, roughness: 0.9, metalness: 0.04 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.032, d), trimMat);
    base.position.set(x, y + 0.018, z);
    const inner = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.4, w - 0.36), 0.036, Math.max(0.4, d - 0.36)), rugMat);
    inner.position.set(x, y + 0.02, z);
    interiorGroup.add(base, inner);
  }

  function addSlattedScreen(x, y, z, width, height = 3.6, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 0.16), bronzeGoldMat);
    topBar.position.y = height - 0.05;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 0.16), bronzeGoldMat);
    botBar.position.y = 0.05;
    g.add(topBar, botBar);
    const count = Math.max(4, Math.floor(width / 0.36));
    const slatGeo = new THREE.BoxGeometry(0.08, height - 0.12, 0.12);
    for (let i = 0; i < count; i++) {
      const sx = -width * 0.5 + 0.12 + (i / Math.max(1, count - 1)) * (width - 0.24);
      const slat = new THREE.Mesh(slatGeo, warmWoodMat);
      slat.position.set(sx, height * 0.5, 0);
      g.add(slat);
    }
    interiorGroup.add(g);
  }

  function addFloorLamp(x, y, z, height = 2.05) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 12), bronzeGoldMat);
    base.position.y = 0.03;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, height - 0.35, 8), bronzeGoldMat);
    pole.position.y = (height - 0.35) * 0.5 + 0.05;
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.44, 14), linenShadeMat);
    shade.position.y = height - 0.18;
    g.add(base, pole, shade);
    interiorGroup.add(g);
  }

  function addLoungeCluster(x, y, z, rotY = 0, rugHex = 0xcbbba6, sofaHex = 0xeee5d8, pillowHex = 0xb86843) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    const sofaMat = new THREE.MeshStandardMaterial({ color: sofaHex, roughness: 0.86, metalness: 0.02 });
    const pillowMat = new THREE.MeshStandardMaterial({ color: pillowHex, roughness: 0.82 });
    const rugMat = new THREE.MeshStandardMaterial({ color: rugHex, roughness: 0.94 });

    // Plush woven area rug
    const rug = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.034, 4.2), rugMat);
    rug.position.y = 0.018;
    g.add(rug);

    // Main 3-seater plush bouclé/velvet sofa
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.42, 1.05), sofaMat);
    seat.position.set(0, 0.25, -1.25);
    const back = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.56, 0.26), sofaMat);
    back.position.set(0, 0.64, -1.66);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 1.05), sofaMat);
    armL.position.set(-1.44, 0.42, -1.25);
    const armR = armL.clone();
    armR.position.x = 1.44;
    g.add(seat, back, armL, armR);

    // 3 cozy accent throw pillows
    for (const px of [-1.02, 0, 1.02]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.18), pillowMat);
      pil.position.set(px, 0.62, -1.42);
      pil.rotation.x = -0.2;
      pil.rotation.z = px * 0.08;
      g.add(pil);
    }

    // Matching side lounge armchair
    const cSeat = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.42, 0.98), sofaMat);
    cSeat.position.set(-1.75, 0.25, 0.45);
    cSeat.rotation.y = Math.PI * 0.42;
    const cBack = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.54, 0.24), sofaMat);
    cBack.position.set(-2.12, 0.62, 0.36);
    cBack.rotation.y = Math.PI * 0.42;
    g.add(cSeat, cBack);

    // Round travertine & brushed-bronze coffee table w/ ceramic tea set & glowing candle
    const tblBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.4, 12), bronzeGoldMat);
    tblBase.position.set(0.1, 0.22, 0.25);
    const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.07, 18), marbleMat);
    tblTop.position.set(0.1, 0.44, 0.25);
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), ceramicTeaMat);
    teapot.scale.set(1.1, 0.85, 1.1);
    teapot.position.set(-0.14, 0.56, 0.18);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.14, 8), candleGlowMat);
    candle.position.set(0.32, 0.54, 0.32);
    g.add(tblBase, tblTop, teapot, candle);

    // Warm brass floor lamp tucked beside the sofa
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 10), bronzeGoldMat);
    lBase.position.set(1.95, 0.03, -1.32);
    const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.72, 8), bronzeGoldMat);
    lPole.position.set(1.95, 0.91, -1.32);
    const lShade = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.42, 12), linenShadeMat);
    lShade.position.set(1.95, 1.88, -1.32);
    g.add(lBase, lPole, lShade);

    interiorGroup.add(g);
  }

  function addPendantChandelier(x, floorY, z, dropY = 4.8, radius = 1.0, style = 'silkDrum') {
    const ceilY = floorY + floorH - 0.08;
    const lampY = floorY + dropY;
    const rodH = Math.max(0.4, ceilY - lampY);
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    if (style === 'grandHalo') {
      // Sculptural double-tier brushed-gold glowing halo rings suspended on 3 cables
      for (const a of [0, 2.094, 4.188]) {
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, rodH, 5), bronzeGoldMat);
        wire.position.set(Math.cos(a) * radius * 0.85, lampY + rodH * 0.5, Math.sin(a) * radius * 0.85);
        g.add(wire);
      }
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.085, 8, 32), warmGlowMat);
      ring1.rotation.x = Math.PI * 0.5;
      ring1.position.y = lampY;
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, 0.07, 8, 28), bronzeGoldMat);
      ring2.rotation.x = Math.PI * 0.5;
      ring2.position.y = lampY - 0.55;
      const ring2Glow = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.62, 0.045, 8, 28), warmGlowMat);
      ring2Glow.rotation.x = Math.PI * 0.5;
      ring2Glow.position.y = lampY - 0.59;
      g.add(ring1, ring2, ring2Glow);
    } else if (style === 'orbCluster') {
      // Floating warm alabaster / Japanese washi-paper glowing orb cloud
      const offsets = [
        [0, 0, 0, 0.42],
        [-radius * 0.72, 0.55, 0.48, 0.34],
        [radius * 0.68, 0.35, -0.52, 0.36],
        [-radius * 0.45, -0.35, -0.64, 0.28],
        [radius * 0.52, -0.25, 0.62, 0.3]
      ];
      for (const [ox, oy, oz, orad] of offsets) {
        const hW = Math.max(0.4, ceilY - (lampY + oy));
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, hW, 5), bronzeGoldMat);
        wire.position.set(ox, lampY + oy + hW * 0.5, oz);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(orad, 12, 10), alabasterOrbMat);
        orb.position.set(ox, lampY + oy, oz);
        g.add(wire, orb);
      }
    } else if (style === 'billiards') {
      // Linear 3-shade warm brass pendant over pool tables / bars
      for (const sx of [-1.0, 1.0]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, rodH, 6), bronzeGoldMat);
        rod.position.set(sx, lampY + rodH * 0.5, 0);
        g.add(rod);
      }
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.07, 0.09), bronzeGoldMat);
      bar.position.y = lampY + 0.16;
      g.add(bar);
      for (const sx of [-0.95, 0, 0.95]) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.26, 12), bronzeGoldMat);
        cone.position.set(sx, lampY + 0.02, 0);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), alabasterOrbMat);
        bulb.position.set(sx, lampY - 0.1, 0);
        g.add(cone, bulb);
      }
    } else {
      // Warm champagne silk-drum chandelier (ideal over dining tables!)
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, rodH, 6), bronzeGoldMat);
      rod.position.y = lampY + rodH * 0.5;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.06, 0.42, 18), linenShadeMat);
      drum.position.y = lampY;
      const trim = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.05, 0.032, 6, 20), bronzeGoldMat);
      trim.rotation.x = Math.PI * 0.5;
      trim.position.y = lampY - 0.2;
      g.add(rod, drum, trim);
    }
    interiorGroup.add(g);
  }

  function addCeilingWoodRafts(floorY, zList, centerX = 0, width = 36) {
    const raftY = floorY + floorH - 1.15;
    for (const rz of zList) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(width, 0.24, 0.55), warmWoodMat);
      beam.position.set(centerX, raftY, rz);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(width - 1.0, 0.06, 0.14), warmGlowMat);
      strip.position.set(centerX, raftY - 0.14, rz);
      interiorGroup.add(beam, strip);
    }
  }

  // =========================================================================
  // 3.6 1F LUXURY SOFT FURNISHINGS (大堂暖雅软装 + 更衣区软包长凳 + 湿区无裸露电灯温泉森系软装!)
  // =========================================================================
  {
    const y1 = 0;
    const towelWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f4ee, roughness: 0.92 });
    const towelBeigeMat = new THREE.MeshStandardMaterial({ color: 0xe2d5c1, roughness: 0.92 });
    const waterproofCushMat = new THREE.MeshStandardMaterial({ color: 0xebe3d5, roughness: 0.85 });
    const pebbleMat = new THREE.MeshStandardMaterial({ color: 0x6e6860, roughness: 0.9 });
    const bottleAquaMat = new THREE.MeshStandardMaterial({ color: 0xc2ecff, transparent: true, opacity: 0.72, roughness: 0.15 });

    // Helper: Waterproof Teakwood Poolside Lounger + Rolled Towel + Side Table (NO exposed electric lamps!)
    function addPoolLounger(x, z, rotY = 0) {
      const lg = new THREE.Group();
      lg.position.set(x, y1, z);
      lg.rotation.y = rotY;
      // Teakwood frame & legs
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.12, 2.05), warmWoodMat);
      frame.position.y = 0.34;
      for (const [lx, lz] of [[-0.36, -0.82], [0.36, -0.82], [-0.36, 0.82], [0.36, 0.82]]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.08), darkWoodMat);
        leg.position.set(lx, 0.17, lz);
        lg.add(leg);
      }
      // Waterproof cream cushion + inclined backrest
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.1, 1.32), waterproofCushMat);
      pad.position.set(0, 0.44, 0.32);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.1, 0.74), waterproofCushMat);
      back.position.set(0, 0.62, -0.62);
      back.rotation.x = 0.52;
      // Rolled fluffy white spa towel resting on the lounger
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.52, 10), towelWhiteMat);
      roll.rotation.z = Math.PI * 0.5;
      roll.position.set(0, 0.55, 0.68);
      // Waterproof stone side table with mineral water bottle (no candles/lamps!)
      const sTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.42, 12), travertinePotMat);
      sTbl.position.set(0.68, 0.21, -0.25);
      const waterBot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.22, 8), bottleAquaMat);
      waterBot.position.set(0.68, 0.53, -0.25);
      lg.add(frame, pad, back, roll, sTbl, waterBot);
      interiorGroup.add(lg);
    }

    // Helper: Teakwood 3-Tier Stacked Fluffy Towel Rack for Wet Bathing Hall (防水浴巾架)
    function addTowelRack(x, z, rotY = 0) {
      const rg = new THREE.Group();
      rg.position.set(x, y1, z);
      rg.rotation.y = rotY;
      for (const sx of [-0.62, 0.62]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.48, 0.46), darkWoodMat);
        post.position.set(sx, 0.74, 0);
        rg.add(post);
      }
      for (let tier = 0; tier < 3; tier++) {
        const sy = 0.32 + tier * 0.48;
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.48), warmWoodMat);
        shelf.position.y = sy;
        rg.add(shelf);
        for (let t = 0; t < 3; t++) {
          const stack = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.24, 0.36),
            (tier + t) % 2 === 0 ? towelWhiteMat : towelBeigeMat
          );
          stack.position.set(-0.38 + t * 0.38, sy + 0.15, 0);
          rg.add(stack);
        }
      }
      interiorGroup.add(rg);
    }

    // Helper: Cushioned Oak Changing Bench w/ Folded Towels for Dry Locker Rooms (更衣区软包长凳)
    function addChangingBench(x, z, lenZ = 3.2) {
      const bg = new THREE.Group();
      bg.position.set(x, y1, z);
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.36, lenZ), warmWoodMat);
      base.position.y = 0.18;
      const cush = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, lenZ - 0.12), waterproofCushMat);
      cush.position.y = 0.41;
      const folded = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.42), towelBeigeMat);
      folded.position.set(0, 0.53, lenZ * 0.28);
      bg.add(base, cush, folded);
      interiorGroup.add(bg);
    }

    // --- 1F-A) GRAND DRY LOBBY (lx in [+20..+39]) ---
    addCeilingWoodRafts(y1, [-14, -7, 0, 7, 14, 21], 30.5, 16.5);
    addRug(33.2, y1, 0, 10.5, 6.4, 0xcab9a2, 0x8f7a62); // Entrance welcome carpet runner
    // 3 Cozy VIP Waiting Sofa Clusters in the Dry Lobby (well clear of elevator & stairs!)
    addLoungeCluster(31.8, y1, 17.5, -Math.PI * 0.5, 0xcbbba6, 0xf2eae0, 0xb86843);
    addLoungeCluster(31.8, y1, 26.5, -Math.PI * 0.5, 0xc4b7a4, 0xede5d8, 0x6b826b);
    addLoungeCluster(29.8, y1, -13.5, 0, 0xd0c2ae, 0xf0e7da, 0xc47e52);
    // Walnut slatted privacy screens framing Lobby waiting bays
    addSlattedScreen(24.5, y1, 16.0, 4.2, 3.8, Math.PI * 0.5);
    addSlattedScreen(24.5, y1, 25.0, 4.2, 3.8, Math.PI * 0.5);
    // 6 Sculptural Potted Trees in the Grand Lobby
    for (const [tx, tz, sc, st] of [
      [37.5, -7.2, 1.25, 'olive'], [37.5, 7.2, 1.25, 'olive'],
      [37.2, 22.0, 1.2, 'ficus'], [22.2, 29.5, 1.15, 'bamboo'],
      [22.2, -16.5, 1.15, 'bamboo'], [36.8, -14.5, 1.15, 'ficus']
    ]) {
      addPottedTree(tx, y1, tz, sc, st);
    }

    // --- 1F-B) DRY LOCKER ROOMS (lx in [+8..+20], transition zone — NO exposed lamps!) ---
    addRug(14.0, y1, -10.1, 3.8, 22.0, 0xc9bba8, 0x8c7862); // Men's locker aisle runner (1:1 equal!)
    addRug(14.0, y1, 19.3, 3.8, 22.0, 0xc9bba8, 0x8c7862);  // Women's locker aisle runner (1:1 equal!)
    addChangingBench(14.0, -13.5, 3.6);
    addChangingBench(14.0, -4.5, 3.6);
    addChangingBench(14.0, 13.7, 3.6);
    addChangingBench(14.0, 22.7, 3.6);
    for (const [tx, tz, sc, st] of [
      [18.2, 7.6, 0.95, 'olive'], [18.2, 1.6, 0.95, 'olive']
    ]) {
      addPottedTree(tx, y1, tz, sc, st);
    }

    // --- 1F-C) WET BATHING & THERMAL POOL HALL (lx in [-38..+8], STRICTLY ZERO EXPOSED ELECTRIC LAMPS!) ---
    // Waterproof Teakwood Poolside Loungers (3 in Men's North Wing, 3 in Women's South Wing — 1:1 Mirror-Equal!)
    addPoolLounger(3.6, -11.5, -Math.PI * 0.5);
    addPoolLounger(3.6, -7.5, -Math.PI * 0.5);
    addPoolLounger(3.6, -3.5, -Math.PI * 0.5);
    addPoolLounger(3.6, 12.7, -Math.PI * 0.5);
    addPoolLounger(3.6, 16.7, -Math.PI * 0.5);
    addPoolLounger(3.6, 20.7, -Math.PI * 0.5);

    // Stacked Fluffy Spa Towel Racks right beside the Pools & Steam Rooms
    addTowelRack(5.8, 1.6, Math.PI * 0.5);
    addTowelRack(-17.8, -14.5, 0);
    addTowelRack(5.8, 7.6, Math.PI * 0.5);
    addTowelRack(-17.8, 23.7, 0);

    // Clear unobstructed view across the grand main thermal pools!

    // Lush Tropical Waterproof Bamboo & Ficus Planters + Zen River-Stone Arrangements around the Wet Pools!
    const wetTrees1F = [
      [5.8, -21.5, 1.15, 'bamboo'], [5.8, 1.8, 1.1, 'ficus'],
      [-18.8, 1.8, 1.1, 'olive'],
      [-23.5, 1.8, 1.05, 'bamboo'],
      [5.8, 7.4, 1.1, 'ficus'], [5.8, 30.8, 1.2, 'bamboo'],
      [-18.8, 7.4, 1.1, 'olive'],
      [-23.5, 7.4, 1.05, 'bamboo']
    ];
    for (const [tx, tz, sc, st] of wetTrees1F) {
      addPottedTree(tx, y1, tz, sc, st);
      // Natural Zen river-stone pebbles encircling each wet-zone planter base
      const pebbleRing = new THREE.Mesh(new THREE.CylinderGeometry(0.76 * sc, 0.84 * sc, 0.08, 12), pebbleMat);
      pebbleRing.position.set(tx, y1 + 0.04, tz);
      interiorGroup.add(pebbleRing);
    }
  }

  // =========================================================================
  // 4. 2F: 80m × 68m 环球海鲜水果自助、深夜食堂、微醺酒吧、网红阶梯书吧、亲子托管区
  // =========================================================================
  {
    const y2 = getQuShuiLevelY(1);

    // 2A) Grand Seafood & Wagyu Teppanyaki Buffet (West Wing)
    addWall(interiorGroup, -28.5, y2, -4.0, 3.8, 1.05, 19.5, marbleMat, true);
    const iceMat = new THREE.MeshStandardMaterial({ color: 0xd8f4ff, emissive: 0x4ac8ff, emissiveIntensity: 0.45, roughness: 0.2 });
    const iceBed = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 18.4), iceMat);
    iceBed.position.set(-28.5, y2 + 1.12, -4.0);
    interiorGroup.add(iceBed);
    const seafoodCols = [0xff4b3e, 0xff9f1c, 0xff6b6b, 0xffd166, 0xe63946];
    for (let i = 0; i < 10; i++) {
      const tray = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.6, 0.2, 12),
        new THREE.MeshStandardMaterial({ color: seafoodCols[i % seafoodCols.length], roughness: 0.35 })
      );
      tray.position.set(-28.5, y2 + 1.28, -12.0 + i * 1.8);
      interiorGroup.add(tray);
    }
    addSign(interiorGroup, -26.2, y2 + 3.4, -4.0, 7.6, 1.45, Math.PI * 0.5, '环球海鲜日料 · 和牛铁板烧', '牡丹虾 · 海胆 · 三文鱼 · 大闸蟹不限量');

    // 2B) Grand Circular Luxury Fruit & Häagen-Dazs Gelato Island (Center-West)
    const fruitIsland = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.5, 1.05, 28), marbleMat);
    fruitIsland.position.set(-9.5, y2 + 0.52, -3.0);
    const fruitTrim = new THREE.Mesh(new THREE.TorusGeometry(6.3, 0.1, 8, 32), warmGlowMat);
    fruitTrim.rotation.x = Math.PI * 0.5;
    fruitTrim.position.set(-9.5, y2 + 1.06, -3.0);
    interiorGroup.add(fruitIsland, fruitTrim);
    const fruitSpecs = [
      { ang: 0.0, col: 0xe8c43a }, // 榴莲
      { ang: 1.25, col: 0xc9184a }, // 车厘子
      { ang: 2.5, col: 0x70e000 }, // 晴王葡萄
      { ang: 3.75, col: 0x5a189a }, // 山竹
      { ang: 5.0, col: 0xffb3c6 }  // 哈根达斯 & Gelato
    ];
    for (const fs of fruitSpecs) {
      const mound = new THREE.Mesh(
        new THREE.SphereGeometry(1.05, 10, 8),
        new THREE.MeshStandardMaterial({ color: fs.col, roughness: 0.45 })
      );
      mound.scale.set(1.25, 0.65, 1.25);
      mound.position.set(-9.5 + Math.cos(fs.ang) * 3.6, y2 + 1.32, -3.0 + Math.sin(fs.ang) * 3.6);
      interiorGroup.add(mound);
    }
    addSign(interiorGroup, -9.5, y2 + 3.4, -3.0, 6.4, 1.3, 0, '顶配水果 & 哈根达斯冰品岛', '榴莲 · 车厘子 · 晴王 · 山竹 · Gelato 自由');

    // 2C) 24H Late-Night Diner Open Kitchen (North-West)
    addWall(interiorGroup, -20.0, y2, -19.5, 11.5, 1.05, 2.4, darkWoodMat, true);
    addSign(interiorGroup, -20.0, y2 + 3.3, -18.0, 6.4, 1.25, 0, '24H 深夜食堂明档', '现煮海鲜粥 · 广式点心 · 手打面条');

    // 2D) Sunken Social Plaza & Stepped Instagrammable Book-Bar (East-Center)
    for (let s = 0; s < 5; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.44, 1.55), warmWoodMat);
      step.position.set(17.5, y2 + 0.22 + s * 0.44, -8.0 - s * 1.45);
      interiorGroup.add(step);
    }
    const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(15.0, 4.5, 0.55), darkWoodMat);
    shelfBack.position.set(17.5, y2 + 2.25, -15.8);
    const shelfGlow = new THREE.Mesh(new THREE.BoxGeometry(14.2, 3.8, 0.14), warmGlowMat);
    shelfGlow.position.set(17.5, y2 + 2.25, -15.45);
    interiorGroup.add(shelfBack, shelfGlow);
    addSign(interiorGroup, 17.5, y2 + 3.8, -6.0, 7.0, 1.35, 0, '网红阶梯书吧 & 下沉社交广场', 'ART BOOKS · LOUNGE & CHECK-IN');

    // 2E) Cocktail Bar & Pour-Over Coffee Lounge (South-East)
    addWall(interiorGroup, 26.5, y2, 16.5, 3.2, 1.1, 13.5, darkSlateMat, true);
    const barGlow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 13.0), warmGlowMat);
    barGlow.position.set(24.85, y2 + 0.96, 16.5);
    interiorGroup.add(barGlow);
    for (let b = 0; b < 7; b++) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.74, 10), bronzeGoldMat);
      stool.position.set(23.2, y2 + 0.37, 11.2 + b * 1.75);
      interiorGroup.add(stool);
    }
    addSign(interiorGroup, 25.0, y2 + 3.4, 16.5, 6.4, 1.3, -Math.PI * 0.5, '微醺酒吧 · 精品咖啡厅', '手冲咖啡 · 精酿啤酒 · 特调鸡尾酒');

    // 2F) Soundproof Glass Kids' Playroom & Ball Pit (South-West)
    addWall(interiorGroup, -24.5, y2, 20.0, 16.5, 3.6, 0.24, glassMat, true);
    addWall(interiorGroup, -16.2, y2, 26.5, 0.24, 3.6, 13.0, glassMat, true);
    const pitRim = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.6, 6.8), new THREE.MeshStandardMaterial({ color: 0xffc857, roughness: 0.5 }));
    pitRim.position.set(-26.5, y2 + 0.3, 27.0);
    const pitBalls = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.48, 6.0), new THREE.MeshStandardMaterial({ color: 0x56cfe1, emissive: 0x2ec4b6, emissiveIntensity: 0.35 }));
    pitBalls.position.set(-26.5, y2 + 0.42, 27.0);
    interiorGroup.add(pitRim, pitBalls);
    addSign(interiorGroup, -24.5, y2 + 3.4, 19.6, 6.4, 1.15, Math.PI, '独立亲子托管区 (全玻璃隔音)', '海洋球池 · 绘本馆 · 专业看护', '#16242c', '#fff0b8', '#56e8ff');

    // 2G) 8 LUXURY ROUND DINING TABLES w/ ABUNDANT SEAFOOD, FRUIT, WINE & SEATED ROBED DINERS + WAITERS + DELIVERY ROBOTS!
    const tableClothMat = new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.42, metalness: 0.06 });
    const glassSusMat = new THREE.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.4 });
    const wineBottleMat = new THREE.MeshStandardMaterial({ color: 0x1a472a, roughness: 0.18, metalness: 0.35 });
    const wineGlassMat = new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0x7a0f24, emissiveIntensity: 0.35, roughness: 0.15 });
    const dishCols2F = [0xff4d4d, 0xff9f1c, 0xffd166, 0x52b788, 0xf77f00, 0xef476f, 0x9b5de5];
    const robePalette = [0xf2eadc, 0xdde5d8, 0xf2dde2, 0xe2e6ee];

    const roundTableCoords = [
      [2.5, 4.0], [11.5, 4.0],
      [2.5, 13.0], [11.5, 13.0],
      [-7.5, 11.5], [-7.5, 22.0],
      [2.5, 23.0], [11.5, 23.0]
    ];

    roundTableCoords.forEach(([tx, tz], tIdx) => {
      // Pedestal + Round Luxury Marble/Linen Dining Table (r = 1.65m) + Glass Lazy-Susan Centerpiece!
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, 0.78, 12), bronzeGoldMat);
      ped.position.set(tx, y2 + 0.39, tz);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.68, 0.1, 20), tableClothMat);
      top.position.set(tx, y2 + 0.8, tz);
      const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(1.69, 0.035, 6, 24), bronzeGoldMat);
      goldTrim.rotation.x = Math.PI * 0.5;
      goldTrim.position.set(tx, y2 + 0.8, tz);
      const lazySusan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.04, 18), glassSusMat);
      lazySusan.position.set(tx, y2 + 0.88, tz);
      interiorGroup.add(ped, top, goldTrim, lazySusan);

      // Abundant Feast Dishes & Seafood/Fruit Platters piled on the table!
      for (let d = 0; d < 6; d++) {
        const da = (d / 6) * Math.PI * 2 + tIdx * 0.4;
        const dr = d < 4 ? 0.56 : 1.15;
        const platter = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.2, 0.08, 10),
          new THREE.MeshStandardMaterial({ color: dishCols2F[(d + tIdx) % dishCols2F.length], roughness: 0.38 })
        );
        platter.position.set(tx + Math.cos(da) * dr, y2 + 0.93, tz + Math.sin(da) * dr);
        interiorGroup.add(platter);
      }
      // Center steaming seafood hotpot + 2 wine/champagne bottles + glowing red-wine glasses!
      const centerPot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.2, 12), bronzeGoldMat);
      centerPot.position.set(tx, y2 + 0.98, tz);
      interiorGroup.add(centerPot);
      for (const ba of [0.8, 3.9]) {
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.34, 8), wineBottleMat);
        bottle.position.set(tx + Math.cos(ba) * 1.18, y2 + 1.02, tz + Math.sin(ba) * 1.18);
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.025, 0.16, 8), wineGlassMat);
        glass.position.set(tx + Math.cos(ba + 0.35) * 1.24, y2 + 0.93, tz + Math.sin(ba + 0.35) * 1.24);
        interiorGroup.add(bottle, glass);
      }

      // 2–3 Seated Bathhouse Guests wearing Spa Bathrobes enjoying the feast!
      const guestCount = tIdx % 2 === 0 ? 3 : 2;
      for (let g = 0; g < guestCount; g++) {
        const ga = (g / guestCount) * Math.PI * 2 + tIdx * 0.6;
        const gx = tx + Math.cos(ga) * 2.15;
        const gz = tz + Math.sin(ga) * 2.15;
        const diner = createSeatedRobedDiner(
          robePalette[(tIdx + g) % robePalette.length],
          g % 2 === 0 ? 0xf2cba6 : 0xe4b58f
        );
        diner.position.set(gx, y2, gz);
        diner.rotation.y = Math.atan2(tx - gx, tz - gz); // Facing into the dining table!
        interiorGroup.add(diner);
        if (g === 0) registerSpeaker('diner', gx, y2, gz);
      }

      // Warm silk-drum pendant chandelier hanging low over each dining table!
      addPendantChandelier(tx, y2, tz, 4.65, 0.82, 'silkDrum');
    });

    // 2H) 2F LUXURY SOFT FURNISHINGS: Ceiling Rafts, Grand Chandeliers, Rugs, Bouclé Lounges, Privacy Screens & Olive Trees!
    addCeilingWoodRafts(y2, [-14, -6, 2, 10, 18, 26], 0, 56);
    addPendantChandelier(-9.5, y2, -3.0, 5.4, 3.5, 'grandHalo');
    addPendantChandelier(17.5, y2, -4.5, 5.6, 1.9, 'orbCluster');
    addPendantChandelier(25.2, y2, 13.5, 4.5, 1.0, 'orbCluster');
    addPendantChandelier(25.2, y2, 19.5, 4.5, 1.0, 'orbCluster');
    addPendantChandelier(-28.5, y2, -8.5, 4.7, 1.05, 'silkDrum');
    addPendantChandelier(-28.5, y2, 0.5, 4.7, 1.05, 'silkDrum');

    // Tall backlit upper bookcase extension behind the Stepped Book-Bar + cozy step cushions & reading lamps
    const upperBookcase = new THREE.Mesh(new THREE.BoxGeometry(15.0, 4.2, 0.55), darkWoodMat);
    upperBookcase.position.set(17.5, y2 + 6.55, -15.8);
    const upperBookGlow = new THREE.Mesh(new THREE.BoxGeometry(14.2, 3.4, 0.14), warmGlowMat);
    upperBookGlow.position.set(17.5, y2 + 6.55, -15.45);
    interiorGroup.add(upperBookcase, upperBookGlow);
    const stepPillowCols = [0xc97b52, 0x8f9e85, 0xd8c3a5, 0xb5654d];
    for (let s = 0; s < 4; s++) {
      for (const sx of [13.0, 17.5, 22.0]) {
        const cushion = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.14, 0.82),
          new THREE.MeshStandardMaterial({ color: stepPillowCols[(s + Math.abs(Math.round(sx))) % 4], roughness: 0.88 })
        );
        cushion.position.set(sx, y2 + 0.51 + s * 0.44, -8.0 - s * 1.45);
        interiorGroup.add(cushion);
      }
    }
    addFloorLamp(10.0, y2, -8.5, 2.2);
    addFloorLamp(25.0, y2, -8.5, 2.2);

    // Plush woven area rugs anchoring the dining zones
    addRug(7.0, y2, 8.5, 16.5, 14.5, 0xd2c4b0, 0x9b866d);
    addRug(7.0, y2, 23.0, 16.5, 7.6, 0xd2c4b0, 0x9b866d);
    addRug(-7.5, y2, 16.8, 7.6, 17.2, 0xcabaa4, 0x8f7a62);

    // 4 Cozy Bouclé Sofa Lounge Islands in open seating pockets
    addLoungeCluster(31.5, y2, -4.5, -Math.PI * 0.5, 0xcbbba6, 0xf2eae0, 0xb86843);
    addLoungeCluster(31.5, y2, 4.5, -Math.PI * 0.5, 0xc2b6a4, 0xebe3d5, 0x6b826b);
    addLoungeCluster(1.5, y2, -14.8, 0, 0xd4c6b2, 0xf0e7da, 0xc47e52);
    addLoungeCluster(-1.0, y2, 28.5, Math.PI, 0xcabca8, 0xeee4d6, 0x8c5a46);

    // Warm walnut slatted privacy screens framing dining & lounge bays
    addSlattedScreen(-1.8, y2, 4.0, 4.2, 3.6, Math.PI * 0.5);
    addSlattedScreen(-1.8, y2, 13.5, 4.2, 3.6, Math.PI * 0.5);
    addSlattedScreen(18.5, y2, 11.0, 4.4, 3.6, Math.PI * 0.5);
    addSlattedScreen(18.5, y2, 21.0, 4.4, 3.6, Math.PI * 0.5);

    // 10 Lush Potted Olive & Ficus Trees softening corners & transitions
    const trees2F = [
      [-18.0, -13.0, 1.1, 'olive'], [-18.0, 7.5, 1.15, 'ficus'],
      [-1.5, -3.0, 1.05, 'olive'], [9.5, -13.5, 1.2, 'ficus'],
      [26.5, -12.5, 1.15, 'olive'], [35.5, 1.0, 1.25, 'ficus'],
      [35.5, 12.0, 1.15, 'olive'], [20.5, 28.0, 1.1, 'ficus'],
      [-13.0, 27.5, 1.15, 'olive'], [-24.0, 13.5, 1.05, 'bamboo']
    ];
    for (const [tx, tz, sc, st] of trees2F) addPottedTree(tx, y2, tz, sc, st);

    // 3 Walking Restaurant Waiters (2F 端菜服务员) patrolling between Buffet & Round Dining Tables!
    const waiterRoutes2F = [
      { x: -2.5, zA: -6.0, zB: 25.0, speed: 0.085, phase: 0.0, isFem: true },
      { x: 7.0, zA: -1.0, zB: 26.5, speed: 0.095, phase: 1.9, isFem: false },
      { x: 16.8, zA: 2.0, zB: 25.0, speed: 0.09, phase: 3.6, isFem: true }
    ];
    waiterRoutes2F.forEach((wr, idx) => {
      const waiter = createSpaAttendant(wr.isFem, idx % 2 === 0 ? 0xefc5a0 : 0xdfa97e);
      waiter.group.position.set(wr.x, y2, (wr.zA + wr.zB) * 0.5);
      interiorGroup.add(waiter.group);
      walkingStaff.push({ staff: waiter, x: wr.x, zA: wr.zA, zB: wr.zB, speed: wr.speed, phase: wr.phase, t: (idx * 0.35) % 1 });
      registerSpeaker('waiter', wr.x, y2, (wr.zA + wr.zB) * 0.5, waiter.group);
    });

    // 2 Gliding Smart Food-Delivery Robots (2F 智能传菜机器人!)
    const robotSpecs = [
      { cxR: 7.0, czR: 13.5, rx: 10.5, rz: 13.5, speed: 0.24, phase: 0.0 },
      { cxR: -8.5, czR: 6.5, rx: 8.5, rz: 10.5, speed: -0.22, phase: 2.6 }
    ];
    robotSpecs.forEach((rs) => {
      const bot = createFoodDeliveryRobot();
      bot.position.set(rs.cxR + rs.rx, y2, rs.czR);
      interiorGroup.add(bot);
      deliveryRobots.push({ mesh: bot, ...rs });
      registerSpeaker('robot', rs.cxR + rs.rx, y2, rs.czR, bot);
    });
  }

  // =========================================================================
  // 5. 3F: 80m × 68m 电竞主机、影院KTV棋牌、高尔夫台球保龄球、4大主题汗蒸 & 星空窑洞
  // =========================================================================
  {
    const y3 = getQuShuiLevelY(2);
    const cyberCyanMat = new THREE.MeshStandardMaterial({ color: 0x2ce8ff, emissive: 0x00d4ff, emissiveIntensity: 1.5 });
    const cyberPinkMat = new THREE.MeshStandardMaterial({ color: 0xff44cc, emissive: 0xff22aa, emissiveIntensity: 1.4 });

    // 3A) 5-Player Esports Darkroom, PS5/Switch & VR Arena (East-North)
    addWall(interiorGroup, 24.5, y3, -6.5, 11.0, 0.85, 1.8, darkSlateMat, true);
    for (let i = 0; i < 6; i++) {
      const mon = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.56, 0.08), i % 2 === 0 ? cyberCyanMat : cyberPinkMat);
      mon.position.set(19.8 + i * 1.85, y3 + 1.28, -6.6);
      const chair = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.18, 0.7), darkSlateMat);
      chair.position.set(19.8 + i * 1.85, y3 + 0.59, -4.6);
      interiorGroup.add(mon, chair);
    }
    addSign(interiorGroup, 24.5, y3 + 3.4, -6.5, 7.0, 1.35, 0, '电竞黑房 · PS5 / VR 潮玩区', '双人/五人高配电竞 · 主机卡座 · VR', '#0e1024', '#72f2ff', '#ff44cc');

    // 3B) Dolby Private Cinema, KTV Party Suite & Panoramic Mahjong Room (South-East)
    addWall(interiorGroup, 24.0, y3, 17.5, 16.5, 3.8, 0.25, glassMat, true);
    const ktvScreen = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.8, 0.14), cyberPinkMat);
    ktvScreen.position.set(25.5, y3 + 2.2, 31.8);
    const mahjongTbl = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.82, 2.6),
      new THREE.MeshStandardMaterial({ color: 0x1e8a4c, roughness: 0.6 })
    );
    mahjongTbl.position.set(18.5, y3 + 0.41, 24.5);
    interiorGroup.add(ktvScreen, mahjongTbl);
    addSign(interiorGroup, 24.0, y3 + 3.5, 17.1, 7.2, 1.3, Math.PI, '杜比影院 · KTV · 全景棋牌室', '私人点播 · 麻将 / 德州扑克 / 桌游');

    // 3C) Indoor Golf Simulator, Pool Tables & Mini-Bowling Lanes (Center)
    const golfScreen = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 3.6, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x62d96b, emissive: 0x269944, emissiveIntensity: 0.65 })
    );
    golfScreen.position.set(1.5, y3 + 2.0, -18.5);
    const golfTurf = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 0.08, 8.8),
      new THREE.MeshStandardMaterial({ color: 0x2b8a3e, roughness: 0.88 })
    );
    golfTurf.position.set(1.5, y3 + 0.05, -14.0);
    interiorGroup.add(golfScreen, golfTurf);
    addSign(interiorGroup, 1.5, y3 + 4.1, -18.2, 5.4, 1.05, 0, '室内模拟高尔夫', 'INDOOR GOLF SIMULATOR');

    for (const px of [-2.5, 5.2]) {
      const poolTable = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.86, 4.8),
        new THREE.MeshStandardMaterial({ color: 0x1668b8, roughness: 0.55 })
      );
      poolTable.position.set(px, y3 + 0.44, 3.0);
      interiorGroup.add(poolTable);
    }

    const laneMat = new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.25 });
    for (const lx of [-2.4, 1.8, 6.0]) {
      const lane = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 13.5), laneMat);
      lane.position.set(lx, y3 + 0.06, 21.5);
      const gutterGlow = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.06, 13.5), cyberCyanMat);
      gutterGlow.position.set(lx, y3 + 0.03, 21.5);
      interiorGroup.add(lane, gutterGlow);
    }
    addSign(interiorGroup, 1.8, y3 + 3.4, 29.0, 6.2, 1.15, Math.PI, '美式台球 · 飞镖 · 迷你保龄球道', 'BILLIARDS · DARTS · BOWLING');

    // 3D) 4 Themed Sauna Rooms (West Wing) & Starry-Sky Cave Pods / Treehouse Cubbies
    const saunaRooms = [
      { z: -15.5, col: 0xff8c52, em: 0xd94816, title: '喜马拉雅盐砖房', sub: 'SALT BRICK SAUNA' },
      { z: -3.5, col: 0x52d68a, em: 0x1a8f52, title: '翡翠玉石汗蒸房', sub: 'JADE STONE SAUNA' },
      { z: 8.5, col: 0x6e2620, em: 0xb82414, title: '火山岩汗蒸房', sub: 'VOLCANIC ROCK' },
      { z: 20.5, col: 0x8ce8ff, em: 0x38c4ff, title: '-5℃ 冰雪屋', sub: 'ICE SNOW CABIN' }
    ];
    for (const sr of saunaRooms) {
      const rMat = new THREE.MeshStandardMaterial({ color: sr.col, emissive: sr.em, emissiveIntensity: 0.62, roughness: 0.45 });
      addWall(interiorGroup, -33.2, y3, sr.z, 11.5, 3.8, 8.8, rMat, true);
      addSign(interiorGroup, -27.2, y3 + 3.0, sr.z, 4.6, 1.05, Math.PI * 0.5, sr.title, sr.sub);
    }

    for (let i = 0; i < 5; i++) {
      const podZ = -13.0 + i * 7.8;
      const cubby = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 2.6, 12, 1, false, 0, Math.PI), warmWoodMat);
      cubby.rotation.z = Math.PI * 0.5;
      cubby.position.set(-16.5, y3 + 1.25, podZ);
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.38, 2.8), new THREE.MeshStandardMaterial({ color: 0x42385a, roughness: 0.85 }));
      cushion.position.set(-16.5, y3 + 0.19, podZ);
      interiorGroup.add(cubby, cushion);
    }
    addSign(interiorGroup, -16.5, y3 + 3.6, 2.5, 6.2, 1.15, Math.PI * 0.5, '星空窑洞 · 木质树屋休息格', 'STARRY PODS & TREEHOUSE LOUNGE');

    // 3E) LIVELY 3F GUESTS & STAFF (电竞玩家 / 高尔夫台球客人 / KTV棋牌客人 / 主题汗蒸客人 / 3F服务生!)
    const robeCols3F = [0xf2eadc, 0xdde5d8, 0xf2dde2, 0xdfe4f0];
    // 4 Esports Gamers seated in front of glowing RGB PC rigs
    for (let i = 0; i < 4; i++) {
      const gx = 19.8 + i * 1.85;
      const gamer = createSeatedRobedDiner(robeCols3F[i % robeCols3F.length], i % 2 === 0 ? 0xf2cba6 : 0xe4b58f);
      gamer.position.set(gx, y3, -4.5);
      gamer.rotation.y = Math.PI; // Facing North toward RGB monitors!
      interiorGroup.add(gamer);
      if (i === 1 || i === 3) registerSpeaker('gamer', gx, y3, -4.5);
    }
    // 2 Sports Guests (Indoor Golf & American Pool) + 2 KTV/Mahjong Guests
    const stand3F = [
      { x: 1.5, z: -12.5, yaw: Math.PI, role: 'sports', col: 0xdde5d8 },
      { x: -0.4, z: 3.0, yaw: -Math.PI * 0.5, role: 'sports', col: 0xf2eadc },
      { x: 18.5, z: 22.4, yaw: 0, role: 'ktv', col: 0xf2dde2 },
      { x: 25.5, z: 27.5, yaw: 0, role: 'ktv', col: 0xdfe4f0 },
      // 3 Theme Sauna & Starry-Pod Guests
      { x: -23.5, z: -12.5, yaw: Math.PI * 0.5, role: 'sauna3', col: 0xf2eadc },
      { x: -23.5, z: 6.5, yaw: Math.PI * 0.4, role: 'sauna3', col: 0xf2dde2 },
      { x: -13.2, z: 10.0, yaw: -Math.PI * 0.5, role: 'sauna3', col: 0xdde5d8 }
    ];
    stand3F.forEach((st, idx) => {
      const g = createRobeGuest(st.col, idx % 2 === 0 ? 0xf0c8a4 : 0xe2b48c);
      g.position.set(st.x, y3, st.z);
      g.rotation.y = st.yaw;
      interiorGroup.add(g);
      registerSpeaker(st.role, st.x, y3, st.z);
    });
    // 1 Patrolling 3F Floor Attendant
    const staff3F = createSpaAttendant(true, 0xefc5a0);
    staff3F.group.position.set(-10.5, y3, 0);
    interiorGroup.add(staff3F.group);
    walkingStaff.push({ staff: staff3F, x: -10.5, zA: -14.0, zB: 22.0, speed: 0.08, phase: 0.8, t: 0.25 });
    registerSpeaker('attendant', -10.5, y3, 0, staff3F.group);

    // 3F) 3F LUXURY SOFT FURNISHINGS: Billiards Lamps, Halo Chandeliers, Starry Canopy, Velvet Lounges, Rugs & Bamboo!
    addCeilingWoodRafts(y3, [-15, -7, 1, 9, 17, 25], 2, 54);
    addPendantChandelier(-2.5, y3, 3.0, 3.55, 1.0, 'billiards');
    addPendantChandelier(5.2, y3, 3.0, 3.55, 1.0, 'billiards');
    addPendantChandelier(1.8, y3, 14.0, 5.5, 2.8, 'grandHalo');
    addPendantChandelier(24.0, y3, 2.0, 5.4, 2.5, 'grandHalo');
    addPendantChandelier(1.5, y3, -13.5, 5.5, 2.6, 'grandHalo');
    addPendantChandelier(-11.0, y3, -5.0, 5.0, 1.5, 'orbCluster');
    addPendantChandelier(-11.0, y3, 14.0, 5.0, 1.5, 'orbCluster');

    // Plush bolsters, blankets & glowing bedside sconces inside all 5 Starry Cave Pods + twinkling overhead canopy!
    const podPillowMat = new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.85 });
    for (let i = 0; i < 5; i++) {
      const podZ = -13.0 + i * 7.8;
      const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.35, 10), podPillowMat);
      bolster.rotation.x = Math.PI * 0.5;
      bolster.position.set(-17.3, y3 + 0.52, podZ);
      const sconce = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), alabasterOrbMat);
      sconce.position.set(-16.5, y3 + 2.1, podZ);
      interiorGroup.add(bolster, sconce);
    }
    for (let s = 0; s < 24; s++) {
      const star = new THREE.Mesh(
        new THREE.SphereGeometry(0.08 + (s % 3) * 0.03, 6, 6),
        s % 3 === 0 ? cyberCyanMat : alabasterOrbMat
      );
      star.position.set(-16.5 + ((s % 4) - 1.5) * 1.3, y3 + 4.8 + (s % 2) * 0.35, -15.5 + s * 1.65);
      interiorGroup.add(star);
    }

    // Plush carpet runners along the West Sauna Corridor & Billiards/KTV zones
    addRug(-23.5, y3, 2.5, 5.4, 42.0, 0x453b36, 0x85705a);
    addRug(1.4, y3, 3.0, 14.5, 8.8, 0x353b4a, 0x6b748a);
    addRug(21.5, y3, 24.5, 12.0, 10.5, 0x3f3344, 0x8a6a7d);

    // 4 Cozy Velvet Lounge Islands between Esports, Sports & Sauna zones
    addLoungeCluster(28.5, y3, 4.5, -Math.PI * 0.5, 0x2f2d3e, 0x3f4c6b, 0xe8a85c);
    addLoungeCluster(12.2, y3, 3.0, -Math.PI * 0.5, 0x383344, 0xc9a882, 0x456078);
    addLoungeCluster(-8.8, y3, -12.5, Math.PI * 0.5, 0x3d3834, 0xd8c8b4, 0x9c4e36);
    addLoungeCluster(-10.5, y3, 18.5, 0, 0x463d36, 0xe6dac8, 0x628064);

    // Walnut slatted room dividers separating quiet West Sauna wing from active East Esports/Sports wing
    addSlattedScreen(-11.8, y3, -15.0, 4.4, 3.8, Math.PI * 0.5);
    addSlattedScreen(-11.8, y3, -3.0, 4.4, 3.8, Math.PI * 0.5);
    addSlattedScreen(-11.8, y3, 9.0, 4.4, 3.8, Math.PI * 0.5);
    addSlattedScreen(14.5, y3, -6.5, 4.2, 3.8, Math.PI * 0.5);
    addSlattedScreen(13.5, y3, 13.0, 4.2, 3.8, Math.PI * 0.5);

    // 10 Potted Bamboo & Ficus Planters softening 3F
    const trees3F = [
      [-26.0, -10.0, 1.15, 'bamboo'], [-26.0, 2.0, 1.15, 'bamboo'],
      [-26.0, 14.0, 1.15, 'bamboo'], [-26.0, 26.5, 1.15, 'bamboo'],
      [-8.5, -2.5, 1.1, 'olive'], [-8.5, 9.5, 1.1, 'ficus'],
      [11.0, -13.5, 1.15, 'ficus'], [12.5, 22.0, 1.15, 'olive'],
      [34.5, -4.5, 1.2, 'ficus'], [34.5, 12.5, 1.15, 'olive']
    ];
    for (const [tx, tz, sc, st] of trees3F) addPottedTree(tx, y3, tz, sc, st);
  }

  // =========================================================================
  // 6. 4F: 80m × 68m 奢华SPA套房、巨幕影院足道厅、精品客房/太空舱、VIP篝火江景露台!
  // =========================================================================
  {
    const y4 = getQuShuiLevelY(3);

    // 4A) Luxury Silent SPA Suites (West Wing)
    const spaTitles = ['VIP 泡池理疗套房', '泰式古法按摩套房', '精油芳疗静音套房', '中医推拿头皮理疗房'];
    for (let i = 0; i < 4; i++) {
      const sz = -17.5 + i * 11.2;
      addWall(interiorGroup, -31.0, y4, sz, 14.5, 4.0, 0.26, warmWoodMat, true);
      const spaBed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.74, 1.35), marbleMat);
      spaBed.position.set(-32.0, y4 + 0.37, sz + 4.8);
      const warmLamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), warmGlowMat);
      warmLamp.position.set(-28.5, y4 + 1.4, sz + 4.8);
      interiorGroup.add(spaBed, warmLamp);
      addSign(interiorGroup, -23.5, y4 + 3.0, sz + 4.8, 4.8, 1.0, Math.PI * 0.5, spaTitles[i], 'SILENT SPA · 独立卫浴与茶歇');
    }

    // 4B) First-Class Giant Cinema Foot Massage Hall (South-Center)
    const cinemaScreen = new THREE.Mesh(
      new THREE.BoxGeometry(16.5, 4.0, 0.2),
      new THREE.MeshStandardMaterial({ color: 0xa8d8ff, emissive: 0x3b82f6, emissiveIntensity: 0.72 })
    );
    cinemaScreen.position.set(-2.0, y4 + 2.4, 32.0);
    interiorGroup.add(cinemaScreen);
    const leatherChairMat = new THREE.MeshStandardMaterial({ color: 0x4a3528, roughness: 0.35 });
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 6; col++) {
        const chair = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.98, 2.0), leatherChairMat);
        chair.position.set(-10.0 + col * 3.2, y4 + 0.49, 17.5 + row * 4.6);
        interiorGroup.add(chair);
      }
    }
    addSign(interiorGroup, -2.0, y4 + 4.0, 14.2, 7.2, 1.25, 0, '头等舱级巨幕影院足道厅', '零重力真皮电动沙发 · 极静观影');

    // 4C) Boutique Hotel Rooms, Japanese Tatami Suite & 8 Silent Sleep Capsules (North-Center)
    const tatamiMat = new THREE.MeshStandardMaterial({ color: 0xc2b280, roughness: 0.85 });
    const tatamiDeck = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.36, 7.8), tatamiMat);
    tatamiDeck.position.set(-8.5, y4 + 0.18, -11.5);
    const kingBed = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.52, 3.0), marbleMat);
    kingBed.position.set(-8.5, y4 + 0.54, -11.8);
    interiorGroup.add(tatamiDeck, kingBed);
    addSign(interiorGroup, -8.5, y4 + 3.2, -7.2, 6.2, 1.15, 0, '精品酒店客房 & 日式榻榻米套房', '金可儿床垫 · 智能控光过夜区');

    const capBodyMat = new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.25, metalness: 0.2 });
    const capGlowMat = new THREE.MeshBasicMaterial({ color: 0x80e8ff });
    for (let i = 0; i < 8; i++) {
      const col = i % 4;
      const tier = Math.floor(i / 4);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 2.7), capBodyMat);
      cap.position.set(3.2 + col * 2.55, y4 + 0.8 + tier * 1.62, -12.0);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.12, 0.08), capGlowMat);
      rim.position.set(3.2 + col * 2.55, y4 + 0.8 + tier * 1.62, -10.62);
      interiorGroup.add(cap, rim);
    }
    addSign(interiorGroup, 7.0, y4 + 4.1, -10.2, 5.8, 1.05, 0, '高隐私静音太空舱睡眠区', 'SILENT SLEEP CAPSULES');

    // 4D) VIP Executive Lounge & Expansive Open-Air Heated Bonfire River Terrace (East Wing lx > 18)
    addWall(interiorGroup, 18.2, y4, -10.5, 0.25, floorH, 18.0, glassMat, true);
    addSign(interiorGroup, 18.6, y4 + 3.5, -4.5, 6.4, 1.25, Math.PI * 0.5, 'VIP 行政酒廊 · 雪茄威士忌吧', '走出东侧 恒温篝火江景露台 →');

    const pitBase = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 0.8, 22), darkSlateMat);
    pitBase.position.set(29.0, y4 + 0.4, 5.0);
    root.add(pitBase);

    const flameCols = [0xff5500, 0xffaa00, 0xffe066];
    for (let f = 0; f < 5; f++) {
      const fMat = new THREE.MeshBasicMaterial({ color: flameCols[f % flameCols.length] });
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.5 - f * 0.05, 1.55 + (f % 2) * 0.35, 7), fMat);
      const a = (f / 5) * Math.PI * 2;
      flame.position.set(29.0 + Math.cos(a) * 0.72, y4 + 1.4, 5.0 + Math.sin(a) * 0.72);
      root.add(flame);
      fireFlames.push({ mesh: flame, baseY: y4 + 1.4, phase: f * 1.2 });
    }

    for (const [sx, sz, rot] of [[29.0, -2.5, 0], [29.0, 12.5, Math.PI], [23.2, 5.0, Math.PI * 0.5]]) {
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.82, 1.55), warmWoodMat);
      sofa.position.set(sx, y4 + 0.41, sz);
      sofa.rotation.y = rot;
      interiorGroup.add(sofa);
    }

    // 4E) SERENE 4F GUESTS, SPA THERAPISTS & VIP TERRACE LOUNGERS!
    // 3 SPA Therapists & Guests outside Silent SPA Suites
    const spaPeople = [
      { x: -20.5, z: -12.0, yaw: Math.PI * 0.5, isStaff: true, role: 'spa' },
      { x: -20.5, z: -0.5, yaw: Math.PI * 0.4, isStaff: false, role: 'spa' },
      { x: -20.5, z: 10.5, yaw: Math.PI * 0.55, isStaff: true, role: 'spa' }
    ];
    spaPeople.forEach((sp, idx) => {
      const fig = sp.isStaff
        ? createSpaAttendant(true, 0xf0c8a4).group
        : createRobeGuest(0xf2eadc, idx % 2 === 0 ? 0xf2cba6 : 0xe4b58f);
      fig.position.set(sp.x, y4, sp.z);
      fig.rotation.y = sp.yaw;
      interiorGroup.add(fig);
      registerSpeaker(sp.role, sp.x, y4, sp.z);
    });

    // 3 Guests enjoying First-Class Cinema Foot Massage
    for (const [fx, fz] of [[-6.8, 17.5], [-0.4, 17.5], [2.8, 22.1]]) {
      const fg = createSeatedRobedDiner(0xf2eadc, 0xefc5a0);
      fg.position.set(fx, y4, fz);
      fg.rotation.y = 0; // Facing South toward the giant cinema screen!
      interiorGroup.add(fg);
      registerSpeaker('foot', fx, y4, fz);
    }

    // 4 VIP Guests & Butler relaxing around the 4F Heated Bonfire River Terrace!
    const terracePeople = [
      { x: 28.0, z: -1.2, yaw: 0.15, col: 0x26202c },
      { x: 30.2, z: -1.2, yaw: -0.2, col: 0xf2eadc },
      { x: 24.4, z: 4.5, yaw: Math.PI * 0.5, col: 0xdde5d8 },
      { x: 29.0, z: 11.2, yaw: Math.PI, col: 0xf2dde2 }
    ];
    terracePeople.forEach((tp, idx) => {
      const tg = createRobeGuest(tp.col, idx % 2 === 0 ? 0xf2cba6 : 0xe4b58f);
      tg.position.set(tp.x, y4, tp.z);
      tg.rotation.y = tp.yaw;
      interiorGroup.add(tg);
      if (idx === 0 || idx === 2 || idx === 3) registerSpeaker('terrace4', tp.x, y4, tp.z);
    });

    // 1 Patrolling 4F VIP Butler
    const butler4F = createSpaAttendant(false, 0xe8bc96);
    butler4F.group.position.set(14.5, y4, 0);
    interiorGroup.add(butler4F.group);
    walkingStaff.push({ staff: butler4F, x: 14.5, zA: -14.0, zB: 16.0, speed: 0.07, phase: 2.1, t: 0.6 });
    registerSpeaker('spa', 14.5, y4, 0, butler4F.group);

    // 4F) 4F ULTRA-SERENE RESORT SOFT FURNISHINGS: Alabaster Clouds, Zen Tea Pavilion, VIP Lounge & Bonfire Pergola!
    addCeilingWoodRafts(y4, [-14, -6, 2, 10, 18, 26], -8, 44);
    addPendantChandelier(-19.5, y4, -6.0, 5.4, 1.6, 'orbCluster');
    addPendantChandelier(-19.5, y4, 8.0, 5.4, 1.6, 'orbCluster');
    addPendantChandelier(-8.5, y4, -11.5, 5.2, 1.5, 'orbCluster');
    addPendantChandelier(-2.0, y4, 19.5, 5.8, 2.2, 'orbCluster');
    addPendantChandelier(11.0, y4, -2.5, 5.3, 2.6, 'grandHalo');

    // Plush cream carpet runner along the Silent SPA Suite Corridor + glowing travertine floor lanterns
    addRug(-20.5, y4, 2.0, 5.2, 40.0, 0xd8ccb8, 0xa89274);
    addRug(-2.0, y4, 19.8, 21.5, 11.5, 0x4a3d36, 0x8f765a);
    for (let i = 0; i < 4; i++) {
      const sz = -17.5 + i * 11.2 + 4.8;
      addFloorLamp(-22.2, y4, sz - 2.2, 1.55);
      addPottedTree(-22.2, y4, sz + 2.4, 0.95, 'bamboo');
    }

    // Zen Tea Ceremony Sanctuary between SPA Suites, Tatami & Cinema Foot-Massage Hall (-10.0, y4, 3.5)
    addRug(-10.0, y4, 3.5, 7.6, 6.8, 0xd5c8b2, 0x998569);
    const teaTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 1.45), darkWoodMat);
    teaTable.position.set(-10.0, y4 + 0.24, 3.5);
    const teaPotZen = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), ceramicTeaMat);
    teaPotZen.scale.set(1.15, 0.82, 1.15);
    teaPotZen.position.set(-10.2, y4 + 0.56, 3.5);
    const incenseBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.12, 10), bronzeGoldMat);
    incenseBowl.position.set(-9.4, y4 + 0.51, 3.5);
    const incenseEmber = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), candleGlowMat);
    incenseEmber.position.set(-9.4, y4 + 0.59, 3.5);
    interiorGroup.add(teaTable, teaPotZen, incenseBowl, incenseEmber);
    const zenCushionMat = new THREE.MeshStandardMaterial({ color: 0x7d8f76, roughness: 0.88 });
    for (const [cxOff, czOff] of [[-0.65, -1.35], [0.65, -1.35], [-0.65, 1.35], [0.65, 1.35]]) {
      const zCush = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.14, 14), zenCushionMat);
      zCush.position.set(-10.0 + cxOff, y4 + 0.1, 3.5 + czOff);
      interiorGroup.add(zCush);
    }
    addFloorLamp(-13.0, y4, 0.8, 2.0);
    addFloorLamp(-7.0, y4, 6.2, 2.0);
    addSlattedScreen(-14.2, y4, 3.5, 4.6, 3.6, Math.PI * 0.5);
    addSlattedScreen(-5.8, y4, 3.5, 4.6, 3.6, Math.PI * 0.5);

    // VIP Executive Whisky & Cigar Lounge Cluster + Backlit Credenza (11.2, y4, -2.5)
    addLoungeCluster(10.5, y4, -1.5, Math.PI * 0.5, 0x5c4a3d, 0x6e4a35, 0xe8dcc8);
    addLoungeCluster(10.5, y4, 8.5, Math.PI * 0.5, 0x5c4a3d, 0xede4d5, 0xa85f3c);

    // Upgraded 4F Open-Air Heated Bonfire River Terrace: Pergola Canopy + Fairy Lights + Bouclé Cushions + Resort Palms!
    addRug(29.0, y4, 5.0, 13.5, 16.5, 0xb8a690, 0x7a6852);
    const terraceCushMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.85 });
    const terracePilMat = new THREE.MeshStandardMaterial({ color: 0xc26542, roughness: 0.82 });
    for (const [sx, sz, rot] of [[29.0, -2.5, 0], [29.0, 12.5, Math.PI], [23.2, 5.0, Math.PI * 0.5]]) {
      const cg = new THREE.Group();
      cg.position.set(sx, y4, sz);
      cg.rotation.y = rot;
      const seatC = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.24, 1.38), terraceCushMat);
      seatC.position.set(0, 0.92, 0.04);
      const backC = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.55, 0.28), terraceCushMat);
      backC.position.set(0, 1.24, -0.58);
      cg.add(seatC, backC);
      for (const px of [-1.8, 0, 1.8]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, 0.2), terracePilMat);
        pil.position.set(px, 1.18, -0.34);
        pil.rotation.x = -0.18;
        cg.add(pil);
      }
      interiorGroup.add(cg);
    }

    // Open-air warm timber pergola frame & glowing resort string lights over the East Bonfire Terrace!
    const pergY = y4 + 4.45;
    for (const [px, pz] of [[21.0, -6.5], [36.5, -6.5], [21.0, 16.5], [36.5, 16.5]]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.45, 0.28), darkWoodMat);
      post.position.set(px, y4 + 2.22, pz);
      interiorGroup.add(post);
    }
    for (let b = 0; b < 7; b++) {
      const bz = -6.5 + b * 3.82;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.2, 0.24), warmWoodMat);
      beam.position.set(28.75, pergY, bz);
      interiorGroup.add(beam);
      for (let l = 0; l < 5; l++) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), alabasterOrbMat);
        bulb.position.set(22.2 + l * 3.25, pergY - 0.22 - Math.sin((l / 4) * Math.PI) * 0.28, bz);
        interiorGroup.add(bulb);
      }
    }

    // 4G) 4F LUXURY FITNESS STUDIO (有氧+无氧全套健身房) & ZEN YOGA STUDIO (禅意瑜伽室) — South-East Wing (lx in [11.5..38.5], lz in [18.5..33.2])!
    {
      const rubberFloorMat = new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.78, metalness: 0.08 });
      const yogaWoodMat = new THREE.MeshStandardMaterial({ color: 0xd8b88c, roughness: 0.42, metalness: 0.06 });
      const gymSteelMat = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.32, metalness: 0.82 });
      const gymChromeMat = new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.16, metalness: 0.94 });
      const gymPadMat = new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.55 });
      const gymScreenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const mirrorMat = new THREE.MeshStandardMaterial({ color: 0xd8eef8, roughness: 0.06, metalness: 0.95 });

      // Dedicated Shock-Absorbing Rubber Gym Floor (17m x 14.5m) & Warm Maple Yoga Floor (10m x 14.5m)
      const gymFloor = new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.06, 14.5), rubberFloorMat);
      gymFloor.position.set(20.0, y4 + 0.03, 25.8);
      const yogaFloor = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.07, 14.5), yogaWoodMat);
      yogaFloor.position.set(33.5, y4 + 0.035, 25.8);
      interiorGroup.add(gymFloor, yogaFloor);

      // Sleek Glass & Bronze Partition separating Gym/Yoga from 4F Lounge & Terrace (open wide walk-in portals!)
      addWall(interiorGroup, 14.0, y4, 18.6, 5.0, 4.2, 0.2, glassMat, true);
      addWall(interiorGroup, 25.5, y4, 18.6, 6.0, 4.2, 0.2, glassMat, true);
      addWall(interiorGroup, 28.5, y4, 21.6, 0.2, 4.2, 6.0, glassMat, true);  // Divider between Gym & Yoga (leaves wide doorway at z in [24.6..28.6]!)
      addWall(interiorGroup, 28.5, y4, 30.8, 0.2, 4.2, 4.4, glassMat, true);
      addSign(interiorGroup, 19.5, y4 + 3.6, 18.4, 6.8, 1.15, Math.PI, '4F 豪华健身中心 · FITNESS STUDIO', '全套有氧跑步机 · 无氧力量器械 · 哑铃自由区', '#141820', '#ffffff', '#38e8ff');
      addSign(interiorGroup, 33.5, y4 + 3.6, 18.4, 5.8, 1.15, Math.PI, '4F 禅意江景瑜伽室 · YOGA', '流瑜伽 · 空中丝带瑜伽 · 冥想拉伸', '#1f2820', '#f4f8ec', '#a3e635');

      // --- A) FULL CARDIO ZONE (有氧区: 4 Treadmills + 2 Spin Bikes + 2 Rowing Machines along South Window lz = 30.2!) ---
      for (let ti = 0; ti < 4; ti++) {
        const tx = 13.4 + ti * 2.25;
        const tz = 30.5;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 2.15), gymSteelMat);
        deck.position.set(tx, y4 + 0.14, tz);
        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.04, 1.85), rubberFloorMat);
        belt.position.set(tx, y4 + 0.23, tz);
        const postL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.25, 0.12), gymChromeMat);
        postL.position.set(tx - 0.42, y4 + 0.72, tz + 0.85);
        const postR = postL.clone();
        postR.position.x = tx + 0.42;
        const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.42, 0.22), gymSteelMat);
        consoleBox.position.set(tx, y4 + 1.32, tz + 0.86);
        consoleBox.rotation.x = -0.35;
        const scr = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.04), gymScreenMat);
        scr.position.set(tx, y4 + 1.34, tz + 0.75);
        scr.rotation.x = -0.35;
        interiorGroup.add(deck, belt, postL, postR, consoleBox, scr);
      }
      // 2 Spin Bikes (动感单车)
      for (let bi = 0; bi < 2; bi++) {
        const bx = 22.8 + bi * 1.65;
        const bz = 30.6;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 1.25), gymSteelMat);
        frame.position.set(bx, y4 + 0.12, bz);
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14), gymChromeMat);
        wheel.rotation.z = Math.PI * 0.5;
        wheel.position.set(bx, y4 + 0.46, bz + 0.36);
        const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.78, 8), gymSteelMat);
        seatPost.position.set(bx, y4 + 0.52, bz - 0.32);
        const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.3), gymPadMat);
        saddle.position.set(bx, y4 + 0.94, bz - 0.32);
        const hPost = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.88, 8), gymSteelMat);
        hPost.position.set(bx, y4 + 0.58, bz + 0.32);
        const hBar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.55, 8), gymChromeMat);
        hBar.rotation.z = Math.PI * 0.5;
        hBar.position.set(bx, y4 + 1.02, bz + 0.32);
        interiorGroup.add(frame, wheel, seatPost, saddle, hPost, hBar);
      }
      // 2 Concept-Style Rowing Machines (划船机)
      for (let ri = 0; ri < 2; ri++) {
        const rx = 26.2 + ri * 1.45;
        const rz = 30.2;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 2.25), gymChromeMat);
        rail.position.set(rx, y4 + 0.28, rz);
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 14), gymSteelMat);
        fan.rotation.z = Math.PI * 0.5;
        fan.position.set(rx, y4 + 0.45, rz + 0.95);
        const rSeat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.28), gymPadMat);
        rSeat.position.set(rx, y4 + 0.39, rz - 0.15);
        interiorGroup.add(rail, fan, rSeat);
      }

      // --- B) FULL ANAEROBIC STRENGTH & FREE-WEIGHT ZONE (无氧力量区: 史密斯深蹲架 + 龙门拉力器 + 卧推凳 + 全套哑铃架!) ---
      // 1) Heavy-Duty Squat Power Rack / Smith Machine (史密斯深蹲架 + 杠铃片) at (14.5, 23.0)
      for (const [px, pz] of [[13.5, 22.2], [15.5, 22.2], [13.5, 23.8], [15.5, 23.8]]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, 0.1), gymSteelMat);
        post.position.set(px, y4 + 1.25, pz);
        interiorGroup.add(post);
      }
      const rackTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.7), gymSteelMat);
      rackTop.position.set(14.5, y4 + 2.45, 23.0);
      const squatBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.35, 10), gymChromeMat);
      squatBar.rotation.z = Math.PI * 0.5;
      squatBar.position.set(14.5, y4 + 1.48, 23.0);
      for (const sx of [-0.95, 0.95]) {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 14), gymSteelMat);
        plate.rotation.z = Math.PI * 0.5;
        plate.position.set(14.5 + sx, y4 + 1.48, 23.0);
        const goldRim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.015, 6, 16), bronzeGoldMat);
        goldRim.rotation.y = Math.PI * 0.5;
        goldRim.position.set(14.5 + sx * 1.04, y4 + 1.48, 23.0);
        interiorGroup.add(plate, goldRim);
      }
      interiorGroup.add(rackTop, squatBar);

      // 2) Dual-Stack Cable Crossover Functional Trainer (龙门综合拉力器) at (19.5, 23.0)
      for (const sx of [-1.45, 1.45]) {
        const stack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.25, 0.45), gymSteelMat);
        stack.position.set(19.5 + sx, y4 + 1.15, 23.0);
        const weightCol = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.45, 0.28), bronzeGoldMat);
        weightCol.position.set(19.5 + sx, y4 + 0.9, 23.0);
        interiorGroup.add(stack, weightCol);
      }
      const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.18), gymSteelMat);
      crossBeam.position.set(19.5, y4 + 2.35, 23.0);
      interiorGroup.add(crossBeam);

      // 3) Barbell Bench Press + Adjustable Dumbbell Bench (卧推凳 & 哑铃凳) at (24.2, 23.2) & (24.2, 26.2)
      for (const [bx, bz, hasBar] of [[24.2, 23.2, true], [24.2, 26.0, false]]) {
        const bPad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 1.38), gymPadMat);
        bPad.position.set(bx, y4 + 0.48, bz);
        const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.95), gymSteelMat);
        bLeg.position.set(bx, y4 + 0.22, bz);
        interiorGroup.add(bPad, bLeg);
        if (hasBar) {
          const bpBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 8), gymChromeMat);
          bpBar.rotation.z = Math.PI * 0.5;
          bpBar.position.set(bx, y4 + 1.05, bz - 0.35);
          for (const sx of [-0.76, 0.76]) {
            const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), gymSteelMat);
            pl.rotation.z = Math.PI * 0.5;
            pl.position.set(bx + sx, y4 + 1.05, bz - 0.35);
            interiorGroup.add(pl);
          }
          interiorGroup.add(bpBar);
        }
      }

      // 4) Full 2-Tier Chrome & Rubber Dumbbell Rack (全套哑铃架) + Wall-Length Mirror along lx = 11.7!
      const dbRack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.95, 5.4), gymSteelMat);
      dbRack.position.set(12.2, y4 + 0.5, 26.2);
      const gymMirror = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.8, 6.2), mirrorMat);
      gymMirror.position.set(11.65, y4 + 1.55, 26.2);
      interiorGroup.add(dbRack, gymMirror);
      for (let d = 0; d < 8; d++) {
        const dz = 23.9 + d * 0.65;
        for (const tierY of [0.65, 1.02]) {
          const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 6), gymChromeMat);
          handle.rotation.z = Math.PI * 0.5;
          handle.position.set(12.2, y4 + tierY, dz);
          const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.065 + d * 0.004, 0.065 + d * 0.004, 0.06, 8), gymSteelMat);
          w1.rotation.z = Math.PI * 0.5;
          w1.position.set(12.06, y4 + tierY, dz);
          const w2 = w1.clone();
          w2.position.x = 12.34;
          interiorGroup.add(handle, w1, w2);
        }
      }

      // 2 Athletic Guests working out in 4F Fitness Studio
      const gymGuest1 = createRealisticHuman({ isFemale: false, topColor: 0x1e2430, bottomColor: 0x161820, outfit: 'casual', variant: 5 });
      gymGuest1.group.position.set(15.65, y4 + 0.25, 30.5);
      gymGuest1.group.rotation.y = 0; // Running on Treadmill #2!
      const gymGuest2 = createRealisticHuman({ isFemale: true, topColor: 0xd96b88, bottomColor: 0x222530, outfit: 'casual', variant: 6 });
      gymGuest2.group.position.set(19.5, y4 + 0.06, 24.4);
      gymGuest2.group.rotation.y = Math.PI;
      interiorGroup.add(gymGuest1.group, gymGuest2.group);

      // --- C) SUNLIT ZEN YOGA STUDIO (4F 禅意江景瑜伽室: lx in [28.5..38.5], lz in [18.5..33.2]) ---
      const yogaMirror = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.8, 0.08), mirrorMat);
      yogaMirror.position.set(33.5, y4 + 1.55, 32.95);
      interiorGroup.add(yogaMirror);

      // 6 Unrolled Pastel Yoga Mats + Foam Yoga Blocks + Stability Balls!
      const matCols = [0x88b098, 0xc9b2d8, 0xe8b4bc, 0xd8c8a8, 0x7da8a8, 0xdfb89c];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          const mx = 30.8 + c * 2.7;
          const mz = 22.8 + r * 4.2;
          const yMat = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 0.03, 1.95),
            new THREE.MeshStandardMaterial({ color: matCols[r * 3 + c], roughness: 0.85 })
          );
          yMat.position.set(mx, y4 + 0.085, mz);
          const yBlock = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.14, 0.16),
            new THREE.MeshStandardMaterial({ color: 0xe8dfd0, roughness: 0.78 })
          );
          yBlock.position.set(mx + 0.52, y4 + 0.14, mz - 0.6);
          interiorGroup.add(yMat, yBlock);
        }
      }
      // 3 Pastel Stability Exercise Balls (瑜伽健身球) tucked along East corner
      for (let b = 0; b < 3; b++) {
        const ball = new THREE.Mesh(
          new THREE.SphereGeometry(0.36, 14, 12),
          new THREE.MeshStandardMaterial({ color: [0x90c2b8, 0xd8b4c8, 0xe6d2b0][b], roughness: 0.35 })
        );
        ball.position.set(37.4, y4 + 0.42, 22.0 + b * 2.8);
        interiorGroup.add(ball);
      }
      // 3 Flowing Aerial Silk Yoga Hammocks (空中瑜伽丝带吊床) suspended from ceiling!
      const silkCols = [0xf2c6d4, 0xc8e4d8, 0xd8c8ec];
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        const sx = 30.8 + sIdx * 2.7;
        const silkMat = new THREE.MeshStandardMaterial({ color: silkCols[sIdx], roughness: 0.55, side: THREE.DoubleSide });
        const sling = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 8, 20, Math.PI), silkMat);
        sling.rotation.z = Math.PI;
        sling.position.set(sx, y4 + 1.65, 29.8);
        for (const side of [-0.45, 0.45]) {
          const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.3, 6), silkMat);
          strap.position.set(sx + side, y4 + 3.3, 29.8);
          interiorGroup.add(strap);
        }
        interiorGroup.add(sling);
      }
      // Yoga Instructor + 2 Guests practicing seated meditation in the Yoga Studio!
      const yogaTeacher = createRealisticHuman({ isFemale: true, topColor: 0xf4eee6, bottomColor: 0x6b8876, outfit: 'casual', pose: 'seated', variant: 7 });
      yogaTeacher.group.position.set(33.5, y4 + 0.12, 31.2);
      yogaTeacher.group.rotation.y = Math.PI; // Facing North toward students!
      const yogaStu1 = createRealisticHuman({ isFemale: true, topColor: 0xd99ab2, bottomColor: 0x3b3d4a, outfit: 'casual', pose: 'seated', variant: 8 });
      yogaStu1.group.position.set(30.8, y4 + 0.12, 22.8);
      const yogaStu2 = createRealisticHuman({ isFemale: false, topColor: 0x4b6b68, bottomColor: 0x22252e, outfit: 'casual', pose: 'seated', variant: 9 });
      yogaStu2.group.position.set(36.2, y4 + 0.12, 27.0);
      interiorGroup.add(yogaTeacher.group, yogaStu1.group, yogaStu2.group);
    }

    // Resort Potted Olive & Bamboo Planters framing 4F indoor & Bonfire River Terrace
    const trees4F = [
      [21.8, -5.5, 1.2, 'bamboo'], [35.8, -5.5, 1.25, 'olive'],
      [21.8, 15.5, 1.2, 'bamboo'], [35.8, 15.5, 1.25, 'olive'],
      [35.8, 5.0, 1.2, 'bamboo'],
      [0.5, -13.5, 1.15, 'olive'], [-15.5, -13.5, 1.15, 'ficus'],
      [-14.5, 14.0, 1.1, 'olive'], [9.5, 17.5, 1.15, 'ficus']
    ];
    for (const [tx, tz, sc, st] of trees4F) addPottedTree(tx, y4, tz, sc, st);
  }

  // =========================================================================
  // 7. SECRET B1 FLOOR (y = -6.2) — 隐秘私密尊享层 (8 间独立可步入双人大床套房 + 专人引路!)
  // =========================================================================
  const b1Group = new THREE.Group();
  root.add(b1Group);
  const yB1 = getQuShuiLevelY(-1); // -6.2m
  const b1RoomCenters = [];
  const b1DimLights = [];
  const b1LampMats = [];
  const b1Doors = [];
  const b1Therapists = [];

  // High-Craft Realistic Seated VIP Therapist resting on the edge of each B1 King-Size Bed!
  let b1ThIdx = 0;
  function createSeatedB1Therapist(isFemale = false, outfitColor = 0x8b1530, skinColor = 0xf2cba6) {
    const h = createRealisticHuman({
      isFemale,
      skinColor,
      hairColor: isFemale ? 0x24161a : 0x181518,
      topColor: outfitColor,
      bottomColor: outfitColor,
      accentColor: isFemale ? 0xf7e6cf : 0xd4a65a,
      outfit: isFemale ? 'lingerie' : 'swim',
      pose: 'seated',
      variant: b1ThIdx++,
      shadow: false
    });
    return h.group;
  }

  {
    const b1FloorMat = new THREE.MeshStandardMaterial({ color: 0x161217, roughness: 0.32, metalness: 0.22 });
    const b1WallMat = new THREE.MeshStandardMaterial({ color: 0x24171c, roughness: 0.62, metalness: 0.12 });
    const b1CarpetMat = new THREE.MeshStandardMaterial({ color: 0x4c1624, roughness: 0.92 });
    const b1VelvetMat = new THREE.MeshStandardMaterial({ color: 0x6b182c, roughness: 0.78 });
    const b1DuvetMat = new THREE.MeshStandardMaterial({ color: 0xf6f0e6, roughness: 0.75 });
    const b1GoldThrowMat = new THREE.MeshStandardMaterial({ color: 0xc99648, roughness: 0.68 });
    const b1LampMat = new THREE.MeshStandardMaterial({
      color: 0xffd28a,
      emissive: 0xff9e40,
      emissiveIntensity: 1.15,
      roughness: 0.3
    });
    b1LampMats.push(b1LampMat);

    // Full B1 Floor Slab, Solid Ceiling & Perimeter Walls
    const b1Floor = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.3, halfD * 2), b1FloorMat);
    b1Floor.position.set(0, yB1 - 0.15, 0);
    const b1Ceil = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 0.25, halfD * 2), darkSlateMat);
    b1Ceil.position.set(0, yB1 + b1H - 0.12, 0);
    b1Group.add(b1Floor, b1Ceil);

    addWall(b1Group, 0, yB1, -halfD + 0.3, halfW * 2, b1H, 0.6, b1WallMat, true);
    addWall(b1Group, 0, yB1, halfD - 0.3, halfW * 2, b1H, 0.6, b1WallMat, true);
    addWall(b1Group, -halfW + 0.3, yB1, 0, 0.6, b1H, halfD * 2, b1WallMat, true);
    addWall(b1Group, halfW - 0.3, yB1, 0, 0.6, b1H, halfD * 2, b1WallMat, true);

    // Plush Deep-Burgundy Central Corridor Carpet + Elevator Arrival Runner
    const mainHallCarpet = new THREE.Mesh(new THREE.BoxGeometry(68, 0.04, 8.8), b1CarpetMat);
    mainHallCarpet.position.set(-2, yB1 + 0.02, 0);
    const elevRunner = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.04, 24.0), b1CarpetMat);
    elevRunner.position.set(34.5, yB1 + 0.02, -10.0);
    b1Group.add(mainHallCarpet, elevRunner);

    addSign(
      b1Group,
      26.0,
      yB1 + 3.4,
      -10.0,
      6.8,
      1.35,
      Math.PI * 0.5,
      '曲水兰亭 · 隐秘 B1 尊享层',
      'VIP PRIVATE SUITES · 专人引路尊享体验',
      '#1a0b12',
      '#ffe5a8',
      '#d94a68'
    );

    // 8 Private Walkable Suite Rooms (4 North at lz = -13.5, 4 South at lz = +13.5, lx = -24, -8, +8, +24)
    const roomXList = [-24, -8, 8, 24];
    const roomSides = [
      { dir: -1, zCenter: -14.0, doorZ: -7.2 }, // North Row (VIP 01–04)
      { dir: 1, zCenter: 14.0, doorZ: 7.2 }     // South Row (VIP 05–08)
    ];

    let roomNum = 1;
    for (const side of roomSides) {
      for (const rx of roomXList) {
        const roomW = 14.5;
        const roomD = 13.4;
        const doorW = 3.0;
        const doorH = 3.1;
        const halfSideW = (roomW - doorW) * 0.5;

        // Corridor-facing front wall with wide 3.0m open walkable doorway!
        addWall(b1Group, rx - doorW * 0.5 - halfSideW * 0.5, yB1, side.doorZ, halfSideW, b1H, 0.34, b1WallMat, true);
        addWall(b1Group, rx + doorW * 0.5 + halfSideW * 0.5, yB1, side.doorZ, halfSideW, b1H, 0.34, b1WallMat, true);
        addWall(b1Group, rx, yB1 + doorH, side.doorZ, doorW + 0.2, b1H - doorH, 0.36, b1WallMat, false);

        // Side & back partition walls enclosing each independent room
        addWall(b1Group, rx - roomW * 0.5, yB1, side.zCenter, 0.3, b1H, roomD, b1WallMat, true);
        addWall(b1Group, rx + roomW * 0.5, yB1, side.zCenter, 0.3, b1H, roomD, b1WallMat, true);
        addWall(b1Group, rx, yB1, side.zCenter + side.dir * (roomD * 0.5), roomW, b1H, 0.3, b1WallMat, true);

        // Glowing gold doorway arch trim & room number plaque (VIP 01..VIP 08)
        const dTrim = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.3, 0.14, 0.44), bronzeGoldMat);
        dTrim.position.set(rx, yB1 + doorH + 0.06, side.doorZ);
        b1Group.add(dTrim);
        addSign(
          b1Group,
          rx,
          yB1 + doorH + 0.85,
          side.doorZ - side.dir * 0.26,
          3.4,
          0.82,
          side.dir < 0 ? 0 : Math.PI,
          `VIP 0${roomNum} · 私密套房`,
          'PRIVATE KING SUITE',
          '#1b0c13',
          '#ffe4a4',
          '#e09f52'
        );

        // Inside each room: Plush Rug + Luxurious King-Size Double Bed (双人大床!) + Twin Bedside Lamps!
        const bedZ = side.zCenter + side.dir * 2.6;
        const rRug = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.04, 6.2), b1CarpetMat);
        rRug.position.set(rx, yB1 + 0.02, bedZ - side.dir * 0.6);

        // King-size upholstered bed frame & velvet headboard
        const bedBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.56, 3.0), darkWoodMat);
        bedBase.position.set(rx, yB1 + 0.28, bedZ);
        const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.38, 2.85), b1DuvetMat);
        mattress.position.set(rx, yB1 + 0.68, bedZ);
        const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.14, 1.05), b1GoldThrowMat);
        throwBlanket.position.set(rx, yB1 + 0.85, bedZ - side.dir * 0.72);
        const headboard = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.95, 0.26), b1VelvetMat);
        headboard.position.set(rx, yB1 + 1.0, bedZ + side.dir * 1.48);
        b1Group.add(rRug, bedBase, mattress, throwBlanket, headboard);

        // 4 Plump Pillows on the King Bed
        for (const px of [-0.78, 0.78]) {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.56), b1DuvetMat);
          pil.position.set(rx + px, yB1 + 0.96, bedZ + side.dir * 1.02);
          b1Group.add(pil);
        }

        // Twin Bedside Tables & Warm Amber Table Lamps
        for (const sx of [-2.15, 2.15]) {
          const nTbl = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.62, 0.65), darkWoodMat);
          nTbl.position.set(rx + sx, yB1 + 0.31, bedZ + side.dir * 1.12);
          const nShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.34, 10), b1LampMat);
          nShade.position.set(rx + sx, yB1 + 0.88, bedZ + side.dir * 1.12);
          b1Group.add(nTbl, nShade);
        }

        // Hinged Luxury Walnut & Bronze Suite Door (B1 每个独立房间都有门，靠近自动推开!)
        const doorPivot = new THREE.Group();
        doorPivot.position.set(rx - doorW * 0.5, yB1, side.doorZ);
        const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.08, doorH - 0.06, 0.12), darkWoodMat);
        doorLeaf.position.set(doorW * 0.5 - 0.02, doorH * 0.5, 0);
        const doorGoldInset = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.55, doorH - 0.55, 0.14), bronzeGoldMat);
        doorGoldInset.position.set(doorW * 0.5 - 0.02, doorH * 0.5, 0);
        const doorInnerPanel = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.72, doorH - 0.72, 0.15), b1WallMat);
        doorInnerPanel.position.set(doorW * 0.5 - 0.02, doorH * 0.5, 0);
        const doorHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.45, 8), bronzeGoldMat);
        doorHandle.position.set(doorW - 0.32, 1.25, -side.dir * 0.12);
        doorPivot.add(doorLeaf, doorGoldInset, doorInnerPanel, doorHandle);
        b1Group.add(doorPivot);
        b1Doors.push({
          pivot: doorPivot,
          doorX: rx,
          doorZ: side.doorZ,
          openDir: side.dir < 0 ? 1 : -1, // Swings cleanly inward into the room!
          angle: 0
        });

        // Seated VIP Therapist waiting on the edge of the King Bed!
        // VIP 01 (金枪入库) & VIP 06 (极乐深渊) = Male therapist; VIP 03 (湿云漫谷) & VIP 08 (春水东流) = Female therapist!
        const isFemaleTherapist = roomNum === 3 || roomNum === 4 || roomNum === 7 || roomNum === 8;
        const outfitCol = isFemaleTherapist
          ? (roomNum === 3 ? 0xf2dfe6 : 0x9e183a)
          : (roomNum === 1 ? 0x181824 : 0x7a1228);
        const therapist = createSeatedB1Therapist(isFemaleTherapist, outfitCol, roomNum % 2 === 0 ? 0xe8bc96 : 0xf4cfb0);
        therapist.position.set(rx, yB1 + 0.86, bedZ - side.dir * 1.15);
        therapist.rotation.y = side.dir < 0 ? 0 : Math.PI; // Facing directly toward the room doorway!
        b1Group.add(therapist);
        b1Therapists.push({ mesh: therapist, baseY: yB1 + 0.86, phase: roomNum * 1.3 });

        b1RoomCenters.push({
          num: roomNum,
          doorX: rx,
          doorZ: side.doorZ - side.dir * 1.5, // Greeter stops politely right outside the doorway!
          throughZ: side.doorZ + side.dir * 2.4, // Step straight through center of doorway into room first!
          insideX: rx + 3.5,                  // Then walk to the SIDE of the king bed for a clear panoramic view!
          insideZ: bedZ - side.dir * 2.2,
          bedX: rx,
          bedZ,
          faceBedYaw: Math.atan2(-3.5, side.dir * 2.2) // Angled diagonally toward the bed & seated therapist!
        });
        roomNum++;
      }
    }

    // Warm bright suite lighting illuminating B1 & every VIP room clearly (smoothly tinted & dimmed to 0 during lights-out!)
    for (const [lx, lz, inten] of [
      [18, 0, 16], [-8, 0, 16],
      [-24, -14, 22], [-8, -14, 18], [8, -14, 22], [24, -14, 18],
      [-24, 14, 18], [-8, 14, 22], [8, 14, 18], [24, 14, 22]
    ]) {
      const pl = new THREE.PointLight(0xffb472, inten, 26, 1.25);
      pl.position.set(lx, yB1 + 4.2, lz);
      b1Group.add(pl);
      b1DimLights.push({ light: pl, baseIntensity: inten, baseColor: 0xffb472 });
    }

    // Bespoke Signature Room Accents for the 4 Featured VIP Packages (VIP 01 / 03 / 06 / 08)!
    // 1) VIP 01 (金枪入库): Sculptural glowing molten-gold halo ring above the king bed
    const v1Halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.08, 8, 28),
      new THREE.MeshStandardMaterial({ color: 0xffc857, emissive: 0xffaa22, emissiveIntensity: 1.2 })
    );
    v1Halo.position.set(-24, yB1 + 3.1, -18.0);
    b1Group.add(v1Halo);

    // 2) VIP 03 (湿云漫谷): Floating translucent aromatic mist clouds hovering softly over the suite
    const v3MistMat = new THREE.MeshBasicMaterial({ color: 0xb8f0ff, transparent: true, opacity: 0.22, depthWrite: false });
    for (let m = 0; m < 6; m++) {
      const mist = new THREE.Mesh(new THREE.SphereGeometry(1.1 + (m % 2) * 0.4, 8, 8), v3MistMat);
      mist.scale.set(1.5, 0.45, 1.5);
      mist.position.set(8 + ((m % 3) - 1) * 2.4, yB1 + 0.55 + (m % 2) * 0.65, -13.5 + (m < 3 ? -1.8 : 1.4));
      b1Group.add(mist);
    }

    // 3) VIP 06 (极乐深渊): Deep hypnotic violet-rose neon portal ring behind the king bed
    const v6Ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.6, 0.09, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0xd946ef, emissive: 0xb026ff, emissiveIntensity: 1.3 })
    );
    v6Ring.position.set(-8, yB1 + 3.0, 18.0);
    b1Group.add(v6Ring);

    // 4) VIP 08 (春水东流): Jade-emerald glowing water-ripple art panel behind the king bed
    const v8Jade = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.8, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.85, roughness: 0.2 })
    );
    v8Jade.position.set(24, yB1 + 3.0, 18.0);
    b1Group.add(v8Jade);
  }

  // Differentiated Sensory Theme Configs for all 4 B1 VIP Packages (with 2-stage Neural AI Therapist Guidance!)
  const B1_PACKAGE_THEMES = {
    '金枪入库': {
      roomIdx: 0,
      lightColor: 0xffaa22,
      voiceLine: '贵宾请随我来，VIP零一鎏金尊享房已为您恒温备好，祝您今晚精力满满！',
      thLabel: 'VIP 01 专属男理疗师',
      thPrefix: 'b1_th_0',
      stage1Line: '晚上好贵宾，我是今晚为您服务的专属理疗师。请先舒展一下肩颈，把外面的疲惫都留在这儿吧。',
      stage2Line: '鎏金暖光已经调好了，接下来请闭上眼睛，慢慢深呼吸，感受这份专属的放松。',
      dimCaption: '✨ 鎏金暖意漫溢，浑身经络舒展……',
      holdCaption: '🔥 「金枪入库」尊享疗愈完成，元气满满！',
      finishToast: '🔥 体验完「金枪入库」，顿觉神采奕奕、步履生风！'
    },
    '湿云漫谷': {
      roomIdx: 2,
      lightColor: 0x56d8ff,
      voiceLine: '贵宾这边请，VIP零三雾境房的檀香与温润水雾已经铺满山谷啦。',
      thLabel: 'VIP 03 专属芳疗师',
      thPrefix: 'b1_th_1',
      stage1Line: '欢迎来到雾境套房，温热的檀香雾气刚为您点好，请慢慢放松身心。',
      stage2Line: '灯光马上为您调暗，愿今晚的温润香气，陪您进入一场轻盈的梦境。',
      dimCaption: '🌫️ 温润芳疗水雾轻拂，如入云端幽谷……',
      holdCaption: '💧 「湿云漫谷」柔润滋养圆满结束。',
      finishToast: '💧 体验完「湿云漫谷」，周身萦绕着淡雅檀香与松弛感！'
    },
    '极乐深渊': {
      roomIdx: 5,
      lightColor: 0xc038ff,
      voiceLine: '欢迎来到最隐秘的VIP零六，这一刻时间静止，请尽情沉醉在极乐深渊吧。',
      thLabel: 'VIP 06 专属男理疗师',
      thPrefix: 'b1_th_2',
      stage1Line: '终于等到您了，贵宾。今晚这里只有我们，不用拘束，尽情放松就好。',
      stage2Line: '深呼吸，感受魅紫光影慢慢暗下来……这一刻，时间只属于您。',
      dimCaption: '🌌 魅紫光影呼吸流转，意识沉入静谧深渊……',
      holdCaption: '🔮 「极乐深渊」深度沉浸秘境体验完成。',
      finishToast: '🔮 体验完「极乐深渊」，仿佛做了一场如梦似幻的深眠！'
    },
    '春水东流': {
      roomIdx: 7,
      lightColor: 0x38d898,
      voiceLine: '贵宾请入VIP零八，清泉雅乐已起，今夜一江春水为您东流。',
      thLabel: 'VIP 08 专属理疗师',
      thPrefix: 'b1_th_3',
      stage1Line: '贵宾请坐，桂花清茶与江南芳疗精油都已备好，今晚让我好好为您舒缓一下。',
      stage2Line: '听着室内的静谧气息，慢慢闭上眼睛，让一切疲惫随春水轻轻流走吧。',
      dimCaption: '🌿 清风拂面，碧水微澜，身心随春水自在东流……',
      holdCaption: '🍃 「春水东流」兰亭雅韵疗愈圆满结束。',
      finishToast: '🍃 体验完「春水东流」，心境澄明如江南春水！'
    }
  };

  // Dedicated B1 VIP Escort Attendant waiting outside the B1 elevator corridor!
  const b1Attendant = createSpaAttendant(true, 0xf2cba6);
  const b1AttendantHome = { x: 32.0, z: -12.5 };
  b1Attendant.group.position.set(b1AttendantHome.x, yB1, b1AttendantHome.z);
  b1Attendant.group.rotation.y = 0;
  b1Group.add(b1Attendant.group);

  let b1Escort = null;

  scene.add(root);

  return {
    group: root,
    goToFloor(floorIdx) {
      const clamped = Math.max(-1, Math.min(floors - 1, floorIdx));
      QUSHUI_ELEVATOR.targetFloor = clamped;
      elevTargetY = getQuShuiLevelY(clamped);
    },
    getElevatorState() {
      const moving = Math.abs(elevTargetY - QUSHUI_ELEVATOR.currentY) > 0.08;
      return {
        currentY: QUSHUI_ELEVATOR.currentY,
        targetFloor: QUSHUI_ELEVATOR.targetFloor,
        moving
      };
    },
    isB1Escorting() {
      return Boolean(b1Escort);
    },
    startB1Experience(pkgName, roomIdx, controller, onFadeUpdate, onComplete) {
      const theme = B1_PACKAGE_THEMES[pkgName] || B1_PACKAGE_THEMES['金枪入库'];
      const room = b1RoomCenters[theme.roomIdx ?? roomIdx] || b1RoomCenters[0];
      // Immediately tint B1 ambient lighting to the chosen package's signature mood & play Neural AI concierge greeting!
      for (const dl of b1DimLights) dl.light.color.setHex(theme.lightColor);
      const b1KeyMap = { '金枪入库': 'qs_b1_0', '湿云漫谷': 'qs_b1_1', '极乐深渊': 'qs_b1_2', '春水东流': 'qs_b1_3' };
      playNeuralVoice(soundEngine, b1KeyMap[pkgName] || 'qs_b1_0', theme.voiceLine, {
        reverb: true,
        volume: 1.0,
        fallbackPitch: 1.06
      });
      // Build smooth waypoint path: Greeter leads player to the OUTSIDE of the room door, then player steps inside alone!
      const startX = Math.max(-34, Math.min(34, controller.position.x - cx));
      const startZ = Math.max(-28, Math.min(28, controller.position.z - cz));
      b1Attendant.group.position.set(startX - 1.4, yB1, startZ);
      const waypoints = [
        { x: Math.min(startX, 30), z: 0 },
        { x: room.doorX, z: 0 },
        { x: room.doorX, z: room.doorZ } // Greeter stops right outside the door!
      ];
      b1Escort = {
        pkgName,
        theme,
        room,
        therapist: b1Therapists[theme.roomIdx ?? roomIdx] || b1Therapists[0],
        controller,
        onFadeUpdate,
        onComplete,
        waypoints,
        wpIdx: 0,
        enterStep: 0, // 0 = walk straight through doorway center, 1 = walk inside to side of king bed
        stageSpoken: 0, // 0 -> 1 (Stage 1 Greeting) -> 2 (Stage 2 Relaxation Guidance)
        phase: 'escort', // 'escort' -> 'enter' -> 'admire' (3-Stage Cinematic Ritual!) -> 'dimming' -> 'hold' -> 'fadein'
        timer: 0
      };
    },
    update(dt, elapsed, nightFactor, playerPos = null) {
      const dist = playerPos ? Math.hypot(playerPos.x - cx, playerPos.z - cz) : 0;
      const showInterior = dist < 135;
      interiorGroup.visible = showInterior;
      b1Group.visible = showInterior && (!playerPos || playerPos.y < GROUND_Y + 3.5);

      // Animate B1 Hinged Suite Doors & Seated Therapists subtle idle motion!
      if (b1Group.visible) {
        const pLxB1 = playerPos ? playerPos.x - cx : 9999;
        const pLzB1 = playerPos ? playerPos.z - cz : 9999;
        const aLxB1 = b1Attendant.group.position.x;
        const aLzB1 = b1Attendant.group.position.z;
        for (const bd of b1Doors) {
          const dP = Math.hypot(pLxB1 - bd.doorX, pLzB1 - bd.doorZ);
          const dA = b1Escort ? Math.hypot(aLxB1 - bd.doorX, aLzB1 - bd.doorZ) : 999;
          const shouldOpen = (dP < 3.6 && (!b1Escort || b1Escort.phase === 'escort' || b1Escort.phase === 'enter')) || dA < 2.8;
          const targetAng = shouldOpen ? bd.openDir * Math.PI * 0.52 : 0;
          bd.angle = THREE.MathUtils.lerp(bd.angle, targetAng, Math.min(1, dt * 5.8));
          bd.pivot.rotation.y = bd.angle;
        }
        for (const th of b1Therapists) {
          th.mesh.position.y = th.baseY + Math.sin(elapsed * 2.0 + th.phase) * 0.015;
        }
      }

      // Animate Secret B1 Greeter Escort -> Player Enters Suite Alone -> Lights-Out Dimming -> Respawn in 1F Grand Lobby!
      if (b1Escort) {
        const es = b1Escort;
        const att = b1Attendant.group;
        if (es.phase === 'escort') {
          const wp = es.waypoints[es.wpIdx];
          const dx = wp.x - att.position.x;
          const dz = wp.z - att.position.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.35) {
            es.wpIdx++;
            if (es.wpIdx >= es.waypoints.length) {
              // Greeter steps politely aside outside the door & bows while player enters the room!
              att.position.x = es.room.doorX - 1.9;
              att.rotation.y = Math.PI * 0.5;
              b1Attendant.leftLeg.rotation.x = 0;
              b1Attendant.rightLeg.rotation.x = 0;
              es.phase = 'enter';
              es.timer = 0;
            }
          } else {
            const spd = 6.2;
            const step = Math.min(d, dt * spd);
            att.position.x += (dx / d) * step;
            att.position.z += (dz / d) * step;
            const yaw = Math.atan2(dx, dz);
            att.rotation.y = yaw;
            const stride = Math.sin(elapsed * 8.5) * 0.45;
            b1Attendant.leftLeg.rotation.x = stride;
            b1Attendant.rightLeg.rotation.x = -stride;

            // Smoothly lead the player right behind the greeter along the corridor!
            const targetPX = cx + att.position.x - Math.sin(yaw) * 2.1;
            const targetPZ = cz + att.position.z - Math.cos(yaw) * 2.1;
            es.controller.position.x = THREE.MathUtils.lerp(es.controller.position.x, targetPX, Math.min(1, dt * 6.0));
            es.controller.position.z = THREE.MathUtils.lerp(es.controller.position.z, targetPZ, Math.min(1, dt * 6.0));
            es.controller.position.y = GROUND_Y + yB1;
            es.controller.yaw = yaw;
            es.controller.speed = 0;
          }
        } else if (es.phase === 'enter') {
          // 2-step L-path: first walk STRAIGHT through doorway center (never hits doorframe!), then walk to side of king bed!
          const goalX = cx + (es.enterStep === 0 ? es.room.doorX : es.room.insideX);
          const goalZ = cz + (es.enterStep === 0 ? es.room.throughZ : es.room.insideZ);
          const dx = goalX - es.controller.position.x;
          const dz = goalZ - es.controller.position.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.35) {
            if (es.enterStep === 0) {
              es.enterStep = 1;
            } else {
              es.controller.yaw = es.room.faceBedYaw;
              es.controller.camYawOffset = 0;
              es.phase = 'admire';
              es.timer = 0;
            }
          } else {
            const step = Math.min(d, dt * 4.6);
            es.controller.position.x += (dx / d) * step;
            es.controller.position.z += (dz / d) * step;
            es.controller.position.y = GROUND_Y + yB1;
            es.controller.yaw = Math.atan2(dx, dz);
            es.controller.speed = 0;
          }
        } else if (es.phase === 'admire') {
          // 3-STAGE CINEMATIC CAMERA CHOREOGRAPHY + NEURAL AI THERAPIST VOICE INTERACTION (9.8s total!)
          es.timer += dt;
          es.controller.yaw = es.room.faceBedYaw;
          const th = es.therapist;

          // Stage 1 (0.0s .. 4.2s): Wide establishing cinematic orbit + Therapist warm welcome bow & Stage 1 Neural AI voice!
          if (es.timer < 4.2) {
            const p1 = es.timer / 4.2;
            const e1 = p1 * p1 * (3 - 2 * p1);
            es.controller.camYawOffset = THREE.MathUtils.lerp(-0.42, 0.16, e1);
            es.controller.camDistScale = THREE.MathUtils.lerp(1.14, 0.92, e1);
            es.controller.camPitch = THREE.MathUtils.lerp(-0.04, 0.06, e1);
            if (th) {
              // Gentle welcoming rise & polite greeting bow
              th.mesh.position.y = th.baseY + Math.sin(p1 * Math.PI) * 0.14;
              th.mesh.rotation.x = Math.sin(Math.min(1, es.timer / 2.0) * Math.PI) * 0.16;
            }
            if (es.stageSpoken === 0 && es.timer >= 0.35) {
              es.stageSpoken = 1;
              const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
              if (toastEl) {
                toastEl.textContent = `✨【${es.theme.thLabel}】“${es.theme.stage1Line}”`;
                toastEl.classList.add('show');
                clearTimeout(window.__qsToastTimer);
                window.__qsToastTimer = setTimeout(() => toastEl.classList.remove('show'), 4800);
              }
              if (!soundEngine || soundEngine.enabled) {
                playNeuralVoice(soundEngine, `${es.theme.thPrefix}_0`, es.theme.stage1Line, { reverb: true, volume: 1.0 });
              }
            }
          } else if (es.timer < 8.2) {
            // Stage 2 (4.2s .. 8.2s): Intimate slow push-in focus + thematic light breathing + Stage 2 Neural AI relaxation guidance!
            const p2 = (es.timer - 4.2) / 4.0;
            const e2 = p2 * p2 * (3 - 2 * p2);
            es.controller.camYawOffset = THREE.MathUtils.lerp(0.16, -0.06, e2);
            es.controller.camDistScale = THREE.MathUtils.lerp(0.92, 0.72, e2);
            es.controller.camPitch = THREE.MathUtils.lerp(0.06, 0.12, e2);
            const breathe = 0.85 + Math.sin(elapsed * 2.2) * 0.15;
            for (const dl of b1DimLights) dl.light.intensity = dl.baseIntensity * breathe;
            if (th) th.mesh.rotation.x = 0;

            if (es.stageSpoken === 1 && es.timer >= 4.55) {
              es.stageSpoken = 2;
              const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
              if (toastEl) {
                toastEl.textContent = `🕯️【${es.theme.thLabel}】“${es.theme.stage2Line}”`;
                toastEl.classList.add('show');
                clearTimeout(window.__qsToastTimer);
                window.__qsToastTimer = setTimeout(() => toastEl.classList.remove('show'), 4600);
              }
              if (!soundEngine || soundEngine.enabled) {
                playNeuralVoice(soundEngine, `${es.theme.thPrefix}_1`, es.theme.stage2Line, { reverb: true, volume: 1.0 });
              }
            }
          } else {
            // Stage 3 (8.2s .. 9.8s): Serene settle before lights-out dimming transition!
            const p3 = Math.min(1, (es.timer - 8.2) / 1.6);
            es.controller.camYawOffset = THREE.MathUtils.lerp(-0.06, 0, p3);
            es.controller.camDistScale = THREE.MathUtils.lerp(0.72, 0.84, p3);
            if (p3 >= 1) {
              es.phase = 'dimming';
              es.timer = 0;
            }
          }
        } else if (es.phase === 'dimming') {
          es.timer += dt;
          const t = Math.min(1, es.timer / 2.8);
          // Gradually dim all B1 suite lights & bedside lamps to total darkness with subtle thematic pulse!
          const pulse = es.pkgName === '极乐深渊' ? 0.85 + Math.sin(es.timer * 5.0) * 0.15 : 1.0;
          const lightFactor = Math.max(0, (1 - t * 1.15) * pulse);
          for (const dl of b1DimLights) dl.light.intensity = dl.baseIntensity * lightFactor;
          for (const lm of b1LampMats) lm.emissiveIntensity = 1.15 * lightFactor;
          es.onFadeUpdate?.(t, t > 0.3 ? es.theme.dimCaption : '');
          if (t >= 1) {
            es.phase = 'hold';
            es.timer = 0;
          }
        } else if (es.phase === 'hold') {
          es.timer += dt;
          es.onFadeUpdate?.(1, es.theme.holdCaption);
          if (es.timer >= 1.65) {
            // Respawn player cleanly back in the 1F Grand Lobby & restore B1 warm ambient lights!
            for (const dl of b1DimLights) {
              dl.light.intensity = dl.baseIntensity;
              dl.light.color.setHex(dl.baseColor);
            }
            for (const lm of b1LampMats) lm.emissiveIntensity = 1.15;
            b1Attendant.group.position.set(b1AttendantHome.x, yB1, b1AttendantHome.z);
            if (es.therapist) es.therapist.mesh.rotation.x = 0;
            es.controller.camDistScale = 1.0;
            es.controller.camYawOffset = 0;
            es.controller.camPitch = 0.2;
            es.controller.teleport(cx + 30.0, GROUND_Y, cz, Math.PI * 0.5, 'walk');
            es.phase = 'fadein';
            es.timer = 0;
          }
        } else if (es.phase === 'fadein') {
          es.timer += dt;
          const t = Math.max(0, 1 - es.timer / 1.1);
          es.onFadeUpdate?.(t, '');
          if (t <= 0) {
            const done = es.onComplete;
            const finishMsg = es.theme.finishToast;
            b1Escort = null;
            done?.(finishMsg);
          }
        }
      }

      // Smooth 4-Floor Elevator Motion & Automatic Sliding Doors!
      const dyElev = elevTargetY - QUSHUI_ELEVATOR.currentY;
      const isMoving = Math.abs(dyElev) > 0.04;
      if (isMoving) {
        const step = Math.sign(dyElev) * Math.min(Math.abs(dyElev), dt * 10.8);
        QUSHUI_ELEVATOR.currentY += step;
      } else {
        QUSHUI_ELEVATOR.currentY = elevTargetY;
      }
      elevatorCab.position.y = QUSHUI_ELEVATOR.currentY;

      // Doors close cleanly during vertical ride and slide wide open on arrival!
      const targetDoor = isMoving ? 0 : 1;
      elevDoorOpen = THREE.MathUtils.lerp(elevDoorOpen, targetDoor, Math.min(1, dt * 6.5));
      const slide = elevDoorOpen * (elHW - 0.18);
      cabDoorL.position.x = -elHW * 0.5 - slide;
      cabDoorR.position.x = elHW * 0.5 + slide;
      cabDoorL.visible = elevDoorOpen < 0.96;
      cabDoorR.visible = elevDoorOpen < 0.96;

      // Automatic Sensing Sliding Glass Entrance Doors at East Main Entrance (lx = +40, lz = 0)!
      const distEntrance = playerPos
        ? Math.hypot(playerPos.x - (cx + halfW), playerPos.z - cz)
        : 999;
      const targetAutoDoor = distEntrance < 7.8 && (!playerPos || playerPos.y < GROUND_Y + 4.5) ? 1 : 0;
      autoDoorOpen = THREE.MathUtils.lerp(autoDoorOpen, targetAutoDoor, Math.min(1, dt * 6.5));
      autoDoorL.position.z = -1.25 - autoDoorOpen * 2.15;
      autoDoorR.position.z = 1.25 + autoDoorOpen * 2.15;

      const inEnclosedSpaZone =
        Boolean(playerPos) &&
        playerPos.y - GROUND_Y >= -1.5 &&
        playerPos.y - GROUND_Y <= floor1H + 0.5 &&
        playerPos.x - cx >= -halfW - 0.5 &&
        playerPos.x - cx <= 20.5 &&
        playerPos.z - cz >= -25.0 &&
        playerPos.z - cz <= halfD + 0.5;
      warmGlowMat.emissiveIntensity = inEnclosedSpaZone
        ? 1.2
        : THREE.MathUtils.lerp(0.65, 1.65, nightFactor);

      // Animate rooftop bonfire flames
      for (const fl of fireFlames) {
        const flick = 0.82 + Math.sin(elapsed * 9.5 + fl.phase) * 0.25;
        fl.mesh.scale.set(1.0, flick, 1.0);
        fl.mesh.position.y = fl.baseY + Math.sin(elapsed * 7.2 + fl.phase) * 0.08;
      }

      if (!showInterior) return;

      // Animate hot-spring steam & pool glow
      for (const sw of steamWisps) {
        const cyc = (elapsed * 0.42 + sw.phase) % 2.4;
        sw.mesh.position.y = sw.baseY + cyc * 1.15;
        sw.mesh.position.x = sw.bx + Math.sin(elapsed * 1.4 + sw.phase) * 0.28;
        sw.mesh.scale.setScalar(0.65 + (cyc / 2.4) * 0.9);
      }
      for (const pm of poolMaterials) {
        pm.mat.emissiveIntensity = 0.58 + Math.sin(elapsed * 2.1 + pm.phase) * 0.12;
      }

      // Animate Artistic Ceiling Waterfalls (cascading downward water ribbons + concentric expanding ripples!)
      for (const wf of ceilingWaterfalls) {
        wf.coreTex.offset.y += dt * 2.35;
        wf.veilTex.offset.y += dt * 1.55;
        const pulse = 1.0 + Math.sin(elapsed * 7.5 + wf.phase) * 0.14;
        wf.splash.scale.set(1.25 * pulse, 0.45 * (0.9 + Math.cos(elapsed * 8.2) * 0.15), 1.25 * pulse);
        for (const r of wf.ripples) {
          const t = (elapsed * 0.48 + r.phase) % 1;
          const sScale = 0.55 + t * 4.4;
          r.mesh.scale.set(sScale, sScale, 1);
          r.mat.opacity = (1 - t) * (1 - t) * 0.72;
        }
      }

      // Animate bathhouse scrub masters (搓澡师傅) rhythmically scrubbing!
      for (const sm of scrubMasters) {
        const rub = Math.sin(elapsed * 5.8 + sm.phase);
        sm.master.rightArmPivot.rotation.x = rub * 0.32;
        sm.master.rightArmPivot.rotation.z = Math.cos(elapsed * 5.8 + sm.phase) * 0.18;
        sm.master.leftArmPivot.rotation.x = -rub * 0.16;
      }

      // Gently sway fabric noren curtains (布艺门帘) & relaxed pool soakers!
      for (const np of norenPanels) {
        np.pivot.rotation.z = Math.sin(elapsed * 1.65 + np.phase) * 0.045;
      }
      for (const ps of poolSoakers) {
        ps.group.position.y = ps.baseY + Math.sin(elapsed * 1.8 + ps.phase) * 0.025;
      }

      // Animate hinged sauna doors (swing open when player approaches, close smoothly behind!)
      const pLxNow = playerPos ? playerPos.x - cx : 9999;
      const pLyNow = playerPos ? playerPos.y - GROUND_Y : 9999;
      const pLzNow = playerPos ? playerPos.z - cz : 9999;
      for (const sd of saunaDoors) {
        const dDoor = Math.hypot(pLxNow - sd.doorX, pLzNow - sd.doorZ);
        const targetAng = dDoor < 3.6 && pLyNow < 4.2 ? -Math.PI * 0.52 : 0;
        sd.angle = THREE.MathUtils.lerp(sd.angle, targetAng, Math.min(1, dt * 6.0));
        sd.pivot.rotation.y = sd.angle;
      }

      // Interactive Dry Sauna Guests: stand up & follow player inside the sauna, NEVER follow outside!
      for (const room of saunaRoomsLive) {
        const playerInSauna =
          pLyNow >= -0.8 &&
          pLyNow < 4.0 &&
          pLxNow >= room.minX &&
          pLxNow <= room.maxX &&
          pLzNow >= room.minZ &&
          pLzNow <= room.maxZ;

        for (const sg of room.guests) {
          const gObj = sg.bather.group;
          if (playerInSauna) {
            if (!sg.standing) {
              sg.standing = true;
              sg.bather.seatGroup.visible = false;
              sg.bather.standGroup.visible = true;
            }
            // Target a point near the player, strictly clamped inside the sauna floor!
            const goalX = THREE.MathUtils.clamp(
              pLxNow + Math.cos(sg.offAng) * 1.45,
              room.walkMinX,
              room.walkMaxX
            );
            const goalZ = THREE.MathUtils.clamp(
              pLzNow + Math.sin(sg.offAng) * 1.45,
              room.walkMinZ,
              room.walkMaxZ
            );
            const dx = goalX - gObj.position.x;
            const dz = goalZ - gObj.position.z;
            const dist = Math.hypot(dx, dz);
            gObj.position.y = THREE.MathUtils.lerp(gObj.position.y, room.floorY, Math.min(1, dt * 10));
            if (dist > 0.22) {
              const step = Math.min(dist, dt * 2.45);
              gObj.position.x = THREE.MathUtils.clamp(gObj.position.x + (dx / dist) * step, room.walkMinX, room.walkMaxX);
              gObj.position.z = THREE.MathUtils.clamp(gObj.position.z + (dz / dist) * step, room.walkMinZ, room.walkMaxZ);
              gObj.rotation.y = Math.atan2(dx, dz);
              const stride = Math.sin(elapsed * 7.2 + sg.phase) * 0.45;
              sg.bather.leftLeg.rotation.x = stride;
              sg.bather.rightLeg.rotation.x = -stride;
              sg.bather.leftArm.rotation.x = -stride * 0.6;
              sg.bather.rightArm.rotation.x = stride * 0.6;
            } else {
              // Face the player attentively once right beside them!
              gObj.rotation.y = Math.atan2(pLxNow - gObj.position.x, pLzNow - gObj.position.z);
              sg.bather.leftLeg.rotation.x = 0;
              sg.bather.rightLeg.rotation.x = 0;
              sg.bather.leftArm.rotation.x = 0;
              sg.bather.rightArm.rotation.x = 0;
            }
          } else if (sg.standing) {
            // Player left the sauna -> walk back to cedar bench and sit back down!
            const dx = sg.seatX - gObj.position.x;
            const dz = sg.seatZ - gObj.position.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.25) {
              const step = Math.min(dist, dt * 2.2);
              gObj.position.x += (dx / dist) * step;
              gObj.position.z += (dz / dist) * step;
              gObj.position.y = THREE.MathUtils.lerp(gObj.position.y, room.floorY, Math.min(1, dt * 8));
              gObj.rotation.y = Math.atan2(dx, dz);
              const stride = Math.sin(elapsed * 6.5 + sg.phase) * 0.42;
              sg.bather.leftLeg.rotation.x = stride;
              sg.bather.rightLeg.rotation.x = -stride;
            } else {
              sg.standing = false;
              gObj.position.set(sg.seatX, sg.seatY, sg.seatZ);
              gObj.rotation.y = Math.PI * 0.5;
              sg.bather.seatGroup.visible = true;
              sg.bather.standGroup.visible = false;
            }
          }
        }
      }

      // Animate towel-wrapped guests changing clothes at their two-tier lockers!
      for (const cg of changingGuests) {
        const mv = Math.sin(elapsed * 2.8 + cg.phase);
        cg.guest.rightArm.rotation.x = -0.95 + mv * 0.38;
        cg.guest.leftArm.rotation.x = -0.55 - mv * 0.25;
      }

      // Animate patrolling spa attendants / service staff walking smoothly FORWARD through aisles!
      for (const ws of walkingStaff) {
        ws.t = (ws.t + dt * ws.speed) % 1;
        const p = Math.abs(ws.t * 2 - 1);
        const curZ = THREE.MathUtils.lerp(ws.zA, ws.zB, p);
        // Exact derivative of lerp(zA, zB, |2t - 1|): p decreases on t in [0, 0.5), increases on [0.5, 1)
        const moveDir = (ws.zB >= ws.zA ? 1 : -1) * (ws.t < 0.5 ? -1 : 1);
        ws.staff.group.position.z = curZ;
        ws.staff.group.rotation.y = moveDir > 0 ? 0 : Math.PI;
        const stride = Math.sin(elapsed * 6.2 + ws.phase) * 0.42;
        ws.staff.leftLeg.rotation.x = stride;
        ws.staff.rightLeg.rotation.x = -stride;
      }

      // 1F Lobby Welcome Attendant: walks forward to greet player immediately upon entering the Lobby!
      if (lobbyGreeter) {
        const gObj = lobbyGreeter.group;
        let moving = false;
        if (playerPos) {
          const pLx = playerPos.x - cx;
          const pLy = playerPos.y - GROUND_Y;
          const pLz = playerPos.z - cz;
          const inLobby = pLy > -1.0 && pLy < 3.2 && pLx > 21.5 && pLx < 39.6 && Math.abs(pLz) < 16.5;

          if (inLobby) {
            const dxP = pLx - gObj.position.x;
            const dzP = pLz - gObj.position.z;
            const distP = Math.hypot(dxP, dzP);
            if (!lobbyGreeterState.greeted) {
              // Walk politely toward 2.1m in front of the player (clamped to open East lobby floor!)
              const goalX = THREE.MathUtils.clamp(pLx - (dxP / Math.max(distP, 0.01)) * 2.1, 29.6, 38.0);
              const goalZ = THREE.MathUtils.clamp(pLz - (dzP / Math.max(distP, 0.01)) * 2.1, -11.5, 11.5);
              const gx = goalX - gObj.position.x;
              const gz = goalZ - gObj.position.z;
              const gDist = Math.hypot(gx, gz);
              if (gDist > 0.35 && distP > 2.4) {
                const step = Math.min(gDist, dt * 2.5);
                gObj.position.x += (gx / gDist) * step;
                gObj.position.z += (gz / gDist) * step;
                gObj.rotation.y = Math.atan2(gx, gz);
                moving = true;
              } else {
                gObj.rotation.y = Math.atan2(dxP, dzP);
                lobbyGreeterState.greeted = true;
                lobbyGreeterState.bowTimer = 1.4;
                lastSpeakTime = elapsed;
                lastRoleSpoken = 'concierge';
                speakRoleLine(lobbyGreeterState.speaker);
              }
            } else {
              // Face the player warmly while they remain in the 1F lobby
              gObj.rotation.y = Math.atan2(dxP, dzP);
            }
          } else {
            // Player left the 1F lobby -> reset and walk smoothly back to welcome post!
            lobbyGreeterState.greeted = false;
            const hx = lobbyGreeterState.homeX - gObj.position.x;
            const hz = lobbyGreeterState.homeZ - gObj.position.z;
            const hDist = Math.hypot(hx, hz);
            if (hDist > 0.25) {
              const step = Math.min(hDist, dt * 2.0);
              gObj.position.x += (hx / hDist) * step;
              gObj.position.z += (hz / hDist) * step;
              gObj.rotation.y = Math.atan2(hx, hz);
              moving = true;
            } else {
              gObj.rotation.y = lobbyGreeterState.homeYaw;
            }
          }
        }
        if (moving) {
          const stride = Math.sin(elapsed * 7.2) * 0.42;
          lobbyGreeter.leftLeg.rotation.x = stride;
          lobbyGreeter.rightLeg.rotation.x = -stride;
        } else {
          lobbyGreeter.leftLeg.rotation.x *= 0.85;
          lobbyGreeter.rightLeg.rotation.x *= 0.85;
        }
        if (lobbyGreeterState.bowTimer > 0) {
          lobbyGreeterState.bowTimer = Math.max(0, lobbyGreeterState.bowTimer - dt);
          gObj.rotation.x = Math.sin((lobbyGreeterState.bowTimer / 1.4) * Math.PI) * 0.16;
        } else {
          gObj.rotation.x = 0;
        }
      }

      // Bathhouse Beverage & Fresh Fruit Hydration Bar proximity refreshment!
      if (playerPos && elapsed - lastHydrationTime > 16.0) {
        const pLx = playerPos.x - cx;
        const pLy = playerPos.y - GROUND_Y;
        const pLz = playerPos.z - cz;
        if (pLy > -1.0 && pLy < 3.2) {
          for (const hb of hydrationBars) {
            if (Math.hypot(pLx - hb.x, pLz - hb.z) < 3.2) {
              lastHydrationTime = elapsed;
              const toastEl = typeof document !== 'undefined' ? document.getElementById('toast') : null;
              if (toastEl) {
                toastEl.textContent = '🥥【沐浴补水吧】已为您奉上冰镇依云、椰青与鲜切晴王水果，泡汤随时补充水分！';
                toastEl.classList.add('show');
                clearTimeout(window.__qsToastTimer);
                window.__qsToastTimer = setTimeout(() => toastEl.classList.remove('show'), 4500);
              }
              break;
            }
          }
        }
      }

      // Animate 2F Smart Food-Delivery Robots gliding smoothly along elliptical dining corridors!
      for (const rb of deliveryRobots) {
        const a = elapsed * rb.speed + rb.phase;
        const nx = rb.cxR + Math.cos(a) * rb.rx;
        const nz = rb.czR + Math.sin(a) * rb.rz;
        const dx = -Math.sin(a) * rb.rx * rb.speed;
        const dz = Math.cos(a) * rb.rz * rb.speed;
        rb.mesh.position.x = nx;
        rb.mesh.position.z = nz;
        rb.mesh.rotation.y = Math.atan2(dx, dz);
      }

      // Proximity Role-Based Chinese Voice Dialogue & Subtitles when walking near Qu Shui Lan Ting NPCs!
      if (playerPos && elapsed - lastSpeakTime > 6.2) {
        let bestSpeaker = null;
        let bestDist = 5.8;
        const pLx = playerPos.x - cx;
        const pLy = playerPos.y - GROUND_Y;
        const pLz = playerPos.z - cz;
        for (let i = 0; i < dialogSpeakers.length; i++) {
          const sp = dialogSpeakers[i];
          const sx = sp.obj ? sp.obj.position.x : sp.x;
          const sy = sp.obj ? sp.obj.position.y : sp.y;
          const sz = sp.obj ? sp.obj.position.z : sp.z;
          if (Math.abs(pLy - sy) > 2.6) continue;
          const d = Math.hypot(pLx - sx, pLz - sz);
          if (d < bestDist && (sp.role !== lastRoleSpoken || elapsed - lastSpeakTime > 12.0)) {
            bestDist = d;
            bestSpeaker = sp;
          }
        }
        if (bestSpeaker) {
          lastSpeakTime = elapsed;
          lastRoleSpoken = bestSpeaker.role;
          speakRoleLine(bestSpeaker);
        }
      }
    }
  };
}
