import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { buildTerrainAndRiver } from './world/terrain.js';
import { buildRoadsAndBridges } from './world/roadsAndBridges.js';
import { buildStreetProps } from './world/streetProps.js';
import { buildLandmarks } from './world/landmarks.js';
import { buildClubGemini } from './world/clubGemini.js';
import { buildHongqiaoAirport } from './world/hongqiaoAirport.js';
import { buildLegendCruiseShip } from './world/legendCruise.js';
import { buildDaimaruMall } from './world/daimaruMall.js';
import { buildWHotel } from './world/wHotel.js';
import { buildShanghaiTowerExperience } from './world/shanghaiTower.js';
import { buildQuShuiLanTing } from './world/qushuiLanting.js';
import { buildCoachellaFestival } from './world/coachella.js';
import { buildLakevilleVillas } from './world/lakevilleVillas.js';
import { buildJREstateGrounds } from './world/jrEstateGrounds.js';
import { setupJREstateStudio } from './ui/jrEstateStudio.js';
import { buildLujiazuiBeach } from './world/lujiazuiBeach.js';
import { buildMobiusBridge } from './world/mobiusBridge.js';
import { buildStarlightDistrict } from './world/starlightDistrict.js';
import { buildXiaolongbaoCoaster } from './world/xiaolongbaoCoaster.js';
import { buildSightseeingBusSystem } from './world/sightseeingBus.js';
import { buildCityBuildings } from './world/cityBuildings.js';
import { buildCityGreenery } from './world/cityGreenery.js';
import { buildCityTraffic } from './world/traffic.js';
import { buildAtmosphere } from './world/atmosphere.js';
import { buildGiantDiva } from './world/giantDiva.js';
import { buildPedestrians } from './world/pedestrians.js';
import {
  GROUND_Y,
  CLUB_GEMINI,
  CLUB_ELEVATOR,
  isInsideClubElevator,
  getClubGeminiZone,
  DAIMARU,
  isInsideDaimaru,
  W_HOTEL,
  W_ELEVATOR,
  isInsideWElevator,
  QUSHUI,
  QUSHUI_ELEVATOR,
  isInsideQuShuiElevator,
  getQuShuiZone,
  getCoachellaZone,
  getLujiazuiBeachZone,
  getHongqiaoTerminalZone,
  getShanghaiTowerZone,
  getWHotelZone
} from './world/config.js';
import { VehicleController } from './vehicles/vehicleController.js';
import { SoundEngine } from './audio/soundEngine.js';
import { ClubAudioEngine } from './audio/clubAudio.js';
import { DaimaruAudioEngine } from './audio/daimaruAudio.js';
import { QuShuiAudioEngine } from './audio/qushuiAudio.js';
import { CoachellaAudioEngine } from './audio/coachellaAudio.js';
import { HongqiaoAudioEngine } from './audio/hongqiaoAudio.js';
import { LandmarkLoungeAudioEngine } from './audio/landmarkLoungeAudio.js';
import { DivaSongEngine } from './audio/divaSong.js';
import { setupHUD } from './ui/hud.js';

// 1. Renderer Setup with Mobile-Adaptive Quality, Filmic Tone Mapping & Shadows
const isMobile =
  /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (window.innerWidth <= 860 && navigator.maxTouchPoints > 0);

const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  precision: 'highp',
  powerPreference: isMobile ? 'default' : 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = !isMobile;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = isMobile ? 1.18 : 1.08;
container.appendChild(renderer.domElement);

// Prevent uncaught mobile WebGL context-loss crash loops
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});

// 2. Scene & Perspective Camera (keep far > skyDome radius 2600 so skyDome is never clipped!)
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.5, isMobile ? 2800 : 4200);

// 3. Post-Processing Pipeline (Desktop Only — Mobile renders direct to screen, skipping 13+ FBO passes for 60 FPS!)
let composer = null;
let bloomPass = null;
if (!isMobile) {
  composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.52, // strength
    0.65, // radius
    0.72  // threshold
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
}

// 4. Construct the Complete 3D Shanghai Metropolis
const atmosphere = buildAtmosphere(scene, renderer, { isMobile });
const terrain = buildTerrainAndRiver(scene, { isMobile });
const roads = buildRoadsAndBridges(scene);
const streetProps = buildStreetProps(scene);
const landmarks = buildLandmarks(scene);
const soundEngine = new SoundEngine();
const clubGemini = buildClubGemini(scene, soundEngine);
const legendCruise = buildLegendCruiseShip(scene);
const daimaruMall = buildDaimaruMall(scene);
const wHotel = buildWHotel(scene, soundEngine);
const shanghaiTower = buildShanghaiTowerExperience(scene);
const coachella = buildCoachellaFestival(scene, soundEngine);
const lakevilleVillas = buildLakevilleVillas(scene);
const jrEstateGrounds = buildJREstateGrounds(scene);
const sightseeingBus = buildSightseeingBusSystem(scene);
const buildings = buildCityBuildings(scene);
const traffic = buildCityTraffic(scene);
const giantDiva = buildGiantDiva(scene);

// 5. Soundscape, Club Gemini Floor Audio, Diva Song Synthesizer, Hongqiao Airport, Qu Shui Lan Ting, Street Pedestrians, Multi-Vehicle Controller & HUD
const lujiazuiBeach = buildLujiazuiBeach(scene, soundEngine);
const mobiusBridge = buildMobiusBridge(scene);
const starlightDistrict = buildStarlightDistrict(scene);
const xlbCoaster = buildXiaolongbaoCoaster(scene, soundEngine);
const qushuiLanting = buildQuShuiLanTing(scene, soundEngine);
const hongqiaoAirport = buildHongqiaoAirport(scene, soundEngine);
// Build city-wide greenery LAST so it sees 100% of registered building & venue colliders!
const cityGreenery = buildCityGreenery(scene);
const clubAudio = new ClubAudioEngine(soundEngine);
const daimaruAudio = new DaimaruAudioEngine(soundEngine);
const qushuiAudio = new QuShuiAudioEngine(soundEngine);
const coachellaAudio = new CoachellaAudioEngine(soundEngine);
const hongqiaoAudio = new HongqiaoAudioEngine(soundEngine);
const landmarkLoungeAudio = new LandmarkLoungeAudioEngine(soundEngine);
const divaSong = new DivaSongEngine();
const pedestrians = buildPedestrians(scene, soundEngine);
const controller = new VehicleController(scene, camera, renderer.domElement, soundEngine);
const hud = setupHUD({ controller, atmosphere, soundEngine, giantDiva, divaSong, pedestrians, qushuiLanting, clubGemini, wHotel, shanghaiTower, sightseeingBus, lujiazuiBeach, xlbCoaster });
setupJREstateStudio({ camera, renderer, controller, atmosphere, mansion: lakevilleVillas.jrMansion, grounds: jrEstateGrounds });

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyE' && controller.active && controller.mode === 'walk') {
    lakevilleVillas.rideJRElevator(controller);
  }
});

// =========================================================================
// 5B. MOBILE ANTI-CRASH GPU & VRAM OPTIMIZER (iOS Safari / Android WebGL!)
//     - Desktop keeps 100% full fidelity untouched.
//     - Mobile caps active PointLights to 1 dynamic player fill light (prevents
//       45-light fragment shader compilation timeout / OOM crash!).
//     - Downscales oversized CanvasTextures (>256px) & disables mipmaps/bumpMaps
//       to cut mobile GPU VRAM usage by ~70%.
//     - Distance-culls heavy distant venues to keep mobile frame times smooth.
// =========================================================================
let mobilePlayerLight = null;
const mobileDisabledLights = [];
const mobileCullTargets = [];

if (isMobile) {
  const seenTex = new Set();
  const shrinkTexture = (tex) => {
    if (!tex || seenTex.has(tex)) return;
    seenTex.add(tex);
    tex.anisotropy = 2;
    const img = tex.image;
    if (img && img instanceof HTMLCanvasElement && (img.width > 512 || img.height > 512)) {
      const scale = 512 / Math.max(img.width, img.height);
      const nw = Math.max(64, Math.round(img.width * scale));
      const nh = Math.max(64, Math.round(img.height * scale));
      const small = document.createElement('canvas');
      small.width = nw;
      small.height = nh;
      const sctx = small.getContext('2d');
      if (sctx) {
        sctx.drawImage(img, 0, 0, nw, nh);
        tex.image = small;
      }
      tex.needsUpdate = true;
    }
  };

  scene.traverse((obj) => {
    if (obj.isPointLight) {
      obj.visible = false;
      mobileDisabledLights.push(obj);
    }
    if (obj.isMesh && obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        if (m.bumpMap) {
          m.bumpMap = null;
          m.needsUpdate = true;
        }
        if (m.map) shrinkTexture(m.map);
        if (m.emissiveMap) shrinkTexture(m.emissiveMap);
      }
    }
  });

  // Single lightweight mobile player-area fill light (keeps interiors & night scenes warmly lit!)
  mobilePlayerLight = new THREE.PointLight(0xffe6c8, 18, 65, 1.35);
  scene.add(mobilePlayerLight);

  // Heavy venue distance-culling list (auto-hides distant interiors beyond sight range on mobile)
  mobileCullTargets.push(
    { grp: qushuiLanting.group, x: QUSHUI.cx, z: QUSHUI.cz, r: 260 },
    { grp: clubGemini.group, x: CLUB_GEMINI.cx, z: CLUB_GEMINI.cz, r: 240 },
    { grp: daimaruMall.group, x: DAIMARU.cx, z: DAIMARU.cz, r: 240 },
    { grp: hongqiaoAirport.group, x: -1150, z: 220, r: 520 },
    { grp: coachella.group, x: 300, z: 328, r: 340 },
    { grp: lujiazuiBeach.group, x: 162, z: -328, r: 360 },
    { grp: starlightDistrict.group, x: 306, z: -336, r: 420 },
    { grp: xlbCoaster.group, x: 214, z: -274, r: 420 },
    { grp: legendCruise.group, x: -82, z: 275, r: 360 }
  );
}
let mobileCullTimer = 0;

// Handle window resize smoothly
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  if (composer) composer.setSize(w, h);
});

// 6. Main Simulation Loop
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  // Update Giant Superstar Diva song FFT first so city-wide 《舞娘》 rave light show syncs to exact bass drops!
  const distToDiva = giantDiva.isActive() ? camera.position.distanceTo(giantDiva.getPosition()) : 9999;
  const perfState = divaSong.updateSpatial(dt, distToDiva);
  const raveState = {
    active: giantDiva.isActive() && perfState.trackId === 'wuniang',
    bass: perfState.bassEnergy ?? 0.5,
    vocal: perfState.vocalEnergy ?? 0.5
  };

  // Update dynamic sky, lighting, rain & get night/rain factors
  const { nightFactor, rainFactor } = atmosphere.update(dt, elapsed, camera.position, raveState);

  // Balanced HDR bloom on desktop (mobile renders directly for butter-smooth 60 FPS!)
  if (bloomPass) {
    bloomPass.strength =
      THREE.MathUtils.lerp(0.16, 0.56, nightFactor) +
      rainFactor * 0.14 +
      (raveState.active ? 0.06 + raveState.bass * 0.11 : 0);
    bloomPass.threshold = raveState.active ? 0.72 : THREE.MathUtils.lerp(0.88, 0.68, nightFactor);
  }

  // Update world systems
  terrain.update(
    elapsed,
    atmosphere.sunDir,
    atmosphere.sunCol,
    atmosphere.horizonCol,
    atmosphere.zenithCol,
    raveState.active ? Math.max(nightFactor, 0.92) : nightFactor,
    rainFactor,
    controller.position
  );
  roads.update(nightFactor, rainFactor, elapsed);
  streetProps.update(nightFactor);
  landmarks.update(elapsed, nightFactor, raveState);
  buildings.update(nightFactor, elapsed, raveState);
  traffic.update(dt, elapsed, nightFactor);

  // Update Giant Superstar Diva dance choreography & eye-contact with helicopter!
  giantDiva.update(dt, elapsed, perfState, {
    pos: controller.position,
    isHeli: controller.mode === 'heli',
    isOrbiting: controller.isDivaOrbiting()
  });

  // Update Shanghai City Sightseeing Open-Top Double-Decker Bus System!
  sightseeingBus.update(dt, elapsed);

  // Update vehicle physics, camera & HUD telemetry
  const telemetry = controller.update(dt, elapsed, nightFactor);

  // Update Club Gemini 5-story animations, corner elevator & floor-reactive live club music!
  const clubZone = getClubGeminiZone(controller.position.x, controller.position.y, controller.position.z);
  const distToClub = Math.hypot(controller.position.x - CLUB_GEMINI.cx, controller.position.z - CLUB_GEMINI.cz);
  const clubBeat = clubAudio.update(dt, clubZone?.id ?? null, distToClub, giantDiva.isActive());
  clubGemini.update(dt, elapsed, clubBeat, nightFactor, controller.position);
  if (controller.active && controller.mode === 'walk') {
    if (isInsideClubElevator(controller.position.x, controller.position.z, 0.2)) {
      controller.position.y = GROUND_Y + CLUB_ELEVATOR.currentY;
      controller.vy = 0;
    } else if (isInsideClubElevator(controller.position.x, controller.position.z, 2.2)) {
      const relY = controller.position.y - GROUND_Y;
      const pFloor =
        relY < -1.8
          ? -1
          : Math.min(CLUB_GEMINI.floors - 1, Math.max(0, Math.floor((relY + 1.8) / CLUB_GEMINI.floorH)));
      if (CLUB_ELEVATOR.targetFloor !== pFloor) {
        clubGemini.goToFloor(pFloor);
      }
    }
  }

  // Update Shanghai Hongqiao International Airport (live airliner takeoffs, landings, T2 terminal PA & crowd ambience!)
  hongqiaoAirport.update(dt, elapsed, nightFactor, controller.position);
  const hqZone = getHongqiaoTerminalZone(controller.position.x, controller.position.y, controller.position.z);
  hongqiaoAudio.update(dt, hqZone, giantDiva.isActive());

  // Update Legend of the Seas Mega Cruise Ship (night lighting & boarding/disembarking tourists!)
  legendCruise.update(dt, elapsed, nightFactor, controller.position);

  // Update Qu Shui Lan Ting (South Bund 4F Luxury Thermal Resort + Walkable Interactive Elevator + 4-Floor Music!)
  qushuiLanting.update(dt, elapsed, nightFactor, controller.position);
  const qsZone = getQuShuiZone(controller.position.x, controller.position.y, controller.position.z);

  // Update Shanghai New World Daimaru Mall (6F spiral atrium, walkable 1F shoppers & elegant chamber-piano lounge music!)
  daimaruMall.update(dt, elapsed, nightFactor, controller.position);
  const inDaimaru =
    isInsideDaimaru(controller.position.x, controller.position.z, 0.5) &&
    controller.position.y <= GROUND_Y + DAIMARU.floor1H + 1.5;
  const distToDaimaruEntrance = Math.hypot(
    controller.position.x - DAIMARU.cx,
    controller.position.z - (DAIMARU.cz + DAIMARU.halfD)
  );
  daimaruAudio.update(dt, inDaimaru, distToDaimaruEntrance, giantDiva.isActive() || Boolean(qsZone) || Boolean(clubZone));

  // Update W Shanghai - The Bund (North Bund landmark, 3F Lobby, Indoor 48F Suites, 148m Helipad & Indoor Elevator!)
  wHotel.update(dt, elapsed, nightFactor, controller.position);

  // Update Shanghai Tower Podium, 1F Welcome Lobby & 118F Top of Shanghai 360° Observatory (546m)!
  shanghaiTower.update(dt, elapsed, nightFactor, controller.position);
  const stZone = getShanghaiTowerZone(controller.position.x, controller.position.y, controller.position.z);
  const wZone = getWHotelZone(controller.position.x, controller.position.y, controller.position.z);
  const beachZone = getLujiazuiBeachZone(controller.position.x, controller.position.y, controller.position.z);
  lujiazuiBeach.update(dt, elapsed, nightFactor, controller.position, controller);
  mobiusBridge.update(elapsed, nightFactor);
  starlightDistrict.update(dt, elapsed, nightFactor);
  xlbCoaster.update(dt, elapsed, nightFactor, controller.position, controller, camera);
  landmarkLoungeAudio.update(dt, stZone, wZone, giantDiva.isActive(), beachZone);

  // Update Coachella Shanghai Waterfront Music & Arts Festival (Southern Lujiazui Polo Grounds + Live Festival Music!)
  lakevilleVillas.update(dt, controller.position, controller, elapsed);
  jrEstateGrounds.update(dt, elapsed);
  coachella.update(dt, elapsed, nightFactor, controller.position);
  const coachellaZone = getCoachellaZone(controller.position.x, controller.position.y, controller.position.z);
  coachellaAudio.update(dt, coachellaZone?.id ?? null, giantDiva.isActive());

  qushuiAudio.update(dt, qsZone?.floor ?? null, giantDiva.isActive());
  if (controller.active && controller.mode === 'walk') {
    if (isInsideQuShuiElevator(controller.position.x, controller.position.z, 0.2)) {
      controller.position.y = GROUND_Y + QUSHUI_ELEVATOR.currentY;
      controller.vy = 0;
    } else if (isInsideQuShuiElevator(controller.position.x, controller.position.z, 2.4)) {
      // Auto-call elevator cab to the player's current floor when approaching the landing door!
      const relY = controller.position.y - GROUND_Y;
      const pFloor =
        relY < -1.8
          ? -1
          : relY < QUSHUI.floor1H - 1.6
            ? 0
            : Math.min(3, Math.max(1, Math.floor((relY - QUSHUI.floor1H + 1.6) / QUSHUI.floorH) + 1));
      if (QUSHUI_ELEVATOR.targetFloor !== pFloor) {
        qushuiLanting.goToFloor(pFloor);
      }
    }
  }

  // Update Shanghai street pedestrians (proximity Chinese speech & vehicle knockdown physics; civilized bus never knocks down pedestrians!)
  pedestrians.update(dt, elapsed, {
    pos: controller.position,
    yaw: controller.yaw,
    speed: controller.isBusRiding() ? 0 : controller.speed,
    mode: controller.mode,
    active: controller.active,
    busPos: sightseeingBus.getBusPosition()
  });

  hud.update(dt, elapsed, telemetry);

  // Mobile per-frame light cap enforcement & distant venue culling (prevents iOS Safari VRAM OOM!)
  if (isMobile) {
    if (mobilePlayerLight) {
      mobilePlayerLight.position.set(
        controller.position.x,
        controller.position.y + 4.5,
        controller.position.z
      );
      const isIndoors = Boolean(qsZone || clubZone || inDaimaru || hqZone || stZone || wZone);
      mobilePlayerLight.intensity = isIndoors ? 28 : 10 + nightFactor * 16;
    }
    mobileCullTimer -= dt;
    if (mobileCullTimer <= 0) {
      mobileCullTimer = 0.25;
      // Keep scattered PointLights strictly off on mobile so shaders never recompile with 45+ lights!
      for (let i = 0; i < mobileDisabledLights.length; i++) {
        if (mobileDisabledLights[i].visible) mobileDisabledLights[i].visible = false;
      }
      const px = controller.position.x;
      const pz = controller.position.z;
      for (let i = 0; i < mobileCullTargets.length; i++) {
        const ct = mobileCullTargets[i];
        ct.grp.visible = Math.hypot(px - ct.x, pz - ct.z) < ct.r;
      }
    }
  }

  if (composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

animate();
