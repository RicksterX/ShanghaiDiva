import * as THREE from 'three';
import {
  WORLD_HALF,
  GROUND_Y,
  WATER_Y,
  CLUB_GEMINI,
  DAIMARU,
  W_HOTEL,
  SHANGHAI_TOWER,
  QUSHUI,
  SPECTRA_TOWER,
  getQuShuiLevelY,
  isInsideClubGemini,
  isInsideDaimaru,
  isInsideQuShui,
  isInsideWHotelLobby,
  isInsideWHotel48F,
  isInsideWElevator,
  isInsideShanghaiTowerLobby,
  isInsideShanghaiTower118F,
  isInsideHongqiaoTerminal,
  isInsideJRResidence,
  isInsideWalkableBuilding,
  getRiverBanks,
  isOverWater,
  getSupportHeight,
  buildingColliders
} from '../world/config.js';
import { createVehicleModels } from './vehicleModels.js';

export const VEHICLE_META = {
  walk: {
    name: '步行漫游',
    maxSpeed: 7.5,
    boostSpeed: 13.5,
    accel: 28,
    camDist: 7.4,
    camHeight: 3.2,
    hint: '<kbd>Space</kbd> 跳跃 &nbsp; <kbd>Shift</kbd> 慢跑 &nbsp; <kbd>V</kbd> 切换视角'
  },
  bike: {
    name: '共享单车',
    maxSpeed: 16,
    boostSpeed: 24,
    accel: 18,
    camDist: 9.6,
    camHeight: 3.8,
    hint: '<kbd>H</kbd> 车铃叮叮 &nbsp; <kbd>Shift</kbd> 冲刺蹬车 &nbsp; <kbd>V</kbd> 切换视角'
  },
  car: {
    name: '电动超跑',
    maxSpeed: 42,
    boostSpeed: 68,
    accel: 28,
    camDist: 14.8,
    camHeight: 5.2,
    hint: '<kbd>Space</kbd> 手刹漂移 &nbsp; <kbd>Shift</kbd> 氮气加速 &nbsp; <kbd>H</kbd> 鸣笛'
  },
  boat: {
    name: '黄浦江游艇',
    maxSpeed: 28,
    boostSpeed: 42,
    accel: 15,
    camDist: 20.5,
    camHeight: 7.0,
    hint: '<kbd>Shift</kbd> 全速巡航 &nbsp; <kbd>H</kbd> 汽笛 &nbsp; 畅游黄浦江两岸'
  },
  heli: {
    name: '观光直升机',
    maxSpeed: 54,
    boostSpeed: 88,
    accel: 34,
    camDist: 27.0,
    camHeight: 9.2,
    hint: '<kbd>Space</kbd>/<kbd>E</kbd> 上升 &nbsp; <kbd>Q</kbd>/<kbd>C</kbd> 下降 &nbsp; <kbd>Shift</kbd> 疾飞'
  }
};

export class VehicleController {
  constructor(scene, camera, domElement, soundEngine) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.soundEngine = soundEngine;

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.models = createVehicleModels();
    for (const key of Object.keys(this.models)) {
      this.models[key].group.visible = false;
      this.root.add(this.models[key].group);
    }

    // Player spatial state (starts on The Bund facing East across Huangpu River toward Lujiazui!)
    this.mode = 'car';
    this.position = new THREE.Vector3(-162, GROUND_Y, 15);
    this.yaw = Math.PI * 0.52;
    this.velocity = new THREE.Vector3();
    this.speed = 0;
    this.vy = 0;
    this.steer = 0;

    // Camera state
    this.cameraMode = 'chase'; // 'chase' | 'first' | 'orbit'
    this.camYawOffset = 0;
    this.camPitch = 0.24;
    this.camDistScale = 1.0;
    this.camPos = new THREE.Vector3(-174, 8, 15);
    this.camLook = new THREE.Vector3(-145, 5, 15);
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    // Input state (Keyboard + Mobile Touchscreen Virtual Joystick & Action Buttons)
    this.keys = new Set();
    this.touchInput = {
      fwd: 0,
      turn: 0,
      boost: false,
      ascend: false,
      descend: false,
      space: false
    };
    this.active = false; // becomes true once user clicks "Start Exploring"

    // Touch camera drag & pinch-zoom state
    this.cameraTouchId = null;
    this.lastTouchX = 0;
    this.lastTouchY = 0;
    this.pinchStartDist = 0;
    this.pinchStartScale = 1.0;

    // Cinematic Helicopter Orbit Mode around Giant Diva
    this.divaOrbitTarget = null;
    this.busRideGetter = null;
    this.onBusDisembark = null;
    this.divaOrbitAngle = 0;
    this.divaOrbitRadius = 295;
    this.onDivaOrbitChange = null;

    this._bindEvents();
    this.setVehicle('car', true);
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      this.keys.add(e.code);

      if (!this.active) return;

      if (e.code === 'Digit1') this.setVehicle('walk');
      else if (e.code === 'Digit2') this.setVehicle('bike');
      else if (e.code === 'Digit3') this.setVehicle('car');
      else if (e.code === 'Digit4') this.setVehicle('boat');
      else if (e.code === 'Digit5') this.setVehicle('heli');
      else if (e.code === 'KeyV') this.cycleCameraMode();
      else if (e.code === 'KeyH' || e.code === 'KeyB') {
        this.soundEngine?.triggerHorn(this.mode);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    this.domElement.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this.camYawOffset -= dx * 0.0055;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0045, -0.12, 1.15);
    });

    this.domElement.addEventListener(
      'wheel',
      (e) => {
        this.camDistScale = THREE.MathUtils.clamp(this.camDistScale + e.deltaY * 0.0008, 0.55, 2.4);
      },
      { passive: true }
    );

    // =========================================================================
    // TOUCHSCREEN CAMERA CONTROLS (Single-Finger Drag Look + Two-Finger Pinch Zoom)
    // =========================================================================
    this.domElement.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1 && this.cameraTouchId === null) {
          const t = e.touches[0];
          this.cameraTouchId = t.identifier;
          this.lastTouchX = t.clientX;
          this.lastTouchY = t.clientY;
          this.isDragging = true;
        } else if (e.touches.length >= 2) {
          // Two-finger pinch-to-zoom!
          const t0 = e.touches[0];
          const t1 = e.touches[1];
          this.pinchStartDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          this.pinchStartScale = this.camDistScale;
          this.isDragging = true;
        }
      },
      { passive: true }
    );

    this.domElement.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length >= 2 && this.pinchStartDist > 0) {
          e.preventDefault();
          const t0 = e.touches[0];
          const t1 = e.touches[1];
          const curDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          if (curDist > 10) {
            const ratio = this.pinchStartDist / curDist;
            this.camDistScale = THREE.MathUtils.clamp(this.pinchStartScale * ratio, 0.55, 2.4);
          }
          return;
        }

        if (this.cameraTouchId !== null) {
          for (let i = 0; i < e.touches.length; i++) {
            const t = e.touches[i];
            if (t.identifier === this.cameraTouchId) {
              e.preventDefault();
              const dx = t.clientX - this.lastTouchX;
              const dy = t.clientY - this.lastTouchY;
              this.lastTouchX = t.clientX;
              this.lastTouchY = t.clientY;
              this.camYawOffset -= dx * 0.0072;
              this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0055, -0.14, 1.15);
              break;
            }
          }
        }
      },
      { passive: false }
    );

    const endTouch = (e) => {
      if (e.touches.length < 2) {
        this.pinchStartDist = 0;
      }
      let stillFound = false;
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === this.cameraTouchId) {
          stillFound = true;
          break;
        }
      }
      if (!stillFound) {
        if (e.touches.length === 1) {
          this.cameraTouchId = e.touches[0].identifier;
          this.lastTouchX = e.touches[0].clientX;
          this.lastTouchY = e.touches[0].clientY;
        } else {
          this.cameraTouchId = null;
          this.isDragging = false;
        }
      }
    };

    this.domElement.addEventListener('touchend', endTouch, { passive: true });
    this.domElement.addEventListener('touchcancel', endTouch, { passive: true });
  }

  setTouchStick(fwd, turn) {
    this.touchInput.fwd = THREE.MathUtils.clamp(fwd, -1, 1);
    this.touchInput.turn = THREE.MathUtils.clamp(turn, -1, 1);
  }

  setTouchAction(action, pressed) {
    if (action in this.touchInput) {
      this.touchInput[action] = Boolean(pressed);
    }
  }

  setActive(isActive) {
    this.active = isActive;
    if (isActive) this._snapCameraImmediate();
  }

  _snapCameraImmediate() {
    const meta = VEHICLE_META[this.mode];
    const currentModel = this.models[this.mode];
    const orbitYaw = this.yaw + this.camYawOffset;
    const dist = meta.camDist * this.camDistScale;
    const height = meta.camHeight * this.camDistScale;
    this.camPos.set(
      this.position.x - Math.sin(orbitYaw) * Math.cos(this.camPitch) * dist,
      Math.max(WATER_Y + 1.4, this.position.y + height + Math.sin(this.camPitch) * dist * 0.85),
      this.position.z - Math.cos(orbitYaw) * Math.cos(this.camPitch) * dist
    );
    // Subtle GTA high-speed engine/wind micro-shake when boosting fast!
    if (this.isBoosting && Math.abs(this.speed) > 28) {
      const shake = Math.min(0.14, (Math.abs(this.speed) - 28) * 0.0025);
      desiredPos.x += Math.sin(time * 48) * shake;
      desiredPos.y += Math.cos(time * 55) * shake * 0.7;
    }

    const lookAhead = this.mode === 'heli' ? 14 : 8;
    this.camLook.set(
      this.position.x + Math.sin(this.yaw) * lookAhead,
      this.position.y + currentModel.eyeHeight + 0.6,
      this.position.z + Math.cos(this.yaw) * lookAhead
    );
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  cycleCameraMode() {
    const order = ['chase', 'first', 'orbit'];
    const idx = (order.indexOf(this.cameraMode) + 1) % order.length;
    this.cameraMode = order[idx];
    this.camYawOffset = 0;
    this.onCameraModeChange?.(this.cameraMode);
  }

  isDivaOrbiting() {
    return Boolean(this.divaOrbitTarget);
  }

  startDivaOrbit(divaController) {
    if (!divaController || !divaController.isActive()) return;
    this.setVehicle('heli', false);
    this.divaOrbitTarget = divaController;
    this.camDistScale = 1.0;
    this.camYawOffset = 0;
    // Start cleanly in front-right of Diva so you immediately lock eyes with her full body!
    const divaYaw = divaController.root.rotation.y;
    this.divaOrbitAngle = divaYaw + 0.35;
    this.divaOrbitRadius = 295;

    const dp = divaController.getPosition();
    const hx = dp.x + Math.sin(this.divaOrbitAngle) * this.divaOrbitRadius;
    const hz = dp.z + Math.cos(this.divaOrbitAngle) * this.divaOrbitRadius;
    this.position.set(hx, 148, hz);
    this.yaw = this.divaOrbitAngle + Math.PI * 0.5;

    // Snap camera cleanly behind/above helicopter framing BOTH helicopter & Diva's full 235m body!
    const camX = dp.x + Math.sin(this.divaOrbitAngle - 0.06) * (this.divaOrbitRadius + 42);
    const camZ = dp.z + Math.cos(this.divaOrbitAngle - 0.06) * (this.divaOrbitRadius + 42);
    this.camPos.set(camX, 158, camZ);
    this.camLook.set(dp.x, dp.y + 122, dp.z);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.onDivaOrbitChange?.(true);
  }

  stopDivaOrbit() {
    if (!this.divaOrbitTarget) return;
    this.divaOrbitTarget = null;
    this.busRideGetter = null;
    this.onBusDisembark = null;
    this.onDivaOrbitChange?.(false);
  }

  setVehicle(newMode, silent = false) {
    if (!this.models[newMode]) return;
    // Inside walkable buildings, player must stay in Walk mode!
    if (newMode !== 'walk' && isInsideWalkableBuilding(this.position.x, this.position.y, this.position.z, 0.2)) {
      newMode = 'walk';
    }
    if (newMode !== 'heli' && this.divaOrbitTarget) {
      this.stopDivaOrbit();
    }

    for (const k of Object.keys(this.models)) {
      this.models[k].group.visible = k === newMode;
    }

    this.mode = newMode;
    this.speed = 0;
    this.velocity.set(0, 0, 0);
    this.vy = 0;

    // Smart automatic relocation so boats launch on the Huangpu River and land vehicles stay on streets!
    const banks = getRiverBanks(this.position.z);
    if (newMode === 'boat') {
      if (!isOverWater(this.position.x, this.position.z)) {
        // Place cleanly inside Huangpu River near player's current Z
        this.position.z = THREE.MathUtils.clamp(this.position.z, -650, 680);
        const b = getRiverBanks(this.position.z);
        this.position.x = b.center + (this.position.x < b.center ? -36 : 36);
        this.yaw = Math.PI; // facing North along the river skyline
      }
      this.position.y = WATER_Y;
    } else if (newMode === 'heli') {
      // Smooth takeoff lift
      this.position.y = Math.max(this.position.y, GROUND_Y + 2.5);
    } else {
      // Land vehicle (walk, bike, car): if currently over water (not on a bridge), move to nearest riverside avenue!
      const sup = getSupportHeight(this.position.x, this.position.z, this.position.y);
      if (sup.surface === 'water') {
        if (this.position.x < banks.center) {
          this.position.x = banks.west - 32; // Bund Boulevard
        } else {
          this.position.x = banks.east + 38; // Binjiang Avenue
        }
        this.position.y = GROUND_Y;
      } else {
        this.position.y = sup.y;
      }
    }

    this.camYawOffset = 0;
    this.camPitch = newMode === 'heli' ? 0.26 : 0.22;
    this.camDistScale = 1.0;
    this._snapCameraImmediate();

    if (!silent) {
      this.onVehicleChange?.(newMode);
    }
  }

  startBusRide(seatGetter, onDisembark = null) {
    this.stopDivaOrbit();
    this.setVehicle('walk', false);
    this.busRideGetter = seatGetter;
    this.onBusDisembark = onDisembark;
    this.camYawOffset = 0;
    this.camPitch = 0.22;
  }

  stopBusRide(disembarkPos = null) {
    if (!this.busRideGetter) return;
    this.busRideGetter = null;
    const cb = this.onBusDisembark;
    this.onBusDisembark = null;
    if (disembarkPos) {
      this.position.set(disembarkPos.x, disembarkPos.y, disembarkPos.z);
      if (typeof disembarkPos.yaw === 'number') this.yaw = disembarkPos.yaw;
      this.speed = 0;
      this.vy = 0;
      this._snapCameraImmediate();
    }
    if (cb) cb();
  }

  isBusRiding() {
    return Boolean(this.busRideGetter);
  }

  teleport(x, y, z, yaw, preferredVehicle = null) {
    this.stopDivaOrbit();
    this.stopBusRide();
    if (preferredVehicle) {
      this.setVehicle(preferredVehicle, false);
    }
    this.position.set(x, y, z);
    if (typeof yaw === 'number') this.yaw = yaw;
    this.speed = 0;
    this.velocity.set(0, 0, 0);
    this.vy = 0;
    this.camYawOffset = 0;

    // Ensure valid surface height if not flying
    if (this.mode !== 'heli') {
      const sup = getSupportHeight(x, z, y);
      if (this.mode === 'boat') {
        this.position.y = WATER_Y;
      } else if (sup.surface !== 'water') {
        this.position.y = sup.y;
      }
    }
    this._snapCameraImmediate();
  }

  _resolveBuildingCollisions(radius) {
    for (let i = 0; i < buildingColliders.length; i++) {
      const b = buildingColliders[i];
      const baseY = b.minY ?? GROUND_Y;
      if (this.position.y >= baseY + b.height - 0.15) continue;
      if (this.position.y + 1.65 <= baseY) continue;

      const minX = b.minX - radius;
      const maxX = b.maxX + radius;
      const minZ = b.minZ - radius;
      const maxZ = b.maxZ + radius;

      if (
        this.position.x > minX &&
        this.position.x < maxX &&
        this.position.z > minZ &&
        this.position.z < maxZ
      ) {
        // Push out along shallowest axis
        const dLeft = this.position.x - minX;
        const dRight = maxX - this.position.x;
        const dTop = this.position.z - minZ;
        const dBot = maxZ - this.position.z;
        const m = Math.min(dLeft, dRight, dTop, dBot);

        if (m === dLeft) this.position.x = minX;
        else if (m === dRight) this.position.x = maxX;
        else if (m === dTop) this.position.z = minZ;
        else this.position.z = maxZ;

        this.speed *= 0.45;
      }
    }

    // Exact butter-smooth circular-annulus collision for Coachella Walk-In Spectra Rainbow Spiral Tower!
    {
      const sDx = this.position.x - SPECTRA_TOWER.cx;
      const sDz = this.position.z - SPECTRA_TOWER.cz;
      const sR = Math.hypot(sDx, sDz);
      const topDeckY = GROUND_Y + 0.25 + SPECTRA_TOWER.turns * SPECTRA_TOWER.risePerTurn;
      const inDoorAngle = Math.abs(Math.atan2(sDz, sDx)) < 0.36; // Wide open East doorway (+X)
      const atGroundDoor = inDoorAngle && this.position.y < GROUND_Y + 3.4;

      if (this.position.y < topDeckY + 2.5) {
        if (sR < SPECTRA_TOWER.outerR + 0.15) {
          // Inside Spectra: slide smoothly around the circular inner rainbow core while on the spiral ramp
          if (this.position.y < topDeckY - 1.25 && sR < SPECTRA_TOWER.coreR + 0.42 && sR > 0.001) {
            const pushR = SPECTRA_TOWER.coreR + 0.42;
            this.position.x = SPECTRA_TOWER.cx + (sDx / sR) * pushR;
            this.position.z = SPECTRA_TOWER.cz + (sDz / sR) * pushR;
          }
          // Slide smoothly along the curved outer rainbow glass wall (except at open East doorway!)
          if (!atGroundDoor && sR > SPECTRA_TOWER.outerR - 0.52) {
            const clampR = SPECTRA_TOWER.outerR - 0.52;
            this.position.x = SPECTRA_TOWER.cx + (sDx / sR) * clampR;
            this.position.z = SPECTRA_TOWER.cz + (sDz / sR) * clampR;
          }
        } else if (sR < SPECTRA_TOWER.outerR + radius + 0.32 && !atGroundDoor) {
          // Outside Spectra: slide cleanly around outer glass except through East doorway
          const outR = SPECTRA_TOWER.outerR + radius + 0.32;
          this.position.x = SPECTRA_TOWER.cx + (sDx / sR) * outR;
          this.position.z = SPECTRA_TOWER.cz + (sDz / sR) * outR;
        }
      }
    }
  }

  update(dt, time, nightFactor) {
    const clampedDt = Math.min(dt, 0.05);

    // If still on title overlay, run a breathtaking cinematic aerial showcase of Shanghai!
    if (!this.active) {
      const a = time * 0.11;
      const radius = 340;
      const cx = 80 + Math.cos(a) * radius;
      const cz = -20 + Math.sin(a) * radius * 0.72;
      const cy = 115 + Math.sin(time * 0.22) * 28;
      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(260, 88, -10);
      return {
        speedKmh: 0,
        altitude: Math.round(cy),
        headingDeg: 0
      };
    }

    // Open-Top Double-Decker Sightseeing Bus Passenger Mode (sitting on panoramic upper deck, 360° free camera!)
    if (this.busRideGetter) {
      const seat = this.busRideGetter();
      if (seat) {
        this.position.set(seat.x, seat.y, seat.z);
        this.yaw = seat.yaw;
        this.speed = seat.speed;
        this.root.position.copy(this.position);
        this.root.rotation.y = this.yaw;

        const walkModel = this.models.walk;
        walkModel.group.visible = true;
        walkModel.animate(clampedDt, 0, 0, time, false, 0, 0);

        const orbitYaw = this.yaw + this.camYawOffset;
        const dist = 9.4 * this.camDistScale;
        const desiredPos = new THREE.Vector3(
          this.position.x - Math.sin(orbitYaw) * Math.cos(this.camPitch) * dist,
          Math.max(WATER_Y + 3.0, this.position.y + 2.8 + Math.sin(this.camPitch) * dist * 0.72),
          this.position.z - Math.cos(orbitYaw) * Math.cos(this.camPitch) * dist
        );
        const desiredLook = new THREE.Vector3(
          this.position.x + Math.sin(this.yaw) * 10,
          this.position.y + 1.6,
          this.position.z + Math.cos(this.yaw) * 10
        );
        this.camPos.lerp(desiredPos, Math.min(1, clampedDt * 6.5));
        this.camLook.lerp(desiredLook, Math.min(1, clampedDt * 8.0));
        this.camera.position.copy(this.camPos);
        this.camera.lookAt(this.camLook);

        const headingDeg = (((180 - (this.yaw * 180) / Math.PI) % 360) + 360) % 360;
        this.soundEngine?.update({
          mode: 'car',
          speed: Math.abs(this.speed) * 0.45,
          altitude: Math.max(0, this.position.y - WATER_Y),
          nearWater: true,
          indoors: false
        });
        return {
          speedKmh: Math.round(Math.abs(this.speed) * 3.6),
          altitude: Math.max(0, Math.round(this.position.y - WATER_Y)),
          headingDeg
        };
      }
    }

    const meta = VEHICLE_META[this.mode];
    const keyFwd = (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
                   (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
    const keyTurn = (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) -
                    (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0);
    const fwdIn = Math.abs(this.touchInput.fwd) > 0.06 ? this.touchInput.fwd : keyFwd;
    const turnIn = Math.abs(this.touchInput.turn) > 0.06 ? this.touchInput.turn : keyTurn;
    const boost = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchInput.boost;
    const space = this.keys.has('Space') || this.touchInput.space;
    const ascend = space || this.keys.has('KeyE') || this.touchInput.ascend;
    const descend = this.keys.has('KeyQ') || this.keys.has('KeyC') || this.keys.has('ControlLeft') || this.touchInput.descend;

    // If orbiting Diva and user presses flight keys (or Diva dismissed), gracefully hand back manual control!
    if (this.divaOrbitTarget) {
      if (!this.divaOrbitTarget.isActive() || fwdIn !== 0 || turnIn !== 0 || ascend || descend) {
        this.stopDivaOrbit();
      }
    }

    if (this.divaOrbitTarget) {
      // Smooth Cinematic Slow Helicopter Orbit around Diva's Full Body!
      this.divaOrbitAngle += clampedDt * 0.165;
      const dp = this.divaOrbitTarget.getPosition();
      const orbitR = THREE.MathUtils.clamp(this.divaOrbitRadius * this.camDistScale, 215, 420);
      const targetHx = dp.x + Math.sin(this.divaOrbitAngle) * orbitR;
      const targetHz = dp.z + Math.cos(this.divaOrbitAngle) * orbitR;
      const targetHy = dp.y + 142 + Math.sin(time * 0.45) * 18;

      const prevX = this.position.x;
      const prevZ = this.position.z;
      const hSmooth = Math.min(1, clampedDt * 4.2);
      this.position.x = THREE.MathUtils.lerp(this.position.x, targetHx, hSmooth);
      this.position.y = THREE.MathUtils.lerp(this.position.y, targetHy, hSmooth);
      this.position.z = THREE.MathUtils.lerp(this.position.z, targetHz, hSmooth);

      // Helicopter flies tangentially around the orbit circle with a subtle graceful inward bank!
      const tangentYaw = this.divaOrbitAngle + Math.PI * 0.5;
      this.yaw = tangentYaw;
      this.speed = Math.hypot(this.position.x - prevX, this.position.z - prevZ) / Math.max(clampedDt, 0.001);

      this.root.position.copy(this.position);
      this.root.rotation.y = this.yaw;
      const heliModel = this.models.heli;
      heliModel.group.visible = true;
      heliModel.animate(clampedDt, this.speed, 0.35, time, false, 0.08, 0.16);

      // Camera frames BOTH the circling helicopter (lower foreground) AND Diva's complete full body (tiara to stilettos)!
      const camAng = this.divaOrbitAngle - 0.055 + this.camYawOffset * 0.35;
      const camRad = orbitR + 46 * this.camDistScale;
      const desiredCamPos = new THREE.Vector3(
        dp.x + Math.sin(camAng) * camRad,
        this.position.y + 12 + (this.camPitch - 0.24) * 55,
        dp.z + Math.cos(camAng) * camRad
      );
      const desiredCamLook = new THREE.Vector3(dp.x, dp.y + 122, dp.z);

      this.camPos.lerp(desiredCamPos, Math.min(1, clampedDt * 5.0));
      this.camLook.lerp(desiredCamLook, Math.min(1, clampedDt * 6.5));
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);

      const headingDeg = (((180 - (this.yaw * 180) / Math.PI) % 360) + 360) % 360;
      const speedKmh = Math.round(Math.abs(this.speed) * 3.6);
      this.soundEngine?.update({
        mode: 'heli',
        speed: Math.abs(this.speed),
        altitude: Math.max(0, this.position.y - WATER_Y),
        nearWater: true
      });
      return {
        speedKmh,
        altitude: Math.max(0, Math.round(this.position.y - WATER_Y)),
        headingDeg
      };
    }

    this.steer = THREE.MathUtils.lerp(this.steer, turnIn, Math.min(1, clampedDt * 9));

    let heliPitch = 0;
    let heliRoll = 0;

    if (this.mode === 'heli') {
      // Full 3D Helicopter Flight Physics!
      const maxSpd = boost ? meta.boostSpeed : meta.maxSpeed;
      this.yaw += turnIn * clampedDt * 1.65;
      const forward = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));

      const targetVelXZ = forward.multiplyScalar(fwdIn * maxSpd);
      this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetVelXZ.x, Math.min(1, clampedDt * 2.8));
      this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, targetVelXZ.z, Math.min(1, clampedDt * 2.8));

      const vertInput = (ascend ? 1 : 0) - (descend ? 1 : 0);
      const targetVy = vertInput * (boost ? 42 : 24);
      this.velocity.y = THREE.MathUtils.lerp(this.velocity.y, targetVy, Math.min(1, clampedDt * 3.5));

      this.position.addScaledVector(this.velocity, clampedDt);

      const sup = getSupportHeight(this.position.x, this.position.z, this.position.y);
      const floorY = sup.surface === 'helipad' ? sup.y + 0.12 : Math.max(WATER_Y + 2.0, sup.y + 0.2);
      this.position.y = THREE.MathUtils.clamp(this.position.y, floorY, 520);

      // Clean touchdown & stable parking on rooftop helipads (e.g. W Shanghai Helipad!)
      const parkedOnHelipad = sup.surface === 'helipad' && this.position.y <= floorY + 0.18 && !ascend;
      if (parkedOnHelipad) {
        if (this.velocity.y < 0) this.velocity.y = 0;
        if (fwdIn === 0) {
          this.velocity.x *= Math.pow(0.04, clampedDt);
          this.velocity.z *= Math.pow(0.04, clampedDt);
        }
      }

      this.speed = Math.hypot(this.velocity.x, this.velocity.z);
      heliPitch = parkedOnHelipad ? 0 : fwdIn * (boost ? 0.24 : 0.16);
      heliRoll = parkedOnHelipad ? 0 : -turnIn * 0.28;

      this._resolveBuildingCollisions(5.5);
    } else if (this.mode === 'boat') {
      // Buoyant Huangpu River Speedboat Physics!
      const maxSpd = boost ? meta.boostSpeed : meta.maxSpeed;
      if (fwdIn !== 0) {
        this.speed = THREE.MathUtils.lerp(this.speed, fwdIn * maxSpd, Math.min(1, clampedDt * 1.9));
      } else {
        this.speed *= Math.pow(0.28, clampedDt);
      }

      const turnFactor = 0.65 + Math.min(1, Math.abs(this.speed) / 10) * 0.9;
      const turnDir = this.speed >= -0.5 ? 1 : -1;
      this.yaw += turnIn * turnDir * turnFactor * clampedDt * 1.5;

      const nx = this.position.x + Math.sin(this.yaw) * this.speed * clampedDt;
      const nz = this.position.z + Math.cos(this.yaw) * this.speed * clampedDt;

      // Stay cleanly inside navigable Huangpu River / Suzhou Creek waters!
      if (isOverWater(nx, nz)) {
        this.position.x = nx;
        this.position.z = nz;
      } else {
        // Gently nudge back toward river center so boat glides along seawalls cleanly
        const b = getRiverBanks(nz);
        const dirToCenter = Math.sign(b.center - this.position.x);
        this.position.x += dirToCenter * 1.5;
        this.speed *= 0.4;
      }
      this.position.y = WATER_Y + Math.sin(time * 2.4) * 0.12;
    } else {
      // Ground Modes: Walk, Shared Bike, Electric Supercar
      const maxSpd = boost ? meta.boostSpeed : meta.maxSpeed;
      const braking = this.mode === 'car' && space;

      if (braking) {
        this.speed *= Math.pow(0.08, clampedDt);
      } else if (fwdIn !== 0) {
        const target = fwdIn > 0 ? maxSpd : -maxSpd * 0.42;
        this.speed = THREE.MathUtils.lerp(this.speed, target, Math.min(1, clampedDt * (meta.accel / 10)));
      } else {
        const drag = this.mode === 'walk' ? 0.002 : 0.14;
        this.speed *= Math.pow(drag, clampedDt);
        if (Math.abs(this.speed) < 0.08) this.speed = 0;
      }

      // Steering responsiveness
      let turnRate = this.mode === 'walk' ? 2.8 : this.mode === 'bike' ? 2.4 : 2.1;
      if (this.mode === 'car') {
        const moveRatio = Math.min(1, Math.abs(this.speed) / 6);
        const driftBoost = braking ? 1.45 : 1.0;
        const dir = this.speed >= -0.2 ? 1 : -1;
        this.yaw += turnIn * dir * turnRate * moveRatio * driftBoost * clampedDt;
      } else {
        this.yaw += turnIn * turnRate * clampedDt;
      }

      const prevX = this.position.x;
      const prevZ = this.position.z;
      const nx = prevX + Math.sin(this.yaw) * this.speed * clampedDt;
      const nz = prevZ + Math.cos(this.yaw) * this.speed * clampedDt;

      const sup = getSupportHeight(nx, nz, this.position.y);
      if (sup.surface === 'water') {
        // Prevent driving straight into deep river (except on bridges!)
        this.speed *= -0.25;
      } else if (this.mode !== 'walk' && isInsideWalkableBuilding(nx, this.position.y, nz, 0.2)) {
        // Auto-dismount to Walk mode when entering any indoor building (walk-only indoors!)
        this.position.x = nx;
        this.position.z = nz;
        this.setVehicle('walk', false);
      } else {
        this.position.x = nx;
        this.position.z = nz;

        // Jumping for walk mode, smooth vertical slope following for bridges & ramps!
        if (this.mode === 'walk') {
          if (space && Math.abs(this.position.y - sup.y) < 0.15) {
            this.vy = 7.5;
          }
          this.vy -= 21 * clampedDt;
          this.position.y += this.vy * clampedDt;
          if (this.position.y <= sup.y) {
            this.position.y = sup.y;
            this.vy = 0;
          }
        } else {
          this.position.y = THREE.MathUtils.lerp(this.position.y, sup.y, Math.min(1, clampedDt * 18));
        }
      }

      // Keep ground collisions tighter when walking indoors so doorways & mall aisles feel spacious!
      const colRadius =
        this.mode === 'car'
          ? 2.3
          : isInsideClubGemini(this.position.x, this.position.z, 2) ||
              isInsideDaimaru(this.position.x, this.position.z, 2) ||
              isInsideQuShui(this.position.x, this.position.z, 2) ||
              isInsideWHotelLobby(this.position.x, this.position.z, 2) ||
              isInsideWHotel48F(this.position.x, this.position.y, this.position.z, 2) ||
              isInsideWElevator(this.position.x, this.position.z, 2) ||
              isInsideShanghaiTowerLobby(this.position.x, this.position.z, 2) ||
              isInsideShanghaiTower118F(this.position.x, this.position.y, this.position.z, 2) ||
              isInsideHongqiaoTerminal(this.position.x, this.position.z, 2)
            ? 0.48
            : 1.0;
      this._resolveBuildingCollisions(colRadius);

      // Keep player safely inside the 118F Top of Shanghai glass railing ring (r <= 18.4m)!
      if (this.mode === 'walk' && isInsideShanghaiTower118F(this.position.x, this.position.y, this.position.z, 1.5)) {
        const dx = this.position.x - SHANGHAI_TOWER.cx;
        const dz = this.position.z - SHANGHAI_TOWER.cz;
        const r = Math.hypot(dx, dz);
        const maxR = SHANGHAI_TOWER.obs118.outerR - 0.85;
        if (r > maxR && r > 0.01) {
          this.position.x = SHANGHAI_TOWER.cx + (dx / r) * maxR;
          this.position.z = SHANGHAI_TOWER.cz + (dz / r) * maxR;
        }
      }
    }

    // Keep inside world bounds
    const limit = WORLD_HALF - 40;
    this.position.x = THREE.MathUtils.clamp(this.position.x, -limit, limit);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -limit, limit);

    // Sync 3D model transform & animations
    this.root.position.copy(this.position);
    this.root.rotation.y = this.yaw;

    const currentModel = this.models[this.mode];
    const braking = this.mode === 'car' && (space || fwdIn < 0);
    const isBoosting = boost && Math.abs(this.speed) > 10;
    const isDrifting = this.mode === 'car' && space && Math.abs(this.speed) > 8 && Math.abs(this.steer) > 0.08;
    this.isBoosting = isBoosting;
    this.isDrifting = isDrifting;
    currentModel.animate(clampedDt, this.speed, this.steer, time, braking, heliPitch, heliRoll, isBoosting);

    // Headlight spotlight intensity scales at night
    if (this.models.car.headSpot) {
      this.models.car.headSpot.intensity = this.mode === 'car' ? nightFactor * 4.5 : 0;
    }

    // Gently re-center camera orbit offset when driving forward without dragging
    if (!this.isDragging && this.cameraMode === 'chase' && Math.abs(this.speed) > 2) {
      this.camYawOffset = THREE.MathUtils.lerp(this.camYawOffset, 0, Math.min(1, clampedDt * 2.2));
    }

    // Update Camera Pose
    this._updateCamera(clampedDt, time, meta, currentModel);

    // Update Procedural Web Audio Soundscape
    // Compass bearing clockwise from North (yaw=PI => 0° N, yaw=+PI/2 => 90° E, yaw=0 => 180° S)
    const headingDeg = (((180 - (this.yaw * 180) / Math.PI) % 360) + 360) % 360;
    const speedKmh = Math.round(Math.abs(this.speed) * 3.6);
    this.soundEngine?.update({
      mode: this.mode,
      speed: Math.abs(this.speed),
      altitude: Math.max(0, this.position.y - WATER_Y),
      nearWater: Math.abs(this.position.x - getRiverBanks(this.position.z).center) < 190,
      indoors: isInsideWalkableBuilding(this.position.x, this.position.y, this.position.z, 0.25)
    });

    return {
      speedKmh,
      altitude: Math.max(0, Math.round(this.position.y - WATER_Y)),
      headingDeg,
      isBoosting: Boolean(this.isBoosting),
      isDrifting: Boolean(this.isDrifting)
    };
  }

  _updateCamera(dt, time, meta, currentModel) {
    // Dynamic wide-angle FOV for Chase view + GTA-style Speed Boost FOV punch!
    const isPortrait = this.camera.aspect < 0.85;
    const speedRatio = Math.min(1, Math.abs(this.speed) / 58);
    const speedFovAdd = this.cameraMode === 'chase' ? speedRatio * 5.5 + (this.isBoosting ? 5.0 : 0) : 0;
    const targetFov =
      (this.cameraMode === 'chase'
        ? isPortrait ? 80 : 72
        : this.cameraMode === 'first'
          ? isPortrait ? 72 : 64
          : isPortrait ? 74 : 64) + speedFovAdd;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, dt * 6));
      this.camera.updateProjectionMatrix();
    }

    const inSpectraTower =
      this.mode === 'walk' &&
      Math.hypot(this.position.x - SPECTRA_TOWER.cx, this.position.z - SPECTRA_TOWER.cz) < SPECTRA_TOWER.outerR + 0.15 &&
      this.position.y < GROUND_Y + 0.25 + SPECTRA_TOWER.turns * SPECTRA_TOWER.risePerTurn + 2.5;

    if (this.cameraMode === 'first' || inSpectraTower) {
      // Hide own avatar in 1st-person (and automatically inside Spectra Rainbow Spiral Tower!)
      currentModel.group.visible = false;
      const eyeY = this.position.y + currentModel.eyeHeight;
      const forwardOffset = this.mode === 'car' ? 0.6 : this.mode === 'heli' ? 1.8 : 0.25;
      const lookYaw = this.yaw + this.camYawOffset;
      this.camera.position.set(
        this.position.x + Math.sin(this.yaw) * forwardOffset,
        eyeY,
        this.position.z + Math.cos(this.yaw) * forwardOffset
      );
      const lookTarget = new THREE.Vector3(
        this.camera.position.x + Math.sin(lookYaw) * Math.cos(this.camPitch - 0.15) * 40,
        this.camera.position.y - Math.sin(this.camPitch - 0.15) * 40,
        this.camera.position.z + Math.cos(lookYaw) * Math.cos(this.camPitch - 0.15) * 40
      );
      this.camera.lookAt(lookTarget);
      return;
    }

    currentModel.group.visible = true;

    let orbitYaw = this.yaw + this.camYawOffset;
    if (this.cameraMode === 'orbit') {
      orbitYaw = time * 0.32 + this.camYawOffset;
    } else if (this.isDrifting) {
      // Dramatic GTA drift camera lateral swing!
      orbitYaw -= this.steer * 0.24;
    }

    const inClub = this.mode === 'walk' && isInsideClubGemini(this.position.x, this.position.z, 0.5);
    const inMall = this.mode === 'walk' && isInsideDaimaru(this.position.x, this.position.z, 0.5);
    const inQuShui = this.mode === 'walk' && isInsideQuShui(this.position.x, this.position.z, 0.5);
    const inWHotel =
      this.mode === 'walk' &&
      (isInsideWHotelLobby(this.position.x, this.position.z, 0.5) ||
        isInsideWHotel48F(this.position.x, this.position.y, this.position.z, 0.5) ||
        isInsideWElevator(this.position.x, this.position.z, 0.5));
    const inST =
      this.mode === 'walk' &&
      (isInsideShanghaiTowerLobby(this.position.x, this.position.z, 0.5) ||
        isInsideShanghaiTower118F(this.position.x, this.position.y, this.position.z, 0.5));
    const inHQ = this.mode === 'walk' && isInsideHongqiaoTerminal(this.position.x, this.position.z, 0.5);
    const inJR = this.mode === 'walk' && isInsideJRResidence(this.position.x, this.position.z, 0.5) && this.position.y < GROUND_Y + 25.0;
    const indoors = inClub || inMall || inQuShui || inWHotel || inST || inHQ || inJR;
    const dist = (inClub || inQuShui || inJR ? 4.0 : inMall || inWHotel || inST || inHQ ? 4.5 : meta.camDist) * this.camDistScale;
    const height = (inClub || inQuShui || inJR ? 2.05 : inMall || inWHotel || inST || inHQ ? 2.3 : meta.camHeight) * this.camDistScale;
    const minCamY = inClub || inQuShui ? this.position.y + 0.75 : WATER_Y + 1.4;
    let camY = Math.max(minCamY, this.position.y + height + Math.sin(this.camPitch) * dist * (indoors ? 0.36 : 0.85));
    if (inClub) {
      // Prevent 3rd-person camera from clipping through floor ceilings indoors (B1..5F, except open-air 5F terrace!)
      const relY = this.position.y - GROUND_Y;
      const floorIdx = Math.min(4, Math.max(-1, Math.floor((relY + 1.0) / CLUB_GEMINI.floorH)));
      const onOpenTerrace =
        floorIdx === 4 &&
        this.position.x - CLUB_GEMINI.cx >= 1.0 &&
        this.position.z - CLUB_GEMINI.cz > -6.0;
      if (!onOpenTerrace) {
        const ceilingY = GROUND_Y + (floorIdx + 1) * CLUB_GEMINI.floorH - 0.55;
        camY = Math.min(camY, ceilingY);
      }
    } else if (inQuShui) {
      // Keep camera smoothly below each floor ceiling in Secret B1 & 1F–4F Qu Shui Lan Ting!
      const relY = this.position.y - GROUND_Y;
      const floorIdx =
        relY < -1.5
          ? -1
          : relY < QUSHUI.floor1H - 1.2
            ? 0
            : Math.min(3, Math.max(1, Math.floor((relY - QUSHUI.floor1H + 1.0) / QUSHUI.floorH) + 1));
      const onOpenTerrace = floorIdx === 3 && this.position.x - QUSHUI.cx > 18.0;
      if (!onOpenTerrace) {
        const ceilingY = GROUND_Y + getQuShuiLevelY(floorIdx + 1) - 0.65;
        camY = Math.min(camY, ceilingY);
      }
    } else if (inMall) {
      // Allow tall upward viewing inside the 6F central spiral atrium, clamp under 1F soffit in wings!
      const inAtrium = Math.hypot(this.position.x - DAIMARU.cx, this.position.z - (DAIMARU.cz - 2)) < 11;
      if (!inAtrium) {
        camY = Math.min(camY, GROUND_Y + DAIMARU.floor1H - 0.7);
      }
    } else if (isInsideWHotel48F(this.position.x, this.position.y, this.position.z, 0.5)) {
      camY = Math.min(camY, GROUND_Y + W_HOTEL.rooms48.y + W_HOTEL.rooms48.height - 0.65);
    } else if (isInsideShanghaiTower118F(this.position.x, this.position.y, this.position.z, 0.5)) {
      camY = Math.min(camY, GROUND_Y + SHANGHAI_TOWER.obs118.y + SHANGHAI_TOWER.obs118.height - 0.65);
    } else if (inHQ && this.position.y < GROUND_Y + 6.5) {
      camY = Math.min(camY, GROUND_Y + 7.2);
    }
    const desiredPos = new THREE.Vector3(
      this.position.x - Math.sin(orbitYaw) * Math.cos(this.camPitch) * dist,
      camY,
      this.position.z - Math.cos(orbitYaw) * Math.cos(this.camPitch) * dist
    );

    // Subtle GTA high-speed engine/wind micro-shake when boosting fast!
    if (this.isBoosting && Math.abs(this.speed) > 28) {
      const shake = Math.min(0.14, (Math.abs(this.speed) - 28) * 0.0025);
      desiredPos.x += Math.sin(time * 48) * shake;
      desiredPos.y += Math.cos(time * 55) * shake * 0.7;
    }

    const lookAhead = this.mode === 'heli' ? 14 : 8;
    const desiredLook = new THREE.Vector3(
      this.position.x + Math.sin(this.yaw) * lookAhead,
      this.position.y + currentModel.eyeHeight + 0.6,
      this.position.z + Math.cos(this.yaw) * lookAhead
    );

    const smooth = Math.min(1, dt * 8.5);
    this.camPos.lerp(desiredPos, smooth);
    this.camLook.lerp(desiredLook, smooth);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }
}
