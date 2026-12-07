import * as THREE from 'three';
import { GROUND_Y, QUSHUI } from './config.js';

export function buildAtmosphere(scene, renderer, { isMobile = false } = {}) {
  // 0. Procedural Sky Environment Map (PMREM) so skyscraper glass reflects real sky/sunset/night!
  const pmremGenerator = renderer ? new THREE.PMREMGenerator(renderer) : null;
  if (pmremGenerator) pmremGenerator.compileEquirectangularShader();

  const envCanvas = document.createElement('canvas');
  envCanvas.width = 256;
  envCanvas.height = 128;
  const envCtx = envCanvas.getContext('2d');
  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  envTex.colorSpace = THREE.SRGBColorSpace;
  let currentEnvRT = null;
  let lastEnvKey = '';

  function refreshSkyEnvironment(zenith, horizon, sun, nightFactor) {
    if (!pmremGenerator) return;
    // Quantize updates so we only regenerate when lighting shifts noticeably (keeps 120 FPS!)
    const key = `${Math.round(zenith.r * 20)}_${Math.round(horizon.r * 20)}_${Math.round(horizon.g * 20)}_${Math.round(nightFactor * 12)}`;
    if (key === lastEnvKey) return;
    lastEnvKey = key;

    const grad = envCtx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, `#${zenith.getHexString()}`);
    grad.addColorStop(0.45, `#${horizon.getHexString()}`);
    grad.addColorStop(0.54, `#${sun.clone().lerp(horizon, 0.55).getHexString()}`);
    grad.addColorStop(0.62, nightFactor > 0.5 ? '#0e1828' : '#2f3845');
    grad.addColorStop(1.0, nightFactor > 0.5 ? '#060a14' : '#1b2029');
    envCtx.fillStyle = grad;
    envCtx.fillRect(0, 0, 256, 128);

    // Bright horizon city/sun reflection bands for realistic gleaming glass highlights
    envCtx.fillStyle = nightFactor > 0.5 ? 'rgba(90, 210, 255, 0.45)' : 'rgba(255, 248, 232, 0.65)';
    envCtx.fillRect(0, 56, 256, 6);
    if (nightFactor > 0.45) {
      envCtx.fillStyle = 'rgba(255, 185, 95, 0.4)';
      envCtx.fillRect(20, 62, 110, 5);
    }

    envTex.needsUpdate = true;
    const nextRT = pmremGenerator.fromEquirectangular(envTex);
    scene.environment = nextRT.texture;
    if (currentEnvRT) currentEnvRT.dispose();
    currentEnvRT = nextRT;
  }

  // 1. Custom GLSL Atmospheric Sky Dome with Sun Disc & Twinkling Stars
  const skyUniforms = {
    uZenithColor: { value: new THREE.Color(0x060b1a) },
    uHorizonColor: { value: new THREE.Color(0x162444) },
    uSunDir: { value: new THREE.Vector3(0.4, 0.25, -0.8).normalize() },
    uSunColor: { value: new THREE.Color(0xffb56b) },
    uSunIntensity: { value: 0.4 },
    uNightFactor: { value: 0.9 },
    uTime: { value: 0 }
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunIntensity;
      uniform float uNightFactor;
      uniform float uTime;

      varying vec3 vDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        vec3 dir = normalize(vDir);
        float h = clamp(dir.y, 0.0, 1.0);

        // Smooth atmospheric gradient + GTA 6 Vice City coral-pink twilight band!
        vec3 col = mix(uHorizonColor, uZenithColor, pow(h, 0.52));
        float twilightBand = exp(-pow((h - 0.14) / 0.14, 2.0)) * (1.0 - abs(uNightFactor - 0.5) * 1.6);
        col += vec3(0.42, 0.10, 0.28) * clamp(twilightBand, 0.0, 1.0);

        // Sun halo & crisp solar disc
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 9.0) * 0.45 * uSunIntensity;
        col += uSunColor * pow(sunAmt, 420.0) * 2.2 * uSunIntensity;

        // Subtle urban light pollution glow near horizon at night
        float cityGlow = pow(1.0 - h, 4.5) * uNightFactor;
        col += vec3(0.11, 0.16, 0.28) * cityGlow;

        // Subtle procedural clouds
        if (dir.y > 0.04) {
          vec2 uv = dir.xz / (dir.y + 0.18) * 1.4 + vec2(uTime * 0.008, uTime * 0.004);
          float c = sin(uv.x * 2.1 + cos(uv.y * 1.9)) * cos(uv.y * 2.3 - sin(uv.x * 1.7));
          float cloudMask = smoothstep(0.28, 0.85, c * 0.5 + 0.5) * smoothstep(0.04, 0.25, dir.y);
          vec3 cloudCol = mix(uHorizonColor * 1.25, uSunColor * 0.9, 0.35 * uSunIntensity);
          col = mix(col, cloudCol, cloudMask * 0.22);
        }

        // Crisp twinkling starfield only during true night (faded cleanly out at sunset!)
        float starVis = smoothstep(0.68, 0.94, uNightFactor) * smoothstep(0.12, 0.42, dir.y);
        if (starVis > 0.01) {
          vec3 scaled = dir * 240.0;
          vec3 cell = floor(scaled);
          vec3 f = fract(scaled) - 0.5;
          float star = hash(cell);
          if (star > 0.996) {
            float dotShape = smoothstep(0.32, 0.05, length(f));
            float twinkle = 0.65 + 0.35 * sin(uTime * 3.0 + star * 100.0);
            col += vec3(0.88, 0.94, 1.0) * starVis * dotShape * twinkle;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(2600, 32, 20), skyMat);
  scene.add(skyDome);

  // 2. Dynamic Scene Lighting Rig
  const sunLight = new THREE.DirectionalLight(0xffdfbc, 1.4);
  sunLight.castShadow = !isMobile;
  if (!isMobile) {
    sunLight.shadow.mapSize.set(2048, 2048);
  }
  sunLight.shadow.camera.near = 20;
  sunLight.shadow.camera.far = 1800;
  const d = 620;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x4c78b8, 0x1b2232, 0.65);
  scene.add(hemiLight);

  // Subtle city ambient pools (warm Bund + cool Lujiazui glow)
  const bundGlow = new THREE.PointLight(0xffb454, 1.2, 620, 1.2);
  bundGlow.position.set(-180, 70, 0);
  scene.add(bundGlow);

  const lujiazuiGlow = new THREE.PointLight(0x38d8ff, 1.4, 720, 1.2);
  lujiazuiGlow.position.set(340, 140, 0);
  scene.add(lujiazuiGlow);

  // Exponential distance fog for depth & realism
  const fog = new THREE.FogExp2(0x101c34, 0.00048);
  scene.fog = fog;

  // 3. Night Sky Searchlights (Lujiazui Skyline Beams)
  const beamGroup = new THREE.Group();
  const beamGeo = new THREE.ConeGeometry(16, 420, 16, 1, true);
  beamGeo.translate(0, 210, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x52e5ff,
    transparent: true,
    opacity: 0.065,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const beams = [
    { x: 262, z: -118, y: 190, phase: 0 },
    { x: 470, z: 212, y: 370, phase: 1.8 },
    { x: 356, z: 40, y: 182, phase: 3.4 }
  ].map((b) => {
    const m = new THREE.Mesh(beamGeo, beamMat);
    m.position.set(b.x, b.y, b.z);
    beamGroup.add(m);
    return { mesh: m, phase: b.phase };
  });
  scene.add(beamGroup);

  // 3B. CITY-WIDE NIGHTCLUB RAVE LASER BEAMS (Activated during 《舞娘》 Citywide Rave Show!)
  const raveLaserGroup = new THREE.Group();
  raveLaserGroup.visible = false;
  const laserGeo = new THREE.ConeGeometry(12, 560, 12, 1, true);
  laserGeo.translate(0, 280, 0);
  const laserSpecs = [
    { x: 262, z: -118, y: 120, hueOff: 0.0 },
    { x: 470, z: 212, y: 180, hueOff: 0.14 },
    { x: 536, z: 122, y: 180, hueOff: 0.28 },
    { x: 462, z: 84, y: 160, hueOff: 0.42 },
    { x: 248, z: 198, y: 130, hueOff: 0.56 },
    { x: -206, z: -42, y: 65, hueOff: 0.7 },
    { x: -206, z: 96, y: 65, hueOff: 0.84 },
    { x: -355, z: 118, y: 165, hueOff: 0.92 }
  ];
  const raveLasers = laserSpecs.map((ls, idx) => {
    const lMat = new THREE.MeshBasicMaterial({
      color: 0xff28c8,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const m = new THREE.Mesh(laserGeo, lMat);
    m.position.set(ls.x, ls.y, ls.z);
    raveLaserGroup.add(m);
    return { mesh: m, mat: lMat, hueOff: ls.hueOff, phase: idx * 1.1 };
  });
  scene.add(raveLaserGroup);

  // 4. Toggleable Animated Neon Rain Particles
  const rainCount = 3200;
  const rainPos = new Float32Array(rainCount * 3);
  const rainBox = 240;
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * rainBox;
    rainPos[i * 3 + 1] = Math.random() * 140;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * rainBox;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({
    color: 0xaadfff,
    size: 0.75,
    transparent: true,
    opacity: 0.55,
    depthWrite: false
  });
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.visible = false;
  scene.add(rainPoints);

  // Color keyframe interpolation helper for 24h cycle
  const sunDir = new THREE.Vector3();
  const zenithCol = new THREE.Color();
  const horizonCol = new THREE.Color();
  const sunCol = new THREE.Color();

  let currentHour = 18.35;
  let rainEnabled = false;
  let rainFactor = 0;
  let spaWarmBlend = 0;
  let wetDimBlend = 0;
  const spaSunCol = new THREE.Color(0xffd79e);
  const spaHemiSkyCol = new THREE.Color(0xffe0b2);
  const spaHemiGroundCol = new THREE.Color(0x523722);
  const spaFogCol = new THREE.Color(0x302318);
  const wetSunCol = new THREE.Color(0xffc278);
  const wetHemiSkyCol = new THREE.Color(0xd9a874);
  const wetHemiGroundCol = new THREE.Color(0x332014);
  const wetFogCol = new THREE.Color(0x1f150e);
  const spaLightDir = new THREE.Vector3(-0.22, 0.94, 0.25).normalize();

  function evalTimeOfDay(hour) {
    // Normalize [0, 24)
    const h = ((hour % 24) + 24) % 24;
    // Sun elevation angle: peaks at 12:30, rises ~6:00, sets ~18:30
    const sunAngle = ((h - 6.0) / 12.0) * Math.PI;
    const elev = Math.sin(sunAngle);
    const azim = Math.cos(sunAngle);

    sunDir.set(azim * 0.75, Math.max(-0.25, elev), -0.58).normalize();

    // Night factor: 0 in full day, 1 at night
    const nightFactor = THREE.MathUtils.clamp(1.0 - THREE.MathUtils.smoothstep(elev, -0.14, 0.24), 0, 1);
    const sunsetFactor = Math.exp(-Math.pow((elev - 0.02) / 0.19, 2));

    // GTA 6 / Vice City Inspired Sky Palette (Warm Coral-Pink Golden Hour -> Violet-Indigo Neon Night!)
    const dayZenith = new THREE.Color(0x2170d4);
    const dayHorizon = new THREE.Color(0xa6d8f5);
    const sunsetZenith = new THREE.Color(0x3a1c5c);
    const sunsetHorizon = new THREE.Color(0xff6b5c);
    const nightZenith = new THREE.Color(0x07091c);
    const nightHorizon = new THREE.Color(0x1b1c42);

    zenithCol.copy(dayZenith).lerp(nightZenith, nightFactor).lerp(sunsetZenith, sunsetFactor * 0.78);
    horizonCol.copy(dayHorizon).lerp(nightHorizon, nightFactor).lerp(sunsetHorizon, sunsetFactor * 0.92);

    // Rain darkens sky slightly and increases atmospheric haze
    if (rainFactor > 0.01) {
      zenithCol.lerp(new THREE.Color(0x0d1522), rainFactor * 0.55);
      horizonCol.lerp(new THREE.Color(0x1c2b40), rainFactor * 0.55);
    }

    sunCol.set(0xfff4df).lerp(new THREE.Color(0xff6e48), sunsetFactor * 0.92);
    if (nightFactor > 0.75) {
      // Soft moonlight tint at night
      sunCol.lerp(new THREE.Color(0x88b8ff), (nightFactor - 0.75) * 3.5);
    }

    return { elev, nightFactor, sunsetFactor };
  }

  return {
    sunDir,
    zenithCol,
    horizonCol,
    sunCol,
    setHour(h) {
      currentHour = h;
    },
    getHour() {
      return currentHour;
    },
    setRain(enabled) {
      rainEnabled = enabled;
      rainPoints.visible = enabled;
    },
    isRainEnabled() {
      return rainEnabled;
    },
    update(dt, time, cameraPos, raveState = null) {
      rainFactor = THREE.MathUtils.lerp(rainFactor, rainEnabled ? 1 : 0, Math.min(1, dt * 3));
      const { elev, nightFactor } = evalTimeOfDay(currentHour);
      const raveOn = Boolean(raveState && raveState.active);
      const bass = raveState?.bass ?? 0.5;

      // Refresh PBR sky reflection map for gleaming skyscraper glass walls
      refreshSkyEnvironment(zenithCol, horizonCol, sunCol, nightFactor);

      // Update sky dome
      skyDome.position.copy(cameraPos);
      skyUniforms.uZenithColor.value.copy(zenithCol);
      skyUniforms.uHorizonColor.value.copy(horizonCol);
      skyUniforms.uSunDir.value.copy(sunDir);
      skyUniforms.uSunColor.value.copy(sunCol);
      skyUniforms.uSunIntensity.value = THREE.MathUtils.clamp((elev + 0.18) * 1.4, 0, 1) * (1 - rainFactor * 0.6);
      skyUniforms.uNightFactor.value = nightFactor;
      skyUniforms.uTime.value = time;

      // Update Lights
      const lightDir = nightFactor > 0.82 ? new THREE.Vector3(-0.35, 0.55, 0.65).normalize() : sunDir;
      sunLight.position.copy(lightDir).multiplyScalar(850);
      sunLight.color.copy(sunCol);
      sunLight.intensity = THREE.MathUtils.lerp(2.2, 0.52, nightFactor) * (1 - rainFactor * 0.3);

      hemiLight.color.copy(horizonCol).lerp(new THREE.Color(0xffffff), 0.25);
      hemiLight.groundColor.set(nightFactor > 0.5 ? 0x161d2e : 0x3b414c);
      hemiLight.intensity = THREE.MathUtils.lerp(0.88, 0.48, nightFactor);

      // Enclosed Qu Shui Lan Ting 1F Locker Rooms & Wet Bathing Hall:
      //   Locker Rooms: cozy warm 2800K dressing glow; Wet Bathing Hall: dimmer, deeper 2400K ultra-relaxing thermal sanctuary!
      const qsLx = cameraPos.x - QUSHUI.cx;
      const qsLz = cameraPos.z - QUSHUI.cz;
      const qsRelY = cameraPos.y - GROUND_Y;
      const inEnclosedSpa =
        qsRelY >= -1.5 &&
        qsRelY <= QUSHUI.floor1H + 0.5 &&
        qsLx >= -QUSHUI.halfW - 0.5 &&
        qsLx <= 20.5 &&
        qsLz >= -25.0 &&
        qsLz <= QUSHUI.halfD + 0.5;
      const inWetBath = inEnclosedSpa && qsLx < 8.0;
      spaWarmBlend = THREE.MathUtils.lerp(spaWarmBlend, inEnclosedSpa ? 1 : 0, Math.min(1, dt * 5.0));
      wetDimBlend = THREE.MathUtils.lerp(wetDimBlend, inWetBath ? 1 : 0, Math.min(1, dt * 4.0));
      if (spaWarmBlend > 0.005) {
        const b = spaWarmBlend;
        const blendedDir = lightDir.clone().lerp(spaLightDir, b).normalize();
        sunLight.position.copy(blendedDir).multiplyScalar(850);
        const targetSun = spaSunCol.clone().lerp(wetSunCol, wetDimBlend);
        const targetHemiSky = spaHemiSkyCol.clone().lerp(wetHemiSkyCol, wetDimBlend);
        const targetHemiGnd = spaHemiGroundCol.clone().lerp(wetHemiGroundCol, wetDimBlend);
        sunLight.color.lerp(targetSun, b);
        sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, THREE.MathUtils.lerp(0.95, 0.42, wetDimBlend), b);
        hemiLight.color.lerp(targetHemiSky, b);
        hemiLight.groundColor.lerp(targetHemiGnd, b);
        hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, THREE.MathUtils.lerp(0.82, 0.44, wetDimBlend), b);
      }

      if (raveOn) {
        // Nightclub neon wash across Pudong & Puxi!
        bundGlow.color.setHSL((time * 0.32) % 1, 0.95, 0.55);
        lujiazuiGlow.color.setHSL((time * 0.32 + 0.5) % 1, 0.95, 0.55);
        bundGlow.intensity = 2.6 + bass * 2.4;
        lujiazuiGlow.intensity = 2.8 + bass * 2.6;
      } else {
        bundGlow.color.setHex(0xffb454);
        lujiazuiGlow.color.setHex(0x38d8ff);
        bundGlow.intensity = nightFactor * 1.6;
        lujiazuiGlow.intensity = nightFactor * 1.8;
      }

      // Fog sync — seamless urban horizon blend (soft warm amber inside enclosed spa!)
      fog.color.copy(horizonCol);
      fog.density = THREE.MathUtils.lerp(0.00056, 0.00072, nightFactor) + rainFactor * 0.00048;
      if (spaWarmBlend > 0.005) {
        fog.color.lerp(spaFogCol.clone().lerp(wetFogCol, wetDimBlend), spaWarmBlend);
        fog.density = THREE.MathUtils.lerp(fog.density, THREE.MathUtils.lerp(0.00032, 0.00048, wetDimBlend), spaWarmBlend);
      }

      // Searchlights at night
      beamGroup.visible = nightFactor > 0.35 && !raveOn;
      if (beamGroup.visible) {
        beamMat.opacity = 0.055 * nightFactor;
        for (const b of beams) {
          b.mesh.rotation.x = Math.sin(time * 0.45 + b.phase) * 0.36;
          b.mesh.rotation.z = Math.cos(time * 0.38 + b.phase) * 0.32;
        }
      }

      // Sweeping Multi-Color Club Laser Beams during 《舞娘》 Citywide Rave!
      raveLaserGroup.visible = raveOn;
      if (raveOn) {
        for (const rl of raveLasers) {
          rl.mat.color.setHSL((time * 0.38 + rl.hueOff) % 1, 0.98, 0.55);
          rl.mat.opacity = 0.08 + bass * 0.14;
          rl.mesh.rotation.x = Math.sin(time * 1.85 + rl.phase) * 0.58;
          rl.mesh.rotation.z = Math.cos(time * 1.65 + rl.phase) * 0.54;
        }
      }

      // Rain particles centered around player/camera
      if (rainEnabled) {
        rainPoints.position.set(cameraPos.x, Math.max(0, cameraPos.y - 40), cameraPos.z);
        const arr = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          arr[i * 3 + 1] -= dt * 88;
          arr[i * 3] -= dt * 7;
          if (arr[i * 3 + 1] < 0) {
            arr[i * 3 + 1] = 140;
            arr[i * 3] = (Math.random() - 0.5) * rainBox;
            arr[i * 3 + 2] = (Math.random() - 0.5) * rainBox;
          }
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      return { nightFactor, rainFactor };
    }
  };
}
