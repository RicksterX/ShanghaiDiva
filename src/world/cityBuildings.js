import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  GROUND_Y,
  getRiverBanks,
  isOverWater,
  SUZHOU_CREEK_Z,
  NANPU_BRIDGE,
  YANAN_ELEVATED,
  LUJIAZUI_RING,
  registerCollider
} from './config.js';
import { createSkyscraperTextures, createNeonSignTexture, createRetailStorefrontTexture } from './textures.js';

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

// Keep procedural buildings clear of hero landmarks, parks, and avenues (True Shanghai Map Layout!)
const RESERVED_ZONES = [
  { x: 470, z: 212, r: 62 },  // Shanghai Tower (632m)
  { x: 476, z: 276, r: 64 },  // Shanghai Tower Sculptural Podium, Sky Garden & VIP Drop-Off Plaza
  { x: 536, z: 122, r: 54 },  // SWFC Bottle Opener (492m)
  { x: 462, z: 84, r: 46 },   // Jin Mao Tower (420m)
  { x: 262, z: -118, r: 62 }, // Oriental Pearl TV Tower
  { x: 186, z: -158, r: 44 }, // Shanghai International Conference Center (Twin Globes)
  { x: 232, z: 14, r: 42 },   // Super Brand Mall (正大广场)
  { x: 234, z: 74, r: 38 },   // Pudong Shangri-La Hotel (浦东香格里拉)
  { x: 242, z: 124, r: 38 },  // Aurora Plaza (震旦大厦 — Gold Waterfront Icon)
  { x: 248, z: 198, r: 42 },  // Citigroup Tower (花旗集团大厦 — I ♥ SH)
  { x: 342, z: 24, r: 36 },   // IFC North Tower
  { x: 372, z: 58, r: 36 },   // IFC South Tower
  { x: 468, z: -68, r: 72 },  // Lujiazui Central Green Park (陆家嘴中心绿地)
  { x: LUJIAZUI_RING.cx, z: LUJIAZUI_RING.cz, r: 72 },
  { x: -165, z: -278, r: 52 },
  { x: -246, z: -274, r: 42 }, // Club Gemini (5-Story Dog Gay Club near Waibaidu Bridge!)
  { x: -405, z: -104, r: 52 }, // Shanghai New World Daimaru Department Store (大丸百货!)
  { x: -135, z: -468, r: 78 }, // W Shanghai - The Bund & North Bund Park (上海外滩W酒店!)
  { x: -222, z: 374, r: 64 },  // Qu Shui Lan Ting 4F Grand Luxury Thermal Resort (南外滩曲水兰亭!)
  { x: 320, z: 328, r: 118 },  // Coachella Shanghai Waterfront Music & Arts Festival (陆家嘴南部沿江!)
  { x: 195, z: -328, r: 105 }, // Lujiazui North Waterfront Public Naturist Beach & Miami Beach Club!
  { x: 310, z: -336, r: 102 }, // Starlight 85m Ferris Wheel & Miami Wynwood Art District!
  { x: -120, z: -515, r: 52 }, // Möbius Halo Bridge Puxi Approach
  { x: 365, z: -515, r: 58 },  // Möbius Halo Bridge Pudong Approach
  { x: -355, z: 118, r: 44 }, // Bund Center Golden Lotus Tower (外滩中心)
  { x: -325, z: 460, r: 94 }, // Nanpu Bridge Puxi Spiral Approach
  { x: -490, z: 165, r: 68 }, // Yan'an x North-South Dragon Pillar Interchange
  { x: -586, z: 389, r: 96 }, // Lakeville Heritage Villas (新天地翠湖天地风貌别墅区!)
  { x: -586, z: 484, r: 88 }  // J&R PRIVATE ESTATE 10,000m² Private Grounds!
];

function isBlockedSpot(x, z, halfW, halfD) {
  const { west, east } = getRiverBanks(z);

  if (x > west - 108 && x < east + 68) return true;
  if (isOverWater(x, z)) return true;

  const creekZ = SUZHOU_CREEK_Z + Math.sin(x * 0.008) * 14;
  if (x < west + 10 && Math.abs(z - creekZ) < 38 + halfD) return true;
  if (Math.abs(z - NANPU_BRIDGE.z) < 30 + halfD) return true;

  if (x < 0) {
    if (Math.abs(z + 60) < 22 + halfD) return true;
    if (Math.abs(z - YANAN_ELEVATED.z) < 24 + halfD) return true;
    if (Math.abs(z + 210) < 16 + halfD) return true;
    if (Math.abs(z - 40) < 16 + halfD) return true;
    if (Math.abs(z - 320) < 18 + halfD) return true;
    if (Math.abs(x + 320) < 18 + halfW) return true;
    if (Math.abs(x + 490) < 18 + halfW) return true;
    if (Math.abs(x + 680) < 18 + halfW) return true;
  } else {
    if (Math.abs(x - 285) < 20 + halfW && z > -40) return true;
    if (Math.abs(x - 420) < 18 + halfW) return true;
    if (Math.abs(x - 585) < 18 + halfW) return true;
    if (Math.abs(x - 760) < 18 + halfW) return true;
    if (Math.abs(z - 165) < 20 + halfD) return true;
    if (Math.abs(z + 210) < 18 + halfD) return true;
    const t = THREE.MathUtils.clamp(((x - 285) * 635 + (z + 35) * 285) / (635 * 635 + 285 * 285), 0, 1);
    const px = 285 + t * 635;
    const pz = -35 + t * 285;
    if (Math.hypot(x - px, z - pz) < 26 + Math.max(halfW, halfD)) return true;
    if (Math.abs(x - 640) < 16 + halfW) return true;
  }

  for (const rz of RESERVED_ZONES) {
    if (Math.hypot(x - rz.x, z - rz.z) < rz.r + Math.max(halfW, halfD)) return true;
  }

  return false;
}

// Create a BoxGeometry whose wall UVs are scaled in TRUE PHYSICAL METERS!
// Tile size: 24m horizontal x 36m vertical (10 floors @ 3.6m/floor) -> ZERO stretched cardboard windows!
function makeMeterUVBox(w, h, d, cx, cy, cz, tileW = 24, tileH = 36, uvOffsetU = 0) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const norm = geo.attributes.normal;

  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const u = uv.getX(i);
    const v = uv.getY(i);

    if (ny > 0.5) {
      // Top/bottom faces map cleanly to solid frame strip (no weird roof windows!)
      uv.setXY(i, u * 0.04, 0.01);
    } else if (nx > 0.5) {
      // +X / -X side walls have physical width = d, height = h
      uv.setXY(i, u * (d / tileW) + uvOffsetU, v * (h / tileH));
    } else {
      // +Z / -Z front/back walls have physical width = w, height = h
      uv.setXY(i, u * (w / tileW) + uvOffsetU, v * (h / tileH));
    }
  }

  geo.translate(cx, cy, cz);
  return geo;
}

// Create a Chamfered Octagonal or Cylindrical Glass Tower tier with TRUE METER UVs
function makeMeterUVCylinder(radius, h, radialSegs, cx, cy, cz, tileW = 24, tileH = 36, rotY = 0) {
  const geo = new THREE.CylinderGeometry(radius, radius, h, radialSegs, 1, false);
  const uv = geo.attributes.uv;
  const norm = geo.attributes.normal;
  const circumference = 2 * Math.PI * radius;

  for (let i = 0; i < uv.count; i++) {
    if (Math.abs(norm.getY(i)) > 0.5) {
      uv.setXY(i, 0.02, 0.01);
    } else {
      uv.setXY(i, uv.getX(i) * (circumference / tileW), uv.getY(i) * (h / tileH));
    }
  }
  if (rotY !== 0) geo.rotateY(rotY);
  geo.translate(cx, cy, cz);
  return geo;
}

// Plain structural trim box (for 3D mullions, corner piers, parapets, penthouses, spires)
function makeTrimBox(w, h, d, cx, cy, cz) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(cx, cy, cz);
  return g;
}

function makeTrimCyl(rTop, rBot, h, segs, cx, cy, cz) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, segs);
  g.translate(cx, cy, cz);
  return g;
}

export function buildCityBuildings(scene) {
  const group = new THREE.Group();
  group.name = 'ProceduralCitySkyline';

  const rand = mulberry32(2026);
  const NUM_STYLES = 5;
  const facadeGeos = Array.from({ length: NUM_STYLES }, () => []);
  const retailPodiumGeos = []; // Dedicated street-level Shanghai retail storefronts (底商)!
  const lightTrimGeos = [];  // Brushed aluminum / concrete fins, parapets, penthouses
  const darkTrimGeos = [];   // Dark steel mechanical crowns, roof decks, HVAC units
  const crownGlows = [];     // Rooftop neon accent strips
  const beacons = [];        // Red aviation warning lights on tall spires

  // Generate rich multi-part 3D skyscrapers across Pudong & Puxi
  const gridStep = 48;
  for (let gx = -900; gx <= 900; gx += gridStep) {
    for (let gz = -720; gz <= 720; gz += gridStep) {
      const x = gx + (rand() - 0.5) * 14;
      const z = gz + (rand() - 0.5) * 14;
      const isPudong = x > 0;

      const baseW = 19 + rand() * 17;
      const baseD = 19 + rand() * 17;
      if (isBlockedSpot(x, z, baseW / 2 + 2, baseD / 2 + 2)) continue;

      let totalH;
      if (isPudong) {
        const distCBD = Math.hypot(x - 460, z - 85);
        const factor = Math.exp(-Math.pow(distCBD / 430, 2));
        totalH = 38 + factor * 138 + rand() * (48 + factor * 56);
        // Keep Lujiazui immediate waterfront skyline corridor lower so hero icons shine clearly!
        if (x < 320 && z > -210 && z < 260) {
          totalH = Math.min(totalH, 86 + rand() * 34);
        }
      } else {
        const distNanjing = Math.hypot(x + 360, z + 30);
        const factor = Math.exp(-Math.pow(distNanjing / 460, 2));
        totalH = 26 + factor * 92 + rand() * (34 + factor * 46);
      }

      const styleIdx = isPudong
        ? (rand() < 0.35 ? 0 : rand() < 0.65 ? 1 : rand() < 0.85 ? 3 : 4)
        : (rand() < 0.45 ? 2 : rand() < 0.7 ? 4 : Math.floor(rand() * NUM_STYLES));
      const bucket = facadeGeos[styleIdx];
      const trimBucket = styleIdx === 0 || styleIdx === 2 ? lightTrimGeos : darkTrimGeos;
      const uvOff = rand();

      // Choose architectural typology for rich varied Shanghai skyline!
      const archRoll = rand();
      const isRoundOrOct = isPudong && totalH > 85 && archRoll < 0.22;
      const hasSetback = totalH > 62 && archRoll >= 0.22 && archRoll < 0.76;
      const hasCornerFins = totalH > 55 && !isRoundOrOct;

      // 1. Ground-floor Street-Level Retail Storefront Podium (真实上海临街底商 + 立体门头雨棚!)
      const podiumH = Math.min(11.5, Math.max(7.2, totalH * 0.12));
      const podW = baseW + 2.8;
      const podD = baseD + 2.8;
      // Scale vertical UVs to exact podiumH so 1F shop windows & signboards sit squarely at sidewalk level!
      retailPodiumGeos.push(makeMeterUVBox(podW, podiumH, podD, x, GROUND_Y + podiumH * 0.5, z, 24, podiumH, uvOff));
      // Projecting 3D storefront entrance awning / canopy ledge at y = 4.55m + upper podium cornice!
      darkTrimGeos.push(makeTrimBox(podW + 1.5, 0.45, podD + 1.5, x, GROUND_Y + 4.55, z));
      trimBucket.push(makeTrimBox(podW + 0.9, 1.1, podD + 0.9, x, GROUND_Y + podiumH + 0.35, z));

      let topY = GROUND_Y + totalH;
      let topW = baseW;
      let topD = baseD;

      if (isRoundOrOct) {
        // Chamfered Octagonal or Cylindrical Glass Skyscraper!
        const rad = Math.min(baseW, baseD) * 0.48;
        const segs = rand() < 0.55 ? 8 : 16;
        const shaftH = totalH - podiumH;
        bucket.push(
          makeMeterUVCylinder(rad, shaftH, segs, x, GROUND_Y + podiumH + shaftH * 0.5, z, 24, 36, Math.PI / 8)
        );
        // Sculpted horizontal aluminum structural rings every ~38m
        for (let ry = GROUND_Y + podiumH + 36; ry < topY - 12; ry += 38) {
          trimBucket.push(makeTrimCyl(rad + 0.55, rad + 0.55, 1.4, segs, x, ry, z));
        }
        // Dark rooftop mechanical drum & parapet crown
        darkTrimGeos.push(makeTrimCyl(rad * 0.96, rad * 0.96, 2.2, segs, x, topY + 0.8, z));
        trimBucket.push(makeTrimCyl(rad * 0.55, rad * 0.62, 7.5, segs, x, topY + 4.5, z));
        topW = rad * 1.45;
        topD = rad * 1.45;
      } else {
        // Main Tower Shaft + Optional Stepped Setbacks
        const tier1H = hasSetback ? (totalH - podiumH) * (0.58 + rand() * 0.16) : (totalH - podiumH);
        const tier1Cy = GROUND_Y + podiumH + tier1H * 0.5;
        bucket.push(makeMeterUVBox(baseW, tier1H, baseD, x, tier1Cy, z, 24, 36, uvOff));

        // 3D Protruding Architectural Corner Piers / Vertical Structural Ribs (kills the flat paper wall look!)
        if (hasCornerFins) {
          const finW = 1.45;
          const finProj = 0.65;
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              trimBucket.push(
                makeTrimBox(
                  finW,
                  tier1H + 1.2,
                  finW,
                  x + sx * (baseW * 0.5 - finW * 0.25 + finProj * 0.5),
                  tier1Cy,
                  z + sz * (baseD * 0.5 - finW * 0.25 + finProj * 0.5)
                )
              );
            }
          }
          // Mid-height horizontal refuge floor structural belt ledge
          if (tier1H > 54) {
            const beltY = GROUND_Y + podiumH + tier1H * 0.52;
            darkTrimGeos.push(makeTrimBox(baseW + 0.9, 1.8, baseD + 0.9, x, beltY, z));
          }
        }

        if (hasSetback) {
          // Setback ledge cornice
          const setY = GROUND_Y + podiumH + tier1H;
          trimBucket.push(makeTrimBox(baseW + 0.9, 1.3, baseD + 0.9, x, setY + 0.3, z));

          // Recessed Upper Skyscraper Tier (classic Shanghai stepped skyscraper silhouette!)
          const tier2H = totalH - podiumH - tier1H;
          const shrink = 0.68 + rand() * 0.14;
          topW = baseW * shrink;
          topD = baseD * shrink;
          const tier2Cy = setY + tier2H * 0.5;
          bucket.push(makeMeterUVBox(topW, tier2H, topD, x, tier2Cy, z, 24, 36, uvOff + 0.25));

          // Upper tier corner ribs
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              trimBucket.push(
                makeTrimBox(1.1, tier2H + 0.8, 1.1, x + sx * (topW * 0.5 + 0.1), tier2Cy, z + sz * (topD * 0.5 + 0.1))
              );
            }
          }
        }

        // 2. Detailed Rooftop Architecture (Recessed Parapet Rim + Mechanical Penthouse + HVAC Units!)
        const parapetH = 2.4;
        const wallT = 1.1;
        // Dark gravel/tar roof slab
        darkTrimGeos.push(makeTrimBox(topW - 0.8, 0.8, topD - 0.8, x, topY - 0.1, z));
        // 4 raised rooftop parapet walls giving true 3D thickness at the roofline!
        trimBucket.push(makeTrimBox(topW + 0.4, parapetH, wallT, x, topY + parapetH * 0.5, z - topD * 0.5 + wallT * 0.5));
        trimBucket.push(makeTrimBox(topW + 0.4, parapetH, wallT, x, topY + parapetH * 0.5, z + topD * 0.5 - wallT * 0.5));
        trimBucket.push(makeTrimBox(wallT, parapetH, topD - wallT * 2, x - topW * 0.5 + wallT * 0.5, topY + parapetH * 0.5, z));
        trimBucket.push(makeTrimBox(wallT, parapetH, topD - wallT * 2, x + topW * 0.5 - wallT * 0.5, topY + parapetH * 0.5, z));

        // Mechanical penthouse & rooftop HVAC equipment box
        const pentH = 4.2 + rand() * 4.5;
        const pentW = topW * (0.42 + rand() * 0.18);
        const pentD = topD * (0.42 + rand() * 0.18);
        darkTrimGeos.push(makeTrimBox(pentW, pentH, pentD, x, topY + pentH * 0.5, z));
        lightTrimGeos.push(makeTrimBox(pentW + 0.5, 0.7, pentD + 0.5, x, topY + pentH + 0.2, z));
      }

      // 3. Tall Slender Architectural Crown Spire & Aviation Red Beacon on Tallest Towers
      if (totalH > 120 && rand() < 0.45) {
        const spireH = 18 + rand() * 24;
        lightTrimGeos.push(makeTrimCyl(0.18, 0.85, spireH, 6, x, topY + 6 + spireH * 0.5, z));
        beacons.push({ x, y: topY + 6 + spireH + 0.5, z });
      }

      // Subtle architectural neon roofline trim on select Pudong/Puxi towers
      if (totalH > 90 && rand() < 0.52) {
        crownGlows.push({
          x,
          z,
          w: topW + 0.55,
          d: topD + 0.55,
          y: topY + 2.1,
          color: isPudong ? (rand() < 0.68 ? 0x38e8ff : 0xff5ca8) : 0xffc864
        });
      }

      registerCollider(x, z, podW * 0.5 + 0.5, podD * 0.5 + 0.5, totalH);
    }
  }

  // Merge each material bucket into a single GPU-friendly BufferGeometry!
  const buildingMaterials = [];
  for (let i = 0; i < NUM_STYLES; i++) {
    if (facadeGeos[i].length === 0) continue;
    const merged = mergeGeometries(facadeGeos[i], false);
    const tex = createSkyscraperTextures(i);
    const isStone = i === 2;
    const mat = new THREE.MeshStandardMaterial({
      map: tex.map,
      emissiveMap: tex.emissiveMap,
      emissive: new THREE.Color(i === 2 || i === 4 ? 0xffe4b8 : 0xcceeff),
      emissiveIntensity: 0.9,
      roughnessMap: tex.roughnessMap,
      bumpMap: tex.bumpMap,
      bumpScale: isStone ? 0.65 : 0.42,
      roughness: isStone ? 0.82 : 0.42,
      metalness: isStone ? 0.12 : 0.72,
      envMapIntensity: isStone ? 0.55 : 1.35
    });
    buildingMaterials.push(mat);

    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  // Merged Ground-Floor Street-Level Retail Storefronts Mesh (摩天大楼底商!)
  const retailTex = createRetailStorefrontTexture();
  const retailMat = new THREE.MeshStandardMaterial({
    map: retailTex.map,
    emissiveMap: retailTex.emissiveMap,
    emissive: new THREE.Color(0xffe8c8),
    emissiveIntensity: 0.95,
    roughness: 0.36,
    metalness: 0.24
  });
  if (retailPodiumGeos.length > 0) {
    const mergedRetail = mergeGeometries(retailPodiumGeos, false);
    const mRetail = new THREE.Mesh(mergedRetail, retailMat);
    mRetail.castShadow = true;
    mRetail.receiveShadow = true;
    group.add(mRetail);
  }

  // Merged 3D Structural Aluminum / Concrete Trim Mesh
  if (lightTrimGeos.length > 0) {
    const mergedLight = mergeGeometries(lightTrimGeos, false);
    const lightTrimMat = new THREE.MeshStandardMaterial({
      color: 0xa4adb8,
      roughness: 0.48,
      metalness: 0.55,
      envMapIntensity: 1.0
    });
    const mLight = new THREE.Mesh(mergedLight, lightTrimMat);
    mLight.castShadow = true;
    mLight.receiveShadow = true;
    group.add(mLight);
  }

  // Merged Dark Architectural Steel & Mechanical Crown Trim Mesh
  if (darkTrimGeos.length > 0) {
    const mergedDark = mergeGeometries(darkTrimGeos, false);
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x2b3340,
      roughness: 0.52,
      metalness: 0.62,
      envMapIntensity: 0.9
    });
    const mDark = new THREE.Mesh(mergedDark, darkTrimMat);
    mDark.castShadow = true;
    mDark.receiveShadow = true;
    group.add(mDark);
  }

  // Rooftop Neon Crown Accent Strips (Instanced)
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const crownMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const crownInst = new THREE.InstancedMesh(boxGeo, crownMat, crownGlows.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  crownGlows.forEach((c, idx) => {
    dummy.position.set(c.x, c.y, c.z);
    dummy.scale.set(c.w, 0.75, c.d);
    dummy.updateMatrix();
    crownInst.setMatrixAt(idx, dummy.matrix);
    col.setHex(c.color);
    crownInst.setColorAt(idx, col);
  });
  crownInst.instanceColor.needsUpdate = true;
  group.add(crownInst);

  // Red Aviation Warning Beacons on Tallest Spires
  if (beacons.length > 0) {
    const bGeo = new THREE.SphereGeometry(0.65, 6, 6);
    const bMat = new THREE.MeshBasicMaterial({ color: 0xff2640 });
    const bInst = new THREE.InstancedMesh(bGeo, bMat, beacons.length);
    beacons.forEach((b, idx) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bInst.setMatrixAt(idx, dummy.matrix);
    });
    group.add(bInst);
  }

  // =========================================================================
  // NANJING EAST ROAD NEON COMMERCIAL SIGNBOARDS (南京路霓虹招牌)
  // =========================================================================
  const neonSigns = [
    { text: '南京东路', bg: '#200614', glow: '#ff3b7f' },
    { text: '上海百货', bg: '#051a2e', glow: '#38e8ff' },
    { text: '外滩名品', bg: '#261804', glow: '#ffc752' },
    { text: '魔都霓虹', bg: '#190830', glow: '#c85cff' },
    { text: '老字号茶楼', bg: '#290909', glow: '#ff5c38' },
    { text: '和平影都', bg: '#07241e', glow: '#34ffba' },
    { text: '东方商厦', bg: '#0b1838', glow: '#4db8ff' },
    { text: '申城风华', bg: '#2b1205', glow: '#ffa238' }
  ];

  const neonMats = [];
  for (let i = 0; i < 18; i++) {
    const spec = neonSigns[i % neonSigns.length];
    const tex = createNeonSignTexture(spec.text, spec.bg, spec.glow);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      emissiveMap: tex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 1.9,
      side: THREE.DoubleSide
    });
    neonMats.push(mat);

    const signX = -255 - i * 32;
    const side = i % 2 === 0 ? -1 : 1;
    const signZ = -60 + side * 14.5;
    const signY = GROUND_Y + 9 + (i % 3) * 5.2;

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 4.2), mat);
    sign.position.set(signX, signY, signZ);
    sign.rotation.y = side === -1 ? 0 : Math.PI;
    group.add(sign);
  }

  // Grand Nanjing Road Neon Archway near The Bund entrance
  const archTex = createNeonSignTexture('南 京 路 步 行 街', '#1a0518', '#ff4791');
  const archMat = new THREE.MeshStandardMaterial({
    map: archTex,
    emissiveMap: archTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 2.2,
    side: THREE.DoubleSide
  });
  neonMats.push(archMat);
  const archBanner = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.6, 22), archMat);
  archBanner.position.set(-250, GROUND_Y + 11.5, -60);
  group.add(archBanner);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x3b2a35, metalness: 0.6, roughness: 0.35 });
  for (const dz of [-11.5, 11.5]) {
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 13.5, 10), pillarMat);
    pil.position.set(-250, GROUND_Y + 6.75, -60 + dz);
    group.add(pil);
  }

  scene.add(group);

  const baseEmissiveColors = buildingMaterials.map((m) => m.emissive.clone());

  return {
    group,
    update(nightFactor, time = 0, raveState = null) {
      const raveOn = Boolean(raveState && raveState.active);
      const bass = raveState?.bass ?? 0.5;

      for (let i = 0; i < buildingMaterials.length; i++) {
        const m = buildingMaterials[i];
        if (raveOn) {
          // CITY-WIDE SKYSCRAPER COLORFUL RAVE LIGHT SHOW! Rich saturated RGB neon club wave!
          const hue = (time * 0.26 + i * 0.19) % 1;
          m.emissive.setHSL(hue, 0.96, 0.52);
          m.emissiveIntensity = 0.85 + bass * 0.78;
        } else {
          m.emissive.lerp(baseEmissiveColors[i], 0.15);
          m.emissiveIntensity = THREE.MathUtils.lerp(0.04, 1.05, nightFactor);
        }
      }
      for (const m of neonMats) {
        m.emissiveIntensity = raveOn ? 2.6 + bass * 1.4 : THREE.MathUtils.lerp(0.45, 2.2, nightFactor);
      }
      retailMat.emissiveIntensity = THREE.MathUtils.lerp(0.18, 1.35, nightFactor);
      crownInst.visible = raveOn || nightFactor > 0.2;
    }
  };
}
