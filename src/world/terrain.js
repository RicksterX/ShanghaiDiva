import * as THREE from 'three';
import {
  WORLD_HALF,
  GROUND_Y,
  WATER_Y,
  getRiverBanks,
  isInSuzhouCreek,
  SUZHOU_CREEK_Z,
  SUZHOU_CREEK_HALF_W,
  CLUB_GEMINI
} from './config.js';
import { createUrbanGroundTexture } from './textures.js';
import { buildBundPromenade } from './bundPromenade.js';

export function buildTerrainAndRiver(scene, { isMobile = false } = {}) {
  const group = new THREE.Group();
  group.name = 'TerrainAndRiver';

  // 1. Sculpted Land Mesh with exact Huangpu River & Suzhou Creek channel carved below WATER_Y
  const size = WORLD_HALF * 3.8;
  const segs = isMobile ? 140 : 230;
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

  buildBankPromenade('west', -315, -260, 12, 22, edgeGlowMat);
  buildBankPromenade('west', 384, 620, 34, 22, edgeGlowMat);
  buildBankPromenade('west', -850, -370, 40, 18, edgeGlowMat);
  buildBankPromenade('east', -850, 720, 110, 26, cyanGlowMat);

  // 2B. Grand Elevated Shanghai Bund Waterfront Viewing Terrace (外滩高架观景亲水平台!)
  buildBundPromenade(group);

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

  // Huangpu Park (waterfront tip east of Zhongshan East 1st Rd, framing People's Heroes Monument)
  const huangpuPark = new THREE.Mesh(new THREE.BoxGeometry(18, 0.22, 54), parkMat);
  huangpuPark.position.set(-150, GROUND_Y + 0.02, -278);
  huangpuPark.receiveShadow = true;
  group.add(huangpuPark);

  // =========================================================================
  // 3B. SUZHOU CREEK LUSH WATERFRONT BOARDWALKS & GREENWAY (苏州河亲水平台 & 郁郁葱葱绿植!)
  // =========================================================================
  {
    const creekXMin = -920;
    const creekXMax = -194;
    const creekSteps = 84;

    const timberDeckMat = new THREE.MeshStandardMaterial({ color: 0x7d5738, roughness: 0.78, metalness: 0.06 });
    const lushLawnMat = new THREE.MeshStandardMaterial({ color: 0x2c6835, roughness: 0.92, metalness: 0.02 });
    const bronzeRailMat = new THREE.MeshStandardMaterial({ color: 0x352c26, roughness: 0.45, metalness: 0.65 });

    for (const side of [-1, 1]) {
      const deckPos = [];
      const deckIdx = [];
      const lawnPos = [];
      const lawnIdx = [];
      const railPos = [];
      const railIdx = [];
      const ledPos = [];
      const ledIdx = [];

      for (let i = 0; i <= creekSteps; i++) {
        const x = creekXMin + (i / creekSteps) * (creekXMax - creekXMin);
        const cz = SUZHOU_CREEK_Z + Math.sin(x * 0.008) * 14;
        const zWaterEdge = cz + side * (SUZHOU_CREEK_HALF_W - 2.4);
        const zDeckOuter = cz + side * (SUZHOU_CREEK_HALF_W + 3.0);
        const zLawnOuter = cz + side * (SUZHOU_CREEK_HALF_W + 14.5);

        // Lower Wooden Waterfront Boardwalk right near the water surface (y = GROUND_Y - 0.55)
        deckPos.push(x, GROUND_Y - 0.52, zWaterEdge, x, GROUND_Y - 0.52, zDeckOuter);
        // Upper Lush Green Park Lawn hugging both banks
        lawnPos.push(x, GROUND_Y + 0.14, zDeckOuter, x, GROUND_Y + 0.14, zLawnOuter);
        // Waterfront safety handrail & warm LED under-rail strip
        railPos.push(x, GROUND_Y - 0.52, zWaterEdge, x, GROUND_Y + 0.48, zWaterEdge);
        ledPos.push(x, GROUND_Y + 0.36, zWaterEdge, x, GROUND_Y + 0.46, zWaterEdge);

        if (i < creekSteps) {
          const b = i * 2;
          deckIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          lawnIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          railIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
          ledIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }

      const mkStrip = (pArr, iArr, mat) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pArr, 3));
        g.setIndex(iArr);
        g.computeVertexNormals();
        const m = new THREE.Mesh(g, mat);
        m.material.side = THREE.DoubleSide;
        m.receiveShadow = true;
        return m;
      };

      group.add(mkStrip(deckPos, deckIdx, timberDeckMat));
      group.add(mkStrip(lawnPos, lawnIdx, lushLawnMat));
      group.add(mkStrip(railPos, railIdx, bronzeRailMat));
      group.add(mkStrip(ledPos, ledIdx, edgeGlowMat));
    }

    // Lush Multi-Layered Greenery along BOTH Suzhou Creek Banks:
    // 116 Weeping Willows & French Plane Trees + 260 Flowering Shrubs & Bushes + Dock Pilings!
    const treePts = [];
    const shrubPts = [];
    const pilingPts = [];
    const benchPts = [];

    for (let x = creekXMin + 8; x <= creekXMax - 6; x += 12.5) {
      const cz = SUZHOU_CREEK_Z + Math.sin(x * 0.008) * 14;
      for (const side of [-1, 1]) {
        // Wooden dock piling supporting the boardwalk over water
        pilingPts.push({ x, z: cz + side * (SUZHOU_CREEK_HALF_W - 2.1) });

        // Lush willow / plane tree leaning gently over the boardwalk
        const jitterX = Math.sin(x * 0.37 + side) * 2.6;
        const treeOff = SUZHOU_CREEK_HALF_W + 4.8 + Math.abs(Math.cos(x * 0.19 + side)) * 5.2;
        treePts.push({
          x: x + jitterX,
          z: cz + side * treeOff,
          scale: 0.88 + Math.abs(Math.sin(x * 0.23 + side)) * 0.52,
          hueRoll: Math.abs(Math.sin(x * 0.71 + side * 2))
        });

        // Dense layered riverside shrubs & ornamental flower bushes
        for (let s = 0; s < 2; s++) {
          const sx = x + (s === 0 ? -3.2 : 3.4) + Math.sin(x + s) * 1.4;
          const sz = cz + side * (SUZHOU_CREEK_HALF_W + 3.5 + s * 3.8 + Math.abs(Math.sin(x * 0.4 + s)) * 2.4);
          shrubPts.push({
            x: sx,
            z: sz,
            scale: 0.72 + Math.abs(Math.cos(x * 0.5 + s)) * 0.65,
            isFlower: (Math.floor(Math.abs(x)) + s) % 5 === 0
          });
        }

        // Cozy timber waterside bench every ~50m
        if (Math.abs(Math.round(x)) % 50 < 12) {
          benchPts.push({ x, z: cz + side * (SUZHOU_CREEK_HALF_W + 1.6), side });
        }
      }
    }

    const dummy = new THREE.Object3D();
    const cCol = new THREE.Color();

    // Instanced Timber Dock Pilings
    const pilingGeo = new THREE.CylinderGeometry(0.18, 0.2, 2.2, 6);
    const pilingInst = new THREE.InstancedMesh(pilingGeo, bronzeRailMat, pilingPts.length);
    pilingPts.forEach((p, i) => {
      dummy.position.set(p.x, GROUND_Y - 1.55, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pilingInst.setMatrixAt(i, dummy.matrix);
    });
    group.add(pilingInst);

    // Instanced Lush Trees (Trunks + 3 Layered Organic Foliage Crowns per Tree!)
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.42, 4.4, 7);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.9 });
    const crownGeo = new THREE.DodecahedronGeometry(2.65, 1);
    const crownMat = new THREE.MeshStandardMaterial({ roughness: 0.84, metalness: 0.02 });

    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePts.length);
    const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treePts.length * 3);
    const lushGreens = [0x266b32, 0x34823c, 0x1f5928, 0x459446, 0x2d783a];

    treePts.forEach((t, i) => {
      dummy.position.set(t.x, GROUND_Y + 2.1 * t.scale, t.z);
      dummy.rotation.set(0, t.hueRoll * Math.PI, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      // 3 overlapping lush canopy clusters for full, weeping-willow / plane-tree richness!
      const offsets = [
        [0, 4.9, 0, 1.12, 0.92, 1.12],
        [-1.35, 3.85, 0.9, 0.88, 1.05, 0.88],
        [1.3, 3.95, -0.85, 0.85, 1.02, 0.85]
      ];
      offsets.forEach(([ox, oy, oz, sx, sy, sz], k) => {
        dummy.position.set(t.x + ox * t.scale, GROUND_Y + oy * t.scale, t.z + oz * t.scale);
        dummy.scale.set(sx * t.scale, sy * t.scale, sz * t.scale);
        dummy.updateMatrix();
        crownInst.setMatrixAt(i * 3 + k, dummy.matrix);
        cCol.setHex(lushGreens[(i + k) % lushGreens.length]);
        crownInst.setColorAt(i * 3 + k, cCol);
      });
    });
    crownInst.instanceColor.needsUpdate = true;
    group.add(trunkInst, crownInst);

    // Instanced Lush Riverside Shrubs & Flowering Garden Bushes!
    const shrubGeo = new THREE.DodecahedronGeometry(1.15, 1);
    const shrubMat = new THREE.MeshStandardMaterial({ roughness: 0.86 });
    const shrubInst = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubPts.length);
    const flowerPalette = [0xff7eb6, 0xffd166, 0xc77dff, 0xff9f68];
    shrubPts.forEach((sh, i) => {
      dummy.position.set(sh.x, GROUND_Y + 0.55 * sh.scale, sh.z);
      dummy.rotation.set(0, i * 0.9, 0);
      dummy.scale.set(sh.scale * 1.25, sh.scale * 0.72, sh.scale * 1.15);
      dummy.updateMatrix();
      shrubInst.setMatrixAt(i, dummy.matrix);
      cCol.setHex(sh.isFlower ? flowerPalette[i % flowerPalette.length] : lushGreens[i % lushGreens.length]);
      shrubInst.setColorAt(i, cCol);
    });
    shrubInst.instanceColor.needsUpdate = true;
    group.add(shrubInst);

    // Instanced Cozy Timber Waterfront Benches along the Suzhou Creek Promenade!
    const benchGeo = new THREE.BoxGeometry(2.6, 0.48, 0.72);
    const benchInst = new THREE.InstancedMesh(benchGeo, timberDeckMat, benchPts.length);
    benchPts.forEach((b, i) => {
      dummy.position.set(b.x, GROUND_Y - 0.22, b.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      benchInst.setMatrixAt(i, dummy.matrix);
    });
    group.add(benchInst);
  }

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

  const mobileWaterFrag = /* glsl */ `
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

      void main() {
        vec2 p = vWorldPos.xz;
        float t = uTime;

        // Fast 2-octave analytical wave normal for 60 FPS mobile Early-Z rendering
        float w1 = sin(p.x * 0.14 + t * 1.15) * cos(p.y * 0.12 - t * 0.85);
        float w2 = sin((p.x + p.y) * 0.32 - t * 1.65);
        float chop = 0.16 + uRainFactor * 0.14;
        vec3 N = normalize(vec3((w1 + w2 * 0.5) * chop, 1.0, (w1 - w2 * 0.5) * chop));
        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 R = reflect(-V, N);

        float fresnel = clamp(0.14 + pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.82, 0.0, 0.94);
        vec3 skyRefl = mix(uSkyHorizon, uSkyZenith, clamp(R.y * 1.5, 0.0, 1.0));
        vec3 waterCol = mix(uDeepColor, skyRefl, fresnel);

        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 48.0);
        waterCol += uSunColor * spec * 1.15;

        if (uNightFactor > 0.05) {
          float riverSpan = clamp((vWorldPos.x + 150.0) / 300.0, 0.0, 1.0);
          float shimmer = 0.5 + 0.5 * sin(vWorldPos.z * 0.05 + w1 * 3.0);
          vec3 bundGold = vec3(1.0, 0.68, 0.28) * (1.0 - riverSpan);
          vec3 lujiazuiCyan = vec3(0.22, 0.85, 1.0) * riverSpan;
          waterCol += (bundGold + lujiazuiCyan) * shimmer * shimmer * uNightFactor * (0.28 + fresnel * 0.55);
        }

        float dist = length(cameraPosition - vWorldPos);
        float fogAmt = clamp(dist * 0.00048, 0.0, 0.88);
        waterCol = mix(waterCol, uSkyHorizon, fogAmt);

        gl_FragColor = vec4(waterCol, 1.0);
      }
  `;

  const desktopWaterFrag = /* glsl */ `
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
  `;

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
    fragmentShader: isMobile ? mobileWaterFrag : desktopWaterFrag
  });

  const waterSegs = isMobile ? 76 : 160;
  const waterGeo = new THREE.PlaneGeometry(size, size, waterSegs, waterSegs);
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
    update(time, sunDir, sunColor, skyHorizon, skyZenith, nightFactor, rainFactor, playerPos = null) {
      // Hide terrain/water only while inside Club Gemini's enclosed concrete B1 stairwell (preserves 100% Early-Z everywhere else!)
      const inB1Stair = Boolean(
        playerPos &&
          Math.abs(playerPos.x - CLUB_GEMINI.cx) < 16.2 &&
          playerPos.z >= CLUB_GEMINI.cz - 13.5 &&
          playerPos.z <= CLUB_GEMINI.cz - 5.4 &&
          playerPos.y <= GROUND_Y + 0.9
      );
      landMesh.visible = !inB1Stair;
      waterMesh.visible = !inB1Stair;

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
