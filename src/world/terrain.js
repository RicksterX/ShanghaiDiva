import * as THREE from 'three';
import {
  WORLD_HALF,
  GROUND_Y,
  WATER_Y,
  getRiverBanks,
  isInSuzhouCreek,
  SUZHOU_CREEK_Z,
  SUZHOU_CREEK_HALF_W
} from './config.js';
import { createUrbanGroundTexture } from './textures.js';

export function buildTerrainAndRiver(scene) {
  const group = new THREE.Group();
  group.name = 'TerrainAndRiver';

  // 1. Sculpted Land Mesh with exact Huangpu River & Suzhou Creek channel carved below WATER_Y
  const size = WORLD_HALF * 3.8;
  const segs = 230;
  const landGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  landGeo.rotateX(-Math.PI / 2);

  const pos = landGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const { center, halfWidth, west } = getRiverBanks(z);
    const distFromRiver = Math.abs(x - center) - halfWidth;

    let y = GROUND_Y;
    if (distFromRiver < 0) {
      // Inside Huangpu river channel
      const depthT = Math.min(1, -distFromRiver / 14);
      y = GROUND_Y - depthT * 7.0;
    } else if (distFromRiver < 6) {
      // Crisp embankment transition
      y = GROUND_Y;
    }

    // Carve Suzhou Creek on Puxi side
    if (x < west + 12) {
      const creekZ = SUZHOU_CREEK_Z + Math.sin(x * 0.008) * 14;
      const dCreek = Math.abs(z - creekZ) - SUZHOU_CREEK_HALF_W;
      if (dCreek < 0) {
        const dt = Math.min(1, -dCreek / 7);
        y = Math.min(y, GROUND_Y - dt * 5.2);
      }
    }

    pos.setY(i, y);
  }
  landGeo.computeVertexNormals();

  const groundTex = createUrbanGroundTexture();
  const landMat = new THREE.MeshStandardMaterial({
    map: groundTex,
    roughness: 0.88,
    metalness: 0.08
  });
  const landMesh = new THREE.Mesh(landGeo, landMat);
  landMesh.receiveShadow = true;
  group.add(landMesh);

  // 2. Waterfront Granite Seawalls & Promenades (The Bund + Lujiazui Binjiang)
  const seawallMat = new THREE.MeshStandardMaterial({
    color: 0x7b756b,
    roughness: 0.78,
    metalness: 0.1
  });
  const promenadeMat = new THREE.MeshStandardMaterial({
    color: 0x565962,
    roughness: 0.72,
    metalness: 0.12
  });
  const edgeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd58c,
    emissive: 0xffb347,
    emissiveIntensity: 1.4,
    roughness: 0.3
  });
  const cyanGlowMat = new THREE.MeshStandardMaterial({
    color: 0x5ceeff,
    emissive: 0x1fd4ff,
    emissiveIntensity: 1.5,
    roughness: 0.3
  });

  // Build curved ribbon strips along West (Bund) and East (Binjiang) banks
  function buildBankPromenade(side, zMin, zMax, steps, promWidth, glowMaterial) {
    const wallPositions = [];
    const wallIndices = [];
    const promPositions = [];
    const promIndices = [];
    const stripPositions = [];
    const stripIndices = [];

    for (let i = 0; i <= steps; i++) {
      const z = zMin + (i / steps) * (zMax - zMin);
      const { west, east } = getRiverBanks(z);
      const edgeX = side === 'west' ? west : east;
      const inward = side === 'west' ? -1 : 1;

      // Vertical seawall from y=-1.5 to y=GROUND_Y+0.6
      wallPositions.push(edgeX, -1.5, z);
      wallPositions.push(edgeX, GROUND_Y + 0.55, z);

      // Promenade deck
      promPositions.push(edgeX, GROUND_Y + 0.12, z);
      promPositions.push(edgeX + inward * promWidth, GROUND_Y + 0.12, z);

      // Luminous waterfront railing strip
      stripPositions.push(edgeX + inward * 0.4, GROUND_Y + 0.58, z);
      stripPositions.push(edgeX + inward * 1.1, GROUND_Y + 0.58, z);

      if (i < steps) {
        const b = i * 2;
        if (side === 'west') {
          wallIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          promIndices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
          stripIndices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        } else {
          wallIndices.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
          promIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          stripIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
    }

    const mkMesh = (positions, indices, mat, doubleSide = false) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      g.setIndex(indices);
      g.computeVertexNormals();
      if (doubleSide) mat.side = THREE.DoubleSide;
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      return m;
    };

    group.add(mkMesh(wallPositions, wallIndices, seawallMat, true));
    group.add(mkMesh(promPositions, promIndices, promenadeMat, true));
    group.add(mkMesh(stripPositions, stripIndices, glowMaterial, true));
  }

  buildBankPromenade('west', -315, 620, 95, 22, edgeGlowMat);
  buildBankPromenade('west', -850, -370, 40, 18, edgeGlowMat);
  buildBankPromenade('east', -850, 720, 110, 26, cyanGlowMat);

  // 3. Green Parks: Lujiazui Central Green Park & Binjiang Lawn & Huangpu Park
  const parkMat = new THREE.MeshStandardMaterial({
    color: 0x264830,
    roughness: 0.92,
    metalness: 0.02
  });

  // Lujiazui Central Green (陆家嘴中心绿地 — east of Mingzhu Roundabout, north of Century Ave!)
  const centralPark = new THREE.Mesh(new THREE.CylinderGeometry(54, 58, 0.35, 32), parkMat);
  centralPark.position.set(468, GROUND_Y + 0.08, -68);
  centralPark.scale.set(1.22, 1, 0.92);
  centralPark.receiveShadow = true;
  group.add(centralPark);

  // Decorative central pond inside Lujiazui Green
  const pondMat = new THREE.MeshStandardMaterial({
    color: 0x164c6b,
    roughness: 0.15,
    metalness: 0.6
  });
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 0.42, 24), pondMat);
  pond.position.set(468, GROUND_Y + 0.09, -68);
  pond.scale.set(1.3, 1, 0.75);
  group.add(pond);

  // Mingzhu Roundabout Central Garden
  const roundaboutPark = new THREE.Mesh(new THREE.CylinderGeometry(36, 37, 0.4, 32), parkMat);
  roundaboutPark.position.set(285, GROUND_Y + 0.1, -35);
  roundaboutPark.receiveShadow = true;
  group.add(roundaboutPark);

  // Huangpu Park (tip where Suzhou Creek meets Huangpu River)
  const huangpuPark = new THREE.Mesh(new THREE.BoxGeometry(52, 0.35, 68), parkMat);
  huangpuPark.position.set(-165, GROUND_Y + 0.08, -278);
  huangpuPark.receiveShadow = true;
  group.add(huangpuPark);

  // 4. Custom GLSL Realistic Huangpu River Water Surface
  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.2, -0.8).normalize() },
    uSunColor: { value: new THREE.Color(0xffb56b) },
    uSkyHorizon: { value: new THREE.Color(0x162444) },
    uSkyZenith: { value: new THREE.Color(0x060b18) },
    uDeepColor: { value: new THREE.Color(0x071826) },
    uNightFactor: { value: 0.9 },
    uRainFactor: { value: 0.0 }
  };

  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: false,
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWave;

      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        float w1 = sin(worldPos.x * 0.055 + uTime * 1.15) * cos(worldPos.z * 0.045 + uTime * 0.85);
        float w2 = sin((worldPos.x * 0.12 - worldPos.z * 0.09) + uTime * 1.9);
        float disp = (w1 * 0.16 + w2 * 0.07);
        worldPos.y += disp;
        vWave = disp;
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSkyZenith;
      uniform vec3 uDeepColor;
      uniform float uNightFactor;
      uniform float uRainFactor;

      varying vec3 vWorldPos;
      varying float vWave;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec2 p = vWorldPos.xz;
        float t = uTime;

        // Multi-scale crisp animated water ripples (macro swells + micro liquid shimmer)
        float n1 = noise(p * 0.11 + vec2(t * 0.45, -t * 0.72));
        float n2 = noise(p * 0.34 + vec2(-t * 0.85, t * 0.55));
        float n3 = noise(p * 0.95 + vec2(t * 1.45, t * 1.20));
        float n4 = noise(p * 2.40 + vec2(-t * 2.10, t * 1.80));

        float eps = 0.24;
        float nx = (noise((p + vec2(eps, 0.0)) * 0.28 + vec2(t * 0.55, -t * 0.68)) -
                    noise((p - vec2(eps, 0.0)) * 0.28 + vec2(t * 0.55, -t * 0.68)))
                 + (noise((p + vec2(eps * 0.5, 0.0)) * 1.15 + vec2(-t * 1.2, t * 0.9)) -
                    noise((p - vec2(eps * 0.5, 0.0)) * 1.15 + vec2(-t * 1.2, t * 0.9))) * 0.45;
        float nz = (noise((p + vec2(0.0, eps)) * 0.28 + vec2(t * 0.55, -t * 0.68)) -
                    noise((p - vec2(0.0, eps)) * 0.28 + vec2(t * 0.55, -t * 0.68)))
                 + (noise((p + vec2(0.0, eps * 0.5)) * 1.15 + vec2(-t * 1.2, t * 0.9)) -
                    noise((p - vec2(0.0, eps * 0.5)) * 1.15 + vec2(-t * 1.2, t * 0.9))) * 0.45;

        float chop = 1.0 + uRainFactor * 1.1;
        vec3 N = normalize(vec3(-nx * 1.25 * chop, 1.0, -nz * 1.25 * chop));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 R = reflect(-V, N);

        // Fresnel sky reflection
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
        fresnel = clamp(0.12 + fresnel * 0.85, 0.0, 0.96);

        vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, clamp(R.y * 1.6, 0.0, 1.0));
        vec3 waterCol = mix(uDeepColor, skyRefl, fresnel);

        // Sun / Moon specular path across the Huangpu River
        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 190.0);
        float broadSpec = pow(max(dot(N, H), 0.0), 26.0) * 0.24;
        waterCol += uSunColor * (spec * 1.95 + broadSpec);

        // Iconic Shanghai night skyline reflections shimmering on the river
        if (uNightFactor > 0.05) {
          float rippleSparkle = smoothstep(0.40, 0.88, n1 * 0.35 + n2 * 0.28 + n3 * 0.22 + n4 * 0.25);
          // Warm golden Bund reflection near west side, cyan & magenta Lujiazui reflection near east side
          float riverSpan = clamp((vWorldPos.x + 150.0) / 300.0, 0.0, 1.0);
          float cityBand = exp(-pow((vWorldPos.z + 20.0) / 480.0, 2.0));

          float goldBands = pow(0.5 + 0.5 * sin(vWorldPos.z * 0.055 + n1 * 3.5), 3.0);
          float neonBands = pow(0.5 + 0.5 * sin(vWorldPos.z * 0.042 - n2 * 4.0 + 1.2), 3.0);
          float magentaBands = pow(0.5 + 0.5 * sin((vWorldPos.z + 115.0) * 0.032 + n1 * 2.5), 5.0);

          vec3 bundGold = vec3(1.0, 0.68, 0.28) * (1.0 - riverSpan) * goldBands;
          vec3 lujiazuiCyan = vec3(0.15, 0.85, 1.0) * riverSpan * neonBands;
          vec3 pearlMagenta = vec3(1.0, 0.22, 0.62) * riverSpan * magentaBands;

          vec3 cityShimmer = (bundGold * 0.9 + lujiazuiCyan * 0.85 + pearlMagenta * 0.75)
                             * rippleSparkle * cityBand * uNightFactor * (0.35 + fresnel * 0.9);
          waterCol += cityShimmer;
        }

        // Subtle atmospheric distance fade into horizon
        float dist = length(cameraPosition - vWorldPos);
        float fogAmt = 1.0 - exp(-pow(dist * 0.00055, 2.0));
        waterCol = mix(waterCol, uSkyHorizon, clamp(fogAmt * 0.88, 0.0, 0.92));

        gl_FragColor = vec4(waterCol, 1.0);
      }
    `
  });

  const waterGeo = new THREE.PlaneGeometry(size, size, 160, 160);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = WATER_Y;
  group.add(waterMesh);

  scene.add(group);

  return {
    group,
    waterUniforms,
    edgeGlowMat,
    cyanGlowMat,
    update(time, sunDir, sunColor, skyHorizon, skyZenith, nightFactor, rainFactor) {
      waterUniforms.uTime.value = time;
      waterUniforms.uSunDir.value.copy(sunDir);
      waterUniforms.uSunColor.value.copy(sunColor);
      waterUniforms.uSkyHorizon.value.copy(skyHorizon);
      waterUniforms.uSkyZenith.value.copy(skyZenith);
      waterUniforms.uNightFactor.value = nightFactor;
      waterUniforms.uRainFactor.value = rainFactor;
      edgeGlowMat.emissiveIntensity = 0.2 + nightFactor * 1.7;
      cyanGlowMat.emissiveIntensity = 0.2 + nightFactor * 1.8;
    }
  };
}
