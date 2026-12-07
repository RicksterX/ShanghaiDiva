import { LANDMARKS, getDistrictAndNearestPOI, isInsideQuShuiElevator, isInsideWalkableBuilding } from '../world/config.js';
import { VEHICLE_META } from '../vehicles/vehicleController.js';
import { DIVA_TRACKS } from '../audio/divaSong.js';
import { Minimap } from './minimap.js';

export function setupHUD({ controller, atmosphere, soundEngine, giantDiva, divaSong, pedestrians, qushuiLanting }) {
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
  const quickDivaBtn = document.getElementById('quick-diva-btn');
  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const menuToggleIcon = document.getElementById('menu-toggle-icon');
  const menuToggleText = document.getElementById('menu-toggle-text');
  const menuDrawer = document.getElementById('menu-drawer');
  const minimapToggleBtn = document.getElementById('minimap-toggle-btn');
  const minimapWrap = document.getElementById('minimap-wrap');
  const touchJoystick = document.getElementById('touch-joystick');
  const joystickKnob = document.getElementById('joystick-knob');
  const touchUpBtn = document.getElementById('touch-up-btn');
  const touchDownBtn = document.getElementById('touch-down-btn');
  const touchBoostBtn = document.getElementById('touch-boost-btn');
  const touchHornBtn = document.getElementById('touch-horn-btn');
  const toastEl = document.getElementById('toast');
  const gtaHeatBar = document.getElementById('gta-heat-bar');
  const heatLabelEl = document.getElementById('heat-label');
  const heatStarEls = Array.from(document.querySelectorAll('#heat-stars .h-star'));
  const gtaBannerEl = document.getElementById('gta-district-banner');
  const gtaBannerEnEl = document.getElementById('gta-banner-en');
  const gtaBannerCnEl = document.getElementById('gta-banner-cn');
  const elevatorPanel = document.getElementById('elevator-panel');
  const elevBtns = Array.from(document.querySelectorAll('.elev-btn'));

  elevBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = parseInt(btn.dataset.floor, 10);
      if (!Number.isNaN(f) && qushuiLanting) {
        soundEngine.init();
        qushuiLanting.goToFloor(f);
        showToast(`🛗 曲水兰亭直达电梯：前往 ${f + 1}F`);
      }
    });
  });

  const isCompactViewport = () => window.innerWidth <= 860;

  // One-Tap Collapsible Menu Bar (auto-collapsed on phones for clean full-screen 3D view!)
  let menuCollapsed = isCompactViewport();
  function setMenuCollapsed(collapsed) {
    menuCollapsed = collapsed;
    menuDrawer.classList.toggle('collapsed', collapsed);
    menuToggleBtn.classList.toggle('is-collapsed', collapsed);
    menuToggleBtn.setAttribute('aria-expanded', String(!collapsed));
    menuToggleIcon.textContent = collapsed ? '☰' : '✕';
    menuToggleText.textContent = collapsed ? '菜单' : '收起';
  }
  setMenuCollapsed(menuCollapsed);
  menuToggleBtn.addEventListener('click', () => setMenuCollapsed(!menuCollapsed));

  // Desktop & Mobile Minimap Collapse Toggle (button + footer hide button)
  const minimapHideBtn = document.getElementById('minimap-hide-btn');
  let minimapCollapsed = isCompactViewport();
  function setMinimapCollapsed(collapsed) {
    minimapCollapsed = collapsed;
    minimapWrap.classList.toggle('collapsed', collapsed);
    minimapToggleBtn.classList.toggle('collapsed', collapsed);
    minimapToggleBtn.title = collapsed ? '展开雷达小地图' : '隐藏雷达小地图';
  }
  setMinimapCollapsed(minimapCollapsed);
  minimapToggleBtn.addEventListener('click', () => setMinimapCollapsed(!minimapCollapsed));
  if (minimapHideBtn) {
    minimapHideBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMinimapCollapsed(true);
    });
  }

  const vehicleDock = document.getElementById('vehicle-dock');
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
    showToast(
      isCompactViewport()
        ? '欢迎来到上海 · 单指拖拽转动视角，左下摇杆移动'
        : '欢迎来到上海 · 按 1-5 随时切换交通工具'
    );
  });

  // Vehicle Dock bindings + Context-Aware Mobile Action Buttons
  function syncTouchButtonsForVehicle(mode) {
    if (mode === 'heli') {
      touchUpBtn.classList.remove('hidden');
      touchUpBtn.textContent = '⬆️';
      touchDownBtn.classList.remove('hidden');
      touchHornBtn.textContent = '📣';
    } else if (mode === 'car') {
      touchUpBtn.classList.remove('hidden');
      touchUpBtn.textContent = '🛑';
      touchDownBtn.classList.add('hidden');
      touchHornBtn.textContent = '📣';
    } else if (mode === 'walk') {
      touchUpBtn.classList.remove('hidden');
      touchUpBtn.textContent = '⬆️';
      touchDownBtn.classList.add('hidden');
      touchHornBtn.textContent = '📣';
    } else if (mode === 'bike') {
      touchUpBtn.classList.add('hidden');
      touchDownBtn.classList.add('hidden');
      touchHornBtn.textContent = '🔔';
    } else {
      touchUpBtn.classList.add('hidden');
      touchDownBtn.classList.add('hidden');
      touchHornBtn.textContent = '📣';
    }
  }
  syncTouchButtonsForVehicle(controller.mode);

  function syncVehicleUI(mode) {
    vehicleBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.vehicle === mode);
    });
    syncTouchButtonsForVehicle(mode);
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
      if (isCompactViewport()) setMenuCollapsed(true);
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
    btn.className =
      'diva-track-btn' +
      (tr.featured ? ' featured' : '') +
      (tr.id === divaSong.trackId ? ' active' : '');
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
    quickDivaBtn.classList.toggle('active', next);
    divaTracksWrap.classList.toggle('hidden', !next);

    if (next) {
      divaBtnLabel.textContent = '巨星 Diva 唱跳巡游中 (点击收起)';
      divaSong.setMuted(!soundEngine.enabled);
      divaSong.start(soundEngine.ctx);
      const meta = divaSong.getTrackMeta();
      showToast(`🎤✨ 摩天女巨星 Diva 降临！当前曲目：${meta.name}`);
    } else {
      divaBtnLabel.textContent = '召唤摩天女巨星 Diva';
      divaSong.stop();
      showToast('巨星 Diva 已谢幕离场');
    }
  }

  divaBtn.addEventListener('click', toggleGiantDiva);
  quickDivaBtn.addEventListener('click', toggleGiantDiva);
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
      if (isCompactViewport()) setMenuCollapsed(true);
      showToast(`已传送至：${lm.name}`);
    });
    teleportGrid.appendChild(btn);
  }

  // =========================================================================
  // MOBILE VIRTUAL JOYSTICK & TOUCH ACTION BUTTONS (Dual-Thumb Independent!)
  // =========================================================================
  let joyTouchId = null;
  let joyMouseDown = false;
  const maxJoyR = 36;

  function updateJoystickFromClient(clientX, clientY) {
    const rect = touchJoystick.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxJoyR) {
      dx = (dx / dist) * maxJoyR;
      dy = (dy / dist) * maxJoyR;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    // Up (-dy) = forward (+1), Left (-dx) = turn left (+1) matching WASD!
    controller.setTouchStick(-dy / maxJoyR, -dx / maxJoyR);
  }

  function resetJoystick() {
    joyTouchId = null;
    joyMouseDown = false;
    joystickKnob.style.transform = 'translate(0px, 0px)';
    controller.setTouchStick(0, 0);
  }

  touchJoystick.addEventListener(
    'touchstart',
    (e) => {
      e.stopPropagation();
      if (joyTouchId === null && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        joyTouchId = t.identifier;
        updateJoystickFromClient(t.clientX, t.clientY);
      }
    },
    { passive: true }
  );

  touchJoystick.addEventListener(
    'touchmove',
    (e) => {
      e.stopPropagation();
      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i];
        if (t.identifier === joyTouchId) {
          e.preventDefault();
          updateJoystickFromClient(t.clientX, t.clientY);
          break;
        }
      }
    },
    { passive: false }
  );

  const onJoyTouchEnd = (e) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchId) {
        resetJoystick();
        break;
      }
    }
  };
  touchJoystick.addEventListener('touchend', onJoyTouchEnd, { passive: true });
  touchJoystick.addEventListener('touchcancel', onJoyTouchEnd, { passive: true });

  // Pointer/mouse fallback on joystick for testing in desktop mobile emulator
  touchJoystick.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    joyMouseDown = true;
    updateJoystickFromClient(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', (e) => {
    if (joyMouseDown) updateJoystickFromClient(e.clientX, e.clientY);
  });
  window.addEventListener('mouseup', () => {
    if (joyMouseDown) resetJoystick();
  });

  // Helper to bind holdable touch action buttons (Boost, Up/Jump/Brake, Down)
  function bindHoldButton(btn, onChange) {
    const down = (e) => {
      e.stopPropagation();
      e.preventDefault();
      btn.classList.add('pressed');
      onChange(true);
    };
    const up = (e) => {
      e.stopPropagation();
      btn.classList.remove('pressed');
      onChange(false);
    };
    btn.addEventListener('touchstart', down, { passive: false });
    btn.addEventListener('touchend', up, { passive: true });
    btn.addEventListener('touchcancel', up, { passive: true });
    btn.addEventListener('mousedown', down);
    btn.addEventListener('mouseup', up);
    btn.addEventListener('mouseleave', up);
  }

  bindHoldButton(touchBoostBtn, (on) => controller.setTouchAction('boost', on));
  bindHoldButton(touchUpBtn, (on) => {
    controller.setTouchAction('space', on);
    controller.setTouchAction('ascend', on);
  });
  bindHoldButton(touchDownBtn, (on) => controller.setTouchAction('descend', on));

  touchHornBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    soundEngine.triggerHorn(controller.mode);
  });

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
  let lastBannerKey = '';
  let bannerHideTimer = null;
  let heatLevel = 0; // 0..5 floating GTA 6 Neon Heat Stars

  function resolveGtaBanner(districtText) {
    if (districtText.includes('曲水兰亭')) return { key: 'qushui', en: 'QU SHUI LAN TING', cn: '南外滩 · 曲水兰亭 4F 奢华汤泉' };
    if (districtText.includes('大丸百货')) return { key: 'daimaru', en: 'DAIMARU MALL', cn: '南京东路 · 新世界大丸百货' };
    if (districtText.includes('W酒店')) return { key: 'whotel', en: 'W SHANGHAI', cn: '北外滩 · W酒店顶楼停机坪' };
    if (districtText.includes('Club Gemini')) return { key: 'club', en: 'CLUB GEMINI', cn: 'JR LIFESTYLE · 魔都夜生活地标' };
    if (districtText.includes('虹桥')) return { key: 'sha', en: 'HONGQIAO INTL', cn: '上海虹桥国际机场 T2' };
    if (districtText.includes('陆家嘴')) return { key: 'ljz', en: 'LUJIAZUI CBD', cn: '浦东 · 陆家嘴天际线金融城' };
    if (districtText.includes('外滩万国')) return { key: 'bund', en: 'THE BUND', cn: '浦西 · 外滩万国建筑博览群' };
    if (districtText.includes('南京东路')) return { key: 'nanjing', en: 'NANJING ROAD', cn: '浦西 · 南京东路步行街商圈' };
    if (districtText.includes('黄浦江')) return { key: 'huangpu', en: 'HUANGPU RIVER', cn: '黄浦江 · 魔都黄金水道' };
    if (districtText.includes('北外滩')) return { key: 'northbund', en: 'NORTH BUND', cn: '浦西 · 北外滩滨江片区' };
    return null;
  }

  function showGtaBanner(en, cn) {
    if (!gtaBannerEl) return;
    gtaBannerEnEl.textContent = en;
    gtaBannerCnEl.textContent = cn;
    gtaBannerEl.classList.add('show');
    clearTimeout(bannerHideTimer);
    bannerHideTimer = setTimeout(() => gtaBannerEl.classList.remove('show'), 3200);
  }

  return {
    update(dt, time, telemetry) {
      speedEl.textContent = telemetry.speedKmh;
      altEl.textContent = `${telemetry.altitude} m`;
      hdgEl.textContent = formatHeading(telemetry.headingDeg);

      // Update GTA 6 Neon Heat / Party Stars (★ ★ ★ ★ ★)
      if (giantDiva.isActive()) {
        heatLevel = Math.min(5, heatLevel + dt * 2.5);
      } else if (telemetry.isDrifting) {
        heatLevel = Math.min(5, heatLevel + dt * 1.15);
      } else if (telemetry.isBoosting && telemetry.speedKmh > 120) {
        heatLevel = Math.min(5, heatLevel + dt * 0.55);
      } else if (controller.mode === 'heli' && telemetry.altitude < 45 && telemetry.speedKmh > 90) {
        heatLevel = Math.min(4, heatLevel + dt * 0.45);
      } else {
        heatLevel = Math.max(0, heatLevel - dt * 0.22);
      }
      const stars = Math.min(5, Math.ceil(heatLevel - 0.15));
      if (gtaHeatBar) {
        gtaHeatBar.classList.toggle('hidden', stars <= 0);
        if (stars > 0) {
          heatLabelEl.textContent = giantDiva.isActive() ? 'DIVA RAVE' : stars >= 4 ? 'MAX HEAT' : 'HEAT';
          for (let i = 0; i < heatStarEls.length; i++) {
            const lit = i < stars;
            heatStarEls[i].classList.toggle('lit', lit);
            heatStarEls[i].classList.toggle('max-pulse', lit && stars === 5);
          }
        }
      }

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

        if (controller.active) {
          const banner = resolveGtaBanner(info.district);
          if (banner && banner.key !== lastBannerKey) {
            lastBannerKey = banner.key;
            showGtaBanner(banner.en, banner.cn);
          }
        }
      }

      if (vehicleDock) {
        const insideBuilding =
          controller.active &&
          isInsideWalkableBuilding(controller.position.x, controller.position.y, controller.position.z, 0.25);
        vehicleDock.classList.toggle('hidden', insideBuilding);
      }

      if (elevatorPanel && qushuiLanting) {
        const inElev =
          controller.active &&
          controller.mode === 'walk' &&
          isInsideQuShuiElevator(controller.position.x, controller.position.z, 0.45);
        elevatorPanel.classList.toggle('hidden', !inElev);
        if (inElev) {
          const st = qushuiLanting.getElevatorState();
          elevBtns.forEach((b) => {
            b.classList.toggle('active', parseInt(b.dataset.floor, 10) === st.targetFloor);
          });
        }
      }

      if (!minimapCollapsed) {
        minimap.update(controller.position, controller.yaw, giantDiva.isActive() ? giantDiva.getPosition() : null);
      }
    }
  };
}
