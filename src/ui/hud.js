import {
  GROUND_Y,
  LANDMARKS,
  getDistrictAndNearestPOI,
  isInsideQuShuiElevator,
  isInsideClubElevator,
  isInsideWElevator,
  isInsideShanghaiTowerElevator,
  isInsideWalkableBuilding
} from '../world/config.js';
import { VEHICLE_META } from '../vehicles/vehicleController.js';
import { DIVA_TRACKS } from '../audio/divaSong.js';
import { Minimap } from './minimap.js';

export function setupHUD({
  controller,
  atmosphere,
  soundEngine,
  giantDiva,
  divaSong,
  pedestrians,
  qushuiLanting,
  clubGemini,
  wHotel,
  shanghaiTower,
  sightseeingBus,
  lujiazuiBeach,
  xlbCoaster
}) {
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
  const busPanel = document.getElementById('bus-panel');
  const busStatusEl = document.getElementById('bus-status');
  const busStopsGrid = document.getElementById('bus-stops-grid');
  const busDisembarkBtn = document.getElementById('bus-disembark-btn');
  const busCollapseBtn = document.getElementById('bus-collapse-btn');
  const mobileTouchControls = document.getElementById('mobile-touch-controls');
  let nearbyBusStop = null;
  let busPanelCompact = false;

  if (busCollapseBtn) {
    busCollapseBtn.addEventListener('click', () => {
      busPanelCompact = !busPanelCompact;
      busPanel?.classList.toggle('compact', busPanelCompact);
      busCollapseBtn.textContent = busPanelCompact ? '换站 ▴' : '收起 ▾';
    });
  }

  if (sightseeingBus && busStopsGrid) {
    for (const stop of sightseeingBus.stops) {
      const btn = document.createElement('button');
      btn.className = 'bus-stop-btn';
      btn.dataset.stopId = stop.id;
      btn.innerHTML = `<span>${stop.icon}</span><span>${stop.name}</span>`;
      btn.addEventListener('click', () => {
        soundEngine.init();
        const fromId = nearbyBusStop?.id || stop.id;
        if (!sightseeingBus.isRiding() && fromId === stop.id) {
          showToast(`🚌 你已经在「${stop.name}站」啦，请选择其他目的地！`);
          return;
        }
        sightseeingBus.boardAndGoTo(fromId, stop.id, (arrived) => {
          showToast(`🚌 已抵达「${arrived.name}站」！可点击下车或继续前往下一站`);
        });
        if (!controller.isBusRiding()) {
          controller.startBusRide(
            () => sightseeingBus.getUpperDeckSeatTransform(),
            () => {
              if (sightseeingBus.isRiding()) sightseeingBus.disembark();
            }
          );
        }
        // Auto-collapse into a sleek bottom panoramic bar while riding so the view stays 100% clear!
        busPanelCompact = true;
        busPanel?.classList.add('compact');
        if (busCollapseBtn) busCollapseBtn.textContent = '换站 ▴';
        showToast(`🚌 已登上敞篷观光巴士顶层，正在前往：${stop.name}站（可拖动360°观景）`);
      });
      busStopsGrid.appendChild(btn);
    }
    if (busDisembarkBtn) {
      busDisembarkBtn.addEventListener('click', () => {
        const dropPos = sightseeingBus.disembark();
        controller.stopBusRide(dropPos);
        busPanelCompact = false;
        busPanel?.classList.remove('compact');
        showToast('🚶 已下车，祝你游览愉快！');
      });
    }
  }

  const elevatorPanel = document.getElementById('elevator-panel');
  const elevTitleEl = elevatorPanel?.querySelector('.elev-title');
  const elevBtnsWrap = elevatorPanel?.querySelector('.elev-btns');
  let activeElevatorVenue = null;

  const ELEVATOR_MENUS = {
    qushui: {
      title: '曲水兰亭 · 奢华直达电梯',
      floors: [
        { idx: 3, tag: '4F', desc: '奢华SPA · 篝火露台' },
        { idx: 2, tag: '3F', desc: '电竞潮玩 · 主题汗蒸' },
        { idx: 1, tag: '2F', desc: '环球自助 · 阶梯书吧' },
        { idx: 0, tag: '1F', desc: '挑高大堂 · 汤泉浴场' },
        { idx: -1, tag: 'B1', desc: '隐秘尊享 · 私密套房' }
      ]
    },
    club: {
      title: 'Club Gemini · 霓虹观光电梯',
      floors: [
        { idx: 4, tag: '5F', desc: 'Hard Techno · 江景露台' },
        { idx: 3, tag: '4F', desc: 'Melodic Techno 专场' },
        { idx: 2, tag: '3F', desc: '迷宫暗室 · TRANCE' },
        { idx: 1, tag: '2F', desc: '蹦迪舞池 · PRIDE' },
        { idx: 0, tag: '1F', desc: '清吧 Lounge · 入口' },
        { idx: -1, tag: 'B1', desc: '暗红皮革地下室' }
      ]
    },
    w_hotel: {
      title: 'W Shanghai · 云端观光直达电梯',
      floors: [
        { idx: 3, tag: 'Roof', desc: '顶楼停机坪 · 148m 全景' },
        { idx: 2, tag: '48F', desc: '云端客房 · W Sky Suites' },
        { idx: 1, tag: '10F', desc: 'Bonnie & Josh 时尚婚礼殿堂 💒' },
        { idx: 0, tag: 'Lobby', desc: '3层挑高潮堂 · 婚礼海报展示区' }
      ]
    },
    shanghai_tower: {
      title: '上海中心大厦 · 18m/s 超高速电梯',
      floors: [
        { idx: 1, tag: '118F', desc: '上海之巅观光厅 · 546m 全景' },
        { idx: 0, tag: '1F', desc: '挑高迎宾大堂 · VIP 上下车点' }
      ]
    }
  };

  function renderElevatorMenu(venueKey) {
    if (!elevatorPanel || !elevBtnsWrap || activeElevatorVenue === venueKey) return;
    activeElevatorVenue = venueKey;
    const cfg = ELEVATOR_MENUS[venueKey];
    if (elevTitleEl) elevTitleEl.textContent = cfg.title;
    elevBtnsWrap.innerHTML = '';
    for (const fl of cfg.floors) {
      const btn = document.createElement('button');
      btn.className = 'elev-btn';
      btn.dataset.floor = String(fl.idx);
      btn.innerHTML = `<strong>${fl.tag}</strong> <span>${fl.desc}</span>`;
      btn.addEventListener('click', () => {
        soundEngine.init();
        if (venueKey === 'qushui' && qushuiLanting) {
          qushuiLanting.goToFloor(fl.idx);
          showToast(`🛗 曲水兰亭直达电梯：前往 ${fl.tag}`);
        } else if (venueKey === 'club' && clubGemini) {
          clubGemini.goToFloor(fl.idx);
          showToast(`🛗 Club Gemini 电梯：前往 ${fl.tag}`);
        } else if (venueKey === 'w_hotel' && wHotel) {
          const started = wHotel.rideToFloor(
            fl.idx,
            (destPortal) => {
              if (destPortal) {
                controller.teleport(destPortal.x, GROUND_Y + destPortal.y, destPortal.z, destPortal.yaw, 'walk');
              }
              const arriveMsgs = {
                0: '🛗 叮~ 已返回 W 酒店 3层挑高潮堂 & 婚礼海报展示区！',
                1: '💒 叮~ 已抵达 10F Bonnie & Josh 时尚婚礼殿堂！祝两位新人新婚快乐！',
                2: '✨ 叮~ 已抵达 48F W Sky Suites 云端江景套房！',
                3: '🚁 叮~ 已抵达 148m 顶楼停机坪！'
              };
              showToast(arriveMsgs[fl.idx] || `🛗 W 酒店室内观光电梯：已抵达 ${fl.tag}`);
            },
            (curFloor, targetFloor, goingUp) => {
              showToast(
                goingUp
                  ? `🛗 W 酒店高速电梯上升中… 当前 ${curFloor}F（前往 ${fl.tag}）`
                  : `🛗 W 酒店高速电梯下降中… 当前 ${curFloor}F（前往 ${fl.tag}）`
              );
            }
          );
          if (started) {
            showToast(`🛗 电梯门正在关闭… 前往 ${fl.tag}`);
          } else {
            showToast(`🛗 您当前已在 ${fl.tag}，或电梯正在运行中！`);
          }
        } else if (venueKey === 'shanghai_tower' && shanghaiTower) {
          const started = shanghaiTower.rideToFloor(
            fl.idx,
            (destPortal) => {
              if (destPortal) {
                controller.teleport(destPortal.x, GROUND_Y + destPortal.y, destPortal.z, destPortal.yaw, 'walk');
              }
              showToast(
                fl.idx === 1
                  ? '✨ 已抵达 118F 上海之巅观光厅（546m）· 360° 俯瞰黄浦江与陆家嘴天际线！'
                  : '🛗 已返回上海中心大厦 1F 挑高迎宾大堂！'
              );
            },
            (floorNum, meters, goingUp) => {
              showToast(
                goingUp
                  ? `🛗 18m/s 超高速上升中… 当前 ${floorNum}F（垂直高度 ${meters}m / 546m）`
                  : `🛗 18m/s 高速下降中… 当前 ${floorNum}F（垂直高度 ${meters}m）`
              );
            }
          );
          if (!started) {
            showToast(`🛗 您当前已在 ${fl.tag}，请选择另一楼层！`);
          }
        }
      });
      elevBtnsWrap.appendChild(btn);
    }
  }

  const b1MenuPanel = document.getElementById('b1-menu-panel');
  const b1MenuDismiss = document.getElementById('b1-menu-dismiss');
  const cinemaFadeOverlay = document.getElementById('cinema-fade-overlay');
  const cinemaFadeText = document.getElementById('cinema-fade-text');
  let b1MenuDismissedThisVisit = false;

  if (b1MenuPanel && qushuiLanting) {
    b1MenuPanel.querySelectorAll('.b1-pkg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pkgName = btn.dataset.pkg;
        const roomIdx = parseInt(btn.dataset.room, 10) || 0;
        b1MenuPanel.classList.add('hidden');
        b1MenuDismissedThisVisit = true;
        showToast(`🕯️ 服务员已为您引路，正在前往「${pkgName}」专属套房……`);
        qushuiLanting.startB1Experience(
          pkgName,
          roomIdx,
          controller,
          (opacity, caption) => {
            if (cinemaFadeOverlay) {
              cinemaFadeOverlay.style.opacity = String(opacity);
              cinemaFadeOverlay.style.pointerEvents = opacity > 0.05 ? 'auto' : 'none';
            }
            if (cinemaFadeText) cinemaFadeText.textContent = caption || '';
          },
          (finishMsg) => {
            b1MenuDismissedThisVisit = false;
            showToast(finishMsg || `✨ 「${pkgName}」尊享体验已圆满结束，欢迎回到 1F 迎宾大堂！`);
          }
        );
      });
    });
    if (b1MenuDismiss) {
      b1MenuDismiss.addEventListener('click', () => {
        b1MenuDismissedThisVisit = true;
        b1MenuPanel.classList.add('hidden');
      });
    }
  }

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

  // Desktop & Mobile Minimap Collapse Toggle (collapsed by default on all viewports!)
  const minimapHideBtn = document.getElementById('minimap-hide-btn');
  let minimapCollapsed = true;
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
    if (!controller.active || !lujiazuiBeach || e.target.tagName === 'INPUT') return;
    if (e.code === 'KeyE' && controller.mode === 'walk') {
      if (xlbCoaster && (xlbCoaster.isRiding?.() || xlbCoaster.isNearBoarding?.(controller.position))) {
        const resC = xlbCoaster.toggleRide(controller.position, controller);
        if (resC) showToast(resC.message);
        return;
      }
      if (wHotel && wHotel.isWeddingPromptActive?.(controller.position)) {
        const resW = wHotel.acceptWeddingGuide(controller);
        if (resW) showToast(resW.message);
        return;
      }
      const res = lujiazuiBeach?.toggleInteract(controller.position, controller);
      if (res) showToast(res.message);
    } else if (
      lujiazuiBeach.isRelaxing() &&
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)
    ) {
      lujiazuiBeach.stopRelax(controller);
    }
  });

  // Fast Travel Landmarks (Categorized, Icon-Badged & Filterable!)
  const tpTabsWrap = document.getElementById('tp-tabs');
  const tpTabBtns = tpTabsWrap ? Array.from(tpTabsWrap.querySelectorAll('.tp-tab')) : [];
  const TP_META = {
    coachella: { cat: 'limited', icon: '🎡', name: '科切拉音乐节', tag: '浦东滨江户外草坪' },
    legend_cruise: { cat: 'limited', icon: '🚢', name: '海洋传奇号', tag: '北外滩邮轮港' },
    lujiazui_beach: { cat: 'landmark', icon: '🏖️', name: '陆家嘴天体沙滩', tag: '迈阿密风·Beach Club' },
    mobius_bridge: { cat: 'landmark', icon: '🌌', name: '莫比乌斯星环大桥', tag: '浦东↔浦西·星环拱桥' },
    starlight_park: { cat: 'landmark', icon: '🎡', name: '星光摩天轮街区', tag: '102m摩天轮·涂鸦·喷泉' },
    xlb_coaster: { cat: 'landmark', icon: '🥟', name: '小笼包102m过山车', tag: '竹蒸笼·垂直过山车' },
    qushui: { cat: 'indoor', icon: '🛁', name: '曲水兰亭', tag: '4F 汤泉·自助·电梯' },
    shanghai_tower_lobby: { cat: 'indoor', icon: '🏙️', name: '上海中心大堂', tag: '118F 上海之巅 546m' },
    hongqiao_t2: { cat: 'indoor', icon: '🛫', name: '虹桥T2航站楼', tag: '2F 出发 · 1F 到达' },
    w_hotel_lobby: { cat: 'indoor', icon: '✨', name: 'W酒店潮堂', tag: '3F 挑高·WOOBAR' },
    club_gemini: { cat: 'indoor', icon: '🌈', name: 'Club Gemini', tag: 'B1–5F 夜店·电梯' },
    daimaru: { cat: 'indoor', icon: '🛍️', name: '大丸百货', tag: '6F 螺旋中庭' },
    bund: { cat: 'landmark', icon: '🌉', name: '外滩观景台', tag: '万国建筑博览' },
    pearl: { cat: 'landmark', icon: '🗼', name: '东方明珠塔', tag: '浦东滨江地标' },
    lujiazui: { cat: 'landmark', icon: '🏢', name: '陆家嘴核心', tag: '金融城三件套' },
    nanjing: { cat: 'landmark', icon: '🚶', name: '南京路步行街', tag: '中华商业街' },
    hongqiao: { cat: 'landmark', icon: '✈️', name: '虹桥观机台', tag: 'T2 航班起降' },
    w_hotel: { cat: 'action', icon: '🚁', name: 'W酒店停机坪', tag: '148m 顶楼降落' },
    sky: { cat: 'action', icon: '☁️', name: '高空云端', tag: '黄浦江全景俯瞰' },
    swfc_hole: { cat: 'action', icon: '⚡', name: '穿行环球中心', tag: '开瓶器高空穿洞' },
    nanpu: { cat: 'action', icon: '🌀', name: '南浦盘旋桥', tag: '双环引桥疾驰' },
    yanan_dragon: { cat: 'action', icon: '🐉', name: '延安龙柱', tag: '高架快速路' },
    river: { cat: 'action', icon: '🚤', name: '黄浦江江心', tag: '江面游艇巡航' },
    bund_pier: { cat: 'action', icon: '⚓', name: '外滩游船码头', tag: '浦江码头' }
  };
  const TP_GROUPS = [
    { key: 'limited', title: '限时体验 · LIMITED EVENTS' },
    { key: 'indoor', title: '可步入室内空间 · INDOOR' },
    { key: 'landmark', title: '上海城市地标 · LANDMARKS' },
    { key: 'action', title: '高空飞跃与驾航 · FLY & DRIVE' }
  ];

  let activeTpCat = 'all';
  let activeTpId = null;

  function renderTeleportList(filterCat = 'all') {
    activeTpCat = filterCat;
    teleportGrid.innerHTML = '';
    const groupsToShow = filterCat === 'all' ? TP_GROUPS : TP_GROUPS.filter((g) => g.key === filterCat);

    for (const grp of groupsToShow) {
      const items = LANDMARKS.filter((lm) => (TP_META[lm.id]?.cat || 'landmark') === grp.key);
      if (items.length === 0) continue;

      const sec = document.createElement('div');
      sec.className = 'tp-group';
      if (filterCat === 'all') {
        const lbl = document.createElement('div');
        lbl.className = 'tp-group-label';
        lbl.textContent = grp.title;
        sec.appendChild(lbl);
      }

      const grid = document.createElement('div');
      grid.className = 'tp-group-grid';
      for (const lm of items) {
        const meta = TP_META[lm.id] || { cat: 'landmark', icon: '📍', name: lm.name, tag: lm.en || '' };
        const btn = document.createElement('button');
        btn.className = 'tp-btn' + (activeTpId === lm.id ? ' active' : '');
        btn.dataset.cat = meta.cat;
        btn.innerHTML = `<span class="tp-icon">${meta.icon}</span><span class="tp-info"><span class="tp-name">${meta.name}</span><span class="tp-tag">${meta.tag}</span></span>`;
        btn.addEventListener('click', () => {
          soundEngine.init();
          activeTpId = lm.id;
          controller.teleport(lm.x, lm.y, lm.z, lm.yaw, lm.preferredVehicle);
          teleportGrid.querySelectorAll('.tp-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          if (isCompactViewport()) setMenuCollapsed(true);
          showToast(`已传送至：${lm.name}`);
        });
        grid.appendChild(btn);
      }
      sec.appendChild(grid);
      teleportGrid.appendChild(sec);
    }
  }

  tpTabBtns.forEach((tab) => {
    tab.addEventListener('click', () => {
      tpTabBtns.forEach((t) => t.classList.toggle('active', t === tab));
      renderTeleportList(tab.dataset.cat);
    });
  });
  renderTeleportList('all');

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
          (controller.isBusRiding() ||
            isInsideWalkableBuilding(controller.position.x, controller.position.y, controller.position.z, 0.25));
        vehicleDock.classList.toggle('hidden', insideBuilding);
      }

      if (busPanel && sightseeingBus) {
        const isRiding = sightseeingBus.isRiding();
        nearbyBusStop = isRiding ? null : sightseeingBus.getNearbyStop(controller.position);
        const showBusPanel = controller.active && (isRiding || Boolean(nearbyBusStop));
        busPanel.classList.toggle('hidden', !showBusPanel);
        if (!isRiding && busPanelCompact) {
          busPanelCompact = false;
          busPanel.classList.remove('compact');
        }
        if (mobileTouchControls) {
          mobileTouchControls.style.visibility = isRiding ? 'hidden' : '';
        }
        if (showBusPanel) {
          const rs = sightseeingBus.getRideState();
          if (busCollapseBtn) {
            busCollapseBtn.classList.toggle('hidden', !isRiding);
            busCollapseBtn.textContent = busPanelCompact ? '换站 ▴' : '收起 ▾';
          }
          if (busStatusEl) {
            if (isRiding && rs.targetStop) {
              busStatusEl.textContent =
                rs.remainingMeters > 5
                  ? `敞篷观光 → ${rs.targetStop.name}（${rs.remainingMeters}m）`
                  : `已停靠：${rs.targetStop.name}站 · 可下车或换站`;
            } else if (nearbyBusStop) {
              busStatusEl.textContent = `当前站台：${nearbyBusStop.name}站 · 选择目的地立即上车`;
            }
          }
          if (busDisembarkBtn) busDisembarkBtn.classList.toggle('hidden', !isRiding);
          busStopsGrid?.querySelectorAll('.bus-stop-btn').forEach((b) => {
            const sid = b.dataset.stopId;
            b.classList.toggle('active', Boolean(isRiding && rs.targetStop?.id === sid));
            b.classList.toggle('here', Boolean(!isRiding && nearbyBusStop?.id === sid));
          });
        }
      }

      if (elevatorPanel) {
        const inQsElev =
          qushuiLanting &&
          controller.active &&
          controller.mode === 'walk' &&
          isInsideQuShuiElevator(controller.position.x, controller.position.z, 0.45);
        const inClubElev =
          clubGemini &&
          controller.active &&
          controller.mode === 'walk' &&
          isInsideClubElevator(controller.position.x, controller.position.z, 0.45);
        const inWElev =
          wHotel &&
          controller.active &&
          controller.mode === 'walk' &&
          isInsideWElevator(controller.position.x, controller.position.z, 0.45, controller.position.y);
        const inSTElev =
          shanghaiTower &&
          controller.active &&
          controller.mode === 'walk' &&
          isInsideShanghaiTowerElevator(controller.position.x, controller.position.z, 0.45, controller.position.y);
        const venueKey = inQsElev ? 'qushui' : inClubElev ? 'club' : inWElev ? 'w_hotel' : inSTElev ? 'shanghai_tower' : null;
        elevatorPanel.classList.toggle('hidden', !venueKey);
        if (venueKey) {
          renderElevatorMenu(venueKey);
          const st =
            venueKey === 'qushui'
              ? qushuiLanting.getElevatorState()
              : venueKey === 'club'
                ? clubGemini.getElevatorState()
                : venueKey === 'w_hotel'
                  ? wHotel.getElevatorState()
                  : shanghaiTower.getElevatorState();
          elevBtnsWrap?.querySelectorAll('.elev-btn').forEach((b) => {
            b.classList.toggle('active', parseInt(b.dataset.floor, 10) === st.targetFloor);
          });
        }
      }

      if (b1MenuPanel && qushuiLanting) {
        const inB1 =
          controller.active &&
          controller.mode === 'walk' &&
          !qushuiLanting.isB1Escorting() &&
          !isInsideQuShuiElevator(controller.position.x, controller.position.z, 0.6) &&
          controller.position.y < -1.0 &&
          Math.abs(controller.position.x - -222) <= 40 &&
          Math.abs(controller.position.z - 374) <= 34;
        if (!inB1) {
          b1MenuDismissedThisVisit = false;
          b1MenuPanel.classList.add('hidden');
        } else if (!b1MenuDismissedThisVisit) {
          b1MenuPanel.classList.remove('hidden');
        }
      }

      if (xlbCoaster && vehicleHintEl && controller.active && controller.mode === 'walk') {
        if (xlbCoaster.isRiding?.()) {
          vehicleHintEl.textContent = '🎢 正在乘坐 102m 爆汁小笼包极速过山车！按 E 随时下车';
        } else if (xlbCoaster.isNearBoarding?.(controller.position)) {
          vehicleHintEl.textContent = '🥟 抵达竹蒸笼发车站 · 按 E 登上 102m 爆汁小笼包极速过山车！';
        }
      }
      if (wHotel && vehicleHintEl && controller.active && controller.mode === 'walk') {
        if (wHotel.isWeddingPromptActive?.(controller.position)) {
          vehicleHintEl.textContent = '💒 婚礼专员询问：是否来参加 Bonnie & Josh 的婚礼盛宴？按 E 确认并随她前往 10F 婚礼殿堂！';
        }
      }
      if (lujiazuiBeach && vehicleHintEl && controller.active && controller.mode === 'walk') {
        if (lujiazuiBeach.isRelaxing()) {
          vehicleHintEl.textContent = '🌴 正在享受迈阿密海滨时光 · 按 E 或 WASD 起身';
        } else {
          const spot = lujiazuiBeach.getNearestInteractable(controller.position);
          if (spot) {
            vehicleHintEl.textContent = `🏖️ ${spot.label}`;
          }
        }
      }

      if (!minimapCollapsed) {
        minimap.update(controller.position, controller.yaw, giantDiva.isActive() ? giantDiva.getPosition() : null);
      }
    }
  };
}
