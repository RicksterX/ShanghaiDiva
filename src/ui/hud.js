import { LANDMARKS, getDistrictAndNearestPOI } from '../world/config.js';
import { VEHICLE_META } from '../vehicles/vehicleController.js';
import { DIVA_TRACKS } from '../audio/divaSong.js';
import { Minimap } from './minimap.js';

export function setupHUD({ controller, atmosphere, soundEngine, giantDiva, divaSong, pedestrians }) {
  const welcomeOverlay = document.getElementById('welcome-overlay');
  const startBtn = document.getElementById('start-btn');
  const hud = document.getElementById('hud');
  const restoreHudBtn = document.getElementById('restore-hud-btn');

  const districtEl = document.getElementById('district-name');
  const nearbyEl = document.getElementById('landmark-nearby');
  const speedEl = document.getElementById('speed-val');
  const altEl = document.getElementById('alt-val');
  const hdgEl = document.getElementById('hdg-val');
  const fpsEl = document.getElementById('fps-val');
  const vehicleHintEl = document.getElementById('vehicle-specific-hint');

  const timeSlider = document.getElementById('time-slider');
  const timeDisplay = document.getElementById('time-display');
  const timePresetBtns = Array.from(document.querySelectorAll('.time-presets .chip'));

  const rainBtn = document.getElementById('rain-btn');
  const camBtn = document.getElementById('cam-btn');
  const audioBtn = document.getElementById('audio-btn');
  const photoBtn = document.getElementById('photo-btn');
  const divaBtn = document.getElementById('diva-btn');
  const divaBtnLabel = document.getElementById('diva-btn-label');
  const divaTracksWrap = document.getElementById('diva-tracks-wrap');
  const divaTracksGrid = document.getElementById('diva-tracks-grid');
  const divaGotoBtn = document.getElementById('diva-goto-btn');
  const toastEl = document.getElementById('toast');

  const vehicleBtns = Array.from(document.querySelectorAll('.vehicle-btn'));
  const teleportGrid = document.getElementById('teleport-grid');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  function formatTime(h) {
    const hrs = Math.floor(h) % 24;
    const mins = Math.floor((h - Math.floor(h)) * 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  function setTimeHour(h) {
    atmosphere.setHour(h);
    timeSlider.value = h;
    timeDisplay.textContent = formatTime(h);
    timePresetBtns.forEach((b) => {
      const target = parseFloat(b.dataset.time);
      b.classList.toggle('active', Math.abs(target - h) < 0.4);
    });
  }

  // Launch experience
  startBtn.addEventListener('click', () => {
    soundEngine.init();
    welcomeOverlay.classList.add('fade-out');
    hud.classList.remove('hud-hidden');
    controller.setActive(true);
    showToast('欢迎来到上海 · 按 1-5 随时切换交通工具');
  });

  // Vehicle Dock bindings
  function syncVehicleUI(mode) {
    vehicleBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.vehicle === mode);
    });
    const meta = VEHICLE_META[mode];
    if (meta) {
      vehicleHintEl.innerHTML = meta.hint;
      showToast(`已切换：${meta.name}`);
    }
  }

  vehicleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.init();
      controller.setVehicle(btn.dataset.vehicle);
    });
  });
  controller.onVehicleChange = syncVehicleUI;

  // Camera Mode UI
  const camLabels = {
    chase: '🎥 追随视角',
    first: '👁️ 第一人称',
    orbit: '🛰️ 环绕展示'
  };
  function syncCamUI(mode) {
    camBtn.textContent = camLabels[mode] || '🎥 追随视角';
    showToast(`视角：${camLabels[mode]}`);
  }
  camBtn.addEventListener('click', () => controller.cycleCameraMode());
  controller.onCameraModeChange = syncCamUI;

  // Time-of-Day Presets & Slider
  timePresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setTimeHour(parseFloat(btn.dataset.time));
    });
  });
  timeSlider.addEventListener('input', (e) => {
    setTimeHour(parseFloat(e.target.value));
  });
  setTimeHour(atmosphere.getHour());

  // Rain Weather Toggle
  rainBtn.addEventListener('click', () => {
    const next = !atmosphere.isRainEnabled();
    atmosphere.setRain(next);
    rainBtn.classList.toggle('active', next);
    showToast(next ? '已开启：上海微雨霓虹模式' : '已切换：晴朗大气模式');
  });

  // Audio Soundscape Toggle (syncs city ambience, Diva song & pedestrian Chinese speech)
  audioBtn.addEventListener('click', () => {
    soundEngine.init();
    const next = !soundEngine.enabled;
    soundEngine.setEnabled(next);
    divaSong.setMuted(!next);
    pedestrians?.setAudioEnabled(next);
    audioBtn.classList.toggle('active', next);
    audioBtn.textContent = next ? '🔊 声景' : '🔇 静音';
  });

  // Giant Superstar Diva Summon & Cinematic Full-Body Helicopter Orbit Toggle!
  function syncDivaOrbitUI(isOrbiting) {
    divaGotoBtn.classList.toggle('active', isOrbiting);
    divaGotoBtn.textContent = isOrbiting ? '🚁 正在环绕欣赏 (点击退出)' : '🚁 环绕欣赏 Diva 全身唱跳';
  }
  controller.onDivaOrbitChange = syncDivaOrbitUI;

  function toggleDivaOrbit() {
    if (!giantDiva.isActive()) return;
    soundEngine.init();
    if (controller.isDivaOrbiting()) {
      controller.stopDivaOrbit();
      showToast('已退出环绕模式，恢复自由飞行');
    } else {
      controller.startDivaOrbit(giantDiva);
      showToast('🚁 直升机已进入缓慢环绕视角 · Diva 正在与你眼神互动！');
    }
  }

  // Build 4-Style Diva Song & Dance Selector Buttons
  const trackBtns = [];
  function selectDivaTrack(trackId, announce = true) {
    divaSong.setTrack(trackId);
    const meta = divaSong.getTrackMeta();
    trackBtns.forEach((b) => b.classList.toggle('active', b.dataset.track === meta.id));
    if (announce) {
      showToast(`${meta.shortLabel} · ${meta.genre}`);
    }
  }

  for (const tr of DIVA_TRACKS) {
    const btn = document.createElement('button');
    btn.className = 'diva-track-btn' + (tr.id === divaSong.trackId ? ' active' : '');
    btn.dataset.track = tr.id;
    btn.textContent = tr.shortLabel;
    btn.title = tr.genre;
    btn.addEventListener('click', () => {
      soundEngine.init();
      selectDivaTrack(tr.id, true);
    });
    divaTracksGrid.appendChild(btn);
    trackBtns.push(btn);
  }

  function toggleGiantDiva() {
    soundEngine.init();
    const next = !giantDiva.isActive();
    giantDiva.setActive(next);
    divaBtn.classList.toggle('active', next);
    divaTracksWrap.classList.toggle('hidden', !next);

    if (next) {
      divaBtnLabel.textContent = '巨星 Diva 唱跳巡游中 (点击收起)';
      divaSong.setMuted(!soundEngine.enabled);
      divaSong.start(soundEngine.ctx);
      const meta = divaSong.getTrackMeta();
      showToast(`🎤✨ 摩天女巨星 Diva 降临！当前曲目：${meta.name} (${meta.genre})`);
    } else {
      divaBtnLabel.textContent = '召唤摩天女巨星 Diva';
      divaSong.stop();
      showToast('巨星 Diva 已谢幕离场');
    }
  }

  divaBtn.addEventListener('click', toggleGiantDiva);
  divaGotoBtn.addEventListener('click', toggleDivaOrbit);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyG' && controller.active && e.target.tagName !== 'INPUT') {
      toggleGiantDiva();
    }
  });

  // Photo Mode (hide HUD cleanly)
  let photoMode = false;
  function togglePhotoMode() {
    photoMode = !photoMode;
    hud.classList.toggle('hud-hidden', photoMode);
    restoreHudBtn.classList.toggle('hidden', !photoMode);
  }
  photoBtn.addEventListener('click', togglePhotoMode);
  restoreHudBtn.addEventListener('click', togglePhotoMode);
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyU' && controller.active) togglePhotoMode();
  });

  // Fast Travel Landmarks
  for (const lm of LANDMARKS) {
    const btn = document.createElement('button');
    btn.className = 'tp-btn';
    btn.textContent = lm.name;
    btn.addEventListener('click', () => {
      soundEngine.init();
      controller.teleport(lm.x, lm.y, lm.z, lm.yaw, lm.preferredVehicle);
      showToast(`已传送至：${lm.name}`);
    });
    teleportGrid.appendChild(btn);
  }

  // Interactive Click-to-Teleport Minimap
  const minimap = new Minimap(document.getElementById('minimap-canvas'), (wx, wy, wz, overWater) => {
    soundEngine.init();
    const pref = overWater && controller.mode !== 'heli' ? 'boat' : null;
    controller.teleport(wx, controller.mode === 'heli' ? Math.max(80, controller.position.y) : wy, wz, undefined, pref);
    showToast(overWater ? '已传送至黄浦江水域' : '已传送至选定街区');
  });

  // Compass Cardinal Helper
  function formatHeading(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round(deg / 45) % 8;
    return `${dirs[idx]} ${String(Math.round(deg)).padStart(3, '0')}°`;
  }

  let frameCount = 0;
  let fpsTimer = 0;
  let lastDistrictCheck = 0;

  return {
    update(dt, time, telemetry) {
      speedEl.textContent = telemetry.speedKmh;
      altEl.textContent = `${telemetry.altitude} m`;
      hdgEl.textContent = formatHeading(telemetry.headingDeg);

      frameCount++;
      fpsTimer += dt;
      if (fpsTimer >= 0.5) {
        fpsEl.textContent = Math.round(frameCount / fpsTimer);
        frameCount = 0;
        fpsTimer = 0;
      }

      if (time - lastDistrictCheck > 0.25) {
        lastDistrictCheck = time;
        const info = getDistrictAndNearestPOI(
          controller.position.x,
          controller.position.y,
          controller.position.z
        );
        districtEl.textContent = info.district;
        nearbyEl.textContent = `靠近：${info.nearestName} (${info.nearestDist}m)`;
      }

      minimap.update(controller.position, controller.yaw, giantDiva.isActive() ? giantDiva.getPosition() : null);
    }
  };
}
