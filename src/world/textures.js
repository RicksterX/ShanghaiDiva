import * as THREE from 'three';

// Procedural high-resolution PBR & emissive Canvas textures for realistic Shanghai architecture

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Seeded PRNG for deterministic building window patterns
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSkyscraperTextures(variant = 0) {
  const w = 1024;
  const h = 1024;
  const colorCanvas = makeCanvas(w, h);
  const emissiveCanvas = makeCanvas(w, h);
  const roughCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);

  const cCtx = colorCanvas.getContext('2d');
  const eCtx = emissiveCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  const rand = mulberry32(1001 + variant * 131);

  // 5 realistic Shanghai architectural facade palettes
  // Each 1024x1024 tile represents 24m wide (12 bays) x 36m tall (10 floors)
  const styles = [
    // 0: Pudong Ice-Blue Curtain Wall Glass + Silver Aluminum Mullions
    { spandrel: '#46586e', mullion: '#7d92a8', glassTop: '#2c5378', glassBot: '#162d47', warm: '#ffe3b3', cool: '#b8ecff', accent: '#3be8ff', frameThick: 7, spandrelH: 0.28 },
    // 1: Steel & Smoked Charcoal High-Rise (IFC / Financial style)
    { spandrel: '#3c434f', mullion: '#6e7785', glassTop: '#2b3b4e', glassBot: '#141e2b', warm: '#ffd99c', cool: '#cdeaff', accent: '#62d8ff', frameThick: 8, spandrelH: 0.30 },
    // 2: Puxi Warm Limestone/Granite Commercial Tower with Deep Recessed Windows
    { spandrel: '#8b8378', mullion: '#9e9588', glassTop: '#293542', glassBot: '#17202b', warm: '#ffd591', cool: '#d9ecff', accent: '#f7c56b', frameThick: 14, spandrelH: 0.36 },
    // 3: Sleek Dark Obsidian Mirror-Glass Luxury Tower
    { spandrel: '#242b38', mullion: '#4f5d72', glassTop: '#1d3652', glassBot: '#0f1c2e', warm: '#ffe7b8', cool: '#9ce6ff', accent: '#48c8ff', frameThick: 6, spandrelH: 0.24 },
    // 4: Champagne-Bronze Pudong Corporate Tower
    { spandrel: '#6b5e4c', mullion: '#9c8b70', glassTop: '#363b47', glassBot: '#1c212b', warm: '#ffdb99', cool: '#d6e9ff', accent: '#ffc45c', frameThick: 9, spandrelH: 0.30 }
  ];
  const st = styles[variant % styles.length];

  // Fill structural frame base (raised in bumpMap, semi-rough in roughnessMap)
  cCtx.fillStyle = st.spandrel;
  cCtx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#b0b0b0';
  rCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#e0e0e0'; // Raised concrete/aluminum spandrel slab
  bCtx.fillRect(0, 0, w, h);

  const cols = variant === 2 ? 8 : 12;
  const rows = 10; // 10 authentic floors per 36m tile (~3.6m per floor!)
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    const floorY = r * cellH;
    const isMech = r === 9 && variant !== 2; // 1 mechanical louver floor every 10 stories
    const spandrelPx = Math.floor(cellH * st.spandrelH);
    const winY = floorY + Math.floor(spandrelPx * 0.5);
    const winH = cellH - spandrelPx;

    // Horizontal architectural ledge highlight & shadow on floor slab
    cCtx.fillStyle = 'rgba(255,255,255,0.14)';
    cCtx.fillRect(0, floorY, w, 3);
    cCtx.fillStyle = 'rgba(0,0,0,0.34)';
    cCtx.fillRect(0, floorY + spandrelPx * 0.45, w, 4);

    // Extra bump ridge along spandrel lip
    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(0, floorY, w, 5);

    if (isMech) {
      // Dark louvered mechanical refuge floor (authentic skyscraper detail!)
      cCtx.fillStyle = '#1b212b';
      cCtx.fillRect(0, winY, w, winH);
      bCtx.fillStyle = '#505050';
      bCtx.fillRect(0, winY, w, winH);
      for (let ly = winY; ly < winY + winH; ly += 8) {
        cCtx.fillStyle = 'rgba(255,255,255,0.07)';
        cCtx.fillRect(0, ly, w, 2);
        bCtx.fillStyle = '#969696';
        bCtx.fillRect(0, ly, w, 3);
      }
      continue;
    }

    // Per-floor realistic office occupancy clustering (adjacent bays often belong to same office suite!)
    let suiteLit = rand() < 0.42;
    let suiteWarm = rand() < 0.65;
    let suiteBright = 0.45 + rand() * 0.5;

    for (let c = 0; c < cols; c++) {
      if (rand() < 0.28) {
        suiteLit = rand() < 0.42;
        suiteWarm = rand() < 0.65;
        suiteBright = 0.4 + rand() * 0.55;
      }

      const x = c * cellW + st.frameThick * 0.5;
      const ww = cellW - st.frameThick;

      // Vertical aluminum mullion highlight beside each window
      cCtx.fillStyle = st.mullion;
      cCtx.fillRect(c * cellW, floorY, st.frameThick * 0.5, cellH);

      // Deeply recessed window pane (dark in bumpMap, mirror-glossy in roughnessMap!)
      bCtx.fillStyle = '#1c1c1c';
      bCtx.fillRect(x, winY, ww, winH);
      // Inner window bevel shadow
      bCtx.strokeStyle = '#606060';
      bCtx.lineWidth = 2;
      bCtx.strokeRect(x, winY, ww, winH);

      rCtx.fillStyle = '#161616'; // Mirror-smooth glass catches sky reflections!
      rCtx.fillRect(x, winY, ww, winH);

      // Daytime realistic tinted glass sky-gradient + subtle interior depth
      const gGrad = cCtx.createLinearGradient(x, winY, x, winY + winH);
      gGrad.addColorStop(0, st.glassTop);
      gGrad.addColorStop(0.55, st.glassBot);
      gGrad.addColorStop(1, '#0e1826');
      cCtx.fillStyle = gGrad;
      cCtx.fillRect(x, winY, ww, winH);

      // Subtle architectural interior Venetian blind / ceiling depth shadow
      if (rand() < 0.4) {
        const blindH = winH * (0.2 + rand() * 0.35);
        cCtx.fillStyle = 'rgba(180, 195, 215, 0.14)';
        cCtx.fillRect(x + 2, winY + 2, ww - 4, blindH);
      }

      // Recessed top shadow cast by floor slab overhang onto glass!
      const overhang = cCtx.createLinearGradient(x, winY, x, winY + 14);
      overhang.addColorStop(0, 'rgba(0,0,0,0.55)');
      overhang.addColorStop(1, 'rgba(0,0,0,0)');
      cCtx.fillStyle = overhang;
      cCtx.fillRect(x, winY, ww, 14);

      // Realistic multi-layered night interior illumination (ceiling light + room gradient + desk silhouette!)
      if (suiteLit) {
        const baseCol = suiteWarm ? st.warm : st.cool;
        const roomGrad = eCtx.createLinearGradient(x, winY, x, winY + winH);
        roomGrad.addColorStop(0.0, '#ffffff');
        roomGrad.addColorStop(0.18, baseCol);
        roomGrad.addColorStop(0.72, baseCol);
        roomGrad.addColorStop(1.0, 'rgba(20, 14, 10, 0.35)');

        eCtx.globalAlpha = suiteBright * (0.85 + rand() * 0.15);
        eCtx.fillStyle = roomGrad;
        eCtx.fillRect(x + 2, winY + 2, ww - 4, winH - 4);

        // Ceiling fluorescent strip bar + interior furniture/column silhouette for true 3D room depth!
        eCtx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        eCtx.fillRect(x + 2, winY + winH * 0.72, ww - 4, winH * 0.26);
        if (rand() < 0.45) {
          // Partial drawn blind
          eCtx.fillStyle = 'rgba(0, 0, 0, 0.55)';
          eCtx.fillRect(x + 2, winY + 2, ww - 4, winH * 0.32);
        }
        eCtx.globalAlpha = 1.0;
      }
    }
  }

  return {
    map: toTexture(colorCanvas, 1, 1, true),
    emissiveMap: toTexture(emissiveCanvas, 1, 1, true),
    roughnessMap: toTexture(roughCanvas, 1, 1, false),
    bumpMap: toTexture(bumpCanvas, 1, 1, false)
  };
}

// Neo-classical granite & Art Deco limestone texture for The Bund Heritage Buildings
// Matches the rich warm golden architectural floodlighting & carved classical arches in the reference photos!
export function createBundFacadeTextures() {
  const w = 1024;
  const h = 1024;
  const colorCanvas = makeCanvas(w, h);
  const emissiveCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const cCtx = colorCanvas.getContext('2d');
  const eCtx = emissiveCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rand = mulberry32(404);

  // Warm carved European sandstone/granite base
  cCtx.fillStyle = '#b4a38a';
  cCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#d4d4d4';
  bCtx.fillRect(0, 0, w, h);

  // Ashlar stone masonry horizontal & vertical joints
  cCtx.strokeStyle = 'rgba(65, 52, 38, 0.34)';
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = '#686868';
  bCtx.lineWidth = 2.5;
  for (let y = 0; y < h; y += 24) {
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(w, y);
    cCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(w, y);
    bCtx.stroke();
  }

  // Iconic Bund Warm Golden-Amber Architectural Floodlighting (uplight beams + cornice wash!)
  const upGrad = eCtx.createLinearGradient(0, h, 0, 0);
  upGrad.addColorStop(0.0, '#c87e28'); // Bright warm golden ground uplights
  upGrad.addColorStop(0.28, '#9e621c');
  upGrad.addColorStop(0.65, '#7c4b14');
  upGrad.addColorStop(0.92, '#b37424'); // Bright golden roofline cornice wash!
  upGrad.addColorStop(1.0, '#d69436');
  eCtx.fillStyle = upGrad;
  eCtx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 5; // Grand tall neoclassical stories!
  const cw = w / cols;
  const ch = h / rows;

  for (let r = 0; r < rows; r++) {
    const ry = r * ch;
    const isGround = r === rows - 1;

    // Protruding carved granite cornice & dental molding between every story
    cCtx.fillStyle = '#d2c3aa';
    cCtx.fillRect(0, ry, w, 12);
    cCtx.fillStyle = '#6e5c47';
    cCtx.fillRect(0, ry + 12, w, 7);
    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(0, ry, w, 14);
    eCtx.fillStyle = '#e5a445';
    eCtx.fillRect(0, ry + 2, w, 8);

    for (let c = 0; c < cols; c++) {
      const cx = c * cw;
      const wx = cx + 24;
      const wy = ry + 34;
      const ww = cw - 48;
      const wh = ch - 52;

      // Fluted classical vertical stone pilaster between bays (catches bright golden uplight!)
      cCtx.fillStyle = '#cabaa0';
      cCtx.fillRect(cx - 8, ry + 16, 16, ch - 18);
      bCtx.fillStyle = '#f8f8f8';
      bCtx.fillRect(cx - 8, ry + 16, 16, ch - 18);
      // Vertical golden uplight pillar wash
      const pilGrad = eCtx.createLinearGradient(0, ry + ch, 0, ry);
      pilGrad.addColorStop(0, '#f5ba56');
      pilGrad.addColorStop(1, '#9c621c');
      eCtx.fillStyle = pilGrad;
      eCtx.fillRect(cx - 7, ry + 16, 14, ch - 18);

      // Carved stone triangular pediment / arch lintel over windows (just like Photo #2!)
      if (!isGround) {
        cCtx.fillStyle = '#d6c7ae';
        bCtx.fillStyle = '#ffffff';
        eCtx.fillStyle = '#edb24e';
        cCtx.beginPath();
        cCtx.moveTo(wx - 8, wy - 2);
        cCtx.lineTo(wx + ww * 0.5, wy - 20);
        cCtx.lineTo(wx + ww + 8, wy - 2);
        cCtx.closePath();
        cCtx.fill();
        bCtx.beginPath();
        bCtx.moveTo(wx - 8, wy - 2);
        bCtx.lineTo(wx + ww * 0.5, wy - 20);
        bCtx.lineTo(wx + ww + 8, wy - 2);
        bCtx.closePath();
        bCtx.fill();
        eCtx.beginPath();
        eCtx.moveTo(wx - 6, wy - 2);
        eCtx.lineTo(wx + ww * 0.5, wy - 18);
        eCtx.lineTo(wx + ww + 6, wy - 2);
        eCtx.closePath();
        eCtx.fill();
      }

      // Deeply recessed arched European window
      const archR = ww * 0.5;
      cCtx.fillStyle = '#1b202a';
      bCtx.fillStyle = '#121212';
      cCtx.beginPath();
      cCtx.arc(wx + archR, wy + archR, archR, Math.PI, 0);
      cCtx.lineTo(wx + ww, wy + wh);
      cCtx.lineTo(wx, wy + wh);
      cCtx.closePath();
      cCtx.fill();
      bCtx.beginPath();
      bCtx.arc(wx + archR, wy + archR, archR, Math.PI, 0);
      bCtx.lineTo(wx + ww, wy + wh);
      bCtx.lineTo(wx, wy + wh);
      bCtx.closePath();
      bCtx.fill();

      // Warm ballroom / chandelier interior glow inside arched windows
      if (rand() < 0.72) {
        eCtx.fillStyle = rand() < 0.65 ? '#ffdc96' : '#ffbf5e';
        eCtx.globalAlpha = 0.62 + rand() * 0.35;
      } else {
        eCtx.fillStyle = '#18100a';
        eCtx.globalAlpha = 0.92;
      }
      eCtx.beginPath();
      eCtx.arc(wx + archR, wy + archR, archR - 3, Math.PI, 0);
      eCtx.lineTo(wx + ww - 3, wy + wh - 3);
      eCtx.lineTo(wx + 3, wy + wh - 3);
      eCtx.closePath();
      eCtx.fill();
      eCtx.globalAlpha = 1;

      // Classical mullion crossbars
      cCtx.fillStyle = '#3d3326';
      cCtx.fillRect(wx + ww * 0.5 - 2, wy + 4, 4, wh - 4);
      cCtx.fillRect(wx, wy + wh * 0.45, ww, 4);
      bCtx.fillStyle = '#999999';
      bCtx.fillRect(wx + ww * 0.5 - 2, wy + 4, 4, wh - 4);
      bCtx.fillRect(wx, wy + wh * 0.45, ww, 4);
    }
  }

  return {
    map: toTexture(colorCanvas, 1, 1, true),
    emissiveMap: toTexture(emissiveCanvas, 1, 1, true),
    bumpMap: toTexture(bumpCanvas, 1, 1, false)
  };
}

// Road Asphalt with realistic tire tracks, crisp lane markings, arrows & wear
export function createRoadTexture() {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(77);

  ctx.fillStyle = '#262a33';
  ctx.fillRect(0, 0, w, h);

  // Subtle dark worn tire-track lanes (adds instant street-level realism!)
  const laneCenters = [w * 0.16, w * 0.36, w * 0.64, w * 0.84];
  for (const lx of laneCenters) {
    for (const off of [-14, 14]) {
      const grad = ctx.createLinearGradient(lx + off - 12, 0, lx + off + 12, 0);
      grad.addColorStop(0, 'rgba(14, 16, 22, 0)');
      grad.addColorStop(0.5, 'rgba(14, 16, 22, 0.34)');
      grad.addColorStop(1, 'rgba(14, 16, 22, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(lx + off - 12, 0, 24, h);
    }
  }

  // Realistic fine asphalt aggregate grain
  for (let i = 0; i < 9000; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const v = 28 + Math.floor(rand() * 28);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Raised concrete curb gutter strips at road edges
  ctx.fillStyle = '#4e545e';
  ctx.fillRect(0, 0, 14, h);
  ctx.fillRect(w - 14, 0, 14, h);
  ctx.fillStyle = '#181c24';
  ctx.fillRect(14, 0, 4, h);
  ctx.fillRect(w - 18, 0, 4, h);

  // Crisp white shoulder edge lines
  ctx.fillStyle = '#e0e5ee';
  ctx.fillRect(24, 0, 5, h);
  ctx.fillRect(w - 29, 0, 5, h);

  // Shanghai iconic solid double-yellow center divider
  ctx.fillStyle = '#f0b832';
  ctx.fillRect(w / 2 - 7, 0, 5, h);
  ctx.fillRect(w / 2 + 2, 0, 5, h);

  // Crisp dashed white lane dividers (4-lane boulevard feel)
  ctx.fillStyle = 'rgba(238, 242, 250, 0.88)';
  for (let y = 18; y < h; y += 72) {
    ctx.fillRect(w * 0.26, y, 4, 34);
    ctx.fillRect(w * 0.74, y, 4, 34);
  }

  // Subtle white forward lane directional arrows
  ctx.fillStyle = 'rgba(232, 238, 248, 0.45)';
  function drawArrow(cx, cy, dir) {
    ctx.save();
    ctx.translate(cx, cy);
    if (dir < 0) ctx.rotate(Math.PI);
    ctx.fillRect(-3, -10, 6, 36);
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(-14, -8);
    ctx.lineTo(14, -8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  drawArrow(w * 0.36, h * 0.5, 1);
  drawArrow(w * 0.64, h * 0.5, -1);

  return toTexture(c, 1, 1, true);
}

// Crisp Shanghai Intersection Pad with 4-Side Zebra Crosswalks (斑马线) & Stop Lines!
export function createIntersectionTexture() {
  const s = 512;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const rand = mulberry32(314);

  ctx.fillStyle = '#252932';
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 6500; i++) {
    const v = 30 + Math.floor(rand() * 22);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(rand() * s, rand() * s, 2, 2);
  }

  // Crisp white zebra crosswalk stripes on all 4 sides + stop bars (just like Reference Photo #2!)
  ctx.fillStyle = 'rgba(242, 245, 250, 0.9)';
  const stripeCount = 11;
  const margin = 52;
  const span = s - margin * 2;
  const step = span / stripeCount;

  for (let i = 0; i < stripeCount; i++) {
    const pos = margin + i * step + 4;
    // Top & Bottom crosswalks
    ctx.fillRect(pos, 18, step * 0.52, 54);
    ctx.fillRect(pos, s - 72, step * 0.52, 54);
    // Left & Right crosswalks
    ctx.fillRect(18, pos, 54, step * 0.52);
    ctx.fillRect(s - 72, pos, 54, step * 0.52);
  }

  // Solid stop lines just behind crosswalks
  ctx.fillStyle = 'rgba(240, 244, 250, 0.85)';
  ctx.fillRect(margin, 82, span * 0.46, 5);
  ctx.fillRect(margin + span * 0.54, s - 87, span * 0.46, 5);
  ctx.fillRect(82, margin + span * 0.54, 5, span * 0.46);
  ctx.fillRect(s - 87, margin, 5, span * 0.46);

  // Subtle yellow box-junction diamond / center guide marks
  ctx.strokeStyle = 'rgba(240, 186, 62, 0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 120, s - 240, s - 240);

  return toTexture(c, 1, 1, true);
}

// Authentic Shanghai Blue-and-White Overhead Street Direction Gantry Sign (上海蓝底路牌)
export function createShanghaiRoadSignTexture(cnTop, enTop, cnBot = '') {
  const w = 512;
  const h = 160;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Authentic Chinese expressway/urban blue sign board
  ctx.fillStyle = '#0d4a8c';
  ctx.fillRect(0, 0, w, h);

  // Crisp white outer border
  ctx.strokeStyle = '#f2f6fc';
  ctx.lineWidth = 7;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(cnTop, w / 2, cnBot ? 56 : 64);

  ctx.font = '600 22px -apple-system, sans-serif';
  ctx.fillStyle = '#dceaff';
  ctx.fillText(enTop, w / 2, cnBot ? 98 : 114);

  if (cnBot) {
    ctx.font = 'bold 24px "PingFang SC", sans-serif';
    ctx.fillStyle = '#ffe082';
    ctx.fillText(cnBot, w / 2, 132);
  }

  return toTexture(c, 1, 1, true);
}

// Iconic Shanghai Media Facade ("I ♥ SH" on Citigroup Tower + Aurora LED wall)
export function createShanghaiLEDTexture(mode = 'citigroup') {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  if (mode === 'citigroup') {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#07142e');
    grad.addColorStop(0.5, '#0b2254');
    grad.addColorStop(1, '#06122a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // LED dot matrix grid
    ctx.fillStyle = 'rgba(0, 220, 255, 0.12)';
    for (let y = 0; y < h; y += 8) {
      ctx.fillRect(0, y, w, 2);
    }

    // Glowing border
    ctx.strokeStyle = '#38e8ff';
    ctx.lineWidth = 8;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    // Big iconic "I ♥ SH"
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 124px -apple-system, sans-serif';
    ctx.shadowColor = '#38e8ff';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('I', 105, 195);

    ctx.fillStyle = '#ff2f6d';
    ctx.shadowColor = '#ff2f6d';
    ctx.fillText('♥', 240, 200);

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#38e8ff';
    ctx.fillText('SH', 392, 195);

    ctx.font = 'bold 54px "PingFang SC", sans-serif';
    ctx.fillStyle = '#ffd67a';
    ctx.shadowColor = '#ffb338';
    ctx.fillText('我 爱 上 海', w / 2, 330);

    ctx.font = '600 26px monospace';
    ctx.fillStyle = '#79eeff';
    ctx.fillText('SHANGHAI · LUJIAZUI', w / 2, 410);
  } else {
    // Aurora Plaza Golden Wave LED screen
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#3a1400');
    grad.addColorStop(0.45, '#b86812');
    grad.addColorStop(0.7, '#ffd26a');
    grad.addColorStop(1, '#4a1b04');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 240, 190, 0.5)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.6, 40 + i * 24, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.font = 'bold 74px "PingFang SC", serif';
    ctx.fillStyle = '#fff8dc';
    ctx.shadowColor = '#ffae2b';
    ctx.shadowBlur = 24;
    ctx.fillText('震 旦', w / 2, 175);
    ctx.font = 'bold 42px monospace';
    ctx.fillText('AURORA', w / 2, 260);
    ctx.font = '600 32px "PingFang SC", sans-serif';
    ctx.fillStyle = '#ffebb5';
    ctx.fillText('魔 都 璀 璨', w / 2, 360);
  }

  return toTexture(c, 1, 1, true);
}

// Neon Chinese signboard texture for Nanjing Road / Puxi streets
export function createNeonSignTexture(text, bgHex, glowHex) {
  const w = 256;
  const h = 96;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = glowHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.shadowColor = glowHex;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, w / 2, h / 2 + 2);

  return toTexture(c, 1, 1, true);
}

// Customs House Illuminated Clock Face
export function createClockTexture() {
  const s = 256;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const r = s / 2;

  ctx.fillStyle = '#fff2cc';
  ctx.beginPath();
  ctx.arc(r, r, r - 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#3b2b18';
  ctx.lineWidth = 10;
  ctx.stroke();

  // Roman hour ticks
  ctx.strokeStyle = '#2a1d10';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(r + Math.cos(a) * (r - 36), r + Math.sin(a) * (r - 36));
    ctx.lineTo(r + Math.cos(a) * (r - 16), r + Math.sin(a) * (r - 16));
    ctx.stroke();
  }

  // Hands (set to 8:10 aesthetic)
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(r, r);
  ctx.lineTo(r - 45, r + 26);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r, r);
  ctx.lineTo(r + 62, r - 35);
  ctx.stroke();

  return toTexture(c, 1, 1, true);
}

// Ground urban concrete/paver texture
export function createUrbanGroundTexture() {
  const s = 512;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const rand = mulberry32(99);

  ctx.fillStyle = '#2d323b';
  ctx.fillRect(0, 0, s, s);

  // Subtle city block tiles
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= s; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i);
    ctx.stroke();
  }

  for (let i = 0; i < 3000; i++) {
    const v = 38 + Math.floor(rand() * 20);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(rand() * s, rand() * s, 3, 3);
  }

  return toTexture(c, 28, 28, true);
}

// Photorealistic Oriental Pearl Sphere PBR Textures (Geodesic Magenta-Glass Lattice + Silver-Grey Shell)
export function createOrientalPearlSphereTextures(variant = 'lower') {
  const w = 1024;
  const h = 512;
  const cCanvas = makeCanvas(w, h);
  const eCanvas = makeCanvas(w, h);
  const rCanvas = makeCanvas(w, h);

  const cCtx = cCanvas.getContext('2d');
  const eCtx = eCanvas.getContext('2d');
  const rCtx = rCanvas.getContext('2d');

  // Base metallic light silver-grey architectural shell
  const shellGrad = cCtx.createLinearGradient(0, 0, 0, h);
  shellGrad.addColorStop(0.0, '#c8ced6');
  shellGrad.addColorStop(0.28, '#aeb6c0');
  shellGrad.addColorStop(0.5, '#9ea6b2');
  shellGrad.addColorStop(0.76, '#b4bcc6');
  shellGrad.addColorStop(1.0, '#8d96a2');
  cCtx.fillStyle = shellGrad;
  cCtx.fillRect(0, 0, w, h);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  rCtx.fillStyle = '#707070';
  rCtx.fillRect(0, 0, w, h);

  // Subtle architectural panel grid on silver shell caps
  cCtx.strokeStyle = 'rgba(65, 74, 86, 0.25)';
  cCtx.lineWidth = 1.5;
  for (let x = 0; x < w; x += 32) {
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, h);
    cCtx.stroke();
  }
  for (let y = 0; y < h; y += 28) {
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(w, y);
    cCtx.stroke();
  }

  // Helper: draw authentic geodesic triangular glass lattice band (like the real Oriental Pearl!)
  function drawGeodesicBand(yStart, yEnd, cols, rows, fillPalette, glowColor, glowAlpha) {
    const bandH = yEnd - yStart;
    const cellW = w / cols;
    const cellH = bandH / rows;

    // Glossy glass roughness for the lattice zone
    rCtx.fillStyle = '#222222';
    rCtx.fillRect(0, yStart, w, bandH);

    for (let r = 0; r < rows; r++) {
      const y0 = yStart + r * cellH;
      const y1 = y0 + cellH;
      const shift = (r % 2) * (cellW * 0.5);

      for (let c = -1; c <= cols; c++) {
        const x0 = c * cellW + shift;
        const xm = x0 + cellW * 0.5;
        const x1 = x0 + cellW;

        // Upward triangle
        const colUp = fillPalette[(r + Math.abs(c)) % fillPalette.length];
        cCtx.fillStyle = colUp;
        cCtx.beginPath();
        cCtx.moveTo(x0, y1);
        cCtx.lineTo(xm, y0);
        cCtx.lineTo(x1, y1);
        cCtx.closePath();
        cCtx.fill();

        // Downward triangle
        const colDown = fillPalette[(r + Math.abs(c) + 1) % fillPalette.length];
        cCtx.fillStyle = colDown;
        cCtx.beginPath();
        cCtx.moveTo(xm, y0);
        cCtx.lineTo(x1 + cellW * 0.5, y0);
        cCtx.lineTo(x1, y1);
        cCtx.closePath();
        cCtx.fill();

        // Metallic silver-grey geodesic steel mullions
        cCtx.strokeStyle = 'rgba(205, 212, 222, 0.72)';
        cCtx.lineWidth = 2.0;
        cCtx.beginPath();
        cCtx.moveTo(x0, y1);
        cCtx.lineTo(xm, y0);
        cCtx.lineTo(x1, y1);
        cCtx.closePath();
        cCtx.stroke();

        // Subtle nighttime architectural glass illumination inside triangles
        eCtx.fillStyle = glowColor;
        eCtx.globalAlpha = glowAlpha * (0.65 + 0.35 * ((r * 7 + Math.abs(c) * 3) % 3) / 2);
        eCtx.beginPath();
        eCtx.moveTo(x0 + 3, y1 - 2);
        eCtx.lineTo(xm, y0 + 3);
        eCtx.lineTo(x1 - 3, y1 - 2);
        eCtx.closePath();
        eCtx.fill();
        eCtx.globalAlpha = 1.0;
      }
    }

    // Crisp horizontal structural steel trim rings at top & bottom of band
    cCtx.fillStyle = '#c4cbd4';
    cCtx.fillRect(0, yStart - 3, w, 6);
    cCtx.fillRect(0, yEnd - 3, w, 6);
  }

  if (variant === 'lower') {
    // Lower Huge Sphere (matches photo exactly!):
    // - Upper polar cap (0..31%): light silver-grey concrete-metal panels
    // - Upper geodesic magenta band (31%..47%): vibrant rose-magenta triangular glass lattice
    // - Equatorial dark panoramic observation belt (47%..58%): deep ruby-charcoal triangulated windows
    // - Lower belly (58%..100%): silver-grey shell with a clean horizontal ring of dark observation portholes at ~66%
    drawGeodesicBand(
      h * 0.31,
      h * 0.47,
      36,
      3,
      ['#cc2e74', '#b82466', '#d94184', '#a81f5c'],
      '#ff388c',
      0.82
    );
    drawGeodesicBand(
      h * 0.47,
      h * 0.59,
      36,
      2,
      ['#4a1d32', '#381526', '#5e233e', '#2d1220'],
      '#ff66a8',
      0.52
    );

    // Metallic divider band between magenta & dark observation belt
    cCtx.fillStyle = '#adb6c2';
    cCtx.fillRect(0, h * 0.465, w, 7);

    // Lower belly ring of observation porthole windows (clearly visible in reference photo!)
    for (let i = 0; i < 48; i++) {
      const wx = (i + 0.5) * (w / 48);
      cCtx.fillStyle = '#262b35';
      cCtx.fillRect(wx - 5, h * 0.645, 10, 12);
      eCtx.fillStyle = i % 3 === 0 ? '#ffe0a3' : '#ff72b4';
      eCtx.globalAlpha = 0.72;
      eCtx.fillRect(wx - 4, h * 0.648, 8, 9);
      eCtx.globalAlpha = 1.0;
    }

    // Subtle night LED ring highlights at equator seams
    eCtx.fillStyle = '#ff54a8';
    eCtx.fillRect(0, h * 0.31, w, 3);
    eCtx.fillStyle = '#5ee8ff';
    eCtx.fillRect(0, h * 0.59, w, 3);
  } else if (variant === 'upper') {
    // Upper Observation Sphere (matches photo!):
    // - Top cap (0..18%): silver-grey crown cap
    // - Broad upper magenta geodesic dome (18%..56%)
    // - Dark glass panoramic sightseeing & revolving restaurant ring (56%..68%)
    // - Sculpted silver-grey metal underside (68%..100%)
    drawGeodesicBand(
      h * 0.18,
      h * 0.55,
      32,
      5,
      ['#cf2d76', '#b82265', '#dd3f85', '#9f1d59'],
      '#ff328a',
      0.86
    );
    // Dark panoramic sightseeing deck windows around lower equator
    cCtx.fillStyle = '#242934';
    cCtx.fillRect(0, h * 0.56, w, h * 0.10);
    rCtx.fillStyle = '#1a1a1a';
    rCtx.fillRect(0, h * 0.56, w, h * 0.10);

    for (let i = 0; i < 48; i++) {
      const wx = i * (w / 48);
      cCtx.fillStyle = '#9aa3b0';
      cCtx.fillRect(wx, h * 0.56, 3, h * 0.10);
      eCtx.fillStyle = '#ffd996';
      eCtx.globalAlpha = 0.75;
      eCtx.fillRect(wx + 4, h * 0.575, w / 48 - 7, h * 0.07);
      eCtx.globalAlpha = 1.0;
    }
    eCtx.fillStyle = '#62eeff';
    eCtx.fillRect(0, h * 0.67, w, 3);
  } else {
    // Space Capsule & Central Pod Sphere: silver top/bottom + crisp bright magenta equatorial belt!
    drawGeodesicBand(
      h * 0.34,
      h * 0.66,
      20,
      2,
      ['#d62d7a', '#b92066', '#e0428a'],
      '#ff3892',
      0.92
    );
  }

  return {
    map: toTexture(cCanvas, 1, 1, true),
    emissiveMap: toTexture(eCanvas, 1, 1, true),
    roughnessMap: toTexture(rCanvas, 1, 1, false)
  };
}

// Fluted warm concrete texture for Oriental Pearl columns & diagonal legs
export function createPearlConcreteTexture() {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#b4b5b2';
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical architectural fluting & horizontal concrete pour joints
  for (let x = 0; x < w; x += 16) {
    ctx.fillStyle = x % 32 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(40,44,50,0.08)';
    ctx.fillRect(x, 0, 8, h);
  }
  ctx.strokeStyle = 'rgba(60, 62, 66, 0.22)';
  ctx.lineWidth = 2;
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  return toTexture(c, 1, 4, true);
}

// Dark ribbed metallic space-truss texture for the upper neck & antenna mast
export function createPearlMastTexture() {
  const w = 256;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#535862';
  ctx.fillRect(0, 0, w, h);

  // Horizontal steel truss rings & vertical lattice ribs
  ctx.strokeStyle = '#31363f';
  ctx.lineWidth = 4;
  for (let y = 0; y < h; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180, 188, 200, 0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  return toTexture(c, 1, 2, true);
}

// Legendary Yan'an Elevated Interchange Bronze & Gold Embossed Dragon Pillar Texture (延安路高架龙柱!)
export function createDragonPillarTexture() {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const e = makeCanvas(w, h);
  const b = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const eCtx = e.getContext('2d');
  const bCtx = b.getContext('2d');

  // Rich ancient bronze base with golden cloud sheen
  const bg = ctx.createLinearGradient(0, 0, w, 0);
  bg.addColorStop(0, '#5a3d1a');
  bg.addColorStop(0.5, '#7c5624');
  bg.addColorStop(1, '#5a3d1a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  eCtx.fillStyle = '#241405';
  eCtx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#404040';
  bCtx.fillRect(0, 0, w, h);

  // Carved Chinese Auspicious Cloud Scrolls (祥云纹)
  ctx.strokeStyle = '#d4a348';
  eCtx.strokeStyle = '#a86e1c';
  bCtx.strokeStyle = '#a8a8a8';
  ctx.lineWidth = 4;
  eCtx.lineWidth = 3;
  bCtx.lineWidth = 5;
  for (let row = 36; row < h; row += 68) {
    for (let col = 24; col < w; col += 84) {
      for (const target of [ctx, eCtx, bCtx]) {
        target.beginPath();
        target.arc(col, row, 18, Math.PI * 0.2, Math.PI * 1.65);
        target.arc(col + 26, row + 6, 13, Math.PI * 0.8, Math.PI * 2.1);
        target.stroke();
      }
    }
  }

  // Sweeping Spiraling Golden Chinese Dragon Body & Scales wrapping up the pillar!
  for (let band = 0; band < 2; band++) {
    const xOff = band * 256;
    for (let y = 0; y < h; y += 6) {
      const t = y / h;
      const dx = (xOff + Math.sin(t * Math.PI * 4) * 95 + t * 256) % w;
      const rad = 22 + Math.sin(t * Math.PI * 6) * 5;

      // Golden dragon scales
      ctx.fillStyle = y % 12 === 0 ? '#ffd870' : '#d69c32';
      ctx.beginPath();
      ctx.arc(dx, y, rad, 0, Math.PI * 2);
      ctx.fill();

      eCtx.fillStyle = y % 12 === 0 ? '#ffc448' : '#b8741a';
      eCtx.beginPath();
      eCtx.arc(dx, y, rad * 0.85, 0, Math.PI * 2);
      eCtx.fill();

      bCtx.fillStyle = '#ffffff';
      bCtx.beginPath();
      bCtx.arc(dx, y, rad, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  // Top & bottom ornate bronze capital bands
  for (const yBand of [0, h - 34]) {
    ctx.fillStyle = '#f0be58';
    ctx.fillRect(0, yBand, w, 34);
    eCtx.fillStyle = '#d9982c';
    eCtx.fillRect(0, yBand, w, 34);
    bCtx.fillStyle = '#ffffff';
    bCtx.fillRect(0, yBand, w, 34);
  }

  return {
    map: toTexture(c, 2, 2, true),
    emissiveMap: toTexture(e, 2, 2, true),
    bumpMap: toTexture(b, 2, 2, false)
  };
}

// Authentic Shanghai Metro Station Signboard Texture (2号线绿 / 10号线紫 / 14号线橄榄绿!)
export function createMetroSignTexture(stationCn, stationEn, lines) {
  const w = 512;
  const h = 160;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Sleek dark slate metro fascia with bright bottom stripe
  ctx.fillStyle = '#18202c';
  ctx.fillRect(0, 0, w, h);

  // Iconic Red Shanghai Metro Emblem Circle on left
  ctx.fillStyle = '#d91f28';
  ctx.beginPath();
  ctx.arc(62, 74, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('M', 62, 76);

  // Line color badges (e.g. Line 2 #8dc63f, Line 10 #b991c7, Line 14 #827a04)
  let bx = 122;
  for (const ln of lines) {
    ctx.fillStyle = ln.color;
    ctx.fillRect(bx, 22, 54, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px -apple-system, sans-serif';
    ctx.fillText(ln.num, bx + 27, 40);
    bx += 62;
  }

  // Station Name CN & EN
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText(stationCn, 122, 92);

  ctx.fillStyle = '#b9c8dc';
  ctx.font = '600 20px -apple-system, sans-serif';
  ctx.fillText(stationEn, 122, 130);

  // Glowing line-color bottom accent strip
  ctx.fillStyle = lines[0]?.color || '#8dc63f';
  ctx.fillRect(0, h - 10, w, 10);

  return toTexture(c, 1, 1, true);
}

// Shanghai Bus Shelter Illuminated Route & City Ad Lightbox Texture
export function createBusShelterAdTexture() {
  const w = 256;
  const h = 384;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0a2244');
  grad.addColorStop(0.55, '#133d6e');
  grad.addColorStop(1, '#09182e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Top red Shanghai Bus header bar
  ctx.fillStyle = '#c81f32';
  ctx.fillRect(0, 0, w, 58);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 26px "PingFang SC", sans-serif';
  ctx.fillText('上海公交 · 站台', w / 2, 37);

  // Route number badges
  const routes = ['20路', '37路', '都市观光1线'];
  let y = 92;
  for (const rt of routes) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(22, y - 22, w - 44, 38);
    ctx.fillStyle = '#ffd978';
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText(rt, w / 2, y + 3);
    y += 52;
  }

  ctx.fillStyle = '#6be8ff';
  ctx.font = 'bold 22px "PingFang SC", sans-serif';
  ctx.fillText('魔都畅行 · SHANGHAI', w / 2, 310);
  ctx.fillStyle = '#cfe4f8';
  ctx.font = '15px monospace';
  ctx.fillText('NEXT BUS · 2 MIN', w / 2, 344);

  return toTexture(c, 1, 1, true);
}


// =========================================================================
// SHANGHAI GROUND-FLOOR RETAIL STOREFRONT TEXTURE (摩天大楼底层临街底商!)
// 1024x512 crisp street-level cafés, boutiques, 24H convenience, bistros & 2F mezzanine!
// =========================================================================
export function createRetailStorefrontTexture() {
  const w = 1024;
  const h = 512;

  const colC = document.createElement('canvas');
  colC.width = w;
  colC.height = h;
  const ctx = colC.getContext('2d');

  const emC = document.createElement('canvas');
  emC.width = w;
  emC.height = h;
  const eCtx = emC.getContext('2d');

  // Honed dark-granite & warm limestone podium base
  ctx.fillStyle = '#3c3e45';
  ctx.fillRect(0, 0, w, h);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Upper 2F Retail Mezzanine stone cladding (y = 0..190)
  ctx.fillStyle = '#5a5752';
  ctx.fillRect(0, 0, w, 190);
  ctx.strokeStyle = 'rgba(25,25,30,0.35)';
  ctx.lineWidth = 2;
  for (let y = 32; y < 190; y += 38) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // 4 Distinct Shanghai Street-Level Retail Storefront Bays (256px each!)
  const shops = [
    {
      name: 'COFFEE · 精品咖啡',
      signBg: '#193b2d',
      signText: '#f4d58d',
      winTop: '#3d2817',
      winBot: '#ffb86c',
      emWin: '#e89b48',
      accent: '#28a86b'
    },
    {
      name: 'ATELIER · 时尚买手',
      signBg: '#14151c',
      signText: '#fff2d6',
      winTop: '#2c2f3c',
      winBot: '#ffe8cc',
      emWin: '#f5d2a4',
      accent: '#e2b86b'
    },
    {
      name: '24H 便利 · BAKERY',
      signBg: '#0c3a5c',
      signText: '#7bf0ff',
      winTop: '#1d394d',
      winBot: '#d9f4ff',
      emWin: '#9be4ff',
      accent: '#22d3ee'
    },
    {
      name: 'BISTRO · 小酒馆',
      signBg: '#4a1426',
      signText: '#ffd28a',
      winTop: '#2b101c',
      winBot: '#ff9666',
      emWin: '#e87444',
      accent: '#ff5288'
    }
  ];

  shops.forEach((sh, i) => {
    const x0 = i * 256;

    // 2F Mezzanine illuminated gallery/dining windows above each shop
    for (let k = 0; k < 2; k++) {
      const wx = x0 + 22 + k * 112;
      const wy = 44;
      const ww = 96;
      const wh = 108;
      const g2 = ctx.createLinearGradient(wx, wy, wx, wy + wh);
      g2.addColorStop(0, '#2a3548');
      g2.addColorStop(1, '#c9a678');
      ctx.fillStyle = g2;
      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = '#20242c';
      ctx.lineWidth = 4;
      ctx.strokeRect(wx, wy, ww, wh);

      eCtx.fillStyle = k === 0 ? '#9e7648' : '#735838';
      eCtx.fillRect(wx + 4, wy + 4, ww - 8, wh - 8);
    }

    // Architectural stone cornice divider between 2F and 1F shopfront
    ctx.fillStyle = '#262932';
    ctx.fillRect(x0, 188, 256, 16);

    // 1F Illuminated Bilingual Shopfront Fascia Signboard (y = 204..264)
    ctx.fillStyle = sh.signBg;
    ctx.fillRect(x0 + 10, 206, 236, 56);
    ctx.fillStyle = sh.accent;
    ctx.fillRect(x0 + 10, 258, 236, 4);

    ctx.fillStyle = sh.signText;
    ctx.font = 'bold 21px -apple-system, "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sh.name, x0 + 128, 233);

    eCtx.fillStyle = sh.signBg;
    eCtx.fillRect(x0 + 12, 208, 232, 50);
    eCtx.fillStyle = sh.accent;
    eCtx.fillRect(x0 + 10, 258, 236, 4);
    eCtx.fillStyle = sh.signText;
    eCtx.font = 'bold 21px -apple-system, "PingFang SC", sans-serif';
    eCtx.textAlign = 'center';
    eCtx.textBaseline = 'middle';
    eCtx.fillText(sh.name, x0 + 128, 233);

    // 1F Floor-to-Ceiling Warm Illuminated Glass Storefront Window (y = 270..492)
    const winX = x0 + 14;
    const winY = 272;
    const winW = 228;
    const winH = 216;
    const wg = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    wg.addColorStop(0, sh.winTop);
    wg.addColorStop(0.55, sh.winBot);
    wg.addColorStop(1, '#5c3c28');
    ctx.fillStyle = wg;
    ctx.fillRect(winX, winY, winW, winH);

    const eg = eCtx.createLinearGradient(winX, winY, winX, winY + winH);
    eg.addColorStop(0, '#5a3a22');
    eg.addColorStop(0.45, sh.emWin);
    eg.addColorStop(1, '#4a2e1a');
    eCtx.fillStyle = eg;
    eCtx.fillRect(winX + 4, winY + 4, winW - 8, winH - 8);

    // Hanging warm pendant lamps inside shop window
    for (const px of [winX + 48, winX + 114, winX + 180]) {
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(px, winY + 34, 8, 0, Math.PI * 2);
      ctx.fill();
      eCtx.fillStyle = '#fff4c8';
      eCtx.beginPath();
      eCtx.arc(px, winY + 34, 9, 0, Math.PI * 2);
      eCtx.fill();
    }

    // Crisp dark anodized aluminum storefront mullions & double glass entrance door
    ctx.strokeStyle = '#181a22';
    ctx.lineWidth = 6;
    ctx.strokeRect(winX, winY, winW, winH);
    eCtx.strokeStyle = '#000000';
    eCtx.lineWidth = 7;
    eCtx.strokeRect(winX, winY, winW, winH);
    for (const mx of [winX + 76, winX + 152]) {
      ctx.beginPath();
      ctx.moveTo(mx, winY);
      ctx.lineTo(mx, winY + winH);
      ctx.stroke();
      eCtx.beginPath();
      eCtx.moveTo(mx, winY);
      eCtx.lineTo(mx, winY + winH);
      eCtx.stroke();
    }
    // Granite sidewalk base plinth
    ctx.fillStyle = '#25272e';
    ctx.fillRect(x0, 488, 256, 24);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(x0, 488, 256, 24);
  });

  return {
    map: toTexture(colC, 1, 1, true),
    emissiveMap: toTexture(emC, 1, 1, true)
  };
}
