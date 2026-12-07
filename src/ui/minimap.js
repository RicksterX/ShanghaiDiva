import {
  WORLD_HALF,
  getRiverBanks,
  NANPU_BRIDGE,
  SUZHOU_CREEK_Z,
  HONGQIAO_AIRPORT,
  NAMED_POIS,
  isOverWater,
  GROUND_Y,
  WATER_Y
} from '../world/config.js';

export class Minimap {
  constructor(canvas, onTeleport) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onTeleport = onTeleport;
    this.size = canvas.width;
    this.range = 1480; // covers Hongqiao Airport (West) through Bund & Lujiazui (East)!

    // Pre-render static Shanghai base map onto an offscreen canvas for 60FPS performance
    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.width = this.size;
    this.baseCanvas.height = this.size;
    this._renderStaticBase();

    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const nz = (e.clientY - rect.top) / rect.height;
      const wx = (nx * 2 - 1) * this.range;
      const wz = (nz * 2 - 1) * this.range;
      const water = isOverWater(wx, wz);
      this.onTeleport?.(wx, water ? WATER_Y : GROUND_Y, wz, water);
    });
  }

  worldToMap(x, z) {
    return {
      mx: ((x / this.range) * 0.5 + 0.5) * this.size,
      mz: ((z / this.range) * 0.5 + 0.5) * this.size
    };
  }

  _renderStaticBase() {
    const ctx = this.baseCanvas.getContext('2d');
    const s = this.size;

    // Dark obsidian urban background
    ctx.fillStyle = '#0d1526';
    ctx.fillRect(0, 0, s, s);

    // Subtle city grid
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= s; i += s / 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(s, i);
      ctx.stroke();
    }

    // Draw Huangpu River polygon accurately from config
    ctx.fillStyle = '#103b5c';
    ctx.beginPath();
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const z = -this.range + (i / steps) * this.range * 2;
      const { west } = getRiverBanks(z);
      const p = this.worldToMap(west, z);
      if (i === 0) ctx.moveTo(p.mx, p.mz);
      else ctx.lineTo(p.mx, p.mz);
    }
    for (let i = steps; i >= 0; i--) {
      const z = -this.range + (i / steps) * this.range * 2;
      const { east } = getRiverBanks(z);
      const p = this.worldToMap(east, z);
      ctx.lineTo(p.mx, p.mz);
    }
    ctx.closePath();
    ctx.fill();

    // Draw Suzhou Creek
    ctx.strokeStyle = '#103b5c';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    const pCreekStart = this.worldToMap(-this.range, SUZHOU_CREEK_Z);
    const pCreekEnd = this.worldToMap(getRiverBanks(SUZHOU_CREEK_Z).west + 12, SUZHOU_CREEK_Z);
    ctx.moveTo(pCreekStart.mx, pCreekStart.mz);
    ctx.lineTo(pCreekEnd.mx, pCreekEnd.mz);
    ctx.stroke();

    // Draw Nanpu Bridge
    const b1 = this.worldToMap(NANPU_BRIDGE.xStart, NANPU_BRIDGE.z);
    const b2 = this.worldToMap(NANPU_BRIDGE.xEnd, NANPU_BRIDGE.z);
    ctx.strokeStyle = '#f0c27b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(b1.mx, b1.mz);
    ctx.lineTo(b2.mx, b2.mz);
    ctx.stroke();

    // Draw Lujiazui Central Green Park & Mingzhu Roundabout (matches real map!)
    const parkP = this.worldToMap(468, -68);
    ctx.fillStyle = 'rgba(42, 138, 86, 0.55)';
    ctx.beginPath();
    ctx.ellipse(parkP.mx, parkP.mz, 8.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw Century Avenue diagonal spine from Mingzhu Roundabout SE
    const ringP = this.worldToMap(285, -35);
    const centEnd = this.worldToMap(820, 205);
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.36)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ringP.mx, ringP.mz);
    ctx.lineTo(centEnd.mx, centEnd.mz);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 232, 255, 0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(ringP.mx, ringP.mz, 5.2, 0, Math.PI * 2);
    ctx.stroke();

    // Draw Nanjing Road & Yan'an Elevated lines
    ctx.strokeStyle = 'rgba(255, 110, 170, 0.45)';
    ctx.lineWidth = 2;
    const nj1 = this.worldToMap(-185, -60);
    const nj2 = this.worldToMap(-800, -60);
    ctx.beginPath();
    ctx.moveTo(nj1.mx, nj1.mz);
    ctx.lineTo(nj2.mx, nj2.mz);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(240, 194, 123, 0.42)';
    ctx.lineWidth = 2;
    const ya1 = this.worldToMap(-185, 165);
    const ya2 = this.worldToMap(-1100, 165);
    ctx.beginPath();
    ctx.moveTo(ya1.mx, ya1.mz);
    ctx.lineTo(ya2.mx, ya2.mz);
    ctx.stroke();

    // Draw Hongqiao International Airport Twin Parallel Runways & T2 Terminal on West side!
    ctx.strokeStyle = 'rgba(180, 228, 255, 0.72)';
    ctx.lineWidth = 3;
    for (const rx of [HONGQIAO_AIRPORT.runwayEastX, HONGQIAO_AIRPORT.runwayWestX]) {
      const r1 = this.worldToMap(rx, HONGQIAO_AIRPORT.zStart);
      const r2 = this.worldToMap(rx, HONGQIAO_AIRPORT.zEnd);
      ctx.beginPath();
      ctx.moveTo(r1.mx, r1.mz);
      ctx.lineTo(r2.mx, r2.mz);
      ctx.stroke();
    }
    const hqT2 = this.worldToMap(HONGQIAO_AIRPORT.terminalX, HONGQIAO_AIRPORT.cz);
    ctx.fillStyle = '#38e8ff';
    ctx.fillRect(hqT2.mx - 2.5, hqT2.mz - 8, 5, 16);

    // Draw Color-Coded GTA-Style Landmark Pins
    for (const poi of NAMED_POIS) {
      const p = this.worldToMap(poi.x, poi.z);
      const isGemini = poi.name.includes('Club Gemini');
      const isAirport = poi.name.includes('虹桥');
      const isQuShui = poi.name.includes('曲水兰亭');
      const isWHotel = poi.name.includes('W酒店');
      const isDaimaru = poi.name.includes('大丸百货');
      const isCruise = poi.name.includes('邮轮');
      const isHero = isGemini || isAirport || isQuShui || isWHotel || isDaimaru || isCruise;
      ctx.fillStyle = isGemini
        ? '#ff4fa3'
        : isQuShui
          ? '#ffb84d'
          : isWHotel
            ? '#c77dff'
            : isDaimaru
              ? '#52ffa8'
              : isCruise
                ? '#38e8ff'
                : isAirport
                  ? '#ffe066'
                  : poi.x > 0
                    ? '#38e8ff'
                    : '#f0c27b';
      ctx.beginPath();
      ctx.arc(p.mx, p.mz, isHero ? 3.5 : 2.1, 0, Math.PI * 2);
      ctx.fill();
      if (isHero) {
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }

    // District watermark labels
    ctx.font = 'bold 9.5px -apple-system, sans-serif';
    ctx.fillStyle = 'rgba(255, 224, 102, 0.85)';
    ctx.fillText('✈虹桥机场', 6, s * 0.62);
    ctx.fillStyle = 'rgba(240, 194, 123, 0.72)';
    ctx.fillText('外滩', s * 0.36, s * 0.48);
    ctx.fillStyle = 'rgba(56, 232, 255, 0.78)';
    ctx.fillText('陆家嘴', s * 0.62, s * 0.48);
  }

  update(playerPos, playerYaw, divaPos = null) {
    const ctx = this.ctx;
    ctx.drawImage(this.baseCanvas, 0, 0);

    // Draw Giant Superstar Diva live pulsing beacon on minimap when active!
    if (divaPos) {
      const dp = this.worldToMap(
        Math.max(-this.range, Math.min(this.range, divaPos.x)),
        Math.max(-this.range, Math.min(this.range, divaPos.z))
      );
      const pulse = 7 + Math.sin(performance.now() * 0.008) * 3;
      ctx.strokeStyle = 'rgba(255, 79, 163, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dp.mx, dp.mz, pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ff4fa3';
      ctx.beginPath();
      ctx.arc(dp.mx, dp.mz, 4.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffe596';
      ctx.font = 'bold 9px -apple-system, sans-serif';
      ctx.fillText('★DIVA', dp.mx + 6, dp.mz + 3);
    }

    const p = this.worldToMap(
      Math.max(-this.range, Math.min(this.range, playerPos.x)),
      Math.max(-this.range, Math.min(this.range, playerPos.z))
    );

    // Pulsing radar ring
    ctx.strokeStyle = 'rgba(56, 232, 255, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(p.mx, p.mz, 8, 0, Math.PI * 2);
    ctx.stroke();

    // Player heading arrow (forward is +Z at yaw=0, +X at yaw=PI/2)
    ctx.save();
    ctx.translate(p.mx, p.mz);
    // On canvas +X is right, +Y is down (+Z in world), so heading vector is (sin(yaw), cos(yaw))
    const angle = Math.atan2(Math.cos(playerYaw), Math.sin(playerYaw));
    ctx.rotate(angle);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(6.5, 0);
    ctx.lineTo(-4.5, -4);
    ctx.lineTo(-2.5, 0);
    ctx.lineTo(-4.5, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
