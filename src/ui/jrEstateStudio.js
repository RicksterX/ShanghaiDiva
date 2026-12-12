import * as THREE from 'three';
import { GROUND_Y, JR_RESIDENCE, JR_ESTATE_GROUNDS } from '../world/config.js';

const FLOOR_PLANS = [
  {
    id: 'SITE',
    title: 'Master Site Plan · 庄园总平面图 (10,000 m²)',
    svg: `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
      <rect width="640" height="360" fill="#0d0f14"/>
      <rect x="24" y="20" width="592" height="320" rx="14" fill="#13251a" stroke="#e6c57a" stroke-width="1.5"/>
      <rect x="210" y="34" width="220" height="72" rx="30" fill="#1e2028" stroke="#e6c57a" stroke-width="2"/>
      <text x="320" y="66" fill="#f6efe2" font-size="13" text-anchor="middle" font-family="Georgia">J&amp;R MAIN MANSION (2,200 m²)</text>
      <text x="320" y="84" fill="#e6c57a" font-size="10" text-anchor="middle">B1 – 5F + ROOFTOP UFO CANOPY</text>
      <rect x="235" y="114" width="170" height="24" rx="6" fill="#184960" stroke="#9be8ff"/>
      <text x="320" y="130" fill="#e6f7ff" font-size="10" text-anchor="middle">THE POOL CLUB · 无边镜面泳池</text>
      <circle cx="320" cy="186" r="32" fill="#1c3b28" stroke="#e6c57a" stroke-width="1.5"/>
      <circle cx="320" cy="186" r="14" fill="#1c5d78" stroke="#c8f2ff"/>
      <text x="320" y="232" fill="#f6efe2" font-size="10" text-anchor="middle">THE GRAND GARDEN · 意式喷泉花园</text>
      <rect x="44" y="128" width="128" height="68" rx="12" fill="#182a2e" stroke="#a6e2f5"/>
      <text x="108" y="166" fill="#e6f7ff" font-size="11" text-anchor="middle">THE GLASSHOUSE</text>
      <rect x="44" y="218" width="136" height="104" rx="12" fill="#152d1d" stroke="#7fb883"/>
      <text x="112" y="268" fill="#d9f2dc" font-size="11" text-anchor="middle">SECRET GARDEN</text>
      <text x="112" y="284" fill="#e6c57a" font-size="9" text-anchor="middle">迷宫 · 镜面亭 · 约会亭</text>
      <rect x="205" y="248" width="230" height="76" rx="12" fill="#1b3d24" stroke="#e6c57a"/>
      <text x="320" y="282" fill="#fff5dc" font-size="11" text-anchor="middle">FESTIVAL LAWN &amp; CINEMA</text>
      <text x="320" y="298" fill="#e6c57a" font-size="9" text-anchor="middle">派对草坪 · 星空影院 · 圣诞花园</text>
      <rect x="464" y="128" width="134" height="72" rx="12" fill="#213825" stroke="#e6c57a"/>
      <text x="531" y="162" fill="#fff5dc" font-size="11" text-anchor="middle">GEMINI'S KINGDOM</text>
      <text x="531" y="178" fill="#e6c57a" font-size="9" text-anchor="middle">宠物乐园 &amp; 狗狗豪宅</text>
      <rect x="464" y="220" width="134" height="102" rx="8" fill="#2b2420" stroke="#e6c57a"/>
      <text x="531" y="268" fill="#fff5dc" font-size="11" text-anchor="middle">THE GUEST MANOR</text>
      <text x="531" y="284" fill="#e6c57a" font-size="9" text-anchor="middle">现代意式庄园副楼</text>
    </svg>`
  },
  {
    id: 'SECTION',
    title: 'Architectural Cross-Section · 建筑垂直剖面图 (B1–ROOF)',
    svg: `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
      <rect width="640" height="360" fill="#0d0f14"/>
      <ellipse cx="320" cy="46" rx="150" ry="14" fill="#2e1947" stroke="#e6c57a" stroke-width="2"/>
      <text x="320" y="50" fill="#ffe5a3" font-size="10" text-anchor="middle">ROOFTOP · ABOVE THE CLOUDS (UFO CANOPY + J&amp;R CREST)</text>
      <rect x="170" y="68" width="300" height="36" rx="10" fill="#1d1a24" stroke="#e6c57a"/>
      <text x="320" y="90" fill="#f6efe2" font-size="11" text-anchor="middle">5F THE PENTHOUSE · Jacky &amp; Ricky 主人套房 &amp; 香槟吧</text>
      <rect x="145" y="110" width="350" height="36" rx="10" fill="#1a1d24" stroke="#d8be82"/>
      <text x="320" y="132" fill="#f6efe2" font-size="11" text-anchor="middle">4F THE PRIVATE RETREAT · Jungle / Midnight / Riviera 三大套房</text>
      <rect x="120" y="152" width="400" height="46" rx="12" fill="#163522" stroke="#7fd696" stroke-width="1.6"/>
      <text x="320" y="179" fill="#d9ffe4" font-size="12" text-anchor="middle">3F THE LOST FOREST · 室内热带雨林 · 生态瀑布 · 悬空栈道</text>
      <rect x="120" y="204" width="145" height="36" rx="8" fill="#241c20" stroke="#d8be82"/>
      <text x="192" y="226" fill="#f6efe2" font-size="10" text-anchor="middle">2F 影院/台球/黑胶</text>
      <rect x="375" y="204" width="145" height="36" rx="8" fill="#241c20" stroke="#d8be82"/>
      <text x="447" y="226" fill="#f6efe2" font-size="10" text-anchor="middle">2F 16人宴会厅/酒窖</text>
      <rect x="108" y="246" width="424" height="40" rx="12" fill="#24201c" stroke="#e6c57a"/>
      <text x="320" y="270" fill="#fff5dc" font-size="11" text-anchor="middle">1F THE GRAND ARRIVAL · 迎宾大厅 · 旋转楼梯 · SPA桑拿 · Gemini休息室</text>
      <rect x="120" y="294" width="400" height="48" rx="6" fill="#1a0d16" stroke="#ff2e63" stroke-width="1.5"/>
      <text x="320" y="322" fill="#ff9eb5" font-size="12" text-anchor="middle">B1 THE UNDERGROUND · 柏林地下夜店 · 旋转书架 Speakeasy · 暗室</text>
    </svg>`
  },
  {
    id: 'EXPLODED',
    title: 'Exploded Axonometric · 7层建筑爆炸分层图',
    svg: `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg">
      <rect width="640" height="360" fill="#0d0f14"/>
      <g stroke="#e6c57a" stroke-width="1.4" font-family="Georgia" font-size="11">
        <polygon points="210,36 430,36 460,54 180,54" fill="#2b1742"/><text x="480" y="49" fill="#ffe5a3" stroke="none">ROOF · DJ露台 &amp; J&amp;R徽标</text>
        <polygon points="195,78 445,78 475,98 165,98" fill="#252028"/><text x="485" y="92" fill="#f6efe2" stroke="none">5F · THE PENTHOUSE</text>
        <polygon points="180,122 460,122 490,144 150,144" fill="#20232b"/><text x="498" y="137" fill="#f6efe2" stroke="none">4F · 3大主题套房</text>
        <polygon points="165,168 475,168 505,192 135,192" fill="#163a23"/><text x="512" y="184" fill="#9cf5b5" stroke="none">3F · THE LOST FOREST</text>
        <polygon points="165,214 475,214 505,238 135,238" fill="#2b1c22"/><text x="512" y="230" fill="#f6efe2" stroke="none">2F · THE SOCIAL CLUB</text>
        <polygon points="150,260 490,260 520,284 120,284" fill="#29241e"/><text x="526" y="276" fill="#fff5dc" stroke="none">1F · THE GRAND ARRIVAL</text>
        <polygon points="165,306 475,306 505,330 135,330" fill="#1e0d17" stroke="#ff2e63"/><text x="512" y="322" fill="#ff8aa6" stroke="none">B1 · THE UNDERGROUND</text>
      </g>
    </svg>`
  }
];

const TELEPORTS = [
  { label: '🚁 庄园鸟瞰全景', pos: [JR_RESIDENCE.cx - 48, GROUND_Y + 46, JR_RESIDENCE.cz - 52], yaw: -0.78, mode: 'heli' },
  { label: '🌊 Pool Club 泳池', pos: [JR_RESIDENCE.cx, GROUND_Y + 0.4, JR_RESIDENCE.cz - 16], yaw: Math.PI, mode: 'walk' },
  { label: '🪩 B1 柏林地下夜店', pos: [JR_RESIDENCE.cx, GROUND_Y - 5.2, JR_RESIDENCE.cz + 1], yaw: 0, mode: 'walk' },
  { label: '✨ 1F 迎宾大厅', pos: [JR_RESIDENCE.cx, GROUND_Y + 1.15, JR_RESIDENCE.cz - 4], yaw: Math.PI, mode: 'walk' },
  { label: '🍷 2F 社交俱乐部', pos: [JR_RESIDENCE.cx - 10, GROUND_Y + 6.05, JR_RESIDENCE.cz], yaw: Math.PI * 0.5, mode: 'walk' },
  { label: '🌿 3F 室内森林', pos: [JR_RESIDENCE.cx, GROUND_Y + 10.95, JR_RESIDENCE.cz - 1.5], yaw: Math.PI, mode: 'walk' },
  { label: '🛏️ 4F 主题客卧层', pos: [JR_RESIDENCE.cx, GROUND_Y + 15.85, JR_RESIDENCE.cz - 3.5], yaw: Math.PI, mode: 'walk' },
  { label: '🥂 5F 顶层主人套房', pos: [JR_RESIDENCE.cx - 1.5, GROUND_Y + 20.75, JR_RESIDENCE.cz - 2], yaw: Math.PI, mode: 'walk' },
  { label: '🎧 ROOF 屋顶DJ露台', pos: [JR_RESIDENCE.cx - 2.4, GROUND_Y + 25.65, JR_RESIDENCE.cz - 1], yaw: 0, mode: 'walk' },
  { label: '⛲ 意式喷泉花园', pos: [JR_ESTATE_GROUNDS.cx, GROUND_Y + 0.2, JR_ESTATE_GROUNDS.cz - 30], yaw: Math.PI, mode: 'walk' },
  { label: '🌺 玻璃植物温室', pos: [JR_ESTATE_GROUNDS.cx - 34, GROUND_Y + 0.2, JR_ESTATE_GROUNDS.cz - 22], yaw: -Math.PI * 0.5, mode: 'walk' },
  { label: '🐾 Gemini 宠物乐园', pos: [JR_ESTATE_GROUNDS.cx + 36, GROUND_Y + 0.2, JR_ESTATE_GROUNDS.cz - 22], yaw: Math.PI * 0.5, mode: 'walk' },
  { label: '🎬 派对草坪 & 影院', pos: [JR_ESTATE_GROUNDS.cx, GROUND_Y + 0.2, JR_ESTATE_GROUNDS.cz + 14], yaw: Math.PI, mode: 'walk' },
  { label: '🏛️ 意式庄园副楼', pos: [JR_ESTATE_GROUNDS.cx + 30, GROUND_Y + 0.2, JR_ESTATE_GROUNDS.cz + 26], yaw: Math.PI * 0.5, mode: 'walk' }
];

const SCENE_MODES = [
  { id: 'Everyday Life', label: 'Everyday Life · 日常日光', hour: 13.5 },
  { id: 'Golden Hour', label: 'Golden Hour · 黄金日落', hour: 17.6 },
  { id: 'Berlin Night', label: 'Berlin Night · 柏林夜店', hour: 23.0 },
  { id: 'Garden Gala', label: 'Garden Gala · 庄园晚宴', hour: 20.5 },
  { id: 'Christmas at J&R', label: 'Christmas at J&R · 圣诞花园', hour: 21.2 },
  { id: 'Private Retreat', label: 'Private Retreat · 雨林疗愈', hour: 16.0 }
];

export function setupJREstateStudio({ camera, renderer, controller, atmosphere, mansion, grounds }) {
  if (typeof document === 'undefined' || !mansion) return { update() {} };

  const style = document.createElement('style');
  style.textContent = `
    #jr-studio-pill {
      position: fixed; top: 18px; left: 50%; transform: translateX(-50%);
      display: flex; align-items: center; gap: 10px;
      padding: 8px 18px; border-radius: 999px;
      background: rgba(12, 13, 18, 0.84); border: 1px solid rgba(230, 197, 122, 0.65);
      color: #f6efe2; font: 600 13px/1 Georgia, "PingFang SC", serif;
      letter-spacing: 0.08em; cursor: pointer; z-index: 32;
      backdrop-filter: blur(12px); box-shadow: 0 8px 28px rgba(0,0,0,0.45);
      transition: all 0.22s ease;
    }
    #jr-studio-pill:hover { background: rgba(92, 22, 36, 0.9); border-color: #ffe5a3; }
    #jr-studio-panel {
      position: fixed; top: 64px; right: 18px; width: 320px; max-height: calc(100vh - 96px);
      overflow-y: auto; padding: 18px 16px; border-radius: 16px;
      background: linear-gradient(165deg, rgba(12,13,18,0.92), rgba(20,24,22,0.92));
      border: 1px solid rgba(230,197,122,0.52); color: #f6efe2;
      font-family: "Helvetica Neue", "PingFang SC", sans-serif; z-index: 33;
      backdrop-filter: blur(16px); box-shadow: 0 18px 48px rgba(0,0,0,0.55);
      display: none;
    }
    #jr-studio-panel.open { display: block; }
    .jr-hdr { border-bottom: 1px solid rgba(230,197,122,0.28); padding-bottom: 10px; margin-bottom: 12px; }
    .jr-title { font: 700 18px/1.2 Georgia, serif; color: #ffe5a3; letter-spacing: 0.12em; }
    .jr-sub { font: italic 12px/1.4 Georgia, serif; color: #c8bca6; margin-top: 2px; }
    .jr-sec { margin-bottom: 13px; }
    .jr-sec-t { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: #e6c57a; margin-bottom: 6px; font-weight: 700; }
    .jr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; }
    .jr-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
    .jr-btn {
      background: rgba(255,255,255,0.05); border: 1px solid rgba(230,197,122,0.26);
      color: #f6efe2; border-radius: 8px; padding: 6px 7px; font-size: 11px;
      cursor: pointer; transition: all 0.16s ease; text-align: center;
    }
    .jr-btn:hover { background: rgba(230,197,122,0.18); border-color: #e6c57a; }
    .jr-btn.active { background: rgba(92,22,36,0.88); border-color: #ffe5a3; color: #ffe5a3; font-weight: 600; }
    .jr-slider { width: 100%; accent-color: #e6c57a; cursor: pointer; }
    #jr-room-card {
      position: fixed; bottom: 26px; left: 50%; transform: translateX(-50%);
      max-width: 440px; padding: 14px 20px; border-radius: 14px;
      background: rgba(12,13,18,0.9); border: 1px solid rgba(230,197,122,0.7);
      color: #f6efe2; z-index: 34; display: none; backdrop-filter: blur(12px);
      box-shadow: 0 12px 36px rgba(0,0,0,0.55);
    }
    #jr-blueprint-modal {
      position: fixed; inset: 0; background: rgba(8,9,13,0.86); z-index: 40;
      display: none; align-items: center; justify-content: center; backdrop-filter: blur(10px);
    }
    #jr-blueprint-modal.open { display: flex; }
    .jr-bp-box {
      width: min(740px, 92vw); padding: 20px; border-radius: 16px;
      background: #0f1118; border: 1px solid #e6c57a; color: #f6efe2;
    }
  `;
  document.head.appendChild(style);

  // Floating Minimalist Entry Pill
  const pill = document.createElement('button');
  pill.id = 'jr-studio-pill';
  pill.innerHTML = '<span>🏛️</span><span>J&amp;R PRIVATE ESTATE</span><span style="color:#e6c57a;font-size:11px;">STUDIO ▾</span>';
  document.body.appendChild(pill);

  // Main Luxury Magazine Architectural Drawer
  const panel = document.createElement('div');
  panel.id = 'jr-studio-panel';
  panel.innerHTML = `
    <div class="jr-hdr">
      <div class="jr-title">J&amp;R PRIVATE ESTATE</div>
      <div class="jr-sub">A world of our own · Interactive 3D Architectural Experience</div>
    </div>
    <div class="jr-sec">
      <div class="jr-sec-t">01 · 生活场景模式 (6 Living Modes)</div>
      <div class="jr-grid" id="jr-modes"></div>
    </div>
    <div class="jr-sec">
      <div class="jr-sec-t">02 · 建筑爆炸分层视图 (Exploded View)</div>
      <input type="range" min="0" max="100" value="0" class="jr-slider" id="jr-explode-slider" />
    </div>
    <div class="jr-sec">
      <div class="jr-sec-t">03 · 逐层剖切 &amp; 外墙透视</div>
      <div class="jr-grid-4" id="jr-floors"></div>
      <button class="jr-btn" id="jr-shell-btn" style="width:100%;margin-top:6px;">🪟 隐藏/显示外立面幕墙</button>
    </div>
    <div class="jr-sec">
      <div class="jr-sec-t">04 · 灯光 · 喷泉 · 彩蛋机关</div>
      <div class="jr-grid" id="jr-toggles"></div>
    </div>
    <div class="jr-sec">
      <div class="jr-sec-t">05 · 庄园导览地图 &amp; 快速传送</div>
      <div class="jr-grid" id="jr-teleports"></div>
    </div>
    <button class="jr-btn active" id="jr-find-gemini" style="width:100%;padding:8px;margin-bottom:6px;">🐾 寻找 Gemini（定位狗狗当前楼层）</button>
    <button class="jr-btn active" id="jr-open-bp" style="width:100%;padding:9px;">📐 查看建筑总平面 / 剖面 / 爆炸图纸</button>
    <div style="font-size:10px;color:#b8ad99;margin-top:8px;text-align:center;">💡 点击庄园内任意楼层或花园区域，可查看空间名称、面积与设计介绍</div>
  `;
  document.body.appendChild(panel);

  // Room Click Inspection Card
  const roomCard = document.createElement('div');
  roomCard.id = 'jr-room-card';
  document.body.appendChild(roomCard);

  // Architectural Blueprints Modal
  const bpModal = document.createElement('div');
  bpModal.id = 'jr-blueprint-modal';
  bpModal.innerHTML = `
    <div class="jr-bp-box">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div>
          <div class="jr-title" style="font-size:16px;">J&amp;R PRIVATE ESTATE · ARCHITECTURAL DRAWINGS</div>
          <div class="jr-sub" id="jr-bp-caption"></div>
        </div>
        <button class="jr-btn" id="jr-bp-close">✕ 关闭</button>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:12px;" id="jr-bp-tabs"></div>
      <div id="jr-bp-canvas"></div>
    </div>
  `;
  document.body.appendChild(bpModal);

  pill.addEventListener('click', () => panel.classList.toggle('open'));

  // 1) Populate 6 Living Scene Modes
  const modesWrap = panel.querySelector('#jr-modes');
  const applySceneMode = (modeObj) => {
    mansion.applyMode(modeObj.id);
    if (grounds) grounds.applyMode(modeObj.id);
    if (atmosphere && typeof atmosphere.setTimeOfDay === 'function') {
      atmosphere.setTimeOfDay(modeObj.hour);
    }
    modesWrap.querySelectorAll('.jr-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === modeObj.id));
  };
  SCENE_MODES.forEach((m) => {
    const b = document.createElement('button');
    b.className = 'jr-btn' + (m.id === 'Golden Hour' ? ' active' : '');
    b.dataset.mode = m.id;
    b.textContent = m.label.split(' · ')[0];
    b.title = m.label;
    b.addEventListener('click', () => applySceneMode(m));
    modesWrap.appendChild(b);
  });

  // 2) Exploded View Slider
  const explodeSlider = panel.querySelector('#jr-explode-slider');
  explodeSlider.addEventListener('input', () => {
    mansion.setExplode(Number(explodeSlider.value) / 100);
  });

  // 3) Per-Floor Cutaway Buttons + Shell Toggle
  const floorsWrap = panel.querySelector('#jr-floors');
  [{ idx: -1, id: 'ALL' }, ...JR_RESIDENCE.levels.map((l, idx) => ({ idx, id: l.id }))].forEach((fl) => {
    const b = document.createElement('button');
    b.className = 'jr-btn' + (fl.idx === -1 ? ' active' : '');
    b.textContent = fl.id;
    b.addEventListener('click', () => {
      mansion.setIsolatedFloor(fl.idx);
      floorsWrap.querySelectorAll('.jr-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
    });
    floorsWrap.appendChild(b);
  });
  const shellBtn = panel.querySelector('#jr-shell-btn');
  shellBtn.addEventListener('click', () => {
    const next = !mansion.state.shellHidden;
    mansion.setShellHidden(next);
    shellBtn.classList.toggle('active', next);
  });

  // 4) Interactive Systems & Easter Eggs Toggles
  const togglesWrap = panel.querySelector('#jr-toggles');
  let fountainState = true;
  const toggleDefs = [
    { label: '💡 建筑灯光', fn: () => { mansion.setLightsOn(!mansion.state.lightsOn); return mansion.state.lightsOn; }, init: true },
    { label: '⛲ 中央喷泉', fn: () => { fountainState = !fountainState; grounds?.setFountainOn(fountainState); return fountainState; }, init: true },
    { label: '🔴 B1 激光', fn: () => { mansion.setLasersOn(!mansion.state.lasersOn); return mansion.state.lasersOn; }, init: true },
    { label: '🌧️ 3F 模拟降雨', fn: () => { mansion.setRainOn(!mansion.state.rainOn); return mansion.state.rainOn; }, init: false },
    { label: '🪩 升降迪斯科球', fn: () => mansion.toggleDiscoBall(), init: false },
    { label: '📚 旋转秘密书架', fn: () => mansion.toggleBookcase(), init: false }
  ];
  toggleDefs.forEach((td) => {
    const b = document.createElement('button');
    b.className = 'jr-btn' + (td.init ? ' active' : '');
    b.textContent = td.label;
    b.addEventListener('click', () => {
      const on = td.fn();
      b.classList.toggle('active', Boolean(on));
    });
    togglesWrap.appendChild(b);
  });

  // 5) Quick Teleports
  const tpWrap = panel.querySelector('#jr-teleports');
  TELEPORTS.forEach((tp) => {
    const b = document.createElement('button');
    b.className = 'jr-btn';
    b.textContent = tp.label;
    b.addEventListener('click', () => {
      if (!controller) return;
      if (tp.mode && typeof controller.setMode === 'function') {
        controller.setMode(tp.mode);
      }
      controller.position.set(tp.pos[0], tp.pos[1], tp.pos[2]);
      controller.yaw = tp.yaw;
      controller.vy = 0;
      controller.speed = 0;
    });
    tpWrap.appendChild(b);
  });

  // 6) Blueprints Modal
  const bpTabs = bpModal.querySelector('#jr-bp-tabs');
  const bpCanvas = bpModal.querySelector('#jr-bp-canvas');
  const bpCaption = bpModal.querySelector('#jr-bp-caption');
  const renderBP = (idx) => {
    const item = FLOOR_PLANS[idx];
    bpCaption.textContent = item.title;
    bpCanvas.innerHTML = item.svg;
    bpTabs.querySelectorAll('.jr-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
  };
  FLOOR_PLANS.forEach((p, idx) => {
    const b = document.createElement('button');
    b.className = 'jr-btn';
    b.textContent = p.id;
    b.addEventListener('click', () => renderBP(idx));
    bpTabs.appendChild(b);
  });
  panel.querySelector('#jr-find-gemini').addEventListener('click', () => {
    if (!mansion.getGeminiInfo || !controller) return;
    const g = mansion.getGeminiInfo();
    if (typeof controller.setMode === 'function') controller.setMode('walk');
    controller.position.set(g.worldPos.x, g.worldPos.y, g.worldPos.z + 2.2);
    controller.yaw = 0;
    controller.vy = 0;
    controller.speed = 0;
    const toastEl = document.getElementById('toast');
    if (toastEl) {
      toastEl.textContent = `🐾 找到 Gemini 啦！它正在 ${g.floorId} 闲逛~`;
      toastEl.classList.add('show');
      clearTimeout(window.__geminiToastTimer);
      window.__geminiToastTimer = setTimeout(() => toastEl.classList.remove('show'), 3600);
    }
  });
  panel.querySelector('#jr-open-bp').addEventListener('click', () => {
    renderBP(0);
    bpModal.classList.add('open');
  });
  bpModal.querySelector('#jr-bp-close').addEventListener('click', () => bpModal.classList.remove('open'));

  // 7) Click-to-Inspect Room Raycasting (works whenever clicking on J&R Private Estate!)
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let cardTimer = null;
  renderer.domElement.addEventListener('click', (ev) => {
    if (document.pointerLockElement) return;
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const targets = [...(mansion.interactiveMeshes || []), ...(grounds?.interactiveMeshes || [])];
    const hits = raycaster.intersectObjects(targets, false);
    if (hits.length > 0 && hits[0].object.userData.jrRoom) {
      const info = hits[0].object.userData.jrRoom;
      roomCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;">
          <div style="font:700 15px/1.3 Georgia,'PingFang SC',serif;color:#ffe5a3;">${info.name}</div>
          <div style="font-size:11px;color:#e6c57a;white-space:nowrap;">${info.area}</div>
        </div>
        <div style="font-size:11px;color:#b8ad99;margin:3px 0 6px;">${info.floor}</div>
        <div style="font-size:12px;line-height:1.5;color:#f6efe2;">${info.desc}</div>
      `;
      roomCard.style.display = 'block';
      clearTimeout(cardTimer);
      cardTimer = setTimeout(() => { roomCard.style.display = 'none'; }, 7500);
    }
  });

  return {
    update() {}
  };
}
